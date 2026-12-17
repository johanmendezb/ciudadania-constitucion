# Tech Specs — arquitectura propuesta

## 1. Principios

- Frontend-first, estático siempre que sea posible.
- Datos y contenido normativo versionados en Git.
- Reglas de cálculo deterministas, independientes de IA.
- Proveedor de IA intercambiable y no obligatorio para el MVP.
- Sin cuentas ni persistencia de perfil en la primera versión.
- Preparar contenido para actualización rápida durante debates.

## 2. Stack recomendado

- **Next.js App Router + React + TypeScript**.
- Tailwind CSS y componentes accesibles (Radix/shadcn como base opcional).
- Zod para validación de datos y contratos.
- Contentlayer/MDX o carga de Markdown/JSON local; no introducir CMS remoto inicialmente.
- Vitest para reglas unitarias; Playwright para e2e; axe-core para checks básicos de accesibilidad.
- Hosting estático/híbrido (p. ej., Vercel o Cloudflare Pages) con deploy previews.
- Persistencia: ninguna para perfiles en MVP. Si se necesita feedback, usar servicio separado sin incluir inputs personales.

## 3. Arquitectura lógica

```text
app/
  (public)/
    page.tsx
    proyectos/[slug]/page.tsx
    temas/[slug]/page.tsx
    articulo/[version]/[number]/page.tsx
    simulador/page.tsx
    rutas-juridicas/page.tsx
  api/
    draft/route.ts              # fase 3, solo después de revisión legal
content/
  projects/*.json
  provisions/*.json
  impact-cards/*.mdx
  sources/*.json
src/
  domain/
    legislation/
    impacts/
    legal-paths/
  calculators/
  validation/
  ui/
  services/
  tests/
```

Flujo datos: contenido versionado -> validación Zod en build/test -> lectura por páginas -> regla determinista -> resultado con trazabilidad. Un endpoint de IA posterior recibe solo contexto necesario y consentimiento expreso; nunca sirve como fuente factual.

## 4. Componentes principales

- `ProjectStatusBanner`: etapa, corporación, fecha y advertencia si el proyecto no es ley.
- `ImpactCard`: resumen, población afectada, certeza y CTA “ver artículo”.
- `VersionTimeline`: radicado / ponencia / comisión / plenarias / conciliación / sanción / publicación.
- `ArticleDiffViewer`: comparación lado a lado.
- `ScenarioWizard`: preguntas ramificadas y progreso.
- `ImpactResult`: resultado, fórmula, supuestos, escenario actual vs. propuesto.
- `SourceDrawer`: fuente, fecha, página/folio, enlace.
- `LegalPathChooser`: orientador tutela / acción pública / participación.
- `DraftReview`: borrador editable, fuentes, datos faltantes y checklist.

## 5. Datos y servicios

`LegislationRepository` carga proyectos, versiones, artículos y eventos de estado. `ImpactEngine` ejecuta reglas por IDs versionados. `LegalPathEvaluator` aplica condiciones de orientación simples y produce “posible ruta / información insuficiente / no parece la vía adecuada”, nunca un veredicto. `DraftComposer` crea documento base desde plantillas; IA opcional se limita a transformar hechos aportados y conectar fuentes ya verificadas.

## 6. Motor de reglas

Las reglas deben ser funciones puras:

```ts
export type ImpactInput = {
  profile: "employee" | "independent" | "employer" | "public_contractor" | "caja_member"
  monthlyIncomeCop?: number
  spouseMonthlyIncomeCop?: number
  hoursWorkedMonthly?: number
  employeeCount?: number
  payrollCop?: number
}

export type ImpactResult = {
  status: "calculable" | "needs_more_data" | "not_applicable" | "not_in_force"
  currentScenario?: Record<string, number | string | boolean>
  proposalScenario?: Record<string, number | string | boolean>
  explanation: string[]
  assumptions: string[]
  sourceIds: string[]
  legislationVersionId: string
}
```

No incluir lógica fiscal basada en “salario aproximado” si hacen falta deducciones, renta líquida gravable, ingresos no laborales, residencia fiscal, patrimonio u otras variables. En ese caso devolver `needs_more_data`.

## 7. Flujo IA (fase 3)

- El usuario elige “generar borrador”.
- Se muestra aviso de privacidad y resumen de datos que serán enviados.
- Se aplica un gate de procedencia local.
- Se compone un paquete de contexto solo con artículos y citas aprobadas.
- El modelo devuelve JSON estructurado: facts, legalIssues, argumentDraft, missingFacts, citations.
- Validación de esquema y lista blanca de fuentes.
- Rechazar referencias no presentes en el registry.
- Usuario revisa/edita; descarga PDF/DOCX/MD.

Nunca permitir que el modelo invente artículos, fallos, citas o enlaces. Si la evidencia es insuficiente, la respuesta debe ser “no hay base suficiente para generar este cargo”.

## 8. Seguridad

- HTTPS y Content Security Policy.
- Variables de entorno y API keys solo del lado servidor.
- Rate limiting para endpoints de generación.
- Validación de entrada y sanitización de Markdown/HTML.
- Protección CSRF en endpoints stateful.
- Logs sin salarios, nombres ni datos sensibles.
- No guardar el cuestionario, historial o borradores sin consentimiento separado.
- Si en fase futura hay cuentas: acceso, retención, exportación y eliminación claros.

## 9. Observabilidad

Medir errores técnicos y uso agregado, no perfilar personas. No registrar campos de wizard en analytics. Eventos permitidos: page_view agregado, wizard_started, wizard_completed, source_opened, draft_exported, feedback_submitted. Configurar opt-out y política de cookies si corresponde.

## 10. Test strategy

- Unit: todas las fórmulas, umbrales, rangos, moneda y vigencia.
- Contract: JSON de contenido contra Zod.
- E2E: versión de proyecto, comparador, wizard y gate jurídico.
- Accessibility: navegación teclado, foco, contraste, labels, landmarks.
- Regression: cambios en fuente o artículo no deben modificar resultados de otra versión.
