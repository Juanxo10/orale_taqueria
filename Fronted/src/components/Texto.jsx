// Un texto editable. Para los visitantes es solo el texto; en modo edición se puede tocar para cambiarlo.
import { useContext } from "react";
import { useTexto } from "../data/textos";
import { Edicion } from "../data/edicion";

export default function T({ k }) {
  const guardado = useTexto(k);
  const edicion = useContext(Edicion);
  if (!edicion) return guardado; // React lo pinta como texto plano: lo que escriban nunca se ejecuta como código

  const abrir = (e) => {
    e.preventDefault();
    e.stopPropagation(); // muchos textos están dentro de botones: editar no debe activar el botón
    edicion.abrir(k);
  };
  const visible = edicion.borrador?.clave === k ? edicion.borrador.valor : guardado;
  return (
    <span
      role="button"
      tabIndex={0}
      className="ed-texto"
      data-texto={k}
      title="Cambiar este texto"
      onClick={abrir}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && abrir(e)}
    >
      {visible || " "}
    </span>
  );
}
