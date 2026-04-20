# Work Journal MVP Screen Flows

## Purpose

This document locks the first 3 screens for MVP and describes the main interaction flows they must support.

## Screen 1: Today

### Job To Be Done

Help the user understand and shape what they worked on today without reading raw event noise.

### Key UI Areas

- top bar with date, workspace, and summary shortcut
- connection sync state strip
- daily cluster list
- quick add actions for note and work block
- filters for active, dismissed, and pinned items

### Primary Actions

- open cluster
- merge selected clusters
- dismiss cluster
- pin cluster
- add note
- add work block
- open summaries

### Low-Fidelity Wireframe

```text
+--------------------------------------------------+
| Today                    Mon Apr 20              |
| Workspace: Personal Dev Journal   Sync: Healthy  |
+--------------------------------------------------+
| [Add Note] [Add Work Block] [Open Summaries]     |
+--------------------------------------------------+
| Active Clusters                                   |
|                                                  |
| [High] Fixed auth redirect bug         Jira Git   |
| 09:10 - 12:05   5 events   Confidence: High      |
| "Worked on ENG-123 and pushed updates."          |
| [Open] [Pin] [Dismiss]                           |
|                                                  |
| [Med ] Reviewed billing retry PR        Git      |
| 13:00 - 14:15   3 events   Confidence: Medium    |
| [Open] [Pin] [Dismiss]                           |
|                                                  |
| [Low ] Investigated flaky CI failures   Manual   |
| 15:10 - 16:20   2 events   Confidence: Low       |
| [Open] [Pin] [Dismiss]                           |
+--------------------------------------------------+
```

### Flow

1. User lands on Today.
2. System shows grouped clusters for the current local day.
3. User scans the list and fixes obvious grouping errors.
4. User adds missing context where needed.
5. User moves to Cluster Detail or Summaries.

## Screen 2: Cluster Detail

### Job To Be Done

Let the user turn a rough machine-generated work item into a clean, trustworthy record.

### Key UI Areas

- effective title and summary editor
- cluster metadata and confidence
- evidence list
- grouping explanation
- shaping actions

### Primary Actions

- rename cluster
- edit summary
- add manual context
- merge with another cluster
- split event out
- remove event
- mark confirmed

### Low-Fidelity Wireframe

```text
+--------------------------------------------------+
| <- Back                  Cluster Detail          |
+--------------------------------------------------+
| Title                                          |
| Fixed auth redirect bug                        |
|                                                |
| Summary                                        |
| Worked on ENG-123, pushed updates, and moved   |
| the fix toward review.                         |
|                                                |
| [Edit Title] [Edit Summary] [Add Context]      |
+--------------------------------------------------+
| Metadata                                       |
| Date: Apr 20   Confidence: 0.87   Kind: Bugfix |
| Primary Ticket: ENG-123                        |
| Strategy: rules_v1                             |
+--------------------------------------------------+
| Why These Items Are Grouped                    |
| - Same Jira ticket key                         |
| - Same branch name                             |
| - Activity within same work window             |
+--------------------------------------------------+
| Evidence                                       |
| 1. Jira issue moved to In Review               |
| 2. Commit abc123 on auth-redirect-fix          |
| 3. Commit def456 on auth-redirect-fix          |
| 4. Manual note: "paired with backend"          |
|                                                |
| [Split Item] [Remove Item] [Merge Cluster]     |
+--------------------------------------------------+
| [Confirm Cluster] [Dismiss Cluster]            |
+--------------------------------------------------+
```

### Flow

1. User opens a cluster from Today.
2. User sees effective title, summary, and grouped evidence.
3. User edits text or cluster membership.
4. User confirms or dismisses the cluster.
5. User returns to Today with updated state.

## Screen 3: Summaries

### Job To Be Done

Turn shaped work clusters into output the user can immediately reuse.

### Key UI Areas

- summary type selector
- date or week selector
- generated output editor
- linked cluster list
- copy and export actions

### Primary Actions

- switch summary type
- regenerate summary
- edit summary text
- include or exclude clusters
- copy output

### Low-Fidelity Wireframe

```text
+--------------------------------------------------+
| Summaries                                       |
+--------------------------------------------------+
| Type: [Daily Journal v]  Period: [Apr 20 v]     |
| [Generate] [Regenerate] [Copy]                  |
+--------------------------------------------------+
| Generated Output                                |
| - Finished the auth redirect fix on ENG-123.    |
| - Reviewed the billing retry PR.                |
| - Investigated flaky CI failures.               |
|                                                 |
| Notes:                                           |
| Also spent time pairing with backend.           |
+--------------------------------------------------+
| Included Clusters                               |
| [x] Fixed auth redirect bug                     |
| [x] Reviewed billing retry PR                   |
| [x] Investigated flaky CI failures              |
+--------------------------------------------------+
```

### Flow

1. User opens Summaries from Today or nav.
2. User chooses daily journal, standup, or weekly review.
3. System generates output from current included clusters.
4. User edits or regenerates.
5. User copies the final summary for reuse elsewhere.

## Cross-Screen Navigation

```mermaid
flowchart LR
    Today --> ClusterDetail
    Today --> Summaries
    ClusterDetail --> Today
    ClusterDetail --> Summaries
    Summaries --> Today
```

## Mobile Notes

- Today should use stacked cards with quick swipe actions for pin and dismiss.
- Cluster Detail should collapse evidence and grouping explanation into accordions.
- Summaries should keep the type selector pinned and make copy the primary footer action.

## UX Constraints

- The Today screen must stay readable with 10 to 20 clusters in one day.
- The primary path from Today to a corrected daily record should require minimal typing.
- The system must prefer showing one useful cluster over multiple technically correct but fragmented ones.
