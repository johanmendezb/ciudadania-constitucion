import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { getTopics } from "@/content/topics";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { isPreview } from "@/lib/mode";
import { lastReviewDate } from "@/lib/review";
import { StatusBadge } from "@/ui/StatusBadge";

const BUTTON = "inline-block rounded border-2 border-blue-900 bg-white px-4 py-2 font-medium text-blue-900 underline";

export default function HomePage() {
  const reg = getRegistry();
  const topics = getTopics();
  const anyInForce = reg.projects.some((p) => deriveProjectStatus(p.id, reg.events).inForce);
  const cutoff = reg.projects.map((p) => p.researchCutoff).sort().at(-1);
  const lastReview = lastReviewDate(reg);
  return (
    <>
      <h1 className="text-2xl font-bold">Proyectos de ley</h1>
      <p className="text-sm">
        <Link className="text-blue-900 underline" href="/seguimiento/">
          Seguimiento diario del trámite · última revisión: {lastReview ? formatDate(lastReview) : "sin registros aún"}
        </Link>
      </p>
      {reg.projects.length === 0 ? (
        <p>Aún no hay proyectos publicados con fuentes verificadas.</p>
      ) : (
        <>
          <p>
            <strong>{anyInForce ? "Verifique la vigencia en la fuente oficial." : "En trámite, no es ley vigente."}</strong>
            {cutoff ? ` Corte de la investigación: ${formatDate(cutoff)}.` : null}
          </p>
          <nav aria-label="Accesos principales" className="flex flex-wrap gap-3">
            <a className={BUTTON} href="#cambios">Entiende los cambios</a>
            <button type="button" disabled className="inline-block rounded border-2 border-slate-500 bg-slate-100 px-4 py-2 text-slate-800">
              Simula tu caso (aún no disponible)
            </button>
            {isPreview() ? (
              <Link className={BUTTON} href="/rutas-ciudadanas/">Conoce tus herramientas ciudadanas</Link>
            ) : (
              <button type="button" disabled className="inline-block rounded border-2 border-slate-500 bg-slate-100 px-4 py-2 text-slate-800">
                Conoce tus herramientas ciudadanas (aún no disponible)
              </button>
            )}
          </nav>
        </>
      )}

      {topics.length > 0 ? (
        <section id="cambios" aria-labelledby="cambios-h" className="space-y-2">
          <h2 id="cambios-h" className="text-xl font-semibold">Cambios prioritarios</h2>
          <p>
            Cada ficha muestra el estado por disposición, cámara y fecha, con lo que falta. Ninguna es una propuesta
            aprobada como ley.
          </p>
          <ul className="list-disc space-y-1 pl-6">
            {topics.map((t) => (
              <li key={t.id}>
                <Link className="text-blue-900 underline" href={`/temas/${t.slug}/`}>{t.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {reg.projects.length > 0 ? (
        <ul className="space-y-6">
          {reg.projects.map((p) => (
            <li key={p.id} className="space-y-2">
              <h2 className="text-xl font-semibold">
                <Link className="text-blue-900 underline" href={`/proyectos/${p.slug}/`}>{p.title}</Link>
              </h2>
              <p>{p.summary}</p>
              <StatusBadge status={deriveProjectStatus(p.id, reg.events)} />
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
