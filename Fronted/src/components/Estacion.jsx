// Pantalla de cocina / barra: mismo diseño del panel (usa sus estilos), solo con lo que le toca preparar al área.
import { Fragment, useState } from "react";
import { groupExtras } from "../data/menuData";
import { AREAS, areaDe, areasDe, contarDe, pendientesDe, minutosDesde } from "../data/areas";
import { useMedios } from "../data/medios";

// Lo único propio de esta pantalla; todo lo demás viene del CSS del panel
const CSS = `
.estacion .nav-right{display:flex !important;flex-wrap:wrap;justify-content:flex-end;}
.estacion select.btn-historial option{color:#222;background:#fff;}
.estacion .stats-bar{justify-content:flex-start;}
.estacion .orders-wrap{padding-top:.9rem;padding-bottom:5rem;}
.estacion .orders-grid{align-items:start;}
.estacion-undo{position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:.75rem;white-space:nowrap;background:#fff;border:3px solid var(--gold);border-radius:999px;padding:.45rem .5rem .45rem 1.1rem;font-size:.82rem;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.25);}
`;

export default function Estacion({ area, orders, cargando, estiloPanel, onCambiarArea, onMarcar, onImprimir, autoPrint, onAutoPrint, errorImpresora, sonidoActivo, onActivarSonido, onSalir }) {
  const medio = useMedios();
  const [ultimo, setUltimo] = useState(null); // último pedido marcado, para poder deshacer
  const [enviando, setEnviando] = useState(null);
  const pendientes = pendientesDe(orders, area, (o) => groupExtras(o.extraItems));
  const listos = orders.filter((o) => o.areas_listas?.includes(area) && o.status !== "cancelado").length;
  const deshacible = ultimo && orders.find((o) => o.id === ultimo && ["nuevo", "preparando"].includes(o.status));

  const marcar = async (id, listo) => {
    setEnviando(id);
    if (await onMarcar(id, area, listo)) setUltimo(listo ? id : null);
    setEnviando(null);
  };

  return (
    // El navegador solo permite sonido después de un toque: el primero en cualquier parte lo activa
    <div className="estacion" onPointerDown={sonidoActivo ? undefined : onActivarSonido}>
      <style>{estiloPanel + CSS}</style>

      <div className="topnav">
        <div className="brand-wrap">
          <img src={medio("logo")} alt="" className="brand-logo" />
          <div>
            <div className="brand-name">Órale Tacos</div>
            <div className="brand-sub">Pedidos de {AREAS[area]}</div>
          </div>
          <span className="admin-badge">{AREAS[area]}</span>
        </div>
        <div className="nav-right">
          <select className="btn-historial" value={area} onChange={(e) => onCambiarArea(e.target.value)} aria-label="Área de este equipo">
            <option value="">Volver a caja</option>
            {Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>Área: {v}</option>)}
          </select>
          <button className={`btn-historial${autoPrint ? " active" : ""}`} onClick={onAutoPrint} title="Imprime la comanda sola cuando llega un pedido">🖨️ Auto: {autoPrint ? "ON" : "OFF"}</button>
          <button className={`btn-historial${sonidoActivo ? " active" : ""}`} onClick={onActivarSonido}>{sonidoActivo ? "Sonido activo" : "Activar sonido"}</button>
          <div className="live-dot"><span></span> En vivo</div>
          <button className="btn-logout" onClick={onSalir}>Salir</button>
        </div>
      </div>

      {errorImpresora && (
        <div role="alert" style={{ background: "#b91c1c", color: "#fff", padding: "1.5rem 1rem .75rem", fontWeight: 700 }}>
          No se pudo imprimir. Revisa que la impresora esté prendida, con papel y en la misma red, y que Chrome tenga permiso. ({errorImpresora})
        </div>
      )}

      <div className="stats-bar">
        <div className="stat"><div className="stat-num">{pendientes.length}</div><div className="stat-lbl">Por preparar</div></div>
        <div className="stat-sep"></div>
        <div className="stat"><div className="stat-num">{listos}</div><div className="stat-lbl">Listos hoy</div></div>
      </div>

      <div className="orders-wrap">
        <div className="orders-grid">
          {cargando || !pendientes.length ? (
            <div className="empty-state" style={{ gridColumn: "1/-1" }} role="status">
              <div className="ei">--</div>
              <p>{cargando ? "Cargando pedidos..." : "No hay pedidos por preparar"}</p>
            </div>
          ) : pendientes.map((o) => {
            const grupos = groupExtras(o.extraItems);
            const propios = grupos.filter((g) => areaDe(g.cat) === area);
            const otra = areasDe(grupos).find((a) => a !== area);
            const otraLista = o.areas_listas?.includes(otra);
            const min = minutosDesde(o.hora);
            return (
              <div key={o.id} className="order-card">
                <div className="oc-head">
                  <div className="oc-num">Pedido #{o.id}</div>
                  <span className={`status-badge ${o.status}`}>{o.status === "nuevo" ? "Nuevo" : "Preparando"}</span>
                </div>
                <div className="oc-body">
                  <div className="oc-client">
                    <div className="avatar">{o.nombre.split(" ").slice(0, 2).map((p) => p[0]).join("").toUpperCase()}</div>
                    <div>
                      <div className="client-name">{o.nombre}</div>
                      <div className="client-phone">{o.tipo_entrega === "recogida" ? "Recogida en tienda / Come aquí" : "Domicilio"}</div>
                    </div>
                  </div>
                  <div className="bowl-item" style={{ marginBottom: ".85rem" }}><div className="bowl-tags"><span className="btag inc">Desechables +{contarDe(propios)}</span></div></div>
                  {propios.map(({ cat, items }) => (
                    <Fragment key={cat}>
                      <span className="oc-section-lbl">{cat}</span>
                      <div className="bowl-item" style={{ marginBottom: ".85rem" }}>
                        <div className="bowl-tags">
                          {items.map(([nombre, cantidad]) => <span key={nombre} className="btag caf">{nombre} ×{cantidad}</span>)}
                        </div>
                      </div>
                    </Fragment>
                  ))}
                  {o.notas && (<>
                    <span className="oc-section-lbl">Notas</span>
                    <div className="bowl-item" style={{ marginBottom: ".85rem", overflowWrap: "anywhere" }}><div className="addr-text">{o.notas}</div></div>
                  </>)}
                  {otra && <span className="pay-tag">{AREAS[otra]}: {otraLista ? "lista ✓" : "pendiente"}</span>}
                </div>
                <div className="oc-footer">
                  <div>
                    <div className="price-total">{min} min</div>
                    <div className="price-sub">en espera</div>
                  </div>
                  <div className="footer-actions">
                    <button className="btn-print" onClick={() => onImprimir(o)} title="Imprimir comanda">🖨️ Imprimir</button>
                    <button className="action-btn btn-advance" disabled={enviando === o.id} onClick={() => marcar(o.id, true)}>Marcar como listo</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {deshacible && (
        <div className="estacion-undo" role="status">
          Pedido #{deshacible.id} listo
          <button className="action-btn btn-advance" disabled={enviando === deshacible.id} onClick={() => marcar(deshacible.id, false)}>Deshacer</button>
        </div>
      )}
    </div>
  );
}
