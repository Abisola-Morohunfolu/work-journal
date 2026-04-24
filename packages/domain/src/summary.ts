import { z } from "zod";

import { summaryStatusSchema, summaryTypeSchema } from "./enums.js";
import {
  localDateSchema,
  nonEmptyStringSchema,
  nullableNonEmptyStringSchema,
  requireAtLeastOneKey,
  resourceIdSchema
} from "./shared.js";

export const summaryListQuerySchema = z.strictObject({
  summaryType: summaryTypeSchema.optional(),
  periodStart: localDateSchema.optional(),
  periodEnd: localDateSchema.optional()
});

export const summaryStructureSectionSchema = z.object({
  kind: nonEmptyStringSchema,
  title: nonEmptyStringSchema.optional(),
  content: nonEmptyStringSchema.optional(),
  items: z.array(nonEmptyStringSchema).optional()
});

export const effectiveSummarySchema = z.object({
  id: resourceIdSchema,
  summaryType: summaryTypeSchema,
  periodStart: localDateSchema,
  periodEnd: localDateSchema,
  status: summaryStatusSchema,
  title: nonEmptyStringSchema,
  content: nonEmptyStringSchema,
  contentGenerated: nonEmptyStringSchema,
  contentUser: nonEmptyStringSchema.nullable()
});

export const summaryListItemSchema = effectiveSummarySchema.extend({
  generatedFromClusterCount: z.number().int().nonnegative()
});

export const summaryListResponseSchema = z.object({
  items: z.array(summaryListItemSchema)
});

export const linkedSummaryClusterSchema = z.object({
  id: resourceIdSchema,
  title: nonEmptyStringSchema,
  summary: nonEmptyStringSchema,
  position: z.number().int().nonnegative()
});

export const summaryDetailSchema = effectiveSummarySchema.extend({
  timezone: nonEmptyStringSchema,
  structure: z.array(summaryStructureSectionSchema),
  generationStrategy: nonEmptyStringSchema,
  generatedFromClusterCount: z.number().int().nonnegative(),
  linkedClusters: z.array(linkedSummaryClusterSchema)
});

export const generateSummaryInputSchema = z.strictObject({
  summaryType: summaryTypeSchema,
  periodStart: localDateSchema,
  periodEnd: localDateSchema,
  clusterIds: z.array(resourceIdSchema).min(1)
});

export const updateSummaryInputSchema = requireAtLeastOneKey(
  z.strictObject({
    title: nonEmptyStringSchema.optional(),
    contentUser: nullableNonEmptyStringSchema.optional()
  }),
  "Provide at least one editable summary field.",
);

export const regenerateSummaryInputSchema = z
  .strictObject({
    resetUserContent: z.boolean().optional(),
    clusterIds: z.array(resourceIdSchema).min(1).optional()
  })
  .optional();

export type SummaryType = z.infer<typeof summaryTypeSchema>;
export type SummaryStatus = z.infer<typeof summaryStatusSchema>;
export type SummaryListQuery = z.infer<typeof summaryListQuerySchema>;
export type EffectiveSummary = z.infer<typeof effectiveSummarySchema>;
export type SummaryListItem = z.infer<typeof summaryListItemSchema>;
export type SummaryListResponse = z.infer<typeof summaryListResponseSchema>;
export type SummaryDetail = z.infer<typeof summaryDetailSchema>;
export type GenerateSummaryInput = z.infer<typeof generateSummaryInputSchema>;
export type UpdateSummaryInput = z.infer<typeof updateSummaryInputSchema>;
export type RegenerateSummaryInput = z.infer<typeof regenerateSummaryInputSchema>;
