# Building OS - Business Proposal

**Property Management SaaS for Small and Mid-Sized Buildings**

Prepared by: Building OS Team
Date: August 2026
Status: Draft for review
Contact: hello@buildingos.app
Web: buildingos.app

> **Maintenance rule:** this document is kept in sync with the product. Every
> product change updates the relevant sections and is logged in the change log
> at the end of this file. The plan in `BUSINESS_PLAN.md` follows the same rule.

---

## 1. Executive summary

Building OS is a web-based property management platform that connects the three
people at the center of every building: **tenants**, **management**, and the
**teams that do the work**. It turns the messy, spreadsheet-and-email workflow of
running a building into one transparent chain: a tenant reports an issue with a
photo, management routes it to the right team, the team inspects and files a
report, and management closes it with a complete audit trail.

The product is built, working, and live as a demo today. It is a multi-page SaaS
with a marketing site, a permission-protected management console, role-based
accounts (super admin and team members), a custom data layer, and a full set of
management modules: inquiry chain, departments, units, residents, maintenance,
finance, and visitor access.

This proposal outlines the market problem, the product, the business model, the
go-to-market plan, the roadmap, and the investment we are seeking to take
Building OS from a working product to a revenue-generating SaaS.

**The ask:** $50,000 to $75,000 in pre-seed investment (or a pilot partnership with a property management company), to fund the production hardening, database migration, Stripe billing, and first three pilot customer deployments outlined in Section 8. Alternatively, a pilot commitment of 3 to 5 buildings at a discounted first-year rate in exchange for a public case study and hands-on product feedback.

---

## 2. The problem

Small and mid-sized buildings (residential complexes, apartment blocks,
commercial strata, HOAs) manage their operations with tools that were never
built for this job:

- **Issue tracking lives in WhatsApp groups, emails, and paper logs.** Nothing is
  searchable, nothing is accountable, and things get lost.
- **No audit trail.** When a tenant asks "what happened to my water leak?", no
  one can answer quickly.
- **No role separation.** The security guard, the plumber, and the admin all see
  the same messy inbox, or worse, nothing at all.
- **No structured intake.** Tenants describe problems over the phone, so teams
  arrive without photos, without context, and without parts.
- **No visibility into workload.** Management cannot see which team is
  overloaded and which issue has been sitting for two weeks.

Enterprise property-management software exists, but it is built for giant
portfolios, costs five figures a year, and takes months to implement. The vast
majority of buildings fall through the gap between "spreadsheets" and
"enterprise ERP".

---

## 3. The solution

Building OS is a lightweight, browser-based platform that any building can adopt
in an afternoon. It is deliberately opinionated around one core workflow:

**Tenant reports -> Management routes -> Team inspects -> Report filed -> Resolved**

Every issue carries a full lifecycle: status (submitted, assigned, inspecting,
report submitted, resolved), the team it was routed to, the inspection report,
and an optional photo from the tenant at intake.

### Why it wins

| Pain point today | Building OS answer |
| --- | --- |
| Issues lost in chat and email | Every issue becomes a trackable record with a reference id |
| No accountability | Full audit trail from report to resolved |
| Teams see everything or nothing | Role-based access: super admin sees all, teams see only their queue |
| Teams arrive unprepared | Optional tenant photos at intake |
| No workload visibility | Per-team workload board with open counts and the unassigned queue |
| Expensive enterprise software | Per-unit pricing starting at $2 per unit per month |

---

## 4. Product overview

The product has two surfaces: a public marketing site (with a tenant report
form) and a permission-protected management console.

### 4.1 Public side

- **Landing page**: hero with live dashboard mock, honest stats, features, how
  it works, pricing, FAQ, tenant CTA. Company-agnostic by design, because team
  structures differ per customer.
- **Tenant inquiry form**: anyone can report an issue, attach photos (drag and
  drop, resized client-side), optionally suggest which department it belongs to,
  and receive a reference id for follow-ups.
