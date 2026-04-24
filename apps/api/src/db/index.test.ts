import { describe, expect, it, vi } from "vitest";

import {
  createDatabasePool,
  getDatabasePoolConfig,
  verifyDatabaseConnection,
  type DatabasePool,
} from "./index";

describe("getDatabasePoolConfig", () => {
  it("uses plain TCP settings for local development", () => {
    expect(
      getDatabasePoolConfig({
        databaseSslMode: "disable",
        databaseUrl: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      }),
    ).toEqual({
      connectionString: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      ssl: false,
    });
  });

  it("enables SSL for hosted Postgres environments", () => {
    expect(
      getDatabasePoolConfig({
        databaseSslMode: "require",
        databaseUrl: "postgres://user:pass@db.internal:5432/work_journal",
      }),
    ).toEqual({
      connectionString: "postgres://user:pass@db.internal:5432/work_journal",
      ssl: {
        rejectUnauthorized: false,
      },
    });
  });
});

describe("createDatabasePool", () => {
  it("passes the normalized config to the pool factory", () => {
    const pool = {
      connect: vi.fn(),
      end: vi.fn(),
    } satisfies DatabasePool;
    const createPoolMock = vi.fn((config: unknown) => {
      void config;
      return pool;
    });

    const createdPool = createDatabasePool(
      {
        databaseSslMode: "disable",
        databaseUrl: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      },
      (config) => createPoolMock(config),
    );

    expect(createdPool).toBe(pool);
    expect(createPoolMock).toHaveBeenCalledWith({
      connectionString: "postgres://postgres:postgres@127.0.0.1:5432/work_journal",
      ssl: false,
    });
  });
});

describe("verifyDatabaseConnection", () => {
  it("runs a connection probe and releases the client", async () => {
    const query = vi.fn(() => Promise.resolve({ rows: [{ connected: 1 }] }));
    const release = vi.fn();
    const pool = {
      connect: vi.fn(() =>
        Promise.resolve({
          query,
          release,
        }),
      ),
      end: vi.fn(),
    } satisfies DatabasePool;

    await verifyDatabaseConnection(pool);

    expect(pool.connect).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith("select 1");
    expect(release).toHaveBeenCalledTimes(1);
  });

  it("still releases the client when the probe fails", async () => {
    const release = vi.fn();
    const pool = {
      connect: vi.fn(() =>
        Promise.resolve({
          query: vi.fn(() => Promise.reject(new Error("connection failed"))),
          release,
        }),
      ),
      end: vi.fn(),
    } satisfies DatabasePool;

    await expect(verifyDatabaseConnection(pool)).rejects.toThrowError("connection failed");
    expect(release).toHaveBeenCalledTimes(1);
  });
});
