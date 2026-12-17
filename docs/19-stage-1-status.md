# Etapa 1: migración del contenido ya documentado

**Fecha:** 17-12-2026 · Proyecto `pl-477-2026` (PL 477/2026 Cámara – 328/2026 Senado, "Ley de Rescate Económico"). Todo en `editorialStatus: draft`: la compilación de producción no genera páginas del proyecto; la vista previa (`CONTENT_MODE=preview`) sí.

## Qué se migró

Solo hechos ya escritos en `docs/03`, `docs/05` y `docs/14`. No se transcribió ningún texto de artículo.

| Tipo | Cantidad | Ubicación |
|---|---|---|
| Fuentes | 25 (las de `docs/14`, URLs copiadas tal cual) | `content/sources/src-*.json` |
| Proyecto | 1 | `content/projects/pl-477-2026.json` |
| Versiones legislativas | 5 (radicado 106, ponencia primer debate 152, aprobado primer debate 161, ponencia mayoritaria segundo debate 161, ponencia alternativa Vargas) | `content/versions/pl-477-2026/` |
| Disposiciones | 8 (art. 7; cajas ADRES; FOSFEC 33 y 34; cajas 37, 38 y 39; alternativa art. 35 FOVIS/PAE) | `content/provisions/pl-477-2026/` |
| Versiones de disposición | 17 | mismos archivos |
| Eventos | 10 | `content/events/pl-477-2026.json` |

Pruebas: contrato (el contenido real carga, ninguna versión de disposición tiene `fullText`, todo evento es `reported_vote` o `secondary_analysis`, la prensa y lo secundario no se marcan oficiales) y dos páginas nuevas en e2e con axe.

## Campos dejados en null u omitidos, y por qué

- `fullText` es `null` en las 17 versiones de disposición: no hay texto transcrito del PDF oficial.
- `verificationStatus` es `pending` en todas: nada se verificó contra el texto oficial.
- `publishedAt` solo se fijó en la ponencia mayoritaria (14 de diciembre, que `docs/03` da como fecha de radicación) y en fuentes cuya fecha figura en el título del documento (3, 4, 9, 10, 11). Se omitió en el resto, incluida la fuente 2 (el 15 de diciembre es la fecha del decreto, no de la página). El radicado no lleva fecha de publicación (solo se sabe Gaceta 1717 de 2026, campo que el esquema no tiene).
- `documentHash`, `contentHash`, `sourceLocator` (páginas) y votos de eventos distintos al artículo 7: omitidos, no constan en los documentos.
- Los eventos no llevan votos salvo el artículo 7 (105 a favor, 52 en contra). El 133-0 de La Silla Vacía no se copió como voto porque los documentos no dicen con certeza a qué votación corresponde.
- No hay `claims` del proyecto, ni `topicIds` en catálogo (los de las disposiciones son etiquetas provisionales).

## Ambigüedades y cómo se resolvieron

