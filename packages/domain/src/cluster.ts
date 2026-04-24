import { z } from "zod";

import {
  clusterInclusionReasonSchema,
  clusterKindSchema,
  clusterMembershipRoleSchema,
  clusterStatusSchema,
  sourceObjectTypeSchema,
  sourceProviderSchema
} from "./enums.js";
import {
  isoDateTimeSchema,
  localDateSchema,
  nonEmptyStringSchema,
  nullableNonEmptyStringSchema,
  percentScoreSchema,
  queryBooleanSchema,
  requireAtLeastOneKey,
  resourceIdSchema,
  stringListSchema
} from "./shared.js";

export const clusterListQuerySchema = z.strictObject({
  date: localDateSchema.optional(),
  status: clusterStatusSchema.optional(),
  pinned: queryBooleanSchema.optional()
});

export const effectiveClusterSchema = z.object({
  id: resourceIdSchema,
  localDate: localDateSchema,
  status: clusterStatusSchema,
  title: nonEmptyStringSchema,
  summary: nonEmptyStringSchema,
  titleGenerated: nonEmptyStringSchema.nullable(),
  titleUser: nonEmptyStringSchema.nullable(),
  summaryGenerated: nonEmptyStringSchema.nullable(),
  summaryUser: nonEmptyStringSchema.nullable()
});

export const clusterListItemSchema = effectiveClusterSchema.extend({
  groupingConfidence: percentScoreSchema,
  eventCount: z.number().int().nonnegative(),
  sourceCount: z.number().int().nonnegative(),
  tags: stringListSchema,
  pinned: z.boolean()
});

export const clusterListResponseSchema = z.object({
  items: z.array(clusterListItemSchema)
});

export const clusterEvidenceItemSchema = z.object({
  id: resourceIdSchema,
  title: nonEmptyStringSchema,
  occurredAt: isoDateTimeSchema,
  sourceProvider: sourceProviderSchema,
  sourceObjectType: sourceObjectTypeSchema,
  sourceEventType: nonEmptyStringSchema,
  sourceUrl: nonEmptyStringSchema.optional().nullable(),
  ticketKey: nonEmptyStringSchema.optional().nullable(),
  repoName: nonEmptyStringSchema.optional().nullable(),
  branchName: nonEmptyStringSchema.optional().nullable(),
  commitSha: nonEmptyStringSchema.optional().nullable(),
  pullRequestRef: nonEmptyStringSchema.optional().nullable(),
  membershipRole: clusterMembershipRoleSchema,
  inclusionReason: clusterInclusionReasonSchema
});

export const clusterGroupingExplanationSchema = z.object({
  strategy: nonEmptyStringSchema,
  confidence: percentScoreSchema,
  reasons: stringListSchema
});

export const clusterDetailSchema = effectiveClusterSchema.extend({
  clusterKind: clusterKindSchema.nullable(),
  manualContext: nonEmptyStringSchema.nullable(),
  primaryTicketKey: nonEmptyStringSchema.nullable(),
  primaryRepoName: nonEmptyStringSchema.nullable(),
  startedAt: isoDateTimeSchema.nullable(),
  endedAt: isoDateTimeSchema.nullable(),
  eventCount: z.number().int().nonnegative(),
  sourceCount: z.number().int().nonnegative(),
  groupingStrategy: nonEmptyStringSchema,
  groupingConfidence: percentScoreSchema,
  importanceScore: percentScoreSchema,
  tags: stringListSchema,
  pinned: z.boolean(),
  events: z.array(clusterEvidenceItemSchema),
  groupingExplanation: clusterGroupingExplanationSchema
});

export const updateClusterInputSchema = requireAtLeastOneKey(
  z.strictObject({
    titleUser: nullableNonEmptyStringSchema.optional(),
    summaryUser: nullableNonEmptyStringSchema.optional(),
    manualContext: nullableNonEmptyStringSchema.optional(),
    clusterKind: z.union([clusterKindSchema, z.null()]).optional(),
    tags: stringListSchema.optional(),
    pinned: z.boolean().optional(),
    status: clusterStatusSchema.optional()
  }),
  "Provide at least one editable cluster field.",
);

export const mergeClusterInputSchema = z.strictObject({
  sourceClusterId: resourceIdSchema
});

export const splitClusterInputSchema = z.strictObject({
  eventIds: z.array(resourceIdSchema).min(1)
});

export const addClusterEventInputSchema = z.strictObject({
  eventId: resourceIdSchema
});

export type ClusterStatus = z.infer<typeof clusterStatusSchema>;
export type ClusterKind = z.infer<typeof clusterKindSchema>;
export type ClusterListQuery = z.infer<typeof clusterListQuerySchema>;
export type EffectiveCluster = z.infer<typeof effectiveClusterSchema>;
export type ClusterListItem = z.infer<typeof clusterListItemSchema>;
export type ClusterListResponse = z.infer<typeof clusterListResponseSchema>;
export type ClusterEvidenceItem = z.infer<typeof clusterEvidenceItemSchema>;
export type ClusterDetail = z.infer<typeof clusterDetailSchema>;
export type UpdateClusterInput = z.infer<typeof updateClusterInputSchema>;
export type MergeClusterInput = z.infer<typeof mergeClusterInputSchema>;
export type SplitClusterInput = z.infer<typeof splitClusterInputSchema>;
export type AddClusterEventInput = z.infer<typeof addClusterEventInputSchema>;
