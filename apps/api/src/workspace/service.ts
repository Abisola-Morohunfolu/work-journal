import { randomUUID } from "node:crypto";

import type {
  UpdateWorkspaceInput,
  Workspace
} from "@work-journal/domain/workspace";
import { and, eq } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import type { AuthenticatedSession } from "../auth/service";
import * as schema from "../db/schema";

const DEFAULT_WORKSPACE_TIMEZONE = "Africa/Lagos";

type AppDatabase = NodePgDatabase<typeof schema>;

export interface ResolvedWorkspaceSession {
  localUserId: string;
  workspace: Workspace;
}

export interface WorkspaceBootstrapService {
  ensureWorkspaceForSession: (
    session: AuthenticatedSession
  ) => Promise<ResolvedWorkspaceSession>;
  getWorkspaceForSession: (
    session: AuthenticatedSession
  ) => Promise<Workspace>;
  updateWorkspaceForSession: (
    session: AuthenticatedSession,
    input: UpdateWorkspaceInput
  ) => Promise<Workspace>;
}

interface StoredWorkspaceSession extends ResolvedWorkspaceSession {
  userDisplayName: string | null;
  userEmail: string | null;
}

function createIdentityKey(session: AuthenticatedSession): string {
  return `${session.provider}:${session.externalUserId}`;
}

function toDisplayLabel(value: string): string {
  return value
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildDefaultWorkspaceName(session: AuthenticatedSession): string {
  if (session.displayName?.trim()) {
    return `${session.displayName.trim()}'s Work Journal`;
  }

  const emailLocalPart = session.email?.split("@", 1)[0]?.trim();

  if (emailLocalPart) {
    return `${toDisplayLabel(emailLocalPart)}'s Work Journal`;
  }

  return "Personal Work Journal";
}

export function createInMemoryWorkspaceBootstrapService(
  defaultTimezone = DEFAULT_WORKSPACE_TIMEZONE
): WorkspaceBootstrapService {
  const identities = new Map<string, StoredWorkspaceSession>();

  const ensureStoredWorkspaceSession = (
    session: AuthenticatedSession
  ): StoredWorkspaceSession => {
    const key = createIdentityKey(session);
    const existing = identities.get(key);

    if (existing) {
      const nextSession = {
        ...existing,
        userDisplayName: session.displayName,
        userEmail: session.email
      };

      identities.set(key, nextSession);

      return nextSession;
    }

    const created: StoredWorkspaceSession = {
      localUserId: randomUUID(),
      userDisplayName: session.displayName,
      userEmail: session.email,
      workspace: {
        id: randomUUID(),
        name: buildDefaultWorkspaceName(session),
        timezone: defaultTimezone
      }
    };

    identities.set(key, created);

    return created;
  };

  return {
    ensureWorkspaceForSession(session) {
      const resolved = ensureStoredWorkspaceSession(session);

      return Promise.resolve({
        localUserId: resolved.localUserId,
        workspace: resolved.workspace
      });
    },
    getWorkspaceForSession(session) {
      return Promise.resolve(ensureStoredWorkspaceSession(session).workspace);
    },
    updateWorkspaceForSession(session, input) {
      const key = createIdentityKey(session);
      const resolved = ensureStoredWorkspaceSession(session);
      const workspace: Workspace = {
        id: resolved.workspace.id,
        name: input.name ?? resolved.workspace.name,
        timezone: input.timezone ?? resolved.workspace.timezone
      };

      identities.set(key, {
        ...resolved,
        workspace
      });

      return Promise.resolve(workspace);
    }
  };
}

export function createDatabaseWorkspaceBootstrapService(
  database: AppDatabase,
  defaultTimezone = DEFAULT_WORKSPACE_TIMEZONE
): WorkspaceBootstrapService {
  const ensureWorkspace = async (
    session: AuthenticatedSession
  ): Promise<ResolvedWorkspaceSession> => {
    const existing = await database
      .select({
        localUserId: schema.users.id,
        workspaceId: schema.workspaces.id,
        workspaceName: schema.workspaces.name,
        workspaceTimezone: schema.workspaces.timezone
      })
      .from(schema.userIdentities)
      .innerJoin(
        schema.users,
        eq(schema.userIdentities.userId, schema.users.id)
      )
      .leftJoin(
        schema.workspaces,
        eq(schema.workspaces.ownerUserId, schema.users.id)
      )
      .where(
        and(
          eq(schema.userIdentities.provider, session.provider),
          eq(schema.userIdentities.externalUserId, session.externalUserId)
        )
      )
      .limit(1)
      .then((rows) => rows[0]);

    if (existing) {
      await database
        .update(schema.users)
        .set({
          displayName: session.displayName,
          primaryEmailAddress: session.email,
          updatedAt: new Date()
        })
        .where(eq(schema.users.id, existing.localUserId));

      if (
        existing.workspaceId &&
        existing.workspaceName &&
        existing.workspaceTimezone
      ) {
        return {
          localUserId: existing.localUserId,
          workspace: {
            id: existing.workspaceId,
            name: existing.workspaceName,
            timezone: existing.workspaceTimezone
          }
        };
      }

      const workspace: Workspace = {
        id: randomUUID(),
        name: buildDefaultWorkspaceName(session),
        timezone: defaultTimezone
      };

      await database.insert(schema.workspaces).values({
        id: workspace.id,
        name: workspace.name,
        ownerUserId: existing.localUserId,
        timezone: workspace.timezone
      });

      return {
        localUserId: existing.localUserId,
        workspace
      };
    }

    const localUserId = randomUUID();
    const workspace: Workspace = {
      id: randomUUID(),
      name: buildDefaultWorkspaceName(session),
      timezone: defaultTimezone
    };

    await database.transaction(async (transaction) => {
      await transaction.insert(schema.users).values({
        id: localUserId,
        displayName: session.displayName,
        primaryEmailAddress: session.email
      });

      await transaction.insert(schema.userIdentities).values({
        id: randomUUID(),
        externalUserId: session.externalUserId,
        provider: session.provider,
        userId: localUserId
      });

      await transaction.insert(schema.workspaces).values({
        id: workspace.id,
        name: workspace.name,
        ownerUserId: localUserId,
        timezone: workspace.timezone
      });
    });

    return {
      localUserId,
      workspace
    };
  };

  return {
    ensureWorkspaceForSession: ensureWorkspace,
    async getWorkspaceForSession(session) {
      const resolved = await ensureWorkspace(session);

      return resolved.workspace;
    },
    async updateWorkspaceForSession(session, input) {
      const resolved = await ensureWorkspace(session);
      const workspace: Workspace = {
        id: resolved.workspace.id,
        name: input.name ?? resolved.workspace.name,
        timezone: input.timezone ?? resolved.workspace.timezone
      };

      await database
        .update(schema.workspaces)
        .set({
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.timezone !== undefined
            ? { timezone: input.timezone }
            : {}),
          updatedAt: new Date()
        })
        .where(eq(schema.workspaces.id, resolved.workspace.id));

      return workspace;
    }
  };
}
