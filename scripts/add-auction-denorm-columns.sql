-- =============================================================
-- Columnas denormalizadas en `subastas` para mostrar info del item
-- sin tener que hacer JOIN dinámico contra 13 tablas distintas.
-- Idempotente: seguro correr varias veces.
-- =============================================================

ALTER TABLE subastas
  ADD COLUMN IF NOT EXISTS categoria   TEXT,
  ADD COLUMN IF NOT EXISTS titulo      TEXT,
  ADD COLUMN IF NOT EXISTS descripcion TEXT,
  ADD COLUMN IF NOT EXISTS imagen_url  TEXT;

-- Índice para listar rápido por estado + fecha de cierre
CREATE INDEX IF NOT EXISTS idx_subastas_estado_end_date
  ON subastas (estado, auction_end_date);
