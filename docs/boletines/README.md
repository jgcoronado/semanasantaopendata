# Boletines y anuarios de las hermandades (2024-2026)

Directorio de webs oficiales, catálogo de 247 PDF localizados y páginas donde está el informe de la
estación de penitencia. Rastreo del 26 de diciembre de 2026,
ampliado el 28 con 18 PDF de webs que no habían dejado descargar.

**Los PDF no están en el repositorio**: ocupan 3,0 GB, dos superan los 100 MB que admite GitHub, y son publicaciones
de cada hermandad con nombres de hermanos. Para tenerlos en local (`docs/boletines/pdf/`, ignorada por git):

```bash
node scripts/descargar-boletines.mjs              # todos
node scripts/descargar-boletines.mjs la-paz pasion  # solo esas hermandades
node scripts/descargar-boletines.mjs --informes   # solo los que tienen informe localizado
```

El directorio de webs sale de las páginas por día del
[Consejo de Cofradías](https://www.hermandades-de-sevilla.org/hermandades/penitencia/). `catalogo.json` guarda la URL de
origen, el tamaño, las páginas y el SHA-256 de cada fichero.

## Informes y crónicas localizados

Los marcados «solo en visor» no están en `catalogo.json`, porque la hermandad no ofrece el PDF.

Páginas **del PDF**, no las impresas. Localizados por búsqueda de texto y comprobando el arranque de cada página; no están
leídos enteros ni transcritos. El boletín de un año suele contar la Semana Santa del anterior. Puede haber más en los PDF sin texto
extraíble (`texto_extraible: false`) o con títulos poco habituales.

### Qué está ya incorporado

Para no extraer dos veces lo mismo (revisado el 28 de diciembre de 2026):

| Semana Santa | Hermandad | Transcripción | En `comparecencia-AAAA.json` |
| --- | --- | --- | --- |
| 2026 | El Museo | `docs/fuentes/museo-boletin-2026-lunes-santo.md` | No: no da los que salieron |
| 2026 | Santa Marta | `docs/fuentes/santa-marta-boletin-2026-lunes-santo.md` | No: no separa los nazarenos |
| 2026 | El Cerro | `docs/fuentes/cerro-boletin-2026-martes-santo.md` | No: no da los que salieron |
| 2026 | San Gonzalo | `docs/fuentes/san-gonzalo-boletin-2026-lunes-santo.md` | Sí |
| 2026 | San Benito | `docs/fuentes/san-benito-boletin-2026-martes-santo.md` | Sí |
| 2026 | El Calvario | `docs/fuentes/calvario-boletin-2026-madruga.md` | Sí |
| 2026 | Las Cigarreras | `docs/fuentes/cigarreras-boletin-2026-jueves-santo.md` | No: no separa los nazarenos |
| 2025 | Jesús Despojado | `docs/fuentes/jesus-despojado-boletin-2025-domingo-de-ramos.md` | No: no da los que salieron |
| 2025 | San Gonzalo | `docs/fuentes/san-gonzalo-boletin-2025-lunes-santo.md` | Sí |
| 2025 | San Benito | `docs/fuentes/san-benito-boletin-2025-martes-santo.md` | Sí |
| 2025 | San Isidoro | `docs/fuentes/san-isidoro-boletin-2025-viernes-santo.md` | Sí |
| 2025 | Soledad de San Buenaventura | `docs/fuentes/soledad-san-buenaventura-boletin-2025-viernes-santo.md` | Sí |
| 2025 | La Paz | `docs/fuentes/paz-boletin-2025-estacion-penitencia.md` | Sí |
| 2025 | Santa Genoveva | `docs/fuentes/santa-genoveva-boletin-2025-cronica-lunes-santo.md` | Sí |
| 2025 | La Resurrección | `docs/fuentes/resurreccion-anuario-2025-estacion-penitencia.md` (solo cifras) | Sí |
| 2025 | El Calvario | `docs/fuentes/calvario-boletin-2025-estacion-penitencia.md` (del boletín en papel; ya está en PDF) | Sí |
| 2025 | Las Cigarreras | `docs/fuentes/cigarreras-boletin-2025-jueves-santo.md` | No: no da los que salieron |
| 2024 | Las Cigarreras | `docs/fuentes/cigarreras-boletin-2024-jueves-santo.md` | No: no hubo salida |
| 2023 | El Carmen Doloroso | `docs/fuentes/carmen-doloroso-memoria-2023-miercoles-santo.md` | No: no da los que salieron |
| 2023 | San Isidoro | `docs/fuentes/san-isidoro-boletin-2023-viernes-santo.md` | Sí |
| 2023 | Soledad de San Buenaventura | `docs/fuentes/soledad-san-buenaventura-boletin-2023-viernes-santo.md` | Sí |
| 2023 | La Resurrección | `docs/fuentes/resurreccion-anuario-2023-estacion-penitencia.md` | Sí |
| 2023 | La Paz | `docs/fuentes/paz-boletin-2023-estacion-penitencia.md` | Sí |
| 2023 | El Calvario | `docs/fuentes/calvario-boletin-2023-madruga.md` | Sí |

Tampoco hay que volver a extraer lo que ya viene del Consejo: conteo de 2023, 2025 y 2026, horarios e itinerarios
oficiales de 2025 y 2026, y paso real por Campana y Catedral de 2026. De esos años interesa lo que solo da la hermandad:
papeletas, ausencias, conteo por tramo, horas reales en otros puntos e incidencias. De 2024 no hay nada en el repositorio.

### Semana Santa 2026 (14 hermandades)

| Hermandad | Fichero | Págs. | Contenido |
| --- | --- | --- | --- |
| Santa Genoveva | `santa-genoveva/boletin-hdad-genoveva-septiembre-2026.pdf` | 23-24 | Crónica, con adelanto en Campana |
| Santa Marta | `santa-marta/boletin-santamarta-octubre2026.pdf` | 32-33 | **Ya transcrito.** Informe del Diputado Mayor, con horas |
| Santa Marta | `santa-marta/boletin-santamarta-mayo2026.pdf` | 24-25 | Mismo informe que el de octubre |
| San Gonzalo | `san-gonzalo/agosto-2026.pdf` | 12 | **Ya transcrito.** Crónica, con participación |
| El Museo | `el-museo/museo-junio-2026-1.pdf` | 19-24 | **Ya transcrito.** Informe del Diputado Mayor, con tiempos de paso |
| El Cerro | `el-cerro/2026-boletin-septiembre.pdf` | 12-15 | **Ya transcrito.** Crónica |
| San Benito | `san-benito/sbenitoiii-92-10-2026-2.pdf` | 12-17 | **Ya transcrito.** Informe del Diputado Mayor |
| Dulce Nombre | `dulce-nombre/boletindnsep2026.pdf` | 8-9 | Artículo, con tiempos |
| Santa Cruz | `santa-cruz/2026-08-santa-cruz-boletin-111.pdf` | 28-30 | Crónica, con horas |
| El Baratillo | `el-baratillo/2026-11-hoja-baratillo-para-web.pdf` | 13 | Artículo del Diputado Mayor |
| Las Cigarreras | [Nº 81, solo en visor](https://www.calameo.com/read/000970766b83cccacca32) | 32-34 | **Ya transcrito.** Artículo del Diputado Mayor, con horas |
| El Silencio | `el-silencio/2026-09-silencio-171-web-.pdf` | 49-52 | Informe del Diputado Mayor |
| La Macarena | `la-macarena/en-2026-web-2-1.pdf` | 37 | Memoria anual |
| El Calvario | `el-calvario/boletin-noviembre-2026.pdf` | 32-36 | **Ya transcrito.** Informe del Celador General, con nómina y horas |
| Los Servitas | `los-servitas/boletin-septiembre-servita-2026.pdf` | 28 | Crónica |

### Semana Santa 2025 (24 hermandades)

| Hermandad | Fichero | Págs. | Contenido |
| --- | --- | --- | --- |
| Jesús Despojado | `jesus-despojado/boletin-sept-2025.pdf` | 20-25 | **Ya transcrito.** Artículo del Diputado Mayor |
| La Paz | `la-paz/boletin-paz-2026-2.pdf` | 62-67 | **Ya transcrito.** Informe con conteo por tramo y punto |
| Redención | `redencion/anuario-rocio-del-cielo-2025.pdf` | 95-96 | Crónica |
| Santa Genoveva | `santa-genoveva/2025-09-para-web.pdf` | 16-17 | **Ya transcrito.** Crónica del Diputado Mayor |
| Santa Marta | `santa-marta/boletin-santamarta-octubre2025.pdf` | 29 | Crónica, sin salida |
| Santa Marta | `santa-marta/hdadsantamarta-memoria-2024-2025.pdf` | 8-10 | Memoria anual, con nómina por puestos; sin salida |
| San Gonzalo | `san-gonzalo/enero-2026-3-compressed-compressed.pdf` | 16 | **Ya transcrito.** Crónica |
| El Museo | `el-museo/hoja-mayo-2025-4.pdf` | 16 | Informe del Diputado Mayor |
| El Cerro | `el-cerro/memoria-anual-2025.pdf` | 7-9 | Crónica en la memoria anual |
| San Esteban | `san-esteban/boletin_2026.pdf` | 31-33 | Artículo del Diputado Mayor, con papeletas por puesto; estación suspendida |
| San Benito | `san-benito/sbenitoiii-90-10-2025.pdf` | 16-21 | **Ya transcrito.** Informe del Diputado Mayor |
| Dulce Nombre | `dulce-nombre/boletin-dn-sep-2025.pdf` | 8-9 | Artículo del Diputado Mayor |
| Los Javieres | `los-javieres/anuario-javieres-2026-revision-comprimido.pdf` | 27 | Crónica |
| Santa Cruz | `santa-cruz/2025-09-santa-cruz-boletin-109.pdf` | 24-26 | Crónica |
| El Carmen Doloroso | `el-carmen-doloroso/memoria-2025.pdf` | 7-8 | Crónica en la memoria anual |
| La Sed | `la-sed/anuario2025-1.pdf` | 8 | Memoria anual |
| El Baratillo | `el-baratillo/2026-03-hoja-informativa-baratillo-nov25.pdf` | 10 | Artículo del Diputado Mayor |
| Siete Palabras | `siete-palabras/septiembre-2025.pdf` | 8 | Noticia |
| Las Cigarreras | [Nº 79, solo en visor](https://www.calameo.com/read/000970766bf98552e0a43) | 32-34 | **Ya transcrito.** Artículo del Diputado Mayor, con retrasos |
| El Valle | `el-valle/coronacion-82-noviembre-2025-web.pdf` | 18-19 | Crónica del Diputado Mayor, con retrasos |
| El Silencio | `el-silencio/2025-09-silencio-168-web-.pdf` | 33-35 | Informe del Diputado Mayor |
| El Calvario | `el-calvario/boletin-noviembre-2025.pdf` | 42-47 | **Ya transcrito.** Informe del Celador General, con nómina y horas |
| Soledad de San Buenaventura | `soledad-de-san-buenaventura/2026-02-boletin-2026.pdf` | 63-67 | **Ya transcrito.** Memoria del Diputado Mayor |
| San Isidoro | `san-isidoro/boletin-tres-caidas-102.pdf` | 31-33 | **Ya transcrito.** Memoria, con desglose del cortejo |
| La Resurrección | `la-resurreccion/anuario-2025-2.pdf` | 39-42 | Balance del Diputado Mayor (39-41); cifras (42), **ya transcritas** |

### Semana Santa 2024 (20 hermandades)

| Hermandad | Fichero | Págs. | Contenido |
| --- | --- | --- | --- |
| Jesús Despojado | `jesus-despojado/2024-09-jesus-despojado-sept-24.pdf` | 21-23 | Artículo del Diputado Mayor |
| La Paz | `la-paz/paz.-enero-2025-2.pdf` | 60 | Informe con conteo por tramo |
| La Estrella | `la-estrella/2025-07-memoria-ene-dic-24-.pdf` | 17-18 | Memoria anual |
| Redención | `redencion/anuario-redencion-2024.pdf` | 105-106 | Crónica |
| Santa Marta | `santa-marta/boletinsantamartaoctubre2024.pdf` | 34 | Artículo del Diputado Mayor |
| Santa Marta | `santa-marta/boletin-santamarta-mayo2024.pdf` | 20 | Crónica |
| Santa Marta | `santa-marta/hdadsantamarta-memoria-2023-2024.pdf` | 8-10 | Memoria anual, con nómina por puestos |
| Las Penas | `las-penas/2025-01-b-163.pdf` | 7-12 | Crónica, con papeletas por año |
| Las Aguas | `las-aguas/boletin-100-cuaresma-2025.pdf` | 62-63 | Artículo del Diputado Mayor |
| El Cerro | `el-cerro/memoria-anual-2024.pdf` | 5 | Crónica en la memoria anual |
| San Esteban | `san-esteban/boletin-2025_v2.pdf` | 27-29 | Artículo del Diputado Mayor, con papeletas por puesto |
| La Candelaria | `la-candelaria/boletin-candelaria-54-enero-2025.pdf` | 20-21 | Crónica |
| San Benito | `san-benito/sbenitoiii-88-10-2024b.pdf` | 16-17 | Informe del Diputado Mayor |
| Dulce Nombre | `dulce-nombre/boletindnsep2024.pdf` | 14-15 | Artículo, con conteo y retrasos |
| Los Estudiantes | `los-estudiantes/estudiantes-2025-definitivo-1.pdf` | 109-111 | Crónica del Diputado Mayor |
| Las Cigarreras | [Nº 77, solo en visor](https://www.calameo.com/read/000970766bb61095404cb) | 16-17 | **Ya transcrito.** Artículo del Diputado Mayor, con lista; sin salida |
| El Valle | `el-valle/2024-11-coronacion-80-web-.pdf` | 11 | Crónica |
| El Silencio | `el-silencio/2024-09-silencio-165-web-.pdf` | 28 | Informe del Diputado Mayor |
| El Calvario | `el-calvario/boletin-triduo-2024.pdf` | 34-35 | Informe del Celador General, con nómina; sin salida |
| San Isidoro | `san-isidoro/boletin-tres-caidas-101.pdf` | 32 | Memoria, con desglose del cortejo |
| Los Servitas | `los-servitas/boletin-servita-septiembre-2024-compressed.pdf` | 25 | Crónica |
| La Resurrección | `la-resurreccion/anuario-2024-2.pdf` | 47-48 | Balance del Diputado Mayor |

### Semana Santa 2023 (12 hermandades)

| Hermandad | Fichero | Págs. | Contenido |
| --- | --- | --- | --- |
| La Paz | `la-paz/2024-01-febrero-200501-boletin.pdf` | 47-49 | **Ya transcrito.** Informe con conteo por tramo |
| Vera-Cruz | `vera-cruz/vera-cruz-2024-web.pdf` | 25 | Crónica |
| Las Aguas | `las-aguas/boletin-99-cuaresma-2024.pdf` | 10-11 | Informe del Diputado Mayor |
| San Esteban | `san-esteban/boletin-2024_web.pdf` | 78-79 | Artículo del Diputado Mayor |
| Los Estudiantes | `los-estudiantes/estudiantes-2024-final-redes-comprimido.pdf` | 125-128 | Crónica |
| El Carmen Doloroso | `el-carmen-doloroso/memoria2023.pdf` | 8-13 | **Ya transcrito.** Crónica en la memoria anual |
| La Exaltación | `la-exaltacion/memorias-2023-definitivas.pdf` | 18-19 | Memoria anual |
| El Gran Poder | `el-gran-poder/gpanuario2023-web-1.pdf` | 25-28 | Informe del Diputado Mayor, con papeletas |
| El Calvario | `el-calvario/boletin-cuaresma-2024.pdf` | 34-37 | **Ya transcrito.** Informe del Celador General, con nómina y horas. Sigue el informe del Santo Entierro Grande 2023 (págs. 37-39) |
| Soledad de San Buenaventura | `soledad-de-san-buenaventura/2025-11-2024.pdf` | 59-61 | **Ya transcrito.** Informe del Diputado Mayor |
| San Isidoro | `san-isidoro/boletin-tres-caidas-100.pdf` | 44-46 | **Ya transcrito.** Memoria, con papeletas |
| La Resurrección | `la-resurreccion/anuario-2023-1.pdf` | 52-55 | **Ya transcrito.** Balance del Diputado Mayor |

## Directorio y cobertura

| Día | Hermandad | Web | PDF | Observaciones |
| --- | --- | --- | --: | --- |
| Domingo de Ramos | La Borriquita | [hermandaddelamor.net](https://hermandaddelamor.net/) | 0 | Web en obras («Pronto regresaremos con nuestra nueva web»); lo último visto en su biblioteca es de 2022. Comparte web con El Amor. |
| Domingo de Ramos | La Cena | [sagradacenadesevilla.org](https://sagradacenadesevilla.org/) | 1 | Dominio nuevo. Su página de boletines llega al nº 118 (2022); solo hay un dosier de prensa de 2025. |
| Domingo de Ramos | Jesús Despojado | [jesusdespojado.org](http://www.jesusdespojado.org/) | 5 |  |
| Domingo de Ramos | La Hiniesta | [hermandaddelahiniesta.es](https://www.hermandaddelahiniesta.es/) | 1 | Solo publica la cubierta del nº 89. |
| Domingo de Ramos | La Paz | [hermandaddelapaz.org](http://www.hermandaddelapaz.org/) | 3 |  |
| Domingo de Ramos | San Roque | [hermandadsanroque.com](https://hermandadsanroque.com/) | 5 |  |
| Domingo de Ramos | La Estrella | [hermandad-estrella.org](http://www.hermandad-estrella.org/) | 9 |  |
| Domingo de Ramos | La Amargura | [amargura.org](https://www.amargura.org/) | 0 | Lo digitalizado acaba en 2019. |
| Domingo de Ramos | El Amor | [hermandaddelamor.net](https://hermandaddelamor.net/) | 0 | Ver La Borriquita. |
| Lunes Santo | San Pablo | [jesuscautivoyrescatado.com](https://jesuscautivoyrescatado.com/) | 0 | Los dos PDF del Lunes Santo 2026 son listados de la cofradía con nombres de hermanos: no se catalogan. |
| Lunes Santo | Redención | [hermandadredencion.com](https://hermandadredencion.com/) | 3 | El anuario 2023 no tiene texto (hace falta OCR). |
| Lunes Santo | Santa Genoveva | [santagenoveva.com](https://santagenoveva.com/) | 5 |  |
| Lunes Santo | Santa Marta | [hermandaddesantamarta.org](https://hermandaddesantamarta.org/) | 9 | Comprobación anti-bots intermitente: el script puede fallar. |
| Lunes Santo | San Gonzalo | [hermandaddesangonzalo.es](https://hermandaddesangonzalo.es/) | 5 |  |
| Lunes Santo | Vera-Cruz | [veracruzsevilla.org](https://veracruzsevilla.org/) | 3 |  |
| Lunes Santo | Las Penas | [hermandaddelaspenas.es](https://www.hermandaddelaspenas.es/) | 1 |  |
| Lunes Santo | Las Aguas | [lasaguas.es](https://lasaguas.es/) | 2 | Boletines enlazados a Google Drive desde https://lasaguas.es/publicaciones/. El de septiembre de 2024 solo tiene la portada. |
| Lunes Santo | El Museo | [hermandaddelmuseo.org](https://www.hermandaddelmuseo.org/) | 8 |  |
| Martes Santo | El Cerro | [doloresdelcerro.com](https://www.doloresdelcerro.com/) | 3 |  |
| Martes Santo | San Esteban | [hermandadsanesteban.org](https://www.hermandadsanesteban.org/) | 3 | Cloudflare bloquea el script (403): bajar con navegador desde https://www.hermandadsanesteban.org/publicaciones/ |
| Martes Santo | La Candelaria | [hermandaddelacandelaria.com](https://www.hermandaddelacandelaria.com/) | 3 |  |
| Martes Santo | San Benito | [hermandaddesanbenito.net](https://hermandaddesanbenito.net/) | 6 |  |
| Martes Santo | Dulce Nombre | [hermandaddeldulcenombre.org](https://hermandaddeldulcenombre.org/) | 6 |  |
| Martes Santo | Los Javieres | [javieres.com](https://javieres.com/) | 3 |  |
| Martes Santo | Los Estudiantes | [hermandaddelosestudiantes.es](https://hermandaddelosestudiantes.es/) | 3 |  |
| Martes Santo | Santa Cruz | [hermandaddesantacruz.com](https://www.hermandaddesantacruz.com/) | 10 |  |
| Miércoles Santo | El Carmen Doloroso | [hermandaddelcarmen.es](https://www.hermandaddelcarmen.es/) | 2 |  |
| Miércoles Santo | El Buen Fin | [hermandadbuenfin.es](https://hermandadbuenfin.es/) | 0 | Lo último en web es el anuario 2022. |
| Miércoles Santo | La Sed | [hermandaddelased.org](https://www.hermandaddelased.org/) | 3 |  |
| Miércoles Santo | San Bernardo | [hermandaddesanbernardo.com](https://www.hermandaddesanbernardo.com/) | 9 |  |
| Miércoles Santo | La Lanzada | [lanzada.org](https://lanzada.org/) | 5 |  |
| Miércoles Santo | El Baratillo | [hermandadelbaratillo.es](http://www.hermandadelbaratillo.es/) | 6 |  |
| Miércoles Santo | Los Panaderos | [hdadpanaderos.es](https://www.hdadpanaderos.es/) | 4 |  |
| Miércoles Santo | Cristo de Burgos | [cristodeburgos.es](http://www.cristodeburgos.es/) | 0 | Lo último en web es de 2023. |
| Miércoles Santo | Siete Palabras | [siete-palabras.com](https://siete-palabras.com/) | 3 |  |
| Jueves Santo | Los Negritos | [hermandadlosnegritos.org/home](https://www.hermandadlosnegritos.org/home/) | 3 |  |
| Jueves Santo | La Exaltación | [laexaltacion.org](https://www.laexaltacion.org/) | 2 |  |
| Jueves Santo | Las Cigarreras | [columnayazotes.es](https://www.columnayazotes.es/) | 0 | Nº 76-81 en Calaméo con la descarga desactivada, revisados en el visor: informe en los nº 77, 79 y 81. https://columnayazotes.es/boletines-informativos |
| Jueves Santo | Montesión | [hermandaddemontesion.com](https://hermandaddemontesion.com/) | 5 |  |
| Jueves Santo | La Quinta Angustia | [laquintaangustia.org](https://laquintaangustia.org/) | 3 |  |
| Jueves Santo | El Valle | [elvalle.org](https://www.elvalle.org/) | 9 |  |
| Jueves Santo | Pasión | [hermandaddepasion.org](https://www.hermandaddepasion.org/) | 9 |  |
| Madrugá | El Silencio | [hermandaddeelsilencio.org](https://www.hermandaddeelsilencio.org/) | 9 |  |
| Madrugá | El Gran Poder | [gran-poder.es](https://www.gran-poder.es/) | 11 |  |
| Madrugá | La Macarena | [hermandaddelamacarena.es](https://www.hermandaddelamacarena.es/) | 3 |  |
| Madrugá | El Calvario | [hermandaddelcalvario.org](https://hermandaddelcalvario.org/) | 6 | Publica 6 boletines de 2024 a 2026. El servidor suele rechazar el script (403 o 503): bajar con navegador. |
| Madrugá | Esperanza de Triana | [esperanzadetriana.es](https://esperanzadetriana.es/) | 2 |  |
| Madrugá | Los Gitanos | [hermandaddelosgitanos.com](https://www.hermandaddelosgitanos.com/) | 1 | Solo la hoja 53 está en PDF. Las 52 y 54-59, en Calaméo con la descarga desactivada; revisadas en el visor, sin informe: https://www.hermandaddelosgitanos.com/boletines/ |
| Viernes Santo | La Carretería | [hermandaddelacarreteria.org](https://hermandaddelacarreteria.org/) | 3 |  |
| Viernes Santo | Soledad de San Buenaventura | [soledadsanbuenaventura.com](https://www.soledadsanbuenaventura.com/) | 4 | Comprobación anti-bots intermitente: el script puede fallar. |
| Viernes Santo | El Cachorro | [hermandaddelcachorro.org](https://hermandaddelcachorro.org/) | 1 | El anuario Mediatrix se reparte en papel. |
| Viernes Santo | La O | [hermandaddelao.es](https://www.hermandaddelao.es/) | 1 |  |
| Viernes Santo | San Isidoro | [trescaidas.org](https://trescaidas.org/) | 12 |  |
| Viernes Santo | Montserrat | [montserratsevilla.com](https://www.montserratsevilla.com/) | 7 |  |
| Viernes Santo | La Mortaja | [hermandadsagradamortaja.org](https://www.hermandadsagradamortaja.org/) | 0 | Página provisional, sin publicaciones. |
| Sábado Santo | El Sol | [hermandaddelsol.org](https://hermandaddelsol.org/) | 1 | El boletín 2024 solo está en Issuu, sin descarga; revisado en el visor, sin informe: https://issuu.com/hdaddelsol/docs/boletin_cuaresma_2024_editado_-compressed |
| Sábado Santo | Los Servitas | [realhermandadservita.com](https://realhermandadservita.com/) | 6 |  |
| Sábado Santo | La Trinidad | [hermandaddelatrinidad.es](https://hermandaddelatrinidad.es/) | 0 | El enlace del anuario 2023-2024 está roto (404). |
| Sábado Santo | Santo Entierro | [santoentierro.org](https://www.santoentierro.org/) | 5 |  |
| Sábado Santo | Soledad de San Lorenzo | [hermandaddelasoledad.org](http://www.hermandaddelasoledad.org/) | 3 |  |
| Domingo de Resurrección | La Resurrección | [hermandaddelaresurreccion.com](https://www.hermandaddelaresurreccion.com/) | 12 |  |
