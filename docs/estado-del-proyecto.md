# Estado del proyecto — Semana Santa Open Data

_Última actualización: 16 de diciembre de 2026 — optimización móvil y GeoJSON unificado_

> **Recorridos 2026 (rama `recorridos-2026`, ya en `pre`)**
> Genera los **61 recorridos GeoJSON de 2026** a partir de los de 2025:
> - **30 idénticos** (el itinerario no cambió) → se copia el trazado 2025.
> - **31 compuestos** encadenando fragmentos canónicos (priorizando la geometría propia 2025 de
>   cada hermandad); los tramos nuevos sin fragmento se trazan en recta y quedan marcados.
> - Reparto de calidad: **30 ✅ + 25 🟡 (algún tramo en recta) + 6 🔴 a revisar a mano**
>   (La Paz, San Pablo, Santa Cruz, La Sed, Montesión, Montserrat).
>
> Documentación añadida: `docs/fuentes/cofradias-{2025,2026}-itinerarios.md` (Nóminas oficiales),
> `docs/diferencias-recorridos-2025-2026.md`, `docs/viabilidad-geojson-2026.md`,
> `docs/geojson-2026-generacion.md` y `docs/metodologia-recorridos-2026.md`. Salida en
> `public/geojson/2026/` y `src/data/recorridos-2026.json`. El visor
> de la ficha (`RecorridoMapa`) y el mapa global ya funcionan por año. Pendiente: repasar a mano
> los 6 🔴 con `componer-ruta.mjs`.

## Resumen

Web estática **multi-año** de datos abiertos del conteo de la Semana Santa de Sevilla.
Construida con **Astro 5** + **Chart.js** (HTML estático, SEO óptimo) y desplegada en
**Cloudflare** con auto-deploy en cada `git push`.

