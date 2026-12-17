# Building OS - Building Management Platform

A building management platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** and **TanStack Query**, managed with **pnpm**. Business documents live in `docs/`.

> This repository is self-contained inside `bms-saas/` so it can be pushed to GitHub as-is. The parent folder only holds the preview tooling (`.freebuff`).

Two sides of the same product:

- **Landing page (`/`)** - a polished SaaS marketing site in a distinctive management palette (deep petrol-navy, petrol-teal primary, true-green success): specific hero with a live dashboard mock, honest stats band, features, how-it-works, pricing, FAQ and a tenant CTA. Deliberately company-agnostic (no department specifics, since teams differ per customer). No fake reviews, logos or inflated metrics. Includes privacy (`/privacy`) and terms (`/terms`) pages.
- **Management platform (`/app`)** - role-protected workspace (sign in at `/login`): analytics dashboard with animated SVG charts, plus departments, inquiries, units, residents, maintenance, finance and visitors.
- **Custom 404 page** - a branded, on-theme "this floor does not exist" error page.

## Security

- **Signed sessions** - session cookies are HMAC-signed (tamper-proof). A forged or altered cookie is rejected; set `SESSION_SECRET` in `.env.local` (a local dev fallback exists so a fresh checkout works out of the box).
- **scrypt password hashing** - passwords are hashed with Node's memory-hard `scrypt` (not plain SHA-256) and verified in constant time.
- **Login rate limiting** - per-email + per-IP limits (10 / 40 per 15 minutes) return HTTP 429 with `Retry-After`; the public inquiry form is also rate limited per IP.
- **Security headers** - `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` set on every response.
- **Atomic JSON writes** - data files are written via temp-file + rename, so a crash can never truncate a collection.
- **Photos on disk** - inquiry photos are decoded from base64 and stored under `public/uploads/` (gitignored); `inquiries.json` keeps only the paths. Deleting an inquiry removes its photos.

## Roles and permissions

The platform has three roles, backed by `data/users.json` and a signed session cookie (`bms_session`), forming an **approval chain**:

- **Super admin** (`admin@buildingos.app` / `admin123`) - sees everything: all nav items, all pages, all data. Routes work to departments and gives the **final approval**.
- **Department manager** (e.g. `plumbing@buildingos.app` / `plumbing123`; every team has one: `electrical`, `hvac`, `security`, `cleaning`, `landscaping`, `general`, `it`, password is `<team>123`) - sees their department's scoped dashboard, queue and inspections. Assigns the work to **workers** and approves their completed work before it goes to the super admin.
- **Worker** (`<team>-worker@buildingos.app` / `<team>worker123`, e.g. `plumbing-worker@buildingos.app` / `plumbingworker123`) - does the hands-on work: starts tasks, marks them done, files inspection reports. Can only act on tasks assigned to them.

Permissions are enforced both in the UI (sidebar, page redirects, action visibility) and on the API (route handlers reject cross-department, cross-role or non-admin actions with 401/403).

## Data layer

- **TanStack Query** powers every list page and the dashboard: components fetch their own data from the API routes (`useQuery`) and every mutation invalidates the cache, so lists update live without a page reload.
- The API routes (`/api/*`) are the single write path, guarded by role (super admin only for admin data; department users only their own queue).
- Delete is available everywhere: units, residents, maintenance, finance, visitors, inquiries, departments (cascade: members removed, inquiries returned to the queue) and department members.

## Features

### Inquiry chain (tenant → super admin → manager → worker → approvals)
The core workflow, now a four-actor chain:

