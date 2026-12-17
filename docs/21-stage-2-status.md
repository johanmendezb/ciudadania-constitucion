# Etapa 2: correcciones, esquema y páginas informativas

**Fecha:** 17-12-2026 · Rama `etapa-2`. Todo sigue en `editorialStatus: draft`: la compilación de producción no genera páginas del proyecto ni de las fichas; la vista previa (`CONTENT_MODE=preview`) sí.

## Fase 1: corrección de `docs/03`

Según `docs/20` (secciones 3 y 5): votaciones del Senado fechadas en la noche del 16-12 (reportadas el 17), eliminación de los 13 artículos "a pupitrazo" sin registro nominal esperado, conteo de eliminaciones de la Cámara como discrepancia abierta (Infobae: 4; La Silla Vacía añade el medio punto de ADRES 133 a 0; no se resuelve), y cada número de artículo con su versión, con el aviso de que el art. 22 de la ponencia de segundo debate no es el art. 22 del radicado. Nota fechada "Corrección 17-12-2026" al inicio. Lo que viene solo de prensa queda marcado como tal.

## Fase 2: esquema (D-024)

- `Certainty` admite `official_record` ("Hecho oficial (no es votación)"); `deriveStatusFromEvents` no lo cuenta para `inForce`.
- `LegislativeVersion`: `gazetteRef` y `notes` opcionales. `LegislativeEvent`: `endDate` opcional con `refine` (>= `date`).
- Contenido: primer debate del 2026-12-03 al 2026-12-04; convocatoria y negación del archivo como `official_record`; radicado con "Gaceta 1717 de 2026"; las salvedades de `docs/19` pasaron a `notes` de las cinco versiones.
- Decisión D-024 registrada en `docs/11-decision-log.md`.

## Fase 3: páginas

- Fichas `content/topics/*.mdx` (frontmatter validado con Zod en `src/content/schema/topic.ts`, carga en `src/content/topics.ts`, render con `next-mdx-remote`): `articulo-7-facultades-extraordinarias` y `cajas-de-compensacion`, con las siete partes de `docs/09`. El estado y el texto del artículo salen de componentes (`src/ui/topic-mdx.tsx`), no se escriben a mano.
- Páginas: `/temas/[slug]`, `/rutas-ciudadanas` (de `content/legal-paths.json`, a su vez de `docs/06`), `/glosario` (de `content/glossary.json`) e Inicio con tres accesos y enlaces a las fichas.
- Rutas ciudadanas y glosario son educación general, no hechos del proyecto, pero quedan tras la misma puerta de vista previa por ahora: en producción muestran "Contenido no disponible" y no aparecen en la navegación.
- Todas las páginas muestran el corte de la investigación y "No es ley vigente" mientras ningún proyecto esté vigente (aviso global, `src/ui/ProjectStatusBanner.tsx`).

## Archivos principales

`docs/03`, `docs/11`, `docs/19`, `src/content/schema/*`, `src/content/topics.ts`, `src/domain/status/derive.ts`, `src/lib/labels.ts`, `src/lib/mode.ts`, `src/ui/*`, `app/page.tsx`, `app/layout.tsx`, `app/temas`, `app/rutas-ciudadanas`, `app/glosario`, `content/topics`, `content/legal-paths.json`, `content/glossary.json`, `content/events`, `content/versions`. Pruebas: `tests/unit/schema.test.ts`, `tests/unit/derive.test.ts`, `tests/contract/topics.test.ts`, `tests/contract/content.test.ts`, `tests/e2e/stage2.spec.ts`, `tests/e2e/site.spec.ts`.

## Decisiones tomadas en esta etapa

- Dependencias nuevas: `next-mdx-remote` y `gray-matter` (D-019).
- Siglas sin expandir (SMLMV, ADRES, FOSFEC, FOVIS, FONIÑEZ, PAE): ningún documento del proyecto las expande y no se inventó la expansión. El glosario lo avisa.
- Glosario: 14 términos pedidos; "conciliación" y "sanción" quedan marcados como omitidos porque los documentos no los definen.
- La certeza de las fichas es `editorial_analysis`, pero la página dice que son borradores sin revisión humana (la etiqueta "Análisis editorial revisado" no se muestra en ellas).
- La prueba de "Aprobado" revisa la palabra con mayúscula inicial y exige Cámara, Senado o comisiones en un margen de 150 caracteres.
- "Simula tu caso" aparece como botón deshabilitado: el simulador no existe.

## Pendiente

- Expansión oficial de las siglas y definiciones de conciliación, sanción, plenaria con fuente.
- Revisión humana y jurídica de las fichas (siguen en `draft`).
- Transcribir los textos oficiales; verificar el art. 22 del radicado contra el PDF y ANIF.
- Tabla de votaciones por artículo y cámara con fuente (acta, Gaceta o prensa); resolver el conteo de la Cámara.
- Fichas de los temas de `docs/20` §4 (renta de personas naturales, aportes y cotización a salud, sobretasa de renta).
- Decidir cuándo abrir rutas ciudadanas y glosario a producción.
