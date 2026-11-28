// Imágenes y videos del sitio. El dueño los reemplaza con el botón "Editar mi página" del panel; sin reemplazo se usa el original.
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { almacenLocal } from "./almacen";
import logo from "../assets/Logo_tacos.jpg";
import charola from "../assets/taco4.jpg";
import nachos from "../assets/taco5.jpg";
import limonTaco from "../assets/taco1.jpg";
import salsa from "../assets/taco3.jpg";
import cochinita from "../assets/taco6.jpg";
import comal from "../assets/taco7.jpg";
import plato from "../assets/taco8.jpg";
import cierre from "../assets/taco2.jpg";
import tacoLateral from "../assets/tacoinicio.png";
import videoComal from "../assets/videotaco2.mp4";
import videoProceso from "../assets/videotaco3.mp4";
import videoMosaico from "../assets/videotaco4.mp4";
import videoCierre from "../assets/videotaco5.mp4";

// Las claves deben coincidir con las de Backend/routes/medios.js. soloImagen: no admite video; video: el original es un video
export const ESPACIOS = {
  logo: { titulo: "Logo", original: logo, soloImagen: true },
  "taco-lateral": { titulo: "Taco decorativo", original: tacoLateral, soloImagen: true },
  "foto-charola": { titulo: "Principal", original: charola },
  "foto-cochinita": { titulo: "Cochinita", original: cochinita },
  "foto-nachos": { titulo: "Nachos", original: nachos },
  "foto-comal": { titulo: "Comal", original: comal },
  "foto-salsa": { titulo: "Paso 1", original: salsa },
  "foto-plato": { titulo: "Plato", original: plato },
  "video-comal": { titulo: "Directo del comal", original: videoComal, video: true },
  "video-proceso": { titulo: "Paso 2", original: videoProceso, video: true },
  "video-mosaico": { titulo: "Mosaico", original: videoMosaico, video: true },
  "video-cierre": { titulo: "Video final", original: videoCierre, video: true },
};
// Imagen que se ve mientras carga cada video original
export const PORTADAS = { "video-comal": comal, "video-proceso": limonTaco, "video-mosaico": comal, "video-cierre": cierre };

// Se recuerdan las versiones para no mostrar el original un instante en cada visita
const GUARDADO = "orale_medios";
let versiones = {};
try { versiones = JSON.parse(almacenLocal.get(GUARDADO)) || {}; } catch { /* sin caché */ }
let promesa = null;
const oyentes = new Set();

export const cargarMedios = (forzar = false) => {
  if (forzar) promesa = null;
  promesa ||= fetch(`${API_URL}/api/medios`, forzar ? { cache: "no-store" } : undefined)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((filas) => {
      versiones = Object.fromEntries(filas.map((f) => [f.clave, { version: f.version, tipo: f.tipo }]));
      almacenLocal.set(GUARDADO, JSON.stringify(versiones));
      oyentes.forEach((f) => f(versiones));
    })
    .catch(() => { promesa = null; });
  return promesa;
};

// const medio = useMedios();  medio("logo") → URL a mostrar; medio.esVideo(clave) → si hay que pintar <video>
export function useMedios() {
  const [actuales, setActuales] = useState(versiones);
  useEffect(() => {
    oyentes.add(setActuales);
    cargarMedios().then(() => setActuales(versiones));
    return () => oyentes.delete(setActuales);
  }, []);
  return Object.assign(
    (clave) => (actuales[clave] ? `${API_URL}/api/medios/${clave}?v=${actuales[clave].version}` : ESPACIOS[clave].original),
    {
      cambiado: (clave) => Boolean(actuales[clave]),
      esVideo: (clave) => (actuales[clave] ? Boolean(actuales[clave].tipo?.startsWith("video/")) : Boolean(ESPACIOS[clave].video)),
    }
  );
}
