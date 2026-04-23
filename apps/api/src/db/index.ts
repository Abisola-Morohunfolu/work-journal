import { Pool, type PoolConfig } from "pg";

import type { DatabaseSslMode } from "../config";

export interface DatabaseConnectionConfig {
  connectionString: string;
  sslMode: DatabaseSslMode;
}

export interface DatabaseClient {
  query: (sql: string) => Promise<unknown>;
  release: () => void;
}

export interface DatabasePool {
  connect: () => Promise<DatabaseClient>;
  end: () => Promise<void>;
}

export type CreatePool = (config: PoolConfig) => DatabasePool;

export function getDatabasePoolConfig(config: DatabaseConnectionConfig): PoolConfig {
  return {
    connectionString: config.connectionString,
    ssl: config.sslMode === "require" ? { rejectUnauthorized: false } : false,
  };
}

export function createDatabasePool(
  config: DatabaseConnectionConfig,
  createPool: CreatePool = (poolConfig) => new Pool(poolConfig),
): DatabasePool {
  return createPool(getDatabasePoolConfig(config));
}

export async function verifyDatabaseConnection(pool: DatabasePool): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("select 1");
  } finally {
    client.release();
  }
}
