# Textos oficiales transcritos (fullText) y comparador de versiones

**Fecha:** 17-12-2026 · **Rama:** `textos-oficiales` · **Estado de todo lo transcrito:** `verificationStatus: pending`, `editorialStatus: draft`. Nada está cotejado por una persona.

## Qué se hizo

- Se transcribió `fullText` de 55 versiones de disposición del PL 477/2026 desde los PDF oficiales de la ficha de la Cámara (radicado, ponencia de primer debate, texto aprobado en primer debate y ponencia de segundo debate; URL en `content/sources/` y en `research/2026-12-17-temas-faltantes.md`). Se descargaron a una carpeta fuera del repositorio.
- **22 versiones con texto nativo del PDF** (radicado y ponencia de primer debate): extraídas con `pdftotext`. `textOrigin: "native_pdf"`.
- **33 versiones por OCR** (texto aprobado en primer debate y ponencia de segundo debate, PDF escaneados): `tesseract` 5 con idioma `spa`, 400 dpi, segmentación de página 4. `textOrigin: "ocr"`. El OCR conserva sus errores de lectura (por ejemplo "¡)" por "i)", "9)" por "g)", "cua!" por "cual"); no se corrigió nada a mano.
- Se copió el texto tal cual, quitando solo encabezados y pies de página, el número de folio y los cortes de palabra por guion al final de línea.
- `sourceId` pasó de ANIF o de la ficha de la Cámara al PDF oficial del que sale el texto, y `sourceLocator` quedó normalizado como `p. N` o `p. N-M` (página del archivo PDF, no el folio impreso).
- Esquema: campo opcional `textOrigin` (`native_pdf` | `ocr`) en `ProvisionVersion`.
- Página de artículo: muestra "Texto oficial transcrito de <fuente>, p. N" y, si es OCR, "Transcripción por OCR, pendiente de cotejo manual". Comparador de versiones (F-03): dos selectores de la misma disposición y diferencia por palabras (`diff` 9.0.0, versión fija) con `<ins>`/`<del>` y etiquetas de texto ("[Agregado: ...]", "[Eliminado: ...]"), leyenda con subrayado y tachado (no solo color). Cada texto conserva su cámara y etapa; el comparador nunca fusiona textos de cámaras distintas.

## Tabla de transcripción

Columna "Art. en el PDF": número que realmente trae el PDF en esa página (puede diferir del `articleNumber` del contenido; ver discrepancias).

