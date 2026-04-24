export type ApiAuthMode = "clerk" | "development";

const DEFAULT_DEV_AUTH_BEARER_TOKEN = "dev-work-journal-token";
const DEFAULT_DEV_AUTH_EMAIL = "maya@acme.dev";
const DEFAULT_DEV_AUTH_EXTERNAL_USER_ID = "user_dev_maya";
const DEFAULT_DEV_AUTH_NAME = "Maya Adeyemi";

export interface DevelopmentAuthConfig {
  bearerToken: string;
  displayName: string;
  email: string;
  externalUserId: string;
}

export interface ApiAuthRuntimeConfig {
  clerkPublishableKey?: string;
  clerkSecretKey?: string;
  development: DevelopmentAuthConfig;
  mode: ApiAuthMode;
}

export function getApiAuthRuntimeConfig(
  env: NodeJS.ProcessEnv = process.env,
): ApiAuthRuntimeConfig {
  const clerkPublishableKey = env.CLERK_PUBLISHABLE_KEY;
  const clerkSecretKey = env.CLERK_SECRET_KEY;
  const mode: ApiAuthMode =
    clerkPublishableKey && clerkSecretKey ? "clerk" : "development";

  return {
    ...(clerkPublishableKey ? { clerkPublishableKey } : {}),
    ...(clerkSecretKey ? { clerkSecretKey } : {}),
    development: {
      bearerToken: env.DEV_AUTH_BEARER_TOKEN ?? DEFAULT_DEV_AUTH_BEARER_TOKEN,
      displayName: env.DEV_AUTH_NAME ?? DEFAULT_DEV_AUTH_NAME,
      email: env.DEV_AUTH_EMAIL ?? DEFAULT_DEV_AUTH_EMAIL,
      externalUserId:
        env.DEV_AUTH_EXTERNAL_USER_ID ?? DEFAULT_DEV_AUTH_EXTERNAL_USER_ID,
    },
    mode,
  };
}
