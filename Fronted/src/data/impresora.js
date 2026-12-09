// Impresión directa, sin diálogo, en impresoras Epson de la red del restaurante (ePOS-Print).
import { esc } from "./html.js";

// IP de la impresora de cada área. Al cambiarla, cambiar también connect-src en vercel.json. Sin IP se usa el diálogo del navegador.
export const IMPRESORAS = { cocina: "192.168.1.180", barra: "192.168.1.150" };

// shortcut: imprime sin tildes ni emojis, si hacen falta configurar la tabla de caracteres de la impresora
const limpio = (t) => esc(String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").replace(/[^\x20-\x7e]/g, ""));

// lineas = [texto, tamaño (1 o 2), "center" o "left"]
export const xmlComanda = (lineas) =>
  `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print">${
    lineas.map(([t, n = 1, al = "left"]) => `<text align="${al}" width="${n}" height="${n}">${limpio(t)}&#10;</text>`).join("")
  }<feed line="2"/><cut type="feed"/></epos-print></s:Body></s:Envelope>`;

export async function imprimirDirecto(ip, lineas) {
  const res = await fetch(`http://${ip}/cgi-bin/epos/service.cgi?devid=local_printer&timeout=10000`, {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: '""' },
    body: xmlComanda(lineas),
    signal: AbortSignal.timeout(20000),
  });
  const r = await res.text();
  if (!/success="(true|1)"/.test(r)) throw new Error(r.match(/code="([^"]+)"/)?.[1] || `HTTP ${res.status}`);
}
