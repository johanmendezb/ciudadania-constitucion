import type { Topic } from "@/content/topics";

export type AxisId = "estado" | "bolsillo";

export const AXES: { id: AxisId; title: string; intro: string }[] = [
  {
    id: "estado",
    title: "El Estado y tus derechos",
    intro: "Los poderes del Presidente, la organización del Estado, el empleo público, los fondos y activos públicos y las reglas de la DIAN.",
  },
  {
    id: "bolsillo",
    title: "Tu bolsillo",
    intro: "Renta, aportes, salud, impuestos al consumo, IVA y precios que podrían cambiar lo que pagas o recibes.",
  },
];

/** Temas de un eje ordenados por prioridad (1 primero). */
export function topicsByAxis(topics: Topic[], axis: AxisId): Topic[] {
  return topics.filter((t) => t.axis === axis).sort((a, b) => a.priority - b.priority);
}
