# Contenido en lenguaje claro (corte 17-12-2026)

## Qué cambió

- El proyecto de demostración salió de `content/`: ahora vive en `tests/fixtures/ejemplo/` (mismo cargador, sin la palabra "ficticio"). `grep -ri ficticio content/` no devuelve nada. Los tests de contenido lo cargan desde esa ruta (`tests/contract/content.test.ts`). Los e2e (`tests/e2e/site.spec.ts`, `stage2.spec.ts`) y `src/ui/ProjectStatusBanner.tsx` aún mencionan el ejemplo: los toca la parte de UI.
- Desde D-034 el frontmatter exige `axis` (`estado` o `bolsillo`) y `priority` (orden dentro del eje, 1 = primero), y el perfil `ciudadano` existe en el enum. Hay 17 fichas: 8 en el eje "El Estado y tus derechos" y 9 en "Tu bolsillo" (tabla de abajo). Los contratos nuevos están en `tests/contract/topics.test.ts` (bloque "ejes del sitio").
- El frontmatter de las fichas (`src/content/schema/topic.ts`) suma `question`, `summary` (máx. 45 palabras), `profiles`, `whoIsAffected`, `whoIsNot`, `examples`, `notMeaning` y `pending`. El contrato se valida en `tests/contract/topics.test.ts`: mínimo 2 ejemplos por ficha (máx. 4), `sourceId` existente, marcador OCR obligatorio cuando una base `texto-ocr` trae cifras, sin pesos, sin la palabra "ficticio".
- Las 6 fichas iniciales se reescribieron con título de resultado, cuerpo en 5 secciones (En pocas palabras, Ejemplos, Cómo va en el Congreso, Lo que no significa, Para profundizar) y personas reconocibles. El estado y el texto oficial los muestra la UI, no el cuerpo.

## Reglas de copy aplicadas (D-037 y D-038, 17-12-2026)

Reescritura completa de las 17 fichas, los resultados del simulador (`content/outcomes`), los textos de ayuda de las plantillas y cinco definiciones del glosario, según `docs/32-estilo-de-copy.md`.

- **Tarjeta de ejemplo en dos capas.** `today` y `proposal` van en lenguaje llano: máximo 30 palabras cada uno, sin nombres de leyes, sin números de artículo y sin el marcador de OCR. Las cifras salen de `amounts` (la tarjeta las convierte a pesos de 2026), y toda cifra en UVT o salarios mínimos que aparezca en `today`, `proposal` o `takeaway` debe estar también en `amounts`. El título de la tarjeta (`persona` y `situation`) se conserva. `takeaway` es una frase corta.
- **`legalNote` (campo nuevo, opcional).** Una línea pequeña al final de la tarjeta con la norma de hoy, el artículo de la propuesta con su página en la ponencia de segundo debate, las versiones, las fuentes y el marcador "(cifra leída por OCR, pendiente de revisión manual)". Ese marcador ahora es obligatorio en `legalNote` cuando la base es `texto-ocr` y hay cifras, y no puede aparecer en `today`, `proposal` ni `calculation`.
- **Criticidad (D-038).** Cada ficha declara `impact` (`alto` o `medio`), `impactReason` (una frase con el criterio) y `whyItMatters` (2 a 4 viñetas con escenarios posibles, atados al texto, en condicional). Criterios para `alto`: cambia quién decide en el Estado, afecta a todas las personas, toca derechos fundamentales o el bolsillo de la mayoría de hogares. Impacto alto (8): artículo 7, DIAN, austeridad y empleo público, seguridad social, fondos públicos y regiones, renta de personas, IVA y cotización a salud. Impacto medio (9): cajas, arancel y habeas data, combustibles y energía, aportes de nómina, impuestos al consumo, plataformas y compras en el exterior, sobretasa, tenderos y venta de activos.
- **Texto principal sin nombres de leyes.** Los nombres de leyes y artículos quedan en `legalNote`, en la sección "Para profundizar" y en `pending`. El resto del texto usa frases cortas, sin dos puntos de suspenso, sin tríadas y sin las palabras de la lista de `docs/32`.
- **Prueba automática.** `tests/unit/copy.test.ts` recorre el frontmatter y el cuerpo de las fichas, los resultados del simulador, los textos de ayuda de las plantillas (título, resumen, avisos, etiquetas, ayudas, marcas de posición y opciones) y el glosario. Falla con rayas largas, exclamaciones, dos puntos seguidos de espacio, y las palabras prohibidas (potenciar, navegar, sin duda, en definitiva, ecosistema, robusto, clave, cabe mencionar, es importante destacar y "fundamental" como adjetivo, salvo en "derecho fundamental"). No revisa `legalNote`, el cuerpo jurídico de las plantillas ni las fuentes. También exige que `today` y `proposal` no nombren leyes ni artículos. Antes de la reescritura encontró 436 hallazgos en estas cuatro familias de texto.
- **Contratos actualizados.** `tests/contract/topics.test.ts` pide el marcador de OCR en `legalNote`, valida la criticidad y cruza las cifras de las tarjetas con `amounts`. El esquema (`src/content/schema/topic.ts`) limita `today` y `proposal` a 30 palabras y exige `impact`, `impactReason` y `whyItMatters`.
- **Cambio visible para pruebas de interfaz.** La etiqueta del campo de hechos de la plantilla de tutela pasó de "Hechos: qué pasó, cuándo y quién" a "Hechos (qué pasó, cuándo y quién)", y las etiquetas de los criterios de la acción pública ya no llevan dos puntos. `tests/e2e/legal.spec.ts` busca la etiqueta anterior y hay que ajustarlo.

