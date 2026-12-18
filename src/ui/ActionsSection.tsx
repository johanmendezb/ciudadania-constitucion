import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { provisionStatusById } from "@/lib/topic-status";
import { Icon, type IconName } from "./icons";

type Action = {
  icon: IconName;
  title: string;
  text: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
};

const SENADO = "https://www.senado.gov.co/index.php/el-senado/senadores";
const CAMARA = "https://www.camara.gov.co/representantes";

const ACTIONS: Action[] = [
  {
    icon: "correo",
    title: "Escribe a los ponentes",
    text: "Los ponentes redactan el texto que se vota. Prepara una carta con tu observación.",
    links: [{ label: "Escribir a los ponentes", href: "/documentos/observacion-ponentes/" }],
  },
  {
    icon: "usuarios",
    title: "Contacta a tus representantes y senadores",
    text: "Busca sus datos de contacto en los directorios oficiales.",
    links: [
      { label: "Busca a tu senador en la página del Senado", href: SENADO, external: true },
      { label: "Busca a tu representante en la página de la Cámara", href: CAMARA, external: true },
    ],
  },
  {
    icon: "documento",
    title: "Presenta un derecho de petición",
    text: "Pídele a una entidad pública información o una respuesta por escrito.",
    links: [{ label: "Preparar mi derecho de petición", href: "/documentos/derecho-peticion/" }],
  },
  {
    icon: "microfono",
    title: "Participa en audiencias públicas",
    text: "Si se convoca una audiencia, la publicamos aquí.",
    links: [{ label: "Ver convocatorias", href: "/seguimiento/" }],
  },
  {
    icon: "idea",
    title: "Aporta un concepto técnico o ciudadano",
    text: "Si conoces el tema por tu trabajo o tu experiencia, explícalo con datos.",
    links: [{ label: "Preparar mi concepto", href: "/documentos/observacion-ponentes/" }],
  },
  {
    icon: "compartir",
    title: "Sigue las votaciones y comparte información verificada",
    text: "Revisamos las fuentes oficiales cada día. Compártelas con su enlace.",
    links: [{ label: "Ver el seguimiento", href: "/seguimiento/" }],
  },
];

/** El Senado aun no vota el articulo 7 segun el estado derivado (no se escribe a mano). */
function art7SenatePending(): boolean {
  const reg = getRegistry();
  const p = reg.provisions.find((x) => x.id === "pl-477-2026-art-7-facultades-extraordinarias");
  if (!p) return false;
  const st = provisionStatusById(p.id, p.projectId);
  return st.chamber !== null && st.senate === null;
}

/** "Qué puedes hacer ahora": las seis acciones ciudadanas, cada una con su boton (D-039). */
export function ActionsSection() {
  const senatePending = art7SenatePending();
  return (
    <section id="que-hacer" aria-labelledby="acciones" className="scroll-mt-24 space-y-5">
      <div className="space-y-2">
        <h2 id="acciones" className="text-2xl font-semibold md:text-3xl">Qué puedes hacer ahora</h2>
        <p className="prose-civic text-lg text-muted">
          No necesitas presentar una tutela para ejercer tu ciudadanía. Un proyecto en trámite todavía no se puede demandar, pero sí puedes participar.
          {senatePending ? " El Senado todavía no vota el artículo 7, así que hay tiempo para hacerte oír." : ""}
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ACTIONS.map((a) => (
          <li key={a.title} className="card flex h-full flex-col gap-3 p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primarysoft text-primaryink">
              <Icon name={a.icon} size={24} />
            </span>
            <h3 className="text-lg font-semibold leading-snug">{a.title}</h3>
            <p className="text-muted">{a.text}</p>
            <div className="mt-auto flex flex-col items-start gap-2 pt-1">
              {a.links.map((l) =>
                l.external ? (
                  <a key={l.href} href={l.href} rel="noopener noreferrer" className="btn btn-ghost text-left">
                    {l.label} <Icon name="externo" size={16} />
                  </a>
                ) : (
                  <Link key={l.href} href={l.href} className="btn">
                    {l.label} <Icon name="flecha" size={18} />
                  </Link>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
