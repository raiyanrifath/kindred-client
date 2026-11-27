# Kindred

**Small Acts. Stronger Communities.**

Kindred is a community-driven social development platform where people discover, organize and join local volunteering and social-service events: winter clothes distribution in Mirpur, blanket drives in Mohammadpur, riverside cleanups and blood donation camps in Sylhet, tree plantation in Dhaka, food distribution in Chattogram, and more.

This repository is the **frontend** (Next.js). It also runs **Better Auth**, which handles accounts, sessions, GitHub login and the JWTs used to call the [Kindred Server](../kindred-server) (Express API).

- **Live site:** _not deployed yet. Add your Vercel URL here after deployment (see [Deployment](#deployment-vercel))._
- **Backend repository:** `kindred-server`

## Features

- **Discover upcoming events:** search by keyword and filter by category and location, with only future events shown, sorted by date and paginated. Filters live in the URL, so results can be shared.
- **Secure accounts:** email/password registration (name, email, photo URL, password with uppercase, lowercase and 6+ characters) and GitHub login with Better Auth. Sessions stay valid across refreshes.
- **Create events:** title, description, category, thumbnail URL (with suggested photos and a live preview), location and a future date and time in Bangladesh time.
- **Event details and joining:** public details page with organizer and participant count. Logged-in users join in one click, duplicate joins are blocked, and guests are sent to login and then back to the event.
- **Manage your events:** a dashboard of only your own events with an edit dialog and a delete confirmation. Ownership is enforced by the API (403 for anyone else).
- **Joined events:** every event you signed up for, ordered by date and split into upcoming and completed.
- **Profile:** activity numbers, plus updating your name and profile picture.
- **Polished experience:** responsive layouts for mobile, tablet and desktop, light, dark and system themes that remember your choice, loading skeletons, empty and error states, toast notifications, and no browser `alert()` pop-ups.
- **Live home page:** a hero section, real statistics from MongoDB, the next six upcoming events, How Kindred Works, features, a photo gallery and a newsletter section.

## Technologies

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling / UI | Tailwind CSS 4, shadcn/ui (Radix), Lucide React icons, `next-themes`, Sonner toasts |
| Authentication | Better Auth (email/password, GitHub OAuth, **JWT plugin**), `@better-auth/mongo-adapter` |
| Database | MongoDB Atlas (shared with the Express API) |
| Validation | zod (the same rules are checked again on the server) |
| Hosting | Vercel |

## How the pieces talk to each other

```
Browser
  │  pages, forms                                  ┌──────────────────────────┐
  ├──────────────▶ Next.js (this repo) ───────────▶│ MongoDB: user, session,  │
  │                 /api/auth/*  (Better Auth)      │ account, verification,   │
  │                 /api/auth/token  -> JWT         │ jwks                     │
  │                 /api/auth/jwks   -> public keys └──────────────────────────┘
  │
  │  fetch + Authorization: Bearer <JWT>            ┌──────────────────────────┐
  └──────────────▶ Express API (kindred-server) ──▶│ MongoDB: events,         │
                    verifies JWT with jose + JWKS   │ joinedEvents             │
                                                    └──────────────────────────┘
```

* The **session cookie** only proves who you are to this Next.js app.
* To call the Express API, the browser asks Better Auth for a short-lived **JWT** (`authClient.token()`) and sends it in the `Authorization: Bearer` header (`src/lib/api.ts`).
* Private pages are protected twice. `src/proxy.ts` redirects visitors with no session cookie, and `src/app/(private)/layout.tsx` validates the session on the server, which also catches expired or forged cookies.

## Project structure

```
src/
  app/
    page.tsx                 Home (live stats + next 6 events)
    upcoming-events/         Search, filters, pagination
    events/[id]/             Public event details + join panel
    login/, register/        Authentication pages
    (private)/               Requires login: create-event, manage-events, joined-events, profile
    api/auth/[...all]/       Better Auth route handler
  components/                UI: layout, home sections, events, auth, profile, shadcn/ui
  hooks/use-api-query.ts     Small data-fetching hook (loading / error / success)
  lib/
    auth.ts                  Better Auth server config (MongoDB, GitHub, JWT plugin)
    auth-client.ts           Better Auth browser client (+ jwtClient)
    api.ts                   Typed API client, JWT caching, Bearer header
    server-api.ts            Server-side fetches for public pages
    validation.ts            zod schemas and password rules
    server-env.ts            Validates server environment variables at startup
  proxy.ts                   Redirects guests away from private pages
```

## Installation

Requirements: Node.js 20.9 or newer, a MongoDB Atlas database, and the Kindred Server running.

```powershell
cd kindred-client
npm install
```

## Environment configuration

1. Copy the example file (PowerShell, inside `kindred-client`):

   ```powershell
   Copy-Item ".env.example" ".env"
   ```

2. Open `.env` and replace every example value:

| Variable | Example | Meaning |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | 32+ random characters | Signs sessions. Generate your own; never share it |
| `BETTER_AUTH_URL` | `http://localhost:3000` | Address of this website (your Vercel URL in production). **The same value in the server `.env`** |
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority` | Your MongoDB Atlas connection string. **The same as the server** |
| `MONGODB_DB_NAME` | `kindred` | Database name. **The same as the server** |
| `GITHUB_CLIENT_ID` | `Ov23li...` | From your GitHub OAuth App (optional) |
| `GITHUB_CLIENT_SECRET` | `0123...` | From your GitHub OAuth App (optional) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Address of the Express API (your Render URL in production) |

Generate a secret in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

GitHub OAuth App settings for local development:

* Homepage URL: `http://localhost:3000`
* Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

If the GitHub values are left empty, email/password login still works and the GitHub button is shown as disabled.

The full beginner walkthrough, from installing Node.js to creating the database, is in [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md) and [`docs/KINDRED_COMPLETE_SETUP_GUIDE.pdf`](docs/KINDRED_COMPLETE_SETUP_GUIDE.pdf). A plain-English explanation of the implementation is in [`docs/VIVA_PREPARATION.md`](docs/VIVA_PREPARATION.md).

## Running locally

Start the **server first** (in its own terminal), then the client:

```powershell
# terminal 1
cd kindred-server
npm run dev

# terminal 2
cd kindred-client
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run the TypeScript check |

## Deployment (Vercel)

1. Push this folder to its own GitHub repository and import it in Vercel (framework: Next.js; no special settings).
2. Add all environment variables from the table above. Use your Vercel address for `BETTER_AUTH_URL` and your Render address for `NEXT_PUBLIC_API_URL`.
3. In your GitHub OAuth App, add the production callback `https://YOUR-SITE.vercel.app/api/auth/callback/github` (or create a second OAuth App for production).
4. On Render, set `CLIENT_URL` and `BETTER_AUTH_URL` to the same Vercel address.
5. In MongoDB Atlas > Network Access, allow `0.0.0.0/0` so Vercel and Render can connect.

## Credits

Photos by Unsplash contributors, used under the [Unsplash License](https://unsplash.com/license).
