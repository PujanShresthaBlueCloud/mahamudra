# Mahamudra — Meditation Retreat Website & Admin CRM

A full-stack **Next.js 14 (App Router)** application for a meditation retreat
centre. It has two parts:

1. **Public website**: home page with program, teacher and testimonial
   carousels; About Us, Code of Conduct, Support Us and Contact Us pages; and
   an online registration form backed by a database.
2. **Admin CRM** (`/admin`): a Clerk-protected dashboard where admins manage
   programs, review registrations and read contact messages. Every change is
   validated, rate limited and written to an audit log.

Production runs on **GoDaddy cPanel (Node.js app)** at `new.mahamudra.com`,
deployed by GitHub Actions.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [npm scripts](#npm-scripts)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Public website](#public-website)
- [Admin CRM](#admin-crm)
- [Authentication & security](#authentication--security)
- [Database](#database)
- [API reference](#api-reference)
- [Styling & UI components](#styling--ui-components)
- [CI/CD pipeline](#cicd-pipeline)
- [Manual deployment to cPanel](#manual-deployment-to-cpanel)
- [Troubleshooting](#troubleshooting)
- [Known issues & TODO](#known-issues--todo)

---

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 14 (App Router, React Server Components), React 18 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3, `tw-animate-css`, shadcn-style UI primitives (Radix UI, `class-variance-authority`, `tailwind-merge`) |
| Icons | `lucide-react` |
| Database | PostgreSQL via Prisma ORM 5 |
| Validation | Zod (shared by client forms and API routes) |
| Auth | Clerk (`@clerk/nextjs`) with role in user public metadata |
| Fonts | `next/font/google`: Spectral (display), Work Sans (body), Inter (sans) |
| CI/CD | GitHub Actions → SSH/SCP → GoDaddy cPanel Node.js app |
| Build output | Next.js `output: "standalone"` |

---

## Quick start

**Prerequisites:** Node.js 20+, npm, a PostgreSQL database, and a Clerk
application (https://dashboard.clerk.com).

```bash
git clone https://github.com/PujanShresthaBlueCloud/mahamudra.git
```

```bash
cd mahamudra
npm install
```

```bash
cp .env.example .env   # then fill in the values described below
```

```bash
npm run db:generate    # generate the Prisma client
```

```bash
npm run db:migrate     # apply migrations to your database
```

```bash
npm run db:seed        # optional: sample programs, teachers, testimonials
```

```bash
npm run dev            # http://localhost:3000
```

To get into the admin panel locally, sign up through Clerk, then make that
user an admin (see [Making a user an admin](#making-a-user-an-admin)).

---

## Environment variables

Create `.env` in the project root. It is git-ignored and must never be
committed.

| Variable | Required | Used by | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | Prisma (runtime) | PostgreSQL connection string, usually pooled, e.g. `postgresql://USER:PASSWORD@HOST:5432/mahamudra?schema=public` |
| `DIRECT_URL` | Yes | Prisma (migrations) | Direct, non-pooled connection string. Can equal `DATABASE_URL` if you don't use a pooler. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk (browser + server) | From Clerk dashboard → API Keys |
| `CLERK_SECRET_KEY` | Yes | Clerk (server) | From Clerk dashboard → API Keys |

Example `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mahamudra?schema=public"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/mahamudra?schema=public"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

> `.env.example` currently lists only `DATABASE_URL`; use the table above as
> the full list.

---

## npm scripts

| Script | Command | Purpose |
|---|---|---|
| `dev` | `next dev` | Start the dev server with hot reload |
| `build` | `next build` | Production build (creates `.next/standalone`) |
| `start` | `next start` | Run the production build locally |
| `lint` | `eslint .` | Lint the project |
| `db:generate` | `prisma generate` | Regenerate the Prisma client after schema changes |
| `db:migrate` | `prisma migrate dev` | Create/apply migrations in development |
| `db:seed` | `tsx prisma/seed.ts` | Insert sample data |
| `db:studio` | `prisma studio` | Open a GUI to browse/edit the database |

---

## Project structure

```
mahamudra/
├── .github/workflows/
│   ├── ci.yml                     # lint + build + package deploy bundle
│   └── cd.yml                     # upload bundle to cPanel and restart
├── prisma/
│   ├── schema.prisma              # data models (see "Database")
│   ├── migrations/                # SQL migration history
│   └── seed.ts                    # sample data for the home page carousels
├── public/images/                 # logo, banner, hall and teacher photos
├── src/
│   ├── middleware.ts              # Clerk route protection (first gate)
│   ├── app/
│   │   ├── layout.tsx             # root layout: fonts, <ClerkProvider>
│   │   ├── globals.css
│   │   ├── (public)/              # public site (route group, no URL prefix)
│   │   │   ├── layout.tsx         # Navbar + Footer wrapper
│   │   │   ├── page.tsx           # /  (hero + 3 carousels)
│   │   │   ├── about-us/
│   │   │   ├── registration/
│   │   │   ├── code-of-conduct/
│   │   │   ├── support-us/
│   │   │   └── contact-us/
│   │   ├── admin/                 # admin CRM (no public Navbar/Footer)
│   │   │   ├── layout.tsx         # requireAdmin() gate + Sidebar
│   │   │   ├── page.tsx           # dashboard stats
│   │   │   ├── services/          # programs CRUD
│   │   │   ├── bookings/          # registrations list + status
│   │   │   ├── messages/          # contact messages
│   │   │   └── unauthorized/      # shown to signed-in non-admins
│   │   └── api/
│   │       ├── registrations/     # POST public registration
│   │       ├── contact/           # POST public contact message
│   │       └── admin/             # admin-only REST endpoints
│   │           ├── services/      # GET, POST  · [id]: GET, PATCH, DELETE
│   │           ├── bookings/      # GET        · [id]: PATCH, DELETE
│   │           └── messages/      # GET        · [id]: PATCH, DELETE
│   ├── components/
│   │   ├── layout/                # Navbar, Footer
│   │   ├── home/                  # HeroSection + Programs/Teachers/Testimonials carousels
│   │   ├── forms/                 # RegistrationForm, ContactForm (client)
│   │   ├── admin/                 # Sidebar, Topbar, StatCard, tables, ServiceFormDialog
│   │   └── ui/                    # Button, Card, Dialog, Input, Table, Carousel, ...
│   ├── server/                    # public-site data access
│   │   ├── db.ts                  # Prisma client singleton
│   │   └── services/              # program / content / registration / contact
│   ├── lib/
│   │   ├── auth.ts                # requireAdmin(), error classes
│   │   ├── validation.ts          # Zod schemas
│   │   ├── rate-limit.ts          # in-memory limiter
│   │   ├── audit.ts               # logAdminAction()
│   │   ├── api-helpers.ts         # handleApiError(), noStore()
│   │   ├── db.ts                  # Prisma client singleton (admin side)
│   │   └── utils.ts               # cn() class-name helper
│   └── types/index.ts             # card data types passed to client components
├── next.config.mjs                # output: "standalone", remote image hosts
├── tailwind.config.ts
├── components.json                # shadcn config
└── ADMIN_README.md                # original admin setup notes
```

---

## Architecture

```
Browser
  │
  ├── Server Components (pages) ──► src/server/services/* ──► Prisma ──► PostgreSQL
  │        (home, registration)        (direct call, no HTTP)
  │
  ├── Client forms ──fetch──► /api/registrations, /api/contact ──► services ──► Prisma
  │
  └── Admin UI ──fetch──► /api/admin/* ──► requireAdmin → rate limit → Zod → Prisma → audit log
             ▲
   middleware.ts (Clerk) runs before every matched request
```

Principles:

- **Server Components read directly.** Pages like `/` and `/registration` call
  the service layer on the server and pass plain, serialisable data to client
  components as props. There is no HTTP round trip for reads.
- **Client components never touch Prisma.** Browser code writes data only
  through the API routes.
- **One validation source.** `src/lib/validation.ts` is used by the forms
  (instant feedback) and by the API routes (the authoritative check).
- **Defence in depth for admin.** Middleware, the admin layout and each API
  route all check auth independently.
- **Home page caching.** `/` uses `revalidate = 3600`, so carousel content is
  re-fetched at most once an hour. Admin pages and routes use
  `dynamic = "force-dynamic"` and `Cache-Control: no-store`.

---

## Public website

| Route | File | Description |
|---|---|---|
| `/` | `app/(public)/page.tsx` | Hero banner plus Programs, Teachers and Testimonials carousels. Programs with no image fall back to `/images/logo.png`. |
| `/about-us` | `app/(public)/about-us/page.tsx` | About the centre and teacher |
| `/registration` | `app/(public)/registration/page.tsx` | Registration form. The program dropdown lists active programs. |
| `/code-of-conduct` | `app/(public)/code-of-conduct/page.tsx` | Retreat rules |
| `/support-us` | `app/(public)/support-us/page.tsx` | Donation/support information |
| `/contact-us` | `app/(public)/contact-us/page.tsx` | Contact form |

### Home page carousels

| Carousel | Component | Data source |
|---|---|---|
| Programs | `components/home/ProgramsCarousel.tsx` | `Program` (active only, ordered by `startDate`) via `program.service.ts` |
| Teachers | `components/home/TeachersCarousel.tsx` | `Teacher` ordered by `order` via `content.service.ts` |
| Testimonials | `components/home/TestimonialsCarousel.tsx` | `Testimonial` ordered by `order` via `content.service.ts` |

All three use `components/ui/Carousel.tsx`, a dependency-free carousel built
with flexbox, CSS scroll-snap, arrow buttons and dot indicators.

### Forms

- **RegistrationForm**: full name, email, age, gender, address, profession,
  phone, program and message. Validated with `registrationSchema`, then
  `POST /api/registrations`. New registrations start as `PENDING`.
- **ContactForm**: name, email, subject and message (at least 10 characters).
  Validated with `contactSchema`, then `POST /api/contact`.

### Responsiveness

Pages use Tailwind responsive prefixes (`sm:`, `lg:`). The navbar collapses to
a mobile menu below `lg`. Carousels show one card on mobile and up to three or
four on desktop. Forms and grids stack into one column on small screens.

---

## Admin CRM

The admin area lives at `/admin` and has its own layout (sidebar, no public
navbar/footer).

| Route | Description |
|---|---|
| `/admin` | Dashboard: active programs, pending registrations, unread messages, total contributions |
| `/admin/services` | **Programs**: create, edit, publish/unpublish and delete programs via `ServiceFormDialog` |
| `/admin/bookings` | **Registrations**: list all registrations with program title; change status (`PENDING` / `CONFIRMED` / `CANCELLED` / `COMPLETED`) or delete |
| `/admin/messages` | **Messages**: contact form submissions |
| `/admin/unauthorized` | Shown to signed-in users who are not admins |

> In the code, "services" means programs and "bookings" means registrations.
> The admin API names were kept for backward compatibility; both map to the
> `Program` and `Registration` tables.

### Making a user an admin

1. Clerk Dashboard → **Users** → select the user → **Metadata**.
2. Under **Public metadata**, set:
   ```json
   { "role": "admin" }
   ```
3. **Recommended:** add the role to the session token so `requireAdmin()`
   doesn't need an extra Clerk API call. Go to Clerk Dashboard → **Sessions** →
   **Customize session token** and add:
   ```json
   { "metadata": "{{user.public_metadata}}" }
   ```
   Without this step it still works, with one extra lookup per request.

---

## Authentication & security

| Layer | File | What it does |
|---|---|---|
| Middleware | `src/middleware.ts` | Redirects unauthenticated users away from `/admin/*` and `/api/admin/*` to sign-in. Redirects users whose session claim has a non-admin role to `/admin/unauthorized`. Any route not in the public list also requires sign-in. |
| Admin layout | `src/app/admin/layout.tsx` | Calls `requireAdmin()` on the server: redirects to `/sign-in` (401) or `/admin/unauthorized` (403). |
| API routes | `src/app/api/admin/**` | Each handler calls `requireAdmin()` again, so the API is protected even if middleware is bypassed. |
| Validation | `src/lib/validation.ts` | Zod parses every write; invalid input returns `400` with field details. |
| Rate limiting | `src/lib/rate-limit.ts` | 60 requests per minute per admin per action bucket; returns `429`. In-memory, so it is per process only. |
| Audit log | `src/lib/audit.ts` | Every admin create/update/delete writes an `AuditLog` row (actor ID, email, action, target, metadata). Failures are logged but never block the request. |
| Error handling | `src/lib/api-helpers.ts` | `handleApiError()` maps errors to safe responses: 401, 403, 409 (Prisma `P2002`), 404 (`P2025`), 500. It never leaks stack traces. `noStore()` disables caching. |
| SQL safety | Prisma | Parameterised queries throughout |

**Public routes** (no sign-in) are configured in `middleware.ts`: `/`,
`/about-us`, `/registration`, `/code-of-conduct`, `/support-us`,
`/contact-us`, `/sign-in(.*)`, `/sign-up(.*)`, `/api/contact`,
`/api/register`, `/api/support`.

**Production hardening checklist**

- Serve over HTTPS only.
- Enable Clerk bot protection and email verification.
- Swap the in-memory rate limiter for a Redis-backed one (e.g.
  `@upstash/ratelimit`) if you run more than one instance.
- Use a database user with only the permissions the app needs.
- Alert on repeated 401/403 responses from `/api/admin/*`.

---

## Database

Prisma schema: `prisma/schema.prisma` (PostgreSQL). The generator includes
`binaryTargets = ["native", "debian-openssl-1.0.x"]` so a client generated on
macOS also runs on GoDaddy's Linux servers.

### Models

| Model | Purpose | Key fields |
|---|---|---|
| `Program` | Retreats/courses shown on the site and managed in admin | `title`, `slug` (unique), `summary`, `description`, `imageUrl?`, `location`, `durationDays`, `level`, `isActive`, `startDate?` |
| `Teacher` | Teachers carousel | `name`, `title`, `bio`, `imageUrl`, `order` |
| `Testimonial` | Testimonials carousel | `quote`, `author`, `role?`, `imageUrl?`, `rating` (default 5), `order` |
| `Registration` | Bookings from `/registration` | `fullName`, `email`, `gender?`, `age?`, `phone?`, `address?`, `profession?`, `programId?` → `Program`, `message?`, `status` |
| `ContactMessage` | Messages from `/contact-us` | `name`, `email`, `subject`, `message`, `isRead` |
| `Contribution` | Support/donation records | `name`, `email`, `amount` (Decimal 10,2), `message?` |
| `AuditLog` | Admin action history | `actorId`, `actorEmail`, `action`, `targetId?`, `metadata` (JSON) |

All models use `cuid()` string IDs and a `createdAt` timestamp.

### Enums

- `ProgramLevel`: `BEGINNER`, `INTERMEDIATE`, `ADVANCED`, `ALL_LEVELS`
- `RegistrationStatus`: `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`

### Relationships

`Program 1 ── * Registration`. A program cannot be deleted while
registrations reference it; the API returns `409` and suggests unpublishing
it instead (`isActive = false`).

### Migration history

| Migration | Change |
|---|---|
| `20260924015020_init` | Initial tables |
| `20260925050521_add_contribution_audit_log_is_read` | `Contribution`, `AuditLog`, `ContactMessage.isRead` |
| `20261003065213_status_complete_register` | Added `COMPLETED` registration status |
| `20261003095231_make_program_imageurl_optional` | `Program.imageUrl` made optional |
| `20261010050152_updated` | Added `gender`, `age`, `address` and `profession` to `Registration` |

### Changing the schema

```bash
npx prisma migrate dev --name describe_your_change
```

```bash
npx prisma generate
```

To apply existing migrations in production (no new migration files):

```bash
npx prisma migrate deploy
```

---

## API reference

All endpoints accept and return JSON. Validation errors return `400`.

### Public

#### `POST /api/registrations`

```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+977 ...",
  "programId": "clx...",
  "message": "Optional note"
}
```

| Status | Body |
|---|---|
| 201 | `{ "registration": { ... } }` |
| 400 | `{ "error": "Validation failed", "issues": { field: [msg] } }` |
| 500 | `{ "error": "Could not save your registration." }` |

#### `POST /api/contact`

```json
{ "name": "Jane", "email": "jane@example.com", "subject": "Retreat dates", "message": "At least ten characters" }
```

| Status | Body |
|---|---|
| 201 | `{ "contactMessage": { ... } }` |
| 400 | `{ "error": "Validation failed", "issues": { ... } }` |
| 500 | `{ "error": "Could not send your message." }` |

### Admin (requires a Clerk session with `role: "admin"`)

| Method | Endpoint | Description | Audit action |
|---|---|---|---|
| GET | `/api/admin/services` | List all programs with registration counts | — |
| POST | `/api/admin/services` | Create a program (`serviceCreateSchema`) | `service.create` |
| GET | `/api/admin/services/:id` | Get one program | — |
| PATCH | `/api/admin/services/:id` | Partial update (`serviceUpdateSchema`) | `service.update` |
| DELETE | `/api/admin/services/:id` | Delete; `409` if registrations exist | `program.delete` |
| GET | `/api/admin/bookings` | List registrations with program title | — |
| PATCH | `/api/admin/bookings/:id` | `{ "status": "CONFIRMED" }` | `booking.updateStatus` |
| DELETE | `/api/admin/bookings/:id` | Delete a registration | `registration.delete` |
| GET / PATCH / DELETE | `/api/admin/messages[/:id]` | Placeholder (see [Known issues](#known-issues--todo)) | — |

**Program create payload** (`serviceCreateSchema`):

| Field | Rules |
|---|---|
| `title` | 3–120 characters |
| `slug` | 3–120 characters, `^[a-z0-9-]+$`, unique |
| `summary` | 10–200 characters |
| `description` | 10–5000 characters |
| `level` | `ProgramLevel` enum |
| `durationDays` | positive integer, at most 10080 |
| `location` | 3–200 characters |
| `imageUrl` | URL, optional (currently overwritten with `/images/logo.png` on create) |
| `isActive` | boolean, optional |
| `startDate` | date, optional |

Common admin error responses: `401` not signed in, `403` not an admin,
`404` not found, `409` conflict, `429` rate limited, `500` server error.

---

## Styling & UI components

- Tailwind theme tokens (colours such as `ink`, `pine`, `line`; fonts
  `font-display` / `font-body`; radius `rounded-xl2`) are defined in
  `tailwind.config.ts`.
- `components/ui/*` follows the shadcn/ui format (`components.json`
  configures the CLI). You can add or replace components with:
  ```bash
  npx shadcn@latest add <component>
  ```
  Components from https://21st.dev also work, because they use the same
  Tailwind + Radix + lucide setup.
- Use `cn()` from `src/lib/utils.ts` to merge conditional Tailwind classes.
- Remote images are allowed only from `images.unsplash.com`
  (`next.config.mjs`). Add more hosts under `images.remotePatterns`.

---

## CI/CD pipeline

### CI: `.github/workflows/ci.yml`

Runs on pushes and pull requests to `main` and `develop`:

1. Checkout, then Node 20 setup with npm cache.
2. `npm ci`
3. Check that the required environment variables exist.
4. `npx prisma generate` (on Ubuntu, so the Linux engine is generated).
5. `npm run lint`, then `npm test --if-present`.
6. `npm run build`, which produces `.next/standalone`.
7. Assemble the standalone folder by copying in `public/`, `.next/static/`,
   `node_modules/.prisma`, `node_modules/@prisma/client` and `prisma/`.
8. Pack it into `deploy.tar.gz` and upload it as the `deploy-bundle` artifact
   (kept for 1 day).

### CD: `.github/workflows/cd.yml`

Runs when CI succeeds on `main`:

1. Download `deploy-bundle` from the CI run.
2. SCP it to `/home/mahamudr/` on the cPanel server.
3. Over SSH: extract to `release-new/`, delete the old `.next` and
   `node_modules`, copy the new release into `new.mahamudra.com/`, then
   `touch tmp/restart.txt` to restart the Passenger Node app.

### Required GitHub configuration (`production` environment)

| Kind | Name |
|---|---|
| Variable | `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` |
| Variable | `CPANEL_SSH_HOST`, `CPANEL_SSH_USER`, `CPANEL_SSH_PORT` |
| Secret | `CPANEL_SSH_PRIVATE_KEY` |

> **Recommendation:** `CLERK_SECRET_KEY` and the database URLs are currently
> read from `vars`, which are visible in plain text. Move them to
> **Secrets** and change `vars.X` to `secrets.X` in `ci.yml`.

---

## Manual deployment to cPanel

Use this when you can't use CI.

1. Build:
   ```bash
   npx prisma generate && npm run build
   ```
2. Assemble the standalone folder:
   ```bash
   cp -r public .next/standalone/public
   cp -r .next/static .next/standalone/.next/static
   cp -r node_modules/.prisma .next/standalone/node_modules/.prisma
   cp -r node_modules/@prisma/client .next/standalone/node_modules/@prisma/client
   cp -r prisma .next/standalone/prisma
   ```
3. Zip the **contents** of the folder, not the folder itself:
   ```bash
   cd .next/standalone && zip -r ../../deploy.zip .
   ```
4. In cPanel File Manager, upload `deploy.zip` into `new.mahamudra.com/`,
   extract it there, then delete the zip.
5. Set the environment variables in **Setup Node.js App → Environment
   Variables**, or create a `.env` in the app root on the server.
6. Node app settings: **Application root** `new.mahamudra.com`,
   **Startup file** `server.js` (generated by Next.js standalone).
7. Click **Setup Node.js App → Restart**.

Resulting layout on the server:

```
new.mahamudra.com/
├── server.js            # generated by Next standalone
├── package.json
├── .next/               # includes static/
├── node_modules/        # minimal traced deps + .prisma + @prisma/client
├── public/
└── prisma/
```

You don't need to run `npm install` on the server.

---

## Troubleshooting

### Deploy bundle is very large (hundreds of MB)

Make sure `output: "standalone"` is set in `next.config.mjs` and that you
ship only `.next/standalone` (plus the copied folders above), not the full
`node_modules`. A healthy bundle is tens of MB. To find what is taking space:

```bash
du -sh .next/standalone/* | sort -rh
```

### `Prisma Client could not locate the Query Engine for runtime "debian-openssl-1.0.x"`

The Prisma client was generated on another OS (for example, `darwin-arm64` on
an Apple Silicon Mac) and has no Linux engine. The schema already includes:

```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "debian-openssl-1.0.x"]
}
```

Run `npx prisma generate` again, rebuild, and redeploy. Make sure
`node_modules/.prisma` is copied into the standalone folder (step 2 above).

### `/admin` redirects to `/admin/unauthorized`

The signed-in user doesn't have `{ "role": "admin" }` in Clerk public
metadata. See [Making a user an admin](#making-a-user-an-admin).

### Changes in Program data don't show on the home page

The home page is cached for one hour (`revalidate = 3600`). Wait, or redeploy
or restart the app.

### Too many database connections in development

Both `src/server/db.ts` and `src/lib/db.ts` keep a global singleton to avoid
this. Don't create `new PrismaClient()` anywhere else.

---

## Known issues & TODO

Found while documenting the code. These are not yet fixed:

- **Registration API path vs. middleware:** the form posts to
  `/api/registrations`, but `middleware.ts` lists `/api/register` as public.
  Anonymous visitors are therefore redirected to sign-in when they submit.
  Fix: add `"/api/registrations"` to `isPublicRoute`.
- **Registration fields dropped:** the form collects `age`, `gender`,
  `address` and `profession`, and the database has those columns, but
  `registrationSchema` and `registration.service.ts` don't include them, so
  they are never saved.
- **Messages admin API is a placeholder:** `/api/admin/messages` currently
  reads and updates `Registration` rows (see the "DEMO FILE" comments). It
  should query `ContactMessage` and support marking a message as read
  (`isRead`).
- **Contributions page missing:** the sidebar links to `/admin/contributions`,
  but no page exists yet.
- **Sign-in pages:** middleware and the admin layout redirect to `/sign-in`,
  but there is no `app/sign-in/[[...sign-in]]/page.tsx` in this repo. Clerk's
  hosted pages are used unless you add one.
- **Program image upload:** `POST /api/admin/services` always sets `imageUrl`
  to `/images/logo.png`.
- **Two Prisma singletons:** `src/server/db.ts` and `src/lib/db.ts` duplicate
  each other and could be merged into one.
- **`.env.example`** should list all four required variables.
- **Stray file:** `src/app/.route.ts.swp` is a Vim swap file and can be
  deleted.
- **`prisma.config.ts`** is entirely commented out.

---

## Further reading

- [`docs/GO_LIVE_MAHAMUDRA_COM.md`](docs/GO_LIVE_MAHAMUDRA_COM.md): step-by-step guide to replacing the WordPress site at mahamudra.com with this app
- `ADMIN_README.md`: original admin/CRM setup notes
- [Next.js App Router docs](https://nextjs.org/docs/app)
- [Prisma docs](https://www.prisma.io/docs)
- [Clerk Next.js docs](https://clerk.com/docs/quickstarts/nextjs)
