// node Fronted/src/data/areas.test.mjs
import assert from "node:assert/strict";
import { areaDe, areasDe, faltanAreas } from "./areas.js";

for (const c of ["Bebidas de la casa", "Sodas artesanales", "Otras bebidas", "Cócteles"]) assert.equal(areaDe(c), "barra", c);
for (const c of ["Entradas", "Tacos", "Quesadillas", "Pizzas", "Exclusivos del restaurante", "Otros"]) assert.equal(areaDe(c), "cocina", c);
const mixto = [{ cat: "Tacos" }, { cat: "Otras bebidas" }];
assert.deepEqual(areasDe(mixto), ["cocina", "barra"]);
assert.equal(faltanAreas(mixto, []), true);
assert.equal(faltanAreas(mixto, ["barra"]), true);
assert.equal(faltanAreas(mixto, ["barra", "cocina"]), false);
assert.equal(faltanAreas([{ cat: "Tacos" }], []), false);
console.log("areas OK");
