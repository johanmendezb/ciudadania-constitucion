# Estado del proyecto y arranque de un chat nuevo

**Actualizado:** 17-12-2026 · **Repositorio:** https://github.com/johanmendezb/ciudadania-constitucion (privado). Trabajo sobre `main`; las ramas `etapa-0` a `etapa-3` se conservan como historia de cada etapa.

Lee este documento primero. Después: `CLAUDE.md`, `docs/11-decision-log.md`, `docs/17-implementation-proposal.md` y el estado de la última etapa (`docs/22-stage-3-status.md`).

## 1. Qué está vivo

- **Producción:** nada desplegado. Railway tiene un proyecto vacío ("considerate-growth"); `RAILWAY_TOKEN` está en `.env` (ignorado por Git) y se comprobó con `railway status`. Hay `Dockerfile`, pero **nunca se ha construido** (no se probó con Docker).
- **Build de producción:** sin páginas del PL 477; solo `sin-contenido-publicado`, porque todo el contenido está en `draft` (D-014, D-022).
- **Vista previa:** `CONTENT_MODE=preview pnpm dev` muestra todo el contenido en borrador.

## 2. Qué se verificó y cómo

| Verificación | Cómo | Resultado al cierre |
|---|---|---|
| Lint, tipos, unit, build | `pnpm check` corrido por el orquestador tras cada etapa | exit 0; 49 pruebas Vitest |
| E2E + axe | `pnpm test:e2e` | 51 pruebas, reportado por el agente constructor; el orquestador no lo re-corrió en etapa 3 |
| Producción sin contenido del proyecto | `ls out/proyectos out/temas` | solo `sin-contenido-publicado` |
| Ningún texto de artículo inventado | todos los `fullText` del PL 477 son `null` (test de contrato) | OK |
| Cifras de PDF escaneados marcadas | `grep -c "cifra leída por OCR" content/topics/*.mdx` | 30 marcas en 4 fichas nuevas |
| Secretos fuera de Git | revisión de `git diff --cached` antes de cada commit | `.env` nunca en staging |

## 3. Contenido actual (todo `draft`)

- 1 proyecto, 5 versiones, 21 disposiciones, 60 versiones de disposición, eventos del 3 al 17 de diciembre, 37 fuentes.
- 6 fichas: artículo 7, cajas, renta de personas naturales, exoneración de aportes hasta 3 SMLMV, cotización a salud por tramos, sobretasa de renta.
- Páginas: inicio, proyecto, artículo, temas, rutas ciudadanas (solo lectura), glosario con fuentes oficiales, fuentes y metodología.

## 4. Qué sigue, en orden de prioridad

1. **Revisión humana de las 30 cifras de OCR** contra los PDF oficiales (lista con página en `docs/22-stage-3-status.md`). Bloquea publicar las 4 fichas nuevas.
2. **Revisión de abogado** de las 6 fichas, de D-023 (supuestos del estado derivado) y de la página de rutas ciudadanas. Sin revisor humano nada pasa a `published`.
3. **Actas oficiales** de las plenarias del 16 y 17 de diciembre: convertir eventos `reported_vote` en `official_vote`, resolver el conteo de eliminaciones de la Cámara y fechar las votaciones de cajas en Cámara.
4. **Certeza de las 12 aprobaciones de primer debate** (D-026): hoy `official_record`, deberían ser `official_vote` cuando se tenga el acta.
5. **Seguimiento legislativo** después del 17-12 (sesiones hasta el 21-12): votaciones nuevas, conciliación, sanción.
6. **Transcribir `fullText`** de los artículos prioritarios desde PDF oficial (habilita vista de artículo y comparador, etapa 3 de `docs/17`).
7. **Probar el `Dockerfile`** y decidir cuándo desplegar en Railway (D-021: no hay URL pública hasta tener contenido revisado).
8. **Wizard** (regla de cuota monetaria, D-020): bloqueado hasta tener la regla vigente del subsidio monetario y el SMLMV oficial a usar.
9. Inventario de los 161 artículos (bloqueante de `docs/15`) y temas sin ficha: IVA y consumo, fondos públicos, venta de activos, endeudamiento territorial, DIAN.

## 5. Roadmap y backlog con forma ya decidida

- **Contenido pre-generado (D-013):** una plantilla por `outcomeCode` × versión en `content/outcomes/`, y un test exige cobertura completa. Cero IA en runtime.
- **Árbol de vías (fase 3):** un texto revisado por hoja del árbol de `docs/06`; los gates de T-01 a T-05 de `docs/12` son tests obligatorios.
- **Generador documental (fase 4):** biblioteca de cláusulas revisadas por abogado; los hechos del usuario nunca salen del navegador. No empezar antes de completar la fase 3.
- **Pendiente de esquema:** `Provision` no guarda la Gaceta por disposición; `LegislativeEvent` no tiene `official_vote` en ningún evento todavía.

## 6. Lecciones que no dependen del estado (no repetirlas)

1. **Un número de artículo sin versión es un error.** El art. 22 es cajas en el radicado y otra materia en segundo debate; el de cajas a ADRES es el 28 en la ponencia de primer debate y el 32 después. Siempre `provisionId` + versión.
2. **La fecha del reporte de prensa no es la fecha de la votación.** El Senado votó la noche del 16-12; la prensa lo publicó el 17.
3. **Dos PDF oficiales están escaneados** (texto aprobado en primer debate y ponencia de segundo debate). Toda cifra leída de ellos lleva marca OCR hasta revisión manual.
4. **estatuto.co es secundaria** (Accounter, comercial), solo cubre primer debate y se desactualizó. No usarla como fuente de verdad.
5. **`output: "export"` falla con `generateStaticParams` vacío**: por eso existe la página `sin-contenido-publicado`.
6. **Los agentes constructores rellenan huecos si el prompt lo permite.** Funcionó prohibirlo explícitamente, pedir listas de "lo que quedó fuera" y verificar con `pnpm check` y `grep` sobre el resultado.
7. **Railway CLI con token de proyecto:** `set -a && . ./.env && set +a && railway status` (sin imprimir el token).
