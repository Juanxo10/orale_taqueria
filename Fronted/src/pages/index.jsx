import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useMedios, PORTADAS } from "../data/medios";
import { BotonMedio, BarraEdicion } from "../components/EditorPagina";
import EditorTextos from "../components/EditorTextos";
import T from "../components/Texto";
import { almacenLocal } from "../data/almacen";
import logoPersona from "../assets/persona-Photoroom.png";
import { useMenu } from "../data/menuData";

// Las palabras viven en data/textos.js (editables por el dueño); aquí van las claves
const TICKER = ["cinta-1", "cinta-2", "cinta-3", "cinta-4", "cinta-5", "cinta-6"];

// "¿Qué se te antoja hoy?": platos del menú por nombre exacto; nombre, descripción y categoría salen del menú
const ANTOJOS = ["Taquiza Órale", "Quesabirria Órale", "Nachada", "Pizzeta al Pastor"];
// Misma regla que la página del menú: foto en src/assets/menu/ con el nombre exacto del producto
const FOTOS_MENU = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/menu/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" }))
    .map(([path, url]) => [path.split("/").pop().replace(/\.\w+$/, ""), url])
);


const PASOS = [
  { chips: ["paso1-dato1", "paso1-dato2", "paso1-dato3"], img: "foto-salsa", alt: "Tacos con salsa goteando", bg: "#f60202", fg: "#ffffff", accent: "#0a0a0a" },
  { chips: ["paso2-dato1", "paso2-dato2"], video: "video-proceso", alt: "Taco con limón", bg: "#111111", fg: "#f5f5f5", accent: "#f60202" },
  { chips: ["paso3-dato1", { fijo: "Domicilio $7.000" }, "paso3-dato3"], img: "foto-plato", alt: "Plato de tacos servido", bg: "#a80000", fg: "#ffffff", accent: "#0a0a0a" },
];

// Personaje decorativo que asoma en diagonal desde un costado.
function SideTaco({ className = "", rot = 0, flip = false, delay = 0 }) {
  return (
    <img
      src={logoPersona}
      alt=""
      aria-hidden="true"
      className={`float-diag hidden md:block absolute z-0 pointer-events-none select-none w-44 lg:w-60 drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)] ${className}`}
      style={{ "--r": `${rot}deg`, "--sx": flip ? -1 : 1, animationDelay: `${delay}s` }}
    />
  );
}

