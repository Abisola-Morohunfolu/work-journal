import { createContext, useContext, type PropsWithChildren } from "react";

export type PlaceholderSessionStatus = "signed-in" | "signed-out";

export interface PlaceholderSession {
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

export const defaultPlaceholderSession: PlaceholderSession = {
  status: "signed-in",
  user: {
    email: "maya@acme.dev",
    id: "user_maya_demo",
    name: "Maya Adeyemi",
    role: "Senior engineer"
  },
  workspace: {
    description: "A personal work memory built from grouped Jira, git, and manual evidence.",
    id: "ws_personal_demo",
    name: "Acme Product Engineering",
    syncStatus: "Sync healthy",
    timezone: "Africa/Lagos"
  }
};

const PlaceholderSessionContext = createContext<PlaceholderSession>(defaultPlaceholderSession);

export function PlaceholderSessionProvider({
  children,
  session = defaultPlaceholderSession
}: PropsWithChildren<{
  session?: PlaceholderSession;
}>) {
  return (
    <PlaceholderSessionContext.Provider value={session}>
      {children}
    </PlaceholderSessionContext.Provider>
  );
}

export function usePlaceholderSession(): PlaceholderSession {
  return useContext(PlaceholderSessionContext);
}

export function resolveInitialHref(status: PlaceholderSessionStatus): "/(app)" | "/sign-in" {
  return status === "signed-in" ? "/(app)" : "/sign-in";
}

