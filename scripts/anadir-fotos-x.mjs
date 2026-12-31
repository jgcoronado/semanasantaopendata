// Añade a la guía las fotos de publicaciones de X cuyo autor ha dado permiso.
//   node scripts/anadir-fotos-x.mjs <slug> <url> [<url>...]
// Si X no deja descargar, guarda la imagen a mano y pásala como «url=ruta/al/fichero.jpg»
// (varias de la misma publicación, separadas por comas y en su orden).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const [slug, ...entradas] = process.argv.slice(2);
if (!slug || entradas.length === 0) {
  console.error('Uso: node scripts/anadir-fotos-x.mjs <slug> <url|url=fichero> [...]');
  process.exit(1);
}
const RUTA = 'src/data/guia.json';
const crudo = readFileSync(RUTA, 'utf8');
const guia = JSON.parse(crudo);
const ficha = guia.hermandades[slug] ?? guia.visperas.find((h) => h.slug === slug);
if (!ficha) {
  const todos = [...Object.keys(guia.hermandades), ...guia.visperas.map((h) => h.slug)];
  console.error(`No existe la hermandad «${slug}». Válidas: ${todos.join(', ')}`);
  process.exit(1);
}

// Datos públicos de una publicación, los mismos que usa el widget de inserción de X.
const publicacion = async (id) => {
  const token = ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
  const r = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${token}&lang=es`);
  if (!r.ok) throw new Error(`X responde ${r.status}`);
  return r.json();
};

const imagenes = async (entrada) => {
  const corte = entrada.search(/=(?=[^=]*\.(jpe?g|png|webp)$)/i);
  const url = corte > 0 ? entrada.slice(0, corte) : entrada;
  const m = url.match(/(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/);
  if (!m) throw new Error('no es la dirección de una publicación de X');
  const [, usuario, id] = m;
  const enlace = `https://x.com/${usuario}/status/${id}`;
  if (corte > 0) {
    return entrada.slice(corte + 1).split(',').map((ruta, i) => ({ id, n: i + 1, usuario, enlace, datos: readFileSync(ruta) }));
  }
  const tuit = await publicacion(id);
  const fotos = tuit.mediaDetails?.filter((x) => x.type === 'photo') ?? [];
  if (fotos.length === 0) throw new Error('la publicación no tiene fotos');
  return Promise.all(fotos.map(async (f, i) => {
    const r = await fetch(`${f.media_url_https}?name=small`);
    if (!r.ok) throw new Error(`la imagen responde ${r.status}`);
    return { id, n: i + 1, usuario: tuit.user?.screen_name ?? usuario, enlace, datos: Buffer.from(await r.arrayBuffer()) };
  }));
};

mkdirSync('public/guia/fotos', { recursive: true });
let nuevas = 0;
const fallos = [];
for (const entrada of entradas) {
  try {
    for (const f of await imagenes(entrada)) {
      const archivo = `x-${f.id}-${f.n}`;
      if (ficha.fotos.some((x) => x.archivo === archivo)) continue;
      // El mismo nombre que busca la página de la guía.
      const local = `public/guia/fotos/${createHash('md5').update(archivo).digest('hex').slice(0, 12)}.jpg`;
      writeFileSync(local, f.datos);
      ficha.fotos.push({ archivo, pie: ficha.nombre ?? 'Foto de la hermandad', autor: `@${f.usuario}`, licencia: 'con permiso del autor', enlace: f.enlace });
      nuevas += 1;
      console.log(`ok ${f.enlace} -> ${local}`);
    }
  } catch (e) {
    fallos.push(`${entrada}: ${e.message}`);
  }
}
const sangria = crudo.startsWith('{\n  "') ? 2 : 1;
writeFileSync(RUTA, `${JSON.stringify(guia, null, sangria)}\n`);
console.log(`Añadidas: ${nuevas}. Fallos: ${fallos.length}`);
for (const f of fallos) console.log(`  ${f}`);
process.exit(fallos.length ? 1 : 0);
