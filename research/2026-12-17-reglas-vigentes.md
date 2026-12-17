# Reglas vigentes (lado "hoy") para los 22 ejemplos

Fecha de consulta: 2026-12-17. Todo el texto de abajo es literal de fuentes oficiales consolidadas, salvo donde dice "resumen". Los textos de la web se trataron como datos. Cada fuente tiene su ficha en `content/sources/` (ids entre paréntesis).

Fuentes usadas: Normograma de la DIAN (Estatuto Tributario compilado); Secretaría del Senado (pie de página de cada ley: "Última actualización: 15 de diciembre de 2026, Diario Oficial 53.711 del 3 de diciembre de 2026"); Normograma de la Procuraduría (Ley 21 de 1982, Decreto 159 de 2026); Normograma de Cancillería (Decreto 1469 de 2025). No se pudo cargar el Gestor Normativo de Función Pública (error de certificado) ni SUIN-Juriscol (no se intentó tras el fallo; la Secretaría y los normogramas cubrieron todo).

Limitación general: en el Normograma de la DIAN las "Notas de vigencia" se cargan por script y no se leyeron. La última modificación se tomó de la etiqueta que antecede a cada artículo (por ejemplo "modificado por el artículo 34 de la Ley 2010 de 2019"). La página de la DIAN no muestra fecha de actualización; las de la Secretaría sí (15 de diciembre de 2026).

## 1. Impuesto de renta de personas naturales (tema renta-personas-naturales)

