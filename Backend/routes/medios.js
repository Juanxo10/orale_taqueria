const express = require("express");
const pool = require("../db");
const { authenticate, requireAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

// Solo se pueden reemplazar estos espacios (deben coincidir con Fronted/src/data/medios.js)
const SOLO_IMAGEN = ["logo", "taco-lateral"];
const FOTO_O_VIDEO = ["foto-charola", "foto-nachos", "foto-salsa", "foto-cochinita", "foto-comal", "foto-plato", "video-comal", "video-proceso", "video-mosaico", "video-cierre"];
// shortcut: los archivos viven en la BD (sin storage externo); pasar a un bucket si la base se llena o el tráfico de videos pesa
const MAX = { imagen: 3 * 1024 * 1024, video: 20 * 1024 * 1024 };

// El tipo sale del contenido del archivo, no de lo que diga el navegador (así no entra SVG ni HTML)
function tipoReal(b) {
  if (b.length < 12) return null;
  const hex = b.subarray(0, 4).toString("hex");
  if (hex.startsWith("ffd8ff")) return "image/jpeg";
  if (hex === "89504e47") return "image/png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.toString("ascii", 4, 8) === "ftyp" && b.toString("ascii", 8, 12) !== "qt  ") return "video/mp4";
  if (hex === "1a45dfa3") return "video/webm";
  return null;
}

const claveValida = (req, res, next) =>
  SOLO_IMAGEN.includes(req.params.clave) || FOTO_O_VIDEO.includes(req.params.clave) ? next() : res.status(404).json({ error: "No existe ese espacio" });

// GET /api/medios — público: qué espacios están personalizados
router.get("/", async (_req, res) => {
  const { rows } = await pool.query("SELECT clave, tipo, (EXTRACT(EPOCH FROM actualizado) * 1000)::bigint::text AS version FROM medios");
  res.json(rows);
});

// GET /api/medios/:clave — público: el archivo. Admite Range, que Safari exige para reproducir video
router.get("/:clave", claveValida, async (req, res) => {
  const { clave } = req.params;
  const { rows: [m] } = await pool.query("SELECT tipo, octet_length(datos) AS total FROM medios WHERE clave = $1", [clave]);
  if (!m) return res.status(404).json({ error: "Sin archivo personalizado" });

  let ini = 0, fin = m.total - 1;
  const rango = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  if (rango && (rango[1] || rango[2])) {
    if (rango[1]) { ini = Number(rango[1]); if (rango[2]) fin = Math.min(Number(rango[2]), fin); }
    else ini = Math.max(m.total - Number(rango[2]), 0);
    if (ini > fin) return res.status(416).set("Content-Range", `bytes */${m.total}`).end();
    res.status(206).set("Content-Range", `bytes ${ini}-${fin}/${m.total}`);
  }
  const { rows: [parte] } = await pool.query("SELECT substring(datos FROM $2 FOR $3) AS datos FROM medios WHERE clave = $1", [clave, ini + 1, fin - ini + 1]);
  res.set({
    "Content-Type": m.tipo,
    "Accept-Ranges": "bytes",
    // La página está en otro dominio que el backend: sin esto helmet bloquea la imagen
    "Cross-Origin-Resource-Policy": "cross-origin",
    // La URL lleva ?v=<versión>: al cambiar el archivo cambia la URL, así que se puede guardar en caché
    "Cache-Control": req.query.v ? "public, max-age=31536000, immutable" : "no-cache",
  });
  res.end(parte.datos);
});

// PUT /api/medios/:clave — admin: reemplazar (el cuerpo es el archivo). La sesión se revisa antes de recibirlo
router.put("/:clave", authenticate, requireAdmin, claveValida, express.raw({ type: ["image/*", "video/*"], limit: MAX.video }), async (req, res) => {
  const { clave } = req.params;
  const tipo = Buffer.isBuffer(req.body) ? tipoReal(req.body) : null;
  const clase = tipo?.startsWith("video/") ? "video" : "imagen";
  if (!tipo || (clase === "video" && SOLO_IMAGEN.includes(clave))) {
    return res.status(400).json({ error: SOLO_IMAGEN.includes(clave) ? "Aquí solo va una imagen JPG, PNG o WebP" : "Sube una foto JPG, PNG o WebP, o un video MP4 o WebM" });
  }
  if (req.body.length > MAX[clase]) return res.status(413).json({ error: `El archivo pesa demasiado (máximo ${MAX[clase] / 1024 / 1024} MB)` });
  await pool.query(
    `INSERT INTO medios (clave, tipo, datos) VALUES ($1, $2, $3)
     ON CONFLICT (clave) DO UPDATE SET tipo = EXCLUDED.tipo, datos = EXCLUDED.datos, actualizado = NOW()`,
    [clave, tipo, req.body]
  );
  res.json({ ok: true });
});

// DELETE /api/medios/:clave — admin: volver al original
router.delete("/:clave", authenticate, requireAdmin, claveValida, async (req, res) => {
  await pool.query("DELETE FROM medios WHERE clave = $1", [req.params.clave]);
  res.json({ ok: true });
});

router.use((err, _req, res, next) =>
  err.type === "entity.too.large" ? res.status(413).json({ error: "El archivo pesa demasiado (máximo 20 MB)" }) : next(err)
);

module.exports = router;
