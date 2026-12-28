# Hermandad del Calvario — Estación de Penitencia de la Madrugá 2026

**Fuente:** Boletín *Calvario*, noviembre de 2026. Autor del informe: David Villegas Navarro-Casas, Celador General.
**Páginas 32-36** (impresas y del PDF). [PDF](https://hermandaddelcalvario.org/download/12421/?tmstv=1794896226)

Papeletas, nómina y participación están incorporadas en `src/data/comparecencia-2026.json`; el resto, no.

## Nómina de la cofradía (p. 32)

Reparto de papeletas del 16 al 20 de marzo. **1.079 papeletas**, de ellas 44 simbólicas: nómina de **1.035 hermanos**.

| Puesto | Cristo | Virgen | Total |
| --- | --: | --: | --: |
| Celadores | | | 29 |
| Cirios | 356 | 274 | 630 |
| Cruces de penitencia | 90 | 29 | 119 |
| Insignias | 46 | 29 | 75 |
| Palermos | | | 10 |
| **Nazarenos** | | | **863** |
| Cortejos litúrgicos | | | 41 |
| Pajes | | | 6 |
| Servidores | | | 11 |
| Auxiliares sanitarios | | | 4 |
| Auxiliares de pasos | | | 8 |
| Cuadrillas de costaleros | | | 102 |
| **Cortejos litúrgicos, cuadrillas y auxiliares** | | | **172** |

> El boletín dice «48 más que el año anterior», pero la nómina de 2025 fue de 1.013: son 22 más. El 48 es el mismo
> que daba el informe de 2025.

## Ausencias y participación real (p. 32)

| | Nómina | Ausentes | Salieron |
| --- | --: | --: | --: |
| Nazarenos | 863 | 89 | **774** |
| Cortejo completo | 1.035 | 89 | **946** |

Ausentes: 78 de cirio (53 en el Cristo y 25 en la Virgen), 5 insignias y 6 cruces de penitencia. Son 24 nazarenos más que
en 2025 (750).

> El Consejo contó 766 nazarenos y penitentes (818 en el cortejo) en Carrera Oficial. El boletín dice que fue la única
> cofradía de la Madrugá que creció según el Consejo: es así en nazarenos y penitentes (de 749 a 766); en el total del
> cortejo también sube El Silencio (de 1.233 a 1.238).

## Horario oficial (p. 33)

| Punto | Según el boletín | Según los retrasos que da el boletín |
| --- | --: | --: |
| Salida | 4:05 | — |
| Cruz de Guía en Campana | 4:38 | 4:38 |
| Cristo en Campana | 4:59 | 4:48 |
| Virgen en Campana | 5:17 | 5:06 |
| Cruz de Guía en Palos | 6:14 | 6:03 |
| Cristo en Palos | 6:24 | — |
| Virgen en Palos | 6:42 | — |
| Entrada | 8:00 | — |

> **No usar la tabla del boletín a partir del Cristo en Campana:** repite, minuto a minuto, la de 2025. La segunda columna
> resta a cada hora real el retraso que da el propio informe, y encaja con `horarios-2026.json`: Campana 4:38, Catedral
> 5:44, último paso fuera 6:31 y entrada 8:10.

## Tiempos (p. 33-36)

| Punto | Elemento | Hora | Retraso |
| --- | --- | --: | --: |
| Templo | Reunión de celadores | 2:10 | — |
| Templo | Hermanos a sus secciones | 2:25 | — |
| Templo | Organización cerrada | 3:45 | — |
| Templo | Palabras del Hermano Mayor y preces | 3:50 | — |
| Templo | Orden de cubrirse | 3:58 | — |
| Templo | Apertura de puertas | 4:02 | — |
| Salida | Cruz de Guía | 4:05 | en hora |
| Salida | Último componente | 4:30 | — |
| Carrera Oficial | Llegada de la cofradía | 4:36 | — |
| Campana, venia | Cruz de Guía | 4:46 | +8 min |
| Campana | Cristo | 5:05 | +17 min |
| Campana | Virgen | 5:24 | +18 min |
| Plaza de San Francisco | Cruz de Guía | 5:33 | +15 min |
| Plaza de San Francisco | Cristo | 5:46 | +18 min |
| Plaza de San Francisco | Virgen | 6:00 | +12 min |
| Puerta de San Miguel | Cruz de Guía | 6:00 | +16 min |
| Puerta de San Miguel | Cristo | 6:13 | +19 min |
| Puerta de San Miguel | Virgen | 6:27 | +15 min |
| Puerta de Palos | Cruz de Guía | 6:16 | +13 min |
| Puerta de Palos | Virgen | — | +10 min |
| Puerta de la parroquia | Cruz de Guía | 7:39 | — |
| Entrada | Empieza el cortejo | 7:40 | — |
| Entrada | Último componente | 8:16 | — |

| Tramo | Tiempo de paso | Frente al oficial |
| --- | --: | --: |
| Campana, cofradía completa | 41 min | +10 min |
| De San Miguel a Palos, Cruz de Guía | 16 min | −3 min |
| Puerta de Palos, cofradía completa | 25 min | −3 min |
| Entrada en el templo | 36 min | — |

> En Campana, 41 minutos con 10 de exceso darían un tiempo oficial de 31, pero en Palos el informe usa 28, que es también
> lo que hay entre las 4:38 y las 5:06. El boletín no lo explica.

> `paso-real-2026.json` (Consejo) acumula 18 minutos en Campana y 10 en Catedral, los mismos que da el boletín para la
> Virgen.

## Desarrollo de la jornada

- El retraso en Campana se atribuye a la lentitud de la hermandad precedente, la Macarena. El Celador General defiende que la
  Puerta de Palos es el único control que depende de cada cofradía.
- Por primera vez, los hermanos conocieron su sección horas antes por el Portal del Hermano, y la incorporación fue fluida.
- Sección nueva en el cortejo de la Virgen, formada en el pasillo de entrada a la sacristía.
- Los costaleros pasaron a reunirse en la Casa de Hermandad; su salón parroquial quedó para acólitos, pajes y
  acompañamiento del preste. Se abrieron más servicios, pero siguió habiendo colas antes de la salida.
- La Catedral se apagó al entrar la cofradía.
- A la vuelta, paradas breves ante la Pura y Limpia del Postigo y Jesús Despojado (plaza de Molviedro).
- Las ausencias sin justificar de insignias, cruces y palermos se comunicaron al Celador General por si procede limitar su
  papeleta del año siguiente.
