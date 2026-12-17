# Propuesta de implementación inicial

**Fecha:** 17-12-2026 · **Estado:** propuesta, pendiente de aprobación del fundador · **Decisiones asociadas:** D-013 a D-020 en `docs/11-decision-log.md`.

Este documento no añade contenido jurídico. Todo dato legal citado aquí ya está en `docs/03`, `docs/04`, `docs/05`, `docs/06` o `docs/14`.

## 1. Arquitectura

Sitio **estático por defecto** (Next.js App Router con `generateStaticParams` y export estático o SSG en Vercel/Cloudflare). No hay backend, base de datos, cuentas ni llamadas a IA en tiempo de ejecución en las fases 1 a 3.

```text
content/ (JSON + MDX en Git, revisado por PR)
   │  zod parse en build y en test  ── falla el build si algo no valida
   ▼
src/content/loader.ts  →  registro en memoria (proyectos, versiones, artículos, eventos, fuentes, claims)
   │
   ├─ src/domain/status/derive.ts     eventos → estado visible por cámara (función pura)
   ├─ src/domain/impacts/rules/*.ts   reglas deterministas por legislativeVersionId (función pura)
   ├─ src/domain/legal-paths/tree.ts  árbol de orientación (fase 3, función pura)
   ▼
app/ (páginas SSG) ── componentes cliente solo para wizard, diff y drawer de fuentes
```

Capas separadas, según CLAUDE.md: **contenido** (`content/`), **reglas** (`src/domain/`), **presentación** (`app/`, `src/ui/`), **documentos** (`src/drafts/`, fase 4, vacío por ahora).

El wizard calcula en el navegador; los inputs viven en estado de React, no en `localStorage`, URL ni analítica.

## 2. Contenido pre-generado y curado (sin IA en runtime)

Idea del fundador (D-013): el usuario "genera" pero en realidad recibe contenido que ya fue escrito, revisado y versionado. Funciona porque el espacio de resultados es finito:

| Qué "genera" el usuario | Cómo se pre-genera | Qué es dinámico |
|---|---|---|
| Ficha de impacto | MDX por tema y versión | nada |
| Resultado del wizard | Una plantilla de texto por **resultado de regla** (`eligible`, `not_eligible_individual_cap`, `needs_more_data`, ...) × versión | solo números calculados por la regla, insertados en *slots* tipados |
| Orientación de vías (fase 3) | Un texto por **hoja del árbol de decisión** | nada |
| Borrador jurídico (fase 4, no ahora) | Biblioteca de cláusulas por (disposición × norma constitucional × tipo de cargo), revisada por abogado | hechos que escribe el usuario, que nunca salen del navegador |

Reglas de este modelo:

1. **Enumeración explícita.** Cada regla declara su conjunto cerrado de `outcomeCode`. Un test verifica que cada `outcomeCode` tenga plantilla para cada versión donde la regla aplica. Sin plantilla, falla el build: no hay texto improvisado.
2. **Slots, no prosa libre.** Las plantillas solo interpolan valores tipados (`{jointIncomeSmlmv}`), formateados por código. Nada de texto del usuario en fases 1 a 3.
3. **Estado editorial por variante:** `draft` → `legal_review` → `published`, o `blocked_research_gap`. El build de producción solo incluye `published`. Una variante cuya base está en `docs/15-open-questions.md` queda `blocked_research_gap` y la UI muestra "aún no podemos explicar este caso con fuentes verificadas".
4. **Quién escribe:** Claude puede redactar borradores de variantes en el repo, pero **no es revisor**. `reviewedBy` debe ser una persona. Claude no rellena vacíos de investigación: si falta texto oficial o una votación verificada, la variante se marca bloqueada.
5. **Hash de dependencias.** Cada variante guarda los IDs y `contentHash` de las disposiciones y fuentes de que depende. Si una fuente o versión cambia, un test marca la variante como `stale` y la saca de `published` hasta nueva revisión (cubre T-09 y T-10).

Resultado: costo de API en runtime igual a cero, salida idéntica para entradas idénticas, y todo lo que ve el ciudadano pasó por revisión.

## 3. Estructura Next.js propuesta

