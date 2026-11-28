const express = require("express");
const pool = require("../db");
const { authenticate, requireAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Solo se pueden cambiar estos textos, con este máximo de letras (deben coincidir con Fronted/src/data/textos.js)
const MAXIMOS = {
  "nav-inicio": 20,
  "nav-ubicacion": 20,
  "nav-sugerencias": 28,
  "nav-pedir": 18,
  "hero-etiqueta": 40,
  "hero-titulo": 40,
  "hero-destacado": 14,
  "hero-texto": 180,
  "hero-boton": 24,
  "hero-boton2": 20,
  "hero-sello": 30,
  "cinta-1": 30,
  "cinta-2": 30,
  "cinta-3": 30,
  "cinta-4": 30,
  "cinta-5": 30,
  "cinta-6": 30,
  "antojo-etiqueta": 30,
  "antojo-titulo-1": 24,
  "antojo-titulo-2": 16,
  "antojo-titulo-3": 16,
  "antojo1-titulo": 32,
  "antojo1-etiqueta": 20,
  "antojo1-texto": 110,
  "antojo2-titulo": 32,
  "antojo2-etiqueta": 20,
  "antojo2-texto": 110,
  "antojo3-titulo": 32,
  "antojo3-etiqueta": 20,
  "antojo3-texto": 110,
  "antojo4-titulo": 32,
  "antojo4-etiqueta": 20,
  "antojo4-texto": 110,
  "antojo-boton": 28,
  "proceso-titulo": 28,
  "proceso-destacado": 20,
  "paso1-titulo": 32,
  "paso1-texto": 160,
  "paso1-dato1": 20,
  "paso1-dato2": 20,
  "paso1-dato3": 20,
  "paso2-titulo": 32,
  "paso2-texto": 160,
  "paso2-dato1": 20,
  "paso2-dato2": 20,
  "paso3-titulo": 32,
  "paso3-texto": 160,
  "paso3-dato1": 20,
  "paso3-dato3": 20,
  "mosaico-titulo": 36,
  "mosaico-foto": 24,
  "mosaico-tiempo": 8,
  "mosaico-tiempo-texto": 28,
  "mosaico-boton": 18,
  "cierre-titulo": 36,
  "cierre-texto": 200,
  "cierre-boton": 24,
  "cierre-dato1": 30,
  "cierre-dato3": 30,
};

const claveValida = (req, res, next) =>
  Object.hasOwn(MAXIMOS, req.params.clave) ? next() : res.status(404).json({ error: "Ese texto no se puede cambiar" });

// GET /api/textos — público: solo los que fueron cambiados
router.get("/", async (_req, res) => {
  const { rows } = await pool.query("SELECT clave, valor FROM textos");
  res.json(rows);
});

router.put("/:clave", authenticate, requireAdmin, claveValida, async (req, res) => {
  const crudo = req.body?.valor;
  // Una sola línea y sin caracteres invisibles de control
  const valor = typeof crudo === "string" ? crudo.replace(/\s+/g, " ").replace(/\p{Cc}/gu, "").trim() : "";
  const max = MAXIMOS[req.params.clave];
  if (!valor) return res.status(400).json({ error: "El texto no puede quedar vacío" });
  if (valor.length > max) return res.status(400).json({ error: `Máximo ${max} letras` });
  await pool.query(
    `INSERT INTO textos (clave, valor) VALUES ($1, $2)
     ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor, actualizado = NOW()`,
    [req.params.clave, valor]
  );
  res.json({ ok: true });
});

router.delete("/:clave", authenticate, requireAdmin, claveValida, async (req, res) => {
  await pool.query("DELETE FROM textos WHERE clave = $1", [req.params.clave]);
  res.json({ ok: true });
});

module.exports = router;
