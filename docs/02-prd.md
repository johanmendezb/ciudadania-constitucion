# PRD — Plataforma Ciudadanía y Constitución

**Versión:** 0.1 · **Fecha base:** 17-12-2026 · **Estado:** propuesta para MVP

## 1. Resumen

Sitio web ciudadano que explica proyectos y normas colombianas, muestra posibles efectos por perfiles, permite navegar del resumen al artículo original y ofrece orientación educativa sobre mecanismos constitucionales. Incluye un wizard que calcula impactos a partir de reglas transparentes. Más adelante genera borradores de tutela o de acción pública de inconstitucionalidad solo cuando el caso supera verificaciones de procedencia.

## 2. Objetivos

- Reducir la barrera de comprensión del lenguaje legislativo.
- Mostrar qué cambia, a quién afecta, desde cuándo y con qué nivel de certeza.
- Hacer visibles cambios entre versiones legislativas.
- Permitir simulaciones comprensibles y reproducibles.
- Explicar mecanismos ciudadanos sin confundir tutela con control abstracto.
- Permitir descargar borradores con fuentes y puntos pendientes de revisión.

## 3. No objetivos

- No dar dictámenes jurídicos definitivos.
- No declarar una norma inconstitucional.
- No presentar demandas/tutelas automáticamente.
- No hacer lobbying partidista ni dirigir campañas por candidatos.
- No predecir cómo votará un juez o la Corte.
- No recopilar bases masivas de perfiles de ingresos.
- No reemplazar el Diario Oficial, la Secretaría del Congreso, la Corte o el abogado.

## 4. Alcance por fases

### MVP (fase 1): comprender
- Página de inicio con estado del proyecto y fecha de actualización.
- Fichas de impactos destacados: artículo 7, austeridad y empleo público, cotizaciones, tributos de mayor alcance, cajas/FOSFEC, fondos públicos y activos del Estado.
- Para cada ficha: explicación sencilla, quién podría verse afectado, ejemplo ilustrativo, texto legal, fuente y estado procesal.
- Comparador de versiones principales.
- Glosario de conceptos.
- Página de fuentes y metodología.

### Fase 2: simulador
- Wizard con perfiles múltiples: trabajador, independiente, empleador, contratista público, afiliado a caja, hogar consumidor.
- Cálculos deterministas y transparentes.
- Escenario vigente vs. escenario del proyecto, separado por versión.
- Resultados con rangos o “no se puede calcular con los datos disponibles”.
- Descarga/compartir resumen sin incluir datos personales por defecto.

### Fase 3: orientación jurídica
- Árbol de decisión: información / participación / derecho de petición / tutela / acción pública / asesoría profesional.
- Selector educativo de principios constitucionales.
- Generador de borrador de acción pública, con puerta de procedencia y todos los cargos vinculados a texto/fuente.
- Generador de tutela solo para afectación individual concreta, con hechos, derechos, urgencia, subsidiariedad y pruebas.
- Checklist de radicación oficial y enlaces verificados.

### Fase 4: mantenimiento y escala
- Seguimiento de nuevos proyectos/normas.
- Comparador automatizado de versiones y cambios.
- Panel editorial interno y flujo de aprobación de contenido.
- Accesibilidad avanzada y versiones de lectura fácil.

## 5. Requisitos funcionales

### F-01 Estado legislativo
Cada proyecto debe mostrar: número Cámara/Senado, título, fecha de radicación, tipo de ley, legislatura, último estado verificado, corporación que votó, documentos fuente, fecha/hora de verificación y qué falta.

### F-02 Fichas ciudadanas
Cada impacto debe incluir:
- Título en lenguaje simple.
- “Qué propone” en máximo 80 palabras.
- “A quién afecta” y “a quién no necesariamente”.
- Ejemplo ilustrativo con supuestos visibles.
- Nivel de certeza (texto confirmado / propuesta / votación parcial / cálculo / interpretación).
- Artículos y versiones vinculadas.
- Enlace a documento oficial y ubicación exacta del artículo.

