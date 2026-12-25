// Capa de datos MULTI-AÑO. Carga los JSON fuente, valida integridad en build,
// une hermandad <-> nazarenos_AAAA y precalcula totales y % por día, para cada año.
// Auto-descubre los ficheros `nazarenos-AAAA.json`: añadir un año = soltar su JSON
// y añadir su entrada en `anios.json`. Todo se ejecuta en build (SSG).

import hermandadesRaw from '../data/hermandades.json';
import diasRaw from '../data/dias.json';
import aniosRaw from '../data/anios.json';
import fuentesRaw from '../data/fuentes.json';

/** Catálogo de fuentes indexado por id. */
const fuentesMap = new Map(fuentesRaw.map((f) => [f.id, f]));

/** Array completo de fuentes definidas. */
export const fuentes = fuentesRaw;

/** Devuelve la fuente por su id, o null si no existe. */
export function getFuente(id) {
  return fuentesMap.get(id) ?? null;
}

/** Devuelve las fuentes únicas de un conjunto de ids (filtrando nulos). */
export function getFuentesPorIds(ids) {
  return [...new Set(ids.filter(Boolean))].map((id) => getFuente(id)).filter(Boolean);
}

// Auto-descubrimiento de los datos por año.
const ficheros = import.meta.glob('../data/nazarenos-*.json', { eager: true });
const datosPorAnio = {};
for (const [ruta, mod] of Object.entries(ficheros)) {
  const m = ruta.match(/nazarenos-(\d{4})\.json$/);
  if (m) datosPorAnio[Number(m[1])] = mod.default;
}

/** Días en orden litúrgico (catálogo maestro de 9 días). */
export const dias = [...diasRaw].sort((a, b) => a.orden - b.orden);
const diaPorSlug = new Map(dias.map((d) => [d.slug, d]));
const hdadPorId = new Map(hermandadesRaw.map((h) => [h.id_hdad, h]));

/** Años disponibles, del más reciente al más antiguo, con su metadato. */
export const anios = [...aniosRaw]
  .sort((a, b) => b.anio - a.anio)
  .map((a) => ({ ...a, slug: String(a.anio) }));

/** Devuelve las fuentes de los datasets activos para un año dado. */
export function getFuentesAnio(anio, datasets = ['nazarenos', 'horarios', 'paso_real']) {
  const cfg = aniosRaw.find((a) => a.anio === Number(anio));
  if (!cfg) return [];
  const ids = datasets.map((d) => cfg.fuentes?.[d]).filter(Boolean);
  return getFuentesPorIds(ids);
}

/** Año principal (el más reciente). */
export const anioPrincipal = anios[0].anio;

const METRICAS = ['nazarenos', 'penitentes', 'noNaz', 'acolitos', 'monaguillos', 'acompCortejo', 'noTotal'];

function construirAnio(anio) {
  const naz = datosPorAnio[anio];
  if (!naz) throw new Error(`[datos] No hay datos (nazarenos-${anio}.json) para el año ${anio}.`);

  const anioConfig = aniosRaw.find((a) => a.anio === anio);
  const fuenteDefaultNaz = anioConfig?.fuentes?.nazarenos ?? null;

  const nazPorHdad = new Map(naz.map((n) => [n.idHdad, n]));
  const recorridos = getRecorridosAnio(anio);

  // Validación: cada registro apunta a una hermandad del catálogo.
  for (const n of naz) {
    const h = hdadPorId.get(n.idHdad);
    if (!h) throw new Error(`[datos] ${anio}: idHdad ${n.idHdad} no existe en el catálogo de hermandades.`);
    if (!diaPorSlug.has(h.dia)) throw new Error(`[datos] Día desconocido "${h.dia}" en la hermandad "${h.nombre}".`);
  }

  // Totales por día (solo días con datos ese año).
  const totalesMap = new Map();
  for (const n of naz) {
    const h = hdadPorId.get(n.idHdad);
    if (!totalesMap.has(h.dia)) {
      const d = diaPorSlug.get(h.dia);
      totalesMap.set(h.dia, { slug: d.slug, nombre: d.nombre, orden: d.orden, hermandades: 0, ...Object.fromEntries(METRICAS.map((m) => [m, 0])) });
    }
    const t = totalesMap.get(h.dia);
    t.hermandades += 1;
    for (const m of METRICAS) t[m] += n[m];
  }
  const totalesPorDia = [...totalesMap.values()].sort((a, b) => a.orden - b.orden);
  const diasPresentes = totalesPorDia.map((t) => ({ slug: t.slug, nombre: t.nombre, orden: t.orden, hermandades: t.hermandades }));

  // Registros enriquecidos (join + % sobre su día).
  const registros = naz.map((n) => {
    const h = hdadPorId.get(n.idHdad);
    const d = diaPorSlug.get(h.dia);
    const t = totalesMap.get(h.dia);
    return {
      anio,
      id_hdad: h.id_hdad,
      nombre: h.nombre,
      slug: h.slug,
      diaSlug: h.dia,
      diaNombre: d.nombre,
      diaOrden: d.orden,
      nazarenos: n.nazarenos,
      penitentes: n.penitentes,
      noNaz: n.noNaz,
      acolitos: n.acolitos,
      monaguillos: n.monaguillos,
      acompCortejo: n.acompCortejo,
      noTotal: n.noTotal,
      pctNaz: t.noNaz ? (n.noNaz / t.noNaz) * 100 : 0,
      pctTotal: t.noTotal ? (n.noTotal / t.noTotal) * 100 : 0,
      fuente_id: n.fuente_id ?? fuenteDefaultNaz,
      metros: recorridos.get(h.id_hdad)?.metros ?? null,
    };
  });
  registros.sort((a, b) => a.diaOrden - b.diaOrden || b.noTotal - a.noTotal);

  const totalGeneral = registros.reduce(
    (acc, r) => { for (const m of METRICAS) acc[m] += r[m]; return acc; },
    { hermandades: registros.length, dias: diasPresentes.length, ...Object.fromEntries(METRICAS.map((m) => [m, 0])) }
  );

  return { anio, registros, totalesPorDia, diasPresentes, totalGeneral };
}

