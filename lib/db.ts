import { Pool } from "pg";

// Acceso a la base (Postgres en Neon). Solo servidor: el navegador nunca habla
// con la base.
//
// Todo devuelve { data, error } en vez de lanzar, para que cada ruta decida qué
// responder. Las conversiones de tipos las hace Postgres (to_jsonb al leer,
// jsonb_populate_record al escribir): fechas como "YYYY-MM-DD", numeric como
// número, y text[] / jsonb sin tratarlos aparte aquí.

export type Row = Record<string, unknown>;
export type Result<T> = { data: T; error: null } | { data: null; error: unknown };

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    pool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
    // Neon cierra conexiones ociosas; sin este listener eso tumbaría el proceso.
    pool.on("error", (e) => console.error("[db:pool]", e));
  }
  return pool;
}

async function run<R extends Row>(text: string, values: unknown[] = []): Promise<Result<R[]>> {
  try {
    const { rows } = await getPool().query(text, values);
    return { data: rows as R[], error: null };
  } catch (error) {
    return { data: null, error };
  }
}

// Tablas y columnas salen del código o de schemas Zod, nunca del texto del
// usuario; aun así se citan para que "order" o "values" sean válidos.
const ident = (name: string) => `"${name.replace(/"/g, '""')}"`;

function unwrap(result: Result<{ row: Row }[]>): Result<Row[]> {
  return result.data
    ? { data: result.data.map((r) => r.row), error: null }
    : { data: null, error: result.error };
}

export async function selectRows(
  table: string,
  opts: { id?: number | string; notDeleted?: boolean; orderBy?: { column: string; ascending?: boolean } } = {}
): Promise<Result<Row[]>> {
  const where: string[] = [];
  const values: unknown[] = [];
  if (opts.id !== undefined) {
    values.push(opts.id);
    where.push(`t.id = $${values.length}`);
  }
  if (opts.notDeleted) where.push("t.deleted_at is null");
  const order = opts.orderBy
    ? ` order by t.${ident(opts.orderBy.column)} ${opts.orderBy.ascending === false ? "desc" : "asc"}, t.id`
    : " order by t.id";
  return unwrap(
    await run(
      `select to_jsonb(t) as row from ${ident(table)} t${where.length ? ` where ${where.join(" and ")}` : ""}${order}`,
      values
    )
  );
}

export async function insertRow(table: string, row: object): Promise<Result<Row[]>> {
  const cols = definedKeys(row).map(ident).join(", ");
  const t = ident(table);
  return unwrap(
    await run(
      `insert into ${t} as t (${cols}) select ${cols} from jsonb_populate_record(null::${t}, $1::jsonb) returning to_jsonb(t) as row`,
      [JSON.stringify(row)]
    )
  );
}

export async function updateRow(table: string, id: number | string, patch: object): Promise<Result<Row[]>> {
  const keys = definedKeys(patch);
  if (!keys.length) return { data: [], error: null };
  const cols = keys.map(ident).join(", ");
  const t = ident(table);
  return unwrap(
    await run(
      `update ${t} as t set (${cols}) = (select ${cols} from jsonb_populate_record(null::${t}, $2::jsonb)) where t.id = $1 returning to_jsonb(t) as row`,
      [id, JSON.stringify(patch)]
    )
  );
}

export async function deleteRow(table: string, id: number | string): Promise<Result<Row[]>> {
  return run(`delete from ${ident(table)} where id = $1`, [id]);
}

// ── Límite de intentos ─────────────────────────────────────
// Suma un intento y devuelve cuántos van en la ventana actual. Es una sola
// sentencia, así dos peticiones simultáneas no pueden contar como una.
export async function countHit(
  key: string,
  windowSeconds: number
): Promise<Result<{ count: number; retry_after: number }>> {
  const { data, error } = await run<{ count: number; retry_after: number }>(
    `insert into rate_limits as r (key, count, reset_at)
     values ($1, 1, now() + make_interval(secs => $2))
     on conflict (key) do update set
       count    = case when r.reset_at <= now() then 1 else r.count + 1 end,
       reset_at = case when r.reset_at <= now() then excluded.reset_at else r.reset_at end
     returning count, ceil(extract(epoch from reset_at - now()))::int as retry_after`,
    [key, windowSeconds]
  );
  if (!data) return { data: null, error };
  // Al abrir una ventana nueva, de paso se limpian las vencidas.
  if (data[0]!.count === 1) await run("delete from rate_limits where reset_at <= now()");
  return { data: data[0]!, error: null };
}

function definedKeys(row: object): string[] {
  return Object.entries(row)
    .filter(([, v]) => v !== undefined)
    .map(([k]) => k);
}

// ── Archivos ───────────────────────────────────────────────
// Imágenes del panel y PDFs de CV viven en la tabla `files`: son pocos y
// pequeños, y así el respaldo diario de la base también los incluye.

export type FileBucket = "assets" | "cvs";
export type StoredFile = { bucket: FileBucket; mime: string; bytes: Buffer };

export async function saveFile(bucket: FileBucket, name: string, file: Blob): Promise<Result<string>> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const { data, error } = await run<{ id: string }>(
    "insert into files (bucket, name, mime, bytes) values ($1, $2, $3, $4) returning id::text as id",
    [bucket, name, file.type, bytes]
  );
  return data ? { data: data[0]!.id, error: null } : { data: null, error };
}

export async function readFile(id: string): Promise<Result<StoredFile | undefined>> {
  const { data, error } = await run<StoredFile>("select bucket, mime, bytes from files where id = $1", [id]);
  return data ? { data: data[0], error: null } : { data: null, error };
}
