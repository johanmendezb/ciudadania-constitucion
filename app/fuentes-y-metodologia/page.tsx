import type { Metadata } from "next";
import { getRegistry } from "@/content/loader";
import { SourceList } from "@/ui/SourceList";

export const metadata: Metadata = { title: "Fuentes y metodología" };

export default function SourcesPage() {
  const reg = getRegistry();
  return (
    <>
      <h1 className="text-3xl font-semibold md:text-4xl">Fuentes y metodología</h1>
      <section aria-labelledby="metodo" className="space-y-2">
        <h2 id="metodo" className="text-2xl font-semibold">Cómo trabajamos</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Cada afirmación enlaza a una fuente o se marca como hipótesis o interpretación.</li>
          <li>El estado de un proyecto se deriva de eventos fechados; no se almacena como un único &quot;aprobado&quot;.</li>
          <li>Un proyecto en trámite no es norma vigente.</li>
          <li>Cada dato indica su grado de certeza (texto oficial, votación oficial, reportada, análisis o ejemplo).</li>
        </ul>
      </section>
      <section aria-labelledby="fuentes" className="space-y-3">
        <h2 id="fuentes" className="text-2xl font-semibold">Fuentes registradas</h2>
        <SourceList sources={reg.sources} />
      </section>
    </>
  );
}
