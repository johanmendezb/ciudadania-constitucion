# Etapa 0: estado del andamiaje técnico

**Fecha:** 17-12-2026 · Sin contenido jurídico real. Todo el contenido de `content/` es ficticio (`ejemplo-ficticio`, certeza `illustrative_example`, títulos con el prefijo "[EJEMPLO FICTICIO]").

## Qué se construyó

- Next.js 15.5.31 (App Router) con exportación estática (`output: "export"`, D-015), TypeScript estricto, Tailwind CSS v4 y ESLint, en la raíz del repositorio. Idioma `es-CO`.
- Esquemas Zod de `docs/17` §4, más `glossary` y `changelog`, con tipos inferidos.
- Cargador de contenido con comprobaciones de integridad referencial y filtro de producción.
- Función pura `deriveProvisionStatus` (y `deriveProjectStatus`) y `formatStatusLabel`.
- Páginas mínimas accesibles: inicio, proyecto, artículo/disposición y fuentes y metodología.
- Pruebas Vitest (unitarias y de contrato) y una prueba e2e Playwright con axe.
- Configuración de Railway (D-021): `Dockerfile` y `.dockerignore`. No se desplegó nada.

## Mapa de archivos

| Ruta | Contenido |
|---|---|
| `src/content/schema/` | Esquemas Zod por entidad y `index.ts` |
| `src/content/loader.ts` | Lectura con `fs`, validación, integridad, `filterForMode`, `getRegistry` |
| `src/content/queries.ts` | Consultas de lectura para las páginas |
| `src/domain/status/derive.ts` | Estado derivado de eventos |
| `src/lib/` | `format.ts` (fechas es-CO), `labels.ts` (etiquetas), `static-params.ts` |
| `src/ui/` | `ProjectStatusBanner`, `StatusBadge`, `CertaintyLabel`, `SourceList`, `EmptyContent` |
| `app/` | Páginas y diseño global |
| `content/` | Contenido ficticio (`projects`, `versions/<proyecto>`, `provisions/<proyecto>`, `events`, `sources`, `claims`, `glossary.json`, `changelog.json`) |
| `tests/unit`, `tests/contract`, `tests/e2e` | Pruebas |
| `Dockerfile`, `.dockerignore` | Despliegue estático (solo configuración) |

## Cómo ejecutar

```text
pnpm install
pnpm dev          # CONTENT_MODE=preview, muestra el contenido en borrador
pnpm check        # lint, typecheck, test y build
pnpm build && pnpm start   # exporta a out/ y lo sirve
pnpm test:e2e     # construye en modo preview (out-e2e/) y ejecuta Playwright + axe
```

Primera vez con e2e: `pnpm exec playwright install chromium`.

## Resultados reales (17-12-2026)

| Comando | Salida |
|---|---|
| `pnpm lint` | código 0 |
| `pnpm typecheck` | código 0 |
| `pnpm test` | código 0: 2 archivos, 20 pruebas pasan |
| `pnpm build` | código 0: 7 páginas estáticas (en producción solo el estado vacío) |
| `pnpm test:e2e` | código 0: 5 pruebas pasan (4 páginas con axe, sin violaciones serias o críticas, más un chequeo de texto) |

## Decisiones y desviaciones

- `Project` lleva un campo extra `editorialStatus` (por defecto `draft`) para poder filtrar proyectos en producción. Sin él, el ejemplo ficticio se publicaría. Pendiente de registrar en `docs/11-decision-log.md`.
- Con `output: "export"`, Next.js falla si `generateStaticParams` devuelve una lista vacía. En producción, sin contenido publicado, se genera una página marcador `sin-contenido-publicado` con un estado vacío (`src/lib/static-params.ts`).
- `deriveProvisionStatus` incluye los eventos propios de la disposición y los eventos de proyecto de tipo `sanctioned` o `published`. Una aprobación de `both` se toma como conciliación resuelta. Ambas reglas son supuestos de la Etapa 0 que hay que revisar con el contenido real.
- Los archivos `content/provisions/<proyecto>/*.json` tienen forma `{ provision, versions[] }`.
- Versiones fijadas: Vitest 3.2.7, ESLint 9.39.5 y TypeScript 5.9.3 (compatibles con Node 20 y con `eslint-config-next` 15).

## Limitaciones conocidas

- Sin MDX, temas, glosario ni correcciones en la interfaz (se cargan los esquemas, no hay páginas).
- La prueba axe cubre solo reglas automáticas; no sustituye la revisión manual con lector de pantalla.
- El `Dockerfile` no se ha construido ni probado con Docker; `pnpm start` (servidor `serve`) sí se probó localmente.
- No hay CI configurado todavía.
