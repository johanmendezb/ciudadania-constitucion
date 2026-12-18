import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { getTopics, type Topic } from "@/content/topics";
import { isPreview } from "@/lib/mode";
import { getProgress } from "@/lib/progress";
import { AXES, topicImpact, topicsByAxis, type AxisId } from "@/lib/axes";
import { getCitizen } from "@/lib/citizen";
import { topicChip } from "@/lib/topic-status";
import { Icon } from "@/ui/icons";
import { ActionsSection } from "@/ui/ActionsSection";
import { AxisChip, ImpactBadge } from "@/ui/AxisChip";
import { ProgressHero } from "@/ui/ProgressTracker";
import { StatusChip } from "@/ui/StatusChip";
import { ProfileCards } from "@/ui/ProfileCards";
import { TopicCard } from "@/ui/TopicCard";

const STEPS = [
  { n: 1, title: "Elige tu perfil", text: "Dinos quién eres y te mostramos lo que más te toca." },
  { n: 2, title: "Lee los ejemplos", text: "Verás personas parecidas a ti, con lo que pasa hoy y lo que pasaría con la reforma." },
  { n: 3, title: "Simula tu caso", text: "Pon unos pocos datos. No salen de tu navegador." },
  { n: 4, title: "Actúa", text: "Prepara una carta a los ponentes o un derecho de petición. Tú la revisas y tú la envías." },
];

const TOP = 4;

function FeaturedTopic({ topic }: { topic: Topic }) {
  const c = getCitizen(topic);
  const why = topicImpact(topic).why.slice(0, 2);
  return (
    <Link href={`/temas/${topic.slug}/`} className="card card-link flex flex-col gap-3 border-2 border-estadosolid p-6 md:p-7">
      <span className="flex flex-wrap items-center gap-2">
        <AxisChip axis={topic.axis} />
        <ImpactBadge />
      </span>
      <h3 className="card-title text-2xl font-semibold md:text-3xl">{c.question}</h3>
      <p className="text-lg text-muted">{c.summary}</p>
      {why.length > 0 ? (
        <ul className="list-disc space-y-1.5 pl-5 text-lg">
          {why.map((w) => <li key={w}>{w}</li>)}
        </ul>
      ) : null}
      <span className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <StatusChip chip={topicChip(topic)} />
        <span className="inline-flex items-center gap-1 font-medium text-primaryink">
          Ver tema <Icon name="flecha" size={18} />
        </span>
      </span>
    </Link>
  );
}

function AxisBand({ axis, topics }: { axis: AxisId; topics: Topic[] }) {
  const meta = AXES.find((a) => a.id === axis)!;
  const sorted = topicsByAxis(topics, axis).slice(0, TOP);
  const total = topics.filter((t) => t.axis === axis).length;
  if (total === 0) return null;
  const [first, ...rest] = sorted;
  const feature = axis === "estado" && first?.slug === "articulo-7-facultades-extraordinarias";
  return (
    <section aria-labelledby={`eje-${axis}`} className={`full-bleed ${meta.style.band} py-10 md:py-14`}>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl md:h-16 md:w-16 ${meta.style.iconBox}`}>
            <Icon name={meta.icon} size={32} />
          </span>
          <div className="space-y-1">
            <h2 id={`eje-${axis}`} className={`text-3xl font-bold md:text-4xl ${meta.style.ink}`}>{meta.title}</h2>
            <p className="text-lg">{meta.intro}</p>
          </div>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {feature ? <li className="md:col-span-2"><FeaturedTopic topic={first} /></li> : null}
          {(feature ? rest : sorted).map((t) => (
            <li key={t.id}><TopicCard topic={t} /></li>
          ))}
        </ul>
        <p>
          <Link className="inline-flex min-h-11 items-center gap-1 font-medium" href={`/temas/#eje-${axis}`}>
            Ver los {total} temas de este eje <Icon name="flecha" size={18} />
          </Link>
        </p>
      </div>
    </section>
  );
}

export default function HomePage() {
  const reg = getRegistry();
  const topics = getTopics();
  const progress = getProgress();
  const project = reg.projects.find((p) => topics.some((t) => t.projectId === p.id)) ?? reg.projects[0];
  const popularName = project?.popularName ?? "Ley de Rescate Económico";

  if (reg.projects.length === 0) {
    return (
      <div className="card space-y-3 p-6 md:p-8">
        <h1 className="text-3xl font-semibold md:text-4xl">Ciudadanía y Constitución</h1>
        <p className="prose-civic">Aún no hay proyectos publicados con fuentes verificadas.</p>
      </div>
    );
  }

  return (
    <div className="space-y-14 md:space-y-20">
      <section aria-labelledby="titulo" className="space-y-6 pt-2">
        <h1 id="titulo" className="max-w-[26ch] text-3xl font-bold leading-tight md:max-w-[28ch] md:text-5xl">
          Entiende en 5 minutos cómo te podría afectar la {popularName}, que todavía se discute en el Congreso
        </h1>
        <p className="prose-civic text-lg text-muted">
          Ejemplos sencillos de lo que cambiaría para una persona como tú, cada uno con su fuente.
        </p>
        <p className="flex flex-wrap gap-3">
          <a className="btn" href="#quien-eres">Elige tu perfil <Icon name="flecha" size={18} /></a>
          {isPreview() ? <Link className="btn btn-ghost" href="/simulador/">Simula tu caso</Link> : null}
        </p>
        {progress ? <ProgressHero progress={progress} /> : null}
      </section>

      <ProfileCards />

      {topics.length > 0 ? (
        <div id="cambios" className="space-y-10">
          <AxisBand axis="estado" topics={topics} />
          <AxisBand axis="bolsillo" topics={topics} />
        </div>
      ) : null}

      {isPreview() ? <ActionsSection /> : null}

      <section aria-labelledby="como-usar" className="space-y-5">
        <h2 id="como-usar" className="text-2xl font-semibold md:text-3xl">Cómo usar esta página</h2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="card space-y-2 p-5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary font-serif text-lg font-bold text-onprimary">
                <span className="sr-only">Paso </span>{s.n}
              </span>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="profundizar" className="space-y-3">
        <h2 id="profundizar" className="text-2xl font-semibold">Para profundizar</h2>
        <p className="prose-civic text-muted">El proyecto tal como es, sin explicaciones.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {reg.projects.map((p) => (
            <li key={p.id}><Link href={`/proyectos/${p.slug}/`}>El proyecto, {p.popularName ?? p.title}</Link></li>
          ))}
          <li><Link href="/fuentes-y-metodologia/">Fuentes y metodología</Link></li>
          {isPreview() ? <li><Link href="/rutas-ciudadanas/">Rutas ciudadanas</Link></li> : null}
          {isPreview() ? <li><Link href="/glosario/">Glosario</Link></li> : null}
        </ul>
      </section>
    </div>
  );
}
