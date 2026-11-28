// Modo edición de la portada (panel → "Editar mi página"): un botón sobre cada foto o video y una barra con la ayuda.
import { useState } from "react";
import { API_URL } from "../config";
import { apiFetch } from "../data/api";
import { ESPACIOS, useMedios, cargarMedios } from "../data/medios";

const CSS = `
.ed-caja{position:absolute;z-index:30;top:10px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:94%;font-family:'Plus Jakarta Sans',system-ui,sans-serif;}
.ed-fila{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;}
.ed-btn{display:inline-block;background:#fff;color:#2a1204;border:2px solid #fbba24;border-radius:999px;padding:.5rem .9rem;font-size:.8rem;line-height:1.2;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.45);text-align:center;}
.ed-btn:hover{background:#fbba24;}
.ed-btn:focus-within,.ed-btn:focus-visible{outline:3px solid #fff;outline-offset:2px;}
.ed-btn input{position:absolute;opacity:0;width:1px;height:1px;}
.ed-btn.ocupado{opacity:.7;cursor:wait;}
.ed-nota{background:rgba(0,0,0,.75);color:#fff;border-radius:8px;padding:.2rem .55rem;font-size:.7rem;font-weight:600;text-align:center;}
.ed-nota.ok{background:#14532d;}
.ed-nota.error{background:#991b1b;}
.ed-barra{position:fixed;left:0;right:0;bottom:0;z-index:200;display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:.6rem 1rem;background:#2a1204;border-top:4px solid #fbba24;color:#fff;padding:.7rem 1rem;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:.82rem;}
.ed-barra p{flex:1;min-width:220px;line-height:1.45;align-self:center;}
.ed-barra .ed-caja{position:static;transform:none;}
.ed-salir{background:#fe2b24;color:#fff;border:2px solid #fff;border-radius:999px;padding:.5rem 1rem;font-weight:800;font-size:.82rem;cursor:pointer;}
.ed-espacio{height:7rem;background:#2a1204;}
`;

const MB = 1024 * 1024;

// Reduce las fotos a 1600 px y las pasa a WebP (conserva la transparencia) para que la página cargue rápido
async function reducirImagen(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new Error("No se pudo leer la foto. Usa JPG, PNG o WebP"); });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, "image/webp", 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function BotonMedio({ clave, nota, etiqueta }) {
  const medio = useMedios();
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState(null); // { texto, error }
  const { soloImagen } = ESPACIOS[clave];

  const intentar = async (opciones, exito) => {
    setOcupado(true);
    setMensaje(null);
    try {
      const cuerpo = await opciones();
      const res = await apiFetch(`${API_URL}/api/medios/${clave}`, cuerpo);
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "No se pudo guardar");
      await cargarMedios(true);
      setMensaje({ texto: exito });
    } catch (e) {
      setMensaje({ texto: e.message === "Failed to fetch" ? "Sin conexión con el servidor" : e.message, error: true });
    }
    setOcupado(false);
  };

  const subir = (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!file) return;
    intentar(async () => {
      const esVideo = file.type.startsWith("video/");
      if (esVideo && !["video/mp4", "video/webm"].includes(file.type)) throw new Error("Ese video no sirve: usa MP4 o WebM");
      if (esVideo && file.size > 20 * MB) throw new Error("El video pesa más de 20 MB. Recórtalo o comprímelo");
      const body = esVideo ? file : await reducirImagen(file);
      return { method: "PUT", headers: { "Content-Type": body.type }, body };
    }, "¡Listo! Ya lo ven tus clientes");
  };

  const restaurar = () => {
    if (window.confirm("¿Volver al original? El archivo que subiste se borra.")) intentar(async () => ({ method: "DELETE" }), "Original restaurado");
  };

  return (
    <div className="ed-caja">
      <style>{CSS}</style>
      <div className="ed-fila">
        <label className={`ed-btn${ocupado ? " ocupado" : ""}`}>
          {ocupado ? "Subiendo..." : etiqueta || (soloImagen ? "📷 Cambiar foto" : "📷 Cambiar por foto o video")}
          <input type="file" accept={`image/jpeg,image/png,image/webp${soloImagen ? "" : ",video/mp4,video/webm"}`} disabled={ocupado} onChange={subir} />
        </label>
        {medio.cambiado(clave) && <button type="button" className="ed-btn" disabled={ocupado} onClick={restaurar}>↩ Original</button>}
      </div>
      {mensaje ? <span className={`ed-nota ${mensaje.error ? "error" : "ok"}`} role="status">{mensaje.texto}</span> : nota && <span className="ed-nota">{nota}</span>}
    </div>
  );
}

export function BarraEdicion({ onSalir }) {
  return (
    <>
      <style>{CSS}</style>
      <div className="ed-espacio" />
      <div className="ed-barra">
        <p><b>Estás editando tu página.</b> Textos: toca los que tienen borde punteado. Fotos y videos: usa el botón que está sobre cada uno; lo que subas <b>se publica de inmediato</b> (videos MP4 o WebM, máximo 20 MB).</p>
        <BotonMedio clave="logo" etiqueta="📷 Cambiar logo" />
        <BotonMedio clave="taco-lateral" etiqueta="📷 Cambiar taco decorativo" />
        <button type="button" className="ed-salir" onClick={onSalir}>✓ Terminar y volver al panel</button>
      </div>
    </>
  );
}
