import type { Registry } from "@/content/loader";

/** Ids a los que puede apuntar una entrada del registro de correcciones y que estan visibles en este modo. */
function visibleIds(reg: Registry): Set<string> {
  return new Set([...reg.events.map((e) => e.id), ...reg.provisions.map((p) => p.id), ...reg.projects.map((p) => p.id)]);
}

/** Correcciones visibles: una entrada que apunta a contenido no visible en este modo (p. ej. borrador) se oculta. */
export function visibleChangelog(reg: Registry) {
  const ids = visibleIds(reg);
  return reg.changelog
    .filter((c) => c.affectedIds.every((id) => ids.has(id)))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Ultima fecha registrada en el contenido visible (eventos y correcciones). Calculada, no escrita a mano. */
export function lastReviewDate(reg: Registry): string | undefined {
  const dates = [
    ...reg.events.flatMap((e) => [e.date, e.endDate ?? e.date]),
    ...visibleChangelog(reg).map((c) => c.date),
  ];
  return dates.sort().at(-1);
}