## Reglas de los ejemplos

Las cantidades se escriben en SMLMV o UVT; los pesos nunca van en el contenido. La tarjeta los calcula en código a partir del campo estructurado `amounts` (`src/lib/units.ts`: SMLMV 2026 $1.750.905, Decreto 1469 de 2025; UVT 2026 $52.374, Resolución DIAN 000238 de 2025) y los muestra como "En pesos de 2026" (D-032). Toda cuenta va paso a paso en `calculation`. El lado "Hoy" cita la ley vigente con `todaySourceId` (se ve en la sección Fuente); si falta una parte, `today` dice "pendiente de verificar" solo para esa parte, y sin `todaySourceId` el contrato exige esa frase. La base `texto-ocr` se mantiene, y el marcador de OCR pasa a `legalNote` (ver la sección siguiente). Fuente de las reglas vigentes: `research/2026-12-17-reglas-vigentes.md`.

## Ejemplos, fuente y base

Todos usan la ponencia de segundo debate (PDF oficial, leída por OCR), base `texto-ocr`, con el marcador en `legalNote`. Ninguno usa base `prensa`.

| Ficha | Ejemplo | Fuente de la regla de hoy (todaySourceId) | Estado |
|---|---|---|---|
| Renta | Andrés (hoy 0 UVT; propuesta 25,2 UVT) | ET art. 241 (DIAN) | completo; tabla leída de imagen, falta segunda lectura |
| Renta | Laura (no declara en ambos casos; tope 1.400 hoy, 1.040 propuesto) | ET art. 592 (DIAN) | completo |
| Renta | Sofía (tope 790 hoy, 630 propuesto) | ET art. 206 num. 10 (DIAN) | completo |
| Renta | Camila (hoy 0 UVT; propuesta 20 UVT) | ET arts. 242, 331, 254-1 (DIAN) | completo, lectura de resumen pendiente de revisión tributaria |
| Aportes | Panadería, 8 empleados (sin cambio) | ET art. 114-1 (DIAN) | completo |
| Aportes | Estudio, empleado de 5 SMLMV (hoy exonerado; propuesta 0,50 SMLMV al mes) | ET art. 114-1 (DIAN) | completo |
| Aportes | Jairo, 3 empleados (sin cambio) | ET art. 114-1 (DIAN) | completo |
| Aportes | Rosa, 7 empleados (hoy exonerada; propuesta la deja fuera) | ET art. 114-1 (DIAN) | completo |
| Salud | Laura, 1,5 SMLMV (4%, sin cambio) | Ley 100 art. 204 (Senado) | completo |
| Salud | Camilo, 4,5 SMLMV (4% a 6%, +0,09 SMLMV) | Ley 100 art. 204 (Senado) | completo |
| Salud | Sandra, independiente (12,5%; base del 40%) | Ley 100 art. 204 (Senado) | parcial: base del 40% pendiente |
| Sobretasa | Empresa de 40.000 UVT (hoy sin sobretasa; +2.000 UVT) | ET art. 240 (DIAN) | completo |
| Sobretasa | Panadería (sin cambio) | ET art. 240 (DIAN) | completo |
| Sobretasa | Banco de 130.000 UVT (ya la paga hasta 2027; nuevo: 2028 a 2030) | ET art. 240 par. 2 (DIAN) | completo |
| Cajas | Mónica (cumple hoy y con el art. 37) | Ley 789 art. 3 (Senado) | completo |
| Cajas | Julián (3,3 SMLMV: cumple hoy, no con el art. 37) | Ley 789 art. 3 (Senado) | completo |
| Cajas | Empresa con nómina de 100 SMLMV (4% a subsidio familiar; 0,5 a salud) | Ley 21 de 1982 art. 12 (Procuraduría) | parcial: reparto interno del 4% pendiente |
| Cajas | Ana, cesante (arts. 33 y 34) | Ley 1636 de 2013 arts. 6 y 23 (Senado) | parcial: reglamento del FOSFEC pendiente |
| Art. 7 | Lucía, ciudadana que usa un servicio de una entidad nacional (cualitativo) | Constitución art. 150 (Función Pública) | completo |
| Art. 7 | Marta, carrera administrativa | Ley 909 de 2004 art. 44 (Senado) | completo |
| Art. 7 | Pedro, contratista | Ley 80 de 1993 art. 32 (Senado) | parcial: regla general; jurisprudencia no leída |
| Art. 7 | La JEP: lo que el artículo NO permite | marco normativo de la JEP | completo |

