// node Fronted/src/data/areas.test.mjs
import assert from "node:assert/strict";
import { areaDe, areasDe, faltanAreas, pendientesDe, completosDe, minutosDesde } from "./areas.js";

for (const c of ["Bebidas de la casa", "Sodas artesanales", "Otras bebidas", "Cócteles"]) assert.equal(areaDe(c), "barra", c);
for (const c of ["Entradas", "Tacos", "Quesadillas", "Pizzas", "Exclusivos del restaurante", "Otros"]) assert.equal(areaDe(c), "cocina", c);
const mixto = [{ cat: "Tacos" }, { cat: "Otras bebidas" }];
assert.deepEqual(areasDe(mixto), ["cocina", "barra"]);
assert.equal(faltanAreas(mixto, []), true);
assert.equal(faltanAreas(mixto, ["barra"]), true);
assert.equal(faltanAreas(mixto, ["barra", "cocina"]), false);
assert.equal(faltanAreas([{ cat: "Tacos" }], []), false);
console.log("areas OK");

const grupos = (o) => o.g;
const pedidos = [
  { id: 2, status: "preparando", g: mixto, areas_listas: ["barra"] },
  { id: 1, status: "nuevo", g: mixto, areas_listas: [] },
  { id: 3, status: "preparando", g: mixto, areas_listas: ["barra", "cocina"] },
  { id: 4, status: "camino", g: mixto, areas_listas: [] },
  { id: 5, status: "nuevo", g: [{ cat: "Otras bebidas" }] },
];
assert.deepEqual(pendientesDe(pedidos, "cocina", grupos).map((o) => o.id), [1, 2]);
assert.deepEqual(pendientesDe(pedidos, "barra", grupos).map((o) => o.id), [1, 5]);
assert.deepEqual(completosDe(pedidos, grupos).map((o) => o.id), [3]);
assert.equal(minutosDesde("2026-01-01T12:00:00Z", Date.parse("2026-01-01T12:07:59Z")), 7);
console.log("pantalla de estación OK");
