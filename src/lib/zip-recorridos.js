import { zipSync, strToU8 } from 'fflate';
import { getGeojsonAnio } from './datos.js';

/**
 * Genera un ZIP con los GeoJSON de recorridos de un año.
 * Si se pasa `diaSlug`, incluye solo las hermandades de ese día (según el catálogo).
 * Los archivos conservan el nombre y el contenido original (ej. "01-la-borriquita.geojson").
 * Devuelve un Uint8Array, o null si no hay ningún trazado.
 */
export function zipRecorridosAnio(anio, diaSlug = null) {
  const entradas = {};
  for (const g of getGeojsonAnio(anio, diaSlug)) {
    entradas[g.archivo] = [strToU8(g.texto), { level: 6 }];
  }
  if (Object.keys(entradas).length === 0) return null;
  return zipSync(entradas);
}
