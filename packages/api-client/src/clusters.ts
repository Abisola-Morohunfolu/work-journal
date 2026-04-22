import {
  addClusterEventInputSchema,
  clusterDetailSchema,
  clusterListQuerySchema,
  clusterListResponseSchema,
  mergeClusterInputSchema,
  splitClusterInputSchema,
  updateClusterInputSchema,
  type AddClusterEventInput,
  type ClusterDetail,
  type ClusterListQuery,
  type ClusterListResponse,
  type MergeClusterInput,
  type SplitClusterInput,
  type UpdateClusterInput
} from "@work-journal/domain";

import type { ApiTransport } from "./types";

export function createClustersClient(transport: ApiTransport) {
  return {
    async listClusters(query: ClusterListQuery = {}) {
      const validatedQuery = clusterListQuerySchema.parse(query);
      const response = await transport.request<ClusterListResponse>({
        path: "/api/v1/clusters",
        query: validatedQuery
      });

      return clusterListResponseSchema.parse(response);
    },

    async getCluster(id: string) {
      const response = await transport.request<ClusterDetail>({
        path: `/api/v1/clusters/${id}`
      });

      return clusterDetailSchema.parse(response);
    },

    async updateCluster(id: string, input: UpdateClusterInput) {
      const body = updateClusterInputSchema.parse(input);
      const response = await transport.request<ClusterDetail, UpdateClusterInput>({
        method: "PATCH",
        path: `/api/v1/clusters/${id}`,
        body
      });

      return clusterDetailSchema.parse(response);
    },

    async mergeCluster(id: string, input: MergeClusterInput) {
      const body = mergeClusterInputSchema.parse(input);
      const response = await transport.request<ClusterDetail, MergeClusterInput>({
        method: "POST",
        path: `/api/v1/clusters/${id}/merge`,
        body
      });

      return clusterDetailSchema.parse(response);
    },

    async splitCluster(id: string, input: SplitClusterInput) {
      const body = splitClusterInputSchema.parse(input);
      const response = await transport.request<ClusterDetail, SplitClusterInput>({
        method: "POST",
        path: `/api/v1/clusters/${id}/split`,
        body
      });

      return clusterDetailSchema.parse(response);
    },

    async addClusterEvent(id: string, input: AddClusterEventInput) {
      const body = addClusterEventInputSchema.parse(input);
      const response = await transport.request<ClusterDetail, AddClusterEventInput>({
        method: "POST",
        path: `/api/v1/clusters/${id}/events`,
        body
      });

      return clusterDetailSchema.parse(response);
    },

    async removeClusterEvent(id: string, eventId: string) {
      const response = await transport.request<ClusterDetail>({
        method: "DELETE",
        path: `/api/v1/clusters/${id}/events/${eventId}`
      });

      return clusterDetailSchema.parse(response);
    }
  };
}

export type ClustersClient = ReturnType<typeof createClustersClient>;
