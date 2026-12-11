import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import MenuIcon from "../components/MenuIcons";
import Navbar from "../components/Navbar";
import { API_URL } from "../config";
import { useMenu, DOM } from "../data/menuData";

import { almacenLocal } from "../data/almacen";
const fmt = (n) => "$" + n.toLocaleString("es-CO");
// Fotos de productos: guardar en src/assets/menu/ con el nombre exacto del producto (ej. "Tacos Carnitas.jpg").
const FOTOS = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/menu/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" }))
    .map(([path, url]) => [path.split("/").pop().replace(/\.\w+$/, ""), url])
);

const CSS = `
:root{--red:#f60202;--red-d:#a80000;--yel:#ff3b30;--bg:#000000;--card:#121212;--card2:#1a1a1a;--line:#2e2e2e;--txt:#ffffff;--mut:#ffffff;}
.mn{font-family:'Plus Jakarta Sans',sans-serif;background:var(--bg);color:var(--txt);min-height:100vh;}
.mn *{box-sizing:border-box;}
.mn-body{position:relative;}
.mn-glow{position:sticky;top:0;height:100vh;margin-bottom:-100vh;overflow:hidden;pointer-events:none;z-index:0;background:radial-gradient(520px circle at var(--mx,50%) var(--my,30%),rgba(246,2,2,.18),transparent 65%);}
.mn-bw{position:absolute;transform:translate3d(calc(var(--px,0) * var(--k) * 1px),calc(var(--py,0) * var(--k) * 1px),0);transition:transform .6s ease-out;}
.mn-blob{width:100%;height:100%;border-radius:50%;filter:blur(90px);animation:mn-drift ease-in-out infinite alternate;}
@keyframes mn-drift{0%{transform:translate(0,0) scale(1);}50%{transform:translate(8vw,6vh) scale(1.2);}100%{transform:translate(-6vw,12vh) scale(.9);}}
@media(prefers-reduced-motion:reduce){.mn-blob{animation:none;}.mn-bw{transition:none;}}
.mn-hero,.mn-wrap,.mn-closed{position:relative;z-index:1;}
.mn-hero{max-width:1200px;margin:0 auto;padding:2rem 1.25rem 1.2rem;}
.mn-hero h1{font-size:clamp(1.7rem,4vw,2.4rem);font-weight:800;line-height:1.1;}
.mn-hero h1 span{color:var(--yel);}
.mn-eyebrow{display:block;color:var(--yel);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-bottom:.5rem;}
.mn-chips{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.8rem;}
.mn-chips span{border:1.5px solid var(--line);border-radius:999px;padding:.3rem .8rem;font-size:.8rem;font-weight:600;color:var(--mut);}
.mn-tabs{position:sticky;top:calc(var(--nav-h,72px) + 14px);z-index:40;background:transparent;border-bottom:1px solid transparent;transition:background .25s,border-color .25s;}
.mn-tabs.stuck{background:rgba(0,0,0,.55);backdrop-filter:blur(12px);border-bottom-color:var(--line);}
.mn-tabs-in{max-width:1200px;margin:0 auto;padding:.7rem 1.25rem;display:flex;gap:.5rem;overflow-x:auto;scrollbar-width:none;}
.mn-tabs-in::-webkit-scrollbar{display:none;}
@media(min-width:960px){.mn-tabs-in{flex-wrap:wrap;overflow:visible;}}
.mn-tab{display:flex;align-items:center;gap:.45rem;flex-shrink:0;border:1.5px solid rgba(245,245,245,.22);background:rgba(0,0,0,.38);color:var(--txt);border-radius:999px;padding:.45rem .95rem;font:600 .85rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;white-space:nowrap;transition:all .15s;}
.mn-tab:hover{border-color:var(--yel);}
.mn-tab.on{background:var(--yel);border-color:var(--yel);color:#fff;}
.mn-wrap{max-width:1200px;margin:0 auto;padding:1rem 1.25rem 7rem;display:grid;grid-template-columns:minmax(0,1fr);gap:2rem;}
@media(min-width:960px){.mn-wrap{grid-template-columns:minmax(0,1fr) 300px;padding-bottom:3rem;}}
.mn-sec{margin-bottom:2.2rem;}
.mn-sec h2{font-size:1.35rem;font-weight:800;display:flex;align-items:center;gap:.6rem;margin-bottom:.35rem;color:var(--txt);}
.mn-sec h2 svg{color:var(--yel);}
.mn-note{color:var(--yel);font-size:.82rem;font-weight:600;margin-bottom:.8rem;}
.mn-grid{display:grid;grid-template-columns:1fr;gap:.75rem;margin-top:.8rem;}
.mn-item{background:rgba(18,18,18,.88);backdrop-filter:blur(6px);border:1.5px solid var(--line);border-radius:14px;padding:1rem;display:flex;flex-direction:column;gap:.5rem;transition:border-color .15s;}
.mn-item.sel{border-color:var(--yel);}
.mn-item.off{opacity:.5;}
.mn-img{aspect-ratio:4/3;margin:-1rem -1rem .1rem;border-radius:12px 12px 0 0;overflow:hidden;background:rgba(255,255,255,.05);display:flex;align-items:center;justify-content:center;color:var(--mut);font-size:.75rem;}
.mn-img img{width:100%;height:100%;object-fit:cover;object-position:center;}
.mn-img.tall{aspect-ratio:3/4;}
.mn-img.ancha{aspect-ratio:3/2;}
.mn-name{font-weight:700;font-size:1rem;line-height:1.25;}
.mn-desc{color:var(--mut);font-size:.8rem;line-height:1.5;flex:1;}
.mn-foot{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-top:auto;padding-top:.3rem;}
.mn-price{color:var(--yel);font-weight:800;font-size:1.05rem;}
.mn-add{background:var(--red);color:#fff;border:none;border-radius:999px;padding:.5rem 1.1rem;font:700 .85rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;transition:background .15s;}
.mn-add:hover{background:var(--red-d);}
.mn-step{display:flex;align-items:center;background:var(--card2);border-radius:999px;border:1.5px solid var(--yel);}
.mn-step button{width:34px;height:34px;border:none;background:transparent;color:var(--yel);font-size:1.2rem;font-weight:700;cursor:pointer;border-radius:50%;}
.mn-step span{min-width:1.4rem;text-align:center;font-weight:800;font-size:.9rem;}
.mn-out{font-size:.72rem;font-weight:700;color:var(--mut);border:1px solid var(--line);border-radius:999px;padding:.3rem .7rem;}
.mn-cart{background:var(--card);border:1.5px solid var(--line);border-radius:18px;display:flex;flex-direction:column;overflow:hidden;}
.mn-aside{display:none;}
@media(min-width:960px){.mn-aside{display:block;position:sticky;top:calc(var(--nav-h,72px) + 140px);align-self:start;}}
.mn-cart h3{font-size:1.05rem;font-weight:800;padding:1rem 1.2rem;border-bottom:1px solid var(--line);}
.mn-lines{padding:.5rem 1.2rem;max-height:46vh;overflow-y:auto;}
.mn-empty{color:var(--mut);font-size:.88rem;text-align:center;padding:1.8rem 0;}
.mn-line{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.65rem 0;border-bottom:1px solid var(--line);}
.mn-line:last-child{border-bottom:none;}
.mn-line-n{font-size:.88rem;font-weight:600;line-height:1.25;}
.mn-line-p{color:var(--mut);font-size:.78rem;margin-top:.1rem;}
.mn-line .mn-step button{width:28px;height:28px;font-size:1rem;}
.mn-tot{padding:1rem 1.2rem;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:.35rem;}
.mn-row{display:flex;justify-content:space-between;font-size:.85rem;color:var(--mut);}
.mn-row.big{color:var(--txt);font-size:1.05rem;font-weight:800;margin-top:.2rem;}
.mn-go{margin-top:.6rem;width:100%;background:var(--red);color:#fff;border:none;border-radius:12px;padding:.85rem;font:800 .95rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;transition:background .15s;}
.mn-mas{min-height:44px;background:none;border:none;color:var(--txt);font:700 .92rem 'Plus Jakarta Sans',sans-serif;text-decoration:underline;cursor:pointer;}
.mn-go:hover{background:var(--red-d);}
.mn-go:disabled{background:var(--line);color:var(--mut);cursor:not-allowed;}
.mn-bar{position:fixed;left:0;right:0;bottom:0;z-index:40;padding:.75rem 1rem calc(.75rem + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--bg) 35%);}
@media(min-width:960px){.mn-bar{display:none;}}
.mn-bar button{width:100%;background:var(--red);color:#fff;border:none;border-radius:14px;padding:.95rem 1.1rem;font:800 .95rem 'Plus Jakarta Sans',sans-serif;display:flex;justify-content:space-between;align-items:center;cursor:pointer;box-shadow:0 6px 24px rgba(246,2,2,.28);}
.mn-sheet{position:fixed;inset:auto 0 0;margin:0 auto;width:100%;max-width:560px;max-height:88dvh;padding:0;border:none;background:var(--card);color:var(--txt);border-radius:20px 20px 0 0;overflow:hidden;animation:mn-up .22s ease-out;}
.mn-sheet[open]{display:flex;flex-direction:column;}
.mn-sheet::backdrop{background:rgba(0,0,0,.7);}
@keyframes mn-up{from{transform:translateY(40px);opacity:0;}}
@media(prefers-reduced-motion:reduce){.mn-sheet,.mn-aviso{animation:none;}}
html:has(.mn-sheet[open]){overflow:hidden;}
@media(min-width:620px){.mn-sheet{inset:0;margin:auto;height:fit-content;border-radius:20px;}}
.mn-sheet .mn-cart{border:none;border-radius:0;min-height:0;}
.mn-sheet .mn-lines{max-height:none;flex:1;min-height:0;overscroll-behavior:contain;}
.mn-sheet .mn-tot{padding-bottom:calc(1rem + env(safe-area-inset-bottom));}
.mn-cart h3{display:flex;align-items:center;justify-content:space-between;}
.mn-close{width:44px;height:44px;margin:-.6rem -.8rem -.6rem 0;background:none;border:none;color:var(--txt);font-size:1.2rem;cursor:pointer;}
.mn-det{overflow-y:auto;overscroll-behavior:contain;}
.mn-det img{display:block;width:100%;max-height:52dvh;object-fit:contain;background:#000;}
.mn-det .mn-close{position:absolute;top:.6rem;right:.6rem;margin:0;border-radius:50%;background:rgba(0,0,0,.75);z-index:1;}
.mn-det-txt{padding:1.1rem 1.2rem .4rem;}
.mn-det-txt h3{font-size:1.25rem;font-weight:800;padding-right:2.5rem;}
.mn-det-txt p{margin-top:.5rem;font-size:.95rem;line-height:1.55;}
.mn-det .mn-foot{position:sticky;bottom:0;background:var(--card);padding:.9rem 1.2rem calc(.9rem + env(safe-area-inset-bottom));}
.mn-det .mn-price{font-size:1.2rem;margin-top:.2rem;}
.mn-det .mn-add{flex:1;min-height:50px;padding:.6rem 1rem;font-size:1rem;}
.mn-det .mn-step button{width:46px;height:46px;}
.mn-step button:disabled{opacity:.35;cursor:not-allowed;}
.mn-step svg{display:block;margin:auto;}
.mn-aviso{width:fit-content;max-width:100%;margin:0 auto .5rem;padding:.55rem 1rem;border-radius:999px;background:#fff;color:#000;font-size:.88rem;font-weight:700;animation:mn-up .2s ease-out;}
.mn-aviso::before{content:"✓ ";color:#12813b;}
.mn-bar .mn-cuenta{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;padding:0 .4rem;margin-right:.6rem;border-radius:999px;background:#fff;color:var(--red-d);font-size:.85rem;}
.mn-closed{max-width:480px;margin:0 auto;text-align:center;padding:5rem 1.5rem;}
.mn-closed h2{font-size:1.5rem;font-weight:800;margin:.6rem 0;}
.mn-closed p{color:var(--mut);margin-bottom:1.4rem;}
.mn-item.ver{cursor:pointer;}
button.mn-img{border:none;padding:0;font:inherit;cursor:pointer;}
/* Buscador y filtro de precio */
.mn-filtros{display:flex;gap:.6rem;margin-top:1rem;max-width:560px;}
.mn-filtros input,.mn-filtros select{height:46px;border:1.5px solid var(--line);border-radius:14px;background-color:var(--card2);color-scheme:dark;color:var(--txt);font:500 16px 'Plus Jakarta Sans',sans-serif;padding:0 .9rem;}
.mn-filtros input{flex:1;min-width:0;}
.mn-filtros input::placeholder{color:#bdbdbd;}
.mn-filtros select{flex:0 1 auto;min-width:0;max-width:48%;padding-right:2.3rem;cursor:pointer;}
.mn-filtros :focus-visible{outline:2px solid var(--yel);outline-offset:1px;}
.mn-wrap{scroll-margin-top:calc(var(--nav-h,72px) + 76px);}
.mn-nada{text-align:center;padding:3rem 1rem;}
.mn-nada p{margin-bottom:1rem;}
/* Tableta y computador: tarjetas compactas, 3 por fila */
@media(min-width:620px){
  .mn-tab{font-size:.78rem;padding:.35rem .8rem;}
  .mn-sec h2{font-size:1.15rem;}
  .mn-grid{grid-template-columns:repeat(3,minmax(0,1fr));}
  .mn-grid .mn-item{padding:.75rem;gap:.35rem;}
  .mn-grid .mn-img.mn-img{aspect-ratio:3/2;margin:-.75rem -.75rem .1rem;}
  .mn-grid .mn-img.tall img{object-fit:contain;}
  .mn-grid .mn-name{font-size:.9rem;}
  .mn-grid .mn-desc{font-size:.74rem;line-height:1.4;flex:none;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;}
  .mn-grid .mn-foot{flex-wrap:wrap;}
  .mn-grid .mn-price{font-size:.92rem;}
  .mn-grid .mn-add{font-size:.78rem;padding:.4rem .85rem;}
  .mn-grid .mn-step button{width:30px;height:30px;font-size:1.05rem;}
}
/* Celular: lista compacta (texto a la izquierda, foto y botón a la derecha); la foto completa se ve al tocar el plato */
@media(max-width:619px){
  .mn-glow{display:none;}
  .mn-hero{padding:1.7rem 1rem .1rem;}
  .mn-eyebrow{display:none;}
  .mn-hero h1{font-size:1.6rem;}
  .mn-chips{margin-top:.3rem;gap:.3rem;}
  .mn-chips span{border:none;padding:0;font-size:.85rem;font-weight:500;}
  .mn-tabs{top:var(--nav-h,72px);}
  .mn-tabs.stuck{background:var(--bg);backdrop-filter:none;}
  .mn-tabs-in{padding:1.4rem 1rem .7rem;}
  .mn-tab{min-height:44px;background:var(--card2);border-color:var(--line);}
  .mn-wrap{padding:.6rem 1rem 7rem;}
  .mn-sec{margin-bottom:1.6rem;}
  .mn-sec h2{font-size:1.2rem;}
  .mn-note{font-weight:500;line-height:1.45;margin-bottom:0;}
  .mn-grid{gap:0;margin-top:.2rem;}
  .mn-grid .mn-item{display:grid;grid-template-columns:minmax(0,1fr) 46%;grid-template-rows:auto 1fr auto;column-gap:.9rem;row-gap:.3rem;padding:1rem 0;background:none;backdrop-filter:none;border:none;border-bottom:1px solid var(--line);border-radius:0;}
  .mn-grid .mn-item:last-child{border-bottom:none;}
  .mn-grid .mn-img.mn-img{grid-column:2;grid-row:1/3;width:100%;aspect-ratio:3/2;align-self:start;margin:0;border-radius:12px;}
  .mn-grid .mn-img.sin{display:none;}
  .mn-grid .mn-name{grid-column:1;grid-row:1;}
  .mn-grid .mn-desc{grid-column:1;grid-row:2;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;align-self:start;line-height:1.4;}
  .mn-grid .mn-foot{display:contents;}
  .mn-grid .mn-price{grid-column:1;grid-row:3;align-self:center;}
  .mn-grid .mn-foot>:last-child{grid-column:2;grid-row:3;min-height:44px;}
  .mn-grid .mn-img.sin~.mn-foot>:last-child{grid-row:1/4;align-self:center;}
  .mn-grid .mn-add{background:rgba(246,2,2,.16);border:1.5px solid var(--red);}
  .mn-grid .mn-step{justify-content:space-between;background:var(--red);border-color:var(--red);color:#fff;}
  .mn-grid .mn-step button{color:#fff;}
  .mn-grid .mn-step button,.mn-line .mn-step button{width:42px;height:42px;font-size:1.2rem;}
  .mn-out{display:flex;align-items:center;justify-content:center;font-size:.8rem;}
}
`;

