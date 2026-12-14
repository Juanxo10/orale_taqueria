// Pie de página del inicio (/), el mismo en todo el sitio.
import { Link } from "react-router-dom";
import { abrirPreferencias } from "../data/preferencias";

const ENLACE = "inline-flex items-center min-h-[44px] underline decoration-1 underline-offset-[6px] hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export default function Footer() {
  return (
    <footer className="bg-black max-w-container-max mx-auto w-full px-5 md:px-10 py-12 text-sm text-neutral-300">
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
  );
}
