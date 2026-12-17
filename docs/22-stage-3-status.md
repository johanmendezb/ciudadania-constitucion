# Etapa 3: siglas, numeración de cajas y cuatro fichas nuevas

**Fecha:** 17-12-2026 · Rama `etapa-3`. Todo sigue en `editorialStatus: draft`; la compilación de producción no genera páginas del proyecto ni de las fichas (verificado: ninguna ruta de `pl-477-2026` ni de las fichas en `out/`).

## Tarea A: siglas y glosario

Fuentes oficiales nuevas en `content/sources` (consultadas el 17-12-2026) y `sourceIds` en `content/glossary.json`; el esquema ya admitía `sourceIds`.

| Término | Expansión o definición | Fuente |
|---|---|---|
| SMLMV | salario mínimo mensual legal vigente (el decreto escribe "Salarios Mínimos Mensuales Legales Vigentes (SMLMV)") | Decreto 1737 de 2015 (Función Pública) |
| ADRES | Administradora de los Recursos del Sistema General de Seguridad Social en Salud | sitio de la entidad (adres.gov.co) |
| FOSFEC | Fondo de Solidaridad de Fomento al Empleo y Protección al Cesante | Ley 1636 de 2013, art. 2 |
| FOVIS | Fondos Obligatorios para la Vivienda de Interés Social (de las cajas) | Decreto 1737 de 2015 |
| FONIÑEZ | Fondo para la Atención Integral de la Niñez y Jornada Escolar Complementaria | Decreto 1729 de 2008, art. 1 |
| PAE | Programa de Alimentación Escolar | Ministerio de Educación Nacional |
| Conciliación | trámite del art. 161 de la Constitución | Constitución (Función Pública) |
| Sanción | arts. 157 y 165 a 168 de la Constitución | Constitución (Función Pública) |

Sin término omitido: ya no queda ninguno en el glosario. También se agregaron fuentes para UVT (Estatuto Tributario, art. 868), SENA e ICBF (Ley 1636 y Ley 789) que se usan en las fichas nuevas. Las siglas se expanden en el primer uso dentro del cuerpo de cada ficha; el título de la ficha de cajas conserva "FOSFEC" sin expandir, porque las pruebas y la portada lo usan como texto de enlace. Sin fuente oficial hallada: ninguna de las pedidas. Sin expandir por falta de fuente consultada: IBC se expande con el texto del propio proyecto ("Ingreso Base de Cotización (IBC)"); "IPC" se escribe como "índice de precios al consumidor (IPC)", expresión que aparece en el Estatuto Tributario.

## Tarea B: numeración de cajas

El artículo de cajas a ADRES es el 28 en la ponencia de primer debate (p. 454) y el 32 en el texto aprobado y en la ponencia de segundo debate. Corregidos: `ProvisionVersion` de la ponencia de primer debate (artículo 28, localizador "p. 454", fuente el PDF de la ponencia), `docs/03` (fila de la tabla y nota "Corrección 17-12-2026", punto 6), `docs/05` y `docs/19`. La numeración de los artículos 37 a 39 no se tocó: la investigación no da números por versión.

## Tarea C: cuatro fichas

- Fichas: renta de personas naturales, exoneración de aportes hasta 3 SMLMV, cotización a salud por tramos y sobretasa de renta, con las siete partes de `docs/09`, un recuadro "Pendiente de verificación" (componente nuevo `PendienteVerificacion`) y sin ejemplo numérico ni calculadora.
- Contenido: 13 disposiciones (`content/provisions`), 43 versiones de disposición (texto nulo, `pending`, `draft`), 60 afirmaciones en `content/claims/pl-477-2026.json` (todas `draft`), 12 eventos de aprobación en primer debate (`official_record`, 3 a 4 de diciembre, fuente el texto aprobado) y 5 fuentes nuevas del proyecto (radicado, texto aprobado, ponencia de segundo debate, Portafolio y la nota de la ponencia de primer debate).
- Estado en plenarias: solo prensa (La Silla Vacía, Infobae), en texto de la ficha. No se registraron eventos de plenaria porque la investigación solo da "pendiente" o "no alcanzó a votar", que no son votos.
- Pruebas de contrato nuevas: cada ficha nueva tiene al menos una fuente oficial y toda afirmación numérica con fuente OCR (AP1 o P2) tiene el marcador en su línea del MDX (cada línea lleva `{/* claim:id */}`).

