import {
  ClerkProvider,
  useAuth as useClerkAuth,
  useUser
} from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren
} from "react";

import {
  formatClientErrorMessage,
  logClientEvent,
  serializeClientError
} from "../observability/logging";
import { getMobileAuthRuntimeConfig } from "./auth-config";
import { fetchResolvedAuthSession } from "./api-session";
import {
  applyResolvedAuthSession,
  createBootstrapFallbackSession,
  createClerkSession,
  createClerkSignedOutSession,
  createDevelopmentSession,
  createDevelopmentSignedOutSession,
  createLoadingSession,
  defaultPlaceholderSession,
  type PlaceholderSession
} from "./session-state";

const runtimeConfig = getMobileAuthRuntimeConfig();

const PlaceholderSessionContext = createContext<PlaceholderSession>(
  defaultPlaceholderSession
);

async function resolveSessionFromApi(
  session: PlaceholderSession,
  accessToken: string
): Promise<PlaceholderSession> {
  const response = await fetchResolvedAuthSession({
    accessToken,
    apiUrl: runtimeConfig.apiUrl
  });

  return applyResolvedAuthSession(session, response.session);
}

function DevelopmentSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<PlaceholderSession>(
    createDevelopmentSignedOutSession(runtimeConfig)
  );

  const value: PlaceholderSession = {
    ...session,
    getAccessToken: () =>
      Promise.resolve(
        session.status === "signed-out"
          ? null
          : runtimeConfig.developmentBearerToken
      ),
    mode: "development",
    signInDevelopment: async (details) => {
      const nextSession = createDevelopmentSession(runtimeConfig, details);

      setSession(createLoadingSession(nextSession));

      try {
        setSession(
          await resolveSessionFromApi(
            nextSession,
            runtimeConfig.developmentBearerToken
          )
        );
      } catch (error) {
        logClientEvent("warn", "client.auth.bootstrap_fallback", {
          error: serializeClientError(error),
          mode: "development"
        });
        setSession(
          createBootstrapFallbackSession(
            nextSession,
            "Workspace bootstrap unavailable",
            formatClientErrorMessage(error, "Unable to reach the API bootstrap flow.")
          )
        );
      }
    },
    signOut: () => {
      setSession(createDevelopmentSignedOutSession(runtimeConfig));
      return Promise.resolve();
    }
  };

  return (
    <PlaceholderSessionContext.Provider value={value}>
      {children}
    </PlaceholderSessionContext.Provider>
  );
}

function ClerkSessionBridge({ children }: PropsWithChildren) {
  const { getToken, isLoaded, isSignedIn, signOut } = useClerkAuth();
  const { user } = useUser();
  const [session, setSession] = useState<PlaceholderSession>(
    createClerkSignedOutSession(runtimeConfig)
  );

  useEffect(() => {
    if (!isLoaded) {
      setSession(
        createLoadingSession(createClerkSignedOutSession(runtimeConfig))
      );

      return;
    }

    if (!isSignedIn) {
      setSession(createClerkSignedOutSession(runtimeConfig));

      return;
    }

    const nextSession = createClerkSession(runtimeConfig, {
      email:
        user?.primaryEmailAddress?.emailAddress ??
        runtimeConfig.developmentUser.email,
      id: user?.id ?? runtimeConfig.developmentUser.id,
      name:
        user?.fullName ??
        user?.username ??
        user?.firstName ??
        runtimeConfig.developmentUser.name
    });

    setSession(createLoadingSession(nextSession));

    let cancelled = false;

    void getToken()
      .then(async (accessToken) => {
        if (!accessToken) {
          logClientEvent("warn", "client.auth.token_missing", {
            mode: "clerk"
          });

          return createBootstrapFallbackSession(
            nextSession,
            "Clerk session active",
            "Clerk session is active, but no API access token was available."
          );
        }

        return resolveSessionFromApi(nextSession, accessToken);
      })
      .then((resolvedSession) => {
        if (!cancelled) {
          setSession(resolvedSession);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          logClientEvent("warn", "client.auth.bootstrap_fallback", {
            error: serializeClientError(error),
            mode: "clerk"
          });
          setSession(
            createBootstrapFallbackSession(
              nextSession,
              "Workspace bootstrap unavailable",
              formatClientErrorMessage(error, "Unable to load workspace from API.")
            )
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    getToken,
    isLoaded,
    isSignedIn,
    user?.fullName,
    user?.id,
    user?.primaryEmailAddress?.emailAddress,
    user?.username,
    user?.firstName
  ]);

  const value: PlaceholderSession = {
    ...session,
    getAccessToken: async () => {
      if (!isSignedIn) {
        return null;
      }

      return (await getToken()) ?? null;
    },
    mode: "clerk",
    signInDevelopment: () => Promise.resolve(),
    signOut: () => signOut()
  };

  return (
    <PlaceholderSessionContext.Provider value={value}>
      {children}
    </PlaceholderSessionContext.Provider>
  );
}

export function PlaceholderSessionProvider({
  children
}: PropsWithChildren) {
  if (runtimeConfig.mode === "clerk" && runtimeConfig.clerkPublishableKey) {
    const clerkProviderProps =
      tokenCache === undefined
        ? {
            publishableKey: runtimeConfig.clerkPublishableKey
          }
        : {
            publishableKey: runtimeConfig.clerkPublishableKey,
            tokenCache
          };

    return (
      <ClerkProvider {...clerkProviderProps}>
        <ClerkSessionBridge>{children}</ClerkSessionBridge>
      </ClerkProvider>
    );
  }

  return <DevelopmentSessionProvider>{children}</DevelopmentSessionProvider>;
}

export function usePlaceholderSession(): PlaceholderSession {
  return useContext(PlaceholderSessionContext);
}

export { defaultPlaceholderSession, resolveInitialHref } from "./session-state";
