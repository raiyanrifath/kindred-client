# Kindred: Viva Preparation

A simple-English explanation of how **Kindred** actually works, so you can explain any part of it confidently. File paths point to the real code: `client/...` means `kindred-client/...` and `server/...` means `kindred-server/...`.

---

## 1. The project in one minute

Kindred (*"Small Acts. Stronger Communities."*) is a website where people **discover, create and join local volunteering events**, such as winter clothes distribution in Mirpur or a cleanup in Sylhet.

It has three parts:

1. **Frontend** (`kindred-client`): a Next.js website. It also runs **Better Auth**, which handles registration, login, GitHub login and sessions.
2. **Backend** (`kindred-server`): an Express.js REST API that saves and loads events, joins and profiles.
3. **Database**: MongoDB Atlas. Both programs use the same database.

Main features: register and log in (email/password or GitHub), create an event, browse upcoming events with search, filters and pagination, view event details, join an event (once only), see joined events, manage (edit or delete) your own events, update your profile, and use light or dark mode.

---

## 2. The technologies, and why we used them

### What is Next.js and why did we use it?
Next.js is a **React framework** for building websites. We used the **App Router** (`client/src/app/`), where **each folder is a page**. For example `app/upcoming-events/page.tsx` is the `/upcoming-events` page and `app/events/[id]/page.tsx` is `/events/<any id>`.
We chose it because:
- it can render pages **on the server** (fast first load, good for SEO). The home page and event details are server-rendered with live data;
- it can also run **server code**, which we need for Better Auth (`app/api/auth/[...all]/route.ts`);
- routing, image optimisation and fonts are built in;
- it deploys easily to **Vercel**.

### What is Express.js?
Express is a small **web server framework for Node.js**. We use it to build our **REST API** (`server/src/app.ts`). It receives HTTP requests (like `POST /api/events`), runs our code (a *controller*) and sends back JSON. It is simple, popular and easy to organise into **routes, controllers and middleware**.

### What does MongoDB do?
MongoDB is a **NoSQL document database**: it stores data as JSON-like **documents** inside **collections** (instead of tables and rows). Our collections:

| Collection | Created by | Holds |
| --- | --- | --- |
| `events` | our API | title, description, category, thumbnailUrl, location, eventDate, creatorId, creatorEmail, creatorName, participantCount, createdAt, updatedAt |
| `joinedEvents` | our API | eventId, userId, userEmail, userName, joinedAt |
| `user`, `session`, `account`, `verification`, `jwks` | Better Auth | accounts, login sessions, GitHub links, signing keys |

**MongoDB Atlas** is MongoDB's cloud service; we use its free cluster.

### What does Better Auth do?
Better Auth is an **authentication library**. Configured in `client/src/lib/auth.ts`, it:
- registers users and **hashes passwords** (we never store plain passwords);
- logs users in and keeps them logged in with a **session cookie**;
- supports **GitHub login** (OAuth);
- stores everything in MongoDB through `@better-auth/mongo-adapter`;
- with its **JWT plugin**, issues **JSON Web Tokens** that our Express API can verify.

We did **not** write our own password or session code. That is safer, because security code is hard to get right.

### What is a JWT?
A **JSON Web Token** is a signed piece of text with three parts: `header.payload.signature`.
- **Header**: which algorithm signed it (ours: `EdDSA`) and which key (`kid`).
- **Payload (claims)**: who the user is (`sub` = user id, `email`, `name`), who issued it (`iss`), who it is for (`aud`), and when it expires (`exp`, after 15 minutes).
- **Signature**: made with Better Auth's **private key**. Anyone with the **public key** can check it, but nobody can create or change a token without the private key.

If someone edits the payload (for example changes the email), the signature no longer matches and the server rejects the token. Our tests check exactly this (`server/tests/auth.test.ts`: "rejects a token whose payload was tampered with").

---

## 3. How authentication works (step by step)

