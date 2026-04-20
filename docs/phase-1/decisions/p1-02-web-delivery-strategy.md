# P1-02 Web Delivery Strategy Decision

## Status

Accepted

## Date

April 20, 2026

## Decision

For Phase 1 and the MVP shell, use `Expo + Expo Router + React Native Web` as a shared universal client.

That means:

- the initial client app lives in `apps/mobile`
- web is delivered from the same Expo app using the web target
- do not scaffold a separate `apps/web` product app in Phase 1

A dedicated `apps/web` app remains a later option if the product eventually needs a more web-specific runtime.

## Context

Phase 0 locked these constraints:

- the product has only three core screens in MVP
- the product is app-like and authenticated, not SEO-first
- web and mobile should share as much UI and navigation structure as practical
- implementation speed matters more than platform-specific optimization in Phase 1

The decision to make here is whether the web product shell should:

1. reuse Expo web from the same universal app, or
2. start as a separate web shell inside the monorepo

## Options Considered

- `Expo web reuse` through the universal Expo client
- `Separate web shell` in its own app

## Why We Chose Expo Web Reuse

## 1. It matches the MVP product shape

Work Journal’s MVP is not a content site. It is a logged-in product with a small set of highly similar screens across devices:

- Today
- Cluster Detail
- Summaries

That is a strong fit for a universal client.

The product currently does not need:

- SEO-first pages
- server-rendered marketing content
- a strongly web-specific interaction model from day one

## 2. Expo officially supports this workflow well

Expo’s official docs describe first-class monorepo support with workspaces and automatic monorepo detection. Expo Router is explicitly designed for React Native and web applications, using the same routing model across Android, iOS, and web.

Expo’s web docs also explicitly position web support as a way to build a universal app, and recommend React Native Web when building across platforms because it maximizes code reuse.

This is the exact shape Work Journal needs in Phase 1.

## 3. It reduces Phase 1 duplication

A separate web shell would require extra work immediately:

- separate routing setup
- separate app shell bootstrapping
- separate auth shell integration
- separate layout and navigation decisions
- more CI and deploy surface area

That complexity is not justified yet because the product does not currently require major platform divergence.

## 4. It keeps the option to specialize later

Choosing Expo web reuse now does not prevent a dedicated web app later.

If Work Journal later needs:

- desktop-heavy workflows
- a richer browser-only UX
- public SEO-facing surfaces
- a stronger server-rendered web runtime

then we can add `apps/web` later and still retain:

- shared domain contracts
- shared API client
- shared UI tokens and some primitives

The current decision optimizes for MVP speed, not permanent lock-in.

## Why We Rejected A Separate Web Shell For Now

## Separate web shell

Rejected for Phase 1 because it solves problems the MVP does not currently have.

Why not now:

- duplicates scaffolding effort too early
- slows down the platform foundation phase
- creates additional auth and routing setup before the product has proven real web-specific needs
- weakens the main advantage of the shared React Native direction we already accepted

When it would become the better choice:

- if desktop workflows materially diverge from mobile
- if the product adds server-rendered public pages
- if Expo web constraints become a real blocker rather than a hypothetical concern

## Consequences

### Positive

- fastest path to a working web and mobile shell
- shared routing model through Expo Router
- higher UI and navigation reuse
- lower Phase 1 setup cost
- simpler early deployment story for the product shell

### Negative

- the initial web experience will be shaped by React Native Web constraints
- some desktop UX details may need web-specific adjustments later
- if the product becomes strongly web-specialized, extracting a dedicated web app later will still require work

## Phase 1 Implementation Implications

This decision refines the earlier architecture direction for the foundation phase:

- `apps/mobile` becomes the universal client app
- web is accessed from the Expo app’s web target
- `packages/ui`, `packages/domain`, and `packages/api-client` become even more important
- a dedicated `apps/web` app is deferred

## What This Means For Downstream Tasks

- `P1-10` should initialize the monorepo without requiring a separate `apps/web`
- `P1-15` should become the task for enabling the web shell through the Expo web target
- `P1-22` and `P1-41` should assume one universal client shell spanning mobile and web

## Verified Sources

I verified this decision against official documentation:

- Expo monorepo support:
  - [Work with monorepos](https://docs.expo.dev/guides/monorepos/)
- Expo Router for universal routing:
  - [Introduction to Expo Router](https://docs.expo.dev/router/introduction/)
- Expo web support:
  - [Develop websites with Expo](https://docs.expo.dev/workflow/web/)
- Expo hosting path for web:
  - [Introduction to EAS Hosting](https://docs.expo.dev/eas/hosting/introduction/)
- Separate web framework reference used for comparison:
  - [Next.js Docs](https://nextjs.org/docs)

## Output Of P1-02

`P1-02` is complete once this decision record is accepted and the Phase 1 task board reflects the updated client strategy.

The recommended next task is `P1-04 Choose auth approach`.
