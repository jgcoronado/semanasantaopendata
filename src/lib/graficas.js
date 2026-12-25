// Tipos de gráfica de la web, con un diseño común pensado primero para el móvil:
//  - una fila por hermandad o día, con el nombre en horizontal;
//  - el valor escrito junto a la barra, para no depender de tocarla;
//  - sin rejilla ni ejes cuando el valor ya está escrito.
// Las leyendas van en HTML (Leyenda.astro), nunca dentro del lienzo.

import {
  Chart, BarController, BarElement, LineController, LineElement, PointElement,
  ScatterController, CategoryScale, LinearScale, Tooltip, Filler,
} from 'chart.js';
import { graficaDiferida, esEstrecho } from './grafica-diferida.js';
import { colorDia, simboloDia, diaCorto, altoFilas } from './graficas-comun.js';
export { esEstrecho };

Chart.register(BarController, BarElement, LineController, LineElement, PointElement,
  ScatterController, CategoryScale, LinearScale, Tooltip, Filler);

const TINTA = '#1c1a22';
const GRIS = '#6b6776';
const REJILLA = '#ece9f1';

Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
Chart.defaults.color = '#4d4958';
Chart.defaults.responsive = true;
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.locale = 'es-ES';
Object.assign(Chart.defaults.plugins.tooltip, { padding: 10, cornerRadius: 8, boxPadding: 4, backgroundColor: 'rgba(28,26,34,0.94)' });
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) Chart.defaults.animation = false;

// ---------- Formato ----------
const nf0 = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-ES', { useGrouping: 'always', minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const ent = (n) => nf0.format(n);
export const dec = (n) => nf1.format(n);
export const pct = (n) => `${nf1.format(n)} %`;
export const reloj = (m) => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
export const dur = (m) => { const h = Math.floor(m / 60); return h > 0 ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };
export const conSigno = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + dur(Math.abs(n));

export const leerDatos = (id) => JSON.parse(document.getElementById(id).textContent);

// ---------- Piezas comunes ----------
/** En móvil, un nombre largo ocupa dos líneas en vez de comerse la gráfica. */
const partir = (nombre) => {
  if (!esEstrecho() || nombre.length < 16) return nombre;
  const medio = nombre.length / 2;
  let corte = -1;
  for (let i = nombre.indexOf(' '); i !== -1; i = nombre.indexOf(' ', i + 1)) {
    if (corte === -1 || Math.abs(i - medio) < Math.abs(corte - medio)) corte = i;
  }
  return corte === -1 ? nombre : [nombre.slice(0, corte), nombre.slice(corte + 1)];
};

const ejeNombres = () => ({
  type: 'category', offset: true,
  grid: { display: false }, border: { display: false },
  ticks: { autoSkip: false, color: TINTA, font: { size: esEstrecho() ? 11 : 12, lineHeight: 1.05 }, callback(v) { return partir(this.getLabelForValue(v)); } },
});

/** Límites justos para los datos, con un poco de aire, para no desperdiciar ancho en móvil. */
const limites = (vals, cero = true) => {
  let min = Math.min(...vals), max = Math.max(...vals);
  if (cero) { min = Math.min(0, min); max = Math.max(0, max); }
  const aire = (max - min || 1) * 0.05;
  return { min: cero && min === 0 ? 0 : min - aire, max: max + aire };
};
/** Marcas redondas (1-2-5) que caen dentro del eje; con `paso`, a ese intervalo. */
const marcas = (e, n, paso) => {
  const bruto = (e.max - e.min) / n, base = 10 ** Math.floor(Math.log10(bruto));
  const p = paso ? paso * Math.ceil(bruto / paso) : base * [1, 2, 5, 10].find((k) => k * base >= bruto);
  e.ticks = [];
  for (let k = Math.ceil(e.min / p - 1e-9); k * p <= e.max + 1e-9; k++) e.ticks.push({ value: Number((k * p).toFixed(6)) });
};

