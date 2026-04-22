import {
  updateWorkspaceInputSchema,
  workspaceResponseSchema,
  type UpdateWorkspaceInput,
  type WorkspaceResponse
} from "@work-journal/domain";

import type { ApiTransport } from "./types";

export function createWorkspaceClient(transport: ApiTransport) {
  return {
    async getWorkspace() {
      const response = await transport.request<WorkspaceResponse>({
        path: "/api/v1/workspace"
      });

      return workspaceResponseSchema.parse(response);
    },

    async updateWorkspace(input: UpdateWorkspaceInput) {
      const body = updateWorkspaceInputSchema.parse(input);
      const response = await transport.request<WorkspaceResponse, UpdateWorkspaceInput>({
        method: "PATCH",
        path: "/api/v1/workspace",
        body
      });

      return workspaceResponseSchema.parse(response);
    }
  };
}

export type WorkspaceClient = ReturnType<typeof createWorkspaceClient>;
