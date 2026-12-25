// Constantes y medidas de las gráficas que usan tanto el build (frontmatter) como el navegador.

/** Paleta oficial: un color por día litúrgico (orden 1-9). */
export const COLORES_9 = ['#6929c4', '#1192e8', '#005d5d', '#9f1853', '#fa4d56', '#198038', '#b28600', '#012749', '#8a3800'];
export const SIMBOLOS_3 = ['circle', 'triangle', 'rect'];
export const colorDia = (orden) => COLORES_9[(orden - 1) % 9];
export const simboloDia = (orden) => SIMBOLOS_3[(orden - 1) % 3];

/** Fondo de fila: color del día al 10 %. */
export const fondoDia = (orden) => {
  const hex = colorDia(orden);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},0.1)`;
};

/** «Lunes Santo» → «Lunes», «Domingo de Ramos» → «D. Ramos». */
export const diaCorto = (n) => n.replace(' Santo', '').replace('Domingo de ', 'D. ');

/** Alto en px de una gráfica con una fila por elemento. `eje`: si lleva escala debajo. */
export const altoFilas = (n, { fila = 30, eje = false } = {}) => n * fila + (eje ? 48 : 12);

/** Un tono por año, del más reciente (pleno) al más antiguo (claro): es una serie ordenada. */
export const TONOS_ANIO = ['#5b2a86', '#a07cc5', '#cdb9e2', '#8d879c', '#c9c5d1'];

/** Quienes van en el cortejo además de los nazarenos de fila. */
export const RESTO_CORTEJO = [
  { key: 'penitentes', label: 'Penitentes', color: '#1192e8' },
  { key: 'acolitos', label: 'Acólitos', color: '#198038' },
  { key: 'monaguillos', label: 'Monaguillos', color: '#b28600' },
  { key: 'acompCortejo', label: 'Acompañamiento', color: '#9f1853' },
];
