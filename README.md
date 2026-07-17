# Hotel QR Ordering System

Luxury hotel/restaurant table ordering via per-table QR codes. Scanning a table's QR code opens a cinematic 3D landing experience, then a glassmorphism menu, cart and live order tracking — backed by a real-time admin/kitchen dashboard.

## Stack

- **server/** — Node.js, Express, MongoDB/Mongoose, Socket.IO, JWT auth, Multer (+ optional Cloudinary), `qrcode`
- **client/** — customer-facing app: React (Vite), Tailwind CSS, React Three Fiber/drei, Framer Motion, GSAP, React Router, Axios, socket.io-client
- **admin/** — admin & kitchen dashboard: React (Vite), Tailwind CSS, Recharts, Framer Motion, React Router, Axios, socket.io-client

## Project layout

```
hotel-qr-code/
  server/   REST API + Socket.IO (port 5000)
  client/   customer app (port 5173) — /table/:tableNumber
  admin/    admin dashboard (port 5174)
  CONTRACT.md   the API/data/socket contract all three apps implement
```

See `CONTRACT.md` for the full API reference, data models, and Socket.IO events.

## Prerequisites

- Node.js >= 18
- A running MongoDB instance (local `mongod`, Docker, or Atlas)

## Setup

```bash
# 1. install everything (root uses npm workspaces)
npm install

# 2. configure environment
cp server/.env.example server/.env     # edit MONGO_URI / JWT_SECRET / etc.
cp client/.env.example client/.env
cp admin/.env.example admin/.env

# 3. seed the database (creates a default admin, tables with real QR codes,
#    categories, menu items, sliders, offers, and settings)
npm run seed

# 4. run everything at once
npm run dev
```

This starts:
- API on http://localhost:5000
- Customer app on http://localhost:5173
- Admin dashboard on http://localhost:5174

Or run each independently: `npm run dev:server`, `npm run dev:client`, `npm run dev:admin`.

### Default seeded admin login

```
email:    admin@hotel.com
password: Admin@123
```

### Trying it out

1. Open the admin dashboard, log in, go to **Tables** and note the seeded table numbers (or add one).
2. Visit `http://localhost:5173/` — it prompts for a table number (there's no real QR scanner in dev) and sends you to `/table/:tableNumber`, which is what scanning that table's QR code opens directly.
3. Place an order from the customer app; watch it land instantly on the admin **Orders** page and the **Kitchen** board via Socket.IO, and advance its status — the customer's order-status page updates live.

## Troubleshooting

- **Windows: `Cannot find native binding` / `Cannot find module '@rolldown/binding-win32-x64-msvc'` when running `npm run dev` or `npm run build` in `client/` or `admin/`.** This is an [upstream npm bug](https://github.com/npm/cli/issues/4828) with optional platform-specific dependencies (Vite 8's Rolldown bundler ships a native binding per OS/arch) not resolving correctly when `package-lock.json` was generated on a different platform. Fix with either:
  ```bash
  npm install -D @rolldown/binding-win32-x64-msvc   # quick fix, inside client/ or admin/
  ```
  or, for a clean slate:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

## Production builds

```bash
npm run build          # builds client + admin
npm run build:client
npm run build:admin
```

The server runs directly with `npm start -w server` (or `npm run dev -w server` for hot reload via nodemon).

## Notes

- Image uploads (categories, menu items, sliders, offers) fall back to local disk storage under `server/uploads/` (served at `/uploads`) when `CLOUDINARY_*` env vars are not set — set them to switch to Cloudinary transparently.
- Table QR codes are generated server-side (`qrcode` npm package) as base64 PNG data URLs encoding `${CLIENT_URL}/table/:tableNumber`, so they work as soon as a table is created — no separate asset pipeline needed. The admin Tables page can print or download each one as a PNG.
