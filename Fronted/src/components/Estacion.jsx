// Pantalla de cocina / barra: solo lo que hay que preparar, legible de lejos y con un toque por pedido.
import { useState } from "react";
import { groupExtras } from "../data/menuData";
import { AREAS, areaDe, areasDe, pendientesDe, minutosDesde } from "../data/areas";

const CSS = `
.kds{box-sizing:border-box;min-height:100vh;background:#1c0d04;color:#fff;font-family:'Plus Jakarta Sans',system-ui,sans-serif;padding-bottom:6rem;}
.kds *{box-sizing:border-box;margin:0;padding:0;}
.kds-top{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;padding:.9rem 1.25rem;background:#1c0d04;border-bottom:3px solid #fbba24;}
.kds-top h1{font-size:1.8rem;font-weight:900;text-transform:uppercase;letter-spacing:.04em;line-height:1;}
.kds-count{background:#fbba24;color:#2a1204;border-radius:999px;padding:.2rem .8rem;font-weight:800;font-size:.95rem;}
.kds-tools{margin-left:auto;display:flex;flex-wrap:wrap;gap:.5rem;}
.kds-tools button,.kds-tools select{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.35);border-radius:10px;padding:.5rem .8rem;font-family:inherit;font-weight:600;font-size:.85rem;cursor:pointer;}
.kds-tools option{color:#222;background:#fff;}
.kds-tools .on{background:#14532d;border-color:#4ade80;}
.kds-alerta{display:block;width:calc(100% - 2.5rem);margin:1rem 1.25rem 0;background:#fbba24;color:#2a1204;border:0;border-radius:12px;padding:.9rem;font-family:inherit;font-weight:800;font-size:1rem;cursor:pointer;}
.kds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:1rem;padding:1.25rem;align-items:start;}
.kds-card{background:#fff;color:#2a1204;border-radius:18px;overflow:hidden;border-top:10px solid #4ade80;}
.kds-card.media{border-top-color:#fbba24;}
.kds-card.tarde{border-top-color:#fe2b24;}
.kds-head{display:flex;justify-content:space-between;align-items:baseline;gap:.5rem;padding:.8rem 1.1rem 0;}
.kds-num{font-size:2.2rem;font-weight:900;line-height:1;}
.kds-time{font-weight:800;font-size:1rem;color:#7a6558;white-space:nowrap;}
.kds-card.tarde .kds-time{color:#c81812;}
.kds-sub{padding:.25rem 1.1rem .7rem;font-weight:600;color:#7a6558;border-bottom:2px dashed #ecdcc6;}
.kds-items{list-style:none;padding:.5rem 1.1rem;}
.kds-items li{display:flex;gap:.75rem;align-items:baseline;padding:.45rem 0;font-size:1.3rem;font-weight:700;line-height:1.25;}
.kds-qty{min-width:2.4rem;font-size:1.6rem;font-weight:900;color:#e0241d;}
.kds-nota{margin:0 1.1rem .7rem;background:#fff3d6;border-left:5px solid #fbba24;border-radius:8px;padding:.6rem .75rem;font-weight:700;overflow-wrap:anywhere;}
.kds-otra{margin:0 1.1rem .7rem;border-radius:8px;padding:.45rem .75rem;font-weight:700;font-size:.95rem;background:#f1ebe6;color:#5a4538;}
.kds-otra.lista{background:#dcfce7;color:#166534;}
.kds-actions{display:flex;gap:.5rem;padding:0 1.1rem 1.1rem;}
.kds-listo{flex:1;background:#15803d;color:#fff;border:0;border-radius:14px;padding:1.1rem;font-family:inherit;font-weight:900;font-size:1.5rem;letter-spacing:.08em;cursor:pointer;}
.kds-listo:active{transform:translateY(2px);}
.kds-listo:disabled{opacity:.5;}
.kds-print{background:#fff;border:2px solid #ecdcc6;border-radius:14px;padding:0 .9rem;font-family:inherit;font-weight:700;font-size:.85rem;color:#5a4538;cursor:pointer;}
.kds-vacio{text-align:center;padding:5rem 1rem;color:#c9b3a2;font-size:1.4rem;font-weight:700;}
.kds-undo{position:fixed;left:50%;bottom:1.25rem;transform:translateX(-50%);z-index:10;display:flex;align-items:center;gap:1rem;background:#fff;color:#2a1204;border-radius:999px;padding:.6rem .7rem .6rem 1.3rem;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.4);white-space:nowrap;}
.kds-undo button{background:#2a1204;color:#fff;border:0;border-radius:999px;padding:.55rem 1.1rem;font-family:inherit;font-weight:800;font-size:.9rem;cursor:pointer;}
`;

