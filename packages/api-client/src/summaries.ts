import {
  generateSummaryInputSchema,
  regenerateSummaryInputSchema,
  summaryDetailSchema,
  summaryListQuerySchema,
  summaryListResponseSchema,
  updateSummaryInputSchema,
  type GenerateSummaryInput,
  type RegenerateSummaryInput,
  type SummaryDetail,
  type SummaryListQuery,
  type SummaryListResponse,
  type UpdateSummaryInput
} from "@work-journal/domain";

import type { ApiTransport } from "./types";

export function createSummariesClient(transport: ApiTransport) {
  return {
    async listSummaries(query: SummaryListQuery = {}) {
      const validatedQuery = summaryListQuerySchema.parse(query);
      const response = await transport.request<SummaryListResponse>({
        path: "/api/v1/summaries",
        query: validatedQuery
      });

      return summaryListResponseSchema.parse(response);
    },

    async generateSummary(input: GenerateSummaryInput) {
      const body = generateSummaryInputSchema.parse(input);
      const response = await transport.request<SummaryDetail, GenerateSummaryInput>({
        method: "POST",
        path: "/api/v1/summaries/generate",
        body
      });

      return summaryDetailSchema.parse(response);
    },

    async getSummary(id: string) {
      const response = await transport.request<SummaryDetail>({
        path: `/api/v1/summaries/${id}`
      });

      return summaryDetailSchema.parse(response);
    },

    async updateSummary(id: string, input: UpdateSummaryInput) {
      const body = updateSummaryInputSchema.parse(input);
      const response = await transport.request<SummaryDetail, UpdateSummaryInput>({
        method: "PATCH",
        path: `/api/v1/summaries/${id}`,
        body
      });

      return summaryDetailSchema.parse(response);
    },

    async regenerateSummary(id: string, input?: RegenerateSummaryInput) {
      const body = regenerateSummaryInputSchema.parse(input);
      const response = await transport.request<SummaryDetail, RegenerateSummaryInput | undefined>({
        method: "POST",
        path: `/api/v1/summaries/${id}/regenerate`,
        body
      });

      return summaryDetailSchema.parse(response);
    }
  };
}

export type SummariesClient = ReturnType<typeof createSummariesClient>;
