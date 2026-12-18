import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopics } from "@/content/topics";
import { getCitizen, topicsForProfile, type CitizenExample } from "@/lib/citizen";
import { topicImpact, topicsByAxis } from "@/lib/axes";
import { PROFILES, getProfile, type Profile } from "@/lib/profiles";
import { AxisChip, ImpactBadge } from "@/ui/AxisChip";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { ExampleCard } from "@/ui/ExampleCard";
import { makeGlossifier } from "@/ui/Gloss";
import { Icon } from "@/ui/icons";
import { StatusChip } from "@/ui/StatusChip";
import { topicChip } from "@/lib/topic-status";
import type { Topic } from "@/content/topics";

type Params = { perfil: string };

export function generateStaticParams(): Params[] {
  return PROFILES.map((p) => ({ perfil: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { perfil } = await params;
  return { title: getProfile(perfil)?.title ?? "Cómo me afecta" };
}

function fits(profile: Profile, ex: CitizenExample): boolean {
  const text = `${ex.persona} ${ex.situation}`.toLowerCase();
  return profile.keywords.some((k) => text.includes(k.toLowerCase()));
}

/** Ejemplos cuya persona se parece al perfil; si ninguno, el primero (siempre hay uno que ilustra el tema). */
function examplesFor(profile: Profile, topic: Topic): CitizenExample[] {
  const all = getCitizen(topic).examples;
  const matching = all.filter((e) => fits(profile, e));
  return matching.length > 0 ? matching : all.slice(0, 1);
}

export default async function ProfilePage({ params }: { params: Promise<Params> }) {
  const { perfil } = await params;
  const profile = getProfile(perfil);
  if (!profile) notFound();
  const byProfile = topicsForProfile(getTopics(), profile.id);
  // El perfil ciudadano muestra primero el eje del Estado (D-034); los demas, por eje y prioridad.
  const topics = profile.id === "ciudadano"
    ? [...topicsByAxis(byProfile, "estado"), ...topicsByAxis(byProfile, "bolsillo")]
    : byProfile;
  const gloss = makeGlossifier();
  return (
    <div className="space-y-10">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Cómo me afecta", href: "/como-me-afecta/" }, { label: profile.title }]} />
      <header className="flex items-start gap-4">
        <span className="hidden h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primarysoft text-primaryink sm:grid">
          <Icon name={profile.id} size={34} />
        </span>
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold md:text-4xl">{profile.title}</h1>
          <p className="prose-civic text-lg text-muted">{profile.intro}</p>
          <p className="prose-civic text-sm text-muted">
            Los ejemplos usan números sencillos. Tu caso puede dar otro resultado.
          </p>
        </div>
      </header>

      {topics.length === 0 ? (
        <section className="card space-y-3 p-6">
          <h2 className="text-xl font-semibold">Todavía no tenemos temas para este perfil</h2>
          <p className="prose-civic">
            El proyecto aún podría tocarte. Mira{" "}
            <Link href="/temas/">todos los temas</Link> para revisar si alguno aplica a tu situación.
          </p>
        </section>
      ) : (
        <ul className="space-y-12">
          {topics.map((t) => {
            const c = getCitizen(t);
            const examples = examplesFor(profile, t);
            return (
              <li key={t.id}>
                <section aria-labelledby={`t-${t.slug}`} className="space-y-4">
                  <div className="space-y-2">
                    <p className="flex flex-wrap items-center gap-2">
                      <AxisChip axis={t.axis} />
                      {topicImpact(t).level === "alto" ? <ImpactBadge /> : null}
                    </p>
                    <h2 id={`t-${t.slug}`} className="text-2xl font-semibold">{c.question}</h2>
                    <p className="prose-civic text-lg">{gloss(c.summary)}</p>
                    <StatusChip chip={topicChip(t)} />
                  </div>
                  {examples.map((e) => (
                    <ExampleCard key={e.persona + e.situation} example={e} gloss={gloss} />
                  ))}
                  {examples.length === 0 ? (
                    <p className="rounded-xl border border-line bg-surface2 p-3 text-muted">
                      Este tema aún no tiene ejemplo. Lo verás en la página completa.
                    </p>
                  ) : null}
                  <p>
                    <Link className="btn btn-ghost" href={`/temas/${t.slug}/`}>
                      Ver tema completo <Icon name="flecha" size={18} />
                    </Link>
                  </p>
                </section>
              </li>
            );
          })}
        </ul>
      )}

      <nav aria-label="Otros perfiles" className="space-y-2 border-t border-line pt-6">
        <h2 className="text-lg font-semibold">¿Te identificas con otro perfil?</h2>
        <ul className="flex flex-wrap gap-2">
          {PROFILES.filter((p) => p.id !== profile.id).map((p) => (
            <li key={p.id}>
              <Link className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 no-underline hover:border-primary" href={`/como-me-afecta/${p.id}/`}>
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
