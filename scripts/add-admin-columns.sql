-- =============================================================
-- Migración para soporte de soft-ban y soft-delete (admin)
-- Correr UNA VEZ en el SQL editor de Supabase.
-- Usa `IF NOT EXISTS` así que es idempotente (puede correrse 2x).
-- =============================================================

-- 1. SOFT-BAN: añade columnas a la tabla `usuarios`.
--    `banned_at` IS NULL  → usuario activo
--    `banned_at` IS NOT NULL  → usuario baneado en esa fecha
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS banned_at TIMESTAMPTZ;
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS ban_reason TEXT;

-- 2. SOFT-DELETE: añade `deleted_at` a cada tabla de categoría.
--    Si una tabla no existe aún (categoría pendiente de DB), el
--    statement correspondiente fallará con "relation does not exist".
--    En ese caso, comenta esa línea y continúa.
ALTER TABLE libros          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE mangas          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE comics          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE vinilos         ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE cassettes       ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE vhs             ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE dvd             ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE cartas          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE video_games     ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE toys            ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE action_figures  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE scale_models    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE otros           ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- 3. Índices para acelerar el filtrado `WHERE deleted_at IS NULL`
--    en las queries del catálogo. Opcional pero recomendado.
CREATE INDEX IF NOT EXISTS idx_libros_deleted_at         ON libros          (deleted_at);
CREATE INDEX IF NOT EXISTS idx_mangas_deleted_at         ON mangas          (deleted_at);
CREATE INDEX IF NOT EXISTS idx_comics_deleted_at         ON comics          (deleted_at);
CREATE INDEX IF NOT EXISTS idx_vinilos_deleted_at        ON vinilos         (deleted_at);
CREATE INDEX IF NOT EXISTS idx_cassettes_deleted_at      ON cassettes       (deleted_at);
CREATE INDEX IF NOT EXISTS idx_vhs_deleted_at            ON vhs             (deleted_at);
CREATE INDEX IF NOT EXISTS idx_dvd_deleted_at            ON dvd             (deleted_at);
CREATE INDEX IF NOT EXISTS idx_cartas_deleted_at         ON cartas          (deleted_at);
CREATE INDEX IF NOT EXISTS idx_video_games_deleted_at    ON video_games     (deleted_at);
CREATE INDEX IF NOT EXISTS idx_toys_deleted_at           ON toys            (deleted_at);
CREATE INDEX IF NOT EXISTS idx_action_figures_deleted_at ON action_figures  (deleted_at);
CREATE INDEX IF NOT EXISTS idx_scale_models_deleted_at   ON scale_models    (deleted_at);
CREATE INDEX IF NOT EXISTS idx_otros_deleted_at          ON otros           (deleted_at);
CREATE INDEX IF NOT EXISTS idx_usuarios_banned_at        ON usuarios        (banned_at);
