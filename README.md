# TestAPI Admin (IronNet Client)

Administration panel for the TestAPI IronNet Web API: React, TypeScript, Redux Toolkit
(RTK Query) and gold-ui-kit. Every controller of the API has its screen; all 75 routes are used.

## Start

```bash
npm install
npm run dev          # http://localhost:5173
```

`.env` holds the API's address (`VITE_API_URL`, e.g. `http://localhost:5080`, the API's
launchSettings port). The browser always calls `/api/...` on its own origin: Vite forwards it to
`VITE_API_URL` in development and Nginx in production, so the API needs no CORS setup.

## Layout

| Folder | |
|---|---|
| `src/api/types.ts` | Request / response types of the API (camelCase JSON, numeric enums) |
| `src/api/endpoints/*` | RTK Query endpoints, one file per area (auth, users, access, metadata, system) |
| `src/api/baseQuery.ts` | Bearer token, Accept-Language, refresh-token rotation on 401 |
| `src/auth` | Tokens (localStorage) and the roles / permissions from the access token |
| `src/app/nav.ts` | Menu: each page with the role / permission its API route needs |
| `src/pages` | Screens; `src/components` shared table, form and modal |
| `src/components/shell` | The frame: floating menu rail, light header, top menu, command palette, customizer |
| `src/app/uiSlice.ts` | Layout preferences (kept in localStorage) |
| `src/i18n` | Turkish and English texts (the API answers in the same language) |

The menu and the buttons follow the signed-in user's roles and permissions (the same rules as the
API's `RequireRole` / `RequirePermission`), so nobody sees screens that would only answer 403.

## Appearance

- A dark bar across the top (brand, search, user) and the page as a light grey sheet of white cards beside the menu.
- Each user picks the frame in **Customize appearance** (header button or user menu): full sidebar (the default),
  compact icon rail or top menu; dark or light grey menu; full-width or centered content; light or dark.
- **Ctrl/⌘ K** opens the command palette: jump to any page, switch layout or theme, sign out.
- Lists run from one edge of the page to the other; a click on a row opens every field of the record under it
  (labels from `fields.*` in the language files, dates in the user's locale).
- The trail above each title (Home › menu group › page) opens the home page or another page of the group.
- The header's full-screen button fills the screen with the panel (Esc leaves).
- It is a PWA: Chrome and Edge offer **Install app** in the header (and in the address bar), the installed panel opens
  in its own window and its shell loads offline (`public/manifest.json`, `public/sw.js`; the API is never cached).
  The service worker only runs in production builds and over HTTPS (or on localhost). After changing `public/sw.js`,
  raise `CACHE` in it so installed copies drop the old files.
- Below 1024 px the menu becomes a drawer and wide tables scroll sideways.
- Brand colours live in `tailwind.config.js` (`ink` for the frame and text, `mint` for the accent) and `src/main.tsx` (gold-ui-kit `primary`).

## Publish on a VPS (Nginx, same domain as the API)

1. On the server: Nginx (`sudo apt install nginx`) and, for HTTPS, certbot
   (`sudo apt install certbot python3-certbot-nginx`); the API running there (e.g. port 8080).
2. Point the domain's DNS A record at the server.
3. `cp deploy/deploy.env.example deploy/deploy.env` and fill it in (host, domain, folder, API port).
4. `npm run deploy` — builds, uploads `dist/` over SSH, installs the Nginx site
   (`deploy/nginx.conf`: static files + `/api` → the API) and, with `DEPLOY_HTTPS=yes`, gets a
   Let's Encrypt certificate.

Run it again to publish a new version.
