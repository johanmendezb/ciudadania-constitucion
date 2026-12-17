# 31. Orientador de vías y borradores de documentos

Fases 3 y 4 (PRD F-06 a F-09, decisión D-035). Todo el texto está escrito de antemano y versionado (D-013): no hay IA ni llamadas de red. Todas las plantillas tienen `editorialStatus: legal_review` y muestran "Plantilla pendiente de revisión jurídica". Los datos escritos por la persona no salen del navegador ni se guardan.

## 1. Rutas y código

- `/rutas-ciudadanas/`: orientador interactivo (componente `src/ui/legal/Orientador.tsx`) más el contenido educativo anterior. Función pura `evaluateLegalPath(answers, status)` en `src/domain/legal-paths/evaluate.ts`; textos en `content/orientador.json`.
- `/documentos/` y `/documentos/[tipo]/` (observacion-ponentes, derecho-peticion, tutela, accion-publica): constructor en `src/ui/legal/DocumentBuilder.tsx`; generación en `src/drafts/build.ts`; plantillas en `content/templates/*.json`; exportación `.md`, `.docx` (paquete `docx` 9.5.1 fijado) e HTML imprimible.
- Puertas: `src/domain/legal-paths/gates.ts` y `tutela-gate.ts`. Estado leído de `deriveProjectStatus` (`inForce` = sanción y publicación oficial con certeza oficial).
- El simulador puede enlazar con `?temas=a,b&pv=x,y` para preseleccionar artículos (`src/drafts/summary.ts` importa el tipo `SimulatorSummary` de `src/domain/impacts`; el paso 5 del simulador enlaza a `/documentos/observacion-ponentes/` y `/documentos/derecho-peticion/` con `temas` y `pv`, nunca con montos). Nada se guarda.

## 2. Árbol del orientador

Pregunta: "¿Qué intentas resolver?". Resultados posibles: posible ruta, información insuficiente, no parece la vía adecuada. Nunca "procede".

| Respuesta | Hoja | Veredicto |
|---|---|---|
| Entender una propuesta | entender-en-tramite (observaciones y petición) / entender-vigente | posible ruta |
| Pedir explicación a una entidad | peticion-posible | posible ruta |
| Derecho fundamental: situación concreta | tutela-posible (luego la puerta de tutela) | posible ruta |
| Derecho fundamental: ley en general | tutela-abstracta (bloqueada; redirige) | no adecuada |
| Derecho fundamental: no sé | tutela-faltan-datos | insuficiente |
| Cuestionar una norma: no me gusta la reforma | norma-desacuerdo (T-03) | no adecuada |
| Cuestionar una norma: el art. 7 acaba con la JEP | norma-jep (T-05, fuentes JEP y C-674 de 2017) | no adecuada |
| Cuestionar una norma: contradicción concreta, proyecto no vigente | accion-publica-bloqueada (T-01) | no adecuada, bloqueada |
| ... y vigente, sin texto exacto | accion-publica-sin-texto (T-02) | insuficiente |
| ... y vigente, con texto exacto | accion-publica-posible | posible ruta |
| No sé | no-se | insuficiente |

## 3. Plantillas, bases jurídicas y puertas

### Observaciones ciudadanas sobre artículos del proyecto de ley (`observacion-ponentes`, v1.0.0)

- Estado de la puerta: disponible mientras el proyecto no sea vigente; se cierra si pasa a vigente.
- Bases jurídicas:
  - Constitución Política, art. 40: derecho de todo ciudadano a participar en el ejercicio y control del poder político. (fuente: `src-secretariasenado-constitucion-1991`)
  - Constitución Política, art. 23: derecho a presentar peticiones respetuosas a las autoridades. (fuente: `src-secretariasenado-constitucion-1991`)
- Anexos y requisitos de fuente que debe aportar o verificar la persona:
  - Cada artículo se cita con la versión del texto y su fuente oficial; verifica en esa fuente que el artículo y su numeración corresponden a la versión que se está votando.
  - Las transcripciones marcadas como OCR están pendientes de cotejo manual con el documento oficial.

