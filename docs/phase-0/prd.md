# Work Journal MVP PRD

## Product Name

Work Journal

## One-Sentence Product Definition

Work Journal turns scattered work activity from tools like Jira, git, and manual notes into clean, editable daily work records and reusable summaries.

## Problem Statement

Individual software engineers do meaningful work across many systems, but none of those systems capture the full story. Jira records ticket movement, git records code history, and meetings or debugging often live only in memory. At the end of the day or week, users waste time reconstructing what happened from noisy and incomplete signals.

The product problem is not lack of data. The problem is that the data is fragmented, repetitive, and hard to convert into something useful.

## Target User

### Primary Persona

`Maya`, a remote or hybrid senior software engineer working at a SaaS company.

### Environment

- uses Jira for sprint and ticket work
- uses GitHub or GitLab for commits, PRs, and reviews
- attends daily standups and weekly planning or review rituals
- does a mix of planned work, code review, debugging, research, and teammate support
- sometimes needs to capture context on mobile

### Core Need

She needs a reliable record of work without maintaining a manual journal by hand.

## Product Thesis

The core value is:

`raw work activity in, clean work story out`

This means the product must:

- collect evidence
- group related evidence into work clusters
- suppress or dedupe noisy activity
- let the user fix the grouping quickly
- generate daily and weekly outputs from the cleaned record

## Goals

### User Goals

- remember what was worked on today
- prepare a standup update in minutes
- create a useful weekly review without digging through multiple tools
- capture invisible work that tools miss

### Product Goals

- make daily work reconstruction fast
- make grouped work understandable and editable
- produce summaries users trust enough to reuse
- create a clean connector boundary so more sources can be added later

## Non-Goals

- team-level reporting for managers
- shared or collaborative workspaces
- billing-grade time tracking
- replacing Jira, GitHub, or GitLab as systems of record
- broad productivity tooling for every type of knowledge worker in v1

## MVP Scope

### In Scope

- personal workspace for one authenticated user
- manual note and manual work block entry
- Jira integration
- first git-based integration
- Today screen with grouped work clusters
- Cluster Detail screen with cluster shaping actions
- Summaries screen for daily journal, standup, and weekly review
- search-ready structured data, even if advanced search UI comes later

### Out of Scope

- Asana and Trello in the initial MVP
- calendar ingestion
- Slack ingestion
- team sharing
- review cycles, manager dashboards, or org analytics
- complex automation system

## Core User Flows

### Flow 1: Daily Reconstruction

1. User opens the app.
2. Work Journal shows today’s grouped clusters.
3. User reviews titles, evidence, and confidence.
4. User merges, splits, renames, dismisses, or adds context.
5. User ends with a clean daily record.

### Flow 2: Capture Invisible Work

1. User adds a quick manual note or work block.
2. The event appears in the current day.
3. The system groups it into an existing cluster or leaves it separate.
4. User optionally edits the cluster title or note context.

### Flow 3: Generate Output

1. User opens the Summaries screen.
2. User selects daily journal, standup, or weekly review.
3. The system generates output from clusters.
4. User edits the result if needed.
5. User copies or exports the final text.

## MVP Features

### Feature Set 1: Evidence Capture

- manual notes
- manual work blocks
- Jira event ingestion
- git activity ingestion

### Feature Set 2: Work Clustering

- day-based cluster generation
- deterministic grouping rules
- event dedupe and noise suppression
- evidence-backed cluster details

### Feature Set 3: Cluster Shaping

- rename cluster
- merge clusters
- split cluster
- dismiss cluster
- add manual context
- pin notable work

### Feature Set 4: Summaries

- daily journal generation
- standup summary generation
- weekly review generation
- summary editing and regeneration behavior

## Primary Screens

- `Today`
- `Cluster Detail`
- `Summaries`

These are the only required first-class screens for MVP. Connection setup can remain lightweight and utility-oriented.

## User Experience Requirements

- The main view must show work clusters, not raw events.
- Cluster edits must feel lightweight and reversible.
- The system should explain why events were grouped when confidence is low.
- Manual entry must be fast enough to use during a workday.
- Summaries must be grounded in visible evidence, not feel invented.

## Success Metrics

### Product Effectiveness

- median time to review and shape a day is under 5 minutes
- at least 70 percent of imported events are left in accepted clusters without manual correction after tuning
- summary regeneration is used without high discard rates

### Engagement

- weekly active use among connected users
- percentage of active users who generate at least one summary per week
- percentage of active users who add at least one manual note or work block per week

### Quality

- sync success rate for connected sources
- low duplicate-event rate after ingestion
- low cluster correction rate over time as grouping improves

## Risks

### Risk 1

The app becomes a cleaner activity feed instead of a work memory tool.

Mitigation:

Keep the product centered on clusters and summaries, not raw timelines.

### Risk 2

Integrations add complexity before the core experience feels valuable.

Mitigation:

Validate the journaling engine with manual data and seeded fixtures before chasing connector breadth.

### Risk 3

Summary quality looks polished but is not trusted.

Mitigation:

Summaries must be traceable to editable clusters and visible evidence.

## Functional Requirements

### Evidence

- The system must store raw evidence separately from user-shaped work items.
- The system must support imported and manual events in the same timeline.
- The system must handle idempotent imports.

### Clusters

- The system must group evidence into daily work clusters.
- The system must support user edits to title, summary, membership, and context.
- The system must not mutate source evidence when the user edits a cluster.

### Summaries

- The system must generate summaries from clusters, not directly from raw events.
- The system must preserve user-edited summary text during regeneration unless the user resets it.

## Release Readiness For MVP Build Start

Phase 0 is considered complete when:

- the MVP scope is frozen
- the first three screens are agreed
- the data model is accepted as the base schema direction
- the API outline is stable enough for backend implementation
- the architecture direction is stable enough for repo setup
