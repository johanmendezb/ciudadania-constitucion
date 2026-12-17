# 29. Estado derivado: herencia del primer debate y estado agregado por tema

Extensión de D-023 (el orquestador registra la decisión en `docs/11-decision-log.md`).

## Regla de herencia

`deriveProvisionStatus` (`src/domain/status/derive.ts`) aplica a una disposición un evento del proyecto (sin `provisionId`) así:

- Sanción y publicación: siempre (D-023 original).
- Aprobación (`approved`) de las comisiones conjuntas: solo si la disposición tiene una `ProvisionVersion` en la versión legislativa de etapa `first_debate_approved`. Una disposición que no estaba en ese texto no hereda la aprobación.
- Si la disposición ya tiene su propio evento de aprobación en comisiones, manda el propio.
- Los eventos de plenaria del proyecto no se propagan a las disposiciones.
- Se conserva la certeza del evento de origen y el detalle dice "(aplica a todo el texto aprobado en primer debate)".

## Estado agregado de un tema

Un tema tiene varias disposiciones. La tarjeta usa la disposición principal: la primera listada en el tema que esté en el texto aprobado en primer debate; si ninguna lo está, la primera listada (`src/lib/topic-status.ts`). El texto siempre dice quién y qué falta (por ejemplo "Aprobado en comisiones · falta plenaria de la Cámara y plenaria del Senado"). Si otras disposiciones del tema tienen un estado distinto se añade "algunos puntos tienen un estado distinto".

## Caso conocido

El artículo 7 solo tiene `ProvisionVersion` en la ponencia de segundo debate, no en el texto aprobado en primer debate; por la regla, no hereda la aprobación de comisiones y su tarjeta dice que no hay registro del primer debate para ese artículo. Para mostrarlo como aprobado en comisiones hace falta una fuente que lo ubique en el texto de primer debate y su `ProvisionVersion`.
