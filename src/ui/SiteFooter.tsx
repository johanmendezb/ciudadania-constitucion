import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";

export const REPO_URL = "https://github.com/johanmendezb/ciudadania-constitucion";

export function SiteFooter() {
  const reg = getRegistry();
  const cutoff = reg.projects.map((p) => p.researchCutoff).sort().at(-1);
  const anyInForce = reg.projects.some((p) => deriveProjectStatus(p.id, reg.events).inForce);
  return (
    <footer className="mt-16 border-t border-line bg-surface2 px-4 py-8 text-sm text-muted">
      <div className="mx-auto max-w-5xl space-y-4">
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/fuentes-y-metodologia/">Fuentes y metodología</Link></li>
            <li><Link href="/seguimiento/">Seguimiento</Link></li>
            <li><Link href="/correcciones/">Correcciones</Link></li>
            <li><Link href="/privacidad/">Privacidad</Link></li>
            <li><a href={REPO_URL}>Código fuente (GitHub)</a></li>
          </ul>
        </nav>
        <p className="font-semibold text-ink">Sitio informativo. Esto es información general, no asesoría jurídica.</p>
        <ul className="list-disc space-y-1 pl-5">
          {reg.projects.length > 0 ? (
            <li>
              {anyInForce ? "Verifica la vigencia de cada norma en la fuente oficial." : "Un proyecto de ley en trámite no es ley vigente."}
              {cutoff ? ` Corte de la investigación: ${formatDate(cutoff)}.` : null}
            </li>
          ) : null}
          <li>Los resultados son estimaciones.</li>
          <li>La norma puede cambiar. Revisa siempre el texto oficial.</li>
          <li>Los borradores de documentos los revisas y los firmas tú.</li>
        </ul>
      </div>
    </footer>
  );
}
