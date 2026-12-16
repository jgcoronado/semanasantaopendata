// robots.txt generado en build a partir de `site` (astro.config.mjs), para que el sitemap
// apunte siempre al mismo dominio que las URLs canónicas.
export function GET({ site }) {
  const cuerpo = `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`;
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