## Cifras leídas por OCR para revisión manual

Marcador en la ficha: "(cifra leída por OCR, pendiente de revisión manual)". Páginas de archivo PDF.

| Ficha | Valores | Fuente y página |
|---|---|---|
| Renta | tabla del ET 241 (720, 1.090, 1.700, 4.100, 8.670 UVT; 0, 9, 19, 28, 33, 39%) | AP1 p. 54-55; P2 p. 82-83 |
| Renta | renta exenta 25%, tope 630 UVT | AP1 p. 54; P2 p. 82 |
| Renta | límite 40%, máximo 1.180 UVT | AP1 p. 56 |
| Renta | tabla de retención (65, 95, 150, 360, 640 UVT; tabla parcialmente ilegible) | AP1 p. 57 |
| Renta | declarar: 1.040, 720 y 4.500 UVT | AP1 p. 57; P2 p. 85 |
| Renta | dividendos: 300 UVT y 10% | AP1 p. 55-56; P2 p. 83 |
| Renta | derogatoria del ET 254-1 desde 2027 | P2 p. 194 |
| Renta y sobretasa | derogatoria del ET 243 | AP1 p. 150; P2 p. 193 |
| Renta | números de artículo de P2 para ET 206, 331, 336, 383 (59, 62, 63, 64) | mapa de ANIF y secuencia, no leídos directamente |
| Exoneración | 3 SMLMV; salud 15%, ICBF 6%, SENA 4%; 1 de enero de 2027 | AP1 p. 32-34; P2 p. 59-60 |
| Exoneración | par. 4 del art. 204 sin el 4% (art. 31) | AP1 p. 35; P2 p. 62 |
| Exoneración | piso de SENA e ICBF (2026, IPC más 2 puntos) | AP1 p. 34; P2 sin página |
| Exoneración | propuesta del 14-12 (3 SMLMV) | P2 p. 6 |
| Salud | tabla 4; 4; 4,5; 5; 6; 7; 8; 8,5; 9% | AP1 p. 34-35; P2 p. 61-62 |
| Salud | independientes 12,5 a 15,5% | AP1 p. 34-35; P2 p. 61-62 |
| Salud | regímenes especiales (1,5; 1,5 y 2,5 puntos) | AP1 p. 34 |
| Sobretasa | par. 8: 5 puntos, 2027 a 2030, 38.000 UVT, anticipo 100% | AP1 p. 67; P2 p. 101-102 |
| Sobretasa | par. 2: 5 puntos, 40%, 120.000 UVT | AP1 p. 64-65; P2 p. 98-99 |
| Sobretasa | punto vial (1 punto) | AP1 p. 65 (parcial); P2 p. 99 |
| Sobretasa | "$2.000 millones" de un representante; sobretasa de 8% de la ponencia alternativa; aclaración del 14-12 | P2 p. 4 y p. 6 |

## Vacíos pendientes

- Revisión humana de todas las cifras de la tabla anterior contra el PDF original; hash y fecha de descarga de los PDF.
- Revisión profesional tributaria (renta, sobretasa) y laboral y de seguridad social (aportes, salud); todo sigue en borrador.
- Texto vigente del ET (206, 240, 241, 242, 243, 331, 336, 383, 592, 114-1), de la Ley 100 art. 204 y de la Ley 1122 art. 10; UVT y SMLMV de 2027 oficiales.
- Acta o registro nominal de las plenarias del 16 y 17 de diciembre; ponencia de segundo debate del Senado.
- Derogatoria del ET 254-1 y de la deducción de 72 UVT por dependiente por número en P1 y AP1; ET 206 num. 7 y 9; sentido de "no se gravan pensiones".
- Conflictos abiertos: punto vial (ANIF frente a P2), umbral de la sobretasa en pesos frente a UVT, "$5 millones" frente a "$5,5 millones", art. 22 del radicado frente a ANIF (`docs/03`).
- Inicio del art. 31 en AP1 y P2 (OCR perdió la tasa del empleador de 8,5%); número de P2 para ET 331, 336 y 383.
- Parágrafo 3 del ET 240 (no leído) y artículos 37 a 39 por versión.
- Forbes Colombia y La República quedaron sin agregar (no verificados o sin estos temas).