// Video que solo carga y reproduce cuando está visible (videotaco1 pesa ~32 MB).
function LazyVideo({ src, poster, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="none" />;
}

// Los videos son verticales (720x1280): se muestran completos, sin recorte ni zoom,
// sobre un fondo difuminado del póster para rellenar el marco horizontal.
function VerticalVideo({ src, poster }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {poster && <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" />}
      <LazyVideo key={src} src={src} poster={poster} className="relative z-10 h-full w-auto max-w-full mx-auto object-contain" />
    </div>
  );
}

// Un espacio de la portada: pinta foto o video según lo que tenga puesto. vertical = video completo con fondo difuminado
function Media({ clave, portada, vertical = false, className, alt, lazy = true }) {
  const medio = useMedios();
  if (!medio.esVideo(clave)) return <img className={className} src={medio(clave)} alt={alt} loading={lazy ? "lazy" : undefined} />;
  // La portada solo acompaña al video original: con un video nuevo mostraría una foto que no es
  const poster = medio.cambiado(clave) ? undefined : portada && !medio.esVideo(portada) ? medio(portada) : PORTADAS[clave];
  const src = medio(clave);
  return vertical
    ? <VerticalVideo key={src} src={src} poster={poster} />
    : <LazyVideo key={src} src={src} poster={poster} className={className} />;
}

// El panel abre la portada con ?editar=1. Los botones solo salen para el administrador (el servidor lo exige de todos modos)
const esAdmin = () => {
  try { return Boolean(almacenLocal.get("token")) && JSON.parse(almacenLocal.get("adminUser"))?.rol === "admin"; }
  catch { return false; }
};

export default function Index() {
  const irA = useNavigate();
  const medio = useMedios();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const [params] = useSearchParams();
  const editando = params.has("editar") && esAdmin();
  const menu = useMenu();
  // Si el dueño quita o renombra un plato en el admin, simplemente deja de salir aquí
  const antojos = ANTOJOS.flatMap((nombre) => {
    for (const c of menu) {
      const p = c.items.find((i) => i.name === nombre);
      if (p) return [{ ...p, cat: c.cat, foto: p.foto || FOTOS_MENU[p.name] }];
    }
    return [];
  });
  const navigate = (ruta) => { if (!editando) irA(ruta); }; // editando, los botones no sacan de la página

  useEffect(() => {
    if (paused || editando) return; // editando no se mueve solo: el botón debe quedarse quieto
    const id = setTimeout(() => {
      setActive((i) => (i + 1) % (antojos.length || 1));
      setTick((t) => t + 1);
    }, 5000);
    return () => clearTimeout(id);
  }, [active, paused, editando, antojos.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("opacity-100", "translate-y-0");
            entry.target.classList.remove("opacity-0", "translate-y-10");
          }
        });
      },
      { threshold: 0.1 }
    );

    const targets = document.querySelectorAll("section:not([data-stack]) > div");
    targets.forEach((el) => {
      el.classList.add("transition-all", "duration-1000", "opacity-0", "translate-y-10");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <EditorTextos activo={editando}>
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden">
      <Navbar active="inicio" position="fixed" />

      {/* Hero */}
      <header className="tex-ember min-h-[100svh] w-full flex items-center overflow-hidden pt-32 pb-20 md:pt-28 md:pb-16">
        <svg className="absolute inset-0 w-full h-full z-0 opacity-30 pointer-events-none" aria-hidden="true">
          <path className="draw-line" d="M0 120 H140 Q170 120 170 150 V260" fill="none" stroke="#ff3b30" strokeWidth="2" strokeDasharray="6 10" />
        </svg>

        <SideTaco className="-left-10 lg:-left-12 -bottom-6" rot={-22} />
        <SideTaco className="-right-6 top-28 !w-36 lg:!w-44" rot={24} flip delay={1.2} />
        <div className="relative z-10 max-w-container-max mx-auto w-full px-gutter grid md:grid-cols-2 items-center gap-10 md:gap-6">
          <div className="text-center md:text-left flex flex-col items-center md:items-start">
            <div className="rise inline-flex items-center gap-3 mb-6 px-3 py-2 rounded-full bg-white/5 border border-outline-variant" style={{ animationDelay: "0.1s" }}>
              <span className="w-6 h-6 rounded-md bg-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-base flame" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
              </span>
              <span className="font-label-md text-xs sm:text-sm text-on-surface"><T k="hero-etiqueta" /></span>
            </div>
            <h1 className="rise font-display-lg text-[44px] leading-[1.05] sm:text-display-lg-mobile md:text-display-lg text-on-surface mb-5 md:mb-7" style={{ animationDelay: "0.25s" }}>
              <T k="hero-titulo" />{" "}
              <span className="keyword inline-block -rotate-2 hover:rotate-0 transition-transform"><T k="hero-destacado" /></span>
            </h1>
            <p className="rise font-body-lg text-base sm:text-xl text-on-surface-variant mb-8 md:mb-10 max-w-xl" style={{ animationDelay: "0.4s" }}>
              <T k="hero-texto" />
            </p>
            <div className="rise flex flex-col sm:flex-row gap-3 w-full sm:w-auto" style={{ animationDelay: "0.55s" }}>
              <button
                className="btn-orale btn-orale--rojo btn-orale--grande"
                onClick={() => navigate("/menu")}
              >
                <span className="material-symbols-outlined" aria-hidden="true">local_fire_department</span><T k="hero-boton" />
              </button>
              <button
                className="bg-transparent border-2 border-primary text-primary px-8 py-4 md:px-10 md:py-5 rounded-full font-label-md text-base md:text-lg hover:bg-primary hover:text-on-primary transition-colors duration-300"
                onClick={() => navigate("/ubicacion")}
              >
                <T k="hero-boton2" />
              </button>
            </div>
          </div>

          <div className="rise relative mx-auto w-full max-w-sm md:max-w-md" style={{ animationDelay: "0.4s" }}>
            <div className="float-soft relative aspect-[4/5] rounded-[2.5rem] overflow-hidden border-4 border-primary shadow-[0_30px_60px_-20px_rgba(246,2,2,0.6)] rotate-2">
              <Media clave="foto-charola" className="w-full h-full object-cover" alt="Charola de tacos con salsas y limón" lazy={false} />
              {editando && <BotonMedio clave="foto-charola" />}
            </div>
            <div className="float-tilt absolute -left-3 sm:-left-8 bottom-16 bg-white text-on-primary rounded-2xl px-4 py-2.5 shadow-xl flex items-center gap-2 font-label-md text-sm">
              <span className="w-3 h-3 rounded-full bg-primary-container pulse-live" />
              <T k="hero-sello" />
            </div>
            <img
              src={medio("logo")}
              alt="Órale Tacos"
              className="spin-slow absolute -top-6 -right-3 sm:-right-8 w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-background shadow-xl"
            />
          </div>
        </div>
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
          <span className="material-symbols-outlined text-primary text-3xl">expand_more</span>
        </div>
      </header>

      {/* Cinta de tacos */}
      {editando ? (
        <div className="bg-primary-container border-y-4 border-primary py-4 px-gutter flex flex-wrap justify-center gap-x-6 gap-y-3 font-display-lg text-xl text-white uppercase">
          {TICKER.map((k) => <span key={k}><T k={k} /></span>)}
        </div>
      ) : (
      <div className="bg-primary-container border-y-4 border-primary overflow-hidden py-3 -rotate-1 scale-[1.02]" aria-hidden="true">
        <div className="marquee">
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center font-display-lg text-xl md:text-2xl text-white uppercase whitespace-nowrap">
              <span className="px-6"><T k={t} /></span>
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            </span>
          ))}
        </div>
      </div>
      )}

      {/* Elige tu antojo: lista interactiva + media que cambia (video incluido) */}
      <section id="antojo" className="tex-grid overflow-hidden py-16 md:py-section-gap px-gutter">
        <SideTaco className="-right-6 lg:-right-8 top-8" rot={20} flip />
        <div className="relative z-10 max-w-container-max mx-auto">
          <div className="mb-10 md:mb-14 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary-container/15 text-primary rounded-full font-label-md text-label-md mb-4">
              <span className="material-symbols-outlined text-sm">restaurant</span> <T k="antojo-etiqueta" />
            </span>
            <h2 className="font-headline-md text-[30px] md:text-headline-md text-on-surface leading-tight">
              <T k="antojo-titulo-1" /> <span className="keyword"><T k="antojo-titulo-2" /></span> <T k="antojo-titulo-3" />
            </h2>
          </div>

          <div className="grid md:grid-cols-[1fr_1.05fr] gap-8 md:gap-14 items-center">
            <ul className="order-2 md:order-1 space-y-2" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              {antojos.map((a, i) => (
                <li key={a.name}>
                  <button
                    onClick={() => setActive(i)}
                    aria-pressed={active === i}
                    className={`relative w-full text-left rounded-2xl px-5 py-4 border-2 transition-all duration-300 overflow-hidden ${
                      active === i ? "bg-surface-container border-primary-container" : "border-transparent hover:bg-surface-container-low"
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span className={`font-display-lg text-2xl md:text-3xl ${active === i ? "text-primary" : "text-outline"}`}>0{i + 1}</span>
                      <span className="flex-1">
                        <span className={`block font-headline-sm text-lg md:text-xl ${active === i ? "text-on-surface" : "text-on-surface-variant"}`}>{a.name}</span>
                        <span className={`block font-body-md text-sm text-on-surface-variant transition-all duration-500 overflow-hidden ${active === i ? "max-h-24 opacity-100 mt-1" : "max-h-0 opacity-0"}`}>
                          <span className="line-clamp-3">{a.desc}</span>
                        </span>
                      </span>
                      <span className={`material-symbols-outlined transition-transform ${active === i ? "text-primary-container rotate-45" : "text-outline"}`}>add</span>
                    </span>
                    {active === i && !paused && <span key={tick} className="absolute left-0 bottom-0 h-1 bg-primary progress-bar" />}
                  </button>
                </li>
              ))}
              <li className="pt-4">
                <button
                  className="bg-primary-container text-white px-8 py-4 rounded-full font-label-md text-label-md shadow-[0_5px_0_#7a0000] hover:translate-y-[2px] hover:shadow-[0_3px_0_#7a0000] transition-all"
                  onClick={() => navigate("/menu")}
                >
                  <T k="antojo-boton" />
                </button>
              </li>
            </ul>

            <div className="order-1 md:order-2 relative aspect-[4/5] max-h-[620px] w-full mx-auto rounded-[2rem] overflow-hidden border-4 border-primary shadow-[0_30px_60px_-24px_rgba(246,2,2,0.55)]">
              {antojos.map((a, i) => (
                <div key={a.name} className={`absolute inset-0 transition-opacity duration-700 ${active === i ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
                  {a.foto && <img src={a.foto} alt={a.name} loading="lazy" className="w-full h-full object-cover" />}
                </div>
              ))}
              {antojos[active] && <span className="absolute top-4 left-4 bg-primary text-on-primary rounded-full px-3 py-1 font-label-md text-label-md">{antojos[active].cat}</span>}
            </div>
          </div>
        </div>
      </section>

      {/* Del comal a tu puerta: paneles que se apilan al hacer scroll */}
      <section id="proceso" className="tex-warm py-16 md:py-section-gap px-gutter">
        <div className="max-w-container-max mx-auto">
          <h2 className="font-headline-md text-[30px] md:text-headline-md text-on-surface text-center mb-10 md:mb-16">
            <T k="proceso-titulo" /> <span className="keyword"><T k="proceso-destacado" /></span>
          </h2>
          <div className="space-y-8 md:space-y-14">
            {PASOS.map((p, i) => (
              <article
                key={p.bg}
                className="grid md:grid-cols-2 gap-0 rounded-[2rem] overflow-hidden border-2 border-outline-variant shadow-2xl md:h-[460px]"
                style={{ background: p.bg, color: p.fg }}
              >
                <div className={`p-8 md:p-12 flex flex-col justify-center gap-4 ${i % 2 ? "md:order-2" : ""}`}>
                  <span className="font-display-lg text-6xl md:text-8xl opacity-90" style={{ color: p.accent }}>0{i + 1}</span>
                  <h3 className="font-headline-md text-[26px] md:text-3xl leading-tight"><T k={`paso${i + 1}-titulo`} /></h3>
                  <p className="font-body-md text-body-md opacity-90 max-w-md"><T k={`paso${i + 1}-texto`} /></p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {p.chips.map((c) => (
                      <span key={c.fijo || c} className="px-3 py-1.5 rounded-full text-sm font-label-md" style={{ background: "rgba(0,0,0,0.22)" }}>{c.fijo || <T k={c} />}</span>
                    ))}
                  </div>
                </div>
                <div className={`relative min-h-[320px] md:min-h-0 ${p.video ? "min-h-[460px]" : ""}`}>
                  <Media clave={p.video || p.img} portada={p.video && p.img} vertical className="absolute inset-0 w-full h-full object-cover" alt={p.alt} />
                  {editando && <BotonMedio clave={p.video || p.img} />}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Mosaico tipo bento con fotos y video */}
      <section id="mosaico" className="tex-grid overflow-hidden py-16 md:py-section-gap px-gutter">
        <SideTaco className="-left-4 top-10 !w-36 lg:!w-48" rot={-16} delay={0.6} />
        <SideTaco className="-right-4 top-10 !w-36 lg:!w-48" rot={16} flip delay={1.8} />
        <div className="relative z-10 max-w-container-max mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <h2 className="font-headline-md text-[30px] md:text-headline-md text-primary mb-4"><T k="mosaico-titulo" /></h2>
            <div className="w-24 h-1.5 bg-primary-container mx-auto rounded-full" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[160px] md:auto-rows-[200px] gap-3 md:gap-5">
            <figure className="group relative col-span-2 row-span-2 rounded-[2rem] overflow-hidden card-hot border-2 border-transparent">
              <Media clave="foto-cochinita" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Tacos cochinita pibil con cebolla morada y salsas" />
              {editando && <BotonMedio clave="foto-cochinita" />}
              <figcaption className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 to-transparent">
                <span className="font-display-lg text-2xl md:text-3xl text-primary"><T k="mosaico-foto" /></span>
              </figcaption>
            </figure>
            <figure className="group relative row-span-2 rounded-[2rem] overflow-hidden card-hot border-2 border-transparent">
              <Media clave="video-mosaico" portada="foto-comal" className="w-full h-full object-cover" alt="Preparación en el comal" />
              {editando && <BotonMedio clave="video-mosaico" />}
            </figure>
            <figure className="group relative rounded-[2rem] overflow-hidden card-hot border-2 border-transparent">
              <Media clave="foto-comal" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Limón exprimido sobre tacos" />
              {editando && <BotonMedio clave="foto-comal" />}
            </figure>
            <div className="rounded-[2rem] bg-primary text-on-primary p-5 flex flex-col justify-between card-hot border-2 border-transparent">
              <span className="material-symbols-outlined text-4xl flame" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
              <div>
                <p className="font-display-lg text-3xl md:text-4xl leading-none"><T k="mosaico-tiempo" /></p>
                <p className="font-label-md text-label-md"><T k="mosaico-tiempo-texto" /></p>
              </div>
            </div>
            <figure className="group relative col-span-2 rounded-[2rem] overflow-hidden card-hot border-2 border-transparent">
              <Media clave="foto-plato" className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700" alt="Tacos dorados servidos en plato azul con limón" />
              {editando && <BotonMedio clave="foto-plato" nota="También es el paso 3" />}
            </figure>
            <button
              onClick={() => navigate("/menu")}
              className="group col-span-2 rounded-[2rem] bg-primary-container text-white p-5 md:p-8 flex flex-col justify-between text-left card-hot border-2 border-transparent"
            >
              <span className="font-display-lg text-2xl md:text-3xl leading-tight"><T k="mosaico-boton" /></span>
              <span className="material-symbols-outlined text-3xl self-end group-hover:translate-x-2 transition-transform">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* Cierre: texto + video vertical en su formato */}
      <section id="experience" className="tex-ember py-16 md:py-24 px-gutter overflow-hidden">
        <div className="relative z-10 max-w-container-max mx-auto grid md:grid-cols-[1.1fr_0.9fr] items-center gap-10 md:gap-16">
          <div className="text-center md:text-left">
            <h2 className="font-headline-md text-[30px] md:text-headline-md mb-4 md:mb-6 text-primary"><T k="cierre-titulo" /></h2>
            <p className="font-body-lg text-base md:text-body-lg mb-8 md:mb-10 text-on-surface-variant max-w-xl mx-auto md:mx-0">
              <T k="cierre-texto" />
            </p>
            <button
              className="btn-orale btn-orale--rojo btn-orale--grande w-full max-w-xs sm:w-auto sm:max-w-none"
              onClick={() => navigate("/menu")}
            >
              <span className="material-symbols-outlined" aria-hidden="true">local_fire_department</span><T k="cierre-boton" />
            </button>
            <div className="mt-10 md:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-8 border-t border-outline-variant pt-8 md:pt-10 text-on-surface">
              <div className="flex flex-row sm:flex-col items-center md:items-start justify-center gap-3 sm:gap-2">
                <span className="material-symbols-outlined text-2xl md:text-3xl text-primary">schedule</span>
                <span className="font-label-md text-label-md"><T k="cierre-dato1" /></span>
              </div>
              <div className="flex flex-row sm:flex-col items-center md:items-start justify-center gap-3 sm:gap-2">
                <span className="material-symbols-outlined text-2xl md:text-3xl text-primary">moped</span>
                <span className="font-label-md text-label-md">Domicilio $7.000</span>
              </div>
              <div className="flex flex-row sm:flex-col items-center md:items-start justify-center gap-3 sm:gap-2">
                <span className="material-symbols-outlined text-2xl md:text-3xl text-primary">payments</span>
                <span className="font-label-md text-label-md"><T k="cierre-dato3" /></span>
              </div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[300px] md:max-w-[340px] aspect-[9/16] rounded-[2.5rem] overflow-hidden border-4 border-primary shadow-[0_30px_60px_-20px_rgba(246,2,2,0.6)] float-soft">
            <Media clave="video-cierre" className="w-full h-full object-cover" alt="Tacos listos para llevar" />
            {editando && <BotonMedio clave="video-cierre" />}
          </div>
        </div>
      </section>

      <Footer />
      {editando && <BarraEdicion onSalir={() => irA("/admin")} />}
    </div>
    </EditorTextos>
  );
}