```text
app/
  layout.tsx                       banner global "en trámite / no es ley" si aplica
  page.tsx                         /
  proyectos/[slug]/page.tsx
  proyectos/[slug]/articulos/[provisionId]/page.tsx   ?v=<versionId> y ?comparar=<versionId>
  temas/[slug]/page.tsx
  simulador/page.tsx               (fase 2)
  rutas-ciudadanas/page.tsx        (fase 1 informativo; árbol interactivo en fase 3)
  fuentes-y-metodologia/page.tsx
  glosario/page.tsx
  correcciones/page.tsx            bitácora pública de rectificaciones (F-10)
content/
  projects/pl-477-2026.json
  versions/pl-477-2026/*.json      una por LegislativeVersion, inmutables
  provisions/pl-477-2026/*.json    Provision + sus ProvisionVersion
  events/pl-477-2026.json
  sources/*.json
  claims/*.json
  topics/*.mdx                     fichas ciudadanas (frontmatter validado por Zod)
  outcomes/*.json                  plantillas de resultado del wizard (fase 2)
  glossary.json
  changelog.json
src/
  content/schema/*.ts              Zod
  content/loader.ts
  domain/status/  domain/impacts/  domain/legal-paths/
  ui/                              ProjectStatusBanner, StatusBadge, ImpactCard, VersionTimeline,
                                   ArticleDiffViewer, SourceDrawer, CertaintyLabel
  lib/format.ts                    COP, SMLMV, fechas es-CO
tests/
  unit/  contract/  e2e/  a11y/
```

MDX con `next-mdx-remote` o `@next/mdx` + frontmatter validado por Zod. No Contentlayer (sin mantenimiento activo).

## 4. Modelo de contenido versionado (Zod, borrador)

```ts
// Etiquetas comunes
export const Corporation = z.enum(["chamber", "senate", "joint_committees", "both", "na"]);
export const Certainty = z.enum([
  "official_text", "official_vote", "reported_vote",
  "secondary_analysis", "editorial_analysis", "illustrative_example",
]);
export const EditorialStatus = z.enum(["draft", "legal_review", "published", "blocked_research_gap", "stale"]);
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Id = z.string().regex(/^[a-z0-9-]+$/);

export const Source = z.object({
  id: Id,
  title: z.string(),
  publisher: z.string(),
  sourceType: z.enum(["constitution", "law", "decree", "gazette", "bill_text", "ponencia",
    "proposition", "minutes", "vote_record", "ruling", "official_page", "think_tank", "press"]),
  officiality: z.enum(["official", "secondary", "press"]),
  url: z.string().url(),
  publishedAt: IsoDate.optional(),
  accessedAt: IsoDate,
  documentHash: z.string().optional(),   // sha256 del PDF/HTML archivado
  notes: z.string().optional(),
});

export const Project = z.object({
  id: Id, slug: Id, title: z.string(), popularName: z.string().optional(),
  numberHouse: z.string(), numberSenate: z.string().optional(),
  billType: z.enum(["ordinary", "statutory", "organic", "constitutional_amendment", "other"]),
  introducedAt: IsoDate, author: z.string(), legislature: z.string().optional(),
  summary: z.string(), sourceIds: z.array(Id).min(1),
  researchCutoff: IsoDate,
});

export const VersionStage = z.enum([
  "filed", "first_debate_ponencia", "first_debate_approved",
  "second_debate_ponencia", "second_debate_alternative_ponencia",
  "plenary_approved", "conciliation", "sanctioned", "officially_published",
]);

// Inmutable: corregir = nueva revisión + changelog
export const LegislativeVersion = z.object({
  id: Id, projectId: Id, name: z.string(),
  stage: VersionStage, corporation: Corporation,
  isMajority: z.boolean(),                 // false para ponencia alternativa
  documentSourceId: Id, publishedAt: IsoDate.optional(),
  articleCount: z.number().int().optional(),
  contentHash: z.string().optional(), verifiedAt: IsoDate,
  certainty: Certainty,
});

// Disposición estable a través de versiones (la numeración cambia)
export const Provision = z.object({
  id: Id, projectId: Id, topicIds: z.array(Id), label: z.string(),
});

export const ProvisionVersion = z.object({
  id: Id, provisionId: Id, legislativeVersionId: Id,
  articleNumber: z.string(),               // "7", "32", "22"
  heading: z.string().optional(),
  fullText: z.string().nullable(),         // null = texto aún no transcrito de fuente oficial
  plainSummary: z.string().optional(),
  changesFromPrevious: z.string().optional(),
  sourceId: Id, sourceLocator: z.string().optional(),   // página, folio
  verificationStatus: z.enum(["verified", "pending", "discrepancy"]),
  editorialStatus: EditorialStatus,
});

export const EventType = z.enum([
  "filed", "ponencia_filed", "approved", "rejected", "deleted_by_proposition",
  "modified_by_proposition", "archive_ponencia_denied", "sent_to_conciliation",
  "sanctioned", "published", "session_convened",
]);

export const LegislativeEvent = z.object({
  id: Id, projectId: Id,
  provisionId: Id.optional(),              // vacío = evento del proyecto completo
  provisionVersionId: Id.optional(),
  date: IsoDate, corporation: Corporation, eventType: EventType,
  voteYes: z.number().int().optional(), voteNo: z.number().int().optional(),
  abstentions: z.number().int().optional(),
  certainty: Certainty,                    // reported_vote hasta tener acta
  sourceIds: z.array(Id).min(1),
  supersedesEventId: Id.optional(),        // rectificación sin borrar historia (T-10)
  discrepancyNote: z.string().optional(),
});

export const Claim = z.object({
  id: Id, text: z.string(),
  claimType: z.enum(["fact", "calculation", "interpretation", "hypothesis"]),
  certainty: Certainty, sourceIds: z.array(Id).min(1),
  provisionVersionIds: z.array(Id).default([]),
  lastVerifiedAt: IsoDate, reviewer: z.string().optional(),
  editorialStatus: EditorialStatus,
});
```

