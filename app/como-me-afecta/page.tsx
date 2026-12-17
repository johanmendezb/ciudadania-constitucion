import type { Metadata } from "next";
import { isPreview } from "@/lib/mode";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
import { ProfileCards } from "@/ui/ProfileCards";
import { getTopics } from "@/content/topics";

export const metadata: Metadata = { title: "¿Cómo me afecta?" };

export default function HowItAffectsMePage() {
  if (!isPreview() && getTopics().length === 0) return <EmptyContent />;
  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Cómo me afecta" }]} />
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold md:text-4xl">¿Cómo me afecta?</h1>
        <p className="prose-civic text-lg text-muted">
          Elige tu situación y verás solo los temas que podrían tocarte, con ejemplos de personas como tú.
        </p>
      </header>
      <ProfileCards headingLevel={2} />
    </div>
  );
}