### 1.1 Estatuto Tributario art. 241, tabla vigente (src-dian-normograma-estatuto-tributario-vigente)
- Última modificación: art. 34 de la Ley 2010 de 2019. URL: https://normograma.dian.gov.co/dian/compilacion/docs/estatuto_tributario.htm (ancla #241).
- Texto: "El impuesto sobre la renta de las personas naturales residentes en el país [...] se determinará de acuerdo con la siguiente tabla:". La tabla es una imagen (https://normograma.dian.gov.co/dian/compilacion/docs/graficas/estatuto_tributario_obj_20.gif), leída visualmente:

| Desde (UVT) | Hasta (UVT) | Tarifa marginal | Impuesto |
|---|---|---|---|
| 0 | 1.090 | 0% | 0 |
| >1.090 | 1.700 | 19% | (Base gravable en UVT menos 1.090 UVT) x 19% |
| >1.700 | 4.100 | 28% | (Base en UVT menos 1.700 UVT) x 28% + 116 UVT |
| >4.100 | 8.670 | 33% | (Base en UVT menos 4.100 UVT) x 33% + 788 UVT |
| >8.670 | 18.970 | 35% | (Base en UVT menos 8.670 UVT) x 35% + 2.296 UVT |
| >18.970 | 31.000 | 37% | (Base en UVT menos 18.970 UVT) x 37% + 5.901 UVT |
| >31.000 | en adelante | 39% | (Base en UVT menos 31.000 UVT) x 39% + 10.352 UVT |

- Desbloquea: renta-personas-naturales, Andrés (ingeniero, 1.000 UVT): hoy pagaría 0 (cae en el tramo 0% hasta 1.090 UVT; la propuesta le da 25,2 UVT). Ojo: la lectura de la tabla viene de una imagen; conviene una segunda lectura humana.
- Conflicto: ninguno con la exposición de motivos (dice 0% hasta 1.090 y 35% y 37% sobre 8.670 y 18.970, igual que la tabla).

### 1.2 Estatuto Tributario art. 206 numeral 10 (renta exenta del 25%)
- Última modificación: numeral modificado por el art. 2 de la Ley 2277 de 2022.
- Texto: "El veinticinco por ciento (25%) del valor total de los pagos laborales limitada anualmente a setecientos noventa (790) UVT. El cálculo de esta renta exenta se efectuará una vez se detraiga del valor total de los pagos laborales recibidos por el trabajado, los ingresos no constitutivos de renta, las deducciones y las demás rentas exentas diferentes a la establecida en el presente numeral."
- Desbloquea: Sofía (gerente de ventas, 4.000 UVT laborales). Hoy el 25% serían 1.000 UVT pero el tope es 790 UVT (la propuesta lo baja a 630).
- Conflicto: ninguno; la exposición de motivos también dice 790 UVT. Nota: el art. 336 num. 3 pone además un límite global a rentas exentas y deducciones (ver 1.5), que el ejemplo no calcula.

### 1.3 Dividendos de personas naturales: ET arts. 242, 331 y 254-1
- Art. 242, última modificación art. 3 de la Ley 2277 de 2022: los dividendos "provenientes de distribución de utilidades que hubieren sido consideradas como ingreso no constitutivo de renta ni ganancia ocasional conforme a lo dispuesto en el numeral 3 del artículo 49 de este Estatuto, integrarán la base gravable del impuesto sobre la renta y complementarios y estarán sujetas a la tarifa señalada en el artículo 241 de este Estatuto." Los de utilidades gravadas (par. 2 art. 49) van a la tarifa del art. 240.
- Art. 331 (modificado por art. 6 de la Ley 2277 de 2022): "Se sumarán las rentas líquidas cedulares obtenidas en las rentas de trabajo, de capital, no laborales, de pensiones y de dividendos y participaciones. A esta renta líquida gravable le será aplicable la tarifa señalada en el artículo 241".
- Art. 254-1 (adicionado por art. 5 de la Ley 2277 de 2022): descuento tributario sobre la renta líquida cedular de dividendos: 0% hasta 1.090 UVT; desde ahí "(Renta líquida cedular de dividendos y participaciones en UVT menos 1.090 UVT) x 19%".
- Desbloquea: Camila (500 UVT de dividendos de utilidades que ya tributaron). Hoy no hay una tarifa propia: los dividendos se suman a las demás rentas y pagan por la tabla del art. 241 (0% hasta 1.090 UVT en total); como sus 500 UVT no pasan de 1.090 UVT, el descuento del 254-1 sería 0. Si ella no tiene otros ingresos, hoy pagaría 0 UVT (la propuesta: 20 UVT). Si tiene otros ingresos, el impuesto depende de la suma. Es una lectura de resumen, pendiente de revisión tributaria.
- Conflicto: la exposición de motivos no se contrastó para dividendos (no se localizó). La ponencia dice que deroga el art. 254-1 desde 2027 (research/2026-12-17-temas-faltantes.md, punto 6).

### 1.4 Estatuto Tributario art. 592 numeral 1 (quién no declara)
- Última modificación: numeral modificado por el art. 75 de la Ley 788 de 2002 (cifras en UVT por el art. 51 de la Ley 1111 de 2006).
- Texto: "Los contribuyentes personas naturales y sucesiones ilíquidas que no sean responsables del impuesto a las ventas, que en el respectivo año o período gravable hayan obtenido ingresos brutos inferiores a 1.400 UVT y que el patrimonio bruto en el último día del año o período gravable no exceda de 4.500 UVT."
- Art. 593 (asalariados): no declaran quienes tengan 80% de ingresos laborales, patrimonio bruto de hasta 4.500 UVT, y no sean responsables de IVA (el texto leído conserva además otros requisitos en numerales y parágrafos que no se transcribieron aquí).
- Desbloquea: Laura (cajera, ingresos brutos 900 UVT, patrimonio 1.000 UVT, no responsable de IVA). Hoy tampoco declara (900 es menor que 1.400; 1.000 no pasa de 4.500). La propuesta baja el tope de ingresos a 1.040 UVT.
- Conflicto: el proyecto (ponencia) dice 1.040 UVT; la ley vigente dice 1.400 UVT. No es un conflicto de la exposición de motivos, es un cambio propuesto. Se anota para evitar presentar 1.040 como regla actual.

### 1.5 Estatuto Tributario art. 336 (límite de rentas exentas y deducciones)
- Última modificación: art. 7 de la Ley 2277 de 2022. Texto num. 3: "siempre que no excedan el cuarenta (40%) del resultado del numeral anterior, que en todo caso no puede exceder de mil trescientas cuarenta (1.340) UVT anuales." Y: "el trabajador podrá deducir, en adición al límite establecido en el inciso anterior, setenta y dos (72) UVT por dependiente hasta un máximo de cuatro (4) dependientes."
- Desbloquea: ningún ejemplo actual lo usa. Confirma lo que la exposición de motivos dice (1.340 UVT; 72 UVT por dependiente, máximo 4).

### 1.6 Estatuto Tributario art. 383 (retención en la fuente laboral)
- Última modificación: inciso 1 y tabla por el art. 42 de la Ley 2010 de 2019. Su tabla es una imagen que no se leyó. Ningún ejemplo la usa. Pendiente si se agrega un tema de retención.

## 2. Sobretasa de renta (tema sobretasa-de-renta)

### 2.1 Estatuto Tributario art. 240 (tarifa y sobretasa)
- Última modificación: art. 10 de la Ley 2277 de 2022.
- Texto inciso 1: "La tarifa general del impuesto sobre la renta aplicable a las sociedades nacionales y sus asimiladas [...] será del treinta y cinco por ciento (35%)."
- Parágrafo 2: "Las instituciones financieras, [las entidades aseguradoras y reaseguradoras, las sociedades comisionistas de bolsa de valores, las sociedades comisionistas agropecuarias, las bolsas de bienes y productos agropecuarios, agroindustriales o de otros commodities y los proveedores de infraestructura del mercado de valores] deberán liquidar cinco (5) puntos adicionales al impuesto sobre la renta y complementarios durante los periodos gravables 2023, 2024, 2025, 2026 y 2027 siendo en total la tarifa del cuarenta por ciento ( 40%). Los puntos adicionales de los que trata el presente parágrafo solo son aplicables a las personas jurídicas que, en el año gravable correspondiente, tengan una renta gravable igual o superior a ciento veinte mil (120.000) UVT."
- Parágrafo 3: puntos adicionales solo para actividades de carbón (CIIU 0510 y 0520) y petróleo crudo (CIIU 0610) según precios (otras actividades extractivas y de hidroeléctricas se leen en parágrafos que no se transcribieron). No hay en el art. 240 una sobretasa general de 5 puntos para empresas no financieras de renta alta.
- Desbloquea:
  - Empresa grande, 40.000 UVT, no financiera: hoy tarifa 35%, sin sobretasa de 5 puntos (salvo que sea de carbón, petróleo u otra actividad de los parágrafos 3 o siguientes).
  - Panadería, 500 UVT: hoy 35%, sin sobretasa.
  - Banco, 130.000 UVT: hoy ya paga 5 puntos adicionales (tarifa 40%) en 2023 a 2027, porque supera 120.000 UVT.
- Conflicto: la exposición de motivos del radicado dice que la sobretasa financiera "ya existe y dejaría de aplicarse en 2028 a 2030"; el texto vigente dice que se liquida en 2023 a 2027. El ejemplo del banco dice "2027, 2028, 2029 y 2030": 2027 ya está cubierto por la ley vigente; lo nuevo serían 2028 a 2030. Corregir el ejemplo para decirlo. (La referencia a "2028 a 2030" de la exposición de motivos no encaja con la ley; no se pudo reconciliar sin el texto del radicado.)

## 3. Aportes de nómina (tema exoneracion-aportes-3-smlmv)

### 3.1 Estatuto Tributario art. 114-1 (exoneración de aportes)
- Artículo adicionado por el art. 65 de la Ley 1819 de 2016; parágrafo 2 modificado por el art. 135 de la Ley 2010 de 2019; parágrafo 6 adicionado por el art. 31 de la Ley 2133 de 2021. (Hay "Notas del Editor" cargadas por script que no se leyeron.)
- Texto inciso 1: "Estarán exoneradas del pago de los aportes parafiscales a favor del Servicio Nacional del Aprendizaje (SENA), del Instituto Colombiano de Bienestar Familiar (ICBF) y las cotizaciones al Régimen Contributivo de Salud, las sociedades y personas jurídicas y asimiladas contribuyentes declarantes del impuesto sobre la renta y complementarios, correspondientes a los trabajadores que devenguen, individualmente considerados, menos de diez (10) salarios mínimos mensuales legales vigentes."
- Inciso 2: "Así mismo las personas naturales empleadoras estarán exoneradas de la obligación de pago de los aportes parafiscales al SENA, al ICBF y al Sistema de Seguridad Social en Salud por los empleados que devenguen menos de diez (10) salarios mínimos legales mensuales vigentes. Lo anterior no aplicará para personas naturales que empleen menos de dos trabajadores, los cuales seguirán obligados a efectuar los aportes de que trata este inciso."
- Parágrafo 1: "Los empleadores de trabajadores que devenguen diez (10) salarios mínimos legales mensuales vigentes o más [...] seguirán obligados a realizar los aportes parafiscales y las cotizaciones".
- Desbloquea los 4 ejemplos:
  - Panadería (8 empleados, 1 a 2 SMLMV): hoy exonerada (SENA, ICBF y salud del empleador). La propuesta no cambia el resultado.
  - Estudio de arquitectura (empleado de 5 SMLMV): hoy exonerado por ese empleado (5 es menor que 10).
  - Jairo (persona natural, 3 trabajadores): hoy exonerado por los que ganen menos de 10 SMLMV, porque emplea dos o más.
  - Rosa (persona natural, 7 trabajadores): hoy también exonerada (el texto vigente solo excluye a quienes emplean menos de dos). El tope de 5 trabajadores es nuevo en la propuesta: Rosa es el caso donde sí cambia algo. El ejemplo hoy no lo dice.
- Conflicto: la exposición de motivos dice "hasta 10 SMLMV". El texto vigente dice "menos de diez"; con 10 SMLMV exactos o más, hay obligación de aportar (parágrafo 1). Es un matiz menor. Además, la exposición de motivos no menciona el límite de 2 trabajadores de las personas naturales, que es lo que Jairo y Rosa necesitan.

## 4. Cotización a salud (tema cotizacion-salud-por-tramos)

### 4.1 Ley 100 de 1993 art. 204 y Ley 1122 de 2007 art. 10
- Ley 100 art. 204 inciso 1 modificado por el art. 10 de la Ley 1122 de 2007 (src-senado-ley-100-1993-art-204, src-senado-ley-1122-2007-art-10). URLs: http://www.secretariasenado.gov.co/senado/basedoc/ley_0100_1993_pr004.html y http://www.secretariasenado.gov.co/senado/basedoc/ley_1122_2007.html. Pie: actualizada al 15 de diciembre de 2026.
- Texto: "La cotización al Régimen Contributivo de Salud será, a partir del primero (1°) de enero del año 2007, del 12,5% del ingreso o salario base de cotización, el cual no podrá ser inferior al salario mínimo. La cotización a cargo del empleador será del 8.5% y a cargo del empleado del 4%."
- Parágrafo 1: "La base de cotización de las personas vinculadas mediante contrato de trabajo o como servidores públicos [...] será la misma contemplada en el sistema general de pensiones de esta Ley." Parágrafo 3: "Cuando se devenguen mensualmente más de 20 salarios mínimos legales vigentes, la base de cotización podrá ser limitada a dicho monto por el Consejo Nacional de Seguridad Social en Salud." Parágrafo 4 (Ley 1607 de 2012): exonera a las sociedades de la cotización de salud por trabajadores de hasta diez salarios mínimos.
- Desbloquea: Laura (1,5 SMLMV) y Camilo (4,5 SMLMV): hoy el trabajador aporta 4% del ingreso base en ambos (la exposición de motivos dice lo mismo, sin conflicto). Camilo: 4,5 x 4% = 0,18 SMLMV, como dice el ejemplo.
- Sandra (independiente, 8 SMLMV): el 12,5% está confirmado, pero la regla del ingreso base del 40% de los ingresos NO se encontró en las leyes consolidadas leídas. La Ley 1122 art. 18 está derogada (por el art. 267 de la Ley 1753 de 2015) y el art. 244 de la Ley 1955 de 2019 fue declarado inexequible (C-068 de 2020, según resultados de búsqueda no oficiales; no se leyó la sentencia). Sandra queda PARCIAL: base del 40% pendiente de fuente primaria.
- Conflicto: ninguno con la exposición de motivos en el 4% del trabajador; el 12,5% y el 40% del independiente quedan por verificar.

## 5. Cajas de compensación (tema cajas-de-compensacion)

### 5.1 Ley 789 de 2002 art. 3 (subsidio familiar en dinero) (src-senado-ley-789-2002-art-3)
- URL: http://www.secretariasenado.gov.co/senado/basedoc/ley_0789_2002.html. Pie: actualizada al 15 de diciembre de 2026. Sin etiqueta de modificación visible en el encabezado del artículo.
- Texto: "Tienen derecho al subsidio familiar en dinero los trabajadores cuya remuneración mensual, fija o variable no sobrepase los cuatro (4) salarios mínimos legales mensuales vigentes, smlmv, siempre y cuando laboren al menos 96 horas al mes; y que sumados sus ingresos con los de su cónyuge o compañero (a), no sobrepasen seis (6) salarios mínimos legales mensuales vigentes, smlmv."
- La propuesta (art. 37) baja esos topes a 2 SMLMV individual y 3 SMLMV conjunto, con 96 horas mínimas (sin cambio).
- Desbloquea:
  - Mónica (1,8 SMLMV, pareja sin ingresos, 160 horas): hoy cumple (1,8 no pasa de 4; 1,8 no pasa de 6; 160 horas no es menos de 96). Con la propuesta también cumpliría: no hay cambio.
  - Julián (1,8 SMLMV, pareja 1,5): hoy cumple (suman 3,3, que no pasan de 6; individual 1,8 no pasa de 4). Con la propuesta perdería el derecho (3,3 es mayor que 3). Es el caso donde el cambio importa. Se ofrece como lectura de las reglas; el derecho también depende de las demás condiciones (personas a cargo, art. 3 parágrafo 1).
- Conflicto: no se contrastó con la exposición de motivos (no tiene regla actual sobre esto en el material revisado).

### 5.2 Ley 21 de 1982 arts. 11 y 12 (aporte del 4% al subsidio familiar) (src-procuraduria-ley-21-1982-arts-11-12)
- URL: https://apps.procuraduria.gov.co/Normograma/compilacion/docs/ley_0021_1982.htm. La Secretaría del Senado no tiene la ley en la ruta probada.
- Art. 12 num. 1: "El cuatro por ciento (4%) para proveer el pago de subsidio familiar." (aportes de empleadores del sector privado). Num. 2: "El dos por ciento (2%) para el Servicio Nacional de Aprendizaje (SENA)". El art. 11 num. 1 repite el 4% para los aportes de la Nación, departamentos y municipios.
- Desbloquea: la empresa con nómina de 100 SMLMV: hoy aporta 4% (4 SMLMV) y la ley los destina "para proveer el pago de subsidio familiar" (no a salud). El artículo 32 de la ponencia destinaría 0,5 puntos a salud vía ADRES. Estado: PARCIAL, porque la distribución interna de ese 4% (cuota monetaria, subsidio en especie, fondos) está en otras normas, p. ej. Ley 789 art. 16, que no se leyó. Además, la regla aplica al grupo de empleadores de los arts. 7 y 8; el ejemplo asume una empresa privada común.
- Conflicto: ninguno con el texto; el ejemplo decía "no está verificado a qué se destina hoy": ahora sí se sabe que el 4% va a subsidio familiar.

### 5.3 Ley 1636 de 2013 arts. 6 y 23 (FOSFEC) (src-senado-ley-1636-2013-arts-6-23)
- URL: http://www.secretariasenado.gov.co/senado/basedoc/ley_1636_2013.html. Pie: actualizada al 15 de diciembre de 2026.
- Art. 6 num. 2: "Los recursos del Fondo de Solidaridad de Fomento al Empleo y Protección al Cesante (Fosfec), el cual a su vez se financiará con los recursos del Fondo de Subsidio al Empleo y Desempleo (Fonede) de que trata el artículo 6o de la Ley 789 de 2002 y los recursos de que trata el artículo 46 de la Ley 1438 de 2011."
- Art. 23: "Las Cajas de Compensación Familiar administrarán el Fondo de Solidaridad de Fomento al Empleo y Protección al Cesante del cual realizarán los pagos del Mecanismo de Protección al Cesante." Parágrafo 1: el Gobierno reglamenta las condiciones de administración, que "podrán tener como destino la financiación de los diversos mecanismos de aseguramiento del Sistema General de Seguridad Social, a través de terceros."
- Desbloquea: Ana (cesante). Hoy el FOSFEC es administrado por las cajas y paga los beneficios del mecanismo de protección al cesante; los porcentajes de apropiación están en el art. 23 y su reglamento (no leído). PARCIAL: falta el reglamento (porcentajes). Los arts. 33 y 34 de la ponencia no tienen votación verificada, como ya dice la ficha.
- Conflicto: ninguno.

## 6. Artículo 7, facultades extraordinarias (tema articulo-7-facultades-extraordinarias)

### 6.1 Ley 909 de 2004 art. 44 (derechos del empleado de carrera si se suprime el cargo) y art. 46 (src-senado-ley-909-2004-art-44)
- URL: http://www.secretariasenado.gov.co/senado/basedoc/ley_0909_2004_pr001.html. Pie: actualizada al 15 de diciembre de 2026. Art. 46 modificado por el art. 228 del Decreto 19 de 2012.
- Art. 44: "Los empleados públicos de carrera administrativa, que como consecuencia de la liquidación, reestructuración, supresión o fusión de entidades, organismos o dependencias, o del traslado de funciones de una entidad a otra, o por modificación de planta de personal, se les supriman los cargos de los cuales sean titulares, tendrán derecho preferencial a ser incorporados en empleo igual o equivalente de la nueva planta de personal, y de no ser posible podrán optar por ser reincorporados a empleos iguales o equivalentes o a recibir indemnización."
- Parágrafo 2 (tabla de indemnización): menos de 1 año: 45 días de salario; 1 año o más y menos de 5: 45 días por el primer año y 15 por cada año siguiente; 5 años o más y menos de 10: 45 días el primer año y 20 por cada siguiente; 10 años o más: 45 días el primer año y 40 por cada siguiente (y proporcionalmente por meses). Parágrafo 3: no se suprimen empleos con indemnización sin disponibilidad presupuestal.
- Art. 46: las reformas de planta "deberán motivarse, fundarse en necesidades del servicio o en razones de modernización de la Administración y basarse en justificaciones o estudios técnicos".
- Desbloquea: Marta (funcionaria de carrera). Hoy ya tiene derecho preferencial a incorporación, reincorporación o indemnización. El proyecto remite al mismo art. 44, así que su protección parece igual. Conflicto: ninguno.

### 6.2 Ley 790 de 2002 art. 12 (protección especial) (src-senado-ley-790-2002-art-12)
- URL: http://www.secretariasenado.gov.co/senado/basedoc/ley_0790_2002.html.
- Texto: "De conformidad con la reglamentación que establezca el Gobierno Nacional, no podrán ser retirados del servicio en el desarrollo del Programa de Renovación de la Administración Pública las madres cabeza de familia sin alternativa económica, las personas con limitación física, mental, visual o auditiva, y los servidores que cumplan con la totalidad de los requisitos, edad y tiempo de servicio, para disfrutar de su pensión de jubilación o de vejez en el término de tres (3) años contados a partir de la promulgación de la presente ley." Apartes condicionalmente exequibles.
- Desbloquea: Héctor (a 2 años de pensionarse). PARCIAL: la protección vigente que se encontró es la de ese programa de 2002 (plazo de tres años desde la promulgación de esa ley), no una regla permanente. No se verificó una regla vigente actual para reestructuraciones posteriores; la propuesta crea una protección propia. No decir "hoy está protegido" con base en esta norma.
- Conflicto: ninguno, pero se debe evitar confundir los dos textos de "tres años".

### 6.3 Ley 80 de 1993 art. 32 num. 3 (contratos de prestación de servicios del Estado) (src-senado-ley-80-1993-art-32)
- URL: http://www.secretariasenado.gov.co/senado/basedoc/ley_0080_1993.html.
- Texto: "Son contratos de prestación de servicios los que celebren las entidades estatales para desarrollar actividades relacionadas con la administración o funcionamiento de la entidad. Estos contratos sólo podrán celebrarse con personas naturales cuando dichas actividades no puedan realizarse con personal de planta o requieran conocimientos especializados. En ningún caso estos contratos generan relación laboral ni prestaciones sociales y se celebrarán por el término estrictamente indispensable." (apartes condicionalmente exequibles).
- Desbloquea: Pedro (contratista). PARCIAL: hoy la regla es esta; el artículo 7 propuesto añade una limitación específica (no contratar para reemplazar empleos suprimidos). El ejemplo de Pedro puede citar esta regla como contexto. No se leyó jurisprudencia sobre contrato realidad.

### 6.4 Fuerza Pública
- Andrés (integrante de la Fuerza Pública): NO se encontró una regla vigente sobre la planta de personal de la Fuerza Pública en las fuentes consultadas. Queda "pendiente de verificar".

## 7. Salario mínimo y UVT de 2026

- SMLMV 2026: $1.750.905. Decreto 1469 de 2025 art. 1 ("Fijar a partir del primero (1o) de enero de 2026 como Salario Mínimo Legal Mensual, la suma de UN MILLÓN SETECIENTOS CINCUENTA MIL NOVECIENTOS CINCO PESOS ($1.750.905)"; https://cancilleria.gov.co/normograma/compilacion/docs/decreto_1469_2025.htm). El Consejo de Estado suspendió provisionalmente ese decreto (auto del 12 de febrero de 2026, proceso 2026-00004) con efectos diferidos hasta un nuevo acto; el Decreto 159 de 2026 art. 1 lo fijó "transitoriamente" en la misma suma de $1.750.905 (https://apps.procuraduria.gov.co/Normograma/compilacion/docs/decreto_0159_2026.htm). El normograma anota que el Decreto 159 "cumplió su objeto al levantarse la medida de suspensión del Decreto 1469". El valor de 2026 es el mismo en ambos. No se verificó el estado final del proceso judicial. Valor de 2027: no hay fuente.
- UVT 2026: $52.374. Resolución DIAN 000238 de 2025, art. 1: "Fijar en cincuenta y dos mil trescientos setenta y cuatro pesos ($52.374) el valor de la Unidad de Valor Tributario -UVT que regirá durante el año 2026" (https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0238_2025.htm). Valor de 2027: hay búsquedas que hablan de un proyecto de resolución de la DIAN, pero no es acto vigente y no se leyó la fuente oficial; no usar.
- Los ejemplos pueden seguir en unidades (SMLMV, UVT). Con estos valores se podría añadir equivalencia en pesos de 2026, p. ej. 720 UVT = $37.709.280 y 1.090 UVT = $57.087.660 (calculado: UVT x $52.374; no es cifra de la fuente).

## 8. Resumen de ejemplos (22)

| Estado | Cantidad | Ejemplos |
|---|---|---|
| Desbloqueados con texto vigente | 16 | Renta: Andrés, Laura, Sofía, Camila. Sobretasa: empresa grande, panadería, banco. Exoneración: panadería, estudio, Jairo, Rosa. Salud: Laura, Camilo. Cajas: Mónica, Julián. Art. 7: Marta |
| Parciales | 5 | Sandra (falta base del 40% del independiente), empresa de 100 SMLMV (falta distribución interna del 4%), Ana (falta reglamento FOSFEC), Pedro (regla general; la limitación es nueva), Héctor (regla de 2002, no permanente) |
| Sin regla | 1 | Andrés, Fuerza Pública |

## 9. Conflictos y avisos para la revisión

1. Sobretasa financiera: la ley vigente ya la tiene hasta 2027 (no empezaría en 2027 con la propuesta). El texto del ejemplo del banco necesita ajuste.
2. Exoneración de aportes: el límite es "menos de 10 SMLMV", no "hasta 10". Y las personas naturales con 2 o más trabajadores ya están exoneradas hoy: el cambio para Rosa es real y para Jairo no hay cambio. La exposición de motivos no lo dice.
3. Declarar renta: hoy el tope de ingresos brutos es 1.400 UVT; el proyecto lo baja a 1.040 UVT.
4. Subsidio familiar: hoy 4 SMLMV individual y 6 SMLMV conjunto; el proyecto propone 2 y 3. Julián pasaría de tener derecho a no tenerlo según el texto propuesto (si el artículo sobrevive; la prensa reporta que los arts. 37 a 39 fueron eliminados en ambas cámaras).
5. Dividendos: hoy no hay tarifa propia; se suman a la tabla del art. 241 con el descuento del art. 254-1.
6. Tabla del ET 241 leída de una imagen (los números 116, 788, 2.296, 5.901 y 10.352 salen de la imagen); pedir verificación humana o contraste con el texto de la Secretaría del Senado (la ruta probada del Estatuto en la Secretaría agotó el tiempo de espera).
7. El Gestor Normativo de Función Pública (funcionpublica.gov.co) falló por error de certificado desde este entorno; el Normograma de la DIAN y la Secretaría del Senado fueron las fuentes primarias.
8. No se leyó la exposición de motivos original; los contrastes con ella usan lo ya transcrito en research/2026-12-17-temas-faltantes.md y en las fichas de los temas.
