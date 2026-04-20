# Phase 1 Resume Protocol

## Purpose

This document explains how to pause and resume Phase 1 work without losing context.

## Golden Rule

Before stopping work, always update the Phase 1 task board.

## Required End-Of-Session Update

At the end of every work session:

1. mark completed tasks as `DONE`
2. mark the single active task as `IN_PROGRESS`
3. mark blocked tasks as `BLOCKED` with the blocker noted next to the task in a short edit
4. update the `Current Checkpoint` section in [task-board.md](./task-board.md)
5. append a short checkpoint note to the session log template below

## Session Log Template

Copy this block to the bottom of the working note or whichever execution log is being used during implementation.

```md
## Session Checkpoint

Date:

Tasks finished:

Task in progress:

Blockers:

Files created or changed:

Commands or scripts to rerun:

Decisions made:

Next action:
```

## How To Resume From Any Point

1. open [task-board.md](./task-board.md)
2. read the `Current Checkpoint` section first
3. locate the task marked `IN_PROGRESS`
4. read that task’s `Depends on`, `Done when`, and `Next action`
5. verify any blocker tasks are resolved
6. continue the `Next action` instead of re-planning the phase

## If The Active Task Is Blocked

Use this fallback order:

1. unblock its dependency task
2. if the dependency is external, move to the next unblocked task in the same milestone
3. if the milestone is fully blocked, work on documentation or CI tasks that reduce future setup friction

## Task Update Format

When editing task status, keep the task ID stable and only change:

- `Status`
- blocker wording if needed
- `Current Checkpoint`

Avoid rewriting task meanings mid-phase unless the plan has clearly changed.

## When To Create New Tasks

Create a new task only if:

- the work is clearly separate from an existing task
- it has its own acceptance condition
- it affects the critical path or removes a future blocker

If the work is just a small step inside an existing task, update the session log instead.

## When To Split A Task

Split a task if:

- it takes more than one focused session
- it spans multiple apps or packages with independent completion states
- it starts accumulating separate blockers

## Resumability Standard

A task is considered resumable when someone can answer these questions by reading the docs:

- what is the task
- why does it exist
- what blocks it
- what counts as done
- what should happen next

If any of those answers are missing, update the task before stopping.
