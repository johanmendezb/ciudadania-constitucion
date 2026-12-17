# Estado del proyecto y arranque de un chat nuevo

**Actualizado:** 17-12-2026 · **Repositorio:** https://github.com/johanmendezb/ciudadania-constitucion (público). Trabajo sobre `main`; las ramas `etapa-0` a `etapa-3` se conservan como historia de cada etapa.

Lee este documento primero. Después: `CLAUDE.md`, `docs/11-decision-log.md`, `docs/17-implementation-proposal.md`, `docs/22-stage-3-status.md`, `docs/24-infra-y-paginas.md` y `docs/25-textos-oficiales.md`.

## 1. Qué está vivo

- **Vista previa para revisión jurídica:** https://revision-juridica-production.up.railway.app/ (Railway, build con `CONTENT_MODE=preview`). Abierta, sin usuario ni contraseña por decisión del fundador (D-029); conserva banner fijo de borrador, `noindex` y `robots.txt` con `Disallow: /`. El soporte de autenticación sigue en el contenedor y se reactiva definiendo `PREVIEW_USER` y `PREVIEW_PASSWORD`.
- **Producción:** sin URL pública de contenido. El build de producción no genera páginas del PL 477, solo `sin-contenido-publicado`, porque todo el contenido está en `draft` (D-014, D-022).
- **Repositorio:** https://github.com/johanmendezb/ciudadania-constitucion (público, D-027). Trabajo sobre `main`.
- **CI verde** en GitHub Actions (lint, tipos, unitarias, build, e2e en preview y en producción).
- **Seguimiento legislativo diario en la nube:** una rutina programada corre a las 7:00 (hora de Bogotá) y abre un pull request con los cambios; una persona lo revisa antes de fusionar (D-028). Instrucciones de consulta y registro en `research/seguimiento/2026-12-17.md`, sección 5.
- **Paquete para el abogado revisor:** [docs/26](https://github.com/johanmendezb/ciudadania-constitucion/blob/main/docs/26-paquete-revision-juridica.md).

## 2. Qué se verificó y cómo

| Verificación | Cómo | Resultado |
|---|---|---|
| Lint, tipos, unit, build | `pnpm check` | exit 0; 56 pruebas Vitest |
| E2E + axe | `pnpm test:e2e` (preview) | exit 0; 66 pruebas |
| Producción sin contenido del proyecto | `pnpm test:e2e:prod`, `ls out/proyectos out/temas` | solo `sin-contenido-publicado` |
| Transcripción de textos oficiales | `docs/25-textos-oficiales.md`: 55 versiones, 22 con texto nativo del PDF y 33 por OCR | todas `pending`, sin cotejo humano |
| Etiqueta de fuente, página y OCR | prueba e2e en página de artículo y en ficha de tema | OK |
| Comparador de versiones (F-03) | prueba e2e: diff por palabras, sin mezclar cámaras, aviso si hay OCR | OK |
| Estado derivado de cajas | prueba e2e: eliminación reportada en Cámara y en Senado, ambas "reportada por prensa, pendiente de acta" | OK |
| Cifras de PDF escaneados marcadas | `grep -c "cifra leída por OCR" content/topics/*.mdx` | marcas en las 4 fichas de etapa 3 |
| Secretos fuera de Git | revisión de `git diff --cached` antes de cada commit | `.env` nunca en staging |
| Imagen Docker | construida y probada con `docker build` y `curl` (`docs/24`) | OK en preview y producción |

## 3. Contenido actual (todo `draft`)

- 1 proyecto, 5 versiones, 21 disposiciones, 60 versiones de disposición (55 con `fullText` transcrito: 22 nativas, 33 por OCR), eventos del 3 al 17 de diciembre, 49 fuentes (sin contar las del ejemplo ficticio).
- 6 fichas: artículo 7, cajas, renta de personas naturales, exoneración de aportes hasta 3 SMLMV, cotización a salud por tramos, sobretasa de renta.
- Páginas: inicio, proyecto, artículo (con comparador de versiones), temas, rutas ciudadanas (solo lectura), glosario con fuentes oficiales, fuentes y metodología, seguimiento, correcciones, privacidad.
- Correcciones de numeración del 17-12 en `content/changelog.json`, incluida la de cuota monetaria de cajas (arts. 33 a 35 en la ponencia de primer debate; 37 a 39 después).

## 4. Qué sigue, en orden de prioridad

1. **Revisión de abogado** con el paquete de `docs/26`: las 6 fichas, D-023 (supuestos del estado derivado), la página de rutas ciudadanas y la política de privacidad. Sin revisor humano nada pasa a `published`.
2. **Cotejo manual** de las cifras de OCR (`docs/22`) y de las 33 transcripciones por OCR (`docs/25`) contra los PDF. Bloquea publicar.
3. **Actas oficiales** de las plenarias del 16 y 17 de diciembre: convertir eventos `reported_vote` en `official_vote`, resolver el conteo de eliminaciones de la Cámara y la diferencia 38 frente a 32 votos en contra en el Senado.
4. **Certeza de las 12 aprobaciones de primer debate** (D-026): hoy `official_record`, deberían ser `official_vote` cuando se tenga el acta.
5. **Seguimiento legislativo** hasta el 21-12 (conciliación, sanción, publicación): lo hace la rutina diaria; revisar y fusionar sus pull requests.
6. **Completar `fullText` y versiones faltantes:** derogatorias (ET 243, 336, 254-1), alternativa del art. 35 FOVIS/PAE, y `ProvisionVersion` del art. 7 y de FOSFEC en radicado, primera ponencia y texto aprobado (`docs/25`).
7. **Wizard** (regla de cuota monetaria, D-020): bloqueado hasta tener la regla vigente del subsidio monetario y el SMLMV oficial a usar.
8. Inventario de los 161 artículos (bloqueante de `docs/15`) y temas sin ficha: IVA y consumo, fondos públicos, venta de activos, endeudamiento territorial, DIAN.

## 5. Roadmap y backlog con forma ya decidida

- **Contenido pre-generado (D-013):** una plantilla por `outcomeCode` × versión en `content/outcomes/`, y un test exige cobertura completa. Cero IA en runtime.
- **Árbol de vías (fase 3):** un texto revisado por hoja del árbol de `docs/06`; los gates de T-01 a T-05 de `docs/12` son tests obligatorios.
- **Generador documental (fase 4):** biblioteca de cláusulas revisadas por abogado; los hechos del usuario nunca salen del navegador. No empezar antes de completar la fase 3.
- **Pendiente de esquema:** `Provision` no guarda la Gaceta por disposición; `LegislativeEvent` no tiene `official_vote` en ningún evento todavía.

## 6. Lecciones que no dependen del estado (no repetirlas)

1. **Un número de artículo sin versión es un error.** El art. 22 es cajas en el radicado y otra materia en segundo debate; el de cajas a ADRES es el 28 en la ponencia de primer debate y el 32 después. Siempre `provisionId` + versión.
2. **La fecha del reporte de prensa no es la fecha de la votación.** El Senado votó la noche del 16-12; la prensa lo publicó el 17.
3. **Dos PDF oficiales están escaneados** (texto aprobado en primer debate y ponencia de segundo debate). Toda cifra y todo texto leído de ellos lleva marca OCR hasta revisión manual.
4. **estatuto.co es secundaria** (Accounter, comercial), solo cubre primer debate y se desactualizó. No usarla como fuente de verdad.
5. **`output: "export"` falla con `generateStaticParams` vacío**: por eso existe la página `sin-contenido-publicado`.
6. **Los agentes constructores rellenan huecos si el prompt lo permite.** Funcionó prohibirlo explícitamente, pedir listas de "lo que quedó fuera" y verificar con `pnpm check` y `grep` sobre el resultado.
7. **Railway CLI con token de proyecto:** `set -a && . ./.env && set +a && railway status` (sin imprimir el token).

## Actualización 17-12-2026 (tarde): rediseño "¿Cómo me afecta?"

- El sitio se organiza por perfiles (`/como-me-afecta/[perfil]`) y por temas como preguntas (D-030). La documentación del rediseño está en `docs/28-rediseno.md`.
- Hay 22 ejemplos de personas concretas que comparan "hoy" (ley vigente consolidada, `research/2026-12-17-reglas-vigentes.md`) con "con la propuesta". De ellos, 16 están completos, 5 son parciales y 1 está pendiente (Fuerza Pública). Los pesos se calculan en código con el SMLMV y la UVT de 2026 (D-032).
- En las fichas los ejemplos van primero; el estado por artículo, lo que falta verificar y las fuentes van plegados. En móvil, cada ficha mide menos de 9.000 px y el primer ejemplo empieza antes de 1.700 px (prueba e2e).
- El estado de cada tema se calcula sobre su disposición principal. Vacío abierto: el artículo 7 no está ubicado en el texto aprobado en primer debate (D-033).
- La vista previa de https://revision-juridica-production.up.railway.app quedó desplegada con el commit `0ec2d74`.
- Pendiente: fichas de IVA y consumo (el perfil "hogar" no tiene temas), y la regla vigente de la Fuerza Pública y de la base de cotización de independientes.
