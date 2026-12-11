// Segundo inicio de prueba (/inicio-prueba-2): "interfaz prueba.html" con el menú, las fotos y los datos reales. No reemplaza a index.jsx.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "@fontsource-variable/mona-sans/wght.css";
import "@fontsource-variable/instrument-sans/wght.css";
import { DOM, useMenu } from "../data/menuData";
import { abrirPreferencias } from "../data/preferencias";
import logo from "../assets/prueba-inicio/logo.webp";
import portada from "../assets/prueba-inicio/portada.webp";

const pesos = (n) => `$${Number(n).toLocaleString("es-CO")}`;

// Misma regla que la página del menú: foto en src/assets/menu/ con el nombre exacto del producto
const FOTOS_MENU = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/menu/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" }))
    .map(([path, url]) => [path.split("/").pop().replace(/\.\w+$/, ""), url])
);
const ESPECIAL = "Quesabirria Órale"; // si el dueño lo quita del menú, la sección deja de salir

const ANCHO = "max-w-7xl mx-auto px-5 md:px-8";
const TITULO = "font-['Mona_Sans_Variable'] text-balance";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const BOTON = `inline-flex items-center justify-center min-h-[48px] px-6 rounded text-sm font-semibold transition-colors ${FOCO}`;
const ROJO = "bg-[#b81414] hover:bg-[#dc1818] text-white";
const GRIS = "bg-[#1c1c20] hover:bg-[#25252a] border border-[#27272a]";
const ENLACE = `inline-flex items-center min-h-[44px] text-sm text-[#a1a1aa] hover:text-white transition-colors ${FOCO}`;

