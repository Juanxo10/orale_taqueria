-- Imágenes y videos que el dueño reemplaza desde el panel (si no hay fila, la página usa el original)
CREATE TABLE IF NOT EXISTS medios (
  clave       VARCHAR(40) PRIMARY KEY,
  tipo        VARCHAR(40) NOT NULL,
  datos       BYTEA       NOT NULL,
  actualizado TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Igual que las demás tablas: cerrada a la API REST de Supabase, solo entra el backend
ALTER TABLE public.medios ENABLE ROW LEVEL SECURITY;