- **En vivo:** https://semanasantaopendata.org/ (también en semanasantaopendata.jaguerra27.workers.dev)
- **Repositorio:** https://github.com/jgcoronado/semanasantaopendata
- **Crédito:** página creada por [@JaviWarSVQ](https://x.com/JaviWarSVQ) en X.

## Datos disponibles

| Año | Hermandades | Días | Nazarenos | Cortejo | Horarios | Recorridos |
| --- | --: | --: | --: | --: | :--: | :--: |
| 2026 | 61 | 9 | 70.865 | 75.999 | ✓ | ✓ (parcial) |
| 2025 | 44 | 7 | 49.161 | 52.694 | ✓ | ✓ |
| 2023 | 55 | 7 | 57.539 | 61.587 | — | — |

> Recorridos: **2025** completos (61 GeoJSON dibujados a mano). **2026** generados desde 2025
> (ver rama `recorridos-2026`); 6 recorridos con cambios mayores quedan pendientes de repaso manual.

> Días no contados (el modelo los contempla; una hermandad simplemente no tiene registro el año
> que no salió, y la home del año lo avisa):
> - **2025**: sin Lunes ni Martes Santo (no todas las hermandades hicieron estación).
> - **2023**: sin Sábado Santo (distorsión por el Santo Entierro Magno) ni Domingo de Resurrección.
>
> Reconciliación de nombres en 2023: «Tres Caídas» = San Isidoro; «Sagrada Mortaja» = La Mortaja.

Todos los datos se han transcrito y verificado contra la fila TOTAL de cada imagen oficial.

## Estructura de URLs

- `/` — **hub**: presenta el proyecto, tarjetas por año y acceso a la comparativa.
- `/2026/`, `/2025/` — portada de cada año (KPIs, días, tabla, gráficas, descargas).
  En móvil, de Horarios a Velocidades van en bloques plegados (`BloquePlegable.astro`), igual que en la página de día.
- `/2026/dia/[dia]/` — un día concreto (p. ej. `/2026/dia/madruga/`).
- `/2026/hermandad/[slug]/` — ficha de una hermandad: datos de **todos los años** (tabla
  resumen con incremento + matriz de desglose concepto×año), tartas con **% superpuesto** y
  conmutador nazarenos/cortejo, e histograma.
- Horarios, análisis y paso real ya no tienen página propia: sus tablas y gráficas están en
  la portada del año (`/2026/`) y en cada página de día.
- **Ritmo de paso** (`RitmoPaso.astro`, en año y día con paso real): nazarenos por minuto
  oficial/real, reparto del tiempo dentro de cada jornada (nazarenos + `pasos` de `hermandades.json`;
  nunca entre días: el tiempo de cada uno es limitado),
  balance de minutos y longitud estimada del cortejo.
- `/2025/datos/recorrido/[slug].geojson`, `recorridos.geojson`, `recorridos.zip` y
  `dia/[dia].zip` — trazados GeoJSON (fuente única: `public/geojson/AAAA/`).
- `/2026/datos/conteo.csv` y `conteo.json` — descargas open data por año.
- `/hermandades/` — índice con **buscador** en vivo de todas las hermandades.
- `/metodologia/` — procedencia, dato publicado frente a calculado, cobertura por año y
  diccionario de campos (el build falla si la exportación gana un campo sin documentar).
- `/guia/` (solo en https://guia.semanasantaopendata.org; sin enlace ni sitemap) — guía para identificar cofradías: un desplegable por jornada (incluidas Viernes de
  Dolores y Sábado de Pasión) con hábito, pasos y fotos. Contenido en `src/data/guia.json`
  (independiente de las estadísticas); descripciones resumidas de Wikipedia, fotos enlazadas a
  Wikimedia Commons con autor y licencia. Orden: paso por La Campana del último año con horarios;
  vísperas, por hora de salida (programa del Consejo 2026).
- `/comparativa/` — comparativa por día y por hermandad, con conmutador de métrica
  (nazarenos / cortejo) y **selector del año base** de la variación.
  Incluye crecimiento con las mismas hermandades y simulador de ritmo con el tiempo del día fijo (`CrecimientoComparable.astro`).

La cabecera tiene **pestañas por año** + **Hermandades** + **Comparativa**. `public/_redirects`
redirige las rutas antiguas (sitio de un solo año) a `/2026/...`.

## Funcionalidad

- 📊 Gráficas (Chart.js) por año y en la comparativa.
- 🔦 Selector de hermandad con resaltado cruzado (gráficas + tabla).
- ↕️ Tablas ordenables y filtrables.
- 📂 Descargas CSV/JSON por año.
- 🔎 SEO: URLs semánticas, JSON-LD, Open Graph, sitemap, robots (125 páginas).

## Cómo añadir un año nuevo

1. Crear `src/data/nazarenos-AAAA.json` (mismos campos; `idHdad` referencia al catálogo
   `src/data/hermandades.json`; si aparece una hermandad nueva, añadirla al catálogo).
2. Añadir la entrada del año en `src/data/anios.json` (con su `fuente_url`).
3. `npm run build`. `datos.js` lo auto-descubre y genera todas sus páginas, lo añade a las
   pestañas y a la comparativa. La validación en build avisa si algo no cuadra.

## Tecnología y comandos

- **Astro 5** + **Chart.js 4**. Sin base de datos: datos en JSON en `src/data/`, procesados en
  *build*. Interactividad con JS mínimo (mejora progresiva).
- `src/lib/datos.js`: carga, validación, join y cálculos por año + datos de comparativa.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
npm run preview   # sirve dist/ para revisar
```

## Pendiente

### La Resurrección 2026: último paso por La Campana a las 11:35 (revisado, se mantiene)
Coincide con la hora de la cruz de guía en la Plaza, pero no es un error de transcripción: de las
11:35 a la salida de la Catedral (13:00) van 85 min, los mismos que en todas las demás salvo el Martes
Santo (80). Los 5 min de diferencia con el cálculo desde la Catedral vienen de que su cruz de guía
tarda 71 min de La Campana a la Catedral, no 66. No se ha localizado el cuadro oficial de 2026 con esa hora.

### Métricas propuestas sin hacer
- Ocupación de calles por hora y cruces entre cofradías, con los itinerarios de 2027.

### Verificación visual
Gráficas, resaltado cruzado y comparativa están construidos y validados en compilación;
conviene comprobarlos en navegador real.

### Dominio propio — hecho
`semanasantaopendata.org` está conectado y es el `site` de `astro.config.mjs`. `robots.txt` se
genera en build (`src/pages/robots.txt.js`) a partir de `site`.

---

Fuente original de los datos: tablas de conteo del
[Consejo General de Hermandades y Cofradías de Sevilla](https://www.hermandades-de-sevilla.org/).
