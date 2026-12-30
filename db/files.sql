-- Archivos subidos desde el panel (antes en el storage de InsForge).
--   assets → imágenes, públicas en /api/files/<id>
--   cvs    → PDFs de CV, solo con sesión de admin
CREATE TABLE IF NOT EXISTS files (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket      TEXT NOT NULL CHECK (bucket IN ('assets', 'cvs')),
  name        TEXT NOT NULL,
  mime        TEXT NOT NULL,
  bytes       BYTEA NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
