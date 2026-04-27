# Observability Baseline

## Purpose

This document defines the first inspectable observability baseline for Phase 1.

The goal is simple: client, API, and worker failures should be understandable from logs, health endpoints, or visible fallback UI without attaching a debugger.

## Shared Logging Convention

Phase 1 services now emit JSON log entries with the same core shape:

- `timestamp`
- `service`
- `event`
- service-specific context fields

Current service names:

- `api`
- `worker`
- `client`

Error payloads are serialized into structured objects with `name`, `message`, and `stack` when available.

## API Baseline

Files:

- `apps/api/src/health.ts`
- `apps/api/src/logging.ts`
- `apps/api/src/app.ts`
- `apps/api/src/server.ts`
- `apps/api/src/index.ts`

API visibility now includes:

- structured process events for startup, queue readiness, shutdown, and crash paths
- Fastify JSON logs with `service=api`
- request error handling that returns a `requestId` on unexpected `500` responses
- redaction of `Authorization` headers from Fastify logs

Health endpoints:

- `GET /health`
- `GET /api/v1/health`
- `GET /ready`
- `GET /api/v1/ready`

Endpoint behavior:

- `health` is liveness and returns `200`
- `ready` is readiness and returns `200` or `503`
- readiness includes `database` and `queue` checks in the response body

## Worker Baseline

Files:

- `apps/worker/src/logging.ts`
- `apps/worker/src/runtime.ts`
- `apps/worker/src/index.ts`

Worker visibility includes:

- process lifecycle events for start, shutdown request, and stop
- runtime lifecycle events for started and stopped state
- per-job `started`, `succeeded`, and `failed` events
- queue `warning` and `error` events

This is enough to confirm local and staging queue flow without attaching a debugger to the worker process.

## Client Baseline

Files:

- `apps/mobile/src/observability/logging.ts`
- `apps/mobile/src/observability/error-boundary.tsx`
- `apps/mobile/src/session/placeholder-session.tsx`
- `apps/mobile/src/session/session-state.ts`
- `apps/mobile/src/components/shell.tsx`
- `apps/mobile/app/sign-in.tsx`

Client visibility now includes:

- structured sign-in and session-bootstrap warnings or errors in the console
- visible shell-state fallback messaging when API workspace bootstrap fails
- a root error boundary that shows a recovery screen when render-time errors escape the normal route flow

Current high-signal client events:

- `client.auth.sign_in_failed`
- `client.auth.additional_verification_required`
- `client.auth.bootstrap_fallback`
- `client.auth.token_missing`
- `client.render.crashed`

## Local Validation Commands

- `pnpm --dir apps/api test`
- `pnpm --dir apps/api typecheck`
- `pnpm --dir apps/api lint`
- `pnpm --dir apps/mobile test`
- `pnpm --dir apps/mobile typecheck`
- `pnpm --dir apps/mobile lint`
- `pnpm --dir apps/mobile build`
- `pnpm --dir apps/worker test`
- `pnpm --dir apps/worker typecheck`
- `pnpm --dir apps/worker lint`