| Disposición | Versión | Art. en el PDF | Estado | Página |
|---|---|---|---|---|
| alt-art-35-fovis-pae | alt | 35 (según contenido) | No transcrito (fuera del alcance de esta tarea) | - |
| aportes-et-114-1 | Radicado | 20 | Transcrito (texto nativo del PDF) | 228-230 |
| aportes-et-114-1 | Ponencia 1.er debate | 26 | Transcrito (texto nativo del PDF) | 451-452 |
| aportes-et-114-1 | Aprobado 1.er debate | 29 | Transcrito por OCR | 32-34 |
| aportes-et-114-1 | Ponencia 2.º debate | 29 | Transcrito por OCR | 59-61 |
| aportes-piso-sena-icbf | Aprobado 1.er debate | 30 | Transcrito por OCR | 34 |
| aportes-piso-sena-icbf | Ponencia 2.º debate | 30 | Transcrito por OCR | 61 |
| art-7-facultades-extraordinarias | Ponencia 2.º debate | 7 | Transcrito por OCR | 30-32 |
| cajas-adres | Radicado | 22 | Transcrito (texto nativo del PDF) | 231 |
| cajas-adres | Ponencia 1.er debate | 28 | Transcrito (texto nativo del PDF) | 454 |
| cajas-adres | Aprobado 1.er debate | 32 | Transcrito por OCR | 35 |
| cajas-adres | Ponencia 2.º debate | 32 | Transcrito por OCR | 62-63 |
| cajas-art-37 | Ponencia 1.er debate | 33 | Transcrito (texto nativo del PDF) | 457 |
| cajas-art-37 | Aprobado 1.er debate | 37 | Transcrito por OCR | 38 |
| cajas-art-37 | Ponencia 2.º debate | 37 | Transcrito por OCR | 66 |
| cajas-art-38 | Ponencia 1.er debate | 34 | Transcrito (texto nativo del PDF) | 457 |
| cajas-art-38 | Aprobado 1.er debate | 38 | Transcrito por OCR | 38 |
| cajas-art-38 | Ponencia 2.º debate | 38 | Transcrito por OCR | 66 |
| cajas-art-39 | Ponencia 1.er debate | 35 | Transcrito (texto nativo del PDF) | 457 |
| cajas-art-39 | Aprobado 1.er debate | 39 | Transcrito por OCR | 38 |
| cajas-art-39 | Ponencia 2.º debate | 39 | Transcrito por OCR | 66 |
| derogatoria-et-254-1 | Ponencia 2.º debate | 161 num. 12 (según contenido) | No transcrito (fuera del alcance de esta tarea) | 194 (OCR) |
| derogatorias-et-243-et-336 | Ponencia 1.er debate | 152 num. 1 (según contenido) | No transcrito (fuera del alcance de esta tarea) | 576 |
| derogatorias-et-243-et-336 | Aprobado 1.er debate | 161 num. 1 (según contenido) | No transcrito (fuera del alcance de esta tarea) | 150 (OCR) |
| derogatorias-et-243-et-336 | Ponencia 2.º debate | 161 num. 1 (según contenido) | No transcrito (fuera del alcance de esta tarea) | 193 (OCR) |
| fosfec-art-33 | Ponencia 2.º debate | 33 | Transcrito por OCR | 63 |
| fosfec-art-34 | Ponencia 2.º debate | 34 | Transcrito por OCR | 63 |
| renta-et-206-num-10 | Radicado | 47 | Transcrito (texto nativo del PDF) | 258 |
| renta-et-206-num-10 | Ponencia 1.er debate | 54 | Transcrito (texto nativo del PDF) | 474 |
| renta-et-206-num-10 | Aprobado 1.er debate | 60 | Transcrito por OCR | 54 |
| renta-et-206-num-10 | Ponencia 2.º debate | 59 | Transcrito por OCR | 82 |
| renta-et-241-tabla | Radicado | 48 | Transcrito (texto nativo del PDF) | 258-259 |
| renta-et-241-tabla | Ponencia 1.er debate | 55 | Transcrito (texto nativo del PDF) | 474 |
| renta-et-241-tabla | Aprobado 1.er debate | 61 | Transcrito por OCR | 54-55 |
| renta-et-241-tabla | Ponencia 2.º debate | 60 | Transcrito por OCR | 82-83 |
| renta-et-242-dividendos | Ponencia 1.er debate | 56 | Transcrito (texto nativo del PDF) | 474-475 |
| renta-et-242-dividendos | Aprobado 1.er debate | 62 | Transcrito por OCR | 55-56 |
| renta-et-242-dividendos | Ponencia 2.º debate | 61 | Transcrito por OCR | 83-84 |
| renta-et-331-cedulas | Ponencia 1.er debate | 57 | Transcrito (texto nativo del PDF) | 475 |
| renta-et-331-cedulas | Aprobado 1.er debate | 63 | Transcrito por OCR | 56 |
| renta-et-331-cedulas | Ponencia 2.º debate | 62 | Transcrito por OCR | 84 |
| renta-et-336-limite | Radicado | 49 | Transcrito (texto nativo del PDF) | 259 |
| renta-et-336-limite | Ponencia 1.er debate | 58 | Transcrito (texto nativo del PDF) | 475 |
| renta-et-336-limite | Aprobado 1.er debate | 64 | Transcrito por OCR | 56 |
| renta-et-336-limite | Ponencia 2.º debate | 63 | Transcrito por OCR | 84 |
| renta-et-383-retencion | Radicado | 50 | Transcrito (texto nativo del PDF) | 259-260 |
| renta-et-383-retencion | Ponencia 1.er debate | 59 | Transcrito (texto nativo del PDF) | 475-476 |
| renta-et-383-retencion | Aprobado 1.er debate | 65 | Transcrito por OCR | 56-57 |
| renta-et-383-retencion | Ponencia 2.º debate | 64 | Transcrito por OCR | 84-85 |
| renta-et-592-declarantes | Ponencia 1.er debate | 60 | Transcrito (texto nativo del PDF) | 476-477 |
| renta-et-592-declarantes | Aprobado 1.er debate | 66 | Transcrito por OCR | 57 |
| renta-et-592-declarantes | Ponencia 2.º debate | 65 | Transcrito por OCR | 85 |
| salud-ley-100-art-204 | Radicado | 21 | Transcrito (texto nativo del PDF) | 230-231 |
| salud-ley-100-art-204 | Ponencia 1.er debate | 27 | Transcrito (texto nativo del PDF) | 452-454 |
| salud-ley-100-art-204 | Aprobado 1.er debate | 31 | Transcrito por OCR | 34-35 |
| salud-ley-100-art-204 | Ponencia 2.º debate | 31 | Transcrito por OCR | 61-62 |
| sobretasa-et-240 | Radicado | 57 | Transcrito (texto nativo del PDF) | 266-268 |
| sobretasa-et-240 | Ponencia 1.er debate | 75 | Transcrito (texto nativo del PDF) | 486-489 |
| sobretasa-et-240 | Aprobado 1.er debate | 78 | Transcrito por OCR | 64-67 |
| sobretasa-et-240 | Ponencia 2.º debate | 79 | Transcrito por OCR | 98-102 |

