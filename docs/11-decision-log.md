# Decision Log

Este registro conserva las decisiones de producto y las ideas explícitas del chat. Las decisiones técnicas aún no acordadas se marcan como propuestas, no como decisiones tomadas por el fundador.

| ID | Fecha | Decisión / idea | Estado | Justificación / consecuencias |
|---|---|---|---|---|
| D-001 | 17-12-2026 | Producto ciudadano para explicar normas y reformas en lenguaje sencillo. | Aceptada como visión | Priorizar comprensión pública, ejemplos y texto legal fuente. |
| D-002 | 17-12-2026 | Resumen de impactos destacados primero; artículo exacto bajo demanda. | Aceptada | Progressive disclosure: lectura simple sin perder rigor. |
| D-003 | 17-12-2026 | Wizard para que la persona identifique trabajo, salario, empresa pequeña y su caso. | Aceptada como requisito | Resultados personalizados, con preguntas mínimas. |
| D-004 | 17-12-2026 | Orientar si puede existir una cuestión constitucional y ayudar a redactar. | Aceptada con guardrails | No diagnosticar automáticamente una violación. |
| D-005 | 17-12-2026 | Diferenciar borrador de tutela y acción pública de inconstitucionalidad. | Aceptada | Son mecanismos con objeto y requisitos diferentes. |
| D-006 | 17-12-2026 | La plataforma ayuda a preparar y presentar al usuario el canal para radicar, pero no presenta automáticamente. | Propuesta de seguridad | Evita representación y riesgos de presentación sin control humano. |
| D-007 | 17-12-2026 | Hacer énfasis ciudadano en que no se necesita una tutela para ejercer acción pública. | Aceptada con ajuste de precisión | La acción pública se dirige contra normas demandables, no cualquier proyecto en trámite. |
| D-008 | 17-12-2026 | Profundizar el artículo 7 y evaluar correctamente si afecta instituciones, incluida la JEP. | Aceptada | El análisis debe respetar rango constitucional/estatutario y límites del art. 150.10. |
| D-009 | 17-12-2026 | Revisar impactos en cajas de compensación y no perder medidas conexas. | Aceptada | Separar aporte a ADRES, cuota monetaria, administración y FOSFEC. |
| D-010 | 17-12-2026 | Stack sugerido Next.js/React/TypeScript con contenido versionado. | Propuesta técnica | Reduce complejidad, aprovecha experiencia del fundador y facilita despliegue. |
| D-011 | 17-12-2026 | No almacenar datos personales del wizard por defecto. | Propuesta de privacidad | Permite empezar sin cuentas, backend o base de datos. |
| D-012 | 17-12-2026 | Reglas de impacto deterministas; IA solo para asistencia documental opcional. | Propuesta técnica/editorial | Evita alucinaciones en cálculos y estado jurídico. |
| D-013 | 17-12-2026 | Pre-generar y curar todo el contenido que el usuario "genera": cero llamadas a IA en runtime. Idea del fundador. | Aceptada como dirección (idea del fundador); mecanismo propuesto | Alternativas: IA en runtime con caché; IA en runtime sin caché. Se elige contenido finito por versión, plantillas por `outcomeCode` y por hoja del árbol, con slots tipados. Consecuencias: costo de API cero, salidas reproducibles, todo revisado antes de publicar; exige enumerar variantes y un test de cobertura. Ver `docs/17` §2. |
| D-014 | 17-12-2026 | Estado editorial por variante: draft / legal_review / published / blocked_research_gap / stale. Claude redacta, una persona revisa. | Aceptada por el fundador (17-12-2026) | Alternativa: publicar con disclaimer. Rechazada por CLAUDE.md regla 1. Los vacíos de `docs/15` se muestran como "sin fuente verificada", no se rellenan. |
| D-015 | 17-12-2026 | Sitio estático (SSG), sin backend ni BD en fases 1 a 3. | Aceptada por el fundador (17-12-2026) | Alternativa: API + BD. Innecesaria sin cuentas ni IA en runtime. Refuerza D-011. |
| D-016 | 17-12-2026 | Rutas: `/proyectos/[slug]/articulos/[provisionId]?v=` y `/rutas-ciudadanas`. | Aceptada por el fundador (17-12-2026) | Resuelve contradicción entre `docs/07` (`articulo/[version]/[number]`, `rutas-juridicas`) y `docs/09`. Se usa `provisionId` estable porque la numeración cambia entre versiones (`docs/13`). |
| D-017 | 17-12-2026 | Añadir entidad `Provision` estable y `supersedesEventId`/`discrepancyNote` en eventos; estado visible siempre derivado. | Aceptada por el fundador (17-12-2026) | `docs/08` no tenía `provisionId` aunque `docs/13` lo exige; permite rectificar sin borrar historial (T-10). |
| D-018 | 17-12-2026 | Una sola taxonomía de certeza (`Certainty` de `docs/08`) y `claimType` aparte; las etiquetas de PRD F-02 se vuelven textos de UI mapeados. | Aceptada por el fundador (17-12-2026) | Había tres listas distintas (PRD F-02, `docs/08` certeza, `docs/08` claimType). |
| D-019 | 17-12-2026 | MDX con `next-mdx-remote`/`@next/mdx` y frontmatter Zod, no Contentlayer. | Aceptada por el fundador (17-12-2026) | Contentlayer sin mantenimiento activo. |
| D-020 | 17-12-2026 | Primera regla del wizard: solo cuota monetaria, bloqueada hasta tener regla vigente y SMLMV oficial. | Aceptada por el fundador (17-12-2026) | Es la única fórmula documentada; el resto de temas no tiene variables suficientes (`docs/07` §6). |
| D-021 | 17-12-2026 | Hosting en Railway (proyecto vacío creado por el fundador; `RAILWAY_TOKEN` en `.env`, nunca en Git). El build estático se sirve con un servidor estático mínimo en un contenedor. | Aceptada por el fundador | Sustituye la sugerencia de Vercel/Cloudflare Pages de `docs/07`. Consecuencia: hace falta `Dockerfile` o config de Nixpacks. No se publica URL pública hasta que exista contenido revisado (CLAUDE.md regla 1). |
| D-022 | 17-12-2026 | `Project` lleva `editorialStatus` (por defecto `draft`); sin proyectos publicados, el build genera una página de estado vacío `sin-contenido-publicado`. | Aceptada en etapa 0 (técnica, menor) | Alternativa: publicar proyectos sin estado editorial, lo que expondría el ejemplo ficticio. Necesaria porque `output: "export"` falla con `generateStaticParams` vacío. Afecta `docs/17` §4. |
| D-023 | 17-12-2026 | Supuestos provisionales de `deriveProvisionStatus`: un evento `approved` con corporación `both` se cuenta como conciliación resuelta, y la disposición hereda los eventos `sanctioned`/`published` del proyecto. | Propuesta, revisar con contenido real | Debe validarse con un abogado: un artículo puede caer en conciliación o ser objetado antes de la sanción. Ver `docs/18-stage-0-status.md`. |

## Prompts originales a preservar

Ver `docs/16-prompts.md`. No se añadieron prompts inventados. Las decisiones técnicas D-010 a D-012 son recomendaciones de esta documentación, no instrucciones originales del fundador. D-014 a D-020 fueron propuestas por Claude y aceptadas por el fundador el 17-12-2026. D-013 y D-021 son ideas del fundador.

## Registro futuro

Cada entrada futura debe incluir fecha, contexto, alternativas consideradas, decisión, estado (propuesta/aceptada/rechazada), consecuencias y documentos afectados.