- **Legal pages**: privacy policy and terms of service, linked in the footer.
- **Custom 404 page** and a favicon, polished details throughout.

### 4.2 Management console (sign-in required)

- **Analytics dashboard**: animated SVG charts (collections area chart, occupancy
  and inquiry donuts, maintenance bars), recent activity feed, visitors
  on-site. Range filters (3/6/12 months) and building filters. Team members see
  a scoped dashboard for their own team instead.
- **Inquiry console**: the heart of the product. Management assigns each inquiry
  to a team, teams dispatch inspectors and file reports, and statuses advance
  through the chain. Department filter, search, CSV export.
- **Departments**: per-team workload (total / open / resolved) plus the
  unassigned queue. Super admin can add teams on the fly, and new teams appear
  instantly in every assignment dropdown.
- **Units**: floor-by-floor directory with occupancy status. Search, building
  and type filters, CSV export.
- **Residents**: contacts, emergency details, account balances. Search,
  building filter, CSV export, and full inline editing.
- **Maintenance**: three-level approval chain - super admin routes to a team,
  the team manager assigns a worker, the worker marks the job done, the manager
  approves, and the super admin gives final approval. Search, department,
  status and assigned filters, CSV export.
- **Inspections**: routine per-department checks (fire safety, elevators,
  plumbing, electrical…) with outcomes, findings, filters and CSV export.
- **Finance**: monthly billing, collection progress, payment recording. Search,
  payment-status and year filters, CSV export.
- **Visitors**: check-in and check-out with generated PIN codes and a visit
  history. Search, on-site and building filters, CSV export.

### 4.3 Roles and permissions

- **Super admin**: sees everything, manages all data, routes work to teams and
  gives the final approval on completed work.
- **Department manager**: assigns their team's workers, reviews worker
  completions/reports and approves them onward to the super admin.
- **Worker**: does the assigned jobs (start, mark done, file reports) and can
  only act on work assigned to them.

Permissions are enforced twice: in the UI (navigation and page redirects) and
on the API layer (rejects cross-team and non-admin actions with 401/403). This
matters for the enterprise sales story: auditability and least-privilege access.

### 4.4 Technology

- Next.js (App Router), React, TypeScript, Tailwind CSS, pnpm
- Dependency-free SVG charts with motion that respects reduced-motion settings
- JSON-file data layer today (instant to demo, zero infra), designed to swap
  cleanly to a real database (Prisma + Postgres) for production
- Signed session cookies for authentication; no third-party tracking

### 4.5 Security (already in production)

Security is not a Phase 1 TODO; it ships today with the demo and carries forward to production:

- **Tamper-proof sessions** - HMAC-signed cookies; a forged or altered cookie is rejected immediately
- **Memory-hard password hashing** - scrypt with per-user salt (not plain SHA-256); verified in constant time
- **Rate limiting** - per-email and per-IP login limits (10/40 per 15 min, HTTP 429 with Retry-After); the public inquiry form is also rate-limited per IP
- **Security headers** - X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy on every response
- **Crash-safe writes** - atomic JSON writes via temp-file + rename; a crash mid-write never truncates a collection
- **No third-party tracking** - zero analytics scripts, zero cookies beyond the session; a selling point for privacy-conscious buildings

For enterprise buyers, the dual enforcement model (UI hides what a role cannot use, API rejects unauthorized actions with 401/403) provides auditability and least-privilege access from day one.

---

## 5. Market and target customer

### Primary segments

1. **Residential buildings and apartment complexes** (10 to 500 units) run by a
   building manager or a small management company.
2. **Commercial and mixed-use buildings** with shared facilities and a
   facilities team.
3. **HOAs and strata councils** that need accountability without enterprise
   software.
4. **Property management companies** managing multiple buildings who can resell
   or white-label the platform.

### Market sizing (indicative)

