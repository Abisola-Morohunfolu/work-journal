const DEFAULT_DATABASE_SSL_MODE = "disable";

export type DatabaseSslMode = "disable" | "require";

export interface DatabaseEnvironmentConfig {
  databaseSslMode: DatabaseSslMode;
  databaseUrl: string;
}

export function parseDatabaseSslMode(rawMode: string | undefined): DatabaseSslMode {
  if (!rawMode) {
    return DEFAULT_DATABASE_SSL_MODE;
  }

  if (rawMode === "disable" || rawMode === "require") {
    return rawMode;
  }

  throw new Error(`Invalid DATABASE_SSL_MODE value: ${rawMode}`);
}

export function parseDatabaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    throw new Error("DATABASE_URL is required");
  }

  return rawUrl;
}

export function getDatabaseEnvironmentConfig(
  env: NodeJS.ProcessEnv = process.env,
): DatabaseEnvironmentConfig {
  return {
    databaseSslMode: parseDatabaseSslMode(env.DATABASE_SSL_MODE),
    databaseUrl: parseDatabaseUrl(env.DATABASE_URL),
  };
}

export function buildDrizzleDatabaseUrl(config: DatabaseEnvironmentConfig): string {
  const databaseUrl = new URL(config.databaseUrl);

  databaseUrl.searchParams.set("sslmode", config.databaseSslMode);

  return databaseUrl.toString();
}
