# 30. Simulador personal (fase 2, F-04 y F-05)

Ruta `/simulador/` (solo en la vista previa de revisión, como el resto del contenido en borrador). Responde D-020 y D-035: la primera regla del wizard ya no está bloqueada porque hay ley vigente con fuente (`research/2026-12-17-reglas-vigentes.md`).

## Garantías

- Funciones puras de TypeScript con entradas validadas por Zod (`src/domain/impacts/rules/*.ts`), sin IA y sin pesos escritos a mano: SMLMV y UVT de 2026 vienen de `src/lib/units.ts` (D-032).
- Todo vive en el estado de React. Nada va a `localStorage`, a la URL ni a analítica (T-11, probado en e2e).
- Cada resultado lleva `versionId`: el cálculo usa la regla ligada a esa versión del proyecto (T-09). Versión por defecto: ponencia de segundo debate (P2). Las otras dos con texto transcrito son el texto de primer debate y el radicado; una regla sin texto en una versión responde `pending_source / version_no_cargada`.
- Sin los datos necesarios no se calcula (T-08): `needs_more_data` con la lista de campos que faltan.
- Los textos de resultado están pre-escritos por `outcomeCode` en `content/outcomes/*.json` (D-013), con huecos tipados (`uvt`, `smlmv`, `cop`, `pct`, `num`, `text`, `ok`, `yesno`). El test de cobertura falla si falta un texto.

## Tipo estable para otros módulos

`import { buildSimulatorSummary, type SimulatorSummary, type ImpactResult } from "@/domain/impacts"`. `SimulatorSummary = { ruleIds; outcomeCodes; topicSlugs; provisionVersionIds }`: nunca lleva montos. El enlace "Quiero hacer algo con esto" va a `/rutas-ciudadanas/?desde=simulador&reglas=...&resultados=...` con solo ids y códigos.

## Reglas

| ruleId | Tema | Hoy (fuente) | Propuesta (versiones) | Estado |
|---|---|---|---|---|
| `renta-declarar` | renta-personas-naturales | ET art. 592 num. 1: ingresos brutos inferiores a 1.400 UVT y patrimonio hasta 4.500 UVT (`src-dian-normograma-estatuto-tributario-vigente`) | ingresos < 1.040, renta líquida gravable <= 720, patrimonio <= 4.500 UVT (P2 art. 65, AP1 art. 66) | calculable; sin renta líquida gravable: `needs_more_data` y solo lado de hoy |
| `renta-tabla-241` | renta-personas-naturales | ET art. 241, tabla de 7 tramos (leída de una imagen) | tabla de 6 tramos con 0% hasta 720 UVT (radicado, AP1, P2) | calculable con renta líquida gravable; con solo pagos laborales: `needs_more_data` (`solo_salario_faltan_deducciones`, docs/07 §6) |
| `renta-exenta-206-10` | renta-personas-naturales | ET art. 206 num. 10: 25% con tope 790 UVT | tope 630 UVT (radicado, AP1, P2) | calculable |
| `salud-cotizacion` | cotizacion-salud-por-tramos | Ley 100 art. 204 / Ley 1122 art. 10: 4% trabajador, 12,5% independiente | tabla por tramos hasta 25 SMLMV; tabla del radicado distinta de la de AP1/P2 | calculable; más de 25 SMLMV: `pending_source` |
| `cuota-monetaria` | cajas-de-compensacion | Ley 789 art. 3: 4 SMLMV individual, 6 conjunto, 96 horas | 2 y 3 SMLMV, 96 horas (art. 37 de AP1 y P2). El texto de resultado dice "Eliminado en ambas cámaras (reportado)" | calculable (AP1, P2); radicado sin la regla: `version_no_cargada` |
| `aportes-exoneracion` | exoneracion-aportes-3-smlmv | ET art. 114-1: exonera por salarios menores de 10 SMLMV; personas naturales con menos de 2 trabajadores no | exoneración hasta 3 SMLMV y tarifas 15%, 6% y 4% sobre el exceso; personas naturales de 2 a 5 trabajadores (AP1, P2). Radicado: hasta 2 SMLMV y 1%, 1% y 4% de 2 a 3 | calculable; ver pendientes |
| `sobretasa-renta` | sobretasa-de-renta | ET art. 240: 35%; financieras +5 puntos con 120.000 UVT en 2023 a 2027 | par. 8: +5 puntos desde 38.000 UVT, 2027 a 2030; par. 2 financiero hasta 2030 (AP1, P2). Radicado: 33% y 31%, sin sobretasa general | calculable; ver pendientes |