### Fichas nuevas (D-034, 17-12-2026)

Todas con base `texto-ocr` (ponencia de segundo debate) y marcador de OCR en `legalNote`. Los ejemplos de Estado son cualitativos; los de Bolsillo usan porcentajes, tramos y UVT (sin pesos: las tarifas en pesos de cigarrillos, cerveza y bebidas están en el texto oficial y se remiten a él).

| Eje, prioridad y ficha | Ejemplos | Lado "Hoy" con fuente | Estado |
|---|---|---|---|
| Estado 2, austeridad: empleo y contratos (arts. 9, 10, 16, 17) | Rosa (planta), Camila (OPS), Héctor (horas extras) | Camila: Ley 80 art. 32; los otros dos pendientes | parcial |
| Estado 3, DIAN (arts. 147, 148, 133) | Camilo (contribuyente), Sandra (carrera), Julián (concurso) | ninguno: Decreto Ley 927 de 2023 y ET 586 no leídos | pendiente |
| Estado 4, venta de activos (arts. 11 a 15, 25, 26) | Andrea, fundación de salud, bienes de extinción de dominio | ninguno: Ley 226 de 1995 no leída | pendiente |
| Estado 5, fondos y regiones (arts. 2, 3, 6, 89 a 96, 102 a 111) | Familia de un municipio, proveedor de programa, fondo especial, Hacienda 2027 | ninguno: Ley 358 de 1997 no leída | pendiente |
| Estado 6, seguridad social (arts. 33 a 36, 112, 113) | Ana (FOSFEC), familia con Equipo Básico de Salud, Carlos (UPC), Beatriz (traslado de AFP) | Ana: Ley 1636 arts. 6 y 23; los demás pendientes | parcial |
| Estado 8, arancel judicial y habeas data (art. 28) | Marcos, Elena (tutela), Jairo (reporte) | ninguno: Ley 1743 de 2014 no leída | pendiente |
| Bolsillo 5, IVA (arts. 40, 48, 49, 131, 143 a 145, 161 num. 4) | Familia (licor 5% a 19%), Daniela (computador 50 UVT, celular 22 UVT), Mateo (juegos en línea), Doña Rosa (IVA Cero, 3 UVT) | ET arts. 468-1, 424, 420 (DIAN); IVA Cero pendiente | completo salvo IVA Cero |
| Bolsillo 6, impuestos al consumo (arts. 41 a 47, 70 a 74) | Camilo (cigarrillos), bar (cerveza), familia (gaseosa de 1,5 litros), campero | Ley 223 arts. 190 y 211; ET 513-4, 512-3 | parcial: valores 2026 pendientes |
| Bolsillo 7, plataformas y compras en el exterior (arts. 75, 129, 130, 132, 161) | Valeria (USD 150), Gustavo (suscripción), Lorena (INCAT 16%) | ET arts. 428, 420, 437-2; INCAT pendiente | parcial |
| Bolsillo 8, combustibles y energía (arts. 51 a 53, 66 a 68, 76) | Marcos (gasolina), camioneros (carbono en UVT), hogar (energía) | ET 468-1 y 465; Ley 1819 art. 222; energía pendiente | parcial: valor 2026 del carbono pendiente |
| Bolsillo 9, tenderos (arts. 84, 136 a 139) | Don Néstor (SIMPLE 4,4% a 8,1%), Marta (110.000 UVT), Fabián (sanciones), peluquería (GMF) | ET arts. 908, 905, 652, 912 (DIAN) | completo |

Conteo de los 22 ejemplos: 16 con el lado "Hoy" completo, 5 parciales (Sandra, empresa de 100 SMLMV, Ana, Pedro, Héctor) y 1 pendiente (Andrés, Fuerza Pública). Las cajas reflejan que, según prensa y sin acta, los arts. 32 y 37 a 39 fueron eliminados en ambas cámaras; los arts. 33 y 34 de FOSFEC no figuran en esas listas y no están verificados.

## Pendiente de verificar (queda abierto)