- **Total Addressable Market (TAM):** the global property management software market is valued at approximately $25 to $30 billion (2026), growing at 5 to 7% CAGR, with the vast majority of spending concentrated in enterprise portfolios above 200 units.
- **Serviceable Addressable Market (SAM):** small and mid-sized buildings (10 to 300 units) in our launch geographies represent an estimated $4 to $6 billion in addressable software spend, currently served predominantly by spreadsheets, chat apps, and legacy point tools.
- **Serviceable Obtainable Market (SOM):** a realistic three-year capture of 300 to 1,000 buildings (10,000 to 50,000 units) at $2 per unit per month yields $240k to $1.2M in ARR, consistent with the financial model in Section 9.

The key insight: buildings that pay a building manager but cannot justify enterprise software are currently underserved. Our per-unit pricing makes the entry decision trivial, and management companies can onboard dozens of buildings at once.

### Why now

- Tenants expect app-like experiences for everything, including their building.
- Post-pandemic hybrid work put pressure on buildings to track visitors and
  access properly.
- Maintenance costs are rising; buildings want proof of work done, not just
  promises.

---

## 6. Competition

| Competitor type | Examples | Our advantage |
| --- | --- | --- |
| Spreadsheets / chat | The current default | Structure, audit trail, role separation |
| Enterprise PM software | Large ERP suites | Price, setup time, simplicity |
| Point solutions | Separate visitor apps, separate maintenance apps | One console, one workflow, one login |
| Free building tools | Generic task trackers | Built for the actual tenant-to-inspection chain |

### Feature comparison matrix

| Capability | Building OS | Spreadsheets / Chat | Enterprise PM Software | Point Solutions |
| --- | --- | --- | --- | --- |
| Tenant inquiry intake (with photos) | Built-in, public form | Manual (phone, email) | Requires module | Separate app |
| Role-based access control | Three roles, API-enforced | None | Yes (expensive) | Varies |
| Approval chain (worker -> manager -> admin) | Built-in, configurable | None | Requires customization | None |
| Routine inspections module | Per-department, outcome-tracked | Manual spreadsheet | Yes | Separate app |
| Finance / collections dashboard | Monthly billing + charts | Manual ledger | Yes | Separate tool |
| Visitor check-in with PIN codes | Built-in, no hardware | Paper logbook | Requires hardware | Dedicated app |
| CSV export on every list | One-click, every page | Manual | Requires admin | Varies |
| Setup time | Afternoon | N/A | Months | Days per tool |
| Annual cost (100-unit building) | $2,400 | $0 (but hidden cost in time) | $10,000 to $50,000+ | $1,000 to $5,000 per tool |

Our moat is not a single feature. It is the **opinionated end-to-end chain** plus the **role model** that matches how buildings actually work, all at a price and setup time that a 60-unit building can actually afford.

---

## 7. Business model and pricing

SaaS subscription, priced per unit per month so it scales naturally with the
customer's portfolio.

| Tier | Price | Target customer |
| --- | --- | --- |
| Starter | Free | 1 building, up to 20 units, inquiry tracking only |
| Growth | $2 per unit per month | Portfolios needing the full chain (inspection reports, finance, visitor access) |
| Enterprise | Custom, annual billing | Large groups: roles, audit logs, API access, dedicated manager |

### Revenue math (example)

A 100-unit building on the Growth tier = $200 per month = $2,400 per year.
A management company with 10 buildings averaging 80 units = $1,600 per month =
$19,200 per year. Enterprise deals add implementation and support revenue.

### Expansion levers

- New modules (work orders, asset register, tenant communication) as paid add-ons
- White-label for property management companies
- Per-building pricing means every new building on an existing account is
  incremental revenue with near-zero marginal cost
- Net revenue retention target of 105%+ as modules add value per unit over time

---

## 8. Roadmap

### Phase 1 - Production hardening (next 8 to 12 weeks)

