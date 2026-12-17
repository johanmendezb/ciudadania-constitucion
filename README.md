# Ciudadanía y Constitución

[![CI](https://github.com/johanmendezb/ciudadania-constitucion/actions/workflows/ci.yml/badge.svg)](https://github.com/johanmendezb/ciudadania-constitucion/actions/workflows/ci.yml)

**Paquete inicial de producto, investigación y especificaciones para construir con Claude Code.**

> Estado de investigación: corte de fuentes al **17 de diciembre de 2026**. El PL 477/2026 Cámara – 328/2026 Senado seguía en trámite de segundo debate al momento de esta fotografía. El proyecto **no debe publicarse como ley vigente** ni presentarse como texto definitivo.

## Qué es el producto

Una plataforma cívica, independiente y apartidista que ayuda a las personas a entender proyectos normativos, explorar posibles efectos sobre su situación, consultar la fuente jurídica original y conocer vías constitucionales disponibles. Cuando proceda, la plataforma ayuda a estructurar borradores de documentos, pero no decide por el usuario, no promete resultados y no reemplaza asesoría jurídica.

**Mensaje central propuesto:**

> No necesitas presentar una tutela para ejercer tu ciudadanía. Puedes informarte, revisar una norma y, si identificas una posible contradicción con la Constitución, ejercer la acción pública de inconstitucionalidad cuando esa norma sea demandable.

La precisión es deliberada: la acción pública no se presenta contra un proyecto de ley que aún está en trámite como si ya fuera una norma vigente; la tutela tampoco es una demanda abstracta contra una ley.

## Estructura

- **Empieza aquí:** `docs/23-estado-y-arranque.md` (estado, qué sigue y lecciones).

- `CLAUDE.md`: instrucciones para trabajar este repositorio con Claude Code.
- `docs/01-product-vision.md`: misión, principios y alcance.
- `docs/02-prd.md`: requisitos de producto.
- `docs/03-state-of-bill.md`: corte legislativo y control de versiones.
- `docs/04-art7-analysis.md`: análisis del artículo 7 y la JEP.
- `docs/05-cajas-analysis.md`: cajas de compensación y FOSFEC.
- `docs/06-public-legal-paths.md`: tutela, acción pública y canales.
- `docs/07-tech-spec.md`: arquitectura y tecnología.
- `docs/08-domain-model.md`: modelo de datos.
- `docs/09-ux-flows.md`: flujos y contenido.
- `docs/10-legal-privacy-guardrails.md`: seguridad, privacidad y límites legales.
- `docs/11-decision-log.md`: decisiones registradas y pendientes.
- `docs/12-roadmap-acceptance.md`: roadmap y criterios de aceptación.
- `docs/13-research-methodology.md`: metodología de investigación y publicación.
- `docs/14-sources.md`: fuentes y enlaces.
- `docs/15-open-questions.md`: vacíos que deben resolverse antes del lanzamiento.
- `docs/16-prompts.md`: prompts originales del usuario y prompt de investigación.
- `content/impact-catalog.md`: primer catálogo temático y perfiles.
- `research/research-snapshot.md`: resumen corregido del informe de investigación recibido.

## Orden recomendado de implementación

1. Leer `CLAUDE.md` y todos los documentos de `docs/`.
2. Implementar primero el sitio explicativo con un registro de fuentes versionado.
3. Construir el motor de reglas determinista y el wizard de impacto individual.
4. Añadir el módulo de vías jurídicas y generación de borradores como fase posterior, con revisión experta obligatoria antes de presentar.
5. No habilitar el generador jurídico hasta que las fuentes, estados procesales, plantillas y guardrails hayan sido revisados por un abogado colombiano.

## Advertencia sobre cobertura

Este paquete no afirma haber completado una auditoría jurídica independiente de los 161 artículos. La investigación disponible identificó los principales grupos de impacto y verificó novedades legislativas hasta el 17 de diciembre de 2026. El proyecto debe mantener un backlog de revisión artículo por artículo y no publicar análisis faltantes como si estuvieran verificados. Ver `docs/15-open-questions.md`.
