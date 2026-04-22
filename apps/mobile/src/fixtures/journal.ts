export type SummaryType = "daily" | "standup" | "weekly";

type TagTone = "accent" | "danger" | "neutral" | "success" | "warning";

interface ClusterFixture {
  confidenceLabel: "high" | "medium";
  detailNarrative: string;
  evidence: Array<{
    detail: string;
    id: string;
    meta: string;
    title: string;
  }>;
  groupingReasons: string[];
  id: string;
  supportingEvidence: string;
  summary: string;
  tags: Array<{
    label: string;
    tone: TagTone;
  }>;
  timeRange: string;
  title: string;
}

interface SummaryFixture {
  cardMeta: string;
  cardTitle: string;
  evidence: string[];
  paragraphs: string[];
  subtitle: string;
  title: string;
}

const clusters: ClusterFixture[] = [
  {
    confidenceLabel: "high",
    detailNarrative:
      "This cluster bundles the ticket, branch, and commit trail around the auth redirect fix so the user can keep one clear story instead of three adjacent activity fragments.",
    evidence: [
      {
        detail: "Investigated stale callback state after SSO handoff and aligned redirect handling with the provider response shape.",
        id: "jira-auth-1",
        meta: "Jira • WJ-142",
        title: "Fix auth redirect bug"
      },
      {
        detail: "Commit burst on branch feat/auth-redirect handling callback cleanup and retry state.",
        id: "git-auth-1",
        meta: "Git • 4 commits",
        title: "Branch: feat/auth-redirect"
      },
      {
        detail: "Manual note captured after QA handoff: verified Safari and Chrome callback parity.",
        id: "manual-auth-1",
        meta: "Manual note",
        title: "Cross-browser callback validation"
      }
    ],
    groupingReasons: [
      "Shared branch name and Jira key linked the commits to the ticket automatically.",
      "Events happened within the same afternoon focus block, so the cluster stayed merged.",
      "The manual note matched the same ticket and reused the auth redirect wording."
    ],
    id: "auth-redirect-bug",
    supportingEvidence: "Jira WJ-142, 4 commits, 1 manual note",
    summary:
      "Closed the redirect failure after sign-in, verified browser parity, and captured the QA context that would otherwise vanish from the ticket history.",
    tags: [
      { label: "Jira", tone: "accent" },
      { label: "Git", tone: "neutral" },
      { label: "Important", tone: "success" }
    ],
    timeRange: "09:30 - 11:10",
    title: "Fixed auth redirect bug"
  },
  {
    confidenceLabel: "medium",
    detailNarrative:
      "This cluster groups review work and follow-up notes around the payments PR. It is intentionally separate from direct feature coding so the user can preserve invisible review effort.",
    evidence: [
      {
        detail: "Reviewed the payments retry policy, requested clearer error handling, and marked one edge case for follow-up.",
        id: "pr-payments-1",
        meta: "GitHub • PR #284",
        title: "Review payments retry PR"
      },
      {
        detail: "Manual note from Slack huddle: confirm duplicate webhook behavior with backend before merging.",
        id: "manual-payments-1",
        meta: "Manual note",
        title: "Webhook edge-case follow-up"
      }
    ],
    groupingReasons: [
      "The note was created within minutes of the review session.",
      "Both items referenced the same payments retry discussion.",
      "No coding events matched strongly enough to merge this into a feature cluster."
    ],
    id: "payments-review",
    supportingEvidence: "1 PR review, 1 manual note",
    summary:
      "Reviewed a teammate PR, surfaced one risk around duplicate webhooks, and captured the follow-up needed before merge.",
    tags: [
      { label: "Review", tone: "warning" },
      { label: "Manual context", tone: "neutral" }
    ],
    timeRange: "12:10 - 12:45",
    title: "Reviewed payments retry PR"
  },
  {
    confidenceLabel: "high",
    detailNarrative:
      "This cluster is a pure planning block: sprint prep notes, scope trimming, and one linked ticket update. It demonstrates that not all useful work starts with code.",
    evidence: [
      {
        detail: "Reduced scope for the sync milestone and identified one task that can wait until Phase 3.",
        id: "jira-plan-1",
        meta: "Jira • WJ-155",
        title: "Prepare sprint planning notes"
      },
      {
        detail: "Manual note: document clustering confidence thresholds before connector volume increases.",
        id: "manual-plan-1",
        meta: "Manual note",
        title: "Planning guardrails for clustering"
      }
    ],
    groupingReasons: [
      "The ticket update and note were both created in the same planning session.",
      "No git evidence was expected here, so the cluster remains manual-plus-ticket only."
    ],
    id: "planning-notes",
    supportingEvidence: "Jira WJ-155, 1 manual note",
    summary:
      "Prepared planning notes, trimmed near-term scope, and recorded one architectural guardrail for clustering confidence handling.",
    tags: [
      { label: "Planning", tone: "accent" },
      { label: "Invisible work", tone: "warning" }
    ],
    timeRange: "15:00 - 15:40",
    title: "Prepared sprint planning notes"
  }
];

export const workdaySnapshot = {
  clusters
};

export const clusterById: Record<string, ClusterFixture> = Object.fromEntries(
  clusters.map((cluster) => [cluster.id, cluster])
);

export const summaryByType: Record<SummaryType, SummaryFixture> = {
  daily: {
    cardMeta: "Generated from 3 reviewed clusters",
    cardTitle: "Daily journal entry",
    evidence: [
      "Fixed auth redirect bug with cross-browser verification.",
      "Reviewed the payments retry PR and captured follow-up risk.",
      "Prepared sprint planning notes and clustering guardrails."
    ],
    paragraphs: [
      "Today centered on stabilizing sign-in and cleaning up how the redirect callback behaves after authentication. The work included both the code changes and the QA context needed to trust the fix.",
      "I also spent focused review time on the payments retry PR, where the main value was catching the duplicate webhook edge case before merge rather than producing new code.",
      "The last block of the day went into sprint planning notes and narrowing the next milestone so the connector roadmap stays realistic."
    ],
    subtitle: "A personal end-of-day record grounded in the same reviewed clusters.",
    title: "Daily summary"
  },
  standup: {
    cardMeta: "Standup-ready draft",
    cardTitle: "What changed since yesterday",
    evidence: [
      "Closed the auth redirect bug and validated browser behavior.",
      "Reviewed the payments retry PR and flagged one webhook risk.",
      "Prepared sprint planning notes and scope updates."
    ],
    paragraphs: [
      "Yesterday I fixed the auth redirect bug and verified the callback flow across browsers.",
      "I also reviewed the payments retry PR and flagged a duplicate webhook edge case before merge.",
      "Finally, I prepared sprint planning notes and narrowed scope for the next sync milestone."
    ],
    subtitle: "Short output optimized for speaking, not archival detail.",
    title: "Standup draft"
  },
  weekly: {
    cardMeta: "Weekly review framing",
    cardTitle: "Weekly accomplishments",
    evidence: [
      "User-facing auth reliability improved through redirect fix work.",
      "Review effort reduced payments risk before merge.",
      "Planning work tightened the Phase 2 and Phase 3 boundary."
    ],
    paragraphs: [
      "This week’s strongest user-facing outcome was stabilizing the auth redirect path, which combined debugging, implementation, and validation across browsers.",
      "I also contributed non-coding leverage by reviewing the payments retry flow and catching an integration risk before it escaped into merge or QA churn.",
      "On the planning side, I used the journal workflow itself to sharpen scope for the next milestone and document clustering confidence guardrails."
    ],
    subtitle: "A higher-level narrative that still points back to evidence.",
    title: "Weekly summary"
  }
};
