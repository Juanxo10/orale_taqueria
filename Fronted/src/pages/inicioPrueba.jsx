// Inicio alternativo de prueba (/inicio-prueba): sobrio, negro, rojo y blanco. No reemplaza a index.jsx.
import { Link } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import "@fontsource/anton/latin-400.css";
import LazyVideo from "../components/LazyVideo";
import { DOM, useMenu } from "../data/menuData";
import { abrirPreferencias } from "../data/preferencias";
import logo from "../assets/prueba-inicio/logo.webp";
import portada from "../assets/prueba-inicio/portada.webp";
import cochinita from "../assets/prueba-inicio/cochinita.webp";
import birria from "../assets/prueba-inicio/birria.webp";
import nachada from "../assets/prueba-inicio/nachada.webp";
import posterRamen from "../assets/prueba-inicio/video-ramen.webp";
import posterTaco from "../assets/prueba-inicio/video-taco.webp";
import posterLocal from "../assets/prueba-inicio/video-local.webp";
import videoRamen from "../assets/videotaco2.mp4";
import videoTaco from "../assets/videotaco3.mp4";
import videoLocal from "../assets/videotaco4.mp4";
import manos from "../assets/prueba-inicio/manos.webp";

const pesos = (n) => `$${Number(n).toLocaleString("es-CO")}`;

// Platos con foto real, por nombre exacto del menú; el precio sale del menú. El primero va en grande
const DESTACADOS = [
  { nombre: "Tacos de Cochinita Pibil", foto: cochinita, detalle: "Cerdo en achiote, cebolla morada y limón" },
  { nombre: "Tacos de Birria", foto: birria, detalle: "Birria de res, queso y su caldito aparte" },
  { nombre: "Nachada", foto: nachada, detalle: "Nachos con puerco, frijol, guacamole y queso" },
];

// Los datos salen de las páginas de pago y términos: si allá cambian, cambiar aquí
const FORMAS = [
  { titulo: "A domicilio", texto: `Llega en 30 a 45 minutos. El envío cuesta ${pesos(DOM)} y pagas en línea.` },
  { titulo: "Para recoger", texto: "Pides desde el celular y pasas por tu pedido. Sin costo de envío; pagas en línea o en caja." },
  { titulo: "En la mesa", texto: "Ven a comer con nosotros en Las Ferias, frente al coliseo." },
];

const VIDEOS = [
  { src: videoTaco, poster: posterTaco, nombre: "Video de una mesa con tacos en Órale" },
  { src: videoRamen, poster: posterRamen, nombre: "Video del ramen de birria" },
  { src: videoLocal, poster: posterLocal, nombre: "Video del local de Órale" },
];

const PREGUNTAS = [
  { p: "¿Cómo pago?", r: "En línea con tarjeta, PSE o Nequi, a través de Wompi. Si recoges tu pedido, también puedes pagar en caja." },
  { p: "¿Puedo pedirlo sin picante?", r: "Sí. Escríbelo en las notas antes de pagar y la cocina lo verá en tu pedido." },
  { p: "¿Y si tengo una alergia?", r: "Dilo en las notas del pedido. Cocinamos todo en la misma cocina y no podemos garantizar que no haya trazas, así que si tu alergia es grave, llámanos antes de pedir." },
];

const ANCHO = "max-w-container-max mx-auto px-5 md:px-10";
const TITULO = "font-['Anton'] font-normal uppercase leading-[1.08]";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const ENLACE = `inline-flex items-center min-h-[44px] underline decoration-1 underline-offset-[6px] hover:decoration-2 ${FOCO}`;

