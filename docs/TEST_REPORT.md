# Kindred: Test Report

Every result below was produced by actually running the command or test on Windows 11 (Node.js 26.13, npm 11.20) on 12 to 13 November 2026. Nothing is reported as passing that was not executed.

## Summary

| Area | Command / method | Result |
| --- | --- | --- |
| Backend lint | `npm run lint` (kindred-server) | Passed, 0 problems |
| Backend type check | `npm run typecheck` | Passed |
| Backend automated tests | `npm test` (Vitest + Supertest, in-memory MongoDB) | **56 / 56 passed** (5 files) |
| Backend production build | `npm run build`, then `npm start` | Passed; server started and connected to MongoDB |
| Frontend lint | `npm run lint` (kindred-client) | Passed, 0 problems |
| Frontend type check | `npm run typecheck` (route typegen + `tsc`) | Passed |
| Frontend production build | `npm run build` | Passed (11 routes + proxy) |
| End-to-end, whole stack | `npm run e2e` (kindred-server/scripts/e2e-check.mjs) | **61 / 61 passed** (production build, and again on a fresh clone in dev mode) |
| Real-browser UI tests | Playwright driving Microsoft Edge | **52 / 52 passed** (production build, and again on a fresh clone in dev mode) |
| Fresh setup following SETUP_GUIDE.md | new clone, `Copy-Item ".env.example" ".env"`, `npm install`, `npm run dev` | Worked; both apps started, seed ran, all checks passed |
| Dependency audit (production) | `npm audit --omit=dev` | 0 vulnerabilities in both apps |
| PDF guide | rendered all 27 pages to images and inspected each one | No missing or cut-off content; links clickable |

## Backend automated tests (56)

- **JWT middleware (18):** 401 without a token on all 8 protected routes; a valid token is accepted; malformed header, garbage, **expired**, **wrong issuer**, **wrong audience**, **forged signing key**, **tampered payload** and missing email claim are all rejected; the creator is taken from the token, not the body.
- **JWKS unavailable (2):** returns 503 `AUTH_UNAVAILABLE`; public routes still work.
- **Events (20):** health check; JSON 404; invalid JSON gives 400; CORS allows only the configured origin; create stores all required fields; missing fields give field-level 400 errors; **past date rejected**; invalid category or URL rejected; only **upcoming** events listed, **sorted by date**; category, location and search filters (with regex-safe input); pagination; `/recent` uses limit 6; details/404/400; live stats; "mine" lists only my events; owner can update; update validation; **other user gets 403 on update and delete**; the creator cannot be changed; delete cascades join records.
- **Joining and profile (12):** join + participant count; **duplicate join gets 409**; **5 simultaneous joins give exactly one 201 and four 409**; unauthenticated join gets 401; the organizer cannot join; past or missing event; participation status; joined list shows only my events, sorted by date; profile read; **profile update changes only my user** and syncs names; profile validation; removing a photo.
- **Environment (4):** valid config; missing or invalid values; **unedited `.env.example` placeholders detected**; multiple CORS origins.

A mutation check confirmed the tests are meaningful: disabling the ownership check made the 403 test fail; restoring it made the suite pass again.

## End-to-end checks (real Better Auth + real JWT + Express + MongoDB)

Run with both apps running: `npm run e2e`. The 61 checks include:
- Public pages render; guests are redirected (307) from all 4 private pages to `/login?redirect=...`; a **forged session cookie** is rejected by the server-side session check.
- Sign-up rejects passwords without an uppercase letter, without a lowercase letter, or shorter than 6 characters, and rejects an invalid photo URL; a valid sign-up sets the session cookie and stores the photo; a duplicate email is rejected.
- Logged-in users can open (and refresh) all private pages; `/login` redirects away when already logged in.
- `/api/auth/token` issues an **EdDSA** JWT with a `kid`, `iss` and `aud` equal to the site URL, `sub`, email and name claims, and a **15-minute** expiry; `/api/auth/jwks` publishes only the public key; guests get 401.
- Express accepts the real JWT; **a session cookie alone is rejected**; a tampered signature is rejected.
- Create event (201, creator from the token), past date (400), no token (401); public details page; unknown id shows the "Event not found" page.
- Logout makes the token endpoint return 401; a wrong password fails; the correct password works.
- Join (201, count 1), **duplicate (409)**, count stays 1, the organizer cannot join (400), joined lists are correct per user.
- **Another user gets 403** on edit and delete; their Manage list is empty; the owner can edit.
- Profile update changes Better Auth's own `user` document (the session shows the new name and photo, a fresh JWT carries the new name, and the event shows the new organizer name).
- Delete removes the event from other users' joined lists; the CORS preflight allows the `Authorization` header from the frontend origin.

