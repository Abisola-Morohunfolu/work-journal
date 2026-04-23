const DEFAULT_API_HOST = "127.0.0.1";
const DEFAULT_API_PORT = 4000;
const DEFAULT_DATABASE_SSL_MODE = "disable";
const DEFAULT_NODE_ENV = "development";

export type DatabaseSslMode = "disable" | "require";

export interface ApiRuntimeConfig {
  databaseSslMode: DatabaseSslMode;
  databaseUrl: string;
  host: string;
  nodeEnv: string;
  port: number;
}

function parseDatabaseSslMode(rawMode: string | undefined): DatabaseSslMode {
  if (!rawMode) {
    return DEFAULT_DATABASE_SSL_MODE;
  }

  if (rawMode === "disable" || rawMode === "require") {
    return rawMode;
  }

  throw new Error(`Invalid DATABASE_SSL_MODE value: ${rawMode}`);
}

function parseDatabaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    throw new Error("DATABASE_URL is required");
  }

  return rawUrl;
}

function parsePort(rawPort: string | undefined): number {
  if (!rawPort) {
    return DEFAULT_API_PORT;
  }

  const parsedPort = Number.parseInt(rawPort, 10);

  if (!Number.isInteger(parsedPort) || parsedPort <= 0 || parsedPort > 65535) {
    throw new Error(`Invalid API_PORT value: ${rawPort}`);
  }

  return parsedPort;
}

export function getApiRuntimeConfig(env: NodeJS.ProcessEnv = process.env): ApiRuntimeConfig {
  return {
    databaseSslMode: parseDatabaseSslMode(env.DATABASE_SSL_MODE),
    databaseUrl: parseDatabaseUrl(env.DATABASE_URL),
    host: env.API_HOST ?? DEFAULT_API_HOST,
    nodeEnv: env.NODE_ENV ?? DEFAULT_NODE_ENV,
    port: parsePort(env.API_PORT),
  };
}
