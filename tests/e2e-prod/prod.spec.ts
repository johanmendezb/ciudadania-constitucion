import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Build de produccion (sin CONTENT_MODE): sin aviso de revision, indexable, paginas generales visibles.

test("produccion: sin banner de preview ni noindex, robots.txt permite rastreo", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Borrador en revisión jurídica" })).toHaveCount(0);
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).not.toMatch(/Disallow: \/\s*$/m);
  expect(robots).toMatch(/Allow: \//);
});

for (const path of ["/privacidad/", "/correcciones/", "/seguimiento/", "/fuentes-y-metodologia/"]) {
  test(`produccion: ${path} carga, no muestra hechos del proyecto y pasa axe`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("contentinfo")).toContainText("Esto es información general, no asesoría jurídica");
    await expect(page.locator("main")).not.toContainText("ponencia de segundo debate");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious).toEqual([]);
  });
}
