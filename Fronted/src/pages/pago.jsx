import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { API_URL } from "../config";
import { apiFetch } from "../data/api";
import { useMenu, DOM } from "../data/menuData";

import { almacenLocal, almacenSesion } from "../data/almacen";
const PRUEBA = "Pedido de prueba";
const fmt = (n) => "$" + Number(n).toLocaleString("es-CO");

// Mismos colores de la página del menú: negro, rojo y textos en blanco
const CSS = `
:root{--red:#f60202;--red-d:#a80000;--yel:#ff3b30;--bg:#000;--card:#121212;--card2:#1a1a1a;--line:#2e2e2e;--txt:#fff;--err:#ff7a70;}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Plus Jakarta Sans',sans-serif;background:var(--bg);color:var(--txt);min-height:100vh;}
.wrap{max-width:680px;margin:0 auto;padding:2.2rem 1.2rem 5rem;color-scheme:dark;}
.page-title{font-size:clamp(1.6rem,4vw,2.1rem);font-weight:800;margin-bottom:.25rem;}
.page-title span{color:var(--yel);}
.page-sub{font-size:.88rem;}
.slabel{font-size:1.05rem;font-weight:800;margin-bottom:.65rem;display:block;}
.summary-card{background:var(--card);border:1.5px solid var(--line);border-radius:16px;overflow:hidden;margin-bottom:1.6rem;}
.summary-head{padding:.95rem 1.2rem;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line);font-weight:800;}
.summary-head strong{background:var(--red);border-radius:999px;padding:.15rem .75rem;font-size:.82rem;white-space:nowrap;}
.summary-rows{padding:.5rem 1.2rem .8rem;}
.srow{display:flex;justify-content:space-between;gap:1rem;padding:.55rem 0;border-bottom:1px solid var(--line);font-size:.9rem;}
.srow:last-child{border-bottom:none;}
.srow .sv{font-weight:600;flex-shrink:0;}
.srow.stot{align-items:baseline;padding-top:.8rem;}
.srow.stot .sl{font-weight:800;font-size:1.05rem;}
.srow.stot .sv{font-size:1.25rem;font-weight:800;color:var(--yel);}
.form-card{background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:1.3rem 1.2rem;margin-bottom:1.4rem;}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;}
.form-group{display:flex;flex-direction:column;gap:.4rem;}
.form-group.full{grid-column:1/-1;}
label.fl{font-size:.85rem;font-weight:700;}
label.fl .req{color:var(--yel);margin-left:.2rem;}
input.fi,textarea.fi{border:1.5px solid #444;border-radius:12px;padding:.7rem .9rem;font:500 16px 'Plus Jakarta Sans',sans-serif;color:var(--txt);background:var(--card2);outline:none;transition:border-color .15s,box-shadow .15s;width:100%;}
.fi::placeholder{color:#a3a3a3;opacity:1;}
input.fi:focus,textarea.fi:focus{border-color:var(--yel);box-shadow:0 0 0 3px rgba(255,59,48,.25);}
input.fi:-webkit-autofill{-webkit-text-fill-color:#fff;box-shadow:0 0 0 99px var(--card2) inset;caret-color:#fff;}
input.fi.err,textarea.fi.err{border-color:var(--err);}
textarea.fi{resize:vertical;min-height:84px;}
.err-msg{font-size:.8rem;font-weight:600;color:var(--err);}
.consent{display:flex;gap:.7rem;align-items:flex-start;font-size:.85rem;line-height:1.5;cursor:pointer;}
.consent input{margin-top:.1rem;width:1.3rem;height:1.3rem;border:1.5px solid #8a8a8a;border-radius:6px;color:var(--red);flex-shrink:0;}
.consent input:not(:checked){background-color:var(--card2);}
.consent input:focus{--tw-ring-color:var(--yel);--tw-ring-offset-color:#000;}
.consent a{color:var(--yel);font-weight:700;text-decoration:underline;}
.pm-grid{display:flex;flex-direction:column;gap:.65rem;margin-bottom:1.6rem;}
.pm{background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:1rem 1.1rem;cursor:pointer;display:flex;align-items:center;gap:.9rem;transition:border-color .15s,background .15s;}
.pm:hover{border-color:#666;}
.pm.sel{border-color:var(--red);background:rgba(246,2,2,.14);}
.pm-icon{flex-shrink:0;width:34px;display:flex;justify-content:center;}
.pm-info strong{display:block;font-size:.98rem;font-weight:700;}
.pm-info span{font-size:.82rem;line-height:1.45;}
.pm-radio{margin-left:auto;width:24px;height:24px;border-radius:50%;border:2px solid #8a8a8a;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:800;color:#fff;flex-shrink:0;}
.pm.sel .pm-radio{background:var(--red);border-color:var(--red);}
.pm-info .pm-badge{display:table;background:#fff;color:var(--red-d);font-size:.66rem;font-weight:800;padding:.05rem .55rem;border-radius:999px;margin-top:.35rem;text-transform:uppercase;letter-spacing:.05em;}
.extra-panel{background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:1rem 1.2rem;margin-bottom:1.4rem;font-size:.87rem;line-height:1.6;}
.extra-panel strong{display:block;margin-bottom:.4rem;font-size:.95rem;}
.extra-panel ul{padding-left:1.1rem;list-style:disc;}
.extra-panel li{margin-bottom:.2rem;}
.extra-panel li::marker{color:var(--yel);}
.btn-card,.btn-wompi{width:100%;min-height:54px;padding:.9rem;background:var(--red);color:#fff;border:none;border-radius:14px;font:800 1rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;transition:background .15s;box-shadow:0 6px 24px rgba(246,2,2,.28);}
.btn-card:hover,.btn-wompi:hover{background:var(--red-d);}
.btn-card:disabled,.btn-wompi:disabled{opacity:.6;cursor:not-allowed;}
@media(max-width:560px){.form-grid{grid-template-columns:1fr;}.form-group.full{grid-column:1;}.wrap{padding:1.9rem 1rem 4rem;}}
`;