- Swap the JSON data layer for a managed database (Postgres + Prisma) with
  proper migrations and backups
- Multi-tenancy: isolate data per customer building/company
- Payment integration (Stripe) for the Growth tier
- Email notifications at each chain step (tenant confirmation, management alerts, team assignments)
- Hosting on a production-grade platform (managed hosting, CDN, monitoring, error tracking)
- Data export and GDPR-compliant deletion paths for resident data

> **Note:** The security fundamentals are already in production today: HMAC-signed
> session cookies (tamper-proof), scrypt password hashing (memory-hard, not plain
> SHA-256), per-email and per-IP rate limiting on login and the inquiry form, security
> headers on every response, atomic JSON writes (crash-safe), and photo storage
> on disk (no base64 in the database). The first unit test suite (Vitest) covers the
> crypto layer and the rate limiter. These are not TODO items; they ship with the demo
> today and carry forward to production.

### Phase 2 - First customers (months 2 to 4)

- Onboard 2 to 3 pilot buildings free or discounted in exchange for feedback
- Implement a feedback loop: monthly calls, feature requests board, bug SLAs
- Build onboarding flow (building setup, unit import, team creation)
- Launch the public Growth tier billing

### Phase 3 - Growth (months 4 to 12)

- Property-management-company partnerships and white-label deals
- Mobile-friendly PWA improvements (tenant side)
- Tenant communication module (announcements, in-app chat)
- Referral program for building managers
- Case studies and honest testimonials from real pilot customers
- Public API for third-party integrations (smart locks, sensors, accounting tools)
- Multi-language support

### Phase 4 - Scale (year 2)

- Self-serve enterprise onboarding
- SOC 2 readiness for enterprise deals
- Advanced analytics and reporting modules
- International expansion with localized onboarding

---

## 9. Financial projections (indicative)

| Metric | Year 1 | Year 2 | Year 3 |
| --- | --- | --- | --- |
| Buildings | 20 | 100 | 300 |
| Units under management | 1,500 | 8,000 | 25,000 |
| Monthly recurring revenue | $3,000 | $16,000 | $50,000 |
| Annual recurring revenue | ~$36k | ~$192k | ~$600k |
| Gross margin | High (SaaS) | High | High |

*These are planning figures, not guarantees. Replace with your own model.*

### Cost structure

- **Fixed**: hosting, domain, email tooling, legal, accounting
- **Variable**: payment processing fees, per-unit infrastructure costs (negligible)
- **Team**: see Section 11

---

## 10. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Slow customer adoption | Free Starter tier + pilot program + onboarding flow |
| Churn from low engagement | Email alerts, mobile-friendly tenant side, monthly check-ins |
| Feature creep | Product stays opinionated; every new module maps to a paid tier |
| Data migration friction | Simple unit import, CSV export on every list |
| Competitors undercutting | Focus on the chain and role model, not feature count |
| Reliability expectations | Production database, backups, monitoring from Phase 1 |

---

## 11. Team and operations

- **Product and engineering**: the platform is built and demo-ready today; the
  founding engineer maintains it end to end (Next.js, TypeScript, data layer, design system).
- **Design**: the product ships with a distinctive, professional management
  palette and a fully polished UI; design is token-driven, so theming is cheap
  and white-label is low-cost.
- **To hire (Phase 1 to 2)**: one part-time support/onboarding person (month 6),
  then a sales/partnerships person (month 9) once the pilot feedback loop is proven.
- **Advisory (target)**: a property management practitioner for product validation,
  a SaaS founder for pricing and go-to-market guidance.

---

## 12. The ask and next steps

We are seeking **$50,000 to $75,000** (or a pilot partnership of 3 to 5 buildings) to execute Phase 1 and sign the first three pilot buildings.

What we offer in return:

- A working, demoable product you can use this week, not in six months
- A clear path to production (Section 8) with defined milestones
- Transparent reporting: honest metrics, no inflated claims

