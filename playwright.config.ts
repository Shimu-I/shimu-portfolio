import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  // The tests share one stand-in database.
  workers: 1,
  use: { baseURL: "http://localhost:3000" },
  webServer: [
    {
      command: "node tests/e2e/fake-supabase.mjs",
      url: "http://localhost:54329",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run start",
      stdout: "pipe",
      url: "http://localhost:3000",
      reuseExistingServer: !process.env.CI,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54329",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
        NEXT_PRIVATE_DEBUG_CACHE: "1",
      },
    },
  ],
});
