# UX flows y contenido

## Sitemap inicial

- `/` Inicio / proyecto destacado / estado.
- `/proyectos/[slug]` Overview del proyecto, hitos, impactos clave.
- `/temas/[slug]` Explicación ciudadana por tema.
- `/proyectos/[slug]/articulos/[article]` texto exacto, versión y comparación.
- `/simulador` wizard personalizado.
- `/rutas-ciudadanas` guía de mecanismos.
- `/generar-borrador` acceso restringido por gate jurídico (fase 3).
- `/fuentes-y-metodologia` cómo verificar.

## Home

1. Estado claro: “En trámite / no es ley vigente”.
2. 3–5 cambios prioritarios con etiquetas como “aprobado en Cámara”, “pendiente en Senado”, “retirado en Senado”.
3. Accesos: “Entiende los cambios”, “Simula tu caso”, “Conoce tus herramientas ciudadanas”.
4. Última actualización y fuente oficial.

## Ficha ciudadana

Estructura por defecto:
1. **En una frase:** qué cambia.
2. **A quién podría afectar:** perfiles.
3. **Ejemplo:** datos ficticios redondos, cálculo visible.
4. **Estado:** etapa por cámara y fecha.
5. **Qué dice el artículo:** texto literal expandible.
6. **Qué no significa:** evitar interpretaciones exageradas.
7. **Fuentes y método:** enlaces primarios y secundarios.

## Wizard recomendado

Pantalla 0: elegir para qué quiere revisar impacto. Ej.: “Mi trabajo”, “Mi empresa”, “Mi caja”, “Mis compras/hogar”.

Pantalla 1: seleccionar perfil y situaciones que pueden coexistir (empleado y beneficiario de caja; empleador y consumidor).

Pantalla 2: datos mínimos. Mostrar por qué se pide cada dato. Ingreso mensual COP o SMLMV; situación laboral; número de trabajadores si es empleador; afiliación a caja solo cuando aplique.

Pantalla 3: resumen de datos antes de calcular.

Pantalla 4: resultado con escenario normativo vigente vs propuesta. Mostrar importe mensual/anual, fórmula, fuentes, fecha, versión y supuestos.

Pantalla 5: qué puedes hacer: consultar texto, compartir resumen anonimizado, participar, explorar vía jurídica.

## Ejemplo visual de resultado

“Con lo que ingresaste, esta propuesta podría aumentar el costo mensual de nómina en aproximadamente $X bajo el escenario [versión]. El valor es ilustrativo porque depende de la clasificación del empleador y de la base de cotización. La medida está [estado por cámara] y todavía no es ley vigente.”

## Orientador de vías

Pregunta principal: “¿Qué intentas resolver?”
- Entender una propuesta aún en debate -> guía y participación.
- Pedir una explicación o actuación a una entidad -> derecho de petición.
- Resolver afectación concreta y actual de un derecho fundamental -> evaluar tutela.
- Cuestionar una norma vigente frente a la Constitución -> evaluar acción pública.
- No sé -> explicación neutral y sugerir revisión humana.

## Accesibilidad y tono

- Español claro, sin infantilizar.
- Expandir siglas al primer uso.
- Cualquier gráfico debe tener alternativa textual.
- Nunca usar color como único indicador de estado.
- Botones con textos descriptivos; no “Continuar” repetido sin contexto.
- Evitar muros de texto. Profundidad progresiva: resumen, explicación, artículo, fuentes.
