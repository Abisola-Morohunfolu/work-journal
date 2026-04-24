export type MobileAuthMode = "clerk" | "development";

const DEFAULT_API_URL = "http://127.0.0.1:4000";
const DEFAULT_DEV_AUTH_BEARER_TOKEN = "dev-work-journal-token";
const DEFAULT_DEV_AUTH_EMAIL = "maya@acme.dev";
const DEFAULT_DEV_AUTH_NAME = "Maya Adeyemi";
const DEFAULT_DEV_AUTH_ROLE = "Senior engineer";
const DEFAULT_WORKSPACE_DESCRIPTION =
  "A personal work memory built from grouped Jira, git, and manual evidence.";
const DEFAULT_WORKSPACE_ID = "ws_dev_maya";
const DEFAULT_WORKSPACE_NAME = "Acme Product Engineering";
const DEFAULT_WORKSPACE_TIMEZONE = "Africa/Lagos";

export interface MobileAuthRuntimeConfig {
  apiUrl: string;
  clerkPublishableKey?: string;
  developmentBearerToken: string;
  developmentUser: {
    email: string;
    id: string;
    name: string;
    role: string;
  };
  mode: MobileAuthMode;
  workspace: {
    description: string;
    id: string;
    name: string;
    syncStatus: string;
    timezone: string;
  };
}

export function getMobileAuthRuntimeConfig(): MobileAuthRuntimeConfig {
  const clerkPublishableKey =
    process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || undefined;
  const mode: MobileAuthMode = clerkPublishableKey ? "clerk" : "development";

  return {
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL,
    ...(clerkPublishableKey ? { clerkPublishableKey } : {}),
    developmentBearerToken:
      process.env.EXPO_PUBLIC_DEV_AUTH_BEARER_TOKEN ??
      DEFAULT_DEV_AUTH_BEARER_TOKEN,
    developmentUser: {
      email:
        process.env.EXPO_PUBLIC_DEV_AUTH_EMAIL ?? DEFAULT_DEV_AUTH_EMAIL,
      id: "user_dev_maya",
      name: process.env.EXPO_PUBLIC_DEV_AUTH_NAME ?? DEFAULT_DEV_AUTH_NAME,
      role: process.env.EXPO_PUBLIC_DEV_AUTH_ROLE ?? DEFAULT_DEV_AUTH_ROLE,
    },
    mode,
    workspace: {
      description: DEFAULT_WORKSPACE_DESCRIPTION,
      id:
        process.env.EXPO_PUBLIC_DEV_AUTH_WORKSPACE_ID ?? DEFAULT_WORKSPACE_ID,
      name:
        process.env.EXPO_PUBLIC_DEV_AUTH_WORKSPACE_NAME ??
        DEFAULT_WORKSPACE_NAME,
      syncStatus: clerkPublishableKey
        ? "Clerk session active"
        : "Development auth session",
      timezone:
        process.env.EXPO_PUBLIC_DEV_AUTH_WORKSPACE_TIMEZONE ??
        DEFAULT_WORKSPACE_TIMEZONE,
    },
  };
}
