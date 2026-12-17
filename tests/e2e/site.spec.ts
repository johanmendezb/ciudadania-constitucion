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
  for (const path of ["/", "/como-me-afecta/empresa/", "/temas/sobretasa-de-renta/"]) {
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

test("movil: un solo aviso compacto", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const notice = page.getByRole("region", { name: "Avisos del sitio" });
  await expect(notice).toBeVisible();
  expect((await notice.boundingBox())!.height).toBeLessThan(60);
  await notice.getByText("Más info").click();
  await expect(notice).toContainText("Contenido sin aprobar");
  await expect(notice).toContainText("Corte de la investigación");
});
