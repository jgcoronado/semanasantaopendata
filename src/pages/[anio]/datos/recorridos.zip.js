import { aniosConGeojson } from '../../../lib/datos.js';
import { zipRecorridosAnio } from '../../../lib/zip-recorridos.js';

export function getStaticPaths() {
  return aniosConGeojson().map((a) => ({ params: { anio: a.slug } }));
}

export function GET({ params }) {
  return new Response(zipRecorridosAnio(Number(params.anio)), {
    headers: { 'Content-Type': 'application/zip' },
  });
}