const ejeValores = (titulo, formato, { paso, n } = {}) => ({
  type: 'linear', afterBuildTicks: (e) => marcas(e, n ?? (esEstrecho() ? 4 : 8), paso),
  grid: { color: REJILLA }, border: { display: false },
  title: { display: !!titulo, text: titulo, color: GRIS, font: { size: 11 } },
  ticks: { autoSkip: false, maxRotation: 0, color: GRIS, font: { size: 11 }, callback: (v) => formato(v) },
});

const ejeHoras = (min, max) => {
  const paso = (max - min) / 60 > (esEstrecho() ? 8 : 16) ? 120 : 60;
  const cadaTres = esEstrecho() && (max - min) / 60 > 13 ? 180 : paso;
  return {
    type: 'linear', min, max,
    grid: { color: REJILLA }, border: { display: false },
    // Marcas en horas en punto aunque el eje empiece a otra hora.
    afterBuildTicks: (e) => { e.ticks = []; for (let t = Math.ceil(e.min / cadaTres) * cadaTres; t <= e.max; t += cadaTres) e.ticks.push({ value: t }); },
    ticks: { autoSkip: false, maxRotation: 0, color: GRIS, font: { size: 11 }, callback: (v) => `${Math.floor((((v % 1440) + 1440) % 1440) / 60)} h` },
  };
};

const porFila = { mode: 'index', axis: 'y', intersect: false };
const ajustarAlto = (canvas, alto) => { canvas.parentElement.style.height = `${alto}px`; };

let medidor;
const anchoTexto = (textos, fuente) => {
  medidor ??= document.createElement('canvas').getContext('2d');
  medidor.font = fuente;
  return Math.max(0, ...textos.map((t) => medidor.measureText(t ?? '').width));
};
const fuenteValor = () => `600 ${esEstrecho() ? 11 : 12}px ${Chart.defaults.font.family}`;

// Línea del cero y valor al final de cada barra (o tras el último punto de la fila).
const valores = {
  id: 'valores',
  beforeDatasetsDraw({ ctx, chartArea: a, scales: { x } }, _, { cero }) {
    if (!cero) return;
    const px = x.getPixelForValue(0);
    ctx.save(); ctx.strokeStyle = '#b9b4c4'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, a.top); ctx.lineTo(px, a.bottom); ctx.stroke(); ctx.restore();
  },
  afterDatasetsDraw(chart, _, { modo, referencia }) {
    const { ctx, data, chartArea: a } = chart;
    ctx.save();
    if (referencia != null) {
      const px = chart.scales.x.getPixelForValue(referencia);
      ctx.strokeStyle = GRIS; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(px, a.top); ctx.lineTo(px, a.bottom); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.font = fuenteValor(); ctx.fillStyle = TINTA; ctx.textBaseline = 'middle';
    const pintar = (texto, x, y, izq, tinta = TINTA) => { if (texto) { ctx.fillStyle = tinta; ctx.textAlign = izq ? 'right' : 'left'; ctx.fillText(texto, x + (izq ? -6 : 6), y); } };
    if (modo === 'fila') {
      data.textos?.forEach((t, i) => {
        const els = data.datasets.map((d, s) => (d.data[i] == null ? null : chart.getDatasetMeta(s).data[i])).filter(Boolean);
        if (els.length) pintar(t, Math.max(...els.map((e) => e.x)) + (data.hueco ?? 0), els[0].y, false);
      });
    } else {
      data.datasets.forEach((d, s) => chart.getDatasetMeta(s).data.forEach((el, i) => {
        pintar(d.textos?.[i], el.x, el.y, d.data[i] < 0, d.data[i] == null ? GRIS : TINTA);
      }));
    }
    ctx.restore();
  },
};

/**
 * Barras horizontales con el valor escrito.
 * `referencia`: valor que se marca con una línea discontinua (se explica en el texto o la leyenda).
 * datos: { nombres, series: [{ label, data, color (uno o por fila) }], valor(v), tooltip(i, s)?, apilado?, totales? }
 * Devuelve { pintar(datos) } para cambiar de día sin rehacer la gráfica.
 */