### Derecho de petición para pedir información a una autoridad (`derecho-peticion`, v1.0.0)

- Estado de la puerta: sin puerta.
- Bases jurídicas:
  - Constitución Política, art. 23: toda persona puede presentar peticiones respetuosas a las autoridades y obtener pronta resolución. (fuente: `src-secretariasenado-constitucion-1991`)
  - Ley 1755 de 2015, arts. 13, 14 y 16: objeto del derecho de petición (incluye requerir información y copias de documentos), términos de respuesta y contenido mínimo de la petición. (fuente: `src-secretariasenado-ley-1755-2015`)
- Anexos y requisitos de fuente que debe aportar o verificar la persona:
  - La Ley 1755 de 2015 (art. 16) pide, entre otros, el nombre completo, el documento de identidad y la dirección donde recibirás respuesta; complétalos en el archivo que descargas.
  - Los plazos de respuesta están en el art. 14 de la Ley 1755 de 2015; verifícalos en la fuente y en la entidad, porque pueden variar según el tipo de petición y la norma especial aplicable.
  - Una petición no obliga a la autoridad a responder lo que quieres, sino a responder de fondo y a tiempo.

### Borrador de acción de tutela (`tutela`, v1.0.0)

- Estado de la puerta: puerta de tutela (hechos concretos, derecho, responsable, actualidad, subsidiariedad, inmediatez, pretensión; ley en abstracto bloqueada).
- Bases jurídicas:
  - Constitución Política, art. 86: acción de tutela para la protección inmediata de derechos fundamentales. (fuente: `src-secretariasenado-constitucion-1991`)
  - Decreto 2591 de 1991, art. 1 (objeto), art. 6 (causales de improcedencia, incluidos los actos de carácter general, impersonal y abstracto), art. 8 (mecanismo transitorio), art. 10 (legitimación), art. 13 (contra quién se dirige), art. 14 (contenido de la solicitud) y art. 37 (competencia y juramento). (fuente: `src-secretariasenado-decreto-2591-1991`)
- Anexos y requisitos de fuente que debe aportar o verificar la persona:
  - Aporta las pruebas que ya tengas (documentos, mensajes, respuestas de la entidad). La plataforma no las recibe ni las guarda.
  - Verifica ante el despacho judicial o la oficina de reparto cómo y dónde se presenta; la plataforma no presenta nada por ti.
  - Considera consultar un consultorio jurídico o a un abogado antes de presentarla.

### Borrador de demanda de acción pública de inconstitucionalidad (`accion-publica`, v1.0.0)

- Estado de la puerta: BLOQUEADA salvo que el estado derivado sea vigente Y exista texto oficial publicado y verificado (no OCR). Hoy: bloqueada..
- Bases jurídicas:
  - Constitución Política, art. 40 num. 6: todo ciudadano puede interponer acciones públicas en defensa de la Constitución y de la ley. (fuente: `src-secretariasenado-constitucion-1991`)
  - Constitución Política, art. 241 num. 4: la Corte Constitucional decide las demandas de los ciudadanos contra las leyes, por su contenido material o por vicios de procedimiento en su formación; art. 242 num. 3: las acciones por vicios de forma caducan en un año desde la publicación. (fuente: `src-secretariasenado-constitucion-1991`)
  - Decreto 2067 de 1991, art. 2: contenido de la demanda (norma acusada y su transcripción o publicación oficial, normas constitucionales infringidas, razones de la violación, trámite quebrantado si es el caso y razón de la competencia). (fuente: `src-secretariasenado-decreto-2067-1991`)
  - Sentencia C-1052 de 2001 y sentencias C-173 de 2017 y C-056 de 2021: requisitos de claridad, certeza, especificidad, pertinencia y suficiencia de los cargos. (fuente: `src-cc-c-1052-2001`)
