import { defineConfig } from "drizzle-kit";

// drizzle-kit does not load Next.js env files, so load .env.local ourselves.
try {
  process.loadEnvFile(".env.local");
} catch {
  // File may not exist (e.g. when only generating migrations).
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
