// Activa la edición de textos y muestra el cuadro para corregirlos (con vista previa en la misma página).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API_URL } from "../config";
import { apiFetch } from "../data/api";
import { TEXTOS, cargarTextos } from "../data/textos";
import { Edicion } from "../data/edicion";

const CSS = `
.ed-texto{outline:2px dashed #fbba24;outline-offset:2px;border-radius:4px;cursor:pointer;pointer-events:auto;}
.ed-texto:hover,.ed-texto:focus-visible{outline-style:solid;background:rgba(251,186,36,.25);}
.ed-dialogo{margin:auto auto 1rem;width:min(560px,calc(100% - 1.5rem));border:3px solid #fbba24;border-radius:18px;padding:1.1rem;background:#fff;color:#2a1204;font-family:'Plus Jakarta Sans',system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.55);}
.ed-dialogo::backdrop{background:rgba(0,0,0,.15);}
.ed-dialogo h2{font-size:1rem;font-weight:800;margin:0 0 .2rem;}
.ed-dialogo p{font-size:.78rem;color:#7a6558;margin:0 0 .6rem;}
.ed-dialogo textarea{width:100%;border:2px solid #ecdcc6;border-radius:10px;padding:.65rem .75rem;font-family:inherit;font-size:1rem;color:#2a1204;resize:none;}
.ed-cuenta{display:block;text-align:right;font-size:.72rem;color:#7a6558;margin-bottom:.6rem;}
.ed-acciones{display:flex;flex-wrap:wrap;gap:.5rem;}
.ed-acciones button{border:2px solid #ecdcc6;background:#fff;color:#2a1204;border-radius:999px;padding:.55rem 1.1rem;font-family:inherit;font-weight:800;font-size:.85rem;cursor:pointer;}
.ed-acciones .guardar{margin-left:auto;background:#fe2b24;border-color:#fe2b24;color:#fff;}
.ed-acciones button:disabled{opacity:.5;cursor:not-allowed;}
.ed-dialogo .ed-error{color:#991b1b;font-weight:700;margin:.6rem 0 0;}
`;

const limpiar = (v) => v.replace(/\s+/g, " ").trim();

function Dialogo({ clave, valor, onEscribir, onCerrar }) {
  const ref = useRef(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [original, max] = TEXTOS[clave];

  useEffect(() => {
    ref.current.showModal();
    document.querySelector(`[data-texto="${clave}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [clave]);

  const guardar = async (nuevo) => {
    setGuardando(true);
    setError("");
    try {
      // Dejar el texto original = quitar el cambio guardado
      const opciones = nuevo === original
        ? { method: "DELETE" }
        : { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ valor: nuevo }) };
      const res = await apiFetch(`${API_URL}/api/textos/${clave}`, opciones);
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "No se pudo guardar");
      await cargarTextos(true);
      onCerrar();
    } catch (e) {
      setError(e.message === "Failed to fetch" ? "Sin conexión con el servidor" : e.message);
      setGuardando(false);
    }
  };

  return (
    <dialog ref={ref} className="ed-dialogo" aria-labelledby="ed-titulo" onCancel={(e) => { e.preventDefault(); if (!guardando) onCerrar(); }}>
      <form onSubmit={(e) => { e.preventDefault(); if (limpiar(valor) && !guardando) guardar(limpiar(valor)); }}>
        <h2 id="ed-titulo">Cambiar texto</h2>
        <p>Mientras escribes lo ves en la página. Los clientes solo lo ven cuando pulses Guardar.</p>
        <textarea
          rows={max > 60 ? 4 : 2}
          maxLength={max}
          value={valor}
          aria-label="Texto"
          autoFocus
          onChange={(e) => onEscribir(e.target.value.replace(/\n/g, " "))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.form.requestSubmit(); } }}
        />
        <span className="ed-cuenta">{valor.length} / {max} letras</span>
        <div className="ed-acciones">
          <button type="button" disabled={guardando} onClick={() => guardar(original)}>Usar texto original</button>
          <button type="button" disabled={guardando} onClick={onCerrar}>Cancelar</button>
          <button type="submit" className="guardar" disabled={guardando || !limpiar(valor)}>{guardando ? "Guardando..." : "Guardar"}</button>
        </div>
        {error && <p className="ed-error" role="alert">{error}</p>}
      </form>
    </dialog>
  );
}

export default function EditorTextos({ activo, children }) {
  const [borrador, setBorrador] = useState(null); // { clave, valor }

  const abrir = useCallback((clave) => {
    // El texto que se ve ahora es el punto de partida
    setBorrador({ clave, valor: document.querySelector(`[data-texto="${clave}"]`)?.textContent || TEXTOS[clave][0] });
  }, []);
  const valorContexto = useMemo(() => (activo ? { abrir, borrador } : null), [activo, abrir, borrador]);

  return (
    <Edicion.Provider value={valorContexto}>
      {activo && <style>{CSS}</style>}
      {children}
      {activo && borrador && (
        <Dialogo
          key={borrador.clave}
          clave={borrador.clave}
          valor={borrador.valor}
          onEscribir={(valor) => setBorrador((b) => ({ ...b, valor }))}
          onCerrar={() => setBorrador(null)}
        />
      )}
    </Edicion.Provider>
  );
}
