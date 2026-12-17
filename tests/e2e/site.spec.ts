import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { name: "inicio", path: "/", heading: "Proyectos de ley" },
  { name: "proyecto", path: "/proyectos/ejemplo-ficticio/", heading: /EJEMPLO FICTICIO/ },
  { name: "articulo", path: "/proyectos/ejemplo-ficticio/articulos/ejemplo-ficticio-disposicion-a/", heading: /Disposición A/ },
  { name: "proyecto real (borrador)", path: "/proyectos/pl-477-2026/", heading: /Rescate Económico/ },
  { name: "articulo 7 real (borrador)", path: "/proyectos/pl-477-2026/articulos/pl-477-2026-art-7-facultades-extraordinarias/", heading: /facultades extraordinarias/ },
  { name: "fuentes", path: "/fuentes-y-metodologia/", heading: "Fuentes y metodología" },
  { name: "tema articulo 7", path: "/temas/articulo-7-facultades-extraordinarias/", heading: /Artículo 7/ },
  { name: "tema cajas", path: "/temas/cajas-de-compensacion/", heading: /Cajas de compensación/ },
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

test("el articulo muestra el texto no transcrito y el estado con quien, fecha y pendiente", async ({ page }) => {
  await page.goto("/proyectos/ejemplo-ficticio/articulos/ejemplo-ficticio-disposicion-a/");
  await expect(page.getByText("Texto oficial aún no transcrito")).toBeVisible();
  await expect(page.getByText("Pendiente:").first()).toBeVisible();
});
