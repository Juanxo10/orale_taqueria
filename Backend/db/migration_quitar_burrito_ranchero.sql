-- Archiva el Burrito Ranchero (salió del menú). Corre una sola vez: la marca en configuracion evita
-- archivar otro producto que algún día se cree con el mismo nombre. Los pedidos viejos lo conservan.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM configuracion WHERE clave = 'quitado_burrito_ranchero') THEN
    UPDATE productos SET archivado = true, activo = false
    WHERE nombre = 'Burrito Ranchero' AND tipo = 'extra' AND NOT archivado;
    INSERT INTO configuracion (clave, valor) VALUES ('quitado_burrito_ranchero', 1);
  END IF;
END $$;