### F-03 Comparador
Comparar texto radicado, ponencia de primer debate, texto aprobado en comisiones, ponencia de segundo debate y textos aprobados por cada cámara. No fusionar versiones en una sola “versión actual” cuando existan diferencias entre cámaras.

### F-04 Wizard
Permitir seleccionar uno o más perfiles. Preguntar solo datos relevantes para la regla elegida. Ejemplos: salario bruto mensual, modalidad de trabajo, tipo de empleador, tamaño de empresa, número aproximado de empleados, afiliación a caja y horas trabajadas cuando el artículo analizado lo exija. Los salarios se pueden introducir en COP o SMLMV. Nunca requerir identificación personal.

### F-05 Motor de impacto
Ejecutar reglas deterministas por versión y vigencia. Mostrar fórmula, datos usados, supuestos y explicación. Si una regla depende de reglamentación o información ausente, marcar “no calculable todavía”.

### F-06 Orientación constitucional
La herramienta debe preguntar qué situación describe mejor la preocupación. No mostrar “ha sido vulnerado” como diagnóstico. Presentar posibilidades constitucionales y contraargumentos.

### F-07 Acción pública
Solo habilitar borrador si existe una norma demandable vigente o susceptible de control ante la Corte y si se identifica la competencia. Para proyecto en trámite, mostrar vías de participación/control político y “aún no hay norma para esta demanda abstracta”.

### F-08 Tutela
Solo ofrecer borrador si hay hechos individuales verificables, derecho fundamental comprometido, sujeto responsable, actualidad/inmediatez y análisis preliminar de subsidiariedad/perjuicio irremediable. No usarla para pedir que se expulse una ley del ordenamiento en abstracto.

### F-09 Exportación
Descarga de Markdown/PDF/DOCX solo tras revisión del usuario, con fuentes, campos editables, fecha y aviso de borrador. La plataforma nunca envía automáticamente el documento a la Corte o a un juzgado.

### F-10 Correcciones
Permitir reportar errores de contenido. Mantener bitácora de cambios y retractaciones.

## 6. Requisitos no funcionales

- Mobile-first, responsive y usable con teclado.
- Objetivo WCAG 2.2 AA.
- Tiempo de carga inicial bajo y contenido esencial estático.
- Funcionar sin iniciar sesión.
- No almacenar inputs del wizard por defecto.
- Registro de fuentes y versiones auditable.
- Cifrado HTTPS; secretos solo en servidor.
- Cobertura de pruebas para cálculos y validaciones jurídicas.
- Evitar dependencia de un solo LLM.

## 7. Historias de usuario clave

- Como trabajador, quiero ver si un cambio de cotización podría modificar mi ingreso neto, para entender el escenario y los supuestos.
- Como empleador de una pyme, quiero estimar variaciones en costos de nómina bajo cada versión del proyecto.
- Como afiliado a una caja, quiero saber qué propuestas sobre cuota monetaria o FOSFEC sobrevivieron en cada cámara.
- Como ciudadano, quiero leer qué permite el artículo 7 sin que me digan que el presidente puede cerrar cualquier entidad.
- Como ciudadano, quiero saber si mi preocupación es un caso de tutela o un asunto de control abstracto.
- Como ciudadano, quiero descargar un borrador que yo pueda revisar, corregir y presentar por los canales oficiales.

## 8. Criterios de éxito

- 90% de participantes en pruebas entienden si la disposición es propuesta o vigente.
- 90% pueden identificar la fuente del resultado.
- 95% de pruebas del motor de cálculo coinciden con resultados esperados.
- 0 errores críticos de estado legislativo en pruebas de publicación.
- 0 presentación automática de escritos.
- 0 almacenamiento de perfil sin consentimiento explícito.

## 9. Riesgos

- Cambios rápidos durante debate parlamentario.
- Números de artículos que cambian entre versiones.
- Cobertura incompleta de leyes modificadas o reglamentación.
- Uso político o difusión descontextualizada de un ejemplo.
- Alucinaciones en generación jurídica.
- Confusión entre impacto probable y efecto legal cierto.

Mitigación: versionado, revisión humana, etiquetas, reglas deterministic, fuente primaria prioritaria, auditoría y avisos visibles.
