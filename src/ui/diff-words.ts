import { diffWords } from "diff";

export type DiffKind = "same" | "added" | "removed";
export type DiffPart = { kind: DiffKind; text: string };

export type DiffResult = {
  parts: DiffPart[];
  addedWords: number;
  removedWords: number;
  identical: boolean;
};

const countWords = (s: string): number => s.split(/\s+/).filter(Boolean).length;

/**
 * Diferencia por palabras entre dos textos de la MISMA disposicion en dos versiones.
 * `before` es el texto base y `after` el texto comparado. Nunca fusiona ni mezcla
 * los textos: solo marca que se quito (removed) y que se agrego (added) al pasar de uno a otro.
 */
export function diffVersionTexts(before: string, after: string): DiffResult {
  const raw = diffWords(before, after);
  const parts: DiffPart[] = raw.map((p) => ({
    kind: p.added ? "added" : p.removed ? "removed" : "same",
    text: p.value,
  }));
  let addedWords = 0;
  let removedWords = 0;
  for (const p of parts) {
    if (p.kind === "added") addedWords += countWords(p.text);
    if (p.kind === "removed") removedWords += countWords(p.text);
  }
  return { parts, addedWords, removedWords, identical: addedWords === 0 && removedWords === 0 };
}
