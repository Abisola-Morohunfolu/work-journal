import { z } from "zod";

export const connectionProviderSchema = z.enum([
  "jira",
  "github",
  "gitlab",
  "local_git",
  "manual",
  "asana",
  "trello"
]);

export const clusterStatusSchema = z.enum(["proposed", "confirmed", "dismissed", "archived"]);

export const clusterKindSchema = z.enum(["feature", "bugfix", "review", "research", "support"]);

export const summaryTypeSchema = z.enum(["daily_journal", "standup", "weekly_review"]);

export const summaryStatusSchema = z.enum(["generated", "edited", "shared", "archived"]);

export const sourceProviderSchema = z.enum(["jira", "github", "gitlab", "local_git", "manual"]);

export const sourceObjectTypeSchema = z.enum([
  "issue",
  "comment",
  "commit",
  "pull_request",
  "review",
  "note",
  "work_block"
]);

export const sourceEventVisibilitySchema = z.enum(["active", "suppressed", "deleted_source"]);

export const clusterMembershipRoleSchema = z.enum(["primary", "supporting", "context"]);

export const clusterInclusionReasonSchema = z.enum([
  "same_ticket_key",
  "same_branch",
  "time_window",
  "user_merge",
  "user_add"
]);
