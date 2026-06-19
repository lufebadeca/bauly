-- =============================================================
-- Mejoras a las tablas `subastas` y `bids`
-- Idempotente: se puede correr varias veces sin efecto duplicado.
-- Correr en SQL editor de Supabase.
-- =============================================================

-- 1. Índice en bids.auction_id
--    Postgres NO crea índice automático en columnas FK. Sin este
--    índice, "todos los bids de la subasta X" hace full scan.
CREATE INDEX IF NOT EXISTS idx_bids_auction_id ON bids (auction_id);

-- 2. Estado explícito de la subasta
--    Permite distinguir 'activa' / 'finalizada' / 'cancelada' sin
--    depender solo del parseo de fechas.
ALTER TABLE subastas
  ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'activa';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'subastas'
      AND constraint_name = 'subastas_estado_check'
  ) THEN
    ALTER TABLE subastas
      ADD CONSTRAINT subastas_estado_check
      CHECK (estado IN ('activa', 'finalizada', 'cancelada'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_subastas_estado ON subastas (estado);

-- 3. Constraint: end_date debe ser posterior a start_date.
--    Previene subastas con fechas inválidas a nivel DB.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'subastas'
      AND constraint_name = 'subastas_fechas_check'
  ) THEN
    ALTER TABLE subastas
      ADD CONSTRAINT subastas_fechas_check
      CHECK (auction_end_date > auction_start_date);
  END IF;
END $$;

-- 4. Soft-delete en subastas (los bids son inmutables, NO se borran).
ALTER TABLE subastas
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_subastas_deleted_at ON subastas (deleted_at);

-- 5. Trigger que mantiene `subastas.current_bid` y `subastas.bidder_id`
--    sincronizados cuando llega un bid nuevo. Solo sobreescribe si la
--    nueva oferta es estrictamente mayor a la actual (previene races).
CREATE OR REPLACE FUNCTION sync_subasta_current_bid()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE subastas
  SET current_bid = NEW.bid_amount,
      bidder_id = NEW.bidder_id
  WHERE id = NEW.auction_id
    AND (current_bid IS NULL OR NEW.bid_amount > current_bid);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_subasta_current_bid ON bids;
CREATE TRIGGER trg_sync_subasta_current_bid
  AFTER INSERT ON bids
  FOR EACH ROW
  EXECUTE FUNCTION sync_subasta_current_bid();

-- =============================================================
-- Verificación rápida (descomenta para correr después):
-- =============================================================
-- SELECT column_name, data_type, column_default
-- FROM information_schema.columns
-- WHERE table_name = 'subastas'
-- ORDER BY ordinal_position;
--
-- SELECT indexname FROM pg_indexes
-- WHERE tablename IN ('subastas', 'bids')
-- ORDER BY tablename, indexname;
--
-- SELECT conname, contype
-- FROM pg_constraint
-- WHERE conrelid = 'subastas'::regclass;
