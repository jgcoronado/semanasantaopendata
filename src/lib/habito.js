// Color aproximado a partir de la descripción de una prenda del hábito («azul marino», «blanca de
// cola»…). Los tonos compuestos van antes que el genérico.
const COLORES = [
  ['azul marino', '#14264d', 'azul'], ['azul pavo', '#0b5c73', 'azul'], ['azul', '#1f4fa0', 'azul'],
  ['celeste', '#8cc3e8', 'azul'], ['celest', '#8cc3e8', 'azul'], ['verde', '#1d6b3a', 'verde'],
  ['morad', '#4b2067', 'morado'], ['violeta', '#4b2067', 'morado'], ['burdeos', '#6d1027', 'burdeos'],
  ['granate', '#6d1027', 'burdeos'], ['rojo', '#b51f24', 'rojo'], ['roja', '#b51f24', 'rojo'],
  ['carmes', '#8f1531', 'burdeos'], ['negr', '#141316', 'negro'], ['blanc', '#ffffff', 'blanco'],
  ['crema', '#f1e6c8', 'crema'], ['marfil', '#f1e9d2', 'crema'], ['hueso', '#ece4d0', 'crema'],
  ['merino', '#efe6cf', 'crema'], ['beige', '#e0cfa9', 'crema'], ['crudo', '#e8dfc4', 'crema'],
  ['marr', '#5c3b23', 'marrón'], ['amarill', '#e3b81c', 'amarillo'], ['dorad', '#c8a24a', 'amarillo'],
  ['oro', '#c8a24a', 'amarillo'], ['esparto', '#c9a960', 'amarillo'], ['gris', '#8b8892', 'gris'],
];
const buscar = (texto) => {
  if (!texto) return null;
  const t = texto.toLowerCase();
  return COLORES.find(([clave]) => t.includes(clave)) ?? null;
};
export const hex = (texto) => buscar(texto)?.[1] ?? null;
/** Nombre del color básico, para filtrar («azul marino» → «azul»). */
export const colorBasico = (texto) => buscar(texto)?.[2] ?? null;
