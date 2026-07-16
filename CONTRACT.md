# Hotel QR Ordering System — Build Contract

This is the shared contract all three sub-projects (`server/`, `client/`, `admin/`) must follow so they integrate without changes. Read this file fully before writing any code.

## Monorepo layout

```
hotel-qr-code/
  server/   # Node/Express/MongoDB API + Socket.IO
  client/   # Customer-facing app (Vite React) — QR landing, 3D, menu, cart, order tracking
  admin/    # Admin/kitchen dashboard (Vite React)
```

Each is an independent npm package with its own `package.json`, runnable standalone via `npm run dev` inside its folder. Root-level workspace wiring is handled separately — do not create a root package.json.

## Ports & env vars

- server: `PORT=5000`, all routes mounted under `/api`
- client dev server: `5173`
- admin dev server: `5174`

server `.env` (document in `server/.env.example`):
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hotel-qr-code
JWT_SECRET=changeme_super_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```
If Cloudinary vars are empty, uploads must fall back to local disk storage under `server/uploads/` served statically at `/uploads`. Never throw if Cloudinary is unconfigured.

client `.env.example`:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

admin `.env.example`:
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Placeholder images: use `https://picsum.photos/seed/<slug>/600/400` (deterministic, always resolves) for any seed/demo image, never a made-up CDN URL.

## Data models (Mongoose, in `server/src/models/`)

- **User**: `{ name, email (unique), password (hashed, select:false), role: enum['admin','kitchen','staff'] default 'admin', createdAt }`
- **Table**: `{ tableNumber: Number unique, capacity: Number default 2, qrCodeDataUrl: String (base64 PNG data URL), status: enum['available','occupied'] default 'available', createdAt }`
- **Category**: `{ name, slug (unique, auto from name), image, order: Number default 0, isActive: Boolean default true }`
- **MenuItem**: `{ name, description, price: Number, image, category: ObjectId ref Category, rating: Number default 4.5, isAvailable: Boolean default true, isVeg: Boolean default false, createdAt }`
- **Order**: `{ tableNumber: Number, items: [{ menuItem: ObjectId ref MenuItem, name, price, quantity, notes }], totalAmount: Number, status: enum['pending','accepted','preparing','ready','delivered','cancelled'] default 'pending', createdAt, updatedAt }`
- **Offer**: `{ title, description, image, discountPercent: Number, isActive: Boolean default true, expiresAt: Date }`
- **Slider**: `{ image, title, subtitle, order: Number default 0, isActive: Boolean default true }`
- **Settings** (singleton, one document): `{ restaurantName, logoUrl, address, phone, primaryColor default '#D4AF37', taxPercent default 0, currency default 'USD' }`

## REST API (all responses `{ success: boolean, data, message? }`, errors `{ success: false, message }` with proper HTTP status)

Auth — `/api/auth`:
- `POST /login` `{email,password}` -> `{token, user}`
- `GET /me` (protected) -> current user
- `POST /register` (protected, admin only) -> create staff/kitchen/admin user

Tables — `/api/tables`:
- `GET /` (public)
- `GET /number/:tableNumber` (public) — validates table exists, used by landing page
- `POST /` (protected, admin) `{tableNumber, capacity}` — auto-generates QR encoding `${CLIENT_URL}/table/:tableNumber` via `qrcode` npm package, stores as data URL
- `PUT /:id` (protected, admin)
- `DELETE /:id` (protected, admin)
- `GET /:id/qrcode` (protected, admin) — regenerate & return data URL

Categories — `/api/categories`: `GET /` (public), `POST /` `PUT /:id` `DELETE /:id` (protected, admin, multipart `image` field via multer)

Menu — `/api/menu`: `GET /?category=slug` (public), `GET /:id` (public), `POST /` `PUT /:id` `DELETE /:id` (protected, admin, multipart)

Orders — `/api/orders`:
- `POST /` (public) `{tableNumber, items:[{menuItem,quantity,notes}], notes}` -> creates order, computes totalAmount server-side from live MenuItem prices, emits socket events
- `GET /` (protected, admin/kitchen) `?status=`
- `GET /table/:tableNumber/active` (public) — latest non-delivered/cancelled order for that table, for live tracking
- `GET /:id` (public) — single order by id
- `PATCH /:id/status` (protected, admin/kitchen) `{status}` -> emits socket events
- `DELETE /:id` (protected, admin)

Dashboard — `/api/dashboard` (protected, admin):
- `GET /summary` -> `{totalOrders, revenue, activeTables, ordersToday, revenueToday, popularItems:[{name,count}]}`
- `GET /analytics` -> `{last7Days:[{date,orders,revenue}], statusBreakdown:[{status,count}]}`

Offers — `/api/offers`: full CRUD, `GET /` public, others protected admin
Sliders — `/api/sliders`: full CRUD, `GET /` public, others protected admin
Settings — `/api/settings`: `GET /` public, `PUT /` protected admin

Upload — `POST /api/upload` (protected, admin, multipart field `image`) -> `{url}`. Used generically when a raw upload URL is needed outside a CRUD form.

## Socket.IO contract

Server initializes Socket.IO on the same HTTP server, CORS allowing `CLIENT_URL` and `ADMIN_URL`.

Client -> Server events:
- `join-table` `{ tableNumber }` — customer app joins room `table-<n>`
- `join-admin` — admin/kitchen app joins room `admin`

Server -> Client events:
- `order:new` (to room `admin`) — payload: full order object — new order placed
- `order:status` (to room `admin` and room `table-<tableNumber>`) — payload `{ orderId, status, tableNumber }`
- `table:update` (to room `admin`) — payload updated table, when table status changes

## Auth

JWT in `Authorization: Bearer <token>` header. `authMiddleware` verifies and sets `req.user`. `roleMiddleware(...roles)` restricts by `req.user.role`. Seed script (`server/src/seed/seed.js`, run via `npm run seed`) creates a default admin: `admin@hotel.com` / `Admin@123`, plus sample categories/menu items/tables/settings/slider so the app is demoable immediately.

## Frontend routing

client (`react-router-dom`):
- `/table/:tableNumber` — Landing (3D ocean scene, "Touch to Start")
- `/table/:tableNumber/menu` — category grid
- `/table/:tableNumber/menu/:categorySlug` — menu items for category
- `/table/:tableNumber/checkout` — cart/checkout
- `/table/:tableNumber/order/:orderId` — live order status
- `*` — not found

admin (`react-router-dom`), all under a protected layout except `/login`:
- `/login`
- `/` dashboard
- `/categories`, `/menu`, `/tables`, `/orders`, `/kitchen`, `/sliders`, `/offers`, `/users`, `/settings`

## Design language (both client & admin)

Luxury hotel theme: black (`#0B0B0F`), gold (`#D4AF37`), dark blue (`#0F1B3D`), white. Glassmorphism (`backdrop-blur`, translucent panels), rounded-2xl, soft shadows, animated gradients. Tailwind custom theme colors named `luxe-black`, `luxe-gold`, `luxe-navy`. Fully responsive.

Do not explain in prose in code comments — write production code, minimal comments only where a non-obvious constraint exists.
