# @work-journal/api-client

This workspace exposes the shared typed API client used by the universal app.

Phase ownership:

- `P1-13` scaffolds the base transport and shared request wrappers

Current scope:

- a transport-first client factory
- auth-aware request headers
- typed wrappers for `workspace`, `clusters`, and `summaries`
- runtime response validation against `@work-journal/domain`