const cache = new Map();
/** Devuelve los datos calculados de un año: { registros, totalesPorDia, diasPresentes, totalGeneral }. */
export function getAnio(anio) {
  const a = Number(anio);
  if (!cache.has(a)) cache.set(a, construirAnio(a));
  return cache.get(a);
}

/** Conjunto plano y limpio para exportar como datos abiertos (CSV / JSON) de un año. */
export function getDatasetExport(anio) {
  return getAnio(anio).registros.map((r) => ({
    anio: r.anio,
    id_hermandad: r.id_hdad,
    hermandad: r.nombre,
    dia: r.diaNombre,
    dia_slug: r.diaSlug,
    nazarenos: r.nazarenos,
    penitentes: r.penitentes,
    total_nazarenos: r.noNaz,
    acolitos: r.acolitos,
    monaguillos: r.monaguillos,
    acompanamiento: r.acompCortejo,
    total_cortejo: r.noTotal,
    pct_nazarenos_dia: Math.round(r.pctNaz * 10) / 10,
    pct_cortejo_dia: Math.round(r.pctTotal * 10) / 10,
  }));
}

// ---------- Comparativa entre años ----------

/** Comparativa por hermandad: para cada hermandad, sus cifras por año (o null si no salió). */
export function getComparativaHermandades() {
  return hermandadesRaw
    .map((h) => {
      const d = diaPorSlug.get(h.dia);
      const porAnio = {};
      for (const a of anios) {
        const r = getAnio(a.anio).registros.find((x) => x.id_hdad === h.id_hdad);
        porAnio[a.anio] = r ? { noNaz: r.noNaz, noTotal: r.noTotal, pctNaz: r.pctNaz, pctTotal: r.pctTotal } : null;
      }
      return { id_hdad: h.id_hdad, nombre: h.nombre, slug: h.slug, diaSlug: h.dia, diaNombre: d.nombre, diaOrden: d.orden, porAnio };
    })
    .sort((a, b) => a.diaOrden - b.diaOrden || a.id_hdad - b.id_hdad);
}

/** Comparativa por día: para cada día, los totales por año (o null si no se contó ese año). */
export function getComparativaDias() {
  return dias.map((d) => {
    const porAnio = {};
    for (const a of anios) {
      const t = getAnio(a.anio).totalesPorDia.find((x) => x.slug === d.slug);
      porAnio[a.anio] = t ? { noNaz: t.noNaz, noTotal: t.noTotal, hermandades: t.hermandades } : null;
    }
    return { slug: d.slug, nombre: d.nombre, orden: d.orden, porAnio };
  });
}

// ---------- Horarios oficiales ----------

const ficherosHorarios = import.meta.glob('../data/horarios-*.json', { eager: true });
const horariosPorAnio = {};
for (const [ruta, mod] of Object.entries(ficherosHorarios)) {
  const m = ruta.match(/horarios-(\d{4})\.json$/);
  if (m) horariosPorAnio[Number(m[1])] = mod.default;
}

/** Años que tienen horarios oficiales cargados (del más reciente al más antiguo). */
export const aniosConHorarios = anios.filter((a) => horariosPorAnio[a.anio]);
/** ¿Hay horarios para este año? */
export const hayHorarios = (anio) => !!horariosPorAnio[Number(anio)];

const PUNTOS = ['salida', 'campana', 'sierpes', 'plaza', 'catedral', 'ultimoPasoFuera', 'entrada'];
const aMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

function construirHorarios(anio) {
  const lista = horariosPorAnio[anio];
  if (!lista) throw new Error(`[datos] No hay horarios (horarios-${anio}.json) para ${anio}.`);

  const anioConfig = aniosRaw.find((a) => a.anio === anio);
  const fuenteDefaultHorarios = anioConfig?.fuentes?.horarios ?? null;

  const nazPorId = new Map(getAnio(anio).registros.map((r) => [r.id_hdad, r]));

  const registros = lista.map((h) => {
    const hdad = hdadPorId.get(h.idHdad);
    if (!hdad) throw new Error(`[datos] horarios ${anio}: idHdad ${h.idHdad} no existe.`);
    const dia = diaPorSlug.get(hdad.dia);

    // Minutos absolutos monotónicos (suma 24 h cuando un punto cruza la medianoche).
    const min = {};
    let prev = -Infinity;
    for (const p of PUNTOS) {
      let v = aMin(h[p]);
      while (v < prev) v += 1440;
      min[p] = v;
      prev = v;
    }

    const duracionMin = min.entrada - min.salida;
    const carreraOficialMin = min.ultimoPasoFuera - min.campana; // la cofradía ocupa la Carrera Oficial
    const cruzCarreraMin = min.catedral - min.campana; // la cruz de guía recorre la Carrera Oficial
    const naz = nazPorId.get(h.idHdad) || null;

    return {
      anio,
      id_hdad: h.idHdad,
      nombre: hdad.nombre,
      slug: hdad.slug,
      diaSlug: hdad.dia,
      diaNombre: dia.nombre,
      diaOrden: dia.orden,
      horas: Object.fromEntries(PUNTOS.map((p) => [p, h[p]])),
      min,
      salidaMin: min.salida,
      entradaMin: min.entrada,
      duracionMin,
      carreraOficialMin,
      cruzCarreraMin,
      noNaz: naz ? naz.noNaz : null,
      noTotal: naz ? naz.noTotal : null,
      fuente_id: h.fuente_id ?? fuenteDefaultHorarios,
    };
  });
  registros.sort((a, b) => a.diaOrden - b.diaOrden || a.salidaMin - b.salidaMin);

  const diasPresentes = [...new Map(registros.map((r) => [r.diaSlug, { slug: r.diaSlug, nombre: r.diaNombre, orden: r.diaOrden }])).values()]
    .sort((a, b) => a.orden - b.orden);

  return { anio, registros, diasPresentes };
}