export function barras(id, inicial) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  let actual = inicial;
  const montar = (d) => {
    const { nombres, series, valor, apilado, totales } = d;
    const textosDe = (s) => s.data.map((v) => (v == null ? (d.vacio ?? '') : valor(v)));
    const todos = apilado ? totales : series.flatMap((s) => s.data).filter((v) => v != null);
    if (d.referencia != null) todos.push(d.referencia);
    const min = Math.min(0, ...todos), max = Math.max(0, ...todos);
    const sitio = Math.ceil(anchoTexto(apilado ? totales.map(valor) : series.flatMap(textosDe), fuenteValor())) + 10;
    const alto = altoFilas(nombres.length, { fila: apilado || series.length === 1 ? 30 : series.length * 15 + 12 });
    const zona = Math.max(120, (canvas.parentElement.clientWidth || 300) * 0.45);
    return {
      alto,
      data: {
        labels: nombres,
        textos: apilado ? totales.map(valor) : undefined,
        datasets: series.map((s) => ({
          label: s.label, data: s.data, backgroundColor: s.color, textos: apilado ? undefined : textosDe(s),
          borderRadius: apilado ? 0 : 3, borderColor: '#fff', borderWidth: apilado ? { right: 1.5 } : 0,
          maxBarThickness: 18, categoryPercentage: series.length > 1 && !apilado ? 0.84 : 0.72, barPercentage: 0.92, minBarLength: apilado ? 0 : 1,
        })),
      },
      escala: { min: min < 0 ? min - ((max - min) * sitio) / zona : 0, max: max || 1 },
      sitio,
      cero: true,
    };
  };
  const m = montar(inicial);
  ajustarAlto(canvas, m.alto);
  const x = { ...ejeValores('', (v) => v), display: false, stacked: !!inicial.apilado, ...m.escala };
  const chart = graficaDiferida(canvas, {
    type: 'bar', data: m.data, plugins: [valores],
    options: {
      indexAxis: 'y', interaction: porFila, layout: { padding: { right: m.sitio } },
      plugins: {
        valores: { cero: true, modo: inicial.apilado ? 'fila' : 'barra', referencia: inicial.referencia },
        tooltip: { callbacks: {
          title: (it) => it[0]?.label ?? '',
          label: (c) => actual.tooltip?.(c.dataIndex, c.datasetIndex) ?? `${c.dataset.label ? `${c.dataset.label}: ` : ''}${c.raw == null ? 'sin datos' : actual.valor(c.raw)}`,
          footer: (it) => actual.pie?.(it[0]?.dataIndex) ?? '',
        } },
      },
      scales: { x, y: { ...ejeNombres(), stacked: !!inicial.apilado } },
    },
  });
  return {
    pintar(cambios) {
      actual = { ...actual, ...cambios };
      const n = montar(actual);
      ajustarAlto(canvas, n.alto);
      chart.data = n.data;
      Object.assign(chart.options.scales.x, n.escala);
      chart.options.layout.padding.right = n.sitio;
      chart.update();
    },
  };
}

// Une con una línea los puntos de cada fila.
const union = {
  id: 'union',
  beforeDatasetsDraw(chart, _, { activa }) {
    if (!activa) return;
    const { ctx, data } = chart;
    ctx.save(); ctx.strokeStyle = '#cfcad8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    data.labels.forEach((_n, i) => {
      const xs = data.datasets.map((d, s) => (d.data[i] == null ? null : chart.getDatasetMeta(s).data[i])).filter(Boolean);
      if (xs.length < 2) return;
      ctx.beginPath(); ctx.moveTo(Math.min(...xs.map((p) => p.x)), xs[0].y); ctx.lineTo(Math.max(...xs.map((p) => p.x)), xs[0].y); ctx.stroke();
    });
    ctx.restore();
  },
};

/**
 * Puntos por fila. Con `linea` se unen los de una misma serie (evolución, en orden de paso); sin ella
 * se unen los de cada fila (comparar dos o tres medidas de la misma hermandad).
 * series: [{ label, data, color, forma, hueco?, trazo? }]; textos: valor escrito a la derecha.
 */
