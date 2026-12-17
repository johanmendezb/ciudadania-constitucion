# Modelo de dominio y contenido

## Entidades

### `Project`
- `id`, `slug`, `title`, `numberHouse`, `numberSenate`, `legislature`, `ordinaryOrStatutory`, `introducedAt`, `author`, `summary`.

### `LegislativeVersion`
- `id`, `projectId`, `name`, `stage`, `corporation`, `documentSourceId`, `publishedAt`, `effectiveAt` (nullable), `status`, `contentHash`, `verifiedAt`.
- `stage`: `filed`, `first_debate_ponencia`, `first_debate_approved`, `second_debate_ponencia`, `plenary_approved`, `conciliation`, `sanctioned`, `officially_published`, `in_force`.
- `corporation`: `chamber`, `senate`, `joint_committees`, `both`, `na`.

### `ProvisionVersion`
- `id`, `projectId`, `legislativeVersionId`, `articleNumber`, `heading`, `fullText`, `plainSummary`, `changesFromPrevious`, `deleted`, `sourceLocator`, `verificationStatus`.

### `LegislativeEvent`
- `id`, `projectId`, `provisionVersionId?`, `dateTime`, `corporation`, `eventType`, `voteYes?`, `voteNo?`, `abstentions?`, `sourceId`, `notes`.

### `ImpactCard`
- `id`, `title`, `plainLanguageSummary`, `affectedProfiles[]`, `notNecessarilyAffected[]`, `certainty`, `provisionVersionIds[]`, `exampleIds[]`, `publishedStatus`, `reviewedBy`, `reviewedAt`.

### `ImpactRule`
- `id`, `versionId`, `profile`, `inputSchema`, `logicVersion`, `effectiveDate`, `conditions`, `formula`, `outputExplanation`, `sourceIds[]`, `tests[]`.

### `Source`
- `id`, `title`, `publisher`, `sourceType`, `url`, `publishedAt?`, `accessedAt`, `officiality`, `documentHash?`, `pageOrLine?`, `supportsClaimIds[]`, `notes`.

### `Claim`
- `id`, `text`, `claimType` (`fact`, `calculation`, `interpretation`, `hypothesis`), `certainty`, `sourceIds[]`, `lastVerifiedAt`, `reviewer`.

### `LegalIssue`
- `id`, `title`, `constitutionalArticles[]`, `plainExplanation`, `elementsToProve[]`, `counterArguments[]`, `sourceIds[]`, `enabled`.

### `LegalDraftTemplate`
- `id`, `routeType` (`tutela`, `public_action`, `petition`, `comment`), `applicabilityGate`, `sections[]`, `requiredFacts[]`, `sourceRequirements[]`, `version`.

## Estado por corporación

No usar `approved: boolean` como único estado. El mismo artículo puede:
- no existir en una versión;
- ser aprobado por comisión;
- pasar en una cámara;
- ser retirado en la otra;
- requerir conciliación;
- ser modificado antes de sanción.

Representar eventos individuales y derivar el estado visible a partir de ellos. Mantener texto y estado de Cámara y Senado separados.

## Etiquetas de certeza

- `official_text`: texto fuente oficial consultado.
- `official_vote`: votación acreditada por acta/video/registro oficial.
- `reported_vote`: votación reportada por medio confiable, pendiente de acta oficial.
- `secondary_analysis`: interpretación elaborada por una entidad externa.
- `editorial_analysis`: análisis de la plataforma revisado.
- `illustrative_example`: ejemplo didáctico, no dato real.

## Versioning

Cada cambio legislativo crea una versión inmutable. No sobrescribir una versión histórica. Las correcciones editoriales crean una nueva revisión y una entrada en `changeLog`. Cada regla de impacto apunta a `LegislativeVersion` específica; nunca reutilizar la misma fórmula sobre una versión distinta sin revisar y recalcular sus tests.
