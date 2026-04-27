import { DEFAULT_QUEUE_SCHEMA } from "@work-journal/queue";

import { getDatabaseEnvironmentConfig, type DatabaseEnvironmentConfig } from "./db/config";

const DEFAULT_API_HOST = "127.0.0.1";
const DEFAULT_API_PORT = 4000;
const DEFAULT_NODE_ENV = "development";

export interface ApiRuntimeConfig extends DatabaseEnvironmentConfig {
  host: string;
  nodeEnv: string;
  port: number;
  queueSchema: string;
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
    ...getDatabaseEnvironmentConfig(env),
    host: env.API_HOST ?? DEFAULT_API_HOST,
    nodeEnv: env.NODE_ENV ?? DEFAULT_NODE_ENV,
    port: parsePort(env.API_PORT),
    queueSchema: env.PG_BOSS_SCHEMA ?? DEFAULT_QUEUE_SCHEMA,
  };
}