const cacheHorarios = new Map();
/** Horarios de un año, enriquecidos (duración, carrera oficial, cruce con conteo). */
export function getHorariosAnio(anio) {
  const a = Number(anio);
  if (!cacheHorarios.has(a)) cacheHorarios.set(a, construirHorarios(a));
  return cacheHorarios.get(a);
}

// ---------- Formato ----------

/** Formatea un número entero al estilo español, agrupando siempre los miles (3.958). */
export function fmt(n) {
  return Number(n).toLocaleString('es-ES', { useGrouping: 'always' });
}

/** Formatea un porcentaje con un decimal (12,3 %). */
export function fmtPct(n) {
  return `${Number(n).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
}

/** Formatea metros como kilómetros con un decimal: "6,5 km". */
export function fmtKm(n) {
  return (n / 1000).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km';
}

/** Formatea una duración en minutos como "11 h 45 min". */
export function fmtDur(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}

/** Variación porcentual entre dos valores (para la comparativa). Devuelve null si no procede. */
export function variacion(actual, anterior) {
  if (actual == null || anterior == null || anterior === 0) return null;
  return ((actual - anterior) / anterior) * 100;
}

// ---------- ANÁLISIS CRUZADO: NAZARENOS × HORARIOS ----------

/**
 * Cruce entre nazarenos y horarios de un año.
 * Devuelve una lista de hermandades con métricas derivadas de ambos datasets.
 * Las hermandades que Nazarenos indique que no salieron ese año aparecen con
 * `incidencia: 'sin_datos'` (posible lluvia o suspensión) y sus métricas a null.
 */
export function getCruceNazarenosHorarios(anio) {
  const horarios = getHorariosAnio(anio);
  const anioData = getAnio(anio);

  // Mapa de nazarenos por idHdad para búsqueda rápida
  const nazarenosPorHdad = new Map(anioData.registros.map(r => [r.id_hdad, r]));

  const registros = horarios.registros.map(h => {
    const nazarenos = nazarenosPorHdad.get(h.id_hdad);

    // Si no hay datos de nazarenos, marcar como posible suspensión/lluvia
    const incidencia = nazarenos ? null : 'sin_datos';

    // Métricas derivadas (solo si hay datos de nazarenos)
    const nazarenosPorMinutoEnCalle = nazarenos && h.duracionMin ?
      Math.round((nazarenos.noNaz / h.duracionMin) * 10) / 10 : null;
    const totalPorMinutoEnCalle = nazarenos && h.duracionMin ?
      Math.round((nazarenos.noTotal / h.duracionMin) * 10) / 10 : null;

    return {
      ...h,
      // Datos de nazarenos (null si no salió ese año)
      nazarenos: nazarenos ? nazarenos.nazarenos : null,
      penitentes: nazarenos ? nazarenos.penitentes : null,
      noNaz: nazarenos ? nazarenos.noNaz : null,
      acolitos: nazarenos ? nazarenos.acolitos : null,
      monaguillos: nazarenos ? nazarenos.monaguillos : null,
      acompCortejo: nazarenos ? nazarenos.acompCortejo : null,
      noTotal: nazarenos ? nazarenos.noTotal : null,

      // % respecto al día (solo si hay datos)
      pctNaz: nazarenos ? nazarenos.pctNaz : null,
      pctTotal: nazarenos ? nazarenos.pctTotal : null,

      // Métricas derivadas del cruce
      incidencia, // null = normal, 'sin_datos' = posible lluvia/suspensión
      nazarenosPorMinutoEnCalle,
      totalPorMinutoEnCalle,
    };
  });

  // Ordenar: primero por día litúrgico, luego por hermandades con datos (más grande primero),
  // finalmente las sin datos
  registros.sort((a, b) => {
    if (a.diaOrden !== b.diaOrden) return a.diaOrden - b.diaOrden;
    // Ambos tienen datos
    if (a.incidencia === null && b.incidencia === null)
      return (b.noTotal || 0) - (a.noTotal || 0);
    // a tiene datos, b no
    if (a.incidencia === null && b.incidencia !== null) return -1;
    // b tiene datos, a no
    if (a.incidencia !== null && b.incidencia === null) return 1;
    // Ambos sin datos: orden alfabético
    return a.nombre.localeCompare(b.nombre, 'es');
  });

  return {
    anio: horarios.anio,
    registros,
    diasPresentes: horarios.diasPresentes,
  };
}

/**
 * Calcula cuántos nazarenos hay simultáneamente en la calle por cada minuto del día.
 * Útil para gráficas de área que muestren la concentración a lo largo de la jornada.
 * Excluye hermandades marcadas como 'sin_datos'.
 */
/**
 * Nazarenos simultáneos en la calle por minuto, segregados por día litúrgico.
 * Muestreado cada 5 minutos (288 puntos/día) para las gráficas de área.
 * Excluye hermandades sin datos (posible lluvia/suspensión).
 */
export function getHorariosEnCalle(anio) {
  const crucero = getCruceNazarenosHorarios(anio);

  const diasSlug = [...new Set(crucero.registros.map((r) => r.diaSlug))];
  const porDia = {};

  for (const diaSlug of diasSlug) {
    const regs = crucero.registros.filter(
      (h) => h.diaSlug === diaSlug && h.incidencia === null && h.noNaz,
    );
    if (!regs.length) continue;

    // Usar minutos monotónicos para respetar el orden cronológico real
    // (los tiempos de madrugada superan 1440 y aparecen al FINAL, no al principio)
    const paso = 5;
    const iniMon = Math.floor(Math.min(...regs.map((r) => r.salidaMin)) / paso) * paso;
    const finMon = Math.ceil(Math.max(...regs.map((r) => r.entradaMin)) / paso) * paso;

    const serieTiempo = [];
    let maxNazarenos = 0;

    for (let m = iniMon; m <= finMon; m += paso) {
      let nazarenos = 0;
      for (const h of regs) {
        if (m >= h.salidaMin && m <= h.entradaMin) nazarenos += h.noNaz;
      }
      const minMod = ((m % 1440) + 1440) % 1440;
      serieTiempo.push({
        hhmm: `${String(Math.floor(minMod / 60)).padStart(2, '0')}:${String(minMod % 60).padStart(2, '0')}`,
        nazarenos,
      });
      if (nazarenos > maxNazarenos) maxNazarenos = nazarenos;
    }

    porDia[diaSlug] = { serieTiempo, maxNazarenos };
  }

  return { anio: crucero.anio, porDia };
}

// ---------- Paso real por La Campana ----------

const ficherosPasoReal = import.meta.glob('../data/paso-real-*.json', { eager: true });
const pasoRealPorAnio = {};
for (const [ruta, mod] of Object.entries(ficherosPasoReal)) {
  const m = ruta.match(/paso-real-(\d{4})\.json$/);
  if (m) pasoRealPorAnio[Number(m[1])] = mod.default;
}

/** ¿Hay datos de paso real para este año? */
export const hayPasoReal = (anio) => !!pasoRealPorAnio[Number(anio)];

/** Años con datos de paso real (del más reciente al más antiguo). */
export const aniosConPasoReal = anios.filter((a) => pasoRealPorAnio[a.anio]);

function construirPasoReal(anio) {
  const lista = pasoRealPorAnio[anio];
  if (!lista) throw new Error(`[datos] No hay paso real (paso-real-${anio}.json) para ${anio}.`);

  const anioConfig = aniosRaw.find((a) => a.anio === anio);
  const fuenteDefaultPasoReal = anioConfig?.fuentes?.paso_real ?? null;

  const nazPorId = new Map(getAnio(anio).registros.map((r) => [r.id_hdad, r]));

  // Paso 1: enriquecer con metadatos de hermandad/día y calcular tiempoPasoOficial
  const registros = lista.map((p) => {
    const hdad = hdadPorId.get(p.idHdad);
    if (!hdad) throw new Error(`[datos] paso-real ${anio}: idHdad ${p.idHdad} no existe.`);
    const dia = diaPorSlug.get(hdad.dia);
    const naz = nazPorId.get(p.idHdad) || null;

    // Duración oficial = diferencia real entre las dos horas del CSV
    // (+1440 si el paso por La Campana cruza la medianoche)
    let tiempoPasoOficial = aMin(p.ultimoPasoCampana) - aMin(p.cruzGuiaCampana);
    if (tiempoPasoOficial < 0) tiempoPasoOficial += 1440;

    return {
      anio,
      idHdad: p.idHdad,
      nombre: hdad.nombre,
      slug: hdad.slug,
      diaSlug: hdad.dia,
      diaNombre: dia.nombre,
      diaOrden: dia.orden,
      cruzGuiaCampana: p.cruzGuiaCampana,
      ultimoPasoCampana: p.ultimoPasoCampana,
      tiempoPasoOficial,
      acumuladoCampana: p.acumuladoCampana,
      acumuladoCatedral: p.acumuladoCatedral,
      noNaz: naz?.noNaz ?? null,
      noTotal: naz?.noTotal ?? null,
      fuente_id: p.fuente_id ?? fuenteDefaultPasoReal,
    };
  });

  // Paso 2: ordenar cronológicamente dentro de cada día
  registros.sort((a, b) => a.diaOrden - b.diaOrden || aMin(a.cruzGuiaCampana) - aMin(b.cruzGuiaCampana));

  // Paso 3: calcular retrasos individuales (diferencia con el acumulado de la hermandad anterior del mismo día)
  // retrasoRealCampana[i] = acumuladoCampana[i] - acumuladoCampana[i-1]  (0 si es la primera del día)
  // tiempoPasoRealCampana[i] = tiempoPasoOficial[i] + retrasoRealCampana[i]
  // Ídem para Catedral
  // tiempoRecortado = retrasoRealCampana - retrasoRealCatedral
  //   (positivo → fue más rápida entre Campana y Catedral de lo que marcaba el acumulado)
  let prevDia = null, prevAcumC = 0, prevAcumK = 0;
  for (const r of registros) {
    if (r.diaSlug !== prevDia) {
      prevDia = r.diaSlug;
      prevAcumC = 0;
      prevAcumK = 0;
    }
    r.retrasoRealCampana  = r.acumuladoCampana  - prevAcumC;
    r.retrasoRealCatedral = r.acumuladoCatedral - prevAcumK;
    r.tiempoPasoRealCampana  = r.tiempoPasoOficial + r.retrasoRealCampana;
    r.tiempoPasoRealCatedral = r.tiempoPasoOficial + r.retrasoRealCatedral;
    r.tiempoRecortado = r.retrasoRealCampana - r.retrasoRealCatedral;
    // Ritmo de paso: nazarenos (con penitentes) por minuto en La Campana.
    r.nazMinOficial = r.noNaz != null ? r.noNaz / r.tiempoPasoOficial : null;
    r.nazMinReal = r.noNaz != null ? r.noNaz / r.tiempoPasoRealCampana : null;
    // Longitud estimada: lo que avanza la cruz de guía, a su velocidad media en Carrera Oficial,
    // durante el tiempo oficial de paso.
    const vel = getVelocidadHermandad(anio, r.idHdad);
    r.longitudCortejoM = vel
      ? (vel.distancias_m.carrera_oficial / vel.duracion_min.carrera_oficial) * r.tiempoPasoOficial
      : null;
    prevAcumC = r.acumuladoCampana;
    prevAcumK = r.acumuladoCatedral;
  }

  const diasPresentes = [...new Map(registros.map((r) => [r.diaSlug, { slug: r.diaSlug, nombre: r.diaNombre, orden: r.diaOrden }])).values()]
    .sort((a, b) => a.orden - b.orden);

  return { anio, registros, diasPresentes };
}

const cachePasoReal = new Map();
/** Datos reales de paso por La Campana/Catedral de un año, enriquecidos con horario y nazarenos. */
export function getPasoReal(anio) {
  const a = Number(anio);
  if (!cachePasoReal.has(a)) cachePasoReal.set(a, construirPasoReal(a));
  return cachePasoReal.get(a);
}

/**
 * Ritmo de paso por día: minutos oficiales y reales en La Campana y nazarenos por minuto.
 * La media del día es ponderada (suma de nazarenos / suma de minutos).
 */
export function getRitmoDias(anio) {
  const { registros, diasPresentes } = getPasoReal(anio);
  return diasPresentes.map((d) => {
    const regs = registros.filter((r) => r.diaSlug === d.slug);
    const suma = (lista, k) => lista.reduce((s, r) => s + r[k], 0);
    const conConteo = regs.filter((r) => r.noNaz != null);
    const naz = suma(conConteo, 'noNaz');
    return {
      ...d,
      minOficial: suma(regs, 'tiempoPasoOficial'),
      minReal: suma(regs, 'tiempoPasoRealCampana'),
      noNaz: naz,
      nazMinOficial: conConteo.length ? naz / suma(conConteo, 'tiempoPasoOficial') : null,
      nazMinReal: conConteo.length ? naz / suma(conConteo, 'tiempoPasoRealCampana') : null,
    };
  });
}

// Mínimos cuadrados por ecuaciones normales (Gauss-Jordan). `X` incluye la columna de unos.
function minimosCuadrados(X, y) {
  const k = X[0].length;
  const M = Array.from({ length: k }, (_, i) => [
    ...Array.from({ length: k }, (_, j) => X.reduce((s, f) => s + f[i] * f[j], 0)),
    X.reduce((s, f, n) => s + f[i] * y[n], 0),
  ]);
  for (let i = 0; i < k; i++) {
    let piv = i;
    for (let j = i + 1; j < k; j++) if (Math.abs(M[j][i]) > Math.abs(M[piv][i])) piv = j;
    [M[i], M[piv]] = [M[piv], M[i]];
    if (Math.abs(M[i][i]) < 1e-9) throw new Error('[datos] reparto de tiempo: datos insuficientes para el ajuste.');
    for (let j = 0; j < k; j++) {
      if (j === i) continue;
      const f = M[j][i] / M[i][i];
      for (let c = i; c <= k; c++) M[j][c] -= f * M[i][c];
    }
  }
  return M.map((f, i) => f[k] / f[i]);
}

/**
 * Tiempo oficial de paso por La Campana frente al esperado por tamaño. El esperado sale de un
 * ajuste lineal sobre las hermandades de toda la semana: minutos ~ base + nazarenos + nº de pasos.
 * `diferencia` > 0: el horario le da más minutos que a una cofradía media de su tamaño.
 */
export function getRepartoTiempo(anio) {
  const { registros, diasPresentes } = getPasoReal(anio);
  const regs = registros.filter((r) => r.noNaz != null);
  for (const r of regs) {
    if (![1, 2, 3].includes(hdadPorId.get(r.idHdad).pasos)) throw new Error(`[datos] "${r.nombre}" no tiene un número de pasos válido en hermandades.json.`);
  }
  const X = regs.map((r) => [1, r.noNaz, hdadPorId.get(r.idHdad).pasos]);
  const y = regs.map((r) => r.tiempoPasoOficial);
  const [base, porNazareno, porPaso] = minimosCuadrados(X, y);
  const media = y.reduce((s, v) => s + v, 0) / y.length;

  const resultado = regs.map((r, i) => {
    const esperado = base + porNazareno * X[i][1] + porPaso * X[i][2];
    return {
      nombre: r.nombre, slug: r.slug, diaSlug: r.diaSlug, diaOrden: r.diaOrden,
      noNaz: r.noNaz, pasos: X[i][2], oficial: y[i], esperado, diferencia: y[i] - esperado,
    };
  });
  const r2 = 1 - resultado.reduce((s, r) => s + r.diferencia ** 2, 0) / y.reduce((s, v) => s + (v - media) ** 2, 0);
  return {
    base, porMilNazarenos: porNazareno * 1000, porPaso, r2,
    registros: resultado,
    dias: diasPresentes.map((d) => ({
      ...d, diferencia: resultado.filter((r) => r.diaSlug === d.slug).reduce((s, r) => s + r.diferencia, 0),
    })),
  };
}

/** Metros de Carrera Oficial (mediana de los trazados de ese año), o null si no hay velocidades. */
export function getMetrosCarreraOficial(anio) {
  const m = getVelocidadesAnio(anio).map((v) => v.distancias_m.carrera_oficial).sort((a, b) => a - b);
  return m.length ? m[Math.floor(m.length / 2)] : null;
}

/**
 * Crecimiento comparable: el año más reciente frente a cada año anterior, sumando solo las
 * hermandades contadas en ambos. `pctAnual` es la media anual (compuesta) del periodo.
 */
export function getCrecimientoComparable() {
  const actual = anios[0].anio;
  const comparativa = getComparativaHermandades();
  return anios.slice(1).map(({ anio: base }) => {
    const resumir = (lista) => {
      const previo = lista.reduce((s, h) => s + h.porAnio[base].noNaz, 0);
      const nuevo = lista.reduce((s, h) => s + h.porAnio[actual].noNaz, 0);
      return {
        hermandades: lista.length, previo, nuevo, pct: variacion(nuevo, previo),
        pctAnual: previo ? ((nuevo / previo) ** (1 / (actual - base)) - 1) * 100 : null,
      };
    };
    const comunes = comparativa.filter((h) => h.porAnio[actual] && h.porAnio[base]);
    return {
      actual, base, total: resumir(comunes),
      dias: dias
        .map((d) => ({ ...d, lista: comunes.filter((h) => h.diaSlug === d.slug) }))
        .filter((d) => d.lista.length)
        .map(({ lista, ...d }) => ({ slug: d.slug, nombre: d.nombre, orden: d.orden, ...resumir(lista) })),
    };
  });
}

// ---------- Exportación de datos para el análisis cruzado ----------

// ---------- Distancias de recorrido ----------

const ficherosRecorridos = import.meta.glob('../data/recorridos-*.json', { eager: true });
const recorridosPorAnio = {};
for (const [ruta, mod] of Object.entries(ficherosRecorridos)) {
  const m = ruta.match(/recorridos-(\d{4})\.json$/);
  if (m) recorridosPorAnio[Number(m[1])] = mod.default;
}

/** ¿Hay datos de recorrido (metros) para este año? */
export const hayRecorridos = (anio) => !!recorridosPorAnio[Number(anio)];

/** Años con datos de recorrido (del más reciente al más antiguo). */
export const aniosConRecorridos = anios.filter((a) => recorridosPorAnio[a.anio]);

/** Mapa id_hdad → {metros, fuente, notas} para un año, o Map vacío si no hay datos. */
export function getRecorridosAnio(anio) {
  const lista = recorridosPorAnio[Number(anio)] ?? [];
  return new Map(lista.map((r) => [r.id_hdad, { metros: r.metros, fuente: r.fuente, notas: r.notas }]));
}

/** Metros de recorrido de una hermandad en un año, o null si no hay dato. */
export function getMetrosHermandad(anio, idHdad) {
  return getRecorridosAnio(anio).get(idHdad)?.metros ?? null;
}

// ---------- Velocidades (m/h) ----------
// Velocidad media de cada cofradía (completa, ida, Carrera Oficial, vuelta), medida sobre el
// trazado GeoJSON y los horarios. Tiempos cabeza-contra-cabeza (ver scripts/generar-velocidades-AAAA.mjs).

const ficherosVelocidades = import.meta.glob('../data/velocidades-*.json', { eager: true });
const velocidadesPorAnio = {};
for (const [ruta, mod] of Object.entries(ficherosVelocidades)) {
  const m = ruta.match(/velocidades-(\d{4})\.json$/);
  if (m) velocidadesPorAnio[Number(m[1])] = mod.default;
}

/** ¿Hay datos de velocidad para este año? */
export const hayVelocidades = (anio) => !!velocidadesPorAnio[Number(anio)];

/** Lista de registros de velocidad de un año (array), o [] si no hay datos. */
export function getVelocidadesAnio(anio) {
  return velocidadesPorAnio[Number(anio)]?.registros ?? [];
}

/** Velocidades de una hermandad en un año (objeto registro), o null si no hay dato. */
export function getVelocidadHermandad(anio, idHdad) {
  return getVelocidadesAnio(anio).find((r) => r.id_hdad === idHdad) ?? null;
}

// ---------- Comparecencia y merma (de lo anunciado a lo real) ----------
// Dataset complementario, por hermandad, extraído de boletines/anuarios de las propias
// hermandades. Mide cuántos cofrades salen realmente frente a los anunciados (papeletas /
// nómina) y, donde el boletín lo detalla, la merma a lo largo del recorrido.
// Auto-descubre `comparecencia-AAAA.json`. Cada registro lleva su propio `fuente_id`
// (cada hermandad publica su propia fuente).

const ficherosComparecencia = import.meta.glob('../data/comparecencia-*.json', { eager: true });
const comparecenciaPorAnio = {};
for (const [ruta, mod] of Object.entries(ficherosComparecencia)) {
  const m = ruta.match(/comparecencia-(\d{4})\.json$/);
  if (m) comparecenciaPorAnio[Number(m[1])] = mod.default;
}

/** ¿Hay datos de comparecencia para este año? */
export const hayComparecencia = (anio) => !!comparecenciaPorAnio[Number(anio)];

/** Años con datos de comparecencia (del más reciente al más antiguo). */
export const aniosConComparecencia = anios.filter((a) => comparecenciaPorAnio[a.anio]);

/** % seguro: a/b en porcentaje, o null si no procede. */
function pct(a, b) {
  return a != null && b ? (a / b) * 100 : null;
}

function construirComparecencia(anio) {
  const lista = comparecenciaPorAnio[anio];
  if (!lista) throw new Error(`[datos] No hay comparecencia (comparecencia-${anio}.json) para ${anio}.`);

  const nazPorId = new Map(getAnio(anio).registros.map((r) => [r.id_hdad, r]));

  const registros = lista.map((c) => {
    const hdad = hdadPorId.get(c.idHdad);
    if (!hdad) throw new Error(`[datos] comparecencia ${anio}: idHdad ${c.idHdad} no existe.`);
    const dia = diaPorSlug.get(hdad.dia);
    const consejo = nazPorId.get(c.idHdad) || null; // conteo oficial del Consejo (puede faltar)

    const naz = c.nazarenos ?? {};
    const cor = c.cortejo ?? null;

    // Denominador "lo anunciado": nómina (sin simbólicas) si existe; si no, papeletas.
    // La base SIEMPRE es `nomina ?? papeletas`; no hay campo que la seleccione manualmente
    // (se eliminó el antiguo `baseNomina`, que el código no llegaba a leer).
    const baseNaz = naz.nomina ?? c.papeletas ?? null;
    const baseNazTipo = naz.nomina != null ? 'nomina' : (c.papeletas != null ? 'papeletas' : null);

    // Métricas de nazarenos
    const ausenciasNaz = baseNaz != null && naz.salida != null ? baseNaz - naz.salida : null;
    const comparecenciaNaz = pct(naz.salida, baseNaz);
    // Merma durante el recorrido (de la salida a la entrada al templo)
    const mermaRecorridoNaz = naz.entrada != null && naz.salida
      ? ((naz.entrada - naz.salida) / naz.salida) * 100 : null;

    // Métricas de cortejo completo (solo donde el boletín lo da)
    const baseCortejo = cor?.nomina ?? null;
    const ausenciasCortejo = baseCortejo != null && cor?.salida != null ? baseCortejo - cor.salida : null;
    const comparecenciaCortejo = pct(cor?.salida, baseCortejo);

    // Quienes completaron la estación (relevante con lluvia: Santa Genoveva)
    const completaron = c.noRetomaron != null && naz.salida != null ? naz.salida - c.noRetomaron : null;
    const pctCompletaron = pct(completaron, naz.salida);

    return {
      anio,
      id_hdad: hdad.id_hdad,
      nombre: hdad.nombre,
      slug: hdad.slug,
      diaSlug: hdad.dia,
      diaNombre: dia.nombre,
      diaOrden: dia.orden,
      paginas: c.paginas ?? null,
      papeletas: c.papeletas ?? null,
      simbolicas: c.simbolicas ?? null,

      nazarenos: {
        nomina: naz.nomina ?? null,
        salida: naz.salida ?? null,
        carreraOficial: naz.carreraOficial ?? null,
        entrada: naz.entrada ?? null,
      },
      cortejo: cor ? { nomina: cor.nomina ?? null, salida: cor.salida ?? null, entrada: cor.entrada ?? null } : null,

      // Denominador usado para el % y su naturaleza
      baseNaz,
      baseNazTipo, // 'nomina' | 'papeletas'

      // Métricas derivadas
      comparecenciaNaz,
      ausenciasNaz,
      mermaRecorridoNaz,
      baseCortejo,
      comparecenciaCortejo,
      ausenciasCortejo,
      noRetomaron: c.noRetomaron ?? null,
      completaron,
      pctCompletaron,

      // Curva de recorrido y desglose Cristo/Virgen (solo donde existan)
      recorrido: c.recorrido ?? null,
      cristoVirgen: c.cristoVirgen ?? null,

      // Contraste con el conteo oficial del Consejo en Carrera Oficial
      consejoNoNaz: consejo ? consejo.noNaz : null,
      consejoNoTotal: consejo ? consejo.noTotal : null,
      sinConteoConsejo: !consejo,

      nota: c.nota ?? null,
      fuente_id: c.fuente_id ?? null,
    };
  });

  registros.sort((a, b) => a.diaOrden - b.diaOrden || (b.baseNaz ?? 0) - (a.baseNaz ?? 0));

  const diasPresentes = [...new Map(registros.map((r) => [r.diaSlug, { slug: r.diaSlug, nombre: r.diaNombre, orden: r.diaOrden }])).values()]
    .sort((a, b) => a.orden - b.orden);

  return { anio, registros, diasPresentes };
}

const cacheComparecencia = new Map();
/** Comparecencia y merma de un año: registros enriquecidos por hermandad. */
export function getComparecencia(anio) {
  const a = Number(anio);
  if (!cacheComparecencia.has(a)) cacheComparecencia.set(a, construirComparecencia(a));
  return cacheComparecencia.get(a);
}

/** Comparecencia de una hermandad concreta en un año, o null si no hay dato. */
export function getComparecenciaHermandad(anio, idHdad) {
  if (!hayComparecencia(anio)) return null;
  return getComparecencia(anio).registros.find((r) => r.id_hdad === idHdad) ?? null;
}

/** Dataset plano para exportar la comparecencia (CSV/JSON). */
export function getComparecenciaExport(anio) {
  return getComparecencia(anio).registros.map((r) => ({
    anio: r.anio,
    id_hermandad: r.id_hdad,
    hermandad: r.nombre,
    dia: r.diaNombre,
    dia_slug: r.diaSlug,
    papeletas: r.papeletas,
    simbolicas: r.simbolicas,
    base_anunciado: r.baseNaz,
    base_tipo: r.baseNazTipo,
    nazarenos_salida: r.nazarenos.salida,
    nazarenos_entrada: r.nazarenos.entrada,
    comparecencia_naz_pct: r.comparecenciaNaz != null ? Math.round(r.comparecenciaNaz * 10) / 10 : null,
    ausencias_naz: r.ausenciasNaz,
    merma_recorrido_naz_pct: r.mermaRecorridoNaz != null ? Math.round(r.mermaRecorridoNaz * 10) / 10 : null,
    cortejo_nomina: r.baseCortejo,
    cortejo_salida: r.cortejo ? r.cortejo.salida : null,
    comparecencia_cortejo_pct: r.comparecenciaCortejo != null ? Math.round(r.comparecenciaCortejo * 10) / 10 : null,
    no_retomaron: r.noRetomaron,
    conteo_consejo_nazarenos: r.consejoNoNaz,
    fuente_id: r.fuente_id,
  }));
}

/** Dataset plano para exportar el análisis cruzado (CSV/JSON). */
export function getCruceExport(anio) {
  const cruzado = getCruceNazarenosHorarios(anio);
  return cruzado.registros.map(r => ({
    anio: r.anio,
    id_hermandad: r.id_hdad,
    hermandad: r.nombre,
    dia: r.diaNombre,
    dia_slug: r.diaSlug,
    salida: r.horas.salida,
    entrada: r.horas.entrada,
    duracion_min: r.duracionMin,
    nazarenos: r.nazarenos,
    penitentes: r.penitentes,
    total_nazarenos: r.noNaz,
    acolitos: r.acolitos,
    monaguillos: r.monaguillos,
    acompañamiento: r.acompCortejo,
    total_cortejo: r.noTotal,
    nazarenos_por_minuto_en_calle: r.nazarenosPorMinutoEnCalle,
    total_por_minuto_en_calle: r.totalPorMinutoEnCalle,
    pct_nazarenos_dia: r.pctNaz ? Math.round(r.pctNaz * 10) / 10 : null,
    pct_cortejo_dia: r.pctTotal ? Math.round(r.pctTotal * 10) / 10 : null,
    incidencia: r.incidencia, // null o 'sin_datos'
  }));
}

// ---------- Trazados GeoJSON de recorridos ----------
// Fuente única: `public/geojson/AAAA/NN-slug.geojson` (NN = id_hdad). Los sirven los endpoints
// `/[anio]/datos/recorrido/[slug].geojson`, `/[anio]/datos/recorridos.{geojson,zip}` y
// `/[anio]/datos/dia/[dia].zip`, y el mapa de la ficha de hermandad.

const ficherosGeojson = import.meta.glob('../../public/geojson/*/*.geojson', {
  query: '?raw', import: 'default', eager: true,
});

/** anio → Map(id_hdad → { archivo, texto, geo, linea }) */
const geojsonPorAnio = {};
for (const [ruta, texto] of Object.entries(ficherosGeojson)) {
  const m = ruta.match(/geojson\/(\d{4})\/((\d+)-([a-z0-9-]+)\.geojson)$/);
  if (!m) continue;
  const [, anioTxt, archivo, idTxt, slugArchivo] = m;
  const anio = Number(anioTxt);
  const idHdad = Number(idTxt);
  const hdad = hdadPorId.get(idHdad);
  if (!hdad) throw new Error(`[datos] geojson ${anio}/${archivo}: id_hdad ${idHdad} no existe en el catálogo.`);
  if (hdad.slug !== slugArchivo) {
    throw new Error(`[datos] geojson ${anio}/${archivo}: el slug no coincide con el catálogo ("${hdad.slug}").`);
  }
  let geo;
  try { geo = JSON.parse(texto); } catch (e) {
    throw new Error(`[datos] geojson ${anio}/${archivo}: JSON inválido (${e.message}).`);
  }
  const lineas = (geo.features ?? []).filter((f) => f.geometry?.type === 'LineString');
  if (lineas.length !== 1) {
    throw new Error(`[datos] geojson ${anio}/${archivo}: debe tener exactamente 1 LineString (tiene ${lineas.length}).`);
  }
  const diaFichero = lineas[0].properties?.dia;
  if (diaFichero !== hdad.dia) {
    throw new Error(`[datos] geojson ${anio}/${archivo}: dia "${diaFichero}" ≠ "${hdad.dia}" del catálogo.`);
  }
  (geojsonPorAnio[anio] ??= new Map()).set(idHdad, { archivo, texto, geo, linea: lineas[0], hdad });
}

/** ¿Hay trazados GeoJSON para este año (o para una hermandad concreta de ese año)? */
export function hayGeojson(anio, idHdad = null) {
  const mapa = geojsonPorAnio[Number(anio)];
  if (!mapa) return false;
  return idHdad == null ? true : mapa.has(idHdad);
}

/** Años con trazados GeoJSON. */
export const aniosConGeojson = () => anios.filter((a) => geojsonPorAnio[a.anio]);

/** Entradas GeoJSON de un año (ordenadas por id_hdad). Filtra por día si se indica. */
export function getGeojsonAnio(anio, diaSlug = null) {
  const mapa = geojsonPorAnio[Number(anio)];
  if (!mapa) return [];
  return [...mapa.values()]
    .filter((g) => !diaSlug || g.hdad.dia === diaSlug)
    .sort((a, b) => a.hdad.id_hdad - b.hdad.id_hdad);
}

/** Entrada GeoJSON de una hermandad en un año, o null. */
export function getGeojsonHermandad(anio, idHdad) {
  return geojsonPorAnio[Number(anio)]?.get(idHdad) ?? null;
}

/**
 * ¿Existe la ficha `/[anio]/hermandad/[slug]/`? Solo se generan las de hermandades con conteo ese
 * año; las tablas de horarios incluyen también las que no lo tienen (lluvia/suspensión).
 */
export function tieneFicha(anio, slug) {
  return getAnio(Number(anio))?.registros.some((r) => r.slug === slug) ?? false;
}

/** Hermandad del catálogo por slug (incluye las que no tienen conteo ese año). */
export function getHermandadPorSlug(slug) {
  return hermandadesRaw.find((h) => h.slug === slug) ?? null;
}

/**
 * Serializa un GeoJSON minificado y con coordenadas a 6 decimales (~0,1 m, lo que recomienda
 * RFC 7946). Reduce el peso de las descargas sin perder precisión útil.
 */
export function geojsonCompacto(geo) {
  const redondear = (c) => (Array.isArray(c) ? c.map(redondear) : typeof c === 'number' ? Math.round(c * 1e6) / 1e6 : c);
  return JSON.stringify(geo, (k, v) => (k === 'coordinates' ? redondear(v) : v));
}
