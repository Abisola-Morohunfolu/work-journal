# P1-04 Auth Approach Decision

## Status

Accepted

## Date

April 20, 2026

## Decision

Use `Clerk` as a managed authentication provider for the MVP.

For Phase 1 and MVP:

- auth provider: `Clerk`
- client integration: `@clerk/expo` in the universal Expo app
- API integration: `@clerk/fastify` in `apps/api`
- session transport to the API: `Authorization: Bearer <session token>`
- initial sign-in methods: custom `email/password` flows
- local product identity: map Clerk `userId` to a local user record and a personal workspace

## Why This Is The Right Auth Shape

The product needs:

- one auth system that works on web and mobile
- fast integration in an Expo-based universal client
- a clean way to authenticate requests to a separate Fastify API
- low auth implementation burden during the foundation phase
- a local product identity model that remains independent from the auth vendor

This decision optimizes for that exact shape.

## Decision Details

## 1. Provider model

Use a `provider-managed` auth model rather than app-managed auth.

Reason:

- Work Journal is not trying to build authentication as a product differentiator.
- The platform already has enough complexity with API, workers, Postgres, clustering, and integrations.
- Outsourcing core auth reduces foundation-phase risk.

## 2. Client auth model

Use the `Clerk Expo SDK` inside the universal Expo app.

For MVP, use the `JavaScript custom flow` approach:

- custom sign-in and sign-up screens
- email/password first
- no prebuilt native UI dependency
- no requirement for a dev build just to get auth working

This is important because Clerk’s Expo quickstart explicitly documents a JavaScript custom-flow path that works in Expo Go and does not require a dev build.

## 3. API auth model

Use the `Clerk Fastify SDK` in the API service.

Fastify should:

- register `clerkPlugin()`
- use `getAuth(request)` in protected routes and auth-aware hooks
- accept Clerk session tokens from request headers

Clerk’s Fastify docs explicitly document that the plugin checks request cookies and headers for a session JWT, and that `getAuth()` returns the authenticated user state from the request.

## 4. Session transport contract

Standardize on `bearer tokens` for calls from the universal client to the API.

Client flow:

1. user signs in through Clerk in the Expo app
2. client calls `useAuth().getToken()`
3. client sends `Authorization: Bearer <token>` to `apps/api`
4. Fastify auth layer verifies the token and resolves the authenticated identity

This is the cleanest contract for a mobile and web client calling a separate API.

We are intentionally not standardizing on cookie-based API auth for the product shell because bearer tokens are a more natural cross-platform API contract in this architecture.

## 5. Local identity and workspace resolution

Clerk is the authentication source, but it is not the product data model.

Work Journal should maintain local records such as:

- `users`
- `workspaces`
- later `connections`, `clusters`, and `summaries`

Identity mapping rule:

- external auth provider: `clerk`
- external subject: Clerk `userId`
- local app user: internal `users.id`
- local workspace: one default personal workspace per local user in MVP

Workspace resolution flow:

1. API verifies the Clerk-authenticated request.
2. API extracts the Clerk `userId`.
3. API looks up local user by `{ provider: 'clerk', external_user_id: clerkUserId }`.
4. If not found, bootstrap the local user and personal workspace.
5. Request proceeds with resolved `workspace_id`.

This keeps our core data model portable even if auth changes later.

## Options Considered

- `Clerk`
- `Supabase Auth`
- `Better Auth`

## Why We Chose Clerk

## 1. It is the best fit for Expo + separate Fastify API

Clerk has strong official support for:

- Expo clients
- Fastify backends
- token-based calls from the client to external APIs

This directly matches the architecture we already chose.

## 2. It keeps auth work out of the critical path

The fastest useful path is:

- let a managed provider handle sign-up, sign-in, sessions, verification, and recovery
- keep our API focused on product behavior and data

That is a better use of time than building auth infrastructure ourselves in Phase 1.

## 3. The Expo integration is especially well suited to the MVP

Clerk’s Expo docs provide a custom-flow path that:

