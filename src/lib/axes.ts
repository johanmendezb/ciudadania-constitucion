import type { Topic } from "@/content/topics";
import type { IconName } from "@/ui/icons";

export type AxisId = "estado" | "bolsillo";

/** Clases de Tailwind completas (deben aparecer literales para que se generen). */
export type AxisStyle = {
  /** Banda de seccion a todo el ancho. */
  band: string;
  /** Texto de color del eje sobre fondo claro. */
  ink: string;
  /** Chip: fondo suave, borde y texto del eje. */
  chip: string;
  /** Icono en cuadro solido. */
  iconBox: string;
  /** Borde izquierdo de tarjeta. */
  accentBorder: string;
};

export const AXES: { id: AxisId; title: string; short: string; intro: string; icon: IconName; style: AxisStyle }[] = [
  {
    id: "estado",
    title: "El Estado y tus derechos",
    short: "Estado y derechos",
    intro: "Qué poderes tendría el Presidente y cómo cambiaría el Estado.",
    icon: "columnas",
    style: {
      band: "bg-estadosoft border-y border-estadoline",
      ink: "text-estadoink",
      chip: "border-estadoline bg-estadosoft text-estadoink",
      iconBox: "bg-estadosolid text-estadoon",
      accentBorder: "border-l-4 border-l-estadosolid",
    },
  },
  {
    id: "bolsillo",
    title: "Tu bolsillo",
    short: "Tu bolsillo",
    intro: "Qué podrías pagar o recibir por renta, aportes, salud e impuestos al consumo.",
    icon: "cartera",
    style: {
      band: "bg-bolsillosoft border-y border-bolsilloline",
      ink: "text-bolsilloink",
      chip: "border-bolsilloline bg-bolsillosoft text-bolsilloink",
      iconBox: "bg-bolsillosolid text-bolsilloon",
      accentBorder: "border-l-4 border-l-bolsillosolid",
    },
  },
];

export function axisMeta(id: AxisId) {
  return AXES.find((a) => a.id === id)!;
}

/** Temas de un eje ordenados por prioridad (1 primero). */
export function topicsByAxis(topics: Topic[], axis: AxisId): Topic[] {
  return topics.filter((t) => t.axis === axis).sort((a, b) => a.priority - b.priority);
}

/** Campos de D-038 que agrega el contenido; tolerantes a su ausencia mientras llegan. */
export type TopicImpact = { level?: "alto" | "medio"; reason?: string; why: string[] };

export function topicImpact(t: Topic): TopicImpact {
  const x = t as unknown as { impact?: "alto" | "medio"; impactReason?: string; whyItMatters?: string[] };
  return { level: x.impact, reason: x.impactReason, why: x.whyItMatters ?? [] };
}
