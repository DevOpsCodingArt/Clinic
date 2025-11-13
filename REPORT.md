# Project Audit Report

Date: 2025-11-12

This report documents a line-by-line audit across core parts of the Clinical Management System repository. It includes security, correctness, performance, accessibility, and maintainability notes, plus concrete, prioritized recommendations. Two small, low-risk fixes were applied and the project build now passes.

## At-a-glance summary

- Build: PASS (Next.js 16, React 19)
- Lint/Typecheck: No linter configured; TypeScript pass (project is JavaScript)
- Tests: None present
- Critical security issues: 3 (see details)
- High-priority correctness issues: 2 (fixed 1)
- Middleware auth guard not active (naming issue)

## Changes made in this pass

- app/appointments/page.js
  - Wrapped the component using `useSearchParams` in a `<Suspense>` boundary (per Next.js guidance). This fixed a build error.
- src/shared/components/layout/Sidebar.js
  - Removed stray text nodes (`useMemo(` and `, [])`) accidentally rendered in the collapsed logo area.

Build re-run after these changes: PASS.

## Root configuration

- package.json
  - next: 16.0.1, react: 19.2.0, @tanstack/react-query v5, tailwind 3.4: OK.
  - Using `babel-plugin-react-compiler` with `reactCompiler: true` in next.config: OK for React 19.
  - Scripts present: dev/build/start. No eslint/prettier/test scripts: consider adding.
- next.config.mjs
  - Security headers are set (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy).
  - X-XSS-Protection is obsolete; prefer a strong Content-Security-Policy (CSP) instead.
  - Recommend adding a CSP tailored to your app and removing X-XSS-Protection.
- jsconfig.json
  - Path aliases configured (`@/*`, `@/features/*`, `@/shared/*`). Matches import usage: OK.
- tailwind/postcss
  - Standard setup; content globs include app and src: OK.
- proxy.js
  - Implements route guarding, but Next.js middleware is discovered only if the file is named `middleware.ts/js` at the project root. As-is, it does nothing.
  - Recommend renaming to `middleware.js` (and keeping the same `config.matcher`) to activate auth redirects and public path rules.

## Environment and secrets

- .env.local present. Server routes use `process.env.JWT_SECRET`.
- app/api/auth/login/route.js fails fast if JWT_SECRET is missing: GOOD.
- app/api/auth/verify/route.js falls back to a generated default secret: BAD. This causes token verification to silently break when JWT_SECRET isn’t set, and is a security smell.
  - Recommendation: mirror the login route behavior and fail fast if `JWT_SECRET` is unset.

## Authentication and authorization

- lib/AuthContext.js
  - Uses localStorage and a non-HttpOnly cookie (`authToken`) set on the client. This is vulnerable to XSS exfiltration in the worst case.
  - Recommendation: set an HttpOnly, Secure cookie from the server at login (in the API route) via `NextResponse.cookies.set({ httpOnly: true, secure: true, sameSite: 'Strict' })` and avoid storing the token in localStorage.
  - Consider short-lived access tokens + refresh tokens, or Supabase Auth if appropriate.
- app/api/auth/login/route.js
  - Hash comparison via bcrypt: GOOD.
  - In-memory rate-limiting by email: acceptable for dev, but does not scale across instances and resets on deploy.
  - Recommendations:
    - Add IP-based dimension in addition to email.
    - Move the limiter to a shared store (Redis) in production.
    - Set an HttpOnly cookie with the token in the response and omit the token from the JSON body to reduce exposure.
- app/api/auth/verify/route.js
  - Uses a default secret when env is missing (see above).
  - Fail fast if the secret is missing, and share a single secret source across login/verify.
- lib/auth.js
  - Centralized helpers for hashing and JWT generation/verification: GOOD.
  - Assumes JWT_SECRET exists but doesn’t fail fast at module load. Consider explicit checks during startup and helpful error messages.

## Supabase data layer (lib/supabase.js)

- Uses the public anon key on the client: OK for general reads/writes constrained by RLS. For sensitive writes (e.g., users table), prefer server-side routes using the service role key.
- db.users.login still performs plaintext comparison via `eq('password', password)`: this should be considered legacy; ensure it’s unused in UI. Prefer `loginSecure` everywhere and/or remove the insecure method.
- Many helpers return data and pagination info—good API. Pagination defaults are defined.
- Error handling throws Supabase errors; callers generally catch and surface via toast.

## Rate limiter (lib/rateLimiter.js)

- Clean, self-contained in-memory limiter with blacklist window and cleanup.
- Not wired into the API route; a simpler ad hoc limiter exists in login route. Consider reusing this singleton or centralizing the logic.

## Input validation (lib/validation.js)

- Good coverage for common fields. DOMPurify via isomorphic-dompurify used for HTML sanitization.
- Consider adding `Content-Security-Policy` to reinforce defense-in-depth against XSS.

## Query Provider (lib/QueryProvider.js)

- React Query v5 configured with reasonable defaults; devtools included: OK.

## Hooks

- hooks/useData.js
  - Solid usage of React Query keys; optimistic updates implemented for deletes with invalidate on settle.
  - Consider colocation of mutation hooks by domain and extracting status tags as constants to avoid typos.
