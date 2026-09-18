# Hostinger deployment

This app is a **Node.js** Next.js server (UI + API + SQLite). It is **not** a static PHP site.

## What Hostinger can and cannot run

| Product | Can run this app? | Notes |
| --- | --- | --- |
| Shared Web Hosting (hPanel, PHP/MySQL only) | No | No long-running Node process, no Next.js API routes, no SQLite file you control as a Node app. |
| Node.js hosting / Cloud with Node | Yes, if it allows a persistent Node process | Use `npm run build` then `npm start`. SSE/WebSockets are often blocked; this app uses **HTTP polling (2s)**. |
| VPS (KVM / VPS) | Yes (recommended) | Full control. Install Node 20+, run `next start`, keep `data/safeplace.db` on persistent disk. |

## Recommended: Hostinger VPS

1. Install Node.js 20+.
2. Clone the project and copy `.env.example` to `.env.local` (or export env vars).
3. Set `AUTH_SECRET` to a long random value. Never commit it.
4. `npm ci && npm run build && npm start`
5. Put Nginx/Caddy in front with HTTPS (Let’s Encrypt).
6. Point the ESP32 `API_BASE` to `https://your-domain`.
7. Back up `data/safeplace.db`.

The build uses `output: 'standalone'`. You can copy `.next/standalone` plus `.next/static` and `public` onto the VPS.

## Shared hosting fallback (not implemented)

If you must stay on PHP shared hosting, you would need a separate PHP/MySQL API and a static frontend export. That is a different architecture and loses Next.js API routes. Prefer upgrading to VPS.

## Environment

- `AUTH_SECRET` — required, min 16 chars, used to sign session cookies.
- `DATABASE_PATH` — SQLite file path (default `./data/safeplace.db`).
