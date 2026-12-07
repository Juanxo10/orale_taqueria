import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMedios } from "../data/medios";
import { Edicion } from "../data/edicion";
import T from "./Texto";
import logoMuneco from "../assets/logo_muñeco.png";

const LINKS = [
  { id: "inicio", to: "/" },
  { id: "ubicacion", to: "/ubicacion" },
  { id: "sugerencias", to: "/sugerencias" },
];

const POSITION_CLASS = {
  fixed: "fixed top-0 left-0",
  sticky: "sticky top-0",
  static: "",
};

export default function Navbar({ active, position = "sticky", rightSlot, showLinks = true, showPedir = true }) {
  const navigate = useNavigate();
  const medio = useMedios();
  const editando = Boolean(useContext(Edicion));
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (to) => {
    if (editando) return; // editando no se sale de la página: se sale con "Terminar"
    setMenuOpen(false);
    navigate(to);
  };

  return (
    <nav
      className={`w-full z-50 glass-nav shadow-[0px_4px_20px_rgba(246,2,2,0.35)] ${POSITION_CLASS[position]}`}
    >
      <div className="flex justify-between items-center gap-3 w-full px-gutter max-w-container-max mx-auto py-3 md:py-4">
        <button
          className="flex items-center flex-shrink-0"
          onClick={() => goTo("/")}
          aria-label="Ir al inicio"
        >
          <img alt="Órale Tacos" className="h-12 md:h-16 w-auto object-contain rounded-lg transition-transform duration-300 hover:rotate-[-4deg] hover:scale-105" src={logoMuneco} />
        </button>

        {showLinks && (
          <div className="hidden md:flex items-center gap-8">
            {LINKS.map((link) => (
              <a
                key={link.id}
                className={
                  active === link.id
                    ? "font-label-md text-label-md text-white border-b-2 border-white pb-1 transition-colors"
                    : "font-label-md text-label-md text-white/80 hover:text-white transition-colors"
                }
                href={link.to}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(link.to);
                }}
              >
                <T k={`nav-${link.id}`} />
              </a>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 md:gap-0">
          {rightSlot ?? (showPedir && (
            <button
              className="btn-orale btn-orale--blanco flex-shrink-0"
              onClick={() => goTo("/menu")}
            >
              <span className="material-symbols-outlined" aria-hidden="true">local_fire_department</span><T k="nav-pedir" />
            </button>
          ))}

          {showLinks && (
            <button
              className="md:hidden flex-shrink-0 w-11 h-11 flex items-center justify-center text-white/80 hover:text-white transition-colors"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
            >
              <span className="material-symbols-outlined text-3xl">{menuOpen ? "close" : "menu"}</span>
            </button>
          )}
        </div>
      </div>

      {showLinks && (
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            menuOpen ? "max-h-64" : "max-h-0"
          }`}
        >
          <div className="flex flex-col px-gutter pb-4 border-t border-white/10">
            {LINKS.map((link) => (
              <a
                key={link.id}
                className={
                  active === link.id
                    ? "font-label-md text-label-md text-white py-3 border-b border-white/10 transition-colors"
                    : "font-label-md text-label-md text-white/80 hover:text-white py-3 border-b border-white/10 transition-colors"
                }
                href={link.to}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(link.to);
                }}
              >
                <T k={`nav-${link.id}`} />
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
