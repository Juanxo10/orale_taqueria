// node Fronted/src/data/impresora.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IMPRESORAS, xmlComanda, imprimirDirecto } from "./impresora.js";

const xml = xmlComanda([["Órale <b> & piña 🌮\nx", 2, "center"]]);
assert.ok(xml.includes('<text align="center" width="2" height="2">Orale &lt;b&gt; &amp; pina  x&#10;</text>'), xml);

const vercel = readFileSync(new URL("../../vercel.json", import.meta.url), "utf8");
for (const ip of Object.values(IMPRESORAS)) assert.ok(vercel.includes(`http://${ip}`), `falta ${ip} en connect-src`);

const responder = (t) => { globalThis.fetch = async () => ({ status: 200, text: async () => t }); };
responder('<response success="true" code=""/>');
await imprimirDirecto("x", []);
responder('<response success="false" code="EPTR_REC_EMPTY"/>');
await assert.rejects(imprimirDirecto("x", []), /EPTR_REC_EMPTY/);
console.log("impresora OK");
