-- Textos de la portada que el dueño corrige desde el panel (si no hay fila, la página usa el original)
CREATE TABLE IF NOT EXISTS textos (
  clave       VARCHAR(40)  PRIMARY KEY,
  valor       VARCHAR(500) NOT NULL,
  actualizado TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Igual que las demás tablas: cerrada a la API REST de Supabase, solo entra el backend
ALTER TABLE public.textos ENABLE ROW LEVEL SECURITY;
