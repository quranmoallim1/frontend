# Noor-E-Quran — static frontend (Cloudflare Worker)

The public website: Home, Register, Live Classroom, Parent/Student/Teacher/
Admin portals. Plain HTML + JS, **no build step, no Perchance engine**.
It talks to the Django backend (`noorquran-django-backend/`) for everything.

## Files

- `index.html` — whole site (same markup as the original generator page)
- `src/app.js` — all UI logic (unchanged from the original, except it now
  talks to `src/config.js` instead of the built-in server)
- `src/config.js` — **the only file you may need to touch**: backend
  address + the `rpc(name, {...})` → Django translator + classroom socket
- `src/styles.css` — theme

## Deploy (GitHub → Cloudflare Workers)

GitHub repository: <https://github.com/quranmoallim1/frontend>

This Worker is configured in `wrangler.jsonc`:

- `worker.js` is the Worker script; it serves the static site through the
  `ASSETS` binding
- no build step and no framework
- `assets.directory` is the repository root
- browser navigations run through `worker.js` before the SPA fallback so
  server-rendered course and landing-page URLs stay on their requested paths;
  app routes are passed to the SPA, while unknown extensionless paths return
  a 404 instead of silently displaying the home view
- `/assets/*`, `/src/*`, and `/index.html` are served directly without a Worker
  invocation
- `/classroom` is the canonical classroom URL; the Worker also recognizes
  `/liveclass/<role>` as a compatibility route
- a Cron Trigger runs the backend lesson lifecycle every minute

The course CTA uses `/register?course=<slug>` so the selected course is carried
into registration without a hash-based URL.

### Automatic deploys with Workers Builds

In the Cloudflare dashboard go to **Workers & Pages → Create → Workers →
Connect to Git**, select `quranmoallim1/frontend`, and use:

| Setting | Value |
|---------|-------|
| Build command | *(leave empty)* |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

Every push to `main` then publishes the site. The public URL is
`https://quranmoallim-frontend.<your-workers-subdomain>.workers.dev`.

### Manual deploy

```bash
npx wrangler login

# Tell the Worker where the backend lives (edit wrangler.jsonc `vars`
# or use the dashboard Environment Variables):
#   BACKEND_CRON_URL=https://<backend-host>/api/cron/lesson-lifecycle/

# Store the same secret that is set on the Vercel backend:
npx wrangler secret put CRON_SECRET

npx wrangler deploy
```

### Lesson lifecycle scheduler

The backend closes/opens classes from `/api/cron/lesson-lifecycle/`. Vercel
Hobby does not allow a per-minute cron, so this Worker's Cron Trigger calls that
endpoint every minute instead (`triggers.crons` in `wrangler.jsonc`).

Set both values before deploying:

| Name | Type | Value |
|------|------|-------|
| `BACKEND_CRON_URL` | Variable | `https://<backend-host>/api/cron/lesson-lifecycle/` |
| `CRON_SECRET` | Secret | the same random value as the Vercel `CRON_SECRET` |

If either value is missing, the scheduled run logs a warning and does nothing.
The site still advances lesson state opportunistically whenever lessons are
listed or a classroom is joined.

The backend allows `https://*.workers.dev` and `https://*.pages.dev` origins.

## Point it at your backend

The current defaults point at the existing Vercel backend:

```text
Backend:  https://backend-design-point2.vercel.app
Frontend: https://noorquran-frontend.safdar-isl08.workers.dev
```

If you create a new Vercel project, change **only** `DEFAULT_API_BASE` and
`DEFAULT_WS_BASE` near the top of `src/config.js`. That file publishes the
resolved values as `window.NQ_API_BASE` / `window.NQ_WS_BASE`, so the startup
wizard and dashboard guide follow automatically. Do not add `/api/` to the
base URL — the adapter appends `/api/...` and `/ws/...` itself.

On the backend, set `FRONTEND_ORIGIN` to the new Worker origin (for example
`https://quranmoallim-frontend.YOUR-SUBDOMAIN.workers.dev`). The classroom
socket sends the login token as a WebSocket subprotocol, so opening a class
requires a real login that belongs to that lesson.

Teacher signup is now an application: no login is created until an admin
approves it and sets a temporary password. Admissions and student progress
require login; a WhatsApp number alone cannot look them up.

Public trial requests are lead forms. Before approving one into a live class,
the admin must create or match the student's admission and enter its Student ID.
The admin form can reuse an existing parent login or create a parent/student login
with a temporary password; the lesson is linked to that account so the family can
actually join. Share any new temporary password privately. Signed-in families
should use Availability to request or change their classes.

Use HTTPS/WSS in production, otherwise browsers block camera/mic in the
classroom. Editing `index.html` or `src/config.js` on GitHub will redeploy
the Cloudflare site automatically.

### Classroom video reliability (STUN/TURN)

The browser uses Google's public STUN server by default. Some school, office,
mobile and carrier networks block direct peer-to-peer media; for those users,
configure a TURN service with short-lived credentials. Define
`window.NQ_ICE_SERVERS` in a script before `src/app.js` loads, for example:

```js
window.NQ_ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  {
    urls: "turn:YOUR_TURN_HOST:3478",
    username: "SHORT_LIVED_USERNAME",
    credential: "SHORT_LIVED_CREDENTIAL"
  }
];
```

Do not commit permanent TURN credentials to this public repository. Issue
time-limited credentials from your TURN provider/server.

## Local test (optional, needs Python only for serving files)

```bash
cd noorquran-static-frontend
python -m http.server 8080
# open http://127.0.0.1:8080 — with NQ_API_BASE pointing at your Django runserver
```

Without a backend the site still opens (seed courses/teachers/reviews,
offline Quran reader) but logins and saving do not work.

Worker routing tests run with Node.js 22:

```bash
node --test .github/tests/worker-routing.test.mjs
```

## Notes

- HTTPS is required for camera/mic (Cloudflare gives it free).
- The Quran text reader loads full surahs from api.alquran.cloud when
  online; 7 short surahs + Ayatul Kursi work offline.
- Password resets email a one-time code via the backend's Brevo free-tier API
  (sender address must be verified in Brevo; see the backend README).
- Invoices are paid manually: parents request cash payment, staff confirms
  receipt from the Fees & Dues panel. No gateway is involved.
