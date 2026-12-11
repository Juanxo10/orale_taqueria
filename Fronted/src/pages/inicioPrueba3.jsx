// Tercer inicio de prueba (/inicio-prueba-3): panel rojo fijo a la izquierda y la carta sobre negro a la derecha. No reemplaza a index.jsx.
import { Fragment } from "react";
import { Link } from "react-router-dom";
import "@fontsource/young-serif/latin-400.css";
import "@fontsource-variable/instrument-sans/wght.css";
import { DOM, useMenu } from "../data/menuData";
import { abrirPreferencias } from "../data/preferencias";
import logo from "../assets/prueba-inicio/logo.webp";
import manos from "../assets/prueba-inicio/manos.webp";
import nachada from "../assets/prueba-inicio/nachada.webp";
import cochinita from "../assets/prueba-inicio/cochinita.webp";
import birria from "../assets/prueba-inicio/birria.webp";
import ramen from "../assets/prueba-inicio/ramen.webp";

const pesos = (n) => `$${Number(n).toLocaleString("es-CO")}`;

// Fotos que acompañan a cada categoría, por su nombre exacto en el menú
const FOTOS = {
  Entradas: [[nachada, "Nachos con queso y salsas"]],
  Tacos: [[cochinita, "Tacos de cochinita pibil"], [birria, "Tacos de birria con limón"]],
  "Exclusivos del restaurante": [[ramen, "Ramen de birria"]],
};

const SERIF = "font-['Young_Serif'] font-normal";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const ENLACE = `inline-flex items-center min-h-[44px] hover:underline underline-offset-4 ${FOCO}`;

export default function InicioPrueba3() {
  const menu = useMenu();

  return (
    <div className="bg-[#0a0a0a] text-white font-['Instrument_Sans_Variable'] antialiased lg:grid lg:grid-cols-[2fr_3fr]">
      <header className="bg-[#9e0b0b] lg:sticky lg:top-0 min-h-[58svh] lg:h-[100svh] flex flex-col justify-between gap-10 p-6 md:p-10 lg:p-12">
        <img src={logo} alt="Órale Taquería" width="480" height="242" className="w-28 lg:w-32 h-auto" />

        <div>
          <h1 className={`${SERIF} text-[clamp(2.75rem,4.6vw,4.75rem)] leading-[1.08] text-balance`}>México en el Llano</h1>
          <p className="mt-5 text-lg leading-relaxed max-w-sm">
            Tacos y cocina mexicana en Acacías. A tu casa en 30 a 45 minutos, o en nuestra mesa.
          </p>
          <Link to="/menu" className={`mt-8 hidden lg:inline-flex items-center justify-center min-h-[56px] px-9 bg-black hover:bg-neutral-800 text-lg font-semibold transition-colors ${FOCO}`}>
            Hacer un pedido
          </Link>
        </div>

        <nav aria-label="Principal" className="flex flex-wrap gap-x-7">
          <a className={ENLACE} href="#carta">La carta</a>
          <Link className={ENLACE} to="/ubicacion">Cómo llegar</Link>
          <a className={ENLACE} href="tel:+573132664332">313 266 4332</a>
        </nav>
      </header>

      <div className="min-w-0 pb-24 lg:pb-0">
        <main>
          <img src={manos} alt="Manos sosteniendo dos tacos" width="1424" height="630" className="w-full aspect-[4/3] lg:aspect-auto lg:h-[100svh] object-cover" />

          <div id="carta" className="px-6 md:px-10 lg:px-16 py-20 lg:py-28 space-y-20 lg:space-y-28">
            {menu.map((c) => (
              <Fragment key={c.cat}>
                <section>
                  <h2 className={`${SERIF} text-3xl md:text-[2.75rem] leading-tight`}>{c.cat}</h2>
                  <ul className="mt-6 md:mt-8">
                    {c.items.map((p) => (
                      <li key={p.name} className="flex items-baseline justify-between gap-6 py-2.5 text-lg">
                        <span>{p.name}</span>
                        <span className="text-neutral-400">{pesos(p.price)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
                {FOTOS[c.cat] && (
                  <div className={FOTOS[c.cat].length > 1 ? "grid grid-cols-2 gap-3 md:gap-5" : ""}>
                    {FOTOS[c.cat].map(([src, alt]) => (
                      <img key={src} src={src} alt={alt} loading="lazy" className={`w-full object-cover ${FOTOS[c.cat].length > 1 ? "aspect-[4/5]" : "aspect-[3/2]"}`} />
                    ))}
                  </div>
                )}
              </Fragment>
            ))}

            <section>
              <h2 className={`${SERIF} text-3xl md:text-[2.75rem] leading-tight`}>Dónde y cómo</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-300 max-w-prose">
                Diagonal 8 # 8-99, Barrio Las Ferias, frente al coliseo. El domicilio cuesta {pesos(DOM)} y se paga en línea con tarjeta, PSE o Nequi. Si recoges, no pagas envío y también puedes pagar en caja.
              </p>
            </section>
          </div>
        </main>

        <footer className="px-6 md:px-10 lg:px-16 py-8 border-t border-neutral-800 text-sm text-neutral-400">
          <div className="flex flex-wrap gap-x-6">
            <a className={ENLACE} href="https://www.instagram.com/_oraletaqueria/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a className={ENLACE} href="https://www.facebook.com/p/%C3%93rale-Taquer%C3%ADa-61576360812694/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <Link className={ENLACE} to="/sugerencias">Sugerencias y reclamos</Link>
            <Link className={ENLACE} to="/privacidad">Privacidad</Link>
            <Link className={ENLACE} to="/terminos">Términos</Link>
            <Link className={ENLACE} to="/reembolsos">Reembolsos</Link>
            <button type="button" className={ENLACE} onClick={abrirPreferencias}>Cookies</button>
          </div>
          <p className="mt-3">© {new Date().getFullYear()} Órale Tacos</p>
        </footer>
      </div>

      {/* Celular: el botón de pedir siempre a mano */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] bg-[#0a0a0a]">
        <Link to="/menu" className={`flex items-center justify-center min-h-[54px] bg-[#c40d0d] text-lg font-semibold ${FOCO}`}>Hacer un pedido</Link>
      </div>
    </div>
  );
}