1. **`verifiedAt` obligatorio:** se usó 2026-12-17 (corte). Significa "fuente consultada en el corte", no "texto verificado".
2. **`certainty` de las versiones:** `official_text` porque el documento fuente es de la Cámara, aunque aún no se transcribió ni comparó su contenido. La ponencia mayoritaria apunta a la ficha de la Cámara, que según `docs/14` incluye las ponencias de segundo debate (no hay URL específica del PDF).
3. **Versión de primer debate aprobado y radicado:** apuntan a la ficha de la Cámara (no hay PDF propio en `docs/14`). El esquema no tiene campo de nota en versiones; la salvedad queda aquí.
4. **Ponencia alternativa:** corporación `chamber` porque la fuente es de la Cámara; los documentos no lo dicen de forma expresa.
5. **Primer debate:** `docs/03` dice 3 y 4 de diciembre; el esquema admite una sola fecha, se usó el 4 de diciembre (fecha de la noticia del Senado) y se explica en `discrepancyNote`.
6. **Convocatoria (decreto 1948) como evento:** se marcó `reported_vote` por la regla de que todo evento de la Etapa 1 lo sea, aunque no es una votación.
7. **Artículos 37, 38 y 39:** `docs/03` y `docs/05` los agrupan sin asignar tema a cada número. Se crearon tres disposiciones con el mismo texto de bloque y se avisa que no se asigna tema por número.
8. **Numeración cajas ADRES:** radicado art. 22; ponencia de primer debate art. 28 (P1, p. 454, corregido el 17-12-2026 según `research/2026-12-17-temas-faltantes.md`); aprobado primer debate y segundo debate art. 32 (según ANIF). La fuente de esas versiones es ANIF (comparador), porque `docs/05` la cita para ello.
9. **Artículos 7, 33 y 34:** solo se creó versión en la ponencia de segundo debate; en las versiones anteriores su numeración no consta en los documentos.
10. **FOVIS/PAE:** `docs/03` dice "al menos 50% a vivienda" y `docs/05` dice 15% al PAE y 85% a las cajas sobre el porcentaje residual. Se recogen ambas formulaciones sin reconciliarlas.
11. **Fecha de los eventos del 17 de diciembre:** es la fecha de los reportes; la fecha exacta de la votación en cada cámara no consta. El evento de Cámara sobre el medio punto de ADRES conserva las discrepancias de La Silla Vacía (133-0) e Infobae (arts. 18, 19, 20 y 27); el del artículo 7 conserva "30 artículos" (`docs/03`) frente a "Cámara suma 18" (Infobae).
12. **Fuente 12:** URL con `norma.php/norma.php?33=&i=4125`, conservada igual con nota "URL posiblemente mal formada, verificar".
13. **Fuente 11 (Actualícese):** `officiality: secondary` con `sourceType: press`.
14. **Fuentes del proyecto (`sourceIds`):** ficha de la Cámara, ANIF, La Silla Vacía e Infobae, según el párrafo "Fuentes" de `docs/03`.

## Correcciones del coordinador (auditoría docs/20)

- Los eventos del Senado (bloque de 33 artículos aprobado, y las eliminaciones de los artículos 32, 37, 38 y 39) pasan a la fecha 2026-12-16, la noche de la votación; docs/03 los fechaba por el reporte (17-12). Cada uno lleva `discrepancyNote` que lo explica (pupitrazo, sin registro nominal esperado). Se añadió el evento del bloque de 33 artículos, sin votos ni lista de artículos.
- El evento de Cámara del medio punto de ADRES conserva la discrepancia de conteos y dice que La Silla Vacía lo reporta eliminado en Cámara 133-0. Su fecha sigue siendo la del reporte (2026-12-17).
- La disposición de cajas ADRES aclara que el art. 22 es del texto radicado; el art. 22 de la numeración de segundo debate es otro asunto y la eliminación del Senado de ese número no está vinculada a ninguna disposición.

## Pendiente

- Artículos que el Senado retiró y cuyo tema no consta en los documentos (numeración de la ponencia de segundo debate): 18, 19, 20, 22, 23, 27, 41, 42 y 43. No se crearon disposiciones. Ojo: el 22 de esa lista no es el art. 22 del radicado (cajas ADRES).
- Textos oficiales de todas las versiones (PDF de la ficha de la Cámara) y comparación artículo por artículo.
- Actas y registros nominales oficiales de Senado y Cámara para todos los eventos (hoy `reported_vote`).
- Estado en Cámara de los artículos 37 a 39 y votación de 33 y 34 por cámara.
- Conciliar el conteo de la Cámara (30 frente a 18; 133-0 frente a 18, 19, 20 y 27).
- Verificar la URL de la fuente 12 y las demás antes de publicar.
- Registrar en `docs/11` la decisión sobre `documentSourceId` apuntando a la ficha cuando no hay PDF propio (propuesta, no registrada aquí por la restricción de no editar `docs/01..16`).

## Actualización posterior (D-024, ver `docs/21-stage-2-status.md`)

Las salvedades de fuente de los puntos 2 y 3 de "Ambigüedades" (y las de la Gaceta 1717 del radicado, la fecha de la ponencia de segundo debate y la corporación de la ponencia alternativa) ya viven en el campo `notes` de cada versión legislativa; la Gaceta está en `gazetteRef`. El primer debate pasó a cubrir 3 a 4 de diciembre (`date` y `endDate`), y los eventos de convocatoria y de negación del archivo son `official_record`.