- Anexos y requisitos de fuente que debe aportar o verificar la persona:
  - Texto exacto de la norma acusada, transcrito literalmente o copia de su publicación oficial (Diario Oficial).
  - Fecha de publicación oficial de la norma, para revisar si hay vicios de forma y su caducidad de un año.
  - Revisión de sentencias previas de la Corte sobre la misma norma (cosa juzgada) y de la unidad normativa.
  - Verificar el día de presentación el procedimiento y los anexos en el canal oficial; no se codifican plazos ni formularios porque pueden cambiar.

## 4. Fuentes oficiales añadidas

Leídas el 17-12-2026 en la Secretaría del Senado (texto) y verificadas por URL: `src-secretariasenado-constitucion-1991` (arts. 23, 40 num. 6, 86, 241, 242), `src-secretariasenado-ley-1755-2015` (arts. 13, 14, 16), `src-secretariasenado-decreto-2067-1991` (arts. 2 y 6), `src-secretariasenado-decreto-2591-1991` (arts. 1, 6, 8, 10, 13, 14, 37), `src-cc-c-1052-2001` (enlace verificado; la sentencia no fue leída por la plataforma, el revisor debe leerla). La plantilla de observaciones no cita la Ley 5 de 1992 porque no se cargó su fuente.

## 5. Garantías

- Todo borrador incluye fecha, versión del texto usada por artículo, fuentes numeradas, el aviso "Borrador. No es asesoría jurídica. Revisa, completa y firma antes de presentar. La plataforma no radica nada por ti." y la marca de plantilla pendiente. Nombre, documento, dirección y firma son espacios en blanco.
- El texto escrito por la persona se inserta en una sola pasada y nunca se reinterpreta como espacio de plantilla; las secciones con hechos del usuario se rotulan "Hechos aportados por ti".
- Una cita que no esté en el registro de fuentes lanza `UnknownCitationError` (T-12).
- Los puntos de partida del cargo (7 preguntas de docs/04 §7 sobre el art. 7) se rotulan "posible línea de argumento, no conclusión".

## 6. Pruebas

- `tests/unit/legal-paths.test.ts`: T-01 (real: bloqueada; fixture `ejemplo` sancionado y publicado: se desbloquea), T-02, T-03, T-04, T-05.
- `tests/contract/templates.test.ts`: cobertura de texto de plantillas y hojas, T-12 (citas desconocidas rechazadas), contenido de los borradores.
- `tests/e2e/legal.spec.ts`: flujos del orientador, puertas, descargas y axe en las páginas nuevas.

## 7. Qué debe revisar la persona abogada

Cada sección de cada plantilla lleva su nota en el campo `reviewNote` del JSON. Resumen:

### Observaciones ciudadanas sobre artículos del proyecto de ley
- **Destinatario**: Que el destinatario corresponda al órgano que tiene el proyecto en esa etapa y que el asunto no sugiera una petición distinta.
- **Artículos a los que se refiere**: Que la forma de citar el artículo por versión sea la correcta y que la advertencia sobre la numeración sea suficiente.
- **Mi observación**: Que el rótulo de hechos aportados por la persona deje claro que la plataforma no verifica su relato.
- **Propuesta**: Que una propuesta ciudadana libre no se presente como análisis jurídico de la plataforma.
- **Lo que solicito**: Que la solicitud sea adecuada para un escrito de participación y no se confunda con una petición con plazo de respuesta.
- **Fundamento de la participación**: Que los artículos constitucionales citados sean los adecuados y que no falte la norma que regula la participación ante el Congreso (no se cargó ninguna fuente oficial de la Ley 5 de 1992).

### Derecho de petición para pedir información a una autoridad
- **Destinatario**: Que el destinatario sea competente para responder la información que se pide y que el asunto identifique la petición.
- **Objeto de la petición**: Que la cita del art. 23 y de la Ley 1755 de 2015 sea la correcta y que la Ley 1755 no tenga cambios posteriores que afecten el texto.
- **Información que solicito**: Que las solicitudes prediseñadas sean peticiones de información y no consultas jurídicas o solicitudes de concepto que tengan un régimen distinto.
- **Razones de la petición**: Que el relato libre de la persona no convierta la petición en una queja o denuncia.
- **Documentos que anexo**: Que el espacio para anexos corresponda al contenido mínimo del art. 16 de la Ley 1755 de 2015.
- **Dónde recibiré la respuesta**: Que la indicación del canal de respuesta sea suficiente frente al art. 16 de la Ley 1755 de 2015.

