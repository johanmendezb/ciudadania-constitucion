import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { getTopics, type Topic } from "@/content/topics";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { isPreview } from "@/lib/mode";
import { lastReviewDate } from "@/lib/review";
import { AXES, topicsByAxis, type AxisId } from "@/lib/axes";
import { getCitizen } from "@/lib/citizen";
import { topicChip } from "@/lib/topic-status";
import { Icon } from "@/ui/icons";
import { StatusChip } from "@/ui/StatusChip";
import { ProfileCards } from "@/ui/ProfileCards";
import { TopicCard } from "@/ui/TopicCard";

const STEPS = [
  { n: 1, title: "Elige tu perfil", text: "Dinos quién eres: ciudadano, trabajador, independiente, dueño de empresa, pensionado..." },
  { n: 2, title: "Lee los ejemplos", text: "Verás personas parecidas a ti, con lo que pasa hoy y lo que pasaría con la propuesta." },
  { n: 3, title: "Simula tu caso", text: "Con unos pocos datos que no salen de tu navegador, compara tu situación de hoy con la propuesta." },
  { n: 4, title: "Actúa", text: "Si quieres hacer algo, prepara una observación a los ponentes o un derecho de petición. Tú lo revisas y tú lo envías." },
];

const TOP = 4;

function FeaturedTopic({ topic }: { topic: Topic }) {
  const c = getCitizen(topic);
  return (
    <Link href={`/temas/${topic.slug}/`} className="card card-link flex flex-col gap-3 border-2 border-primary p-6 md:p-7">
      <span className="text-sm font-semibold uppercase tracking-wide text-primaryink">El tema que más pesa en este eje</span>
      <h3 className="card-title text-2xl font-semibold md:text-3xl">{c.question}</h3>
      <p className="text-lg text-muted">{c.summary}</p>
      <span className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <StatusChip chip={topicChip(topic)} />
        <span className="inline-flex items-center gap-1 font-medium text-primaryink">
          Ver tema <Icon name="flecha" size={18} />
        </span>
      </span>
    </Link>
  );
}

function AxisSection({ axis, topics }: { axis: AxisId; topics: Topic[] }) {
  const meta = AXES.find((a) => a.id === axis)!;
  const sorted = topicsByAxis(topics, axis).slice(0, TOP);
  const total = topics.filter((t) => t.axis === axis).length;
  if (total === 0) return null;
  const [first, ...rest] = sorted;
  const feature = axis === "estado" && first?.slug === "articulo-7-facultades-extraordinarias";
  return (
    <section aria-labelledby={`eje-${axis}`} className="space-y-4">
      <div className="space-y-1">
        <h2 id={`eje-${axis}`} className="text-2xl font-semibold md:text-3xl">{meta.title}</h2>
        <p className="prose-civic text-muted">{meta.intro}</p>
      </div>
      <ul className="grid gap-4">
        {feature ? <li><FeaturedTopic topic={first} /></li> : null}
        {(feature ? rest : sorted).map((t) => (
          <li key={t.id}><TopicCard topic={t} /></li>
        ))}
      </ul>
      <p>
        <Link className="inline-flex min-h-11 items-center gap-1 font-medium" href={`/temas/#eje-${axis}`}>
          Ver los {total} temas de este eje <Icon name="flecha" size={18} />
        </Link>
      </p>
    </section>
  );
}

export default function HomePage() {
  const reg = getRegistry();
  const topics = getTopics();
  const anyInForce = reg.projects.some((p) => deriveProjectStatus(p.id, reg.events).inForce);
  const lastReview = lastReviewDate(reg);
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
      <section aria-labelledby="titulo" className="space-y-5 pt-2">
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cautionline bg-cautionsoft px-3 py-1 text-cautionink">
            <Icon name="reloj" size={16} />
            {anyInForce ? "Verifica la vigencia en la fuente oficial" : "En trámite, no es ley"}
          </span>
          <span className="text-muted">Última revisión: {lastReview ? formatDate(lastReview) : "sin registros aún"}</span>
        </p>
        <h1 id="titulo" className="max-w-[24ch] text-4xl font-semibold leading-tight md:max-w-[26ch] md:text-5xl">
          Entiende en 5 minutos cómo te podría afectar la {popularName}, que todavía se discute en el Congreso
        </h1>
        <p className="prose-civic text-lg text-muted">
          Explicamos con ejemplos sencillos qué cambiaría para una persona como tú. Todo con su fuente, y sin
          opiniones políticas.
        </p>
        <p className="flex flex-wrap gap-3 pt-1">
          <a className="btn" href="#quien-eres">Empezar: ¿quién eres? <Icon name="flecha" size={18} /></a>
          {isPreview() ? <Link className="btn btn-ghost" href="/simulador/">Simula tu caso</Link> : null}
          <Link className="inline-flex min-h-11 items-center" href="/seguimiento/">
            Seguimiento diario del trámite · última revisión: {lastReview ? formatDate(lastReview) : "sin registros aún"}
          </Link>
        </p>
      </section>

      <ProfileCards />

      {topics.length > 0 ? (
        <div id="cambios" className="space-y-6">
          <p className="prose-civic text-muted">
            Cada tema responde una pregunta. Ninguno es todavía una ley aprobada.
          </p>
          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-8">
            <AxisSection axis="estado" topics={topics} />
            <AxisSection axis="bolsillo" topics={topics} />
          </div>
        </div>
      ) : null}

      {isPreview() ? (
        <section aria-labelledby="acciones" className="space-y-4">
          <h2 id="acciones" className="sr-only">Qué puedes hacer ahora</h2>
          <p className="flex flex-wrap gap-3">
            <Link className="btn" href="/simulador/">Simula tu caso <Icon name="flecha" size={18} /></Link>
            <Link className="btn btn-ghost" href="/rutas-ciudadanas/">Haz algo con esto <Icon name="flecha" size={18} /></Link>
          </p>
        </section>
      ) : null}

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

      <section aria-labelledby="herramientas" className="card space-y-4 bg-primarysoft p-6 md:p-8">
        <h2 id="herramientas" className="text-2xl font-semibold md:text-3xl">Tus herramientas ciudadanas</h2>
        <blockquote className="prose-civic font-serif text-xl leading-snug">
          No necesitas presentar una tutela para ejercer tu ciudadanía. Puedes informarte, revisar una norma y, si
          identificas una posible contradicción con la Constitución, ejercer la acción pública de
          inconstitucionalidad cuando esa norma sea demandable.
        </blockquote>
        <p className="prose-civic text-muted">
          Un proyecto de ley en trámite todavía no es una norma demandable. Mientras tanto, puedes participar y hacer
          llegar tu opinión.
        </p>
        {isPreview() ? (
          <p><Link className="btn" href="/rutas-ciudadanas/">Ver mis herramientas ciudadanas <Icon name="flecha" size={18} /></Link></p>
        ) : (
          <p className="text-muted">Esta guía estará disponible pronto.</p>
        )}
      </section>

      <section aria-labelledby="profundizar" className="space-y-3">
        <h2 id="profundizar" className="text-2xl font-semibold">Para profundizar</h2>
        <p className="prose-civic text-muted">Si prefieres leer el proyecto tal como es, sin explicaciones.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {reg.projects.map((p) => (
            <li key={p.id}><Link href={`/proyectos/${p.slug}/`}>Proyecto: {p.popularName ?? p.title}</Link></li>
          ))}
          <li><Link href="/fuentes-y-metodologia/">Fuentes y metodología</Link></li>
          {isPreview() ? <li><Link href="/glosario/">Glosario</Link></li> : null}
        </ul>
      </section>
    </div>
  );
}
