// Inicio alternativo de prueba (/inicio-prueba): sobrio, rojo y negro. No reemplaza a index.jsx.
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import { DOM, useMenu } from "../data/menuData";
import logo from "../assets/Logo_tacos.jpg";
import charola from "../assets/taco4.jpg";
import taco from "../assets/taco1.jpg";

const pesos = (n) => `$${Number(n).toLocaleString("es-CO")}`;

const TITULO = "font-['Londrina_Solid'] font-normal text-balance";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const ENLACE = `inline-block py-3 underline decoration-neutral-600 underline-offset-4 hover:decoration-white ${FOCO}`;

export default function InicioPrueba() {
  const menu = useMenu();
  const tacos = menu.find((c) => c.cat === "Tacos") ?? menu[0];

  return (
    <div className="bg-[#0b0b0b] text-neutral-100 font-body-md min-h-[100svh]">
      <header className="max-w-container-max mx-auto px-gutter py-4 flex items-center justify-between gap-4">
        <img src={logo} alt="Órale Tacos" width="64" height="64" className="w-14 h-14 md:w-16 md:h-16" />
        <nav aria-label="Principal" className="flex gap-5 md:gap-8 text-sm md:text-base">
          <Link className={`py-3 hover:underline underline-offset-4 ${FOCO}`} to="/menu">Menú</Link>
          <Link className={`py-3 hover:underline underline-offset-4 ${FOCO}`} to="/ubicacion">Ubicación</Link>
          <Link className={`py-3 hover:underline underline-offset-4 ${FOCO}`} to="/sugerencias">Sugerencias</Link>
        </nav>
      </header>

      <main>
        <section className="max-w-container-max mx-auto px-gutter pt-6 pb-16 md:pt-10 md:pb-28 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div>
            <h1 className={`${TITULO} text-5xl md:text-7xl leading-none`}>Tacos mexicanos en Acacías</h1>
            <p className="mt-5 text-lg text-neutral-300 max-w-sm">
              Los armamos cuando los pides y llegan en 30 a 45 minutos. El domicilio cuesta {pesos(DOM)}.
            </p>
            <Link
              to="/menu"
              className={`mt-8 inline-block bg-[#c8140f] hover:bg-[#a80f0b] text-white font-semibold px-8 py-4 transition-colors ${FOCO}`}
            >
              Hacer un pedido
            </Link>
          </div>
          <img src={charola} alt="Bandeja con cinco tacos, limón y dos salsas" width="1440" height="1800" className="w-full aspect-square object-cover object-top" />
        </section>

        <section className="border-t border-neutral-800">
          <div className="max-w-container-max mx-auto px-gutter py-16 md:py-28 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <img src={taco} alt="Mano con guante negro sosteniendo un taco" loading="lazy" width="1440" height="1800" className="order-2 md:order-1 w-full aspect-[3/2] object-cover object-[50%_85%]" />
            <div className="order-1 md:order-2">
              <h2 className={`${TITULO} text-4xl md:text-5xl`}>{tacos.cat}</h2>
              <ul className="mt-6">
                {tacos.items.map((p) => (
                  <li key={p.name} className="flex justify-between gap-6 py-3 border-b border-neutral-800">
                    <span>{p.name}</span>
                    <span className="tabular-nums text-neutral-300">{pesos(p.price)}</span>
                  </li>
                ))}
              </ul>
              <Link className={`mt-4 ${ENLACE}`} to="/menu">Ver el menú completo</Link>
            </div>
          </div>
        </section>

        <section className="border-t border-neutral-800">
          <div className="max-w-container-max mx-auto px-gutter py-16 md:py-24 grid md:grid-cols-2 gap-6 md:gap-16">
            <h2 className={`${TITULO} text-4xl md:text-5xl`}>Estamos frente al coliseo</h2>
            <div>
              <p className="text-neutral-300">Diagonal 8 # 8-99, Barrio Las Ferias, Acacías, Meta</p>
              <div className="flex flex-wrap gap-x-8 mt-2">
                <Link className={ENLACE} to="/ubicacion">Cómo llegar</Link>
                <a className={ENLACE} href="tel:+573132664332">313 266 4332</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