export function puntosPorFila(id, inicial) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  let actual = inicial;
  const montar = (d) => ({
    labels: d.nombres, textos: d.textos, hueco: 5,
    datasets: d.series.map((s) => ({
      label: s.label, data: s.data, showLine: !!d.linea, borderColor: s.color, borderWidth: 2, borderDash: s.trazo ?? [],
      pointStyle: s.forma ?? 'circle', pointRadius: (d.linea ? 3.5 : 5) + (s.forma === 'triangle' ? 1.5 : 0), pointHoverRadius: 8, pointBorderWidth: 2,
      // Las huecas van encima: si coinciden dos medidas, se ven las dos.
      pointBorderColor: s.color, pointBackgroundColor: s.hueco ? (s.hueco === 'transparente' ? 'transparent' : '#fff') : s.color, order: s.hueco ? 0 : 1,
    })),
  });
  const alto = (d) => altoFilas(d.nombres.length, { fila: 30, eje: true });
  const lim = (d) => limites(d.series.flatMap((x) => x.data).filter((v) => v != null), !!d.cero);
  const sitio = (d) => (d.textos ? Math.ceil(anchoTexto(d.textos, fuenteValor())) + 18 : 12);
  ajustarAlto(canvas, alto(inicial));
  const chart = graficaDiferida(canvas, {
    type: 'line', data: montar(inicial), plugins: [union, valores],
    options: {
      indexAxis: 'y', interaction: porFila, layout: { padding: { right: sitio(inicial) } },
      plugins: {
        union: { activa: !inicial.linea }, valores: { modo: 'fila', cero: !!inicial.cero },
        tooltip: { usePointStyle: true, callbacks: { title: (it) => it[0]?.label ?? '', label: (c) => `${c.dataset.label}: ${actual.valor(c.raw)}`, footer: (it) => actual.pie?.(it[0]?.dataIndex) ?? '' } },
      },
      scales: { x: { ...ejeValores(inicial.eje, inicial.valorEje ?? inicial.valor), ...lim(inicial) }, y: ejeNombres() },
    },
  });
  return {
    pintar(cambios) {
      actual = { ...actual, ...cambios };
      ajustarAlto(canvas, alto(actual));
      chart.data = montar(actual);
      Object.assign(chart.options.scales.x, lim(actual));
      chart.options.layout.padding.right = sitio(actual);
      chart.update();
    },
  };
}

const diagonal = {
  id: 'diagonal',
  beforeDatasetsDraw({ ctx, scales: { x, y } }, _, { activa }) {
    if (!activa) return;
    const a = Math.max(x.min, y.min), b = Math.min(x.max, y.max);
    ctx.save(); ctx.strokeStyle = GRIS; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(x.getPixelForValue(a), y.getPixelForValue(a)); ctx.lineTo(x.getPixelForValue(b), y.getPixelForValue(b)); ctx.stroke();
    ctx.restore();
  },
};

/** La leyenda de días resalta un día al pulsarlo y deja el resto en gris; al repetir, vuelven todos. */
function conectarLeyenda(id, chart, pintarDia) {
  const lista = document.querySelector(`[data-leyenda="${id}"]`);
  if (!lista) return;
  let elegido = null;
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-orden]');
    if (!b) return;
    const orden = Number(b.dataset.orden);
    elegido = elegido === orden ? null : orden;
    for (const o of lista.querySelectorAll('button')) o.setAttribute('aria-pressed', String(Number(o.dataset.orden) === elegido));
    chart.data.datasets.forEach((d) => pintarDia(d, elegido === null || d.orden === elegido));
    chart.update('none');
  });
}
const estiloPuntos = (d, activo) => {
  d.pointBackgroundColor = activo ? colorDia(d.orden) + 'cc' : '#d9d5e0';
  d.order = activo ? 0 : 1;
};
const serieDia = (dia, data) => {
  const s = { label: dia.nombre, orden: dia.orden, data, pointStyle: simboloDia(dia.orden), pointRadius: esEstrecho() ? 6 : 7, pointHoverRadius: 9, pointBorderColor: '#fff', pointBorderWidth: 1 };
  estiloPuntos(s, true);
  return s;
};