// Desplegable nativo, con un "+" que se vuelve "–" al abrir
const DESPLEGABLE = `flex items-center justify-between gap-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden after:content-['+'] group-open:after:content-['–'] after:text-3xl after:font-light ${FOCO}`;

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

          {/* Menú completo por categoría */}
          <section className="border-t border-neutral-800">
            <div className={`${ANCHO} py-20 md:py-32 grid md:grid-cols-[1fr_1.6fr] gap-10 md:gap-16`}>
              <div>
                <h2 className={`${TITULO} text-5xl md:text-7xl`}>El menú</h2>
                <p className="mt-5 text-lg leading-relaxed text-neutral-300 max-w-xs">Toca una categoría para ver los platos y los precios.</p>
                <Link to="/menu" className={`mt-7 inline-flex items-center justify-center w-full sm:w-auto min-h-[56px] px-10 bg-[#d90404] hover:bg-[#b00303] text-lg font-semibold transition-colors ${FOCO}`}>
                  Hacer un pedido
                </Link>
              </div>
              <div className="border-t border-neutral-800">
                {menu.map((c, i) => (
                  <details key={c.cat} open={i === 0} className="group border-b border-neutral-800">
                    <summary className={`${DESPLEGABLE} py-5`}>
                      <h3 className={`${TITULO} text-2xl md:text-3xl`}>{c.cat}</h3>
                    </summary>
                    <ul className="pb-6">
                      {c.items.map((p) => (
                        <li key={p.name} className="flex justify-between gap-6 py-2 text-lg">
                          <span>{p.name}</span>
                          <span className="tabular-nums text-neutral-300">{pesos(p.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <img src={manos} alt="Manos sosteniendo dos tacos sobre un mantel de cuadros rojos" loading="lazy" width="1424" height="630" className="w-full aspect-[4/3] md:aspect-[9/4] object-cover" />

          {/* Cómo pedir */}
          <section className={`${ANCHO} py-20 md:py-32`}>
            <h2 className={`${TITULO} text-5xl md:text-7xl`}>Como prefieras</h2>
            <div className="mt-10 md:mt-14 grid md:grid-cols-3 gap-8 md:gap-12">
              {FORMAS.map((f) => (
                <div key={f.titulo} className="border-t-4 border-[#d90404] pt-5">
                  <h3 className="text-2xl font-bold">{f.titulo}</h3>
                  <p className="mt-2 text-lg leading-relaxed text-neutral-300">{f.texto}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Videos: se reproducen solos, sin sonido, al quedar a la vista */}
          <section className="bg-white text-black">
            <div className={`${ANCHO} py-20 md:py-32`}>
              <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
                <h2 className={`${TITULO} text-6xl md:text-[7rem]`}>México<br />en el Llano</h2>
                <p className="text-lg leading-relaxed max-w-sm">Así se vive Órale en Acacías: tacos, birria y buena mesa.</p>
              </div>
              <div className="mt-10 md:mt-14 grid sm:grid-cols-3 gap-4 md:gap-6">
                {VIDEOS.map((v) => (
                  <LazyVideo key={v.src} src={v.src} poster={v.poster} label={v.nombre} className="w-full aspect-[9/16] object-cover bg-black" />
                ))}
              </div>
            </div>
          </section>

          {/* Preguntas */}
          <section className={`${ANCHO} py-20 md:py-32 grid md:grid-cols-[1fr_1.6fr] gap-10 md:gap-16`}>
            <h2 className={`${TITULO} text-5xl md:text-7xl`}>Antes de pedir</h2>
            <div className="border-t border-neutral-800">
              {PREGUNTAS.map(({ p, r }) => (
                <details key={p} className="group border-b border-neutral-800">
                  <summary className={`${DESPLEGABLE} py-5 text-xl font-semibold`}>{p}</summary>
                  <p className="pb-6 text-lg leading-relaxed text-neutral-300 max-w-prose">{r}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Ubicación */}
          <section className="bg-[#c80303]">
            <div className={`${ANCHO} py-20 md:py-28 grid md:grid-cols-[1.5fr_1fr] gap-10 md:gap-16 md:items-end`}>
              <h2 className={`${TITULO} text-6xl md:text-[7rem]`}>Frente al<br />coliseo</h2>
              <div className="text-lg">
                <p>Diagonal 8 # 8-99, Barrio Las Ferias<br />Acacías, Meta</p>
                <div className="mt-4 flex flex-wrap gap-x-8 font-semibold">
                  <Link className={ENLACE} to="/ubicacion">Cómo llegar</Link>
                  <a className={ENLACE} href="tel:+573132664332">3123856942</a>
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
