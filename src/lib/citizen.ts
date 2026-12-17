import type { TopicExample } from "@/content/schema";
import type { Topic } from "@/content/topics";
import type { ProfileId } from "@/lib/profiles";

/** Vista ciudadana de una ficha: los campos vienen del frontmatter validado (src/content/schema/topic.ts). */
export type CitizenExample = TopicExample;
export type ExampleBasis = TopicExample["basis"];

export type Citizen = {
  /** Siempre true: el esquema exige los campos ciudadanos. Se conserva para las plantillas. */
  structured: true;
  question: string;
  summary: string;
  /** Incluye "ciudadano" (D-034) aunque src/lib/profiles.ts aún no lo liste como tarjeta. */
  profiles: Topic["profiles"];
  whoIsAffected: string[];
  whoIsNot: string[];
  examples: CitizenExample[];
  notMeaning: string[];
  pending: string[];
};

export function getCitizen(t: Topic): Citizen {
  return {
    structured: true,
    question: t.question,
    summary: t.summary,
    profiles: t.profiles,
    whoIsAffected: t.whoIsAffected,
    whoIsNot: t.whoIsNot,
    examples: t.examples,
    notMeaning: t.notMeaning,
    pending: t.pending,
  };
}

export function topicsForProfile(topics: Topic[], profile: ProfileId): Topic[] {
  return topics.filter((t) => t.profiles.includes(profile));
}