/** Nube de puntos por día. puntos: [{ x, y, nombre, orden }] */
export function dispersion(id, { dias, puntos, ejeX, ejeY, valorX, valorY, tooltip, conDiagonal = false, desdeCero = true }) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const datasets = dias.map((d) => serieDia(d, puntos.filter((p) => p.orden === d.orden))).filter((s) => s.data.length);
  let limX = limites(puntos.map((p) => p.x), desdeCero), limY = limites(puntos.map((p) => p.y), desdeCero);
  if (conDiagonal) {
    // Misma escala en los dos ejes: si no, la diagonal no separaría nada.
    limX = limY = limites(puntos.flatMap((p) => [p.x, p.y]), desdeCero);
  }
  const chart = graficaDiferida(canvas, {
    type: 'scatter', data: { datasets }, plugins: [diagonal],
    options: {
      interaction: { mode: 'nearest', intersect: false },
      layout: { padding: { right: 8, top: 8 } },
      plugins: {
        diagonal: { activa: conDiagonal },
        tooltip: { usePointStyle: true, callbacks: { title: (it) => it[0]?.raw?.nombre ?? '', label: (c) => tooltip(c.raw) } },
      },
      scales: {
        x: { ...ejeValores(ejeX, valorX), ...limX },
        y: { ...ejeValores(ejeY, valorY), ...limY },
      },
    },
  });
  conectarLeyenda(id, chart, estiloPuntos);
}

const medianas = {
  id: 'medianas',
  afterDatasetsDraw({ ctx, scales: { x, y } }, _, { valores: v }) {
    if (!v) return;
    ctx.save(); ctx.strokeStyle = TINTA; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const [fila, m] of v.entries()) {
      const px = x.getPixelForValue(m), py = y.getPixelForValue(fila);
      ctx.beginPath(); ctx.moveTo(px, py - 11); ctx.lineTo(px, py + 11); ctx.stroke();
    }
    ctx.restore();
  },
};

/** Una fila por día y un punto por hermandad, con la mediana marcada. filas: [{ dia, puntos: [{ v, nombre }] }] */
export function reparto(id, { filas, valor, eje, valorEje, paso }) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  ajustarAlto(canvas, altoFilas(filas.length, { fila: 36, eje: true }));
  const mediana = (v) => { const o = [...v].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  const meds = filas.map((f) => mediana(f.puntos.map((p) => p.v)));
  graficaDiferida(canvas, {
    type: 'scatter', plugins: [medianas],
    data: { datasets: filas.map((f, i) => ({ ...serieDia(f.dia, f.puntos.map((p) => ({ x: p.v, y: i, nombre: p.nombre }))), pointBackgroundColor: colorDia(f.dia.orden) + '99' })) },
    options: {
      interaction: { mode: 'nearest', intersect: false },
      layout: { padding: { right: 12 } },
      plugins: {
        medianas: { valores: meds },
        tooltip: { usePointStyle: true, callbacks: { title: (it) => it[0]?.raw?.nombre ?? '', label: (c) => valor(c.raw.x), footer: (it) => `Mediana del día: ${valor(Math.round(meds[it[0].raw.y]))}` } },
      },
      scales: {
        x: { ...ejeValores(eje, valorEje ?? valor, { paso }), ...limites(filas.flatMap((f) => f.puntos.map((p) => p.v))) },
        y: {
          type: 'linear', reverse: true, min: -0.5, max: filas.length - 0.5,
          grid: { color: REJILLA }, border: { display: false },
          afterBuildTicks: (e) => { e.ticks = filas.map((_f, i) => ({ value: i })); },
          ticks: { autoSkip: false, color: TINTA, font: { size: esEstrecho() ? 11 : 12 }, callback: (v) => (esEstrecho() ? diaCorto(filas[v].dia.nombre) : filas[v].dia.nombre) },
        },
      },
    },
  });
}