## Browser UI tests (Microsoft Edge, 52 checks)

Desktop (1440 px), tablet (820 px) and mobile (390 px):
- The home page shows the hero and **6** recent events; newsletter validation and toast; **no horizontal scrolling** on any tested page or size.
- Upcoming Events: search, category filter, location filter (also restored from the URL), and an empty state.
- Registration with live password-rule errors, then automatic login and the navbar update.
- Create Event: required-field errors, **past date rejected in the form**, suggested photo, success toast and redirect, and the new event listed.
- **Refreshing each private page keeps the user on it.**
- Manage Events: the edit dialog saves; profile update persists after refresh; **dark mode persists after refresh**; logout.
- A second user opens the event as a guest, clicks "Log in to join", logs in, **returns to the same event**, joins, the count shows 1, and after a refresh it shows "You have joined" with the Join button gone; Joined Events lists it; their Manage Events shows the empty state.
- The mobile menu opens and navigates. **No `alert()` dialogs. No browser console errors.**

## Errors found during testing and how they were fixed

| # | Problem found | Root cause | Fix |
| --- | --- | --- | --- |
| 1 | shadcn components imported from an npm package named `cn` | shadcn CLI preset behaviour | Standard local `cn()` helper using `clsx` + `tailwind-merge` |
| 2 | TypeScript error in `escapeRegex` | Backslashes lost when the file was written | Rewrote the regex correctly; covered by a search test using `(.*` |
| 3 | 7 ESLint errors `react-hooks/set-state-in-effect` | Data loading set state synchronously inside effects | New `useApiQuery` hook that derives the loading state; components refactored |
| 4 | Production build failed (`new Date()` while prerendering) | create-next-app 16.4 enabled **Cache Components** | Disabled `cacheComponents` (classic dynamic rendering) |
| 5 | Forged or expired cookie on a private page returned HTTP 200 with a client-side redirect | Root `loading.tsx` wrapped the private layout in Suspense, so the redirect was streamed | Moved loading UI into `(private)`; now a real **307**, and the requested path is preserved |
| 6 | 429 "Too many requests" during automated sign-ups | Better Auth's built-in rate limit (3 per 10 s), which is correct behaviour | Tests pace their requests; added to troubleshooting |
| 7 | "Category" label lower than "Date & time" | Grid rows stretched inside equal-height fields | `content-start` on form fields |
| 8 | Hero said "Events in 0 communities" on an empty database | No empty-state handling | Friendly "Start something in your area" text |
| 9 | Unedited `.env.example` gave a DNS error and enabled a broken GitHub button | Placeholders were syntactically valid | Clear "still the example value" errors; GitHub lines empty by default |
| 10 | A candidate photo showed a brand logo instead of clothes | Wrong Unsplash ID | Every photo was checked visually and replaced |
| 11 | PDF: contents overflow, repeated contents, broken table cells, unreadable screenshot, stray lines, one-line last page | CRLF line endings, CSS fragmentation | Fixed the build script and CSS; regenerated and re-inspected every page |
| 12 | `npm audit` reported 6 advisories | `shadcn` CLI (code generator) listed as a runtime dependency | Moved it to devDependencies; production audit now shows 0 |

## What could not be verified here (needs your own accounts)

- **MongoDB Atlas.** No Atlas credentials were available, so testing used a **local MongoDB 8.2.6** server, the same driver and protocol. A real `mongodb+srv://` connection, Atlas users and the Network Access list were **not** exercised. Follow SETUP_GUIDE.md Part D, then run `npm run e2e` to confirm.
- **GitHub OAuth.** No GitHub OAuth App credentials were available. The configured and disabled states of the button were verified; the real GitHub login round-trip was **not**.
- **Deployment.** Nothing was deployed to Vercel or Render and **no live URL exists**. `render.yaml` and the instructions are ready (README files and SETUP_GUIDE.md Part K).
- **GitHub repositories.** Both local repositories have full commit history but **no remote**, and nothing has been pushed.