```
1. User logs in on the website  ->  Better Auth checks the password and sets a session cookie
2. The page needs to call the API ->  authClient.token()  ->  GET /api/auth/token  ->  JWT (15 min)
3. Browser calls the API         ->  Authorization: Bearer <JWT>
4. Express (middleware/auth.ts)  ->  jose downloads public keys from /api/auth/jwks (cached)
                                     verifies signature + issuer + audience + expiry
5. If valid                      ->  req.user = { id, email, name } taken from the token
   If not                        ->  401 Unauthorized
```

Important points:
- **Session cookie vs JWT.** The *session cookie* only proves who you are to the Next.js website (Better Auth). The *JWT* is a separate, short-lived token made **for the API**. The API ignores cookies completely; our end-to-end test checks that "a session cookie alone is NOT accepted by the API (401)".
- The token is obtained with the **documented Better Auth client method** `authClient.token()` (`client/src/lib/api.ts`, `getAccessToken`). It is cached until one minute before it expires. If the API answers 401, we fetch a fresh token and retry once.
- **JWKS** (JSON Web Key Set) is the list of **public keys**, published at `http://localhost:3000/api/auth/jwks`. The server uses `createRemoteJWKSet` from **jose** (`server/src/server.ts`), which downloads and caches the keys.
- The server checks `issuer` and `audience` = `BETTER_AUTH_URL` and only accepts the `EdDSA` algorithm (`server/src/middleware/auth.ts`).