/** Área escalonada a lo largo del día. pintar({ puntos: [{ x: minuto, y }], color }) */
export function areaHoras(id, { etiqueta, extra, valorY = ent }) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  const chart = graficaDiferida(canvas, {
    type: 'line',
    data: { datasets: [{ data: [], stepped: true, fill: true, borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 }] },
    options: {
      parsing: false, interaction: { mode: 'index', axis: 'x', intersect: false }, layout: { padding: { right: 10 } },
      plugins: { tooltip: { displayColors: false, callbacks: { title: (it) => reloj(it[0]?.raw?.x ?? 0), label: (c) => etiqueta(c.raw.y), afterLabel: (c) => extra?.(c.raw) ?? '' } } },
      scales: { x: ejeHoras(0, 1440), y: { ...ejeValores('', valorY, { n: 5 }), min: 0, max: 1 } },
    },
  });
  return {
    pintar({ puntos, color }) {
      Object.assign(chart.data.datasets[0], { data: puntos, borderColor: color, backgroundColor: color + '22' });
      chart.options.scales.x = ejeHoras(puntos[0].x, puntos.at(-1).x);
      const max = Math.max(...puntos.map((p) => p.y));
      chart.options.scales.y = { ...ejeValores('', valorY, { n: 5, paso: max < 10 ? 1 : undefined }), min: 0, max: max * 1.06 };
      chart.update();
    },
  };
}

/** Cronograma: tramos [ini, fin] en minutos por fila. pintar({ nombres, tramos: [{ label, data, color }] }) */
export function cronograma(id) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  const chart = graficaDiferida(canvas, {
    type: 'bar', data: { labels: [], datasets: [] },
    options: {
      indexAxis: 'y', interaction: porFila, layout: { padding: { right: 12 } },
      plugins: { tooltip: { callbacks: { title: (it) => it[0]?.label ?? '', label: (c) => `${c.dataset.label}: ${reloj(c.raw[0])}–${reloj(c.raw[1])} (${dur(c.raw[1] - c.raw[0])})` } } },
      scales: { x: ejeHoras(0, 1440), y: ejeNombres() },
    },
  });
  return {
    pintar({ nombres, tramos }) {
      ajustarAlto(canvas, altoFilas(nombres.length, { fila: 34, eje: true }));
      chart.data = { labels: nombres, datasets: tramos.map((t) => ({ label: t.label, data: t.data, backgroundColor: t.color, grouped: false, borderSkipped: false, maxBarThickness: 18 })) };
      const v = tramos.flatMap((t) => t.data.flat());
      chart.options.scales.x = ejeHoras(Math.min(...v) - 10, Math.max(...v) + 10);
      chart.update();
    },
  };
}

// ---------- Un solo día para toda la página ----------
// Los selectores marcados con data-dia-comun muestran siempre el mismo día: al cambiar uno cambian todos.
let sincronizando = false;
document.addEventListener('change', (e) => {
  const sel = e.target;
  if (sincronizando || !sel.matches?.('select[data-dia-comun]')) return;
  sincronizando = true;
  const antes = sel.getBoundingClientRect().top;
  for (const otro of document.querySelectorAll('select[data-dia-comun]')) {
    if (otro === sel || otro.value === sel.value || ![...otro.options].some((o) => o.value === sel.value)) continue;
    otro.value = sel.value;
    otro.dispatchEvent(new Event('change', { bubbles: true }));
  }
  sincronizando = false;
  // Las gráficas de arriba pueden cambiar de alto: se mantiene a la vista el selector que se ha tocado.
  window.scrollBy({ top: sel.getBoundingClientRect().top - antes, behavior: 'instant' });
});

/** Llama a `fn(slug)` ahora y cada vez que cambie el día del selector. */
export function alCambiarDia(idSelector, fn) {
  const sel = document.getElementById(idSelector);
  sel.addEventListener('change', () => fn(sel.value));
  fn(sel.value);
}
