import type { ReactNode } from "react";
import { getRegistry } from "@/content/loader";

/** Primera oracion de la definicion, para el titulo de la sigla. */
function shortDefinition(def: string): string {
  const m = /^(.+?[.:])(\s|$)/.exec(def);
  return (m?.[1] ?? def).slice(0, 220);
}

type Entry = { term: string; title: string };

function acronyms(): Entry[] {
  return getRegistry()
    .glossary.filter((g) => g.defined && /^[A-ZÑÁÉÍÓÚ]{2,}$/.test(g.term))
    .map((g) => ({ term: g.term, title: `${g.term}: ${shortDefinition(g.definition)}` }));
}

function wrap(text: string, entries: Entry[], seen: Set<string>): ReactNode {
  const remaining = entries.filter((e) => !seen.has(e.term));
  if (remaining.length === 0) return text;
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${remaining.map((e) => e.term).join("|")})(?![\\p{L}\\p{N}])`, "u");
  const m = re.exec(text);
  const entry = m ? remaining.find((e) => e.term === m[1]) : undefined;
  if (!m || !entry) return text;
  seen.add(entry.term);
  return (
    <>
      {text.slice(0, m.index)}
      <abbr title={entry.title}>{m[1]}</abbr>
      {wrap(text.slice(m.index + m[1]!.length), entries, seen)}
    </>
  );
}

/**
 * Crea una funcion que envuelve la PRIMERA aparicion de cada sigla conocida (content/glossary.json)
 * en un <abbr> con su definicion. Una instancia por pagina: el "primer uso" se cuenta en todo el documento.
 */
export function makeGlossifier(): (text: string) => ReactNode {
  const entries = acronyms();
  const seen = new Set<string>();
  return (text: string) => wrap(text, entries, seen);
}