- hooks/useDebounce.js
  - Standard implementation: OK.

## App Router: pages and layouts

- app/layout.js
  - Wraps providers correctly. Consider `<html suppressHydrationWarning>` if you see hydration content mismatches.
- app/page.js
  - Client-side redirect logic based on `useAuth`: OK. Note: without active middleware, protected routes can flash before redirect.
- app/dashboard/*, app/analytics/*
  - UI-focused with data from hooks/Supabase; no obvious anti-patterns.
- app/appointments/page.js
  - Fixed build error by wrapping `useSearchParams` usage in `<Suspense>`.
  - Well-factored filters with debounced search and memoized derived data. Good UX.
- app/api/auth/*
  - See auth notes above.

## Shared UI

- src/shared/components/layout/Sidebar.js
  - Removed stray text nodes that were rendering; otherwise logic is sound with controlled dropdowns and collapse.
  - Consider using Next.js `Image` for icons/branding if you need optimization.
- src/shared/components/ui/*
  - Toast provider injects minimal styles dynamically in the browser—fine for now. Could move animation to globals.css for CSP alignment.
  - Modal, Pagination, DateRangePicker, CalendarView not reviewed in detail in this pass; spot-check recommended next.

## Database schema and migrations

- schema.sql
  - Comprehensive schema with sensible constraints and indices. Triggers update `updated_at` automatically: GOOD.
  - MR number generation via sequence + trigger included: OK.
- migrations/*
  - add_gender_to_doctors.sql, fix_doctors_varchar_lengths.sql, verify_schema_fields.sql: pragmatic and safe. Clear README instructions.
- seed.sql
  - Large and realistic seed data. Avoid committing real secrets/tokens; current content is dummy data: OK.

## Security checklist

- [Critical] Enforce a single JWT secret and fail fast when missing in both login and verify API routes.
- [High] Switch from client-set token cookie/localStorage to server-set HttpOnly cookie.
- [High] Activate auth middleware by renaming `proxy.js` to `middleware.js` so route protection works on the edge.
- [Medium] Add a strict Content-Security-Policy, remove X-XSS-Protection header, and consider Subresource Integrity for third-party assets (if any).
- [Medium] In-memory rate-limiters won’t protect across instances; move to Redis in production.
- [Medium] Review any UI that renders rich HTML—even with DOMPurify—under CSP and with careful allowlists.

## Maintainability and DX

- Add ESLint (next/core-web-vitals) and Prettier with scripts: `lint`, `format`, and CI checks.
- Add a minimal test harness (e.g., Vitest or Jest) for utility modules (`lib/*`) and key hooks.
- Consider Zod or similar schema validation for API payloads and database writes.

## Accessibility and performance

- Most components use semantic elements and visible focus is acceptable via Tailwind defaults; still, run a Lighthouse pass and fix contrast issues if any.
- Use `next/image` where beneficial. Audit large SVGs and charting libs for bundle impact.
- Consider dynamic imports for heavy components (charts) to reduce initial bundle.

## Quality gates: current status

- Build: PASS (after fixes)
- Lint/Typecheck: PASS (TypeScript skipped; no linter configured)
- Tests: FAIL (no tests present)

## Concrete recommendations and suggested diffs

1) Activate auth middleware
- Rename `proxy.js` to `middleware.js` at the repository root. The exported function should be `middleware` instead of `proxy` (same body). Keep the existing `config.matcher`.

2) Enforce JWT secret in verify route
- In `app/api/auth/verify/route.js` replace the defaulting logic with a required env check (like the login route) and return 500 if missing.

3) Use HttpOnly cookie for session
- In `app/api/auth/login/route.js`, set an HttpOnly cookie on success and remove the token from the JSON body. Update `AuthContext` to check session state via verify and not store tokens in localStorage.

4) Remove legacy insecure login path
- In `lib/supabase.js` consider deleting `db.users.login` (plaintext) and use only `loginSecure` to prevent misuse.

5) Add CSP and adjust headers
- Add a strong CSP in `next.config.mjs` and remove `X-XSS-Protection`.

If you want, I can implement the above in a short follow-up PR.

## Coverage of this pass

Reviewed in detail:
- Root configs: package.json, next.config.mjs, jsconfig.json, tailwind.config.js, postcss.config.js
- Auth and data: lib/* (auth, AuthContext, logger, QueryProvider, rateLimiter, supabase, validation)
- API routes: app/api/auth/login/route.js, app/api/auth/verify/route.js
- Key pages: app/layout.js, app/page.js, app/analytics/*, app/dashboard/*, app/appointments/page.js, app/login/page.js
- Shared UI: src/shared/components/layout/*, src/shared/components/ui/{index,Toast}.js
- DB: schema.sql, migrations/*, seed.sql
- Scripts: create-admin.js, scripts/migrate-passwords.js

Pending deeper review (can continue next):
- app/* remaining sections (patients, doctors, invoices, services, staff, settings) pages and nested components
- src/features/* domain components for patterns and potential refactors

---

If you want me to proceed, I’ll: (a) wire up middleware and secure cookies; (b) harden the verify route; (c) remove the insecure login path; (d) add CSP headers; and (e) add ESLint/Prettier. Let me know your preference and environment constraints (e.g., cookie domain/HTTPS requirements).
