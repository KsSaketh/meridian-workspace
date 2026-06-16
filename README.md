# Meridian Labs Workspace

The single place teams plan, build, and ship — docs, live reliability dashboards, and
project rooms behind one secure sign-in.

## Structure

- `index.html` — marketing landing page
- `login.html` — workspace sign-in
- `dashboard.html` — authenticated dashboards (renders the Q2 Reliability Review)
- `styles.css` / `app.js` — shared front-end
- `functions/api/login.js` — session issuance (Cloudflare Pages Function)
- `functions/api/dashboard.js` — authenticated dashboard data (Cloudflare Pages Function)

## Deploy

Connect this repo to a Cloudflare Pages project. Functions under `functions/` are
served at `/api/*` on the same origin. No build step required.

© 2026 Meridian Labs, Inc.
