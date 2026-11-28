// null fuera del modo edición; dentro: { abrir(clave), borrador: { clave, valor } | null }
import { createContext } from "react";

export const Edicion = createContext(null);
