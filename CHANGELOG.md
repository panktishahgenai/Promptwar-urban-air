# Changelog

All notable changes. Format follows [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Fixed

- A blank AQI field showed an "all clear" plan (it was read as 0); it is now a validation error.
- The rate limiter wiped every caller's count when it reached its size cap; it now drops only the
  least recently seen callers.
- Caller identity used the first (forgeable) `x-forwarded-for` entry; it now uses `x-real-ip`, else
  the last entry.
- A whitespace-only Gemini reply was returned as an empty summary; it is now treated as no reply.

### Added

- Request bodies are read as a stream with a hard byte limit, so oversized uploads are cut off early.
- `Retry-After` on 429 responses; failed AI answers are remembered for 30 seconds.
- Structured, PII-free warning logs and `docs/OPERATIONS.md` listing every event.
- Strict type-aware linting (typescript-eslint and SonarJS) with enforced naming and JSDoc rules.
- Accessible error handling: the invalid field is marked, described and focused; the page title
  follows the language; 44 px touch targets.
- `docs/CONVENTIONS.md`, Dependabot, `.nvmrc`.

### Changed

- Relative asset paths (`base: './'`) and a GitHub Pages workflow publish a live static build.
- The API is built by `createSummaryHandler(deps)`, so dependencies are injected and there is no
  module-level state.

## [1.0.0]

- Rule-based winter-smog plan with computed CO2 impact, English and Hindi interface, optional
  Gemini summary, rate limiting and caching.
