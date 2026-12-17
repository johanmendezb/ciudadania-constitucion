# Contenido en lenguaje claro (corte 17-12-2026)

## Qué cambió

- El proyecto de demostración salió de `content/`: ahora vive en `tests/fixtures/ejemplo/` (mismo cargador, sin la palabra "ficticio"). `grep -ri ficticio content/` no devuelve nada. Los tests de contenido lo cargan desde esa ruta (`tests/contract/content.test.ts`). Los e2e (`tests/e2e/site.spec.ts`, `stage2.spec.ts`) y `src/ui/ProjectStatusBanner.tsx` aún mencionan el ejemplo: los toca la parte de UI.
- El frontmatter de las fichas (`src/content/schema/topic.ts`) suma `question`, `summary` (máx. 45 palabras), `profiles`, `whoIsAffected`, `whoIsNot`, `examples`, `notMeaning` y `pending`. El contrato se valida en `tests/contract/topics.test.ts`: mínimo 2 ejemplos por ficha (máx. 4), `sourceId` existente, marcador OCR obligatorio cuando una base `texto-ocr` trae cifras, sin pesos, sin la palabra "ficticio".
- Las 6 fichas se reescribieron con título de resultado, cuerpo en 5 secciones (En pocas palabras, Ejemplos, Cómo va en el Congreso, Lo que no significa, Para profundizar) y personas reconocibles. El estado y el texto oficial los muestra la UI, no el cuerpo.

## Reglas de los ejemplos

Montos solo en SMLMV o UVT. Toda cuenta va paso a paso en `calculation`. Si la regla de hoy no está en las fuentes, `today` empieza con "Regla actual: pendiente de verificar en la ley vigente" (el contrato lo exige mientras no haya fuente primaria de la ley vigente).

## Ejemplos, fuente y base

Todos usan la ponencia de segundo debate (PDF oficial, leída por OCR), base `texto-ocr`, con el marcador en `proposal`. Ninguno usa base `prensa`.

| Ficha | Ejemplo | Disposición | Regla de hoy |
|---|---|---|---|
| Renta | Andrés (1.000 UVT: 25,2 UVT) | renta-et-241-tabla-seg | pendiente |
| Renta | Laura (no declara) | renta-et-592-declarantes-seg | pendiente |
| Renta | Sofía (tope 630 UVT) | renta-et-206-num-10-seg | pendiente; la exposición de motivos dice 790 UVT |
| Renta | Camila (dividendos 500 UVT: 20 UVT) | renta-et-242-dividendos-seg | pendiente |
| Aportes | Panadería, 8 empleados | aportes-et-114-1-seg | pendiente; exposición de motivos dice hasta 10 SMLMV |
| Aportes | Estudio, empleado de 5 SMLMV (0,50 SMLMV al mes) | aportes-et-114-1-seg | pendiente; ídem |
| Aportes | Jairo, 3 empleados | aportes-et-114-1-seg | pendiente |
| Aportes | Rosa, 7 empleados | aportes-et-114-1-seg | pendiente |
| Salud | Laura, 1,5 SMLMV (4%) | salud-ley-100-art-204-seg | pendiente; exposición dice 4% |
| Salud | Camilo, 4,5 SMLMV (6%, +0,09 SMLMV) | salud-ley-100-art-204-seg | pendiente; exposición dice 4% |
| Salud | Sandra, independiente (IBC 3,2 SMLMV, 13%) | salud-ley-100-art-204-seg | pendiente; exposición dice 12,5% sobre 40% |
| Sobretasa | Empresa de 40.000 UVT (+2.000 UVT) | sobretasa-et-240-seg | pendiente |
| Sobretasa | Panadería (500 UVT, no aplica) | sobretasa-et-240-seg | pendiente |
| Sobretasa | Banco de 130.000 UVT (+6.500 UVT) | sobretasa-et-240-seg | pendiente; radicado: la sobretasa ya existe |
| Cajas | Mónica (cumple topes de art. 37) | cajas-art-37-seg | pendiente |
| Cajas | Julián (3,3 SMLMV, no cumple) | cajas-art-37-seg | pendiente |
| Cajas | Empresa con nómina de 100 SMLMV (0,5 a salud) | cajas-adres-seg | pendiente |
| Cajas | Ana, cesante (arts. 33 y 34) | fosfec-art-33-seg | pendiente |
| Art. 7 | Pedro, contratista | art-7-seg | pendiente |
| Art. 7 | Marta, carrera administrativa | art-7-seg | pendiente |
| Art. 7 | Héctor, a dos años de pensión | art-7-seg | pendiente |
| Art. 7 | Andrés, Fuerza Pública | art-7-seg | pendiente |

Las cajas reflejan que, según prensa y sin acta, los arts. 32 y 37 a 39 fueron eliminados en ambas cámaras; los arts. 33 y 34 de FOSFEC no figuran en esas listas y no están verificados.

## Pendiente de verificar (queda abierto)

- La regla actual de los 22 ejemplos: falta el texto vigente del Estatuto Tributario, de la Ley 100 de 1993 y de la Ley 789 de 2002. Las cifras de hoy que aparecen vienen de la exposición de motivos del radicado (no es la ley) y están rotuladas así.
- Valor de la UVT y del SMLMV de 2026 y 2027: no hay fuente, por eso no hay pesos.
- Lectura visual de los PDF (OCR): todas las cifras citadas llevan el marcador.
- Lectura de que la sobretasa de 5 puntos se aplica a toda la renta líquida gravable (no solo al exceso): revisión tributaria.
- Si el porcentaje de salud por tramo se aplica a todo el ingreso (lectura del texto) y el tope máximo del IBC.
- Votaciones de los arts. 33 y 34 de FOSFEC y actas de las eliminaciones reportadas.
- Contenido del art. 44 de la Ley 909 de 2004 y reglamentación de las protecciones del art. 7.
- Revisión profesional (tributaria, laboral, administrativa) de todas las fichas.
