// Sugerencias y reclamos: sobria y sin animaciones, con el mismo diseño del inicio (negro, rojo y blanco).
import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_URL } from "../config";

const MAX = 1000;

// Textos de cada tipo de mensaje
const TIPOS = {
  sugerencia: {
    label: "Sugerencia",
    hint: "Una idea para que cada taco quede mejor.",
    placeholder: "Me encantaría que tuvieran…",
    gracias: "¡Gracias por tu sugerencia!", cuerpo: "Ya la recibimos y la vamos a tener en cuenta para seguir mejorando.",
  },
  queja: {
    label: "Queja",
    hint: "Algo no te gustó: cuéntanos con calma.",
    placeholder: "Lo que no me gustó fue…",
    gracias: "Sentimos lo ocurrido", cuerpo: "Recibimos tu queja y la vamos a revisar para que no se repita.",
  },
  reclamo: {
    label: "Reclamo",
    hint: "Algo salió mal con tu pedido: dinos qué pasó y cuándo.",
    placeholder: "Mi pedido llegó… (indica el día y qué ocurrió)",
    gracias: "Recibimos tu reclamo", cuerpo: "Lo vamos a revisar con atención y lo resolveremos lo antes posible.",
  },
};

const ANCHO = "max-w-container-max mx-auto px-5 md:px-10";
const TITULO = "font-['Anton'] font-normal uppercase leading-[1.08]";
const FOCO = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
const ETIQUETA = "block text-sm font-semibold uppercase tracking-wider text-neutral-400";
const field =
  "w-full bg-black border px-4 py-3 rounded-none text-white text-lg placeholder:text-neutral-500 focus:border-white focus:ring-0 transition-colors";
const BOTON = `inline-flex items-center justify-center w-full sm:w-auto min-h-[56px] px-10 text-lg font-semibold transition-colors ${FOCO}`;

export default function Sugerencias() {
  const [form, setForm] = useState({ nombre: "", mensaje: "" });
  const [state, setState] = useState("idle"); // idle | loading | ok | error
  const [error, setError] = useState("");
  const [tipo, setTipo] = useState("sugerencia");
  const [acepta, setAcepta] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (form.mensaje.trim().length < 5) {
      setState("error");
      setError("El mensaje debe tener al menos 5 caracteres");
      return;
    }
    if (!acepta) {
      setState("error");
      setError("Debes autorizar el tratamiento de tus datos para enviar el mensaje");
      return;
    }
    setState("loading");
    setError("");
    let res;
    try {
      res = await fetch(`${API_URL}/api/sugerencias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tipo, acepta_datos: acepta }),
      });
    } catch {
      setState("error");
      setError("No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setState("error");
      setError(data.error || "Ocurrió un error. Intenta de nuevo.");
      return;
    }
    setState("ok");
    setForm({ nombre: "", mensaje: "" });
  };

  const hayError = state === "error";
  const t = TIPOS[tipo];
  const cerca = form.mensaje.length >= MAX * 0.9;

  return (
    <div className="bg-black text-white font-body-md min-h-screen flex flex-col">
      <Navbar active="sugerencias" />

      <main className="flex-1">
        <section className={`${ANCHO} pt-16 md:pt-24 pb-20 md:pb-32 grid md:grid-cols-[1fr_1.4fr] gap-10 md:gap-16`}>
          <div>
            <p className="text-[#ff3b30] font-semibold">Sugerencias y reclamos</p>
            <h1 className={`${TITULO} mt-3 text-[clamp(3rem,7vw,6.5rem)] !leading-[1.02]`}>
              Te<br />escuchamos
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-neutral-300 max-w-md">
              Elige si es una sugerencia, una queja o un reclamo y cuéntanos. Cada mensaje lo lee el equipo.
            </p>
            <p className="mt-6 text-lg leading-relaxed text-neutral-300 max-w-md">
              ¿Es urgente? Llámanos al{" "}
              <a className={`underline decoration-1 underline-offset-[6px] hover:decoration-2 text-white ${FOCO}`} href="tel:+573132664332">313 2664332</a>.
            </p>
          </div>

          {state === "ok" ? (
            <div role="status" className="border-t-4 border-[#d90404] pt-8 self-start">
              <h2 className={`${TITULO} text-4xl md:text-5xl`}>{t.gracias}</h2>
              <p className="mt-4 text-lg leading-relaxed text-neutral-300 max-w-md">{t.cuerpo}</p>
              <button type="button" className={`${BOTON} mt-8 bg-white text-black hover:bg-neutral-200`} onClick={() => setState("idle")}>
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="border-t border-neutral-800 pt-8 space-y-8">
              <fieldset>
                <legend className={`${ETIQUETA} mb-3`}>¿Qué quieres contarnos? *</legend>
                <div role="radiogroup" aria-label="Tipo de mensaje" className="grid grid-cols-3 gap-2 sm:gap-3">
                  {Object.entries(TIPOS).map(([k, v]) => {
                    const on = tipo === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setTipo(k)}
                        className={`min-h-[56px] px-2 border font-semibold transition-colors ${FOCO} ${
                          on ? "bg-[#d90404] border-[#d90404] text-white" : "border-neutral-700 text-neutral-300 hover:border-white hover:text-white"
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-neutral-400">{t.hint}</p>
              </fieldset>

              <div className="space-y-2">
                <label htmlFor="sug-nombre" className={ETIQUETA}>Tu nombre (opcional)</label>
                <input
                  id="sug-nombre"
                  type="text"
                  maxLength={100}
                  placeholder="Ej: María García"
                  className={`${field} border-neutral-700`}
                  value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between gap-4">
                  <label htmlFor="sug-mensaje" className={ETIQUETA}>Tu {t.label.toLowerCase()} *</label>
                  <span className={`text-sm tabular-nums ${cerca ? "text-[#ff3b30]" : "text-neutral-500"}`} aria-live="polite">
                    {form.mensaje.length}/{MAX}
                  </span>
                </div>
                <textarea
                  id="sug-mensaje"
                  required
                  minLength={5}
                  maxLength={MAX}
                  rows={6}
                  aria-invalid={hayError}
                  aria-describedby={hayError ? "sug-error" : undefined}
                  placeholder={t.placeholder}
                  className={`${field} resize-y ${hayError ? "border-[#ff3b30]" : "border-neutral-700"}`}
                  value={form.mensaje}
                  onChange={(e) => setForm((f) => ({ ...f, mensaje: e.target.value }))}
                />
              </div>

              {hayError && (
                <p id="sug-error" role="alert" className="border-l-4 border-[#ff3b30] pl-4 py-1 text-white">
                  {error}
                </p>
              )}

              <label className="flex items-start gap-3 text-sm leading-relaxed text-neutral-300 cursor-pointer">
                <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 w-4 h-4 shrink-0 rounded-none bg-black border-neutral-500 text-[#d90404] focus:ring-white" />
                <span>
                  Autorizo el tratamiento de mi mensaje y mi nombre (opcional) solo para atender esta solicitud, según la{" "}
                  <a href="/privacidad" target="_blank" rel="noopener noreferrer" className="underline text-white">Política de Privacidad</a>.
                </span>
              </label>

              <button
                type="submit"
                disabled={state === "loading"}
                className={`${BOTON} bg-[#d90404] hover:bg-[#b00303] disabled:opacity-70 disabled:cursor-wait`}
              >
                {state === "loading" ? "Enviando…" : `Enviar ${t.label.toLowerCase()}`}
              </button>
            </form>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