**Private pages** (`/create-event`, `/manage-events`, `/joined-events`, `/profile`) are protected twice:
1. `client/src/proxy.ts` (Next.js 16's name for middleware) quickly redirects visitors **without** a session cookie to `/login?redirect=/the-page`.
2. `client/src/app/(private)/layout.tsx` **validates** the session on the server (`auth.api.getSession`). This also catches expired or fake cookies.

Because the check happens on the server with the cookie, private pages **still work after a browser refresh**.

**Password rules** (at least 6 characters, one uppercase, one lowercase) are checked in the browser (`client/src/lib/validation.ts`) **and** on the server in a Better Auth `before` hook (`client/src/lib/auth.ts`), because a browser check can be bypassed.

---

## 4. How the frontend and backend communicate

- The frontend knows the API address from `NEXT_PUBLIC_API_URL` (for example `http://localhost:5000`).
- **Public data** (home page events, statistics, event details) is fetched by **server components** (`client/src/lib/server-api.ts`) with `fetch(..., { cache: "no-store" })`, so it is always fresh.
- **Private actions** are done in the browser by `client/src/lib/api.ts`, which adds `Authorization: Bearer <JWT>`.
- All responses have the same JSON shape: `{ success: true, data, message?, pagination? }` or `{ success: false, error: { code, message, details? } }`.
- **CORS** (`server/src/app.ts`) only allows the website address in `CLIENT_URL` to call the API from a browser.

---

## 5. How event creation works

1. The user fills in the form (`client/src/components/events/event-form.tsx`). The browser validates every field with **zod**, including that the date is in the future.
2. The date/time input is in **Bangladesh time (GMT+6)** and is converted to UTC ISO format (`client/src/lib/format.ts`).
3. `api.createEvent()` sends `POST /api/events` with the JWT.
4. The server (`server/src/controllers/event.controller.ts` → `create`):
   - `requireAuth` verifies the JWT;
   - `createEventSchema` (zod) validates again, **removes unknown fields** (`.strip()`) and rejects past dates;
   - the creator is taken from `req.user` (the verified token): `creatorId`, `creatorEmail`, `creatorName`;
   - it sets `participantCount: 0`, `createdAt`, `updatedAt` and calls `insertOne`.
5. It answers **201 Created**. The browser shows a toast and goes to **Upcoming Events**.

**Upcoming events** (`GET /api/events`) only returns events with `eventDate >= now`, sorted by date (`sort({ eventDate: 1 })`), with search (title, description, location), category and location filters (case-insensitive regex with escaped input) and pagination (`skip` / `limit`). The home page uses `GET /api/events/recent`, which uses `.limit(6)`.

---

## 6. How joining works

1. On the event page, the **Join panel** (`client/src/components/events/join-panel.tsx`) shows:
   - **guests**: "Log in to join", which links to `/login?redirect=/events/<id>`, so after login the user comes back;
   - **the organizer**: "You are organizing this event";
   - **others**: the "Join this event" button (or "You have joined" if already joined, checked with `GET /api/events/:id/participation`).
2. Clicking Join sends `POST /api/events/:id/join` with the JWT.
3. The server (`join` in `event.controller.ts`) checks that the event exists (404), is not in the past (400) and is not the user's own event (400), then **inserts a record into `joinedEvents`** with eventId, userId, userEmail, userName and joinedAt.
4. If the insert succeeded, it increases `participantCount` by 1 using `$inc` (atomic).
5. It answers **201**, and the count updates on the page.

**Joined Events** (`GET /api/joined-events`, `server/src/controllers/joined.controller.ts`) uses a MongoDB **aggregation**: `$match` my userId, then `$lookup` the event, then `$sort` by event date. Events that were deleted disappear automatically.

---

## 7. How duplicate joining is prevented

At **database level**: `server/src/config/db.ts` creates a **unique compound index** on `{ eventId: 1, userId: 1 }` in `joinedEvents`. MongoDB itself refuses a second document with the same pair and throws error code **11000** (duplicate key). The controller catches it and returns **409 Conflict: "You have already joined this event."**

Why this is better than "check first, then insert": two clicks arriving at the same moment could both pass a check. A unique index cannot be bypassed. Our test sends **5 join requests at the same time**: exactly one gets 201 and four get 409 (`server/tests/joins-profile.test.ts`).

The UI also hides the Join button after joining, but the real protection is on the server.

---

## 8. How ownership is protected

- The user's identity comes **only** from the verified JWT (`req.user.id`), never from the request body. If someone sends `creatorId` or `creatorEmail` in the body, zod's `.strip()` throws them away (tested).
- For **update** and **delete**, `findOwnedEvent()` loads the event: if it doesn't exist the answer is **404**; if `event.creatorId !== req.user.id` the answer is **403 Forbidden**.
- The update and delete queries also include `creatorId` in the filter, as an extra safety net.
- **Manage Events** uses `GET /api/events/mine`, which only returns events where `creatorId` equals my id.
- Status codes: **401** = not logged in or bad token; **403** = logged in but not allowed.

---

## 9. Profile update

`PATCH /api/users/me` (`server/src/controllers/user.controller.ts`) validates the name (2 to 60 characters) and the photo URL (http/https, or empty to remove it). It then updates **only the logged-in user's** document in Better Auth's `user` collection (matched by the token's id), and also updates the name stored on that user's events and join records so cards show the new name. Email and password stay managed by Better Auth. Afterwards the website clears the cached JWT and refreshes the session, so the navbar shows the new name immediately.

---

## 10. What does `.env` do?

A `.env` file holds **settings and secrets** that should not be written in the code, such as database passwords, the auth secret, GitHub keys and addresses. Each app reads its own `.env` when it starts:
- `kindred-client/.env`: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_URI`, `MONGODB_DB_NAME`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `NEXT_PUBLIC_API_URL`
- `kindred-server/.env`: `PORT`, `NODE_ENV`, `MONGODB_URI`, `MONGODB_DB_NAME`, `CLIENT_URL`, `BETTER_AUTH_URL`

Why this matters:
- the **same code** works on any computer or server, because only `.env` changes;
- secrets never go to GitHub: `.env` is listed in `.gitignore`, and only `.env.example` (with fake values) is committed;
- only variables starting with `NEXT_PUBLIC_` are sent to the browser. The database password and auth secret are **never** sent to the browser;
- both apps **validate** their variables at startup with zod (`server/src/config/env.ts`, `client/src/lib/server-env.ts`) and print a clear error if something is missing or still the example value.

---

## 11. What does `package.json` do?

`package.json` describes a Node.js project:
- **name and version**;
- **dependencies**: libraries needed to run, like `next`, `better-auth`, `express`, `mongodb`, `jose` and `zod`;
- **devDependencies**: tools only needed while developing or building, like `typescript`, `vitest`, `eslint` and `tsx`;
- **scripts**: short commands, for example `npm run dev` (start in development), `npm run build`, `npm start`, `npm test`, `npm run seed`.

`npm install` reads it and downloads everything into `node_modules`. `package-lock.json` records the exact versions, so everyone gets the same ones.

---

## 12. What are APIs and REST?

- An **API** (Application Programming Interface) is a way for one program to talk to another. Our website talks to our server through HTTP requests and JSON answers.
- **REST** is a style for designing web APIs:
  - **resources** have URLs: `/api/events`, `/api/events/:id`;
  - **HTTP methods** say what to do: `GET` reads, `POST` creates, `PATCH` updates, `DELETE` deletes;
  - **status codes** say what happened: `200` OK, `201` Created, `400` Bad request (validation), `401` Unauthorized, `403` Forbidden, `404` Not found, `409` Conflict (duplicate join), `500` Server error, `503` Service unavailable;
  - each request is **stateless**: it carries everything needed (the JWT), and the server keeps no session for the API.

**API overview**

| Public | Protected (JWT) |
| --- | --- |
| `GET /health` | `POST /api/events` |
| `GET /api/events` (search, filter, page) | `GET /api/events/mine` |
| `GET /api/events/recent` | `PATCH /api/events/:id` |
| `GET /api/events/:id` | `DELETE /api/events/:id` |
| `GET /api/stats` | `POST /api/events/:id/join` |
| | `GET /api/events/:id/participation` |
| | `GET /api/joined-events` |
| | `GET /api/users/me`, `PATCH /api/users/me` |

**Backend structure:** `routes/` (URL to function), `controllers/` (the logic), `middleware/` (auth, errors, logging), `validators/` (zod rules), `config/` (env and database), and `app.ts` (puts it together). Errors are thrown as `ApiError` and turned into JSON by **one central error handler** (`middleware/error.ts`).

---

## 13. Why did we use GitHub, Vercel and Render?

- **GitHub** stores the code with its full history (commits). It lets us collaborate, review changes, go back to older versions, and connect to Vercel and Render for automatic deployment. The client and server are **two repositories**, as the assignment requires.
- **Vercel** is made by the creators of Next.js and hosts Next.js sites with almost no configuration (server rendering, route handlers, images). It is free for small projects.
- **Render** runs a normal **Node.js server** that stays running, which suits Express. `render.yaml` describes the build (`npm ci --include=dev && npm run build`), the start (`npm start`) and the health check (`/health`).
- **MongoDB Atlas** hosts the database in the cloud, so both Vercel and Render can reach it.

---

## 14. Testing we did

- **Backend automated tests** (`npm test`, Vitest + Supertest): 56 tests using a temporary **in-memory MongoDB**, so real data is never touched. They cover JWT checks (missing, expired, wrong issuer or audience, forged key, tampered payload), validation, past dates, filters, pagination, ownership (403), duplicate and simultaneous joins (409), profile update, CORS and env validation.
- **End-to-end check** (`npm run e2e`): 61 checks against the real running apps, including real Better Auth sign-up and login, real JWTs, every protected endpoint and profile sync.
- **Browser tests** with Microsoft Edge: registration, creating, editing and deleting events, joining through the login redirect, refresh persistence, dark-mode persistence, the mobile menu, no horizontal scrolling on phone, tablet and desktop, and no console errors.
- **Lint and type checks**: `npm run lint` and `npm run typecheck` in both projects, plus production builds.

---

## 15. Likely examiner questions (with short answers)

1. **Why are there two separate projects?**
   The frontend (Next.js) shows the pages and handles login. The backend (Express) owns the event data and rules. Separating them is clean, matches the assignment (client and server repos) and lets each be deployed to the best host (Vercel and Render).

2. **Where are passwords stored? Are they safe?**
   Better Auth hashes them and stores the hash in the `account` collection. We never store or see plain passwords.

3. **What is the difference between the session cookie and the JWT?**
   The cookie keeps you logged in on the website (Better Auth). The JWT is a short-lived (15 min), signed token that the browser sends to the Express API in the `Authorization: Bearer` header. The API only trusts the JWT.

4. **How does the server know a JWT is real?**
   It downloads Better Auth's public keys (JWKS) and uses `jose.jwtVerify` to check the EdDSA signature, issuer, audience and expiry. Without the private key nobody can create a valid signature.

5. **What happens if I change the email inside a token?**
   The signature no longer matches, so `jwtVerify` fails and the API returns 401. We test this.

6. **How do you stop duplicate joins?**
   With a unique compound index on `{ eventId, userId }` in `joinedEvents`. MongoDB rejects the second insert (error 11000) and we return 409. It even works when requests arrive at the same moment.

7. **How do you stop someone deleting another person's event?**
   The server compares the event's `creatorId` with the user id from the verified JWT. If they differ it returns 403. The creator id is never taken from the request body.

8. **How do you show only upcoming events?**
   The query filter is `eventDate >= now`, sorted with `sort({ eventDate: 1 })`. Past events are excluded on the server.

9. **How are past dates rejected?**
   In the form (zod, for instant feedback) **and** on the server: the zod schema refuses any date that is not in the future, with status 400.

10. **What happens if a logged-out user opens `/manage-events`?**
    `proxy.ts` sees no session cookie and redirects to `/login?redirect=/manage-events`. After logging in they come back. A fake or expired cookie is caught by the server check in `(private)/layout.tsx`.

11. **Why do private pages work after refresh?**
    Login is stored in an HTTP cookie, and the session is checked on the server for every request, not only in the browser's memory.

12. **What does `.limit(6)` do on the home page?**
    `GET /api/events/recent` returns only the next 6 upcoming events (`find(...).sort(...).limit(6)`).

13. **Why validate on both client and server?**
    Client validation gives fast feedback. Server validation is the real protection, because requests can be sent without using our website.

14. **What is CORS and how did you configure it?**
    A browser security rule that blocks websites from calling other domains unless allowed. Our API only allows the origin in `CLIENT_URL` (for example `http://localhost:3000`) and the `Authorization` and `Content-Type` headers.

15. **What does `npm run seed` do?**
    It adds 7 sample events (Mirpur, Mohammadpur, Sylhet, Chattogram, and others) to an empty database so the site isn't empty in a demo. It is safe to run twice.

16. **What is middleware?**
    A function that runs before the route handler. Examples: `requireAuth` (checks the JWT), `helmet` (security headers), `cors`, `express.json` (reads JSON bodies), our request logger, and the error handler.

17. **How does pagination work?**
    The client sends `page` and `limit`. The server uses `skip((page - 1) * limit).limit(limit)` and returns `total` and `totalPages`.

18. **How is search done safely?**
    User text is escaped with `escapeRegex()` before being used in a MongoDB `$regex` (case-insensitive), so special characters like `(.*` can't break the query.

19. **How does dark mode remember my choice?**
    `next-themes` saves the choice in `localStorage` (key `kindred-theme`) and adds the `dark` class to `<html>` before the page shows, so there is no flash.

20. **Why are all event times in Bangladesh time?**
    The server (Vercel) and the browser can be in different time zones, which would show different times. Kindred is a Bangladesh platform, so we always display and enter times in GMT+6 (`client/src/lib/format.ts`). That keeps them consistent everywhere.

21. **What happens if the database is down?**
    `/health` reports `"database":"disconnected"` (503). Pages show friendly error states with a "Try again" button instead of crashing.

22. **What happens if the API cannot reach Better Auth's JWKS?**
    It returns **503 AUTH_UNAVAILABLE** with a clear message instead of a misleading 401. We test this case.

---

## 16. Quick demo plan for the viva (5 minutes)

1. Show the home page: hero, live statistics, 6 upcoming events, light and dark toggle.
2. Register (show the password rules), then you are logged in.
3. Create an event, see the toast, and see it in Upcoming Events. Try a past date to show the error.
4. In a private window, open the event as a guest, click "Log in to join", register, and you return to the event. Join, then try again: it is blocked.
5. Show Joined Events, then Manage Events (edit and delete with confirmation), then Profile update.
6. Refresh a private page: you stay logged in.
7. Optional: in a terminal run `npm test` (56 passing) and show `http://localhost:5000/health`.
