import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./browser",
  workers: 2,
  use: { baseURL: "http://localhost:3145", channel: "msedge" },
  webServer: {
    command: "npm run start -- -p 3145",
    url: "http://localhost:3145",
    timeout: 60000,
  },
});
