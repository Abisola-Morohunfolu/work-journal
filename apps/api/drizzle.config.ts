import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { config as loadEnv } from "dotenv";
import { defineConfig } from "drizzle-kit";

import { buildDrizzleDatabaseUrl, getDatabaseEnvironmentConfig } from "./src/db/config";

function loadEnvFile(path: string, override = false): void {
  if (!existsSync(path)) {
    return;
  }

  loadEnv({
    override,
    path,
  });
}

const cwd = process.cwd();

loadEnvFile(resolve(cwd, ".env"));
loadEnvFile(resolve(cwd, ".env.local"), true);

const database = getDatabaseEnvironmentConfig(process.env);

export default defineConfig({
  dbCredentials: {
    url: buildDrizzleDatabaseUrl(database),
  },
  dialect: "postgresql",
  migrations: {
    schema: "drizzle",
    table: "__drizzle_migrations",
  },
  out: "./drizzle",
  schema: "./src/db/schema/**/*.ts",
  strict: true,
});