// Hoja que sube desde abajo. <dialog> nativo: cierra con Escape o con "atrás" en Android, y no deja tocar el fondo.
function Hoja({ titulo, onCerrar, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref} className="mn-sheet" aria-label={titulo}
      onClick={(e) => { if (e.target === ref.current) onCerrar(); }}
      onClose={() => { if (ref.current && !ref.current.open) onCerrar(); }}
    >
      {children}
    </dialog>
  );
}

const Basura = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
);

// Plato en grande: se elige la cantidad y un solo botón la guarda y cierra. enPedido = cuántos hay ya en el pedido.
function Detalle({ plato, enPedido, agotado, onGuardar, onCerrar }) {
  const [n, setN] = useState(enPedido || 1);
  const { name, price, desc, img } = plato;
  return (
    <Hoja titulo={name} onCerrar={onCerrar}>
      <div className="mn-det">
        <button className="mn-close" onClick={onCerrar} aria-label="Cerrar">✕</button>
        {img && <img src={img} alt={name} />}
        <div className="mn-det-txt">
          <h3>{name}</h3>
          <div className="mn-price">{fmt(price)}</div>
          {desc && <p>{desc}</p>}
        </div>
        <div className="mn-foot">
          {agotado ? <span className="mn-out">Agotado</span> : (
            <>
              <div className="mn-step">
                <button onClick={() => setN(n - 1)} disabled={n <= (enPedido ? 0 : 1)} aria-label="Menos">−</button>
                <span aria-live="polite">{n}</span>
                <button onClick={() => setN(n + 1)} disabled={n >= 50} aria-label="Más">+</button>
              </div>
              <button className="mn-add" onClick={() => onGuardar(n)}>
                {n === 0 ? "Quitar del pedido" : `${enPedido ? "Actualizar" : "Agregar"} · ${fmt(price * n)}`}
              </button>
            </>
          )}
        </div>
      </div>
    </Hoja>
  );
}