**Estado visible derivado, nunca almacenado:** `deriveProvisionStatus(provisionId, events)` devuelve `{ chamber: ..., senate: ..., pending: ["senate", "conciliation", "sanction", ...] }`. El badge siempre se arma con cámara + fecha + versión + qué falta (regla de `docs/03`). `in_force` solo existe si hay eventos `sanctioned` y `published` con certeza `official_*`; además requiere un campo de vigencia explícito que hoy no modelamos porque no hay ley.

Un test de contrato exige: todo `id` referenciado existe; toda `ProvisionVersion` `published` tiene `fullText` no nulo; ningún `Claim` `published` sin revisor humano.

## 5. Plan por etapas

**Etapa 0. Andamiaje (sin contenido legal nuevo).** Next.js + TS estricto + Tailwind + Zod + Vitest + Playwright + axe. Esquemas Zod, loader, `deriveProvisionStatus` con tests, CI que valida contenido. Criterio: `pnpm build && pnpm test` verde con contenido de ejemplo marcado `illustrative_example`.

**Etapa 1. Migración del contenido ya documentado.** Pasar a JSON solo lo que ya está en `docs/03`, `05`, `14`: proyecto, versiones conocidas (radicado 106 arts., ponencia 1er debate 152, aprobado 1er debate 161, ponencia 2º debate 161, ponencia alternativa), fuentes 1 a 25, eventos del 16 y 17 de diciembre con `reported_vote`. `fullText: null` en todos los artículos hasta transcribir del PDF oficial. Criterio: cada evento tiene fuente; las discrepancias de `docs/03` aparecen como `discrepancyNote`.

**Etapa 2. Páginas informativas.** Home con banner de estado, ficha de proyecto con `VersionTimeline`, páginas de tema para art. 7 y cajas (las dos con análisis existente), `SourceDrawer`, fuentes y metodología, glosario, rutas ciudadanas en modo **solo lectura** (contenido de `docs/06`). Criterio: aceptación de Fase 1 de `docs/12` y axe sin violaciones serias.

**Etapa 3. Vista de artículo y comparador.** Se habilita por disposición solo cuando su `fullText` se transcribió de fuente oficial y alguien lo revisó. Diff por palabra entre versiones de la misma `provisionId`, sin fusionar cámaras (F-03).

**Etapa 4. Wizard, primera regla.** Solo la regla de cuota monetaria (umbrales 2 / 3 SMLMV y 96 horas), porque es la única con fórmula documentada. Queda en `blocked_research_gap` mientras falten la regla vigente (pregunta abierta 8) y el valor oficial del SMLMV a usar. Tests T-06, T-07, T-08, T-09.

**Fuera de este plan:** árbol interactivo de vías (fase 3), generador de borradores (fase 4), cualquier llamada a IA.

## 6. Lo que el código no puede resolver

Estas tareas son editoriales y bloquean la publicación, no el desarrollo: transcribir textos oficiales de los artículos, conciliar votaciones con actas, revisión de abogado, valor del SMLMV y regla vigente de cuota monetaria. El código se construye para que esos vacíos se vean en la interfaz en vez de taparse.
