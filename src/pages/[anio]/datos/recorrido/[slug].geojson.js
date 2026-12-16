import { aniosConGeojson, getGeojsonAnio, getHermandadPorSlug, getGeojsonHermandad, geojsonCompacto } from '../../../../lib/datos.js';

// Un GeoJSON por hermandad y año. Incluye hermandades sin conteo de nazarenos (ej. lluvia).
// También lo usa el mapa de la ficha de hermandad.
export function getStaticPaths() {
  return aniosConGeojson().flatMap((a) =>
    getGeojsonAnio(a.anio).map((g) => ({ params: { anio: a.slug, slug: g.hdad.slug } })),
  );
}

export function GET({ params }) {
  const h = getHermandadPorSlug(params.slug);
  const g = getGeojsonHermandad(params.anio, h.id_hdad);
  return new Response(geojsonCompacto(g.geo), {
    headers: { 'Content-Type': 'application/geo+json; charset=utf-8' },
  });
}
