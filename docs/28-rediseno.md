# 28. Rediseño centrado en "¿Cómo me afecta?"

Origen: la persona fundadora dijo que el sitio parecía una base de datos y que no se entendía cómo usarlo. Se reorganizó alrededor de la pregunta del ciudadano.

## Arquitectura de información

- `/` Inicio: frase única, pastilla de estado (en trámite, no es ley, última revisión), selector "¿Quién eres?" (8 perfiles, "Ciudadano o ciudadana" primero), dos ejes con igual peso en dos columnas en escritorio (D-034): "El Estado y tus derechos" (art. 7 destacado) y "Tu bolsillo", con los 4 temas de mayor prioridad y "Ver los N temas", botones "Simula tu caso" y "Haz algo con esto", "Cómo usar esta página" (4 pasos: perfil, ejemplos, simula, actúa); `/temas/` agrupa por eje y `/como-me-afecta/ciudadano/` empieza por el eje del Estado, "Tus herramientas ciudadanas" con el lema de docs/01, "Para profundizar".
- `/como-me-afecta/` selector de perfil; `/como-me-afecta/[perfil]/` (7 páginas estáticas): introducción, cada tema relevante con su pregunta, resumen, el ejemplo cuya persona encaja y "Ver tema completo".
- `/temas/` índice; `/temas/[slug]/`: pregunta como H1, resumen grande, estado en palabras ("¿En qué va?" con quién votó qué, cuándo, qué falta y qué significa cada grado de certeza), "¿A quién afecta?" en dos columnas, ejemplos (centro de la página), "Lo que no significa", "Lo que falta verificar", "Para profundizar" (texto exacto por versión y comparador, ficha completa en desplegable, fuentes).
- Páginas técnicas (`/proyectos/...`, artículos, `/fuentes-y-metodologia/`, `/glosario/`) siguen accesibles, ahora bajo "Para profundizar" y con migas de pan.
- Navegación: Inicio, Cómo me afecta, Temas, Herramientas ciudadanas, Seguimiento; menú móvil con `aria-expanded`. En producción (sin contenido publicado) solo Inicio y Seguimiento.
- Siglas (SMLMV, ADRES, FOSFEC, FOVIS, PAE...): primera aparición envuelta en `<abbr title>` con la definición de `content/glossary.json` (`src/ui/Gloss.tsx`).

## Tokens (app/globals.css)

Variables CSS con modo oscuro por `prefers-color-scheme`: `--bg`, `--surface`, `--surface-2`, `--ink`, `--muted`, `--line`, `--primary` (verde azulado), `--accent-*` (ámbar, para resaltar la conclusión), `--caution-*` (estados pendientes), `--danger-*` (solo advertencias). Expuestos a Tailwind como `bg-surface`, `text-muted`, `border-line`, etc. Tipografía autoalojada con `next/font/local` (`app/fonts/`): Source Sans 3 (cuerpo, 18 px, interlineado 1,6) y Fraunces (títulos). Tarjetas de 16 px de radio, objetivos táctiles de 44 px, anillo de foco de 3 px. El estado siempre lleva icono y texto.

## Componentes (src/ui)

`SiteNav`, `Breadcrumbs`, `ProfileCards`, `TopicCard`, `StatusChip`, `TopicStatus`, `ExampleCard` (persona con icono y etiqueta "Ejemplo", Hoy frente a Con la propuesta, conclusión resaltada, "Ver el cálculo", "Fuente" con aviso de OCR o prensa), `Gloss`, `icons` (SVG en línea). Reestilizados: `PreviewBanner` (sigue fijo y sin cierre), `ProjectStatusBanner`, `StatusBadge`, `CertaintyLabel`, `SourceList`, `SiteFooter`. Lógica: `src/lib/profiles.ts`, `src/lib/citizen.ts`, `src/lib/topic-status.ts`.

## Pruebas

e2e: nuevas rutas, axe (claro y oscuro) en inicio, un perfil y un tema, ninguna página contiene "ficticio", prueba "Aprobado" suelto en todas las rutas, menú móvil.

## Capturas

`/tmp/claude-501/screens/`: `home-desktop.png`, `home-mobile.png` (390 px), `profile.png`, `topic.png`.