## outcomeCodes (38 por regla, más 3 comunes: 41)

Comunes: `datos_faltantes`, `datos_invalidos`, `version_no_cargada`.

- `renta-declarar`: `no_obligado_hoy_no_obligado_propuesta`, `no_obligado_hoy_posible_obligado_propuesta`, `posible_obligado_hoy_posible_obligado_propuesta`, `posible_obligado_hoy_no_obligado_propuesta`, `falta_renta_liquida_hoy_no_obligado`, `falta_renta_liquida_hoy_posible_obligado`.
- `renta-tabla-241`: `sin_cambio`, `impuesto_sube`, `impuesto_baja`, `solo_salario_faltan_deducciones`.
- `renta-exenta-206-10`: `sin_cambio`, `descuento_baja`.
- `salud-cotizacion`: `aporte_igual`, `aporte_sube`, `aporte_baja`, `ibc_bajo_minimo`, `ibc_sobre_tabla`.
- `cuota-monetaria`: `cumple_hoy_cumple_propuesta`, `cumple_hoy_no_cumple_propuesta`, `no_cumple_hoy_no_cumple_propuesta`, `no_cumple_hoy_cumple_propuesta`.
- `aportes-exoneracion`: `juridica_exonerada_ambos`, `juridica_paga_sobre_exceso`, `juridica_hoy_paga_sin_monto`, `juridica_rad_tramo_intermedio`, `juridica_rad_sin_exoneracion`, `ambos_pagan_completo`, `natural_exonerada_ambos`, `natural_pierde_exoneracion`, `natural_exoneracion_exceso_sin_regla`, `natural_sin_exoneracion_ambos`, `no_declarante`.
- `sobretasa-renta`: `sin_sobretasa`, `sobretasa_nueva`, `financiera_se_mantiene`, `financiera_se_extiende`, `financiera_zona_gris`, `actividad_especial`.

## Qué queda en `pending_source` y por qué

- Cotización a salud del independiente: el ingreso base lo escribe la persona. La regla del 40% de los ingresos no está en las leyes consolidadas leídas (Sandra queda parcial en la investigación), así que no se estima.
- Aportes: cuando hoy el empleador no está exonerado (salario de 10 SMLMV o más) no se compara el monto, porque la tarifa vigente del ICBF y la distribución de los aportes no están en las fuentes (`juridica_hoy_paga_sin_monto`). Personas naturales de 2 a 5 trabajadores con salario sobre 3 SMLMV: el texto no dice con claridad cómo se aplica el exceso (`natural_exoneracion_exceso_sin_regla`). Entidades del régimen tributario especial: no se calculan.
- Sobretasa: financiera con renta entre 38.000 y 120.000 UVT (el par. 8 excluye a quien está en el par. 2 pero el texto no aclara ese caso, `financiera_zona_gris`) y actividades de carbón, petróleo, extractivas e hidroeléctricas (parágrafos no transcritos, `actividad_especial`).
- Cotización a salud sobre 25 SMLMV: la tabla propuesta termina ahí.
- Cuota monetaria en el texto radicado: la regla no existe en ese texto.
- Fuera de alcance: dividendos (ET 242, 254-1; la lectura de hoy es un resumen sin revisión tributaria), retención en la fuente (ET 383, tabla no leída), límite global del art. 336, dependientes, FOSFEC, aporte del 4% de las cajas y la distribución del Estado (art. 7).

## Avisos que acompañan cada resultado

Aviso "no es asesoría; la medida está en trámite", versión usada, estado por cámara derivado del registro (D-033), certeza del tema, nota de OCR cuando la cifra de la propuesta se leyó de un PDF escaneado, fórmula y supuestos desplegables, fuentes (oficial, secundaria o prensa).

## Pruebas

`tests/unit/impacts.test.ts` (umbrales por debajo, igual y por encima, cambio de versión T-09, entradas inválidas, cobertura de textos, resumen sin montos) y `tests/e2e/simulador.spec.ts` (trabajador, empleador, afiliado a caja, renta con solo salario; axe; foco; T-11).
