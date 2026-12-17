/** Subconjunto de Markdown de los borradores: #, ##, "- ", "1. ", "> " y **negrita**. Sin dependencias. */

export type MdBlock =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

export function parseMarkdown(md: string): MdBlock[] {
  const blocks: MdBlock[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  let para: string[] = [];
  const flushPara = () => {
    if (para.length > 0) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };
  for (const raw of md.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    if (line.trim() === "") {
      flushPara();
      flushList();
      continue;
    }
    let m: RegExpExecArray | null;
    if ((m = /^# (.*)$/.exec(line))) {
      flushPara(); flushList();
      blocks.push({ type: "h1", text: m[1]! });
    } else if ((m = /^## (.*)$/.exec(line))) {
      flushPara(); flushList();
      blocks.push({ type: "h2", text: m[1]! });
    } else if ((m = /^> ?(.*)$/.exec(line))) {
      flushPara(); flushList();
      blocks.push({ type: "quote", text: m[1]! });
    } else if ((m = /^- (.*)$/.exec(line))) {
      flushPara();
      if (list?.type !== "ul") { flushList(); list = { type: "ul", items: [] }; }
      list.items.push(m[1]!);
    } else if ((m = /^\d+\. (.*)$/.exec(line))) {
      flushPara();
      if (list?.type !== "ol") { flushList(); list = { type: "ol", items: [] }; }
      list.items.push(m[1]!);
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks;
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function inline(s: string): string {
  return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

export function markdownToHtmlBody(md: string): string {
  return parseMarkdown(md)
    .map((b) => {
      switch (b.type) {
        case "h1": return `<h1>${inline(b.text)}</h1>`;
        case "h2": return `<h2>${inline(b.text)}</h2>`;
        case "p": return `<p>${inline(b.text)}</p>`;
        case "quote": return `<blockquote>${inline(b.text)}</blockquote>`;
        case "ul": return `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join("")}</ul>`;
        case "ol": return `<ol>${b.items.map((i) => `<li>${inline(i)}</li>`).join("")}</ol>`;
      }
    })
    .join("\n");
}

/** Documento HTML independiente, listo para imprimir o "Guardar como PDF". */
export function markdownToPrintHtml(md: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="es-CO"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>
body{font-family:Georgia,serif;font-size:12pt;line-height:1.5;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#000}
h1{font-size:18pt}h2{font-size:14pt;margin-top:1.6rem}blockquote{border-left:4px solid #555;margin:1rem 0;padding:.4rem 1rem;background:#f1f1f1}
@media print{body{margin:0}}
</style></head><body>
${markdownToHtmlBody(md)}
</body></html>`;
}