### Borrador de acción de tutela
- **Juez competente**: Que la regla de competencia (art. 37 y normas de reparto vigentes) esté bien descrita y no esté desactualizada.
- **Hechos**: Que la sección distinga claramente los hechos de la persona de cualquier análisis.
- **Derecho fundamental que se considera afectado**: Que no se afirme la vulneración como hecho cierto: la persona la considera afectada o amenazada.
- **Autoridad o particular contra quien se dirige**: Que el art. 13 del Decreto 2591 describa correctamente a quién se dirige la acción, incluidos los particulares (arts. 42 y siguientes).
- **Actualidad de la afectación**: Que la frase no prejuzgue el daño consumado ni la actualidad.
- **Otros medios de defensa**: Que la descripción de la subsidiariedad y del mecanismo transitorio sea fiel al art. 6 num. 1 y al art. 8 del Decreto 2591.
- **Perjuicio irremediable**: Que la sección solo aparezca cuando la persona lo describe y que no se afirme como cierto.
- **Oportunidad de la solicitud**: Que la inmediatez se presente como criterio de oportunidad y no como un plazo de caducidad (el art. 11 del Decreto 2591 fue declarado inexequible).
- **Pruebas**: Que la lista de pruebas sea libre y que la plataforma no las reciba.
- **Pretensiones**: Que la sección no ofrezca pretensiones prefabricadas ni promesas.
- **Manifestación bajo juramento**: Que el texto del juramento corresponda al art. 37 del Decreto 2591 y que sea claro que lo firma la persona.

### Borrador de demanda de acción pública de inconstitucionalidad
- **Destinatario**: Que el destinatario y el asunto correspondan a una demanda ordinaria de acción pública presentada por un ciudadano.
- **1. Normas acusadas**: Que la transcripción y la publicación oficial se comparen contra el Diario Oficial antes de presentar; que el art. 2 num. 1 se cite bien.
- **2. Normas constitucionales infringidas**: Que las normas constitucionales sean las que corresponden al cargo y su cita sea exacta.
- **3. Razones de la violación (concepto de la violación)**: Que el cargo cumpla los cinco requisitos según la jurisprudencia vigente; la plataforma solo aplica reglas de apoyo y no sustituye este examen.
- **4. Trámite constitucional quebrantado**: Que la caducidad de un año por vicios de forma se aplique correctamente y que solo se incluya esta sección cuando se alega un vicio.
- **5. Competencia de la Corte**: Que la competencia (art. 241) esté bien descrita para el tipo de acto demandado.
- **Decisiones previas**: Que se verifique la cosa juzgada y la unidad normativa (Decreto 2067, art. 6) antes de presentar.
- **6. Petición**: Que la petición sea congruente con el cargo y con la competencia.
- **7. Anexos**: Que la lista de anexos sea la exigida; verificar en el canal oficial el día de presentar.
- **Dónde presentar y qué verificar**: Que los canales oficiales estén vigentes y descritos sin prometer un procedimiento fijo.

### Transversal

- La heurística `validateCargo` y el detector de desacuerdo político (`gates.ts`) son ayudas, no dictámenes: revisar sus umbrales y palabras.
- La puerta de tutela (`tutela-gate.ts`): revisar si los criterios de subsidiariedad e inmediatez están bien reducidos a preguntas.
- Los textos de `content/orientador.json` (hojas, motivos de tutela, avisos de puertas).
- Los 7 puntos de partida del art. 7 y que no se lean como conclusiones.
- Que el art. 7 no tiene versión de primer debate transcrita (D-033) y que los textos de la ponencia de segundo debate son OCR: las demandas de acción pública excluyen textos OCR.
