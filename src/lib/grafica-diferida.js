// Crea las gráficas de Chart.js solo cuando su lienzo se acerca a la pantalla.
// En móvil una página de año tiene ~15 gráficas: instanciarlas todas al cargar bloquea el hilo
// principal. Devuelve un objeto con la misma interfaz que usan los componentes (`data`,
// `options`, `update()`): los cambios hechos antes de crear la gráfica se aplican sobre la
// configuración y Chart.js los recoge al crearla.

import { Chart } from 'chart.js';

const pendientes = new Set();

const observador = 'IntersectionObserver' in window
  ? new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        observador.unobserve(e.target);
        e.target.__crearGrafica?.();
      }
    }, { rootMargin: '400px 0px' })
  : null;

// Al imprimir, todas las gráficas deben existir.
window.addEventListener('beforeprint', () => { for (const crear of [...pendientes]) crear(); });

/** Ancho de pantalla estrecho (móvil), para ajustar ejes y etiquetas. */
export const esEstrecho = () => window.matchMedia('(max-width: 600px)').matches;

export function graficaDiferida(canvas, config) {
  let chart = null;
  const crear = () => {
    if (chart) return chart;
    pendientes.delete(crear);
    observador?.unobserve(canvas);
    chart = new Chart(canvas, config);
    return chart;
  };

  if (observador) {
    pendientes.add(crear);
    canvas.__crearGrafica = crear;
    observador.observe(canvas);
  } else {
    crear();
  }

  config.options ??= {};
  return {
    get data() { return chart ? chart.data : config.data; },
    set data(v) { if (chart) chart.data = v; else config.data = v; },
    get options() { return chart ? chart.options : config.options; },
    update(modo) { chart?.update(modo); },
    /** Instancia real de Chart.js (null hasta que se ve). */
    get instancia() { return chart; },
  };
}
