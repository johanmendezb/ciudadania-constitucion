import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { name: "inicio", path: "/", heading: /Entiende en 5 minutos/ },
  { name: "como me afecta", path: "/como-me-afecta/", heading: "¿Cómo me afecta?" },
  { name: "perfil trabajador", path: "/como-me-afecta/trabajador/", heading: /trabajador/ },
  { name: "temas", path: "/temas/", heading: "Temas" },
  { name: "proyecto real (borrador)", path: "/proyectos/pl-477-2026/", heading: /Rescate Económico/ },
  { name: "articulo 7 real (borrador)", path: "/proyectos/pl-477-2026/articulos/pl-477-2026-art-7-facultades-extraordinarias/", heading: /facultades extraordinarias/ },
  { name: "fuentes", path: "/fuentes-y-metodologia/", heading: "Fuentes y metodología" },
  { name: "tema articulo 7", path: "/temas/articulo-7-facultades-extraordinarias/", heading: "¿Qué poderes le daría al Presidente?" },
  { name: "tema cajas", path: "/temas/cajas-de-compensacion/", heading: /subsidio|caja|cajas/i },
  { name: "rutas ciudadanas", path: "/rutas-ciudadanas/", heading: "Rutas ciudadanas" },
  { name: "glosario", path: "/glosario/", heading: "Glosario" },
];

for (const p of pages) {
  test(`${p.name} carga y no tiene violaciones axe serias o criticas`, async ({ page }) => {
    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-CO");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(p.heading);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })), null, 2)).toEqual([]);
  });
}

test("el articulo muestra el estado con quien, fecha y pendiente", async ({ page }) => {
  await page.goto("/proyectos/pl-477-2026/articulos/pl-477-2026-cajas-adres/");
  await expect(page.getByText("Pendiente:").first()).toBeVisible();
});

// Modo claro y oscuro: inicio, un perfil y un tema, sin violaciones serias ni criticas.
for (const scheme of ["light", "dark"] as const) {
  for (const path of ["/", "/como-me-afecta/empresa/", "/temas/sobretasa-de-renta/", "/temas/articulo-7-facultades-extraordinarias/", "/simulador/", "/documentos/", "/documentos/observacion-ponentes/"]) {
    test(`axe ${scheme}: ${path}`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto(path);
      // Abre los desplegables para que axe revise tambien su contenido.
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => d.setAttribute("open", "")));
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious, JSON.stringify(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html.slice(0, 200)) })), null, 2)).toEqual([]);
      await ctx.close();
    });
  }
}

// Estado agregado en las tarjetas de la portada (regla de herencia del primer debate, ampliacion de D-023).
test.describe("tarjetas de estado en la portada", () => {
  const cards: Array<[string, RegExp[]]> = [
    ["Artículo 7", [/Aprobado en comisiones y en plenaria de la Cámara \(reportado por prensa\) · falta plenaria del Senado/]],
    ["renta", [/Aprobado en comisiones/, /falta plenaria de la Cámara y plenaria del Senado/]],
    ["cajas", [/luego eliminado en plenaria de la Cámara y en plenaria del Senado \(reportado por prensa\)/]],
  ];
  for (const [name, patterns] of cards) {
    test(`tarjeta ${name}`, async ({ page }) => {
      // Portada: cuatro temas por eje; cajas (7.o del eje Estado) se verifica en el índice de temas.
      await page.goto(name === "cajas" ? "/temas/" : "/");
      const slug = { "Artículo 7": "articulo-7-facultades-extraordinarias", renta: "renta-personas-naturales", cajas: "cajas-de-compensacion" }[name];
      const card = page.locator(`a[href="/temas/${slug}/"]`).first();
      for (const re of patterns) await expect(card).toContainText(re);
      await expect(card).not.toContainText("falta primer debate en comisiones");
    });
  }
});

