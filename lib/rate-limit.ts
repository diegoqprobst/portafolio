import { createHmac } from "node:crypto";
import { countHit } from "@/lib/db";

// Límite de intentos por IP para el login admin y los formularios públicos.
// El contador vive en la tabla `rate_limits` de la misma base, así todas las
// instancias de la web comparten la cuenta sin depender de otro servicio.
//
// Si la base falla NO limitamos (fail-open): un problema de infraestructura no
// debe dejar a Diego fuera del panel. El error queda en los registros.

export type RateLimitResult = { ok: boolean; retryAfter?: number };

const MINUTE = 60;

async function check(prefix: string, max: number, windowSeconds: number, ip: string): Promise<RateLimitResult> {
  // Hash con clave: la IP es un dato personal y no hace falta guardarla.
  const hash = createHmac("sha256", process.env.JWT_SECRET ?? "").update(ip).digest("hex");
  const { data, error } = await countHit(`${prefix}:${hash}`, windowSeconds);
  if (error || !data) {
    console.error(`[rate-limit:${prefix}] sin límite, falló la base:`, error);
    return { ok: true };
  }
  return data.count <= max ? { ok: true } : { ok: false, retryAfter: Math.max(1, data.retry_after) };
}

// Login admin: 5 intentos / 15 min por IP.
export function checkLoginRateLimit(ip: string): Promise<RateLimitResult> {
  return check("login", 5, 15 * MINUTE, ip);
}

// Formularios públicos (contacto / lead magnet): 8 envíos / hora por IP.
export function checkPublicFormRateLimit(ip: string): Promise<RateLimitResult> {
  return check("form", 8, 60 * MINUTE, ip);
}
