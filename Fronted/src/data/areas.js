// Cocina y barra comparten el mismo pedido; cada una prepara su parte.
export const AREAS = { cocina: "Cocina", barra: "Barra" };

// shortcut: el área sale del nombre de la categoría; si una categoría de barra no coincide, agregar la palabra o pasar el área a la tabla categorias
export const areaDe = (cat) => (/bebida|soda|cerveza|c[oó]ctel|licor|trago|jugo/i.test(cat) ? "barra" : "cocina");

// groups = resultado de groupExtras. Áreas que tienen algo que preparar en el pedido.
export const areasDe = (groups) => Object.keys(AREAS).filter((a) => groups.some((g) => areaDe(g.cat) === a));

// Solo se exige el "listo" cuando el pedido junta las dos áreas
export const faltanAreas = (groups, listas = []) => {
  const areas = areasDe(groups);
  return areas.length > 1 && areas.some((a) => !listas.includes(a));
};
