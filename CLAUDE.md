# CLAUDE.md — Instrucciones del proyecto

## Rol
Actúa como ingeniero de producto senior y colaborador técnico. Este producto es una herramienta de información y participación ciudadana sobre normas colombianas. Prioriza precisión, trazabilidad, accesibilidad, privacidad y claridad por encima de velocidad o efectos visuales.

## Reglas no negociables

1. **No inventes derecho, artículos, cifras, efectos ni citas.** Toda afirmación legal debe enlazar a una fuente primaria o estar etiquetada como hipótesis/interpretación.
2. Mantén separados los estados: texto radicado, ponencia, texto aprobado en comisión, votación de plenaria Cámara, votación de plenaria Senado, conciliación, sanción, publicación y vigencia.
3. Un artículo aprobado en una cámara no es automáticamente parte de la ley final. Un proyecto no es norma vigente.
4. Nunca presentes una posible vulneración como una vulneración ya declarada por una autoridad.
5. No generes automáticamente una tutela para controvertir una ley en abstracto. La tutela requiere una situación concreta de amenaza o vulneración de derechos fundamentales y análisis de subsidiariedad e inmediatez.
6. No generes una acción pública contra un simple proyecto de ley aún en trámite. Antes de habilitarla, verifica que exista una norma demandable, la competencia de la Corte y la versión publicada.
7. El generador debe producir **borradores revisables**, no asesoría definitiva ni documentos con promesas de éxito.
8. El usuario debe revisar y aprobar el texto final. La app no radica demandas ni presenta tutelas automáticamente en nombre del usuario.
9. Evita recopilar cédula, nombres, direcciones, datos de salud, ideología, afiliación política, datos biométricos o información familiar que no sea indispensable. El wizard debe funcionar sin cuenta y sin almacenar perfiles por defecto.
10. No transmitas datos del wizard a un proveedor de IA sin consentimiento explícito e información clara sobre qué datos se envían.
11. La experiencia debe ser usable en móvil, teclado, lector de pantalla y conexiones lentas. Cumple WCAG 2.2 AA como objetivo.
12. No utilices lenguaje alarmista, partidista ni sensacionalista. Explica el efecto concreto, los límites y la incertidumbre.

## Forma de trabajar

- Antes de implementar una función, revisa el PRD, Tech Spec, modelo de datos, guardrails y decisiones.
- Si una tarea afecta reglas jurídicas o fiscales, crea/actualiza una ficha de contenido versionada antes de tocar la interfaz.
- Separa contenido, reglas de cálculo, presentación y generación de documentos.
- Para las reglas de impacto usa funciones puras de TypeScript, inputs validados con Zod y tests de casos límite.
- No uses un LLM como fuente de verdad ni para calcular importes. Las operaciones aritméticas y condiciones se codifican determinísticamente.
- Toda salida de IA debe validarse, mostrar fuentes y permitir edición antes de descargar.
- Registra decisiones nuevas en `docs/11-decision-log.md` con fecha, estado, alternativas y consecuencias.
- Actualiza `docs/14-sources.md` y los metadatos de la ficha cuando cambie una fuente.

## Stack recomendado

Next.js App Router + React + TypeScript. Tailwind CSS para estilos y componentes accesibles (Radix/shadcn si aporta valor), Zod para validación, Vitest para reglas unitarias y Playwright para flujos end-to-end. Empezar con contenido Markdown/JSON en el repositorio; no introducir base de datos o autenticación hasta que exista una necesidad validada.

## Definición de listo

Una función no está lista si no tiene: pruebas, estados vacíos/error, accesibilidad básica, versión/fuente visible cuando aplica, texto claro para el ciudadano y cumplimiento de estos guardrails.
