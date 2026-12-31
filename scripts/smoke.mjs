// Prueba de punta a punta: recorre formularios, panel y archivos contra un
// servidor en marcha y una base de prueba recién creada con db/setup.sh.
//   BASE_URL=http://localhost:3000 JWT_SECRET=... node scripts/smoke.mjs
// ESCRIBE en la base: nunca la apuntes a producción.
import assert from "node:assert/strict";
import { SignJWT } from "jose";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
assert.match(new URL(BASE).hostname, /^(localhost|127\.0\.0\.1)$/, "solo contra localhost");

const token = await new SignJWT({ email: "smoke@example.com" })
  .setProtectedHeader({ alg: "HS256" })
  .setExpirationTime("5m")
  .sign(new TextEncoder().encode(process.env.JWT_SECRET));
const admin = { cookie: `admin_token=${token}` };

async function call(method, path, { body, headers = {}, status = 200 } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  assert.equal(res.status, status, `${method} ${path} → ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}
const as = (opts = {}) => ({ headers: admin, ...opts });

// Formularios públicos
const msg = { name: "Ñandú \"Prueba\"", company: "", email: "a@example.com", project_type: "Other", message: "línea 1\nlínea 2 '; --" };
await call("POST", "/api/contact", { body: msg });
await call("POST", "/api/contact", { body: { ...msg, email: "no-es-correo" }, status: 400 });
await call("POST", "/api/lead", { body: { email: "b@example.com" } });
const [saved, ...others] = await call("GET", "/api/admin/business/messages", as());
assert.equal(others.length, 0);
assert.equal(saved.message, msg.message);
assert.equal(saved.name, msg.name);
assert.equal(saved.read, false);
await call("PUT", `/api/admin/business/messages/${saved.id}`, as({ body: { read: true } }));
assert.equal((await call("GET", "/api/admin/business/messages", as()))[0].read, true);
assert.equal((await call("GET", "/api/admin/business/leads", as()))[0].source, "lead-magnet");

// Sin sesión no se entra al panel
await call("GET", "/api/admin/business/clients", { status: 307 }).catch((e) => {
  if (!/JSON/.test(e.message)) throw e;
});

// El panel siempre envía el registro completo al editar, y aquí igual: con Zod 4
// un PUT parcial rellena los campos ausentes con su valor por defecto.

// CRM: arrays, fechas, números y borrado suave
const client = await call("POST", "/api/admin/business/clients", as({
  status: 201,
  body: { name: "Cliente", tags: ["uno", "dos, tres"], value: 12.5, next_contact_at: "2027-01-05", stage: "contacted", touches: 2 },
}));
assert.deepEqual(client.tags, ["uno", "dos, tres"]);
assert.equal(client.value, 12.5);
assert.equal(client.next_contact_at, "2027-01-05");
await call("PUT", `/api/admin/business/clients/${client.id}`, as({ body: { ...client, next_contact_at: null, tags: [] } }));
const list = await call("GET", "/api/admin/business/clients", as());
const updated = list.find((c) => c.id === client.id);
assert.equal(updated.next_contact_at, null);
assert.deepEqual(updated.tags, []);
assert.equal(updated.name, "Cliente");
await call("DELETE", `/api/admin/business/clients/${client.id}`, as());
assert.equal((await call("GET", "/api/admin/business/clients", as())).length, list.length - 1);

for (const [name, body] of [
  ["goals", { title: "Meta", due_date: "2027-02-01" }],
  ["projects", { name: "Proyecto", client_id: list[0].id }],
  ["finance", { entry_date: "2027-01-02", kind: "income", amount: 99.99, concept: "Prueba" }],
]) {
  const row = await call("POST", `/api/admin/business/${name}`, as({ status: 201, body }));
  for (const [k, v] of Object.entries(body)) assert.equal(row[k], v, `${name}.${k}`);
  await call("DELETE", `/api/admin/business/${name}/${row.id}`, as());
}

// Contenido con JSON y arrays de texto
const values = [{ title: "Uno", desc: "d" }];
await call("PUT", "/api/admin/business/profile", as({ body: { values, tagline: "Lema" } }));
const profile = await call("GET", "/api/admin/business/profile", as());
assert.deepEqual(profile.values, values);
const metrics = [{ value: "SMOKE-42", label_es: "Prueba", label_en: "Smoke" }];
await call("PUT", "/api/admin/home", as({ body: { metrics, hero_taglines_es: ["a", "b"] } }));
const home = await call("GET", "/api/admin/home", as());
assert.deepEqual(home.metrics, metrics);
assert.deepEqual(home.hero_taglines_es, ["a", "b"]);
const lumen = await (await fetch(`${BASE}/lumen`)).text();
assert.ok(lumen.includes("SMOKE-42"), "/lumen no muestra lo guardado en el panel");

const project = await call("POST", "/api/admin/projects", as({ status: 201, body: { slug: "smoke", order: 9, tech_tags: ["x"] } }));
await call("PUT", `/api/admin/projects/${project.id}`, as({ body: { ...project, title_en: "Hi" } }));
await call("DELETE", `/api/admin/projects/${project.id}`, as());
const unpublished = (await call("GET", "/api/admin/projects", as())).find((p) => p.id === project.id);
assert.equal(unpublished.published, false);
assert.equal(unpublished.title_en, "Hi");
await call("GET", "/api/admin/cv/history", as());

// Archivos: la imagen vuelve idéntica y es pública
const bytes = Uint8Array.from({ length: 5000 }, (_, i) => i % 256);
const form = new FormData();
form.append("file", new File([bytes], "x.png", { type: "image/png" }));
const up = await fetch(`${BASE}/api/admin/upload`, { method: "POST", headers: admin, body: form });
assert.equal(up.status, 200);
const { url } = await up.json();
const img = await fetch(BASE + new URL(url).pathname);
assert.equal(img.headers.get("content-type"), "image/png");
assert.deepEqual(new Uint8Array(await img.arrayBuffer()), bytes);
await call("GET", "/api/files/no-existe", { status: 404 });
await call("GET", "/api/files/00000000-0000-0000-0000-000000000000", { status: 404 });

// Un CV solo se ve con sesión (CV_FILE_ID lo crea quien lanza la prueba)
if (process.env.CV_FILE_ID) {
  const path = `/api/files/${process.env.CV_FILE_ID}`;
  await call("GET", path, { status: 404 });
  assert.equal((await fetch(BASE + path, { headers: admin })).status, 200);
}
// Límite por IP: corta al pasarse y no afecta a otras IP
const from = (ip) => ({ "x-forwarded-for": ip });
const login = { email: "x@example.com", password: "mala" };
await Promise.all(Array.from({ length: 5 }, () => call("POST", "/api/auth/login", { body: login, headers: from("203.0.113.1"), status: 401 })));
await call("POST", "/api/auth/login", { body: login, headers: from("203.0.113.1"), status: 429 });
await call("POST", "/api/auth/login", { body: login, headers: from("203.0.113.2"), status: 401 });
await Promise.all(Array.from({ length: 8 }, () => call("POST", "/api/contact", { body: msg, headers: from("203.0.113.3") })));
await call("POST", "/api/contact", { body: msg, headers: from("203.0.113.3"), status: 429 });

console.log("✓ formularios, panel, contenido, archivos y límites funcionan");
