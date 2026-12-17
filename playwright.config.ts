import { defineConfig } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    // Exporta en modo preview (contenido de ejemplo en borrador) a un directorio aparte y lo sirve.
    command: `CONTENT_MODE=preview NEXT_DIST_DIR=out-e2e pnpm exec next build && pnpm exec serve out-e2e -l ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
