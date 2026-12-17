import type { Metadata } from "next";
import { getLegalPaths } from "@/content/topics";
import { getRegistry } from "@/content/loader";
import { getSourcesByIds } from "@/content/queries";
import { demandableProvisionVersions } from "@/domain/legal-paths/gates";
import { loadOrientador } from "@/domain/legal-paths/content";
import { deriveProjectStatus } from "@/domain/status/derive";
import { Orientador } from "@/ui/legal/Orientador";
import { isPreview } from "@/lib/mode";
import { EmptyContent } from "@/ui/EmptyContent";
import { SourceList } from "@/ui/SourceList";

export const metadata: Metadata = { title: "Rutas ciudadanas" };

export default function LegalPathsPage() {
  // Educacion general (no hechos del proyecto), pero se mantiene tras la misma puerta de vista previa por ahora.
  if (!isPreview()) return <EmptyContent />;
  const paths = getLegalPaths();
  const reg = getRegistry();
  const orientador = loadOrientador();
  const project = reg.projects[0];
  const inForce = project ? deriveProjectStatus(project.id, reg.events).inForce : false;
  const demandableCount = project
    ? demandableProvisionVersions(reg.versions.filter((v) => v.projectId === project.id), reg.provisionVersions).length
    : 0;
  const leafSources = [...new Set(Object.values(orientador.leaves).flatMap((l) => l.sourceIds))];
  const srcMap = Object.fromEntries(
    getSourcesByIds(leafSources).map((x) => [x.id, { id: x.id, title: x.title, url: x.url }]),
  );
  return (
    <>
      <h1 className="text-3xl font-semibold md:text-4xl">Rutas ciudadanas</h1>
      <p>
        Orientación jurídica general: no es asesoría jurídica. Esta página no radica nada por ti. Lo que respondes no sale
        de tu navegador ni se guarda.
      </p>
      <p>{paths.keyMessage}</p>

      <Orientador content={orientador} inForce={inForce} demandableCount={demandableCount} sources={srcMap} />

      <section aria-labelledby="arbol" className="space-y-4">
        <h2 id="arbol" className="text-2xl font-semibold">Las tres vías, en resumen</h2>
        {paths.tree.map((n) => (
          <div key={n.id} className="space-y-2 rounded-xl border border-line p-4">
            <h3 className="font-semibold">{n.question}</h3>
            <p>{n.answer}</p>
            {n.routes.length > 0 ? (
              <ul className="list-disc space-y-1 pl-6">{n.routes.map((r) => <li key={r}>{r}</li>)}</ul>
            ) : null}
            {n.conditions.length > 0 ? (
              <ul className="list-disc space-y-1 pl-6">{n.conditions.map((r) => <li key={r}>{r}</li>)}</ul>
            ) : null}
            {n.warning ? <p className="font-medium">{n.warning}</p> : null}
          </div>
        ))}
      </section>

      <section aria-labelledby="elementos" className="space-y-2">
        <h2 id="elementos" className="text-2xl font-semibold">Elementos mínimos de una acción pública</h2>
        <p>{paths.requiredElements.intro}</p>
        <ol className="list-decimal space-y-1 pl-6">{paths.requiredElements.items.map((i) => <li key={i}>{i}</li>)}</ol>
        <p>La jurisprudencia constitucional exige además que los cargos cumplan cinco mínimos:</p>
        <ul className="list-disc space-y-1 pl-6">
          {paths.argumentMinimums.map((m) => (
            <li key={m.name}><strong>{m.name}:</strong> {m.text}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="canales" className="space-y-2">
        <h2 id="canales" className="text-2xl font-semibold">Canales verificados para la acción pública</h2>
        <ul className="space-y-2">
          {paths.channels.map((c) => (
            <li key={c.url}>
              <a className="font-medium" href={c.url} rel="noopener noreferrer">{c.title}</a>
              <span className="block text-sm text-muted">{c.note}</span>
            </li>
          ))}
        </ul>
        <p>{paths.channelNote}</p>
      </section>

      <section aria-labelledby="no-debe" className="space-y-2">
        <h2 id="no-debe" className="text-2xl font-semibold">Lo que esta plataforma no debe hacer</h2>
        <ul className="list-disc space-y-1 pl-6">{paths.mustNot.map((m) => <li key={m}>{m}</li>)}</ul>
      </section>

      <section aria-labelledby="fuentes" className="space-y-2">
        <h2 id="fuentes" className="text-2xl font-semibold">Fuentes</h2>
        <SourceList sources={getSourcesByIds(paths.sourceIds)} />
      </section>
    </>
  );
}