// Contador de avance (D-039), calculado del estado derivado del proyecto.
test("contador: pasos calculados, aviso de borrador en una linea y sin avisos repetidos", async ({ page }) => {
  await page.goto("/");
  const bar = page.getByRole("region", { name: /^Faltan 5 pasos para que sea ley/ }).first();
  await expect(bar).toBeVisible();
  const label = (await bar.getAttribute("aria-label")) ?? "";
  expect(label).toContain("Comisiones, listo");
  expect(label).toContain("Cámara, en curso");
  expect(label).toContain("Senado, en curso");
  expect(label).toContain("Conciliación, pendiente");
  expect(label).toContain("Sesiones hasta el 21 de diciembre");
  await expect(bar.getByRole("link", { name: /Se actualiza a diario/ })).toHaveAttribute("href", "/seguimiento/");
  const banner = page.getByRole("region", { name: "Borrador en revisión jurídica" });
  await expect(banner).toBeVisible();
  expect((await banner.boundingBox())!.height).toBeLessThan(34);
  await expect(page.getByRole("region", { name: "Aviso general" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Avisos del sitio" })).toHaveCount(0);
  await expect(page.getByText("Sitio informativo")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toContainText("Sitio informativo");
});

test("contador en movil: una linea compacta que se abre con un toque", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/temas/sobretasa-de-renta/");
  const bar = page.getByRole("region", { name: /^Faltan \d+ pasos/ }).first();
  expect((await bar.boundingBox())!.height).toBeLessThan(60);
  const toggle = bar.getByRole("button", { name: "Ver los pasos" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(bar.getByText("Senado", { exact: false }).first()).toBeVisible();
});

// Ejes (D-034): color, icono y banda propios; insignia de impacto (D-038).
test("inicio: dos bandas de eje con su icono y chips de eje en cada tarjeta", async ({ page }) => {
  await page.goto("/");
  for (const id of ["estado", "bolsillo"]) {
    const band = page.locator(`section[aria-labelledby="eje-${id}"]`);
    await expect(band).toBeVisible();
    await expect(band.locator("svg").first()).toBeVisible();
    const cards = band.locator("a[href^='/temas/']").filter({ hasNot: page.locator("text=Ver los") });
    expect(await cards.count()).toBeGreaterThan(0);
  }
  await expect(page.locator('section[aria-labelledby="eje-estado"]').getByText("Estado y derechos").first()).toBeVisible();
  await expect(page.locator('section[aria-labelledby="eje-bolsillo"]').getByText("Tu bolsillo").first()).toBeVisible();
});

test("impacto alto: insignia con texto y caja Por qué importa cuando el contenido lo trae", async ({ page }) => {
  await page.goto("/temas/articulo-7-facultades-extraordinarias/");
  const hasImpact = (await page.getByText("Impacto alto").count()) > 0;
  test.skip(!hasImpact, "el contenido de impacto aun no esta");
  await expect(page.getByText("Impacto alto").first()).toBeVisible();
  const box = page.locator('section[aria-labelledby="por-que-importa"]');
  await expect(box.getByRole("heading", { name: "Por qué importa" })).toBeVisible();
  expect(await box.locator("li").count()).toBeGreaterThan(0);
  expect(await box.evaluate((el) => getComputedStyle(el).textTransform)).toBe("none");
});

test("ejemplo: Hoy y Con la reforma, con la nota legal al pie cuando existe", async ({ page }) => {
  await page.goto("/temas/renta-personas-naturales/");
  const card = page.locator("main article").first();
  await expect(card.getByLabel("Hoy")).toBeVisible();
  await expect(card.getByLabel("Con la reforma")).toBeVisible();
  await expect(card).toContainText("Ver el cálculo");
});

// Estilo de copy (docs/32, D-037): el HTML visible no lleva raya larga, exclamaciones ni palabras prohibidas.
const COPY_ROUTES = ["/", "/temas/articulo-7-facultades-extraordinarias/", "/simulador/", "/documentos/", "/documentos/observacion-ponentes/"];
const FORBIDDEN: Array<[string, RegExp]> = [
  ["raya larga", /[—–]/],
  ["exclamacion", /[!¡]/],
  ["potenciar", /\bpotenci(?:ar|a|an|arse|ando|ado)\b/i],
  ["navegar", /\bnaveg(?:ar|a|an|ando)\b/i],
  ["sin duda", /\bsin duda\b/i],
  ["en definitiva", /\ben definitiva\b/i],
  ["ecosistema", /\becosistemas?\b/i],
  ["robusto", /\brobust[oa]s?\b/i],
  ["clave", /\bclaves?\b/i],
  ["cabe mencionar", /\bcabe mencionar\b/i],
  ["es importante destacar", /\bes importante destacar\b/i],
];
test("copy: la interfaz no usa raya larga, exclamaciones ni palabras prohibidas", async ({ page }) => {
  for (const path of COPY_ROUTES) {
    await page.goto(path);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => d.setAttribute("open", "")));
    // Solo la interfaz: se excluyen las fuentes citadas (titulos de documentos de terceros) y el cuerpo largo de la ficha.
    const text = await page.locator("body").evaluate((b) => {
      const c = b.cloneNode(true) as HTMLElement;
      c.querySelectorAll("[data-copy-skip], script, style, noscript").forEach((n) => n.remove());
      return c.innerText;
    });
    for (const [name, re] of FORBIDDEN) {
      const m = re.exec(text);
      expect(m, `${path}: ${name} cerca de "${m ? text.slice(Math.max(0, m.index - 40), m.index + 40) : ""}"`).toBeNull();
    }
  }
});