export default function InicioPrueba2() {
  const menu = useMenu();
  const [elegida, setElegida] = useState("Tacos");
  const tabsRef = useRef(null);
  const actual = Math.max(0, menu.findIndex((c) => c.cat === elegida));
  const categoria = menu[actual];
  const foto = (p) => p.foto || FOTOS_MENU[p.name];
  const especial = menu.flatMap((c) => c.items).find((p) => p.name === ESPECIAL);

  const conTeclado = (e) => {
    const n = menu.length;
    const i = { ArrowRight: (actual + 1) % n, ArrowLeft: (actual - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (i === undefined) return;
    e.preventDefault();
    setElegida(menu[i].cat);
    tabsRef.current.children[i].focus();
  };

  return (
    <div className="bg-[#0e0e10] text-[#f5f5f7] font-['Instrument_Sans_Variable'] antialiased min-h-[100svh]">
      <header className="sticky top-0 z-30 bg-[#0e0e10] border-b border-[#27272a]">
        <div className={`${ANCHO} h-20 flex items-center justify-between gap-6`}>
          <Link to="/inicio-prueba-2" aria-label="Órale Taquería, inicio" className={FOCO}>
            <img src={logo} alt="Órale" width="480" height="242" className="h-11 w-auto" />
          </Link>
          <nav aria-label="Principal" className="hidden md:flex items-center gap-8">
            <a className={ENLACE} href="#carta">Carta</a>
            {especial && <a className={ENLACE} href="#especial">Especial de la casa</a>}
            <Link className={ENLACE} to="/ubicacion">Ubicación</Link>
          </nav>
          <Link to="/menu" className={`${BOTON} ${ROJO}`}>Pedir</Link>
        </div>
      </header>

      <main>
        <section className={`${ANCHO} py-12 md:py-16 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center`}>
          <div className="lg:col-span-5">
            <h1 className={`${TITULO} font-extrabold text-[40px] leading-[1.1] lg:text-[56px] tracking-[-0.02em]`}>
              Tacos mexicanos. Sin rodeos.
            </h1>
            <p className="mt-6 text-base leading-relaxed text-[#a1a1aa] max-w-md">
              Los armamos cuando los pides y llegan a tu casa en Acacías en 30 a 45 minutos. El domicilio cuesta {pesos(DOM)}; si recoges, es gratis.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/menu" className={`${BOTON} ${ROJO}`}>Hacer un pedido</Link>
              <a href="#carta" className={`${BOTON} ${GRIS}`}>Ver la carta</a>
            </div>
          </div>
          <div className="lg:col-span-7 aspect-[16/10] rounded-lg overflow-hidden border border-[#27272a]">
            <img src={portada} alt="Mano con guante negro sosteniendo un taco de carne" fetchPriority="high" className="w-full h-full object-cover object-[50%_65%]" />
          </div>
        </section>

        <section id="carta" className="border-t border-[#27272a] scroll-mt-20">
          <div className={`${ANCHO} py-16`}>
            <h2 className={`${TITULO} font-bold text-[28px] lg:text-4xl tracking-[-0.015em]`}>Nuestra carta</h2>

            <div ref={tabsRef} role="tablist" aria-label="Categorías de la carta" onKeyDown={conTeclado} className="mt-8 flex gap-7 overflow-x-auto border-b border-[#27272a]">
              {menu.map((c, i) => (
                <button
                  key={c.cat} type="button" role="tab" id={`tab-${i}`} aria-selected={i === actual} aria-controls="panel-carta" tabIndex={i === actual ? 0 : -1}
                  onClick={() => setElegida(c.cat)}
                  className={`shrink-0 min-h-[48px] border-b-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                    i === actual ? "border-[#dc1818] text-white" : "border-transparent text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  {c.cat}
                </button>
              ))}
            </div>

            <div role="tabpanel" id="panel-carta" aria-labelledby={`tab-${actual}`} className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoria.items.map((p) => (
                <Link key={p.name} to="/menu" className={`group flex flex-col bg-[#141417] border border-[#27272a] hover:border-[#52525b] rounded-lg overflow-hidden transition-colors ${FOCO}`}>
                  {foto(p) && (
                    <div className="aspect-[3/2] bg-black overflow-hidden">
                      <img src={foto(p)} alt="" loading="lazy" className="w-full h-full object-contain transition-transform duration-300 motion-safe:group-hover:scale-[1.02]" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className={`${TITULO} text-lg font-semibold leading-snug`}>{p.name}</h3>
                      <span className="text-sm font-semibold text-[#f04e4e] tabular-nums">{pesos(p.price)}</span>
                    </div>
                    {p.desc && <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa] line-clamp-3">{p.desc}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {especial && (
          <section id="especial" className="border-t border-[#27272a] scroll-mt-20">
            <div className={`${ANCHO} py-16`}>
              <div className="grid lg:grid-cols-2 bg-[#141417] border border-[#27272a] rounded-lg overflow-hidden">
                {foto(especial) && <img src={foto(especial)} alt={especial.name} loading="lazy" className="w-full h-full object-contain bg-black aspect-[3/2]" />}
                <div className="p-6 md:p-10 lg:p-14 flex flex-col justify-center">
                  <h2 className={`${TITULO} font-bold text-[28px] lg:text-4xl tracking-[-0.015em]`}>{especial.name}</h2>
                  {especial.desc && <p className="mt-4 leading-relaxed text-[#a1a1aa] max-w-prose">{especial.desc}</p>}
                  <div className="mt-8 pt-5 border-t border-[#27272a] flex flex-wrap items-center justify-between gap-4">
                    <span className={`${TITULO} text-2xl font-bold`}>{pesos(especial.price)}</span>
                    <Link to="/menu" className={`${BOTON} ${ROJO}`}>Pedir</Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#27272a] bg-[#09090b]">
        <div className={`${ANCHO} py-8`}>
          <p className={`${TITULO} font-semibold`}>Órale Taquería</p>
          <p className="mt-1 text-sm leading-relaxed text-[#a1a1aa]">Diagonal 8 # 8-99, Barrio Las Ferias (frente al coliseo), Acacías, Meta</p>
          <div className="mt-3 flex flex-wrap gap-x-6">
            <a className={ENLACE} href="tel:+573132664332">313 266 4332</a>
            <Link className={ENLACE} to="/ubicacion">Cómo llegar</Link>
            <a className={ENLACE} href="https://www.instagram.com/_oraletaqueria/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a className={ENLACE} href="https://www.facebook.com/p/%C3%93rale-Taquer%C3%ADa-61576360812694/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <Link className={ENLACE} to="/sugerencias">Sugerencias y reclamos</Link>
            <Link className={ENLACE} to="/privacidad">Privacidad</Link>
            <Link className={ENLACE} to="/terminos">Términos</Link>
            <Link className={ENLACE} to="/reembolsos">Reembolsos</Link>
            <button type="button" className={ENLACE} onClick={abrirPreferencias}>Cookies</button>
          </div>
          <p className="mt-4 text-xs text-[#a1a1aa]">© {new Date().getFullYear()} Órale Tacos</p>
        </div>
      </footer>
    </div>
  );
}
