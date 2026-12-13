# KILN

[![CI](https://github.com/Ars-programming/kiln-next/actions/workflows/ci.yml/badge.svg)](https://github.com/Ars-programming/kiln-next/actions/workflows/ci.yml)

Independent digital studio website. Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3.

**Live demo:** https://kiln-digital-studio.vercel.app (website on Vercel, API on Render, database on Neon;
the free API server sleeps when idle, so the first request can take about a minute).

The contact form sends inquiries to the KILN Rails API in `../kiln-backend`.

![KILN home page: "Digital design with intent."](docs/screenshots/hero.png)

| Contact form | Mobile |
| --- | --- |
| ![Contact form](docs/screenshots/contact-form.png) | <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="260"> |

| Admin overview | Admin inbox |
| --- | --- |
| ![Admin overview with inquiry statistics](docs/screenshots/admin-dashboard.png) | ![Admin inbox with search, status tabs and actions](docs/screenshots/admin-inbox.png) |

![Deleting an inquiry asks for confirmation first](docs/screenshots/admin-delete-confirmation.png)

All names and companies in the screenshots are fictional sample data (`bin/rails demo:seed`).

### At a glance

KILN is a full-stack portfolio project: the website of a fictional design studio plus the tools
the studio would use to handle new business.

- **Marketing site**: responsive, animated one-page site (hero, concept work, services, about,
  process, contact) with a branded 404 page. Works from phones to wide desktops.
- **Contact form**: browser and server validation, spam protection (honeypot, timing check,
  Cloudflare Turnstile), loading, success and error states, no double submissions.
- **Admin panel** (`/admin`): login, overview statistics, inbox with search, status tabs and
  pagination, read/unread (opening an inquiry marks it read), archive/restore, permanent
  delete with confirmation, reply by email.
- **Backend**: Rails 8 API + PostgreSQL with email notifications (see `../kiln-backend`).
- **Quality**: 40 frontend and 183 backend tests; type check, tests, production build and
  dependency audit run on every push (GitHub Actions).

```mermaid
flowchart LR
  visitor([Visitor]) --> site[Next.js website]
  admin([Studio admin]) --> panel[Admin pages and /api/admin route handlers]
  site -->|POST /api/v1/inquiries| api[Rails API]
  panel -->|Bearer token, server-side only| api
  api --> db[(PostgreSQL)]
  api -->|background job| mail[Email to the studio]
```

**Key decisions**

- **The admin token never reaches the browser.** Next.js route handlers keep it in an
  httpOnly, `SameSite=Strict` cookie and call Rails from the server.
- **Two CSRF layers** for admin changes: the strict cookie plus an `Origin` check that a forged
  `X-Forwarded-Host` cannot satisfy.
- **No secrets in the frontend.** Only public values (`NEXT_PUBLIC_API_URL`, the Turnstile
  site key) reach the bundle; builds fail with a clear message on a missing or invalid URL or key.
- **Accessible by default**: semantic landmarks, labelled form errors, visible focus, reduced
  motion respected, a confirmation step with focus on "Cancel" before anything is deleted.

---

## Contents

1. [Requirements](#requirements)
2. [Setup on Windows (Git Bash)](#setup-on-windows-git-bash)
3. [Environment variables](#environment-variables)
4. [Running the website with the backend](#running-the-website-with-the-backend)
5. [Scripts](#scripts)
6. [Project structure](#project-structure)
7. [How the contact form works](#how-the-contact-form-works)
8. [Admin area](#admin-area)
9. [Production build and deployment](#production-build-and-deployment)
10. [Troubleshooting](#troubleshooting)

---

## Requirements

- Node.js 24 and npm 12 (`node -v`, `npm -v`)
- Git for Windows (Git Bash)
- The backend in `../kiln-backend` running on http://localhost:3001 for the contact form
  to work (see its README). The rest of the site works without it.

---

## Setup on Windows (Git Bash)

```bash
cd ~/Desktop/AI_Web_Projects/Project_01/kiln-next
npm install
cp .env.example .env.local
```

---

## Environment variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Base URL of the KILN Rails API used by the browser (contact form). Built into the page. **Required for `npm run build`** (https only); in development an empty value means `http://localhost:3001`. |
| `SITE_URL` | `http://localhost:3000` | Public address of this website: canonical URL, Open Graph/Twitter images, `robots.txt`, `sitemap.xml`. **Required for `npm run build`** (https only); in development an empty value means `http://localhost:3000`. |
| `KILN_API_URL` | `http://localhost:3001` | **Server-only.** Base URL of the Rails API used by the Next.js server for the admin area. Never sent to the browser. **Required for `npm start`** (production); in development an empty value means `http://localhost:3001`. |
| `TURNSTILE_SITE_KEY` | (empty) | Public site key of the Cloudflare Turnstile widget, read at build time. **Required for `npm run build`**: the build fails if it is missing, malformed or one of Cloudflare's test keys. In `npm run dev` it may be empty (no security check; the backend must then have no `TURNSTILE_SECRET_KEY` either) or set explicitly to a Cloudflare test key such as `1x00000000000000000000AA`. Validated in `lib/turnstile-config.ts`, which feeds both the contact form and the CSP. |
| `KILN_TRUSTED_PROXY_HOPS` | `0` | **Server-only.** Number of trusted proxies in front of Next.js that append to `X-Forwarded-For` (see [Admin area](#admin-area)). `0` = ignore that header. |

Put it in `.env.local` (copy `.env.example`). `.env`, `.env.local` and other `.env.*`
files are ignored by Git; only `.env.example` is committed.

`NEXT_PUBLIC_*` values are built into the JavaScript that browsers download, so they are
**public**. Never put passwords, API keys or tokens in this project's environment files.
All secrets belong to the backend.

Next.js reads `.env.local` when the dev server starts and when you build, so restart
`npm run dev` (or rebuild) after changing it.

---

## Running the website with the backend

Use two Git Bash windows.

**Window 1: backend (http://localhost:3001)**

```bash
cd ~/Desktop/AI_Web_Projects/Project_01/kiln-backend
bin/rails server
```

**Window 2: website (http://localhost:3000)**

```bash
cd ~/Desktop/AI_Web_Projects/Project_01/kiln-next
npm run dev
```

Open http://localhost:3000. Stop a server with `Ctrl+C`.

The backend only accepts requests from the origins in its `CORS_ALLOWED_ORIGINS`
setting (default `http://localhost:3000`), so open the site at `localhost:3000`, not
`127.0.0.1:3000`.

---

## Scripts

```bash
npm run dev        # development server, http://localhost:3000
npm run build      # production build
npm start          # serve the production build (after npm run build)
npm run typecheck  # TypeScript check (tsc --noEmit)
npm test           # unit tests (Node's built-in test runner, tests/*.test.mjs)
```

GitHub Actions (`.github/workflows/ci.yml`) runs the type check, the tests, a production build
(with placeholder public values, no secrets) and `npm audit` on every push and pull request.

`npm run build` and `npm run dev` share the `.next` folder. Stop the dev server before
running a production build.

---

## Project structure

- Content: `lib/data.ts`. Sections: `components/`.
- API client: `lib/api.ts` (`submitInquiry`).
- Contact form: `components/Contact.tsx`.
- 404 page: `app/not-found.tsx`.
- Fonts (Bricolage Grotesque, Manrope) are bundled through `@fontsource-variable/*`, so no
  request to Google Fonts is made at build or run time.
- `overrides.next.postcss` in `package.json` keeps Next's nested PostCSS on a patched version.
- Replace the placeholder email in `lib/data.ts` before publishing.

---

## How the contact form works

1. The visitor fills in name, email, an optional company, a project type and a message.
   The form validates the input in the browser first.
2. `submitInquiry` in `lib/api.ts` sends `POST {NEXT_PUBLIC_API_URL}/api/v1/inquiries`
   with JSON. The project type is sent as `service`.
3. Spam protection: a hidden honeypot field (`website`) that people never see, and
   `started_at`, the time the form was shown. The backend silently drops honeypot hits
   and submissions sent within 3 seconds.
   When `TURNSTILE_SITE_KEY` is set, a Cloudflare Turnstile "Security check" is shown above
   the button. The form is not sent until the check gives a token; the token is sent as
   `turnstile_token` and the Rails API verifies it with Cloudflare (single use, hostname and
   action `contact` checked). If verification fails, the widget resets and the visitor sees
   a short message; the filled-in fields are kept.
4. Results:
   - `201`: the "Message sent" panel is shown.
   - `422`: the server's messages appear under the matching fields.
   - `429`: "You have sent several messages in a short time…" (rate limit).
   - Network failure or no answer within 15 seconds: a "couldn't reach the server" or
     "took too long" message. What the visitor typed is kept.
5. The submit button is disabled while sending ("Sending…"), and a second click is ignored,
   so a message can't be sent twice by accident.

The backend stores the inquiry in PostgreSQL and emails the studio. See
`../kiln-backend/README.md` for the API reference.

---

## Admin area

The studio admin lives at http://localhost:3000/admin (both servers must be running).
There is no sign-up page: admins are created on the backend with `bin/rails admin:create`
(see `../kiln-backend/README.md`).

- **Pages:** `/admin/login`, `/admin` (overview with counts and the 5 latest inquiries),
  `/admin/inquiries` (search, status tabs, pagination, mark read/unread, archive/restore)
  and `/admin/inquiries/:id` (full message, contact details, reply by email, permanent delete
  after a confirmation step). Opening an unread inquiry marks it read; "Mark unread" undoes it.
  For a demo with realistic content, run `bin/rails demo:seed` in the backend (fictional data).
- **How the session is kept:** the browser never sees the API token. `POST /api/admin/login`
  (a Next.js route handler) sends the credentials to Rails from the server and stores the
  returned token in the httpOnly, `SameSite=Strict` cookie `kiln_admin_session` (`Secure` in
  production). Every admin page and `/api/admin/*` handler forwards it to Rails as a bearer
  token using `KILN_API_URL`. Logging out revokes the token in Rails and clears the cookie.
- **Protection:** `middleware.ts` sends visitors without a session cookie to the login page
  and adds `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`,
  `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` and `X-Content-Type-Options: nosniff`
  to every `/admin` and `/api/admin` response. The panel layout asks Rails to confirm the
  session on every request; if Rails rejects it you are sent to `/admin/login?expired=1`.
  `POST`/`PATCH` requests from another origin are refused with `403`: the `Origin` header
  must equal `SITE_URL`'s origin or match the request's `Host`. `X-Forwarded-Host` is only
  considered when `KILN_TRUSTED_PROXY_HOPS` is above `0` (`lib/admin/origin.ts`).
- **Visitor IP and login rate limits:** the login handler passes the visitor's IP to Rails
  only as written by your own proxy: with `KILN_TRUSTED_PROXY_HOPS=N` it takes the N-th
  entry from the right of `X-Forwarded-For`. Entries further left can be forged by the
  visitor and are never used. Leave it at `0` when nothing sits in front of Next.js
  (local development); set it to `1` behind a single load balancer or reverse proxy that
  appends the client address. Rails also locks an account for 15 minutes after 10 failed
  logins, whatever the IP.
- **Code:** pages in `app/admin/`, route handlers in `app/api/admin/`, components in
  `components/admin/`, helpers in `lib/admin/` (`server.ts` is used only on the server).

## Production build and deployment

```bash
npm run build
npm start          # or deploy to any Next.js host
```

URLs are validated in `lib/url-config.ts`. A production build or start never falls back to
`localhost`: it stops with an error that names the missing or invalid variable (the value
itself is never printed). Values must be plain `https://` URLs without credentials, query
string or `#fragment`; plain `http://` is accepted only for an explicit loopback address
(`localhost`, `127.0.0.1`, `[::1]`), for testing a production build locally.

On your hosting provider:

0. Set `SITE_URL` to the website's public address **before** building. No real domain has
   been chosen yet: once one is bought, set it here, rebuild, and check
   `/robots.txt`, `/sitemap.xml` and the social preview (`/opengraph-image`).
1. Set `NEXT_PUBLIC_API_URL` to the public HTTPS address of the backend
   (e.g. `https://api.your-website.example`) **before** building, because the value is
   built into the bundle.
2. On the backend, add the website's exact origin (e.g. `https://your-website.example`)
   to `CORS_ALLOWED_ORIGINS`.
3. Set `KILN_API_URL` (server-only) to the address at which the Next.js server reaches the
   backend; it is read at run time. Serve the site over HTTPS so the admin cookie is sent
   with the `Secure` flag.
4. Replace the placeholder email in `lib/data.ts`.
5. Turnstile: set `TURNSTILE_SITE_KEY` (the widget's public site key) **before** building,
   because the home page is prerendered at build time; the Content-Security-Policy then also
   allows `https://challenges.cloudflare.com`. `npm run build` stops with a clear
   `TURNSTILE_SITE_KEY ...` error if the key is missing, malformed or a Cloudflare test key.
   Set the matching secret key as `TURNSTILE_SECRET_KEY` on the backend only. Rebuild after
   changing the site key. (`KILN_TURNSTILE_SITE_KEY` is set internally by `next.config.ts`;
   do not set it yourself.)

---

## Troubleshooting

**"We couldn't reach the server"**
The backend isn't running, or `NEXT_PUBLIC_API_URL` is wrong. Check
http://localhost:3001/up (it should be green), then restart `npm run dev`.

**CORS error in the browser console**
In development the backend accepts the website from any local port
(`http://localhost:<port>`, `http://127.0.0.1:<port>`). In production only the origins in
the backend's `CORS_ALLOWED_ORIGINS` are allowed: add the site's exact `https://` origin and
restart it. Browsers report a CORS refusal like a network failure, so the form shows
"We couldn't reach the server"; in development the browser console also logs a hint.

**"You have sent several messages in a short time"**
The backend allows 5 inquiries per 10 minutes per IP. Wait, or restart the backend in
development to reset its counters.

**Changes to `.env.local` have no effect**
Restart `npm run dev`. For production, rebuild with `npm run build`.

**`npm run build` breaks a running dev server**
They share `.next`. Stop `npm run dev` first, build, then start it again.

**The admin area keeps sending me to the login page**
The backend is not running, `KILN_API_URL` is wrong, or your session expired (log in again).
Admin sessions last as long as `ADMIN_SESSION_TTL_HOURS` on the backend.

**Port 3000 already in use**
Another dev server is running. Stop it with `Ctrl+C`, or run `npm run dev -- -p 3002`
(a development backend accepts any local port; no CORS change is needed).
