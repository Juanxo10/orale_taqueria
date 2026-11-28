// Cocina y barra comparten el mismo pedido; cada una prepara su parte.
export const AREAS = { cocina: "Cocina", barra: "Barra" };

// shortcut: el área sale del nombre de la categoría; si una categoría de barra no coincide, agregar la palabra o pasar el área a la tabla categorias
export const areaDe = (cat) => (/bebida|soda|cerveza|c[oó]ctel|licor|trago|jugo/i.test(cat) ? "barra" : "cocina");

// groups = resultado de groupExtras. Áreas que tienen algo que preparar en el pedido.
export const areasDe = (groups) => Object.keys(AREAS).filter((a) => groups.some((g) => areaDe(g.cat) === a));

// Un desechable por cada producto de los grupos dados
export const contarDe = (groups) => groups.reduce((s, g) => s + g.items.reduce((n, [, q]) => n + q, 0), 0);

// Solo se exige el "listo" cuando el pedido junta las dos áreas
export const faltanAreas = (groups, listas = []) => {
  const areas = areasDe(groups);
  return areas.length > 1 && areas.some((a) => !listas.includes(a));
};

const abierto = (o) => o.status === "nuevo" || o.status === "preparando";

// Lo que a esta área le falta por preparar, lo más antiguo primero. grupos(o) = productos del pedido por categoría
export const pendientesDe = (orders, area, grupos) =>
  orders
    .filter((o) => abierto(o) && !o.areas_listas?.includes(area) && areasDe(grupos(o)).includes(area))
    .sort((a, b) => a.id - b.id);

// Pedidos (de una o dos áreas) con todo listo, que esperan a caja
export const completosDe = (orders, grupos) =>
  orders.filter((o) => {
    const areas = areasDe(grupos(o));
    return abierto(o) && areas.length > 0 && areas.every((a) => o.areas_listas?.includes(a));
  });

export const minutosDesde = (hora, ahora = Date.now()) => Math.max(0, Math.floor((ahora - new Date(hora).getTime()) / 60_000));
