// Ubicación: sobria y sin animaciones, con el mismo diseño del inicio (negro, rojo y blanco).
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { guardarConsentimiento, useConsentimiento } from "../data/preferencias";

const DIRECCION = "Diagonal 8 # 8-99, Barrio Las Ferias (frente al coliseo), Acacías, Meta";
const DESTINO = encodeURIComponent(DIRECCION + ", Colombia");

const ANCHO = "max-w-container-max mx-auto px-5 md:px-10";
const TITULO = "font-['Anton'] font-normal uppercase leading-[1.08]";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const BOTON = `inline-flex items-center justify-center w-full sm:w-auto min-h-[56px] px-10 text-lg font-semibold transition-colors ${FOCO}`;

export default function Ubicacion() {
  const consent = useConsentimiento();
  return (
    <div className="bg-black text-white font-body-md min-h-screen flex flex-col">
      <Navbar active="ubicacion" />

      <main className="flex-1">
        <section className={`${ANCHO} pt-16 md:pt-24 pb-12 md:pb-16`}>
          <p className="text-[#ff3b30] font-semibold">Ubicación</p>
          <h1 className={`${TITULO} mt-3 text-[clamp(3rem,8vw,7.5rem)] !leading-[1.02]`}>
            Frente al<br />coliseo
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-neutral-300 max-w-xl">
            Estamos en Acacías, Meta. Llámanos si tienes cualquier duda con tu pedido.
          </p>
        </section>

        <section className={`${ANCHO} pb-20 md:pb-32 grid md:grid-cols-[1fr_1.4fr] gap-10 md:gap-16`}>
          <div>
            <dl className="border-t border-neutral-800">
              <div className="border-b border-neutral-800 py-6">
                <dt className="text-sm font-semibold uppercase tracking-wider text-neutral-400">Dirección</dt>
                <dd className="mt-2 text-xl leading-relaxed">Diagonal 8 # 8-99, Barrio Las Ferias<br />Frente al coliseo, Acacías, Meta</dd>
              </div>
              <div className="border-b border-neutral-800 py-6">
                <dt className="text-sm font-semibold uppercase tracking-wider text-neutral-400">Teléfono</dt>
                <dd className="mt-2 text-xl">
                  <a className={`underline decoration-1 underline-offset-[6px] hover:decoration-2 ${FOCO}`} href="tel:+573132664332">313 2664332</a>
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${DESTINO}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BOTON} bg-[#d90404] hover:bg-[#b00303]`}
              >
                Cómo llegar
              </a>
              <a href="tel:+573132664332" className={`${BOTON} bg-white text-black hover:bg-neutral-200`}>
                Llamar
              </a>
            </div>
          </div>

          <div className="aspect-[4/3] bg-neutral-950 border border-neutral-800">
            {consent === "todas" ? (
              <iframe
                title="Ubicación de Órale Tacos en Acacías, Meta"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps?q=${DESTINO}&output=embed`}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-5 p-6 text-center">
                <p className="text-neutral-300 max-w-sm">
                  El mapa lo muestra Google y puede usar cookies. Cárgalo solo si estás de acuerdo.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => guardarConsentimiento("todas")}
                    className={`min-h-[44px] px-6 bg-[#d90404] hover:bg-[#b00303] font-semibold transition-colors ${FOCO}`}
                  >
                    Cargar mapa
                  </button>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${DESTINO}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center min-h-[44px] px-6 border border-neutral-600 hover:border-white font-semibold transition-colors ${FOCO}`}
                  >
                    Abrir en Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Cierre rojo, como el del inicio */}
        <section className="bg-[#c80303]">
          <div className={`${ANCHO} py-16 md:py-24 flex flex-col md:flex-row md:items-end md:justify-between gap-8`}>
            <h2 className={`${TITULO} text-5xl md:text-7xl`}>¿Mejor en<br />tu casa?</h2>
            <Link to="/menu" className={`${BOTON} bg-black hover:bg-neutral-900`}>
              Hacer un pedido
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
