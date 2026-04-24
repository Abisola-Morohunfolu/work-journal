import { describe, expect, it } from "vitest";

import {
  buildDrizzleDatabaseUrl,
  getDatabaseEnvironmentConfig,
  parseDatabaseSslMode,
} from "./config";

describe("parseDatabaseSslMode", () => {
  it("defaults to disable for local development", () => {
    expect(parseDatabaseSslMode(undefined)).toBe("disable");
  });

  it("accepts require for hosted environments", () => {
    expect(parseDatabaseSslMode("require")).toBe("require");
  });

  it("throws for unsupported ssl modes", () => {
    expect(() => parseDatabaseSslMode("prefer")).toThrowError(
      "Invalid DATABASE_SSL_MODE value: prefer",
    );
  });
});

describe("getDatabaseEnvironmentConfig", () => {
  it("returns the normalized database settings", () => {
    expect(
      getDatabaseEnvironmentConfig({
        DATABASE_SSL_MODE: "require",
        DATABASE_URL: "postgres://user:pass@db.internal:5432/work_journal",
      }),
    ).toEqual({
      databaseSslMode: "require",
      databaseUrl: "postgres://user:pass@db.internal:5432/work_journal",
    });
  });

  it("requires DATABASE_URL", () => {
    expect(() => getDatabaseEnvironmentConfig({})).toThrowError("DATABASE_URL is required");
  });
});

describe("buildDrizzleDatabaseUrl", () => {
  it("adds sslmode=disable for local migrations", () => {
    expect(
      buildDrizzleDatabaseUrl({
        databaseSslMode: "disable",
        databaseUrl: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      }),
    ).toBe("postgres://postgres:postgres@127.0.0.1:5432/work_journal?sslmode=disable");
  });

  it("overrides any existing sslmode for hosted migrations", () => {
    expect(
      buildDrizzleDatabaseUrl({
        databaseSslMode: "require",
        databaseUrl: "postgres://user:pass@db.internal:5432/work_journal?sslmode=disable",
      }),
    ).toBe("postgres://user:pass@db.internal:5432/work_journal?sslmode=require");
  });
});