- Segunda lectura humana de la tabla del art. 241 (leída de una imagen del normograma) y revisión tributaria de la lectura de dividendos (Camila).
- Notas de vigencia del Normograma de la DIAN (se cargan por script y no se leyeron); el Gestor Normativo de Función Pública falló por certificado.
- Ingreso base del 40% del independiente (Sandra): sin fuente primaria; art. 18 de la Ley 1122 derogado y art. 244 de la Ley 1955 reportado inexequible (C-068 de 2020, sin leer la sentencia).
- Reparto interno del 4% de las cajas (Ley 789 art. 16) y reglamento del FOSFEC (Ana).
- Jurisprudencia de contrato realidad (Pedro); regla vigente permanente de retiro cerca de la pensión (Héctor); reglas de la Fuerza Pública (Andrés).
- Valor del SMLMV y la UVT de 2027: sin fuente; los pesos son de 2026. Estado final del proceso del Consejo de Estado sobre el Decreto 1469 de 2025 (el valor de 2026 es el mismo en el Decreto 159 de 2026).
- Lectura de que la sobretasa de 5 puntos se aplica a toda la renta líquida gravable (no solo al exceso): revisión tributaria. La exposición de motivos habla de sobretasa financiera 2028 a 2030, que no coincide con la ley vigente (2023 a 2027).
- Si el porcentaje de salud por tramo se aplica a todo el ingreso (lectura del texto) y el tope máximo del IBC.
- Votaciones de los arts. 33 y 34 de FOSFEC y actas de las eliminaciones reportadas.
- Lectura visual de los PDF (OCR): todas las cifras de la propuesta llevan el marcador.
- Revisión profesional (tributaria, laboral, administrativa) de todas las fichas.

## Pendiente de verificar en las fichas nuevas (queda abierto)

- Estado en el Senado del artículo 7 y votación nominal en la Cámara (105 a 52 es prensa). El estado derivado ya muestra la aprobación en comisiones porque el artículo 7 tiene versión en el texto aprobado en primer debate (correcciones en `content/changelog.json`).
- Preguntas constitucionales del artículo 7 (precisión, plazo, mayoría absoluta en cada cámara, materia de los decretos, autonomía de entidades, garantías laborales): están en la ficha como preguntas abiertas; no hay análisis externo (gremios, academia, Corte) que las respalde. No convertir en afirmaciones.
- Discrepancia de numeración "147" de Infobae (terminación por mutuo acuerdo) frente al artículo 147 de la DIAN en la ponencia de segundo debate (facultades).
- Reglas vigentes no leídas para el lado "Hoy": Decreto Ley 927 de 2023 y ET 586 (DIAN), Ley 226 de 1995 (enajenación), Ley 358 de 1997 y fondos especiales (regiones y fondos), Ley 1743 de 2014 cap. VIII (arancel), Ley 2155 de 2021 art. 19 (austeridad), UPC, Equipos Básicos de Salud, Ley 2381 de 2024 art. 76, ET 447, ET 437-6, Ley 788 de 2002 art. 50, régimen de alquiler turístico por plataformas, reglamento del FOSFEC.
- Valores de 2026 que no se leyeron: impuesto a cigarrillos (Ley 223 art. 211 actualizado), bebidas azucaradas (ET 513-4), carbono (Ley 1819 art. 222) y la nota transitoria 2026 del ET 512-3. Sin ellos no se puede decir cuánto suben.
- Lecturas de interpretación pendientes de revisión tributaria: efecto de la derogatoria del art. 161 num. 4 (computadores, celulares, nube, envíos hasta USD 200) y de la gasolina y el ACPM sobre el precio; no se afirma que suban o bajen.
- Votaciones: arts. 129, 131, 143 a 145, SIMPLE (82, 85, 87) y sanciones (138, 139) figuran en el bloque de 33 del Senado (noticia oficial sin acta); arts. 41 a 43 retirados y 44 pendiente en el Senado (prensa); arts. 16 y 17 aprobados en la Cámara (100 a 35, prensa). Los demás: sin voto reportado. Falta acta oficial de todo (D-026).
- Cotejo visual del OCR de AP1 y P2 en todos los artículos de las fichas nuevas, incluido si el art. 40 del texto aprobado trae el párrafo del 5% para licores artesanales.
- Motivo del alza de tarifas SIMPLE e ICA aplicable; corte exacto de los rangos actuales del ET 908.
- Páginas de AP1 de los arts. 12 a 15 (p. 12 frente a p. 13 del art. 11) y de los arts. 25 y 26 del radicado y de AP1: no verificadas. Los arts. 130 a 132 no se localizaron en la ponencia de primer debate.
- Los arts. 16 y 17 y varios de fondos y regiones están en la lista de normas orgánicas del art. 160: efecto sobre la votación, revisión jurídica pendiente.
- El perfil `ciudadano` ya es válido en el contrato, pero `src/lib/profiles.ts` (interfaz) aún no lo lista: lo hace la parte de UI.
- Revisión profesional (tributaria, laboral, administrativa, constitucional) de las 17 fichas.
