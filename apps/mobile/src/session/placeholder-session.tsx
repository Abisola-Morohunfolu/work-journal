import {
  ClerkProvider,
  useAuth as useClerkAuth,
  useUser
} from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren
} from "react";

import { getMobileAuthRuntimeConfig } from "./auth-config";
import {
  createDevelopmentSession,
  createDevelopmentSignedOutSession,
  defaultPlaceholderSession,
  type PlaceholderSession
} from "./session-state";

const PlaceholderSessionContext = createContext<PlaceholderSession>(
  defaultPlaceholderSession
);

function DevelopmentSessionProvider({ children }: PropsWithChildren) {
  const runtimeConfig = getMobileAuthRuntimeConfig();
  const [session, setSession] = useState<PlaceholderSession>(
    createDevelopmentSignedOutSession(runtimeConfig)
  );

  const value = useMemo<PlaceholderSession>(
    () => ({
      ...session,
      getAccessToken: () =>
        Promise.resolve(
          session.status === "signed-in"
            ? runtimeConfig.developmentBearerToken
            : null
        ),
      mode: "development",
      signInDevelopment: (details) => {
        setSession(createDevelopmentSession(runtimeConfig, details));
        return Promise.resolve();
      },
      signOut: () => {
        setSession(createDevelopmentSignedOutSession(runtimeConfig));
        return Promise.resolve();
      }
    }),
    [runtimeConfig.developmentBearerToken, runtimeConfig.workspace, session]
  );

  return (
    <PlaceholderSessionContext.Provider value={value}>
      {children}
    </PlaceholderSessionContext.Provider>
  );
}

function ClerkSessionBridge({ children }: PropsWithChildren) {
  const runtimeConfig = getMobileAuthRuntimeConfig();
  const { getToken, isLoaded, isSignedIn, signOut } = useClerkAuth();
  const { user } = useUser();

  const value = useMemo<PlaceholderSession>(() => {
    const name =
      user?.fullName ??
      user?.username ??
      user?.firstName ??
      runtimeConfig.developmentUser.name;

    return {
      getAccessToken: async () => {
        if (!isSignedIn) {
          return null;
        }

        return (await getToken()) ?? null;
      },
      mode: "clerk",
      signInDevelopment: () => Promise.resolve(),
      signOut: () => signOut(),
      status: !isLoaded ? "loading" : isSignedIn ? "signed-in" : "signed-out",
      user: {
        email:
          user?.primaryEmailAddress?.emailAddress ??
          runtimeConfig.developmentUser.email,
        id: user?.id ?? runtimeConfig.developmentUser.id,
        name,
        role: "Authenticated user"
      },
      workspace: {
        ...runtimeConfig.workspace,
        name: isSignedIn
          ? `${name}'s Work Journal`
          : runtimeConfig.workspace.name
      }
    };
  }, [getToken, isLoaded, isSignedIn, runtimeConfig, signOut, user]);

  return (
    <PlaceholderSessionContext.Provider value={value}>
      {children}
    </PlaceholderSessionContext.Provider>
  );
}

export function PlaceholderSessionProvider({
  children
}: PropsWithChildren) {
  const runtimeConfig = getMobileAuthRuntimeConfig();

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
