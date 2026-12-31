# Portafolio + Business OS — Diego Quinde / Lumen Studio

Sitio personal de Diego Quinde (marca **Lumen Studio**: documentación técnica y
diseño para marcas de iluminación) construido con **Next.js**, más un panel
privado **Business OS** (`/admin`) para gestionar contenido del sitio, CRM,
proyectos, finanzas y metas del negocio.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 3** · **Framer Motion** (animaciones) · **lucide-react** (iconos)
- **Neon** (Postgres) con el driver `pg` como backend
- **jose** (JWT) + **bcryptjs** (auth admin) · **Zod** (validación) · **Upstash** (rate limit)
- **@react-pdf/renderer** + Anthropic/OpenAI SDK (generador de CV con IA)
- **Vercel** (hosting, git-conectado) + **Vercel Analytics** (cookieless)

## Estructura

```
app/
├── page.tsx                  Home pública (ISR, revalidate 300s)
├── layout.tsx                Metadata, JSON-LD, next/font, Analytics
├── saratoga/ luxarmonie/     Casos de estudio (estáticos)
├── privacidad/ checklist/    Privacidad + lead magnet (noindex)
├── admin/                    Panel privado (JWT) — dashboard, home, projects, cv
│   └── business/             Business OS — identity, goals, clients, projects, finance, messages
├── api/
│   ├── contact, lead         Endpoints públicos (rate-limited + honeypot)
│   ├── auth/                 login / logout
│   └── admin/                CRUD protegido (incl. admin/business/*)
├── robots.ts  sitemap.ts     SEO
components/
├── home/                     HomeClient, StorySection (sitio público)
└── admin/                    UI del panel + useCollection (hook CRUD)
lib/                          db, auth, crud, schemas, rate-limit, email, ai, business…
db/                           setup.sh (base nueva) + tabla de archivos
insforge/                     SQL de origen que usa db/setup.sh
├── schema.sql  business.sql  Esquema + semilla
└── migrations/               Migraciones SQL (aplicación manual)
```

## Desarrollo local

```bash
npm install
cp .env.local.example .env.local   # y rellena los valores (ver abajo)
npm run dev                         # http://localhost:3000
```

Scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`).

## Variables de entorno

Ver [`.env.local.example`](.env.local.example) para la lista completa con notas.
Las esenciales:

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Conexión a Postgres. **Requerida**. En Vercel la crea la integración de Neon |
| `JWT_SECRET` | Firma de sesión admin (mín. 16 chars) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` | Credenciales del panel (`/admin/login`). Hash con bcryptjs |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | Generador de CV (opcional, al menos una) |
| `RESEND_API_KEY` / `RESEND_FROM` | Email del lead magnet/contacto (opcional, degrada) |
| `KV_REST_API_*` | Rate limiting Upstash (opcional, degrada) |

## Base de datos (Neon)

Todo el acceso es **server-side** y pasa por `lib/db.ts`; el navegador nunca habla
con la base. Sin `DATABASE_URL`, las páginas públicas usan el contenido por
defecto; los formularios y el panel responden error.

Preparar una base **nueva** (se detiene si ya tiene tablas):

```bash
DATABASE_URL=postgresql://... db/setup.sh
```

Los cambios de esquema se aplican a mano con `psql "$DATABASE_URL" -f archivo.sql`.

**Archivos:** las imágenes del panel y los PDFs de CV se guardan en la tabla
`files` y se sirven en `/api/files/<id>`. Las imágenes son públicas; los CV piden
sesión de admin.

**Respaldo:** lo hace a diario el repositorio privado `portafolio-backups`.

## Panel admin / Business OS

- `/admin/login` → `/admin` (protegido por middleware JWT).
- Edita el contenido de la home (`/admin/home`), proyectos del portafolio y genera CVs.
- **Business OS** (`/admin/business`): KPIs en vivo, CRM de clientes, proyectos,
  finanzas, metas/roadmap y bandeja de mensajes de contacto.

## Despliegue

Vercel está **conectado al repo de GitHub**: un push a `master` despliega a
producción automáticamente; los pushes de ramas generan preview deploys.

- Las env vars deben existir en los scopes **Production** y **Preview** de Vercel
  (gestiónalas con `npx vercel env ls/add` o el dashboard).
- CI: `.github/workflows/ci.yml` corre `typecheck → lint → build` en cada push/PR.

## Seguridad

- Headers en `next.config.ts`: HSTS, **CSP**, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- **RLS** en todas las tablas + admin key server-side.
- Rate limiting (login + formularios) y honeypot anti-spam en endpoints públicos.
- Validación Zod en todo el CRUD (previene mass-assignment).
