import type { Metadata } from "next";
import Link from "next/link";
import { loadOrientador } from "@/domain/legal-paths/content";
import { DOC_TYPES } from "@/domain/legal-paths";
import { loadTemplate } from "@/drafts/load";
import { isPreview } from "@/lib/mode";
import { EmptyContent } from "@/ui/EmptyContent";

export const metadata: Metadata = { title: "Borradores de documentos" };

export default function DocumentsIndex() {
  if (!isPreview()) return <EmptyContent />;
  const o = loadOrientador();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold md:text-4xl">Borradores de documentos</h1>
      <p>
        Plantillas escritas de antemano, sin inteligencia artificial. Todo se genera en tu navegador y no se guarda. Son
        borradores: tú los revisas, los completas y los firmas, y la plataforma no radica nada por ti. Plantillas pendientes de revisión jurídica.
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {DOC_TYPES.map((d) => {
          const t = loadTemplate(d);
          return (
            <li key={d} className="space-y-2 rounded-xl border border-line bg-surface p-4">
              <h2 className="text-xl font-semibold">{o.routes[d]?.label}</h2>
              <p>{t.summary}</p>
              <Link href={`/documentos/${d}/`} className="inline-flex min-h-11 items-center font-medium">Abrir</Link>
            </li>
          );
        })}
      </ul>
      <p><Link href="/rutas-ciudadanas/">No sé cuál necesito: ir al orientador</Link></p>
    </div>
  );
}
