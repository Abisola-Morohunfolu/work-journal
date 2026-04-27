import type { AuthSession } from "@work-journal/domain/auth";

import {
  getMobileAuthRuntimeConfig,
  type MobileAuthMode,
  type MobileAuthRuntimeConfig
} from "./auth-config";

export type PlaceholderSessionStatus = "loading" | "signed-in" | "signed-out";

export interface PlaceholderSession {
  getAccessToken: () => Promise<string | null>;
  lastErrorMessage: string | null;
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

export function createSignedOutPlaceholderSession(
  runtimeConfig: MobileAuthRuntimeConfig,
  mode: MobileAuthMode = runtimeConfig.mode
): PlaceholderSession {
  return {
    getAccessToken: () => Promise.resolve(null),
    lastErrorMessage: null,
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
    lastErrorMessage: null,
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

export function createClerkSignedOutSession(
  runtimeConfig: MobileAuthRuntimeConfig
): PlaceholderSession {
  return createSignedOutPlaceholderSession(runtimeConfig, "clerk");
}

export function createClerkSession(
  runtimeConfig: MobileAuthRuntimeConfig,
  user: {
    email: string;
    id: string;
    name: string;
    role?: string;
  }
): PlaceholderSession {
  return {
    getAccessToken: () => Promise.resolve(null),
    lastErrorMessage: null,
    mode: "clerk",
    signInDevelopment: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    status: "signed-in",
    user: {
      email: user.email,
      id: user.id,
      name: user.name,
      role: user.role ?? "Authenticated user"
    },
    workspace: {
      ...runtimeConfig.workspace,
      name: `${user.name}'s Work Journal`,
      syncStatus: "Clerk session active"
    }
  };
}

export function createLoadingSession(
  session: PlaceholderSession
): PlaceholderSession {
  return {
    ...session,
    lastErrorMessage: null,
    status: "loading",
    workspace: {
      ...session.workspace,
      syncStatus: "Resolving workspace from API"
    }
  };
}

export function createBootstrapFallbackSession(
  session: PlaceholderSession,
  syncStatus = "Workspace bootstrap unavailable",
  lastErrorMessage = "Unable to load workspace from the API."
): PlaceholderSession {
  return {
    ...session,
    lastErrorMessage,
    status: "signed-in",
    workspace: {
      ...session.workspace,
      syncStatus
    }
  };
}

export function applyResolvedAuthSession(
  session: PlaceholderSession,
  authSession: AuthSession
): PlaceholderSession {
  const workspace = authSession.workspace ?? session.workspace;

  return {
    ...session,
    lastErrorMessage: null,
    status: "signed-in",
    user: {
      ...session.user,
      email: authSession.email ?? session.user.email,
      id: authSession.localUserId ?? session.user.id,
      name: authSession.displayName ?? session.user.name
    },
    workspace: {
      ...session.workspace,
      id: workspace.id,
      name: workspace.name,
      timezone: workspace.timezone,
      syncStatus: "Workspace bootstrapped from API"
    }
  };
}

export function resolveInitialHref(
  status: PlaceholderSessionStatus
): "/(app)" | "/sign-in" {
  return status === "signed-in" ? "/(app)" : "/sign-in";
}
