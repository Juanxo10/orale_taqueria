// Textos de la portada y del menú superior que el dueño puede corregir con "Editar mi página".
// Sin cambio guardado se muestra el original. El precio del domicilio NO está aquí: cambiarlo como texto no cambiaría el cobro.
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import { almacenLocal } from "./almacen";

// clave: [texto original, máximo de letras]. Claves y máximos deben coincidir con Backend/routes/textos.js
export const TEXTOS = {
  "nav-inicio": ["Inicio", 20],
  "nav-ubicacion": ["Ubicación", 20],
  "nav-sugerencias": ["Sugerencias y reclamos", 28],
  "nav-pedir": ["¡A comer!", 18],

  "hero-etiqueta": ["Tortilla al comal, salsa picando", 40],
  "hero-titulo": ["Tacos que te hacen decir", 40],
  "hero-destacado": ["¡Órale!", 14],
  "hero-texto": ["Elige tus tacos, tu salsa y tus extras. Los armamos al momento, bien calientitos, y los llevamos hasta tu puerta.", 180],
  "hero-boton": ["¡Quiero mis tacos!", 24],
  "hero-boton2": ["Dónde estamos", 20],
  "hero-sello": ["Recién hecho · en comal", 30],

  "cinta-1": ["Tacos al momento", 30],
  "cinta-2": ["Salsas de la casa", 30],
  "cinta-3": ["Limón y cilantro", 30],
  "cinta-4": ["Tortilla recién hecha", 30],
  "cinta-5": ["Nachos con queso", 30],
  "cinta-6": ["Órale, pide ya", 30],

  "antojo-etiqueta": ["EL MENÚ DE LA CASA", 30],
  "antojo-titulo-1": ["¿Qué se te", 24],
  "antojo-titulo-2": ["antoja", 16],
  "antojo-titulo-3": ["hoy?", 16],
  "antojo1-titulo": ["Tacos Cochinita Pibil", 32],
  "antojo1-etiqueta": ["Tacos", 20],
  "antojo1-texto": ["Cochinita al pibil con cebolla morada, salsas de la casa y limón.", 110],
  "antojo2-titulo": ["Nachos Órale", 32],
  "antojo2-etiqueta": ["Para picar", 20],
  "antojo2-texto": ["Totopos crujientes con queso, pico de gallo y guacamole.", 110],
  "antojo3-titulo": ["Charola de Tacos", 32],
  "antojo3-etiqueta": ["Para compartir", 20],
  "antojo3-texto": ["Varios tacos en una charola, con salsas y limón al lado.", 110],
  "antojo4-titulo": ["Directo del comal", 32],
  "antojo4-etiqueta": ["Del comal", 20],
  "antojo4-texto": ["Mira cómo los armamos: todo se hace al momento.", 110],
  "antojo-boton": ["Ver el menú completo", 28],

  "proceso-titulo": ["Del comal a", 28],
  "proceso-destacado": ["tu puerta", 20],
  "paso1-titulo": ["Eliges tus tacos", 32],
  "paso1-texto": ["Escoge tus tacos, tus salsas y los extras que quieras desde el menú.", 160],
  "paso1-dato1": ["Tacos", 20],
  "paso1-dato2": ["Salsas", 20],
  "paso1-dato3": ["Extras", 20],
  "paso2-titulo": ["Al comal, al momento", 32],
  "paso2-texto": ["Tortilla recién calentada, carne jugosa y todo armado cuando lo pides.", 160],
  "paso2-dato1": ["Sin congelados", 20],
  "paso2-dato2": ["Bien calientitos", 20],
  "paso3-titulo": ["A tu puerta", 32],
  "paso3-texto": ["Lo llevamos en 30–45 minutos. Pagas en línea, sin complicaciones.", 160],
  "paso3-dato1": ["30–45 min", 20],
  "paso3-dato3": ["Pago en línea", 20],

  "mosaico-titulo": ["Pura casa, pura sazón", 36],
  "mosaico-foto": ["Cochinita Pibil", 24],
  "mosaico-tiempo": ["30–45", 8],
  "mosaico-tiempo-texto": ["minutos a tu puerta", 28],
  "mosaico-boton": ["¡Pide ya!", 18],

  "cierre-titulo": ["Calientitos, a tu Puerta", 36],
  "cierre-texto": ["Sin filas ni complicaciones: pides, nosotros armamos los tacos al momento y tú esperas en casa con la salsa lista.", 200],
  "cierre-boton": ["¡Órale, a pedir!", 24],
  "cierre-dato1": ["Entrega en 30–45 min", 30],
  "cierre-dato3": ["Pago en línea", 30],
};

// Se guarda una copia para no mostrar el texto original un instante en cada visita
const GUARDADO = "orale_textos";
let cambios = {};
try { cambios = JSON.parse(almacenLocal.get(GUARDADO)) || {}; } catch { /* sin copia */ }
let promesa = null;
const oyentes = new Set();

export const cargarTextos = (forzar = false) => {
  if (forzar) promesa = null;
  promesa ||= fetch(`${API_URL}/api/textos`, forzar ? { cache: "no-store" } : undefined)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((filas) => {
      cambios = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
      almacenLocal.set(GUARDADO, JSON.stringify(cambios));
      oyentes.forEach((f) => f(cambios));
    })
    .catch(() => { promesa = null; });
  return promesa;
};

export function useTexto(clave) {
  const [actuales, setActuales] = useState(cambios);
  useEffect(() => {
    oyentes.add(setActuales);
    cargarTextos().then(() => setActuales(cambios));
    return () => oyentes.delete(setActuales);
  }, []);
  return actuales[clave] || TEXTOS[clave][0];
}
