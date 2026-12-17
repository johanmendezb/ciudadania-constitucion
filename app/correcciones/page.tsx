import type { Metadata } from "next";
import { getRegistry } from "@/content/loader";
import { formatDate } from "@/lib/format";
import { visibleChangelog } from "@/lib/review";
import { REPO_URL } from "@/ui/SiteFooter";

export const metadata: Metadata = { title: "Correcciones" };

export default function CorrectionsPage() {
  const entries = visibleChangelog(getRegistry());
  return (
    <>
      <h1 className="text-2xl font-bold">Correcciones</h1>
      <section aria-labelledby="como" className="space-y-2">
        <h2 id="como" className="text-xl font-semibold">Cómo reportar un error</h2>
        <p>
          Si ve un dato, una fecha, un número de artículo o una cita que parece incorrecta, abra un{" "}
          <a className="text-blue-900 underline" href={`${REPO_URL}/issues/new?template=correccion.yml`}>
            issue de corrección en GitHub
          </a>{" "}
          indicando la página, qué dice, qué debería decir y la fuente que lo respalda. No incluya datos personales.
        </p>
        <p>
          Revisamos cada reporte contra la fuente primaria. Si procede, corregimos y lo anotamos en el registro público de abajo.
        </p>
      </section>
      <section aria-labelledby="registro" className="space-y-2">
        <h2 id="registro" className="text-xl font-semibold">Registro de correcciones</h2>
        {entries.length === 0 ? (
          <p>Aún no hay correcciones publicadas.</p>
        ) : (
          <ul className="space-y-3">
            {entries.map((c) => (
              <li key={c.id} className="border-l-4 border-slate-400 pl-3">
                <p className="font-medium"><time dateTime={c.date}>{formatDate(c.date)}</time></p>
                <p>{c.summary}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
