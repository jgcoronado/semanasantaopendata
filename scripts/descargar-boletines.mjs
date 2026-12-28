// Descarga en docs/boletines/pdf/ los boletines de docs/boletines/catalogo.json.
// Uso: node scripts/descargar-boletines.mjs [--informes] [slug-hermandad ...]
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'boletines');
const args = process.argv.slice(2);
const soloInformes = args.includes('--informes');
const slugs = args.filter((a) => !a.startsWith('--'));

const catalogo = JSON.parse(await readFile(join(base, 'catalogo.json'), 'utf8'));
const desconocidas = slugs.filter((s) => !catalogo.some((c) => c.hermandad === s));
if (desconocidas.length) {
  console.error(`Sin boletines en el catálogo: ${desconocidas.join(', ')}`);
  process.exit(1);
}
const lista = catalogo.filter(
  (c) => (!slugs.length || slugs.includes(c.hermandad)) && (!soloInformes || c.informes.length),
);

const huella = (b) => createHash('sha256').update(b).digest('hex');
const cuenta = { descargados: 0, 'ya estaban': 0, cambiados: 0, manuales: 0, fallidos: 0 };

async function descargar(c) {
  const destino = join(base, 'pdf', c.fichero);
  const previo = await readFile(destino).catch(() => null);
  if (previo && huella(previo) === c.sha256) return void cuenta['ya estaban']++;
  if (c.manual) {
    cuenta.manuales++;
    return void console.warn(`A MANO    ${c.fichero}: la web bloquea la descarga automática (${c.url})`);
  }
  try {
    const r = await fetch(c.url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64)' },
      signal: AbortSignal.timeout(300_000),
    });
    const b = Buffer.from(await r.arrayBuffer());
    if (!r.ok || b.subarray(0, 4).toString() !== '%PDF') throw new Error(`HTTP ${r.status}, no es un PDF`);
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(`${destino}.parcial`, b);
    await rename(`${destino}.parcial`, destino);
    cuenta.descargados++;
    if (huella(b) !== c.sha256) {
      cuenta.cambiados++;
      console.warn(`CAMBIADO  ${c.fichero}: ya no coincide con el catálogo; revisa las páginas`);
    }
  } catch (e) {
    cuenta.fallidos++;
    console.error(`FALLO     ${c.fichero}: ${e.message}`);
  }
}

// En paralelo entre hermandades, de uno en uno dentro de cada web.
const colas = Object.values(Object.groupBy(lista, (c) => c.hermandad));
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let cola; (cola = colas.shift()); ) for (const c of cola) await descargar(c);
  }),
);
console.log(cuenta);
if (cuenta.fallidos) process.exitCode = 1;
