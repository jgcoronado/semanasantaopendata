// Aforo: como mucho MAXIMO visitantes a la vez. Un visitante es una pareja IP + navegador
// que ha pedido alguna página en los últimos VENTANA_MIN minutos. Solo se guarda su hash.
export const MAXIMO = 20;
export const VENTANA_MIN = 5;

// Producción (dominio, guía y workers.dev) comparte aforo; PRE y previews cuentan aparte.
const PRODUCCION = /(^|\.)semanasantaopendata\.org$|^semanasantaopendata\.jaguerra27\.workers\.dev$/;

// Entra quien ya estaba dentro o cabe. Es una sola sentencia para que no se cuelen dos a la vez.
const ENTRAR = `INSERT INTO visitas (sitio, visitante, visto)
SELECT ?1, ?2, ?3
WHERE EXISTS (SELECT 1 FROM visitas WHERE sitio = ?1 AND visitante = ?2)
   OR (SELECT COUNT(*) FROM visitas WHERE sitio = ?1) < ?4
ON CONFLICT (sitio, visitante) DO UPDATE SET visto = excluded.visto`;

async function hash(texto) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** `true` si la petición puede pasar. Si la base de datos falla, pasa: mejor sin tope que caída. */
export async function hayHueco(request, env) {
  try {
    const sitio = PRODUCCION.test(new URL(request.url).hostname) ? 'pro' : 'pre';
    const visitante = await hash(
      `${request.headers.get('cf-connecting-ip')}|${request.headers.get('user-agent')}`,
    );
    const ahora = Date.now();
    const [, alta] = await env.AFORO.batch([
      env.AFORO.prepare('DELETE FROM visitas WHERE visto < ?1').bind(ahora - VENTANA_MIN * 60_000),
      env.AFORO.prepare(ENTRAR).bind(sitio, visitante, ahora, MAXIMO),
    ]);
    return alta.meta.changes > 0;
  } catch (error) {
    console.error('aforo', error);
    return true;
  }
}

export function completo() {
  const html = `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="60">
<title>Aforo completo · Semana Santa de Sevilla</title>
<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:20vh auto;padding:0 1rem;text-align:center">
<h1>Aforo completo</h1>
<p>Ahora mismo hay ${MAXIMO} personas en la web. Esta página vuelve a intentarlo sola cada minuto.</p>
</body>
</html>`;
  return new Response(html, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': '60',
    },
  });
}
