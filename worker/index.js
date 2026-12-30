// La guía (/guia/) solo se sirve bajo su subdominio; en el dominio principal no existe.
// El resto son ficheros estáticos tal cual salen de `dist/`.
const GUIA = 'guia.semanasantaopendata.org';
const PRINCIPAL = 'https://semanasantaopendata.org';

/** Ruta como la interpretaría el servidor de assets (sin %XX ni barras repetidas). */
function normalizar(ruta) {
  try {
    ruta = decodeURIComponent(ruta);
  } catch {
    // %XX mal formado: se compara tal cual
  }
  return ruta.replace(/[\\/]+/g, '/');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ruta = normalizar(url.pathname);
    const esGuia = /^\/guia(\/|$)/i.test(ruta);

    if (url.hostname === GUIA) {
      // Miniaturas de la guía.
      if (ruta.startsWith('/guia/fotos/')) return env.ASSETS.fetch(request);
      if (ruta === '/') return env.ASSETS.fetch(new Request(new URL('/guia/', url), request));
      if (esGuia) return Response.redirect(`https://${GUIA}/`, 301);
      // Favicon y demás ficheros sueltos se sirven aquí; las páginas, en el dominio principal.
      if (/\.(?!html?$)[a-z0-9]+$/i.test(ruta)) return env.ASSETS.fetch(request);
      return Response.redirect(PRINCIPAL + url.pathname + url.search, 302);
    }

    // Las previsualizaciones de PRE sí muestran la guía, para poder revisarla.
    if (esGuia && !url.hostname.startsWith('pre-')) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
