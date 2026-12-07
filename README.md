# KILN

Independent digital studio website. Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3.

The contact form sends inquiries to the KILN Rails API in `../kiln-backend`.

---

## Contents

1. [Requirements](#requirements)
2. [Setup on Windows (Git Bash)](#setup-on-windows-git-bash)
3. [Environment variables](#environment-variables)
4. [Running the website with the backend](#running-the-website-with-the-backend)
5. [Scripts](#scripts)
6. [Project structure](#project-structure)
7. [How the contact form works](#how-the-contact-form-works)
8. [Production build and deployment](#production-build-and-deployment)
9. [Troubleshooting](#troubleshooting)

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
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Base URL of the KILN Rails API. Defaults to `http://localhost:3001` if unset. |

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
```

`npm run build` and `npm run dev` share the `.next` folder. Stop the dev server before
running a production build.

---

## Project structure

- Content: `lib/data.ts`. Sections: `components/`.
- API client: `lib/api.ts` (`submitInquiry`).
- Contact form: `components/Contact.tsx`.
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

## Production build and deployment

```bash
npm run build
npm start          # or deploy to any Next.js host
```

On your hosting provider:

1. Set `NEXT_PUBLIC_API_URL` to the public HTTPS address of the backend
   (e.g. `https://api.your-website.example`) **before** building, because the value is
   built into the bundle.
2. On the backend, add the website's exact origin (e.g. `https://your-website.example`)
   to `CORS_ALLOWED_ORIGINS`.
3. Replace the placeholder email in `lib/data.ts`.

---

## Troubleshooting

**"We couldn't reach the server"**
The backend isn't running, or `NEXT_PUBLIC_API_URL` is wrong. Check
http://localhost:3001/up (it should be green), then restart `npm run dev`.

**CORS error in the browser console**
Open the site at exactly `http://localhost:3000` (that's the origin the backend allows by
default), or add your origin to the backend's `CORS_ALLOWED_ORIGINS` and restart it.

**"You have sent several messages in a short time"**
The backend allows 5 inquiries per 10 minutes per IP. Wait, or restart the backend in
development to reset its counters.

**Changes to `.env.local` have no effect**
Restart `npm run dev`. For production, rebuild with `npm run build`.

**`npm run build` breaks a running dev server**
They share `.next`. Stop `npm run dev` first, build, then start it again.

**Port 3000 already in use**
Another dev server is running. Stop it with `Ctrl+C`, or run `npm run dev -- -p 3002`
(then add `http://localhost:3002` to the backend's `CORS_ALLOWED_ORIGINS`).
