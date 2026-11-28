-- Cocina y barra: qué áreas ya terminaron su parte del pedido
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS areas_listas TEXT[] NOT NULL DEFAULT '{}';
