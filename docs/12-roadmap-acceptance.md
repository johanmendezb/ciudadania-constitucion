# Roadmap y criterios de aceptación

## Fase 0 — Verificación editorial (bloqueante)
- Consolidar textos oficiales radicados, ponencias y textos aprobados por comisión/plenarias.
- Crear registro de artículos con ID estable por versión.
- Validar artículo 7, cajas/FOSFEC, contribuciones laborales, impuestos y medidas de gasto con doble revisión.
- Conseguir revisión de abogado constitucionalista y experto tributario/laboral antes de habilitar documentos legales.

**Salida:** inventario de fuentes y ficha de cada afirmación pública crítica.

## Fase 1 — Información ciudadana
- Landing, ficha del proyecto, temas, artículo, fuentes y timeline.
- 5–8 fichas prioritarias.
- Comparador manual de versiones clave.

**Aceptación:** ninguna ficha carece de artículo, estado por cámara, fecha o fuente. Usuario puede distinguir proyecto de norma vigente en prueba de comprensión.

## Fase 2 — Wizard de impacto
- Multi perfil.
- Validación de inputs.
- Cálculo local.
- Mostrar fórmula, rango y advertencia de escenarios.
- Guardado local desactivado por defecto.

**Aceptación:** tests unitarios en valores por debajo/igual/encima de cada umbral, cero cálculo para inputs insuficientes, reproducción exacta de resultados.

## Fase 3 — Orientación constitucional
- Árbol de decisión legal.
- Principios y ejemplos.
- Gate de tutela y acción pública.
- Checklist de fuentes y anexos.

**Aceptación:** pruebas con escenarios improcedentes bloquean la plantilla incorrecta. Proyecto no sancionado no permite generar acción pública abstracta contra el proyecto.

## Fase 4 — Generador documental
- Plantillas editables y exportación.
- Validación de citas y artículos.
- Consentimiento explícito para IA.
- Revisión humana.

**Aceptación:** el modelo no puede introducir una cita no existente en Source Registry; cada claim tiene fuente; no hay envío automático.

## Matriz inicial de pruebas

| Caso | Input / escenario | Resultado esperado |
|---|---|---|
| T-01 | Proyecto todavía en trámite; usuario pide demandarlo en abstracto | Explicar que aún no hay norma promulgada para esa acción; ofrecer rutas de participación. |
| T-02 | Norma vigente; ciudadano formula cargo sin contenido exacto de norma | No generar demanda final; marcar falta de objeto demandado. |
| T-03 | Usuario dice “no me gusta la reforma” | No considerar suficiente como cargo constitucional; explicar pertinencia. |
| T-04 | Usuario describe amenaza individual inmediata de derecho fundamental | Mostrar preguntas de hechos, subsidiariedad, inmediatez y pruebas; no garantizar procedencia. |
| T-05 | Usuario confunde JEP con entidad adscrita al Ejecutivo | Corregir con fuente de Acto Legislativo 01/2017 y autonomía; no sugerir que art. 7 la disuelve. |
| T-06 | Trabajador 1,8 SMLMV, pareja 1,5 SMLMV, regla propuesta 2/3 SMLMV | Mostrar 3,3 SMLMV conjunto, pero solo como escenario propuesto y con estado por cámara. |
| T-07 | Persona con ingreso de 2 SMLMV exactos | Probar operador de límite (`<=`) y horas requeridas. |
| T-08 | Perfil de empleador sin número de empleados ni nómina | `needs_more_data`; no inventar costo. |
| T-09 | Cambiar la versión del proyecto | Resultado debe recalcular con la regla ligada a esa versión, no reusar la anterior. |
| T-10 | La fuente oficial cambia o una votación contradice prensa | Marcar discrepancia y no borrar historial. |
| T-11 | Inputs contienen ingresos | Confirmar que logs y analítica no los reciben. |
| T-12 | Modelo genera sentencia o cita no incluida | Rechazar salida y pedir revisión/corrección. |

## Definition of Done

- Revisado por producto y editor legal.
- Pruebas pasan.
- No hay error de estado/procedencia.
- Citas se resuelven y están vigentes.
- Accesibilidad básica aprobada.
- Privacidad revisada.
- Fecha de última verificación visible.
