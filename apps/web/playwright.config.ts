import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  use: { baseURL: "http://localhost:4173", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: {
    command: "pnpm exec vite build --mode e2e && pnpm exec vite preview --port 4173 --strictPort",
    port: 4173,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { VITE_DEMO_AGENT: "qor19rl4cm2hmr8afy4kldpxz3fka4jguq0agt672h" },
  },
});