export default function Estacion({ area, orders, cargando, onCambiarArea, onMarcar, onImprimir, autoPrint, onAutoPrint, sonidoActivo, onActivarSonido, onSalir }) {
  const [ultimo, setUltimo] = useState(null); // último pedido marcado, para poder deshacer
  const [enviando, setEnviando] = useState(null);
  const pendientes = pendientesDe(orders, area, (o) => groupExtras(o.extraItems));
  const deshacible = ultimo && orders.find((o) => o.id === ultimo && ["nuevo", "preparando"].includes(o.status));

  const marcar = async (id, listo) => {
    setEnviando(id);
    if (await onMarcar(id, area, listo)) setUltimo(listo ? id : null);
    setEnviando(null);
  };

  return (
    // El navegador solo permite sonido después de un toque: el primero en cualquier parte lo activa
    <div className="kds" onPointerDown={sonidoActivo ? undefined : onActivarSonido}>
      <style>{CSS}</style>
      <header className="kds-top">
        <h1>{AREAS[area]}</h1>
        <span className="kds-count">{pendientes.length} por preparar</span>
        <div className="kds-tools">
          <button className={autoPrint ? "on" : ""} onClick={onAutoPrint}>Imprimir solo: {autoPrint ? "sí" : "no"}</button>
          <select value={area} onChange={(e) => onCambiarArea(e.target.value)} aria-label="Área de este equipo">
            <option value="">Volver a caja</option>
            {Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>Área: {v}</option>)}
          </select>
          <button onClick={onSalir}>Salir</button>
        </div>
      </header>

      {!sonidoActivo && <button className="kds-alerta">Toca aquí para activar el sonido de pedidos nuevos</button>}

      {cargando ? <p className="kds-vacio">Cargando pedidos…</p>
        : !pendientes.length ? <p className="kds-vacio" role="status">Todo al día. Los pedidos nuevos aparecen aquí solos.</p>
        : (
          <main className="kds-grid">
            {pendientes.map((o) => {
              const grupos = groupExtras(o.extraItems);
              const otra = areasDe(grupos).find((a) => a !== area);
              const otraLista = o.areas_listas?.includes(otra);
              const min = minutosDesde(o.hora);
              return (
                <article key={o.id} className={`kds-card${min >= 20 ? " tarde" : min >= 10 ? " media" : ""}`}>
                  <div className="kds-head">
                    <span className="kds-num">#{o.id}</span>
                    <span className="kds-time">hace {min} min</span>
                  </div>
                  <div className="kds-sub">{o.nombre} · {o.tipo_entrega === "recogida" ? "En el local" : "Domicilio"}</div>
                  <ul className="kds-items">
                    {grupos.filter((g) => areaDe(g.cat) === area).flatMap((g) => g.items).map(([nombre, cantidad]) => (
                      <li key={nombre}><span className="kds-qty">{cantidad}×</span>{nombre}</li>
                    ))}
                  </ul>
                  {o.notas && <p className="kds-nota">Nota: {o.notas}</p>}
                  {otra && <p className={`kds-otra${otraLista ? " lista" : ""}`}>También lleva {AREAS[otra].toLowerCase()}: {otraLista ? "ya está lista ✓" : "pendiente"}</p>}
                  <div className="kds-actions">
                    <button className="kds-listo" disabled={enviando === o.id} onClick={() => marcar(o.id, true)}>LISTO</button>
                    <button className="kds-print" onClick={() => onImprimir(o)}>Imprimir</button>
                  </div>
                </article>
              );
            })}
          </main>
        )}

      {deshacible && (
        <div className="kds-undo" role="status">
          Pedido #{deshacible.id} listo
          <button disabled={enviando === deshacible.id} onClick={() => marcar(deshacible.id, false)}>Deshacer</button>
        </div>
      )}
    </div>
  );
}
