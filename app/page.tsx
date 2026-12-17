import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { deriveProjectStatus } from "@/domain/status/derive";
import { StatusBadge } from "@/ui/StatusBadge";

export default function HomePage() {
  const reg = getRegistry();
  return (
    <>
      <h1 className="text-2xl font-bold">Proyectos de ley</h1>
      {reg.projects.length === 0 ? (
        <p>Aún no hay proyectos publicados con fuentes verificadas.</p>
      ) : (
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
      )}
    </>
  );
}
