-- Contador de intentos por IP para el login y los formularios (lib/rate-limit.ts).
-- `key` guarda un hash, nunca la IP. Las filas vencidas se borran solas.
CREATE TABLE IF NOT EXISTS rate_limits (
  key       TEXT PRIMARY KEY,
  count     INTEGER NOT NULL,
  reset_at  TIMESTAMPTZ NOT NULL
);
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
