const pool = require("../db");
const { registrar } = require("./consentimientoService");

const ESTADOS_VALIDOS = ["nuevo", "preparando", "camino", "entregado", "cancelado"];
const METODOS_VALIDOS = ["Contraentrega en efectivo", "Transferencia Wompi", "Pedido de prueba"]; // "Pedido de prueba" solo lo acepta la ruta con sesión de personal
const TIPOS_ENTREGA_VALIDOS = ["domicilio", "recogida"];

// ── Caché en memoria para pedidos ───────────────────────
let _cache = null;
let _cacheTs = 0;
const CACHE_TTL = 30_000; // 30 s de TTL máximo
let _version = 0; // sube con cada cambio

function invalidarCache() {
  _cache = null;
  _cacheTs = 0;
  _version++;
}

// ── Crear pedido ─────────────────────────────────────────
async function crearPedido({ extraItems, cliente, metodo_pago, tipo_entrega = "domicilio", acepta_terminos, acepta_datos, ip, user_agent }) {
  // Autorización previa y expresa del cliente (Ley 1581 de 2012): sin ella no se guarda ningún dato
  if (acepta_terminos !== true || acepta_datos !== true) {
    throw { status: 400, message: "Debes aceptar los Términos de Servicio y autorizar el tratamiento de tus datos para hacer tu pedido" };
  }

  if (!METODOS_VALIDOS.includes(metodo_pago)) {
    throw { status: 400, message: "Método de pago no disponible" };
  }

  if (!TIPOS_ENTREGA_VALIDOS.includes(tipo_entrega)) {
    throw { status: 400, message: "Tipo de entrega no válido" };
  }

  const esRecogida = tipo_entrega === "recogida";
  // El efectivo (pagar en caja) solo aplica al recoger; los domicilios se pagan en línea
  if (!esRecogida && metodo_pago === "Contraentrega en efectivo") {
    throw { status: 400, message: "Los domicilios se pagan únicamente en línea (Wompi)" };
  }
  const { nombre, telefono, direccion, barrio, referencia, notas } = cliente || {};

  if (!nombre || !telefono) {
    throw { status: 400, message: "Faltan datos del cliente" };
  }
  if (!esRecogida && (!direccion || !barrio)) {
    throw { status: 400, message: "Faltan datos de entrega (dirección y barrio requeridos para domicilio)" };
  }
  // Límites de entrada: el formulario ya los aplica, aquí se exigen también en el servidor
  const largo = (v, max) => v == null || (typeof v === "string" && v.length <= max);
  if (!/^\d{7,10}$/.test(String(telefono).replace(/\D/g, "")) || typeof telefono !== "string" || typeof nombre !== "string") {
    throw { status: 400, message: "Datos del cliente no válidos" };
  }
  if (!largo(nombre, 80) || !largo(direccion, 200) || !largo(barrio, 60) || !largo(referencia, 150) || !largo(notas, 300)) {
    throw { status: 400, message: "Alguno de los textos es demasiado largo" };
  }
  if (!extraItems || typeof extraItems !== "object" || Array.isArray(extraItems)) {
    throw { status: 400, message: "Formato de pedido inválido" };
  }
  const lineas = Object.entries(extraItems).filter(([, q]) => q !== 0);
  if (lineas.length > 30 || lineas.some(([, q]) => !Number.isInteger(q) || q < 1 || q > 50)) {
    throw { status: 400, message: "Cantidades no válidas (entre 1 y 50 por producto)" };
  }
  if (!lineas.length) {
    throw { status: 400, message: "El pedido debe tener al menos un producto" };
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Leer toda la configuración de precios desde la DB (case-insensitive)
    const confRes = await client.query("SELECT LOWER(clave) AS clave, valor FROM configuracion");
    const conf = {};
    for (const row of confRes.rows) conf[row.clave] = Number(row.valor);

    const DOMICILIO_CONFIG = conf.domicilio        ?? conf.precio_domicilio        ?? 6000;
    const DOMICILIO       = esRecogida ? 0 : DOMICILIO_CONFIG;

    // Recopilar todos los nombres de productos necesarios
    const allNames = new Set();
    for (const name of Object.keys(extraItems || {})) {
      allNames.add(name);
    }

    // Obtener productos de la DB en una sola consulta
    const prodRes = await client.query(
      "SELECT id, nombre, tipo, precio FROM productos WHERE nombre = ANY($1) AND activo = true",
      [Array.from(allNames)]
    );
    const prodMap = {};
    for (const p of prodRes.rows) {
      prodMap[p.nombre] = p;
    }

    let subtotal = 0;

    // Calcular extras
    const extrasData = [];
    for (const [name, qty] of Object.entries(extraItems || {})) {
      if (qty <= 0) continue;
      const prod = prodMap[name];
      if (!prod) throw { status: 400, message: `Producto no encontrado: ${name}` };
      subtotal += prod.precio * qty;
      extrasData.push({ productoId: prod.id, cantidad: qty });
    }

    const notasFinal = notas || null;

    const total = subtotal + DOMICILIO;
    const numero_pedido = "P" + Date.now();

    // Insertar pedido
    // Pedidos Wompi arrancan como 'pendiente_pago' — se activan solo cuando el webhook confirma
    const estadoInicial = metodo_pago === "Transferencia Wompi" ? "pendiente_pago" : "nuevo";

    const pedidoRes = await client.query(
      `INSERT INTO pedidos
        (numero_pedido, nombre_cliente, telefono, direccion, barrio, referencia, notas, metodo_pago, subtotal, domicilio, total, estado, tipo_entrega, acepto_terminos_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, NOW())
       RETURNING id, numero_pedido, total`,
      [numero_pedido, nombre, telefono, esRecogida ? null : direccion, esRecogida ? null : barrio, referencia || null, notasFinal, metodo_pago, subtotal, DOMICILIO, total, estadoInicial, tipo_entrega]
    );
    const pedidoId = pedidoRes.rows[0].id;

    await registrar(client, { tipos: ["terminos", "datos"], pedidoId, ip, userAgent: user_agent });

    // Insertar extras
    for (const ext of extrasData) {
      await client.query(
        "INSERT INTO pedido_extras (pedido_id, producto_id, cantidad) VALUES ($1,$2,$3)",
        [pedidoId, ext.productoId, ext.cantidad]
      );
    }

    await client.query("COMMIT");
    return pedidoRes.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

// ── Listar pedidos ───────────────────────────────────────
async function listarPedidos() {
  if (_cache && Date.now() - _cacheTs < CACHE_TTL) return _cache;
  const version = _version;
  // 1 sola query para pedidos
  const pedidosRes = await pool.query(
    "SELECT * FROM pedidos WHERE estado != 'pendiente_pago' ORDER BY creado_en DESC LIMIT 1000" // tope: la lista no crece sin fin con los meses
  );
  if (!pedidosRes.rows.length) return [];

  const pedidoIds = pedidosRes.rows.map((p) => p.id);

  const extrasRes = await pool.query(
    `SELECT pe.pedido_id, pr.nombre, pe.cantidad
     FROM pedido_extras pe
     JOIN productos pr ON pe.producto_id = pr.id
     WHERE pe.pedido_id = ANY($1)`,
    [pedidoIds]
  );

  // Indexar extras por pedido_id
  const extrasByPedido = {};
  for (const e of extrasRes.rows) {
    if (!extrasByPedido[e.pedido_id]) extrasByPedido[e.pedido_id] = {};
    extrasByPedido[e.pedido_id][e.nombre] = e.cantidad;
  }

  const result = pedidosRes.rows.map((p) => {
    return {
      id: p.id,
      numero_pedido: p.numero_pedido,
      nombre: p.nombre_cliente,
      tel: p.telefono,
      addr: p.direccion,
      barrio: p.barrio,
      ref: p.referencia,
      notas: p.notas,
      pago: p.metodo_pago,
      tipo_entrega: p.tipo_entrega || "domicilio",
      status: p.estado,
      areas_listas: p.areas_listas || [],
      estado_pago: p.estado_pago,
      subtotal: p.subtotal,
      domicilio: p.domicilio,
      total: p.total,
      hora: p.creado_en,
      extraItems: extrasByPedido[p.id] || {},
    };
  });

  // Si algo cambió mientras se consultaba, esta lista ya es vieja: no se guarda en caché
  if (version === _version) {
    _cache = result;
    _cacheTs = Date.now();
  }
  return result;
}

// ── Cambiar estado ───────────────────────────────────────
async function cambiarEstado(id, estado) {
  if (!ESTADOS_VALIDOS.includes(estado)) {
    throw { status: 400, message: "Estado inválido" };
  }
  const res = await pool.query(
    "UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING id, estado",
    [estado, id]
  );
  if (!res.rows.length) {
    throw { status: 404, message: "Pedido no encontrado" };
  }
  invalidarCache();
  return res.rows[0];
}

// ── Marcar la parte de un área (cocina / barra) ──────────
// Un solo UPDATE: si las dos áreas marcan a la vez, ninguna borra la marca de la otra.
async function marcarArea(id, area, listo) {
  if (!["cocina", "barra"].includes(area) || typeof listo !== "boolean") {
    throw { status: 400, message: "Área inválida" };
  }
  const res = await pool.query(
    `UPDATE pedidos
     SET areas_listas = CASE WHEN $3::boolean THEN array_append(array_remove(areas_listas, $2::text), $2::text)
                             ELSE array_remove(areas_listas, $2::text) END,
         estado = 'preparando'
     WHERE id = $1 AND estado IN ('nuevo', 'preparando')
     RETURNING id, estado, areas_listas`,
    [id, area, listo]
  );
  if (!res.rows.length) {
    throw { status: 409, message: "El pedido ya no está en preparación" };
  }
  invalidarCache();
  return res.rows[0];
}

// ── Actualizar pago Wompi ─────────────────────────────────
// Llamado desde el webhook de Wompi para registrar el resultado
async function updateWompiPayment(numero_pedido, wompiTransactionId, estadoPago) {
  // Un pago todavía pendiente no cambia nada (antes cancelaba el pedido)
  if (!["aprobado", "rechazado", "error"].includes(estadoPago)) return null;

  // Si el pago fue aprobado → activar el pedido (pasa a 'nuevo' y aparece en admin)
  // Si fue rechazado/error  → cancelar el pedido (no aparece en admin)
  // Un mismo pedido puede tener varios intentos: el aprobado revive el pedido que canceló un intento fallido,
  // y un intento fallido no cancela el pedido ya pagado (solo la anulación de esa misma transacción).
  // Lo ya pagado y cancelado por el personal (estado_pago 'aprobado') no se revive.
  const nuevoEstado = estadoPago === "aprobado" ? "nuevo" : "cancelado";

  const res = await pool.query(
    `UPDATE pedidos
     SET wompi_transaction_id = $1, estado_pago = $2, estado = $3
     WHERE numero_pedido = $4
       AND metodo_pago = 'Transferencia Wompi'
       AND CASE WHEN $5::boolean
             THEN estado IN ('pendiente_pago', 'nuevo') OR (estado = 'cancelado' AND estado_pago IS DISTINCT FROM 'aprobado')
             ELSE estado = 'pendiente_pago' OR (estado = 'nuevo' AND wompi_transaction_id = $1)
           END
     RETURNING id, numero_pedido, estado_pago, estado`,
    [wompiTransactionId, estadoPago, nuevoEstado, numero_pedido, estadoPago === "aprobado"]
  );
  if (!res.rows.length) {
    throw { status: 404, message: "Pedido no encontrado" };
  }
  invalidarCache();
  return res.rows[0];
}

// ── Warmup: conecta al DB en cuanto arranca el servidor ──
async function warmup() {
  try {
    await pool.query("SELECT 1");
    console.log("✅ DB warmup OK");
  } catch (e) {
    console.error("⚠️  DB warmup falló:", e.message);
  }
}

// De varios intentos de un mismo pedido manda el aprobado; si no, uno que siga en curso
const elegirTransaccion = (lista) =>
  lista.find((t) => t.status === "APPROVED") || lista.find((t) => t.status === "PENDING") || lista[0];

// ── Job: revisar pedidos Wompi pendientes ──────────────────
async function revisarPendientesWompi() {
  let pendientes;
  try {
    const res = await pool.query(
      `SELECT numero_pedido, wompi_transaction_id
       FROM pedidos
       WHERE metodo_pago = 'Transferencia Wompi'
         AND (
           (estado = 'pendiente_pago' AND creado_en > NOW() - INTERVAL '24 hours')
           OR (estado = 'cancelado' AND estado_pago IN ('rechazado', 'error') AND creado_en > NOW() - INTERVAL '1 hour')
         )
         AND creado_en < NOW() - INTERVAL '2 minutes'`
    );
    pendientes = res.rows;
  } catch (e) {
    console.error("⚠️  Job Wompi - error consultando BD:", e.message);
    return;
  }

  // Cancelar automáticamente pedidos pendientes de pago con más de 24h
  try {
    const cancelados = await pool.query(
      `UPDATE pedidos SET estado = 'cancelado'
       WHERE estado = 'pendiente_pago'
         AND creado_en < NOW() - INTERVAL '24 hours'
       RETURNING numero_pedido`
    );
    if (cancelados.rowCount > 0) {
      console.log(`Job Wompi: cancelados ${cancelados.rowCount} pedido(s) expirado(s):`, cancelados.rows.map((r) => r.numero_pedido));
      invalidarCache();
    }
  } catch (e) {
    console.error("⚠️  Job Wompi - error cancelando expirados:", e.message);
  }

  if (!pendientes.length) {
    console.log("Job Wompi: sin pendientes recientes");
    return;
  }

  console.log(`Job Wompi: revisando ${pendientes.length} pedido(s) pendiente(s)`);

  // Siempre usar sandbox mientras WOMPI_PRIVATE_KEY sea de pruebas
  const privateKey = process.env.WOMPI_PRIVATE_KEY || "";
  const baseUrl = privateKey.startsWith("prv_prod")
    ? "https://production.wompi.co/v1"
    : "https://sandbox.wompi.co/v1";
  const headers = { Authorization: `Bearer ${privateKey}` };

  for (const pedido of pendientes) {
    try {
      const url = `${baseUrl}/transactions?reference=${pedido.numero_pedido}`;
      console.log(`Job Wompi: consultando ${url}`);

      const r = await fetch(url, { headers });
      const text = await r.text();
      console.log(`Job Wompi: respuesta ${r.status} → ${text.slice(0, 200)}`);
      if (!r.ok) continue;

      const data = JSON.parse(text);
      const tx = elegirTransaccion([].concat(data?.data || []));
      if (!tx) { console.log(`Job Wompi: sin transacción para ${pedido.numero_pedido}`); continue; }

      console.log(`Job Wompi: ${pedido.numero_pedido} status=${tx.status}`);

      const estadoPagoMap = { APPROVED: "aprobado", DECLINED: "rechazado", ERROR: "error", VOIDED: "rechazado" };
      const estadoPago = estadoPagoMap[tx.status];
      if (!estadoPago) { console.log(`Job Wompi: ${pedido.numero_pedido} aún PENDING`); continue; }

      await updateWompiPayment(tx.reference, tx.id, estadoPago);
      console.log(`✅ Pago recuperado: ${tx.reference} → ${estadoPago}`);
    } catch (e) {
      console.error(`⚠️  Job Wompi - error en ${pedido.numero_pedido}:`, e.message);
    }
  }
}

module.exports = { crearPedido, listarPedidos, cambiarEstado, marcarArea, updateWompiPayment, warmup, invalidarCache, revisarPendientesWompi };