Resumen: 22 nativo, 33 OCR, 0 no encontrados dentro del alcance pedido. Las 5 filas "No transcrito" son disposiciones que no estaban en la lista de la tarea (derogatorias del ET 243, 336 y 254-1, y la alternativa del art. 35 FOVIS/PAE); siguen con `fullText: null`.

## Discrepancias encontradas (no se cambió ninguna numeración)

1. **Bloque de cuota monetaria de cajas, ponencia de primer debate.** El contenido (`pl-477-2026-cajas-art-37/38/39`, versión `pon`) dice que son los arts. 37, 38 y 39. En la ponencia de primer debate (P1) esas tres normas son los **arts. 33, 34 y 35** (p. 457: umbral del art. 3 de la Ley 789 de 2002, tope del 5% del art. 18 y ajuste de otros gastos); el art. 37 de P1 es el impuesto al consumo de licores (p. 458). En el texto aprobado en primer debate y en la ponencia de segundo debate sí son 37, 38 y 39. El texto transcrito en `pon` es el de P1 33, 34 y 35; el `articleNumber` sigue diciendo 37, 38 y 39 hasta que se decida corregirlo.
2. **Dos artículos 33 y 34 distintos.** El art. 33 de P1 (umbral de subsidio, p. 457) no es el art. 33 de segundo debate (FOSFEC, p. 63). Los FOSFEC de P1 son los arts. 29 y 30 (p. 454-455) y los del texto aprobado en primer debate los arts. 33 y 34 (p. 35-36). Esas versiones de FOSFEC no existen como `ProvisionVersion` (solo existe la de segundo debate) y no se crearon.
3. **Art. 7.** Solo existe la versión de segundo debate (P2 p. 30-32). El artículo también está en el radicado (p. 219), en P1 (p. 424) y en el texto aprobado en primer debate (p. 5); no hay `ProvisionVersion` para ellos.
4. **Localizadores previos corregidos por lectura directa:** salud (art. 204 Ley 100) en P1 termina en la p. 454, no en la 453; sobretasa en segundo debate empieza en la p. 98 y es el art. 79; el art. 32 de cajas de segundo debate ocupa p. 62-63. Se quitó el sufijo "(OCR)" de los localizadores (ahora está en `textOrigin`).
5. **Numeración confirmada** que la investigación solo tenía por el mapa de ANIF: en segundo debate el ET 206 es el art. 59, el ET 331 el art. 62, el ET 336 el art. 63 y el ET 383 el art. 64.
6. **Páginas OCR:** la numeración de página es la del archivo PDF; en P2 el folio impreso va 2 por delante.

## Para el abogado: qué cotejar contra el PDF

- Las 33 versiones por OCR, completas, contra el PDF original (texto aprobado en primer debate y ponencia de segundo debate). Prioridad: cifras y porcentajes, números de artículo citados y las **tablas** (ET 241, ET 242, ET 383, tablas de cotización a salud), donde el OCR tiene más errores (celdas desplazadas, números de la columna "Impuesto" en un renglón distinto).
- Tabla del ET 383 en segundo debate (P2 p. 84-85): el OCR lee mal algunas celdas (por ejemplo "350" donde la tabla dice 360); no usar esas cifras sin cotejo.
- Art. 7 en segundo debate (P2 p. 30-32): el OCR leyó "9)" por el literal g) y "¡)" por i); revisar también los parágrafos 1 y 2, que el OCR dejó pegados.
- Tablas del texto nativo (radicado y P1): `pdftotext` ordena las celdas por posición; se reconstruyeron en líneas, pero hay que confirmar que cada fórmula queda en el renglón correcto.
- Cotejo de saltos de párrafo y de página: se unieron líneas partidas por el ancho de página; el contenido de palabras no se alteró.
- Decidir qué hacer con el `articleNumber` de `cajas-art-37/38/39` en la versión `pon` (discrepancia 1).

## Pendiente de decisión (fuera del alcance de esta tarea)

- La ficha de tema (`src/ui/topic-mdx.tsx`) imprime `fullText` sin la etiqueta de fuente, página y OCR que sí tiene la página de artículo. No se tocó por la restricción de la tarea; conviene reutilizar la misma etiqueta allí antes de publicar.
- Crear `ProvisionVersion` para el art. 7 y los FOSFEC en radicado, P1 y texto aprobado, y para las derogatorias, si se quieren comparar.
