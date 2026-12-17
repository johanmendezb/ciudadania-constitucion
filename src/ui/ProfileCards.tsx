import Link from "next/link";
import { PROFILES } from "@/lib/profiles";
import { Icon } from "./icons";

/** Selector "¿Quién eres?": tarjetas grandes hacia /como-me-afecta/[perfil]. */
export function ProfileCards({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <section aria-labelledby="quien-eres" className="space-y-5">
      <div className="space-y-1">
        <H id="quien-eres" className="text-2xl font-semibold md:text-3xl">¿Quién eres?</H>
        <p className="prose-civic text-muted">Elige el que más se parezca a ti. Puedes mirar más de uno.</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROFILES.map((p) => (
          <li key={p.id}>
            <Link href={`/como-me-afecta/${p.id}/`} className="card card-link flex h-full items-start gap-4 p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primarysoft text-primaryink">
                <Icon name={p.id} size={30} />
              </span>
              <span className="space-y-1">
                <span className="card-title block font-serif text-lg font-semibold leading-snug">{p.label}</span>
                <span className="block text-sm text-muted">{p.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