// El pedido a medio armar, para no perderlo al volver del pago o recargar
const pedidoGuardado = () => {
  try { return JSON.parse(almacenLocal.get("orale_pedido"))?.extraItems || {}; } catch { return {}; }
};

export default function Menu() {
  const navigate = useNavigate();
  const [tiendaAbierta, setTiendaAbierta] = useState(null);
  const [desactivados, setDesactivados] = useState(new Set());
  const [extraItems, setExtraItems] = useState(pedidoGuardado);
  const MENU = useMenu();
  const [activeCat, setActiveCat] = useState(null); // categoría elegida; null = todo el menú
  const [buscar, setBuscar] = useState("");
  const [tope, setTope] = useState(0); // precio máximo; 0 = cualquiera
  const [sheet, setSheet] = useState(false);
  const [aviso, setAviso] = useState(null); // confirmación breve sobre "Ver mi pedido"
  const avisoTimer = useRef(null);
  const avisar = (texto) => {
    setAviso(texto);
    clearTimeout(avisoTimer.current);
    avisoTimer.current = setTimeout(() => setAviso(null), 2500);
  };
  const [detalle, setDetalle] = useState(null); // producto abierto en grande
  const glowRef = useRef(null);
  const waveRef = useRef(null);
  const rootRef = useRef(null);
  const tabsRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/api/tienda/estado`)
      .then((r) => r.json())
      .then((d) => setTiendaAbierta(d.abierto))
      .catch(() => setTiendaAbierta(false));
    fetch(`${API_URL}/api/tienda/productos`)
      .then((r) => r.json())
      .then((d) => setDesactivados(new Set(d.desactivados)))
      .catch(() => {});
  }, []);

  // El navbar es sticky y su alto cambia por breakpoint: se mide y se expone como --nav-h
  useEffect(() => {
    if (tiendaAbierta !== true) return;
    const nav = document.querySelector(".glass-nav");
    const setH = () => rootRef.current?.style.setProperty("--nav-h", (nav?.offsetHeight ?? 72) + "px");
    setH();
    addEventListener("resize", setH);
    return () => removeEventListener("resize", setH);
  }, [tiendaAbierta]);

  // Resplandor que sigue al puntero + ondas de agua (canvas) que nacen al moverlo. Sin re-render.
  useEffect(() => {
    const el = glowRef.current, cv = waveRef.current;
    if (tiendaAbierta !== true || !el || !cv || matchMedia("(prefers-reduced-motion: reduce), (max-width: 619px)").matches) return;
    const ctx = cv.getContext("2d");
    const fit = () => { const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit();
    let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty, lx = -999, ly = -999, raf;
    const waves = [];
    const emit = (px, py, big) => { waves.push({ x: px, y: py, r: 0, max: big ? 190 : 110 + Math.random() * 40, speed: big ? 1.6 : 1.1 }); if (waves.length > 8) waves.shift(); };
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (Math.hypot(tx - lx, ty - ly) > 110) { lx = tx; ly = ty; emit(tx, ty - el.getBoundingClientRect().top, false); }
    };
    const down = (e) => emit(e.clientX, e.clientY - el.getBoundingClientRect().top, true);
    const tick = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x + "px");
      el.style.setProperty("--my", y - el.getBoundingClientRect().top + "px");
      el.style.setProperty("--px", (x / innerWidth - 0.5).toFixed(3));
      el.style.setProperty("--py", (y / innerHeight - 0.5).toFixed(3));
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalCompositeOperation = "lighter";
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.r += w.speed;
        const life = 1 - w.r / w.max;
        if (life <= 0) { waves.splice(i, 1); continue; }
        for (let k = 0; k < 1; k++) {
          const rr = w.r - k * 16;
          if (rr <= 0) continue;
          ctx.beginPath();
          ctx.arc(w.x, w.y, rr, 0, 6.2832);
          ctx.strokeStyle = `rgba(255,${40 + k * 30},${30 + k * 20},${life * 0.2})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r);
        g.addColorStop(0, "rgba(246,2,2,0)"); g.addColorStop(0.85, `rgba(246,2,2,${life * 0.05})`); g.addColorStop(1, "rgba(246,2,2,0)");
        ctx.fillStyle = g;
        ctx.fillRect(w.x - w.r, w.y - w.r, w.r * 2, w.r * 2);
      }
      raf = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    addEventListener("resize", fit);
    tick();
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerdown", down); removeEventListener("resize", fit); cancelAnimationFrame(raf); };
  }, [tiendaAbierta]);

  // Al bajar: marca la barra de categorías cuando queda pegada arriba
  useEffect(() => {
    const el = tabsRef.current;
    if (tiendaAbierta !== true || !el) return;
    const on = () => el.classList.toggle("stuck", el.getBoundingClientRect().top <= (parseFloat(getComputedStyle(el).top) || 0) + 1);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [tiendaAbierta]);

  // Al elegir categoría: la deja a la vista en la barra y vuelve al comienzo de la lista
  useEffect(() => {
    const fila = tabsRef.current?.firstElementChild, tab = fila?.querySelector(".mn-tab.on");
    fila?.scrollTo({ left: tab ? tab.offsetLeft - (fila.clientWidth - tab.offsetWidth) / 2 : 0, behavior: "smooth" });
    if (tabsRef.current?.classList.contains("stuck")) document.querySelector(".mn-wrap")?.scrollIntoView();
  }, [activeCat]);

  const plano = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const visibles = MENU.filter(({ cat }) => !activeCat || cat === activeCat)
    .map((c) => ({ ...c, items: c.items.filter((i) => (!tope || i.price <= tope) && plano(`${i.name} ${i.desc || ""} ${c.cat}`).includes(plano(buscar.trim()))) }))
    .filter((c) => c.items.length);
  const quitarFiltros = () => { setActiveCat(null); setBuscar(""); setTope(0); };

  const setQty = (name, delta) => setExtraItems((prev) => {
    const q = (prev[name] || 0) + delta;
    if (q <= 0) { const n = { ...prev }; delete n[name]; return n; }
    if (q > 50) return prev; // mismo tope que valida el servidor
    return { ...prev, [name]: q };
  });

  const lines = MENU.flatMap((c) => c.items).filter(({ name }) => extraItems[name] > 0 && !desactivados.has(name));
  const totalQty = lines.reduce((s, { name }) => s + extraItems[name], 0);
  if (sheet && !totalQty) setSheet(false); // quedó vacío: se cierra, y no se reabre solo al agregar otro
  const extrasTotal = lines.reduce((s, { name, price }) => s + extraItems[name] * price, 0);

  useEffect(() => {
    if (Object.keys(extraItems).length) almacenLocal.set("orale_pedido", JSON.stringify({ extraItems }));
    else almacenLocal.remove("orale_pedido");
  }, [extraItems]);

  const irAPago = () => {
    if (!totalQty) return;
    // Solo lo que se ve en "Tu pedido": sin agotados ni productos que ya no están en el menú
    almacenLocal.set("orale_pedido", JSON.stringify({ extraItems: Object.fromEntries(lines.map(({ name }) => [name, extraItems[name]])) }));
    navigate("/pago");
  };

  const cantidad = (name) => (
    <div className="mn-step">
      <button onClick={() => setQty(name, -1)} aria-label={`Quitar ${name}`}>{extraItems[name] === 1 ? <Basura /> : "−"}</button>
      <span aria-live="polite">{extraItems[name]}</span>
      <button onClick={() => setQty(name, 1)} aria-label={`Agregar ${name}`}>+</button>
    </div>
  );
  const control = (name) => desactivados.has(name) ? <span className="mn-out">Agotado</span>
    : extraItems[name] ? cantidad(name)
    : <button className="mn-add" onClick={() => { setQty(name, 1); avisar(`Agregaste ${name}`); }} aria-label={`Agregar ${name}`}>Agregar</button>;

  const cart = (
    <div className="mn-cart">
      <h3>
        Tu pedido
        {sheet && <button className="mn-close" onClick={() => setSheet(false)} aria-label="Cerrar">✕</button>}
      </h3>
      <div className="mn-lines">
        {!lines.length && <p className="mn-empty">Aún no has agregado nada. Toca "Agregar" en cualquier producto.</p>}
        {lines.map(({ name, price }) => (
          <div key={name} className="mn-line">
            <div>
              <div className="mn-line-n">{name}</div>
              <div className="mn-line-p">{fmt(price * extraItems[name])}</div>
            </div>
            {cantidad(name)}
          </div>
        ))}
      </div>
      <div className="mn-tot">
        <div className="mn-row"><span>Productos</span><span>{fmt(extrasTotal)}</span></div>
        <div className="mn-row"><span>Domicilio (gratis si recoges)</span><span>{fmt(DOM)}</span></div>
        <div className="mn-row big"><span>Total estimado</span><span>{totalQty ? fmt(extrasTotal + DOM) : "—"}</span></div>
        <button className="mn-go" disabled={!totalQty} onClick={irAPago}>Continuar al pago</button>
        {sheet && <button className="mn-mas" onClick={() => setSheet(false)}>Agregar más platos</button>}
      </div>
    </div>
  );

  return (
    <div className="mn" ref={rootRef}>
      <style>{CSS}</style>
      <Navbar
        active="menu"
        position="sticky"
        showLinks={false}
        rightSlot={<button
            className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-label-md text-label-md text-on-primary hover:bg-white hover:text-surface transition-colors"
            onClick={() => navigate("/")}
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>Inicio
          </button>}
      />

      {tiendaAbierta === null && (
        <div className="mn-closed"><h2>Verificando disponibilidad…</h2></div>
      )}

      {tiendaAbierta === false && (
        <div className="mn-closed">
          
          <h2>No estamos recibiendo pedidos</h2>
          <p>En este momento la tienda está cerrada. Vuelve más tarde durante nuestro horario de servicio.</p>
          <button className="mn-add" onClick={() => navigate("/")}>← Volver al inicio</button>
        </div>
      )}

      {tiendaAbierta === true && (
        <>
          <div className="mn-body">
            <div className="mn-glow" ref={glowRef} aria-hidden="true">
              <canvas ref={waveRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
              <div className="mn-bw" style={{ "--k": 120, left: "-10%", top: "-5%", width: 560, height: 560 }}><div className="mn-blob" style={{ background: "rgba(246,2,2,.45)", animationDuration: "14s" }} /></div>
              <div className="mn-bw" style={{ "--k": -90, right: "-12%", top: "25%", width: 640, height: 640 }}><div className="mn-blob" style={{ background: "rgba(168,0,0,.3)", animationDuration: "19s" }} /></div>
              <div className="mn-bw" style={{ "--k": 70, left: "25%", bottom: "-18%", width: 520, height: 520 }}><div className="mn-blob" style={{ background: "rgba(120,0,0,.25)", animationDuration: "23s" }} /></div>
            </div>
                      <header className="mn-hero">
            <span className="mn-eyebrow">Elige lo que se te antoje, compa</span>
            <h1>Nuestro <span>menú</span></h1>
            <div className="mn-chips"><span>Te lo llevamos</span><span>o lo recoges en tienda</span></div>
            <div className="mn-filtros" role="search">
              <input type="search" value={buscar} onChange={(e) => { setBuscar(e.target.value); setActiveCat(null); }} placeholder="Buscar plato" aria-label="Buscar un plato" />
              <select value={tope} onChange={(e) => setTope(Number(e.target.value))} aria-label="Filtrar por precio">
                <option value={0}>Precio</option>
                {[10000, 20000, 30000].map((n) => <option key={n} value={n}>Hasta {fmt(n)}</option>)}
              </select>
            </div>
          </header>

            <nav className="mn-tabs" ref={tabsRef} aria-label="Filtrar por categoría">
            <div className="mn-tabs-in">
              <button className={`mn-tab${activeCat ? "" : " on"}`} aria-pressed={!activeCat} onClick={() => setActiveCat(null)}>Todo</button>
              {MENU.map(({ cat }) => (
                <button key={cat} className={`mn-tab${activeCat === cat ? " on" : ""}`} aria-pressed={activeCat === cat} onClick={() => setActiveCat(cat)}>
                  <MenuIcon cat={cat} size={18} /> {cat}
                </button>
              ))}
            </div>
          </nav>

          <div className="mn-wrap">
            <main>
              {!visibles.length && (
                <div className="mn-nada" role="status">
                  <p>No encontramos platos con esos filtros.</p>
                  <button className="mn-add" onClick={quitarFiltros}>Ver todo el menú</button>
                </div>
              )}
              {visibles.map(({ cat, note, items }) => (
                <section key={cat} className="mn-sec">
                  <h2><MenuIcon cat={cat} size={26} />{cat}</h2>
                  {note && <div className="mn-note">{note}</div>}
                  <div className="mn-grid">
                    {items.map(({ name, price, desc, foto }) => {
                      const off = desactivados.has(name);
                      const img = foto || FOTOS[name];
                      const ver = img || desc ? () => setDetalle({ name, price, desc, img }) : undefined;
                      return (
                        <article key={name} className={`mn-item${extraItems[name] ? " sel" : ""}${off ? " off" : ""}${ver ? " ver" : ""}`} onClick={ver}>
                          {img ? (
                            <button className={`mn-img${/soda/i.test(cat) ? " ancha" : ""}`} aria-label={`Ver ${name}`}>
                              <img src={img} alt="" loading="lazy"
                                onLoad={(e) => e.currentTarget.parentElement.classList.toggle("tall", e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)} />
                            </button>
                          ) : <div className="mn-img sin"><span>Foto próximamente</span></div>}
                          <div className="mn-name">{name}</div>
                          {desc && <p className="mn-desc">{desc}</p>}
                          <div className="mn-foot" onClick={(e) => e.stopPropagation()}>
                            <span className="mn-price">{fmt(price)}</span>
                            {control(name)}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </main>
            <aside className="mn-aside">{cart}</aside>
          </div>

          </div>

          {totalQty > 0 && (
            <div className="mn-bar">
              <div role="status">{aviso && <div key={aviso} className="mn-aviso">{aviso}</div>}</div>
              <button onClick={() => setSheet(true)} aria-label={`Ver mi pedido: ${totalQty} producto${totalQty !== 1 ? "s" : ""}, ${fmt(extrasTotal)}`}>
                <span><span className="mn-cuenta">{totalQty}</span>Ver mi pedido</span>
                <span>{fmt(extrasTotal)} ›</span>
              </button>
            </div>
          )}

          {sheet && <Hoja titulo="Tu pedido" onCerrar={() => setSheet(false)}>{cart}</Hoja>}

          {detalle && (
            <Detalle
              plato={detalle} enPedido={extraItems[detalle.name] || 0} agotado={desactivados.has(detalle.name)}
              onCerrar={() => setDetalle(null)}
              onGuardar={(n) => {
                const antes = extraItems[detalle.name] || 0;
                setQty(detalle.name, n - antes);
                avisar(!n ? `Quitaste ${detalle.name}` : antes ? `${detalle.name}: ahora son ${n}` : `Agregaste ${n > 1 ? `${n} × ` : ""}${detalle.name}`);
                setDetalle(null);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