- works in Expo Go
- supports custom UI
- stores tokens using secure storage helpers

That lowers the barrier to getting authentication working inside the universal client.

## 4. The API integration is straightforward

Clerk’s Fastify SDK gives us:

- a Fastify plugin
- route-level auth helpers
- consistent request auth state

That is a much better fit for our chosen API framework than inventing a custom verification layer from scratch.

## Why We Rejected Supabase Auth For Now

`Supabase Auth` is capable and JWT-based, but it is a less natural fit for the current architecture.

Why not now:

- Supabase Auth is most naturally paired with Supabase’s broader platform and Postgres model
- local development typically implies bringing up the Supabase stack with CLI plus container runtime
- we already chose a separate Fastify API and our own Postgres path, so Supabase would add more platform overlap than value for the MVP

When it would have been a better fit:

- if we were also standardizing on Supabase database and platform services
- if RLS-centric data access through Supabase were central to the backend design

## Why We Rejected Better Auth For Now

`Better Auth` is technically compatible with both Expo and Fastify, and it keeps auth self-hosted.

Why not now:

- it still makes auth part of our implementation burden in Phase 1
- its Expo docs explicitly show manual session-cookie forwarding for authenticated requests to the server
- that is less aligned with the simple bearer-token API contract we want for a universal client and separate API

When it would have been a better fit:

- if strong self-hosting requirements existed from day one
- if we wanted auth fully owned inside our own infrastructure despite the extra implementation cost

## MVP Auth Scope

### In scope

- sign up
- sign in
- sign out
- session persistence
- email verification
- protected app shell
- authenticated API access

### Deferred

- social login
- SSO
- organizations and multi-tenant auth
- advanced MFA
- machine-to-machine auth

## Implementation Consequences

### Positive

- faster Phase 1 auth delivery
- strong Expo support
- clean Fastify integration
- straightforward bearer-token API contract
- product data stays separate from auth vendor data

### Negative

- hosted provider dependency
- auth in local development depends on Clerk app configuration and API keys
- vendor migration later would still require an identity transition layer

## Phase 1 Implementation Guidance

### Client

- add `ClerkProvider` at the app root
- use Expo Router route groups for `(auth)` and protected app content
- use custom email/password screens for both web and native
- use `useAuth()` for auth state and `getToken()` for API calls

### API

- register `clerkPlugin()` in Fastify
- create an auth helper that wraps `getAuth(request)`
- reject unauthenticated requests at the API boundary for protected routes
- attach resolved local user and workspace context to the request lifecycle

### Data model implication

Auth provider identity should not be the primary key of the product domain.

Store a local user record keyed by an internal ID, with the external Clerk user ID as a referenced identity field.

## Verified Sources

I verified this decision against official documentation:

- Clerk Expo quickstart:
  - [Expo Quickstart](https://clerk.com/docs/expo/getting-started/quickstart)
- Clerk Expo session token usage:
  - [useAuth() - Expo](https://clerk.com/docs/expo/reference/hooks/use-auth)
- Clerk backend verification:
  - [authenticateRequest()](https://clerk.com/docs/reference/backend/authenticate-request)
- Clerk Fastify integration:
  - [Fastify Quickstart](https://clerk.com/docs/fastify/getting-started/quickstart)
  - [Clerk Fastify SDK Overview](https://clerk.com/docs/reference/fastify/overview)
  - [getAuth()](https://clerk.com/docs/reference/fastify/get-auth)
- Supabase Auth for comparison:
  - [Supabase Auth](https://supabase.com/docs/guides/auth)
  - [Local Development & CLI](https://supabase.com/docs/guides/local-development)
- Better Auth for comparison:
  - [Expo Integration](https://better-auth.com/docs/integrations/expo)
  - [Fastify Integration](https://better-auth.com/docs/integrations/fastify)

## Output Of P1-04

`P1-04` is complete once this decision record is accepted and the Phase 1 task board is updated.

The recommended next task is `P1-05 Choose ORM and migrations`.
