// Inicio alternativo de prueba (/inicio-prueba): sobrio, negro, rojo y blanco. No reemplaza a index.jsx.
import { Link } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import "@fontsource/anton/latin-400.css";
import { DOM, useMenu } from "../data/menuData";
import { abrirPreferencias } from "../data/preferencias";
import logo from "../assets/prueba-inicio/logo.webp";
import portada from "../assets/prueba-inicio/portada.webp";
import cochinita from "../assets/prueba-inicio/cochinita.webp";
import birria from "../assets/prueba-inicio/birria.webp";
import nachada from "../assets/prueba-inicio/nachada.webp";
import manos from "../assets/prueba-inicio/manos.webp";

const pesos = (n) => `$${Number(n).toLocaleString("es-CO")}`;

// Platos con foto real, por nombre exacto del menú; el precio sale del menú. El primero va en grande
const DESTACADOS = [
  { nombre: "Tacos de Cochinita Pibil", foto: cochinita, detalle: "Cerdo en achiote, cebolla morada y limón" },
  { nombre: "Tacos de Birria", foto: birria, detalle: "Birria de res, queso y su caldito aparte" },
  { nombre: "Nachada", foto: nachada, detalle: "Nachos con puerco, frijol, guacamole y queso" },
];

const ANCHO = "max-w-container-max mx-auto px-5 md:px-10";
const TITULO = "font-['Anton'] font-normal uppercase leading-[1.08]";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const ENLACE = `inline-flex items-center min-h-[44px] underline decoration-1 underline-offset-[6px] hover:decoration-2 ${FOCO}`;

const aparecer = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export default function InicioPrueba() {
  const menu = useMenu();
  const platos = menu.flatMap((c) => c.items);
  const destacados = DESTACADOS.flatMap((d) => {
    const p = platos.find((i) => i.name === d.nombre);
    return p ? [{ ...d, precio: p.price }] : [];
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-black text-white font-body-md">
        <header className="sticky top-0 z-40 bg-black">
          <div className={`${ANCHO} h-[72px] flex items-center justify-between gap-4`}>
            <Link to="/inicio-prueba" aria-label="Órale, inicio" className={FOCO}>
              <img src={logo} alt="Órale" width="480" height="242" className="h-11 w-auto" />
            </Link>
            <nav aria-label="Principal" className="flex items-center gap-6 md:gap-9 text-[15px] font-medium">
              <Link className={`hidden sm:inline-flex items-center min-h-[44px] hover:underline underline-offset-[6px] ${FOCO}`} to="/menu">Menú</Link>
              <Link className={`inline-flex items-center min-h-[44px] hover:underline underline-offset-[6px] ${FOCO}`} to="/ubicacion">Ubicación</Link>
              <Link className={`inline-flex items-center min-h-[44px] px-5 bg-white text-black font-semibold hover:bg-neutral-200 transition-colors ${FOCO}`} to="/menu">Pedir</Link>
            </nav>
          </div>
        </header>

        <main>
          {/* Portada: la foto sale hasta el borde y el titular se monta encima */}
          <section className="relative md:h-[calc(100svh-72px)] md:min-h-[560px] md:max-h-[860px] flex flex-col md:block">
            <img
              src={portada} alt="Mano con guante negro sosteniendo un taco de carne" fetchPriority="high" width="1440" height="1295"
              className="w-full aspect-[5/4] object-cover md:absolute md:inset-y-0 md:right-0 md:w-[60%] md:h-full md:aspect-auto"
            />
            <div className={`${ANCHO} relative w-full md:h-full flex flex-col justify-end pb-14 md:pb-16 -mt-9 md:mt-0`}>
              <h1 className={`${TITULO} text-[clamp(3.5rem,10vw,9.5rem)] !leading-[1.02]`}>
                Órale,<br />unos tacos
              </h1>
              <div className="mt-6 md:mt-8 md:max-w-[34%]">
                <p className="text-lg leading-relaxed">
                  Cocina mexicana en Acacías. La llevamos a tu casa en 30 a 45 minutos por {pesos(DOM)}.
                </p>
                <Link to="/menu" className={`mt-7 inline-flex items-center justify-center w-full sm:w-auto min-h-[56px] px-10 bg-[#d90404] hover:bg-[#b00303] text-lg font-semibold transition-colors ${FOCO}`}>
                  Ver el menú
                </Link>
              </div>
            </div>
          </section>

          {/* Platos */}
          <section className={`${ANCHO} py-20 md:py-36`}>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 mb-10 md:mb-14">
              <h2 className={`${TITULO} text-5xl md:text-7xl`}>De la cocina</h2>
              <Link className={ENLACE} to="/menu">Ver los {platos.length} del menú</Link>
            </div>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-12 md:gap-y-10">
              {destacados.map((d, i) => (
                <motion.article key={d.nombre} {...aparecer} className={i === 0 ? "md:row-span-2 flex flex-col" : ""}>
                  <Link to="/menu" className={`group flex flex-col h-full ${FOCO}`}>
                    <div className={`relative overflow-hidden ${i === 0 ? "aspect-[4/5] md:aspect-auto md:flex-1" : "aspect-[4/3]"}`}>
                      <img src={d.foto} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-6 text-xl font-semibold">
                      <h3>{d.nombre}</h3>
                      <span className="tabular-nums">{pesos(d.precio)}</span>
                    </div>
                    <p className="mt-1 text-neutral-400">{d.detalle}</p>
                  </Link>
                </motion.article>
              ))}
            </div>
          </section>

          <img src={manos} alt="Manos sosteniendo dos tacos sobre un mantel de cuadros rojos" loading="lazy" width="1424" height="630" className="w-full aspect-[4/3] md:aspect-[9/4] object-cover" />

          {/* Ubicación */}
          <section className="bg-[#c80303]">
            <div className={`${ANCHO} py-20 md:py-28 grid md:grid-cols-[1.5fr_1fr] gap-10 md:gap-16 md:items-end`}>
              <h2 className={`${TITULO} text-6xl md:text-[7rem]`}>Frente al<br />coliseo</h2>
              <div className="text-lg">
                <p>Diagonal 8 # 8-99, Barrio Las Ferias<br />Acacías, Meta</p>
                <div className="mt-4 flex flex-wrap gap-x-8 font-semibold">
                  <Link className={ENLACE} to="/ubicacion">Cómo llegar</Link>
                  <a className={ENLACE} href="tel:+573132664332">313 266 4332</a>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className={`${ANCHO} py-12 text-sm text-neutral-300`}>
          <div className="flex flex-wrap gap-x-7">
            <a className={ENLACE} href="https://www.instagram.com/_oraletaqueria/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a className={ENLACE} href="https://www.facebook.com/p/%C3%93rale-Taquer%C3%ADa-61576360812694/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <Link className={ENLACE} to="/sugerencias">Sugerencias y reclamos</Link>
            <Link className={ENLACE} to="/privacidad">Privacidad</Link>
            <Link className={ENLACE} to="/terminos">Términos</Link>
            <Link className={ENLACE} to="/reembolsos">Reembolsos</Link>
            <button type="button" className={ENLACE} onClick={abrirPreferencias}>Cookies</button>
          </div>
          <p className="mt-6">© {new Date().getFullYear()} Órale Tacos</p>
        </footer>
      </div>
    </MotionConfig>
  );
}