export default function Pago() {
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState(null);
  // Precio de cada adicional derivado de la misma fuente que usa menu.jsx (bug: productos nuevos cobrándose $0).
  const menu = useMenu();
  const PRECIOS_MENU = Object.fromEntries(menu.flatMap((c) => c.items).map((it) => [it.name, it.price]));

  // Delivery fields
  const [fname, setFname] = useState("");
  const [fphone, setFphone] = useState("");
  const [faddr, setFaddr] = useState("");
  const [fbarrio, setFbarrio] = useState("");
  const [freferencia, setFreferencia] = useState("");
  const [fnotes, setFnotes] = useState("");
  const [aceptaTerminos, setAceptaTerminos] = useState(false); // términos de servicio
  const [aceptaDatos, setAceptaDatos] = useState(false); // autorización de tratamiento de datos (Ley 1581 de 2012)

  // Field errors
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [payMethod, setPayMethod] = useState("wompi"); // "efectivo" (solo al recoger, se paga en caja) | "wompi"
  const [tipoEntrega, setTipoEntrega] = useState("domicilio"); // "domicilio" | "recogida"

  const fnameRef = useRef(null);
  const aceptaRef = useRef(null);
  const soloAcepta = useRef(false); // el único error es la casilla: ir a ella en vez de al nombre

  useEffect(() => {
    try {
      const raw = almacenLocal.get("orale_pedido");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Object.keys(parsed?.extraItems ?? {}).length) {
          navigate("/menu");
          return;
        }
        setOrderData(parsed);
      } else {
        navigate("/menu");
      }
    } catch {
      navigate("/menu");
    }
  }, [navigate]);

  const extraItems = orderData?.extraItems || {};

  const extrasSubtotal = Object.entries(extraItems).reduce((s, [n, qty]) => s + (PRECIOS_MENU[n] ?? 0) * (qty || 0), 0);
  const domicilioCosto = tipoEntrega === "recogida" ? 0 : DOM;
  const grandTotal = extrasSubtotal + domicilioCosto;

  const validateDelivery = () => {
    const e = {};
    const name = fname.trim();
    const phone = fphone.trim().replace(/\s/g, "");
    const addr = faddr.trim();
    const barrio = fbarrio.trim();

    if (!name) {
      e.fname = "Ingresa tu nombre";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]{2,80}$/.test(name)) {
      e.fname = "Solo letras, entre 2 y 80 caracteres";
    }

    if (!phone) {
      e.fphone = "Ingresa tu número";
    } else if (!/^\d{7,10}$/.test(phone)) {
      e.fphone = "Solo dígitos, entre 7 y 10 cifras";
    }

    if (tipoEntrega === "domicilio") {
      if (!addr) {
        e.faddr = "Ingresa tu dirección";
      } else if (addr.length < 5) {
        e.faddr = "Dirección demasiado corta";
      } else if (addr.length > 200) {
        e.faddr = "Máximo 200 caracteres";
      }

      if (!barrio) {
        e.fbarrio = "Ingresa el barrio";
      } else if (barrio.length < 2) {
        e.fbarrio = "Barrio demasiado corto";
      } else if (barrio.length > 60) {
        e.fbarrio = "Máximo 60 caracteres";
      }

      if (freferencia.trim().length > 150) {
        e.freferencia = "Máximo 150 caracteres";
      }
    }

    if (fnotes.trim().length > 300) {
      e.fnotes = "Máximo 300 caracteres";
    }

    if (!aceptaTerminos || !aceptaDatos) {
      e.acepta = "Debes marcar ambas casillas para continuar con tu pedido";
    }

    soloAcepta.current = Object.keys(e).join() === "acepta";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleConfirm = async (metodo = "Contraentrega en efectivo") => {
    if (isSubmitting) {
      return;
    }

    if (!validateDelivery()) {
      (soloAcepta.current ? aceptaRef : fnameRef).current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // Guardar pedido en backend
    const payload = {
      extraItems,
      cliente: {
        nombre: fname.trim(),
        telefono: fphone.trim(),
        direccion: tipoEntrega === "domicilio" ? faddr.trim() : "",
        barrio: tipoEntrega === "domicilio" ? fbarrio.trim() : "",
        referencia: tipoEntrega === "domicilio" ? freferencia.trim() : "",
        notas: fnotes.trim(),
      },
      metodo_pago: metodo,
      tipo_entrega: tipoEntrega,
      acepta_terminos: aceptaTerminos,
      acepta_datos: aceptaDatos,
    };

    try {
      setIsSubmitting(true);
      const res = await (metodo === PRUEBA ? apiFetch : fetch)(`${API_URL}/api/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        alert(data.error || "Error al crear el pedido");
        return;
      }

      const data = await res.json();
      const confirmedOrder = {
        ...data,
        extraItems,
        cliente: payload.cliente,
        metodo_pago: payload.metodo_pago,
      };

      try {
        almacenSesion.set("orale_ultimo_pedido", JSON.stringify(confirmedOrder));
      } catch {
        // noop
      }

      try {
        almacenLocal.remove("orale_pedido");
      } catch {
        // noop
      }

      navigate("/pedido-confirmado", {
        replace: true,
        state: { order: confirmedOrder },
      });
    } catch (err) {
      console.error("Error al crear pedido:", err);
      alert("No se pudo conectar con el servidor");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWompiPay = async () => {
    if (isSubmitting) return;

    if (!validateDelivery()) {
      (soloAcepta.current ? aceptaRef : fnameRef).current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const payload = {
      extraItems,
      cliente: {
        nombre: fname.trim(),
        telefono: fphone.trim(),
        direccion: tipoEntrega === "domicilio" ? faddr.trim() : "",
        barrio: tipoEntrega === "domicilio" ? fbarrio.trim() : "",
        referencia: tipoEntrega === "domicilio" ? freferencia.trim() : "",
        notas: fnotes.trim(),
      },
      metodo_pago: "Transferencia Wompi",
      tipo_entrega: tipoEntrega,
      acepta_terminos: aceptaTerminos,
      acepta_datos: aceptaDatos,
    };

    try {
      setIsSubmitting(true);
      const res = await fetch(`${API_URL}/api/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        const data = text ? JSON.parse(text) : {};
        alert(data.error || "Error al crear el pedido");
        return;
      }

      const data = await res.json();
      const confirmedOrder = {
        ...data,
        extraItems,
        cliente: payload.cliente,
        metodo_pago: payload.metodo_pago,
      };

      try {
        almacenSesion.set("orale_ultimo_pedido", JSON.stringify(confirmedOrder));
      } catch {
        // noop
      }

      try {
        almacenLocal.remove("orale_pedido");
      } catch {
        // noop
      }

      // Usar numero_pedido como referencia única
      const reference = data.numero_pedido || String(data.id);

      // ─── Pega tu llave pública de Wompi en Fronted/.env como VITE_WOMPI_PUBLIC_KEY ───
      const publicKey = import.meta.env.VITE_WOMPI_PUBLIC_KEY || "";

      // Obtener hash de integridad desde el backend (requerido por Wompi)
      const hashRes = await fetch(`${API_URL}/api/wompi/integrity-hash`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });
      if (!hashRes.ok) {
        const err = await hashRes.json().catch(() => ({}));
        alert(err.error || "Error al generar el hash de pago");
        return;
      }
      const { integrity, amountInCents: montoServidor } = await hashRes.json();

      const wompiUrl = new URL("https://checkout.wompi.co/p/");
      wompiUrl.searchParams.set("public-key", publicKey);
      wompiUrl.searchParams.set("currency", "COP");
      wompiUrl.searchParams.set("amount-in-cents", String(montoServidor));
      wompiUrl.searchParams.set("reference", reference);
      wompiUrl.searchParams.set("signature:integrity", integrity);
      // Solo incluir redirect-url en producción (HTTPS); localhost no está permitido por Wompi
      if (window.location.protocol === "https:") {
        wompiUrl.searchParams.set("redirect-url", `${window.location.origin}/pedido-confirmado`);
      }

      window.location.href = wompiUrl.toString();
    } catch (err) {
      console.error("Error al iniciar pago Wompi:", err);
      alert("No se pudo conectar con el servidor");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>

      <Navbar
        active="menu"
        position="sticky"
        showLinks={false}
        rightSlot={<button
            className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-label-md text-label-md text-on-primary hover:bg-white hover:text-surface transition-colors"
            onClick={() => navigate("/menu")}
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>Menú
          </button>}
      />

      <div className="wrap">
        <div style={{ marginBottom: "1.4rem" }}>
          <h1 className="page-title">Confirmar <span>pedido</span></h1>
          <div className="page-sub">Revisa tu pedido, elige cómo recibirlo y confirma.</div>
        </div>

        {/* Resumen del pedido */}
        <div className="summary-card">
          <div className="summary-head">
            <span>Resumen del pedido</span>
            <strong>{Object.values(extraItems).reduce((s, q) => s + q, 0)} producto{Object.values(extraItems).reduce((s, q) => s + q, 0) !== 1 ? "s" : ""}</strong>
          </div>
          <div className="summary-rows">
            {Object.keys(extraItems).filter((nombre) => (extraItems[nombre] || 0) > 0).map((nombre) => {
              const qty = extraItems[nombre];
              return (
                <div key={nombre} className="srow">
                  <span className="sl">{nombre} ×{qty}</span>
                  <span className="sv">{fmt((PRECIOS_MENU[nombre] ?? 0) * qty)}</span>
                </div>
              );
            })}
            <div className="srow">
              <span className="sl">Domicilio</span>
              <span className="sv">{tipoEntrega === "recogida" ? <span style={{color:"var(--yel)",fontWeight:700}}>Gratis (recogida)</span> : fmt(DOM)}</span>
            </div>
            <div className="srow stot">
              <span className="sl">Total estimado</span>
              <span className="sv">{fmt(grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Tipo de entrega */}
        <span className="slabel">Cómo quieres recibir tu pedido</span>
        <div className="pm-grid" style={{marginBottom:"1.2rem"}}>
          <div className={`pm${tipoEntrega === "domicilio" ? " sel" : ""}`} onClick={() => { setTipoEntrega("domicilio"); setPayMethod("wompi"); }}>
            <div className="pm-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--yel)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></div>
            <div className="pm-info">
              <strong>Domicilio a tu dirección</strong>
              <span>Te lo llevamos donde estés. Costo adicional de {fmt(DOM)}.</span>
            </div>
            <div className="pm-radio">{tipoEntrega === "domicilio" ? "✓" : ""}</div>
          </div>
          <div className={`pm${tipoEntrega === "recogida" ? " sel" : ""}`} onClick={() => setTipoEntrega("recogida")}>
            <div className="pm-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--yel)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>
            <div className="pm-info">
              <strong>Recoger en tienda / Comer aquí</strong>
              <span>Ven a Órale Taquería y recoge tu pedido. Sin costo de domicilio.</span>
              <span className="pm-badge">Gratis</span>
            </div>
            <div className="pm-radio">{tipoEntrega === "recogida" ? "✓" : ""}</div>
          </div>
        </div>

        {/* Datos de entrega */}
        <span className="slabel">{tipoEntrega === "recogida" ? "Tus datos de contacto" : "Datos de entrega"}</span>
        <div className="form-card">
          <div className="form-grid">
            <div className="form-group">
              <label className="fl" htmlFor="fname">Nombre completo<span className="req">*</span></label>
              <input ref={fnameRef} className={`fi${errors.fname ? " err" : ""}`} type="text" id="fname" placeholder="Tu nombre" autoComplete="name" maxLength={80} value={fname} onChange={(e) => setFname(e.target.value)} />
              {errors.fname && <span className="err-msg show">{errors.fname}</span>}
            </div>
            <div className="form-group">
              <label className="fl" htmlFor="fphone">WhatsApp / Celular<span className="req">*</span></label>
              <input className={`fi${errors.fphone ? " err" : ""}`} type="tel" id="fphone" placeholder="300 000 0000" autoComplete="tel" maxLength={10} value={fphone} onChange={(e) => setFphone(e.target.value.replace(/[^\d\s]/g, ""))} />
              {errors.fphone && <span className="err-msg show">{errors.fphone}</span>}
            </div>
            {tipoEntrega === "domicilio" && (
              <>
                <div className="form-group full">
                  <label className="fl" htmlFor="faddr">Dirección<span className="req">*</span></label>
                  <input className={`fi${errors.faddr ? " err" : ""}`} type="text" id="faddr" placeholder="Calle, carrera, número, apartamento…" autoComplete="street-address" maxLength={200} value={faddr} onChange={(e) => setFaddr(e.target.value)} />
                  {errors.faddr && <span className="err-msg show">{errors.faddr}</span>}
                </div>
                <div className="form-group">
                  <label className="fl" htmlFor="fbarrio">Barrio<span className="req">*</span></label>
                  <input className={`fi${errors.fbarrio ? " err" : ""}`} type="text" id="fbarrio" placeholder="Ej: El Prado" maxLength={60} value={fbarrio} onChange={(e) => setFbarrio(e.target.value)} />
                  {errors.fbarrio && <span className="err-msg show">{errors.fbarrio}</span>}
                </div>
                <div className="form-group">
                  <label className="fl" htmlFor="freferencia">Referencia (opcional)</label>
                  <input className={`fi${errors.freferencia ? " err" : ""}`} type="text" id="freferencia" placeholder="Ej: casa amarilla, portón negro" maxLength={150} value={freferencia} onChange={(e) => setFreferencia(e.target.value)} />
                  {errors.freferencia && <span className="err-msg show">{errors.freferencia}</span>}
                </div>
              </>
            )}
            <div className="form-group full">
              <label className="fl" htmlFor="fnotes">Notas adicionales (opcional)</label>
              <textarea className={`fi${errors.fnotes ? " err" : ""}`} id="fnotes" placeholder="Alergias, instrucciones especiales, sin picante…" maxLength={300} value={fnotes} onChange={(e) => setFnotes(e.target.value)} />
              {errors.fnotes && <span className="err-msg show">{errors.fnotes}</span>}
            </div>
          </div>
        </div>

        <div className="form-group full" ref={aceptaRef} style={{marginBottom:"1.2rem"}}>
          <label className="consent">
            <input type="checkbox" checked={aceptaTerminos} onChange={(e) => { setAceptaTerminos(e.target.checked); if (e.target.checked && aceptaDatos) setErrors((p) => ({ ...p, acepta: undefined })); }} />
            <span>
              Leí y acepto los <a href="/terminos" target="_blank" rel="noopener noreferrer">Términos de Servicio</a> y la{" "}
              <a href="/reembolsos" target="_blank" rel="noopener noreferrer">Política de Cancelaciones y Reembolsos</a>.
            </span>
          </label>
          <label className="consent" style={{marginTop:".6rem"}}>
            <input type="checkbox" checked={aceptaDatos} onChange={(e) => { setAceptaDatos(e.target.checked); if (e.target.checked && aceptaTerminos) setErrors((p) => ({ ...p, acepta: undefined })); }} />
            <span>
              Autorizo el tratamiento de mis datos personales (nombre, teléfono y dirección) solo para gestionar y entregar este pedido, según la{" "}
              <a href="/privacidad" target="_blank" rel="noopener noreferrer">Política de Privacidad</a>.
            </span>
          </label>
          {errors.acepta && <span className="err-msg show">{errors.acepta}</span>}
        </div>

        {/* Forma de pago */}
        <span className="slabel">Forma de pago</span>
        <div className="pm-grid">
          {tipoEntrega === "recogida" && (
          <div className={`pm${payMethod === "efectivo" ? " sel" : ""}`} onClick={() => setPayMethod("efectivo")}>
            <div className="pm-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--yel)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 9v6M10 10h3a1 1 0 0 1 0 2h-2a1 1 0 0 0 0 2h3"/></svg></div>
            <div className="pm-info">
              <strong>Pagar en caja</strong>
              <span>Pagas directamente en la tienda al recoger tu pedido.</span>
            </div>
            <div className="pm-radio">{payMethod === "efectivo" ? "✓" : ""}</div>
          </div>
          )}
          <div className={`pm${payMethod === "wompi" ? " sel" : ""}`} onClick={() => setPayMethod("wompi")}>
            <div className="pm-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--yel)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/></svg></div>
            <div className="pm-info">
              <strong>Pago en transferencia</strong>
              <span>Paga en línea con tarjeta, PSE o Nequi mediante Wompi.</span>
              <span className="pm-badge">En línea</span>
            </div>
            <div className="pm-radio">{payMethod === "wompi" ? "✓" : ""}</div>
          </div>
        </div>

        {/* Panel contraentrega */}
        {payMethod === "efectivo" && tipoEntrega === "recogida" && (
          <div className="extra-panel show">
            <strong>¿Cómo funciona?</strong>
            <ul>
              <li>Confirmas tu pedido desde esta página</li>
              <li>Preparamos tu pedido</li>
              <li>Vienes a la tienda y pagas en caja</li>
              <li>¡Disfruta!</li>
            </ul>
          </div>
        )}

        {/* Panel Wompi */}
        {payMethod === "wompi" && (
          <div className="extra-panel show">
            <strong>Pago seguro en línea</strong>
            <ul>
              <li>Serás redirigido a la plataforma de pagos Wompi</li>
              <li>Puedes pagar con tarjeta débito/crédito, PSE o Nequi</li>
              <li>Una vez confirmado el pago, tu pedido entra al sistema</li>
              <li>¡Disfruta!</li>
            </ul>
          </div>
        )}

        {/* CTA */}
        <div>
          {payMethod === "efectivo" && tipoEntrega === "recogida" ? (
            <button className="btn-card" onClick={() => handleConfirm()} disabled={isSubmitting}>
              {isSubmitting ? "Creando pedido..." : "Confirmar pedido"}
            </button>
          ) : (
            <button className="btn-wompi" onClick={handleWompiPay} disabled={isSubmitting}>
              {isSubmitting ? "Redirigiendo..." : "Pagar con transferencia"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
