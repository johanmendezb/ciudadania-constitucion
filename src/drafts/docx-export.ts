/** Exportacion a .docx en el navegador (paquete `docx`, version fijada). Se importa de forma diferida. */
import { parseMarkdown } from "./markdown";

export async function markdownToDocxBlob(md: string): Promise<Blob> {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx");
  const runs = (text: string) =>
    text.split(/(\*\*.+?\*\*)/g).filter(Boolean).map((p) =>
      p.startsWith("**") && p.endsWith("**") ? new TextRun({ text: p.slice(2, -2), bold: true }) : new TextRun(p),
    );
  const children: InstanceType<typeof Paragraph>[] = [];
  for (const b of parseMarkdown(md)) {
    if (b.type === "h1" || b.type === "h2") {
      children.push(new Paragraph({ heading: b.type === "h1" ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2, children: runs(b.text) }));
    }
    else if (b.type === "p") children.push(new Paragraph({ spacing: { after: 160 }, children: runs(b.text) }));
    else if (b.type === "quote") {
      children.push(
        new Paragraph({
          spacing: { after: 160 },
          indent: { left: 360 },
          border: { left: { style: "single", size: 12, space: 8, color: "555555" } },
          children: [new TextRun({ text: b.text, italics: true })],
        }),
      );
    } else if (b.type === "ul" || b.type === "ol") {
      b.items.forEach((item, i) => {
        children.push(
          new Paragraph({
            spacing: { after: 80 },
            indent: { left: 540, hanging: 270 },
            children: [new TextRun(b.type === "ol" ? `${i + 1}. ` : "• "), ...runs(item)],
          }),
        );
      });
    }
  }
  const doc = new Document({
    creator: "Borrador generado en el navegador",
    title: "Borrador",
    sections: [{ children }],
  });
  return Packer.toBlob(doc);
}