Next step: a live walkthrough of the demo (login as super admin and as a team
member), followed by a scoping call to tailor the rollout to your buildings.

**Contact:** hello@buildingos.app | buildingos.app

**Demo credentials:** admin@buildingos.app / admin123 (super admin), or sign up as a tenant at /inquiry

---

## 13. Change log

Every product change that affects this document is recorded here, with the
sections it touched.

| Date | Change | Sections updated |
| --- | --- | --- |
| Aug 2026 | Initial proposal created | All |
| Aug 2026 | Fixed React hydration error on the landing page scroll-reveal component (server and client now render identical initial state; reduced-motion handled in CSS) | None (bug fix, no business impact) |
| Aug 2026 | Repo consolidated so it is push-ready: business docs moved into `docs/`, stale root scaffolding removed | Sections 1, 12 (contact) |
| Aug 2026 | Data layer moved to TanStack Query; every list page and the dashboard fetch live and update without reloads | Section 4 |
| Aug 2026 | Department members are real, manageable users: super admin can view, add, edit and delete members per team; delete added everywhere (units, residents, maintenance, finance, visitors, inquiries, departments) | Sections 4, 8 |
| Aug 2026 | Dashboard charts are fully data-driven (finance, units, residents, inquiries, maintenance, visitors); richer seed data added; landing page stats derive from the live data | Sections 4, 3, 8 |
| Aug 2026 | Landing page upgraded with custom on-brand illustration assets (2.5D building art, wireframe 3D shapes) and 3D interactions: mouse-follow tilt cards, a perspective hero dashboard mock with scroll parallax and floating status badges | Section 3 |
| Aug 2026 | Security hardening: HMAC-signed session cookies (forgery-proof), scrypt password hashing, login + inquiry rate limiting, security headers, atomic JSON writes, photos moved off the JSON store to disk, first unit test suite (Vitest) | Sections 4, 8 |
| Aug 2026 | Maintenance approval workflow: technicians mark work done with a completion note, management is alerted (dashboard + banner) and approves or reopens; department members get scoped maintenance access. Detail view modals added everywhere (units, residents, maintenance, finance, visitors, departments) and password show/hide toggles | Sections 3, 4 |
| Aug 2026 | Filtering UX: a "Reset filters" button on every list page and the dashboard clears search and filter state in one click | Section 4 |
| Aug 2026 | People management: residents and department members can upload profile photos (client-side resized, stored on disk), shown in tables, detail views and the console sidebar. Member edit reveals the current password (admin-only) and changing it requires typing the new password twice | Sections 4, 8 |
| Aug 2026 | Units: the add-unit form now lists existing buildings and supports adding a brand-new building on the spot | Section 4 |
| Aug 2026 | Three-level approval chain: super admin routes work to a department, the department manager assigns a worker, the worker does the job, the manager approves, and the super admin gives final approval (maintenance and inquiries). New `department_manager` / `department_worker` roles; tenant report form gains an optional department suggestion; inspection reports are now filed per department (routine checks with outcomes) | Sections 3, 4, 8 |
| Aug 2026 | Page-level charts on every module: finance (collections + status), maintenance (status distribution + department/worker workload), departments (open vs resolved + pipeline), units (occupancy), residents (balances), visitors (on-premises + by building) | Section 4 |
| Aug 2026 | Business proposal refreshed: placeholder fields filled, market sizing expanded with TAM/SAM/SOM estimates, competitive feature comparison matrix added, security fundamentals documented as a selling point, roadmap updated to reflect current state | Sections 1, 3, 4, 5, 6, 7, 8, 9 |

---

*Prepared with Building OS. All feature descriptions reflect the working
product, not aspirations. Maintained in sync with the product and with
`BUSINESS_PLAN.md`. Financial projections and market sizing are indicative
planning figures, not guarantees.*
