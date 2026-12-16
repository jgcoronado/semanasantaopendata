import { aniosConGeojson, getAnio } from '../../../../lib/datos.js';
import { zipRecorridosAnio } from '../../../../lib/zip-recorridos.js';

// Un ZIP por día con trazados (los días sin ninguno no generan fichero).
export function getStaticPaths() {
  return aniosConGeojson().flatMap((a) =>
    getAnio(a.anio).diasPresentes
      .filter((d) => zipRecorridosAnio(a.anio, d.slug))
      .map((d) => ({ params: { anio: a.slug, dia: d.slug } })),
  );
}

export function GET({ params }) {
  return new Response(zipRecorridosAnio(Number(params.anio), params.dia), {
    headers: { 'Content-Type': 'application/zip' },
  });
}
