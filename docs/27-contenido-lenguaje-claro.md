# Contenido en lenguaje claro (corte 17-12-2026)

## Qué cambió

- El proyecto de demostración salió de `content/`: ahora vive en `tests/fixtures/ejemplo/` (mismo cargador, sin la palabra "ficticio"). `grep -ri ficticio content/` no devuelve nada. Los tests de contenido lo cargan desde esa ruta (`tests/contract/content.test.ts`). Los e2e (`tests/e2e/site.spec.ts`, `stage2.spec.ts`) y `src/ui/ProjectStatusBanner.tsx` aún mencionan el ejemplo: los toca la parte de UI.
- El frontmatter de las fichas (`src/content/schema/topic.ts`) suma `question`, `summary` (máx. 45 palabras), `profiles`, `whoIsAffected`, `whoIsNot`, `examples`, `notMeaning` y `pending`. El contrato se valida en `tests/contract/topics.test.ts`: mínimo 2 ejemplos por ficha (máx. 4), `sourceId` existente, marcador OCR obligatorio cuando una base `texto-ocr` trae cifras, sin pesos, sin la palabra "ficticio".
- Las 6 fichas se reescribieron con título de resultado, cuerpo en 5 secciones (En pocas palabras, Ejemplos, Cómo va en el Congreso, Lo que no significa, Para profundizar) y personas reconocibles. El estado y el texto oficial los muestra la UI, no el cuerpo.

## Reglas de los ejemplos

Las cantidades se escriben en SMLMV o UVT; los pesos nunca van en el contenido. La tarjeta los calcula en código a partir del campo estructurado `amounts` (`src/lib/units.ts`: SMLMV 2026 $1.750.905, Decreto 1469 de 2025; UVT 2026 $52.374, Resolución DIAN 000238 de 2025) y los muestra como "En pesos de 2026" (D-032). Toda cuenta va paso a paso en `calculation`. El lado "Hoy" cita la ley vigente con `todaySourceId` (se ve en la sección Fuente); si falta una parte, `today` dice "pendiente de verificar" solo para esa parte, y sin `todaySourceId` el contrato exige esa frase. La base `texto-ocr` y el marcador de OCR se mantienen en el lado de la propuesta. Fuente de las reglas vigentes: `research/2026-12-17-reglas-vigentes.md`.

## Ejemplos, fuente y base

Todos usan la ponencia de segundo debate (PDF oficial, leída por OCR), base `texto-ocr`, con el marcador en `proposal`. Ninguno usa base `prensa`.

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
| Art. 7 | Pedro, contratista | Ley 80 de 1993 art. 32 (Senado) | parcial: regla general; jurisprudencia no leída |
| Art. 7 | Marta, carrera administrativa | Ley 909 de 2004 art. 44 (Senado) | completo |
| Art. 7 | Héctor, a dos años de pensión | Ley 790 de 2002 art. 12 (Senado) | parcial: regla de 2002, no permanente |
| Art. 7 | Andrés, Fuerza Pública | ninguna | pendiente: sin regla vigente encontrada |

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
