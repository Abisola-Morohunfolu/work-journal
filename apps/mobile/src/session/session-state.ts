import {
  getMobileAuthRuntimeConfig,
  type MobileAuthMode,
  type MobileAuthRuntimeConfig
} from "./auth-config";

export type PlaceholderSessionStatus = "loading" | "signed-in" | "signed-out";

export interface PlaceholderSession {
  getAccessToken: () => Promise<string | null>;
  mode: MobileAuthMode;
  signInDevelopment: (details?: {
    email?: string;
    name?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  status: PlaceholderSessionStatus;
  user: {
    email: string;
    id: string;
    name: string;
    role: string;
  };
  workspace: {
    description: string;
    id: string;
    name: string;
    syncStatus: string;
    timezone: string;
  };
}

function createSignedOutPlaceholderSession(
  runtimeConfig: MobileAuthRuntimeConfig,
  mode: MobileAuthMode = runtimeConfig.mode
): PlaceholderSession {
  return {
    getAccessToken: () => Promise.resolve(null),
    mode,
    signInDevelopment: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    status: "signed-out",
    user: {
      email: runtimeConfig.developmentUser.email,
      id: runtimeConfig.developmentUser.id,
      name: runtimeConfig.developmentUser.name,
      role: runtimeConfig.developmentUser.role
    },
    workspace: runtimeConfig.workspace
  };
}

export function createDevelopmentSession(
  runtimeConfig: MobileAuthRuntimeConfig,
  overrides?: Partial<PlaceholderSession["user"]>
): PlaceholderSession {
  const user = {
    email: overrides?.email ?? runtimeConfig.developmentUser.email,
    id: runtimeConfig.developmentUser.id,
    name: overrides?.name ?? runtimeConfig.developmentUser.name,
    role: runtimeConfig.developmentUser.role
  };

  return {
    getAccessToken: () => Promise.resolve(runtimeConfig.developmentBearerToken),
    mode: "development",
    signInDevelopment: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    status: "signed-in",
    user,
    workspace: runtimeConfig.workspace
  };
}

const defaultRuntimeConfig = getMobileAuthRuntimeConfig();

export const defaultPlaceholderSession = createSignedOutPlaceholderSession(
  defaultRuntimeConfig
);

export function createDevelopmentSignedOutSession(
  runtimeConfig: MobileAuthRuntimeConfig
): PlaceholderSession {
  return createSignedOutPlaceholderSession(runtimeConfig, "development");
}

export function resolveInitialHref(
  status: PlaceholderSessionStatus
): "/(app)" | "/sign-in" {
  return status === "signed-in" ? "/(app)" : "/sign-in";
}
