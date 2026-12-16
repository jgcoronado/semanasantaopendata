import { aniosConGeojson, getGeojsonAnio, geojsonCompacto } from '../../../lib/datos.js';

// Todos los trazados (solo la LineString de cada hermandad) de un año en un único GeoJSON.
export function getStaticPaths() {
  return aniosConGeojson().map((a) => ({ params: { anio: a.slug } }));
}

export function GET({ params }) {
  const features = getGeojsonAnio(params.anio).map((g) => g.linea);
  return new Response(geojsonCompacto({ type: 'FeatureCollection', features }), {
    headers: { 'Content-Type': 'application/geo+json; charset=utf-8' },
  });
}
