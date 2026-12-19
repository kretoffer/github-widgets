import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:8137";
export default defineConfig({
  testDir: "tests/browser",
  use: { baseURL },
  webServer: {
    command: "npm start",
    url: baseURL,
    env: { PORT: "8137", HOSTNAME: "127.0.0.1", GITHUB_TOKEN: "test-only" },
  },
});
