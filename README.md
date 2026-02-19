# BuildView

**B2B SaaS wheel & tire visualizer for automotive aftermarket shops.**

Embeddable widget that lets customers preview wheel modifications on their own vehicle photo before purchasing, then request a quote directly from the shop.

---

## What it does

1. **Customer selects vehicle** (year / make / model / trim via NHTSA API)
2. **Customer uploads a photo** of their vehicle (auto-resized client-side)
3. **Customer picks wheels** from the shop's inventory
4. **Customer positions the overlay** — draggable handles align wheels to the photo with perspective-correct ellipse transforms (all client-side canvas)
5. **Before/after comparison** with a toggle
6. **"Request a quote"** modal collects name, email, phone → shop notified by email

Shop owners get a dashboard to manage wheel inventory and view all builds/leads.

---

## Architecture

```
Next.js 14 (App Router)
  ├── /app/(auth)/          — login, register
  ├── /app/dashboard/       — shop owner dashboard (SSR, auth-gated)
  ├── /app/embed/[slug]     — customer widget (iframe target)
  └── /app/api/             — REST API routes

SQLite (via Drizzle ORM + better-sqlite3)
  → Swap to PostgreSQL (Supabase) in production with no schema changes

Image processing: 100% client-side Canvas API
  → No server-side image processing or external dependencies
  → Perspective-correct wheel overlay using canvas scale transforms

Auth: NextAuth.js (credentials provider, JWT sessions)
Email: Resend (optional — skipped gracefully if not configured)
```

## Quick start

```bash
# 1. Install
npm install

# 2. Environment
cp .env.example .env.local
# Edit .env.local — only NEXTAUTH_SECRET is required for local dev

# 3. Database
npx tsx src/lib/migrate.ts     # create tables
npm run db:seed                # seed demo shop + 8 sample wheels

# 4. Run
npm run dev
```

Visit `http://localhost:3000`

**Demo credentials:** `owner@demoshop.com` / `password123`
**Demo widget:** `http://localhost:3000/embed/demo-shop`

---

## Embed on any website

**Option A — iframe (recommended)**
```html
<iframe
  src="https://yourapp.com/embed/your-shop-slug"
  width="100%"
  height="700"
  frameborder="0"
  style="border-radius:12px"
></iframe>
```

**Option B — JS snippet**
```html
<div id="buildview-widget"></div>
<script
  src="https://yourapp.com/embed.js"
  data-shop="your-shop-slug"
  async
></script>
```

---

## Data models

| Table | Purpose |
|---|---|
| `tenants` | Shop accounts (multi-tenant anchor) |
| `users` | Shop owner logins |
| `wheels` | Per-tenant wheel inventory |
| `builds` | Customer build sessions + quote requests |

See `src/lib/schema.ts` for full definitions.

---

## Image overlay implementation

The wheel overlay uses the HTML5 Canvas API entirely client-side:

1. Vehicle photo drawn as canvas background
2. Per-wheel annotation: `(centerX, centerY, radiusPx, ellipseRatio)`
3. Canvas `scale(1, ellipseRatio)` around the wheel center creates perspective compression
4. Wheel PNG drawn into the scaled context — appears as correct perspective ellipse
5. Drop shadow rendered as a radially-compressed gradient underneath
6. Export: `canvas.toDataURL('image/jpeg', 0.88)` — stored as data URL in SQLite

User adjusts via three draggable handles:
- **Center** (move wheel position)
- **Right edge** (resize diameter)
- **Top** (adjust ellipse ratio / perspective angle)

---

## API routes

| Route | Auth | Purpose |
|---|---|---|
| `POST /api/register` | — | Create shop account |
| `GET /api/vehicles` | — | NHTSA year/make/model lookup |
| `GET /api/wheels?slug=` | — | Public inventory for widget |
| `GET /api/wheels` | Session | Dashboard inventory list |
| `POST /api/wheels` | Session | Add wheel to inventory |
| `PATCH /api/wheels/[id]` | Session | Toggle active / update price |
| `DELETE /api/wheels/[id]` | Session | Remove wheel |
| `POST /api/builds` | — | Create build (from widget) |
| `PATCH /api/builds/[id]` | tenantId | Update build (from widget) |
| `GET /api/builds` | Session | Dashboard builds list |
| `POST /api/quote` | — | Submit quote request + send email |
| `PATCH /api/tenants/[id]` | Session | Update shop settings |

---

## Production deployment checklist

- [ ] Swap `DATABASE_URL` to PostgreSQL (Supabase) connection string
- [ ] Set `NEXTAUTH_SECRET` to a secure random value (`openssl rand -base64 32`)
- [ ] Set `RESEND_API_KEY` for quote email notifications
- [ ] Set `NEXT_PUBLIC_APP_URL` to your production domain
- [ ] Add `NEXTAUTH_URL` to your production domain
- [ ] Configure CORS / CSP headers for embed domains (see `next.config.mjs`)

---

## What's explicitly not built (MVP scope)

- Native mobile apps
- Payments or checkout
- Vinyl wrap / body kit visualization
- ML-based automatic wheel detection
- 3D rendering / WebGL
- Custom domains per tenant
- Bulk CSV import (coming in v2)
- Complex analytics

See architecture doc for the roadmap rationale.
