import type { FastifyInstance, FastifyRequest } from "fastify";

import type { ApiAuthRuntimeConfig } from "./config";

export interface AuthenticatedSession {
  displayName: string | null;
  email: string | null;
  externalUserId: string;
  provider: "clerk" | "development";
}

export interface ApiAuthService {
  mode: "clerk" | "development";
  getSession: (request: FastifyRequest) => Promise<AuthenticatedSession | null>;
  register: (app: FastifyInstance) => Promise<void>;
  requireSession: (request: FastifyRequest) => Promise<AuthenticatedSession>;
}

type ClerkApiAuthRuntimeConfig = ApiAuthRuntimeConfig & {
  clerkPublishableKey: string;
  clerkSecretKey: string;
  mode: "clerk";
};

function parseBearerToken(
  authorizationHeader: string | undefined,
): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ", 2);

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

function createDevelopmentAuthService(
  config: ApiAuthRuntimeConfig,
): ApiAuthService {
  return {
    mode: "development",
    getSession(request) {
      const token = parseBearerToken(request.headers.authorization);

      if (token !== config.development.bearerToken) {
        return Promise.resolve(null);
      }

      return Promise.resolve({
        displayName: config.development.displayName,
        email: config.development.email,
        externalUserId: config.development.externalUserId,
        provider: "development",
      });
    },
    register() {
      return Promise.resolve();
    },
    async requireSession(request) {
      const session = await this.getSession(request);

      if (!session) {
        throw new Error("Authentication required");
      }

      return session;
    },
  };
}

function extractDisplayName(
  sessionClaims: Record<string, unknown> | undefined,
): string | null {
  if (typeof sessionClaims?.fullName === "string" && sessionClaims.fullName) {
    return sessionClaims.fullName;
  }

  const firstName =
    typeof sessionClaims?.firstName === "string" ? sessionClaims.firstName : "";
  const lastName =
    typeof sessionClaims?.lastName === "string" ? sessionClaims.lastName : "";
  const combined = `${firstName} ${lastName}`.trim();

  return combined.length > 0 ? combined : null;
}

function createClerkAuthService(
  config: ClerkApiAuthRuntimeConfig,
): ApiAuthService {
  let clerkModulePromise: Promise<typeof import("@clerk/fastify")> | undefined;

  const loadClerkModule = () => {
    if (!clerkModulePromise) {
      clerkModulePromise = import("@clerk/fastify");
    }

    return clerkModulePromise;
  };

  return {
    mode: "clerk",
    async getSession(request) {
      const { getAuth } = await loadClerkModule();
      const auth = getAuth(request);

      if (!auth.userId) {
        return null;
      }

      const sessionClaims = auth.sessionClaims as
        | Record<string, unknown>
        | undefined;

      return {
        displayName: extractDisplayName(sessionClaims),
        email:
          typeof sessionClaims?.email === "string"
            ? sessionClaims.email
            : null,
        externalUserId: auth.userId,
        provider: "clerk",
      };
    },
    async register(app) {
      const { clerkPlugin } = await loadClerkModule();

      await app.register(clerkPlugin, {
        publishableKey: config.clerkPublishableKey,
        secretKey: config.clerkSecretKey,
      });
    },
    async requireSession(request) {
      const session = await this.getSession(request);

      if (!session) {
        throw new Error("Authentication required");
      }

      return session;
    },
  };
}

export function createApiAuthService(
  config: ApiAuthRuntimeConfig,
): ApiAuthService {
  if (
    config.mode === "clerk" &&
    config.clerkPublishableKey &&
    config.clerkSecretKey
  ) {
    return createClerkAuthService({
      ...config,
      clerkPublishableKey: config.clerkPublishableKey,
      clerkSecretKey: config.clerkSecretKey,
      mode: "clerk",
    });
  }

  return createDevelopmentAuthService(config);
}
