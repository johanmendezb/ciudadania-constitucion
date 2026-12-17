import type { Metadata } from "next";
import { REPO_URL } from "@/ui/SiteFooter";

export const metadata: Metadata = { title: "Privacidad" };

export default function PrivacyPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold md:text-4xl">Privacidad</h1>
      <p className="rounded-xl border-2 border-cautionline bg-cautionsoft text-cautionink p-3">
        <strong>Borrador de política, pendiente de revisión jurídica.</strong> Describe lo que el sitio hace hoy y lo que se
        propone hacer; puede cambiar. No es asesoría jurídica.
      </p>
      <section aria-labelledby="no-recoge" className="space-y-2">
        <h2 id="no-recoge" className="text-2xl font-semibold">Lo que este sitio no recoge</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>No hay cuentas ni registro de usuarios.</li>
          <li>No pedimos cédula, nombres, direcciones, datos de salud, ideología, afiliación política, datos biométricos ni información familiar.</li>
          <li>Hoy el sitio no usa cookies propias ni de terceros.</li>
          <li>No hay analítica sobre lo que las personas escriben o consultan en campos de formulario.</li>
          <li>No transmitimos datos a proveedores de inteligencia artificial.</li>
        </ul>
      </section>
      <section aria-labelledby="simulador" className="space-y-2">
        <h2 id="simulador" className="text-2xl font-semibold">Herramientas futuras</h2>
        <p>
          Si se publican simuladores o generadores de borradores, los cálculos se harán en su propio dispositivo, sin enviar
          sus datos a un servidor ni guardarlos por defecto. Cualquier uso de inteligencia artificial requerirá su consentimiento
          explícito, con información clara sobre qué datos se enviarían. Esta página se actualizará antes de publicar esas herramientas.
        </p>
      </section>
      <section aria-labelledby="marco" className="space-y-2">
        <h2 id="marco" className="text-2xl font-semibold">Marco general</h2>
        <p>
          El tratamiento de datos personales en Colombia se rige por la Ley 1581 de 2012. Al no recoger datos personales, el
          sitio busca minimizar cualquier tratamiento.
        </p>
      </section>
      <section aria-labelledby="contacto" className="space-y-2">
        <h2 id="contacto" className="text-2xl font-semibold">Contacto</h2>
        <p>
          Para preguntas sobre privacidad, use los{" "}
          <a className="" href={`${REPO_URL}/issues`}>issues públicos del repositorio en GitHub</a>.
          No incluya datos personales ni sensibles en un issue público: es visible para cualquiera.
        </p>
      </section>
    </>
  );
}
