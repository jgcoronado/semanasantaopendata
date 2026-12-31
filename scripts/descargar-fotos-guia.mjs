// Descarga a public/guia/fotos/ las miniaturas de las fotos de src/data/guia.json que falten.
// Va despacio a propósito: Wikimedia corta las ráfagas.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const guia = JSON.parse(readFileSync('src/data/guia.json', 'utf8'));
// Las pendientes de revisión aún no salen en la guía, pero se descargan para poder mirarlas.
const pendientes = 'scripts/fotos-guia-pendientes.json';
const fotos = [
  ...[...Object.values(guia.hermandades), ...guia.visperas].flatMap((h) => h.fotos),
  ...(existsSync(pendientes) ? JSON.parse(readFileSync(pendientes, 'utf8')) : []),
];
const md5 = (s) => createHash('md5').update(s).digest('hex');
const espera = (s) => new Promise((r) => setTimeout(r, s * 1000));
const BASE = 'wikimedia.org/wikipedia/commons';

mkdirSync('public/guia/fotos', { recursive: true });
const fallos = [];
for (const { archivo } of fotos) {
  const destino = `public/guia/fotos/${md5(archivo).slice(0, 12)}.jpg`;
  if (existsSync(destino) || archivo.startsWith('x-')) continue; // las de X no están en Commons
  const nombre = archivo.replaceAll(' ', '_');
  const h = md5(nombre);
  const ruta = `${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(nombre)}`;
  const urls = [330, 250].map((w) => `https://thumb.${BASE}/thumb/${ruta}/${w}px-${encodeURIComponent(nombre)}`);
  urls.push(`https://upload.${BASE}/${ruta}`); // imágenes más pequeñas que la miniatura
  let ok = false;
  for (const url of urls) {
    const r = await fetch(url, { headers: { 'User-Agent': 'SemanaSantaGuia/1.0 (https://semanasantaopendata.org)' } });
    await espera(5);
    if (r.ok && r.headers.get('content-type')?.startsWith('image/')) {
      writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
      ok = true;
      break;
    }
  }
  if (!ok) {
    fallos.push(archivo);
    await espera(20);
  }
}
console.log(`${fotos.length} fotos, ${fallos.length} sin descargar`);
for (const f of fallos) console.log('  ' + f);