1. **Tenant reports** - a resident submits an issue from the public form at `/inquiry`, with **optional photo uploads** (drag & drop, client-side resized) and an **optional department suggestion** (a dropdown; management still makes the final routing call). They get a reference id.
2. **Super admin routes to a department** - the inquiry lands in the console at `/app/inquiries` where the super admin assigns a department (the tenant's suggestion is shown as a hint).
3. **Department manager assigns a worker** - the manager picks one of their team's workers, who then starts the inspection.
4. **Worker inspects and files a report** - the report goes to the department manager, who approves it (**→ awaiting super admin**), and the super admin gives the **final approval** to resolve.

Every inquiry carries a full audit trail: status, assigned department, assigned worker, suggested department, and inspection report.

### Everything else
- **Dashboard** - chart-rich with motion, fully **driven by the live data**: the collections area chart renders real monthly billing, the occupancy and inquiry donuts derive from units/residents/inquiries, the maintenance bar chart counts real requests, and visitors on premises comes from active check-ins. Includes **range (3/6/12 months/all) and building filter chips**. Department members get a scoped team dashboard instead.
- **Departments** - per-team workload (total / open / resolved) plus the unassigned queue. Departments are stored in `data/departments.json`; the super admin can add departments, **delete them** (which returns their open inquiries to the queue and removes their members), and **manage members per team**: see who is on each team, add members with a password + photo, edit names/emails/photos/passwords (the current password is revealed to the admin on edit, and changing it requires typing the new password twice), and remove them.
- **Units** - floor-by-floor directory with occupancy status, search, occupancy + **building + type filters**, CSV export, delete. The add-unit form lists existing buildings and can **create a brand-new building** on the spot
- **Residents** - contacts, emergency details, account balances, search, balance + **building filters**, CSV export, full inline editing, delete
- **Maintenance** - full lifecycle with a **three-level approval chain**: the super admin routes the request to a department, the department manager assigns a worker, the worker starts and marks the work done with a completion note (**awaiting department**), the manager approves it (**awaiting super admin**), and the super admin gives the **final approval** and closes. Each step alerts the next actor (dashboard banners for manager and super admin). Workers see only their team's requests and can only act on their own assignments. Admin gets **department + assigned/unassigned + status filters**, CSV export, and every request has a **detail view** (description, resident, completion note, both approval records)
- **Finance** - monthly billing, collection progress, payment recording, search, payment-status + **year filters**, CSV export, delete
- **Visitors** - check-in/out with generated PIN codes, visit history, search, on-site + **building filters**, CSV export, delete
- **Inquiries** - the full chain (assign → dispatch → report → resolve) plus search, status + department filters, CSV export, delete

Every list page (inquiries, units, residents, maintenance, inspections, finance, visitors) has **search, multiple filters and one-click CSV export** built in, a **Reset filters** button that clears search + filter state in one click, and every record can be deleted with a confirmation prompt.

## Page-level charts

Beyond the dashboard, every data page carries its own animated SVG charts derived from the live data:
- **Finance** - collections over time (billed vs collected area chart) and collection-status donut
- **Maintenance** - status-distribution donut, plus workload by department (admin) or active tasks by worker (team view)
- **Departments** - open vs resolved per team bar chart and inquiry-pipeline donut
- **Units** - occupancy donut and units-by-building bar (occupied vs vacant)
- **Residents** - balance-status donut and residents-by-building bar (with balance vs settled)
- **Visitors** - on-premises vs checked-out donut and visits-by-building bar

## Routine inspections

Each department has an **Inspection reports** page (`/app/inspections`) for routine checks - fire safety, elevators, plumbing, electrical, HVAC and more. Any staff member can file an inspection (department, category, date, inspector, outcome: passed / needs attention / failed, findings); department members see only their own team's reports. The department manager or super admin can delete or edit entries. Outcome filter chips, department filter (admin), search, CSV export and a detail view are included.

## Profile photos

Residents and department members can have **profile photos**: upload on the add/edit forms (client-side resized to ≤512px JPEG), stored on disk under `public/uploads/` (gitignored), shown as avatars in tables, detail views and the console sidebar. Removing a person also removes their photo file.

## View (detail) functionality

Every record has a **View** button that opens a detail modal: units (occupant + open inquiries), residents (full profile, emergency contact, balance, open inquiries), maintenance (completion note + approval record), finance (monthly breakdown), visitors (visit details incl. PIN) and departments (lead, members, open inquiries). Modals close on Escape, overlay click, or the close button.

Password fields (login, add/edit member) have a **show/hide toggle** so credentials can be verified while typing.

## Tech

- Next.js 16 App Router (server components + client components)
- **TanStack Query** for server state: `useQuery` fetchers and `useMutation` writers with cache invalidation
- JSON-file backed data layer (`data/*.json`) with typed Route Handlers (`/api/*`)
- Tailwind CSS v4, shared UI design tokens, inline SVG icon set
- Dependency-free SVG charts (area, donut, grouped bars) and react-dropzone for photo uploads
- **Vitest** unit tests for the crypto (hashing + session signing) and rate limiter: `pnpm test`

## Getting started

```bash
pnpm install
pnpm test      # unit tests
pnpm dev
```

Create `.env.local` with a random `SESSION_SECRET` before going beyond local development (the app falls back to a dev secret otherwise).

Open the landing page at [http://localhost:3000](http://localhost:3000) (the app is under `/app`).

Sign in with the demo accounts above; the app redirects unauthenticated visitors to `/login`.

## Project layout

```
docs/                    Business proposal + business plan (kept in sync with the product)
data/                    JSON data store (units, residents, maintenance, finance, visitors, inquiries, departments, users, inspection-reports)
src/app/                 Pages + API route handlers
  page.tsx               Landing page
  inquiry/               Public tenant inquiry form
  app/                   Management platform (dashboard + feature pages)
  api/                   Route handlers (CRUD + delete for every collection, plus /api/users)
src/components/          Shared UI (ui primitives, icons, charts, toast, toolbar, photo upload)
src/features/            Feature folders, one per domain
  dashboard/             Analytics dashboard (admin + department views)
  departments/           Department cards, member management, add-department form
  inquiries/             Inquiry console + public inquiry form/modal
  units/  residents/     Units and residents (tables, shells, forms)
  maintenance/  finance/ Maintenance and finance (lists, tables, forms)
  visitors/  auth/       Visitors (check-in/out) and login/logout
src/lib/                 Types, db access layer, auth, csv, api client, TanStack Query hooks
src/providers/           QueryClientProvider wrapper
```

Data is seeded with example records; the API routes persist changes back to the JSON files, so the app works without a database. Swap `src/lib/db.ts` for a real database adapter (e.g. Prisma + Postgres) when you're ready to go to production.

## Design notes

- **Management palette** - distinctive petrol-teal theme: deep petrol-navy chrome, petrol-teal primary (`#0e7490`), true-green success accents (`#15803d`) and cool mint-neutral surfaces as tokens in `globals.css` (no generic blue, no purple/indigo anywhere)
- **Icons** - inline SVG icon set (no emoji glyphs)
- **Charts** - hand-built SVG with CSS animations (draw, grow, pop) that respect `prefers-reduced-motion`
- **Custom favicon** - `src/app/icon.svg` (gold building mark)
