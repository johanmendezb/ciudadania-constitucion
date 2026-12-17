import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { getTopics } from "@/content/topics";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { isPreview } from "@/lib/mode";
import { lastReviewDate } from "@/lib/review";
import { Icon } from "@/ui/icons";
import { ProfileCards } from "@/ui/ProfileCards";
import { TopicCard } from "@/ui/TopicCard";

const STEPS = [
  { n: 1, title: "Elige tu perfil", text: "Dinos quién eres: trabajador, independiente, dueño de empresa, pensionado..." },
  { n: 2, title: "Lee los ejemplos", text: "Verás personas parecidas a ti, con lo que pasa hoy y lo que pasaría con la propuesta." },
  { n: 3, title: "Si quieres, mira el artículo exacto", text: "Cada ejemplo enlaza al texto oficial y a su fuente, para que lo verifiques tú mismo." },
];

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
          <Link className="inline-flex min-h-11 items-center" href="/seguimiento/">
            Seguimiento diario del trámite · última revisión: {lastReview ? formatDate(lastReview) : "sin registros aún"}
          </Link>
        </p>
      </section>

      <ProfileCards />

      {topics.length > 0 ? (
        <section id="cambios" aria-labelledby="cambios-h" className="space-y-5">
          <div className="space-y-1">
            <h2 id="cambios-h" className="text-2xl font-semibold md:text-3xl">Los temas más importantes</h2>
            <p className="prose-civic text-muted">
              Cada tema responde una pregunta. Ninguno es todavía una ley aprobada.
            </p>
          </div>
          <ul className="grid gap-4 md:grid-cols-2">
            {topics.map((t) => (
              <li key={t.id}><TopicCard topic={t} /></li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="como-usar" className="space-y-5">
        <h2 id="como-usar" className="text-2xl font-semibold md:text-3xl">Cómo usar esta página</h2>
        <ol className="grid gap-4 md:grid-cols-3">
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
