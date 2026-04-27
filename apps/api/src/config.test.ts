import { describe, expect, it } from "vitest";

import { getApiRuntimeConfig } from "./config";

describe("getApiRuntimeConfig", () => {
  it("returns defaults for local development", () => {
    expect(
      getApiRuntimeConfig({
        DATABASE_URL: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      }),
    ).toEqual({
      databaseSslMode: "disable",
      databaseUrl: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      host: "127.0.0.1",
      nodeEnv: "development",
      port: 4000,
      queueSchema: "pgboss",
    });
  });

  it("accepts a Railway-style SSL mode override", () => {
    expect(
      getApiRuntimeConfig({
        DATABASE_SSL_MODE: "require",
        DATABASE_URL: "postgres://user:pass@db.internal:5432/work_journal",
        NODE_ENV: "production",
        PG_BOSS_SCHEMA: "worker_jobs",
      }),
    ).toMatchObject({
      databaseSslMode: "require",
      databaseUrl: "postgres://user:pass@db.internal:5432/work_journal",
      nodeEnv: "production",
      queueSchema: "worker_jobs",
    });
  });

  it("throws when DATABASE_URL is missing", () => {
    expect(() => getApiRuntimeConfig({})).toThrowError("DATABASE_URL is required");
  });

  it("throws when DATABASE_SSL_MODE is invalid", () => {
    expect(() =>
      getApiRuntimeConfig({
        DATABASE_SSL_MODE: "prefer",
        DATABASE_URL: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      }),
    ).toThrowError("Invalid DATABASE_SSL_MODE value: prefer");
  });

  it("throws when API_PORT is invalid", () => {
    expect(() =>
      getApiRuntimeConfig({
        API_PORT: "0",
        DATABASE_URL: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      }),
    ).toThrowError("Invalid API_PORT value: 0");
  });
});
