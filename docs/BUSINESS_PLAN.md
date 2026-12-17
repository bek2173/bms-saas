# Building OS - Business Plan

**A SaaS platform for the day-to-day operations of small and mid-sized buildings**

Prepared by: Building OS Team
Date: August 2026
Version: 1.1 (draft)
Confidential
Contact: hello@buildingos.app
Web: buildingos.app

> **Maintenance rule:** this document is kept in sync with the product. Every
> product change updates the relevant sections and is logged in the change log
> at the end of this file. The proposal in `BUSINESS_PROPOSAL.md` follows the
> same rule.

---

## Table of contents

1. Executive summary
2. Company overview
3. Market analysis
4. Competitive analysis
5. Product and service
6. Business model and pricing
7. Go-to-market strategy
8. Marketing and sales plan
9. Operations plan
10. Technology and product roadmap
11. Financial plan
12. Funding request and use of funds
13. Risk analysis and mitigation
14. Team and organization
15. Milestones and timeline
16. Legal and compliance
17. KPIs and reporting
18. Appendices

---

## 1. Executive summary

Building OS is a web-based property management platform built for the
overwhelming majority of buildings that fall between "spreadsheets and group
chat" on one side and "five-figure enterprise software" on the other. It unifies
the three actors in every building, tenants, management, and the teams that do
the work, around one transparent workflow: a tenant reports an issue (with an
optional photo), management routes it to the right team, the team inspects and
files a report, and management closes the loop with a complete audit trail.

The product is fully built and demoable today. It includes a polished marketing
site, a permission-protected management console, role-based accounts, and eight
management modules (dashboard, departments, inquiries, units, residents,
maintenance, finance, visitors), each with search, filters, and CSV export. The
design system is a distinctive petrol-teal management palette, and the codebase
is modern and maintainable (Next.js, TypeScript, Tailwind).

This business plan describes how we take that working product to revenue: a
beachhead of residential buildings and small property management companies, a
per-unit subscription model that makes the entry decision trivial, a phased
roadmap from production hardening to multi-tenancy to white-label scale, and a
financial model that reaches break-even within its first funding round.

**Summary of the ask:** $50,000 to $75,000 in pre-seed funding to fund Phase 1
production hardening, the first pilot cohort, and the first hires (Section 12).
Alternatively, a pilot partnership with a property management company: 3 to 5
buildings at a discounted first-year rate in exchange for a public case study and
product feedback.

---

## 2. Company overview

### 2.1 Mission

Give every building, no matter its size, the operational clarity that
enterprise property software reserves for large portfolios.

### 2.2 Vision

Become the operating system for small and mid-sized buildings: the place where
issues are reported, work is routed, inspections are documented, and money is
collected, in one accountable chain.

### 2.3 Values

1. **Honesty first.** No inflated metrics, no fake reviews, no manufactured
   urgency. Our marketing states real numbers.
2. **Opinionated by design.** We do fewer things well. Every feature maps to a
   real step in a building's day.
3. **Least privilege.** Team members see exactly their work and nothing else.
   Trust is built into the permission model.
4. **Craft.** Detail matters: custom 404 pages, animated charts, a consistent
   palette, accessible interactions.
5. **Customer proof.** We sell what we can demonstrate. The live demo is the
   sales deck.

### 2.4 Company status

- Product: live demo at a development server, deployable to production
- Legal entity: [to be incorporated / existing entity]
- Location: [city, country]
- Team: founder-led, single technical founder today (Section 14)
- Repository: fully version-controlled, push-ready, with business docs kept in sync
- Tests: unit test suite (Vitest) covering the crypto layer and rate limiter

### 2.5 What we are not

We are not an ERP for giant portfolios, not a CRM for sales teams, and not a
horizontal task manager. Those products exist. Building OS owns a narrow,
painful, daily workflow and does it end to end.

---

## 3. Market analysis

### 3.1 The industry

Property management is a large, mature, and surprisingly fragmented industry.
Globally it spans millions of buildings run by owners, resident managers,
management companies, and HOAs. The software layer that serves it splits into
two extremes:

- **Free and ad-hoc tools** (spreadsheets, WhatsApp, paper logs): zero cost,
  zero accountability, zero structure.
- **Enterprise property management suites**: powerful, but priced for hundreds
  of units and implemented over months.

The middle of the market, buildings from roughly 10 to 300 units, is
underserved. These buildings have real operational needs (multiple teams,
dozens of units, resident communication) but cannot justify enterprise budgets
or implementation timelines.

### 3.2 Market sizing (top-down, indicative)

- **TAM (total addressable market):** all small and mid-sized buildings
  globally that employ or contract management, a figure in the tens of millions
  of buildings.
- **SAM (serviceable available market):** buildings in our launch geographies
  with 10 to 300 units, in the low millions.
- **SOM (serviceable obtainable market):** the realistic first three years,
  roughly 300 to 1,000 buildings (Section 11 builds the math).

We deliberately size from the bottom up in Section 11 rather than multiply
large market figures by optimistic adoption rates.

### 3.3 Market segmentation

| Segment | Profile | Fit |
| --- | --- | --- |
| Residential apartment blocks | 10 to 200 units, a building manager, recurring maintenance | Primary beachhead |
| Small management companies | 3 to 20 buildings each, centralized office | High value, multi-building revenue |
| HOAs and strata councils | Volunteer boards, accountability pressure | Strong word-of-mouth |
| Mixed-use and commercial | Shared facilities, visitor control | Secondary, Phase 3 |
| Large property groups | 500+ units, enterprise budgets | Enterprise tier, year 2+ |

### 3.4 Market trends that help us

1. **Tenant expectations have risen.** Renters expect app-like experiences for
   repairs and communication, including photo uploads and reference numbers.
2. **Accountability is a growing requirement.** Insurers, boards, and owners
   increasingly want documented inspection trails.
3. **Visitor and access control gained urgency.** Buildings want proper
   check-in and check-out records, not a paper logbook.
4. **Small business SaaS is normalized.** Owners and managers already pay
   monthly for software elsewhere; per-unit pricing feels familiar.
5. **Rising maintenance costs.** Proving work was done, and doing it in one
   visit with the right context (photos at intake), saves money.

### 3.5 Key unmet needs we address

- A searchable, accountable record of every issue, from report to resolution
- Role separation: teams see their queue, management sees everything
- Structured intake with photos, so teams arrive prepared
- Workload visibility: which team is overloaded, what is unassigned
- A price and setup time that a 60-unit building can actually afford

---

## 4. Competitive analysis

### 4.1 Competitive landscape

| Competitor class | Examples | Strengths | Weaknesses | Our position |
| --- | --- | --- | --- | --- |
| Ad-hoc tools | Spreadsheets, WhatsApp, paper | Free, familiar | No structure, no audit, no roles | We replace them with order |
| Enterprise suites | Large property ERPs | Deep, customizable | Expensive, slow, complex | We are 10x cheaper and live in a day |
| Point solutions | Standalone visitor apps, maintenance apps | Best in niche | Fragmented, no shared workflow | One console, one chain |
| Generic task tools | Horizontal kanban boards | Flexible | Not built for buildings, no tenant intake | We are purpose-built |

### 4.2 Feature comparison matrix

| Capability | Building OS | Spreadsheets / Chat | Enterprise PM Software | Point Solutions |
| --- | --- | --- | --- | --- |
| Tenant inquiry intake (with photos) | Built-in, public form | Manual (phone, email) | Requires module | Separate app |
| Role-based access control (3 roles) | Yes, API-enforced | None | Yes (expensive) | Varies |
| Approval chain (worker -> manager -> admin) | Built-in, configurable | None | Requires customization | None |
| Routine inspections module | Per-department, outcome-tracked | Manual spreadsheet | Yes | Separate app |
| Finance / collections dashboard | Monthly billing + charts | Manual ledger | Yes | Separate tool |
| Visitor check-in with PIN codes | Built-in, no hardware | Paper logbook | Requires hardware | Dedicated app |
| CSV export on every list | One-click, every page | Manual | Requires admin | Varies |
| Setup time | Afternoon | N/A | Months | Days per tool |
| Annual cost (100-unit building) | $2,400 | $0 (high time cost) | $10,000-$50,000+ | $1,000-$5,000 per tool |
| Page-level data visualization | Animated SVG on every module | None | Dashboard only | Varies |
| Multi-building support | Unlimited (Growth tier) | Ad hoc | Yes | Varies |

### 4.3 Security as a differentiator

Building OS ships with a security posture that enterprise property software often adds only in later phases:

- **Tamper-proof sessions** - HMAC-signed cookies; forged or altered cookies are rejected
- **Memory-hard password hashing** - scrypt with per-user salt, constant-time verification
- **Rate limiting** - per-email and per-IP login limits; public inquiry form also rate-limited
- **Crash-safe data writes** - atomic JSON writes via temp-file + rename
- **Security headers** - X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy on every response
- **Zero third-party tracking** - no analytics, no advertising cookies; a selling point for privacy-conscious buildings
- **Dual enforcement** - UI hides what a role cannot use, API rejects unauthorized actions (401/403)

For enterprise buyers, the dual enforcement model provides auditability and least-privilege access from day one, without requiring a separate security add-on.

### 4.4 Competitive moats

1. **The opinionated chain.** The tenant-to-inspection workflow is the product.
   Copying it requires domain understanding, not just features.
2. **The role model.** Least-privilege access matching real building structure
   (admin sees all, teams see their queue) is enforced at the API layer, not
   just hidden in the UI.
3. **Security from day one.** Tamper-proof sessions, rate limiting, and crash-safe writes ship with the demo; enterprise procurement does not need a separate security review to get started.
4. **Data gravity.** Residents, units, balances, visit history, and issue
   history accumulate in one place. Switching costs rise with tenure.
5. **Speed of adoption.** No implementation project. Sign up, add units, go.
6. **Honest brand.** In a market full of inflated claims, a product whose
   landing page shows its real numbers is memorable.

### 4.3 Competitive risks

- A well-funded point solution could broaden into our chain. Mitigation: move
  fast on the pilot cohort and multi-tenancy (Phase 1 and 2), and win the
  beachhead before a competitor thinks the middle market is worth pursuing.
- Enterprise vendors could add a "light" tier. Mitigation: they are structurally
  slow, and our price point is below their incentive to compete.

---

## 5. Product and service

### 5.1 The core workflow (the chain)

Every module exists to support one chain:

```
Tenant reports (with optional photo)
        |
        v
Management routes to the right team
        |
        v
Team inspects and files a report
        |
        v
Management marks resolved
```

Every inquiry carries a full lifecycle: submitted, assigned, inspecting,
report submitted, resolved. Status changes, assignments, and reports form an
audit trail.

### 5.2 Public surface

- **Landing page**: hero with a live dashboard mock, honest stats band, six
  features, how it works, pricing, FAQ, tenant CTA, and a four-column footer
  with privacy and terms. Deliberately company-agnostic (no department
  specifics, because team structures differ per customer).
- **Tenant inquiry form**: report an issue, attach photos (drag and drop,
  client-side resizing), receive a reference id.
- **Legal pages**: privacy policy and terms of service.
- **Custom 404 page**: branded, on-theme.

### 5.3 Management console (sign-in required)

| Module | What it does | Differentiation |
| --- | --- | --- |
| Dashboard | Animated SVG charts: collections area chart, occupancy and inquiry donuts, maintenance bars, activity feed, visitors on-site. Range and building filters. | Motion respects reduced-motion settings; team members get a scoped view |
| Inquiries | Console for the chain: assign teams, dispatch inspectors, file reports, resolve. Department filter, search, CSV export. | The core workflow, fully role-gated |
| Departments | Per-team workload (total / open / resolved) plus the unassigned queue. Super admin can add teams; new teams appear instantly in dropdowns. | Dynamic, data-backed, not hard-coded |
| Units | Floor-by-floor directory with occupancy status. Search, building and type filters, CSV export. | Multi-building ready |
| Residents | Contacts, emergency details, balances. Search, building filter, CSV export, inline editing. | Editing without leaving the list |
| Maintenance | Three-level approval chain: super admin routes to a team, the manager assigns a worker, the worker completes it, the manager approves, the super admin gives final approval. Search, department/status/assignment filters, CSV export. | The full chain, not a ticket list |
| Inspections | Routine per-department checks (fire safety, elevators, plumbing, electrical…) with outcomes, findings, filters, CSV export. | Proof of diligence, per team |
| Finance | Monthly billing, collection progress, payment recording. Search, payment-status and year filters, CSV export. | Visual progress, not just ledgers |
| Visitors | Check-in/out with PIN codes and visit history. Search, on-site and building filters, CSV export. | Access without hardware |

### 5.4 Roles and permissions

- **Super admin**: full access; manages all data; routes work to teams and
  gives the final approval on completed work.
- **Department manager**: scoped dashboard, queue and inspections for their
  team; assigns workers and approves their completed work onward to the super
  admin.
- **Worker**: does the assigned jobs (start work, mark done, file inspection
  reports) and can only act on work assigned to them.

Enforcement is layered: navigation hides what a role cannot use, pages redirect
unpermitted access, and every mutation API rejects unauthorized actions with
401/403. This dual enforcement is a selling point for enterprise prospects.

### 5.5 Service model

- Self-serve onboarding for the Starter tier
- Assisted onboarding for Growth (import units, create teams, train staff)
- Dedicated manager and implementation support for Enterprise

---

## 6. Business model and pricing

### 6.1 Revenue model

Subscription SaaS, priced **per unit per month**. Unit-based pricing is fair
(it scales with the value delivered), simple to communicate, and grows
automatically as a customer's portfolio grows.

### 6.2 Pricing tiers

| Tier | Price | What is included | Target |
| --- | --- | --- | --- |
| Starter | $0, free forever | 1 building, up to 20 units, tenant inquiry form, inquiry tracking | Single small buildings; top-of-funnel |
| Growth | $2 per unit per month | Unlimited buildings and units, inspection reports, collections dashboard, visitor access, priority support | The core paying tier |
| Enterprise | Custom, annual billing | Roles and audit logs, API access, dedicated manager, white-label options | Large groups, management companies |

### 6.3 Unit economics (assumptions stated)

- Average paying building: 60 units (mix of 20-unit Starter upgrades and
  larger Growth sign-ups)
- Growth ARPU per building: 60 x $2 = **$120 per month**
- Gross margin: ~85% (payment fees plus hosting; labor is fixed cost)
- Monthly gross churn: starts at 3%, improves to 1.5% by year 2
- Net revenue retention: target 105%+ once new modules (Section 10) add value
  per unit

**Illustrative LTV:**

- Gross margin per building per month: $120 x 0.85 = $102
- Churn 3% monthly: LTV = $102 / 0.03 = $3,400 per building
- CAC target: below $1,700 (LTV/CAC above 2.0) for paid acquisition channels

### 6.4 Revenue streams

1. Subscription (primary, ~90% of revenue)
2. Enterprise implementation and onboarding fees (one-time)
3. Future: add-on modules (Section 10), white-label licensing to management
   companies

### 6.5 Pricing strategy

- Price is deliberately low for the market. The decision to trial Building OS
  should be trivial; expansion comes from adding buildings, not from raising
  prices.
- Starter tier acts as the marketing engine: a free, genuinely useful product
  that upgrades to Growth at 20 units.
- Enterprise pricing is scoped per deal (units, buildings, modules, support
  level).

---

## 7. Go-to-market strategy

### 7.1 Beachhead

**Residential buildings of 10 to 200 units and small management companies in
[launch geographies].** We win there, document it, then expand to adjacent
segments (HOAs, mixed-use, commercial) in Phase 3.

Why this beachhead:

- Pain is daily and visible (leaks, access, repairs)
- The buyer (building manager) is reachable and often technically underserved
- A single management company can bring 5 to 20 buildings at once
- Success stories in one building spread to neighboring buildings

### 7.2 Channels

1. **Direct outbound**: email and calls to building managers and management
   companies in the launch area; demo-first sales motion
2. **Content and SEO**: "building management software" and problem-led content
   (how to track maintenance requests, visitor logs, inspection trails)
3. **Partnerships**: property management associations, facilities contractors,
   and insurance brokers who see the pain daily
4. **White-label**: management companies reselling Building OS under their own
   brand (Phase 3, highest leverage)
5. **Referrals**: a program for building managers; every new building on an
   existing account is organic expansion

### 7.3 Positioning

- **For building managers**: "Every issue, from report to resolved, in one
  accountable chain."
- **For tenants**: "Report an issue with a photo, get a reference number,
  watch it get fixed."
- **For teams**: "You see only your queue, and you can prove your work."

### 7.4 Sales motion

- **Self-serve** (Starter): sign up, add a building, go
- **Assisted** (Growth): demo call, unit import, team setup, go-live in a day
- **Enterprise**: discovery, security review, implementation plan, dedicated
  manager

---

## 8. Marketing and sales plan

### 8.1 Brand principles

- Honest numbers only (a direct consequence of our values)
- Company-agnostic messaging (teams differ per customer)
- Demonstration over description (the live demo is the primary asset)
- Consistent craft (palette, typography, detail) across every surface

### 8.2 Marketing programs (year 1)

| Program | Goal | Channels | Cost profile |
| --- | --- | --- | --- |
| Content and SEO | Capture problem searches | Blog, guides, templates | Low (founder time) |
| Demo-led outbound | First 20 buildings | Email, calls, LinkedIn | Low |
| Pilot program | Proof and testimonials | Direct outreach | Discounts, not cash |
| Referral program | Organic expansion | In-product and email | Performance-based |
| Launch content | Awareness | Launch post, Product Hunt, local meetups | Low |

### 8.3 Sales funnel (illustrative)

- 100 qualified leads per month at maturity
- 30% take a demo
- 25% of demos convert to a trial
- 50% of trials convert to paid (Starter or Growth)
- Result: roughly 3 to 4 new paying buildings per month at steady state, in
  line with the Year 2 plan

### 8.4 Pricing of marketing honesty

We will not publish fake visitor counts, invented testimonials, or inflated
metrics. Instead the landing page states real product numbers (units,
residents, open issues, collections) from the live demo. In a noisy market,
honesty is our differentiation and our promise.

---

## 9. Operations plan

### 9.1 Day-to-day operations

- **Product**: continuous delivery; small releases several times a week
- **Support**: email-first; same-day response target during business hours in
  launch geography; SLAs per tier (Growth priority, Enterprise dedicated)
- **Data**: automated backups once production database is live (Phase 1);
  restore drills quarterly
- **Monitoring**: uptime and error tracking from Phase 1

### 9.2 Onboarding operations

1. Building setup (name, address, units)
2. Unit import (CSV or template)
3. Team creation (names, roles, credentials)
4. Staff training (30-minute walkthrough)
5. Tenant communication (share the report form link)

### 9.3 Support tiers

| Tier | Response target | Channel |
| --- | --- | --- |
| Starter | 2 business days | Email |
| Growth | Same business day | Email, priority queue |
| Enterprise | 4 hours, dedicated manager | Email, phone, Slack |

### 9.4 Internal tools

- Issue tracker for product feedback
- Shared metrics dashboard (Section 17)
- CRM for pipeline (from Phase 2)

---

## 10. Technology and product roadmap

### 10.1 Current state

- Next.js (App Router), React, TypeScript, Tailwind, pnpm
- JSON-file data layer with typed route handlers (zero infrastructure, perfect
  for demo; designed to be swapped)
- Signed session cookies for authentication
- Dependency-free SVG charts with CSS animation and reduced-motion support
- Inline SVG icon set, token-driven theming

### 10.2 Phase 1 - Production hardening (weeks 1 to 12)

- **Database**: migrate JSON store to Postgres with Prisma, migrations, backups
- **Auth**: password hashing, password reset, email verification
- **Multi-tenancy**: isolate data per customer building/company
- **Billing**: Stripe integration for the Growth tier
- **Email**: notifications at each chain step (tenant, management, team)
- **Hosting**: managed platform, CDN, monitoring, error tracking
- **Security**: rate limiting, audit logging for admin actions

### 10.3 Phase 2 - First customers (months 2 to 4)

- Onboard 3 pilot buildings; monthly feedback loop with a public feature
  requests board
- Building setup and unit import flows
- Invoice generation and payment links
- Public launch of paid Growth tier

### 10.4 Phase 3 - Growth (months 4 to 12)

- Tenant mobile experience (PWA): status updates, follow-ups, announcements
- Tenant communication module (announcements, in-app chat)
- Work orders module for recurring maintenance
- White-label packaging for management companies
- Referral program; case studies from real pilot customers

### 10.5 Phase 4 - Scale (year 2)

- Public API for third-party integrations (smart locks, sensors, accounting)
- Multi-language support
- Self-serve enterprise onboarding
- SOC 2 readiness for enterprise procurement

### 10.6 Architecture principles

- Modules stay data-driven (teams are records, not code), so every customer's
  structure works without customization
- Everything exportable (CSV on every list) to reduce switching anxiety
- Token-driven design keeps theming cheap for white-label
- Performance budgets: pages under 1.5 seconds on mid-range connections

---

## 11. Financial plan

### 11.1 Planning assumptions

- Pricing: Starter free, Growth $2/unit/month, Enterprise custom (Section 6)
- Average paying building: 60 units, $120 MRR
- Gross margin: 85%
- Monthly churn: 3% in year 1, improving to 1.5%
- Acquisition: blended CAC below $1,700 per building at maturity
- Team: founder + 1 support hire (month 6) + 1 sales hire (month 9)

### 11.2 Five-year projection (planning figures)

| Metric | Y1 | Y2 | Y3 | Y4 | Y5 |
| --- | --- | --- | --- | --- | --- |
| Buildings | 20 | 100 | 300 | 700 | 1,400 |
| Units under management | 1,500 | 8,000 | 25,000 | 60,000 | 130,000 |
| Monthly recurring revenue | $3,000 | $16,000 | $50,000 | $120,000 | $260,000 |
| Annual recurring revenue | $36k | $192k | $600k | $1.44M | $3.12M |
| Gross margin % | 85% | 85% | 86% | 87% | 88% |
| Operating expenses | $120k | $180k | $320k | $600k | $1.0M |
| Net result | -$90k | -$17k | +$196k | +$653k | +$1.7M |

*Replace with your own model. These figures assume the funding in Section 12,
two hires in year 1, and the churn assumptions above.*

### 11.3 Sensitivity analysis (Year 2)

| Scenario | Buildings | Units | MRR | ARR | Net result |
| --- | --- | --- | --- | --- | --- |
| Base case | 100 | 8,000 | $16,000 | $192k | -$17k |
| Optimistic (2x adoption) | 180 | 14,000 | $28,000 | $336k | +$85k |
| Conservative (half adoption) | 55 | 4,400 | $8,800 | $106k | -$75k |
| High churn (5% monthly) | 75 | 6,000 | $12,000 | $144k | -$55k |
| Price sensitivity ($3/unit) | 80 | 6,400 | $19,200 | $230k | +$15k |

The model is resilient: even in the conservative scenario, annual loss is manageable with the planned runway. The break-even point is reachable under the base case by month 24.

### 11.4 Unit economics detail

| Metric | Year 1 | Year 2 | Year 3 |
| --- | --- | --- | --- |
| Average building size | 60 units | 65 units | 75 units |
| Growth ARPU / building | $120/mo | $130/mo | $150/mo |
| Gross margin | 85% | 85% | 86% |
| CAC payback (months) | 14 | 11 | 9 |
| LTV (at 3% churn) | $3,400 | $3,700 | $4,300 |
| LTV / CAC ratio | 2.0x | 2.5x | 3.2x |
| Net revenue retention | 100% | 105% | 110% |

As modules expand (add-ons in Phase 3), ARPU per building grows while CAC declines through referrals and case studies, improving the ratio over time.

### 11.5 Cost structure

**Fixed costs:** hosting, payment processing, domain and email tooling, legal,
accounting, CRM.

**Variable costs:** Stripe fees (~2.9% + 30 cents per transaction), per-unit
infrastructure (negligible), referral payouts.

**Labor:** founder salary (deferred or at market), support hire, sales hire.

### 11.6 Break-even analysis

- Break-even MRR = monthly fixed costs / gross margin
- With fixed costs around $15,000 per month in year 2 (two hires + tools),
  break-even MRR is about $17,600, reached near the end of year 2 in the
  projection above
- The model is deliberately lean: the founder can operate with minimal burn
  until product-market fit is demonstrated by the pilot cohort
- Break-even sensitivity: at 5% monthly churn, break-even shifts to month 30;
  at $3/unit pricing, it accelerates to month 18

### 11.7 Cash flow plan

- Pre-seed/seed funding covers 18 months of runway through year 2 break-even
- Monthly cash reconciliation from month 6 onward (Section 17 reporting)
- Re-investment priority: production reliability first, then sales capacity,
  then module expansion

---

## 12. Funding request and use of funds

### 12.1 The ask

We are seeking **$50,000 to $75,000** in **pre-seed investment** (or a pilot partnership with a property management company) to execute Phases 1 and 2 and reach break-even within 24 months.

### 12.2 Use of funds (illustrative)

| Use | Share | Notes |
| --- | --- | --- |
| Production hardening (Phase 1) | 30% | Database, auth, multi-tenancy, billing, hosting |
| Pilot program and onboarding | 20% | Free/discounted pilots, onboarding flow |
| First hires | 30% | Support (month 6), sales (month 9) |
| Marketing and sales | 15% | Outbound, content, referrals |
| Operating reserve | 5% | Buffer |

### 12.3 What investors receive

- A working, demoable product (not a slide deck)
- A defined milestone plan with transparent reporting (Section 17)
- A lean team with a demonstrated ability to ship end to end
- Honest metrics, by policy

### 12.4 Alternative structures

For a pilot/partnership route (no equity): a discounted first-year contract in
exchange for a public case study and product feedback. See the accompanying
business proposal for this path.

---

## 13. Risk analysis and mitigation

### 13.1 Risk register

| # | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| 1 | Slow adoption in the middle market | Medium | High | Free Starter tier, pilot cohort, demo-led sales |
| 2 | Customer churn | Medium | High | Email alerts, tenant mobile experience, check-in calls, modules that raise value per unit |
| 3 | Competitor enters the niche | Medium | Medium | Speed in Phases 1 to 2, white-label lock-in, honest brand |
| 4 | Reliability issues undermine trust | Low | High | Production database, backups, monitoring from Phase 1 |
| 5 | Feature creep dilutes the product | Medium | Medium | Every module maps to a paid tier; opinionated roadmap |
| 6 | Data migration friction | Medium | Medium | CSV export everywhere, simple import, assisted onboarding |
| 7 | Payment and billing complexity | Low | Medium | Stripe from Phase 1; standard SaaS billing patterns |
| 8 | Security incident | Low | High | Least-privilege roles, rate limiting, audit logs, SOC 2 readiness |

### 13.2 Key dependencies

- Production database and hosting vendor (Phase 1)
- Payment processor (Stripe)
- Pilot customers for feedback (Phase 2)
- Email delivery provider for notifications

### 13.3 Contingencies

- If pilots reveal a different beachhead (e.g., HOAs convert faster), the
  module roadmap flexes; the chain stays the core
- If churn exceeds model, we slow paid acquisition and lean on referrals until
  retention improves
- If funding is delayed, the product remains operational on the free tier
  with minimal burn

---

## 14. Team and organization

### 14.1 Current team

- **Founder (product and engineering)**: builds and maintains the entire
  product today, end to end (Next.js, TypeScript, data layer, design system)

### 14.2 Hiring plan

| Role | When | Focus |
| --- | --- | --- |
| Customer support and onboarding | Month 6 (Phase 2) | Pilot success, support, onboarding |
| Sales and partnerships | Month 9 | Outbound, white-label deals |
| Second engineer | Year 2 | API, integrations, scale |

### 14.3 Advisory

- Property management practitioner (product validation)
- SaaS founder (pricing and GTM)
- Legal counsel (terms, privacy, contracts)

### 14.4 Organization principles

- Small team, high leverage: fewer than 10 people until $500k ARR
- Everyone talks to customers monthly
- Decisions recorded in writing; metrics shared openly (Section 17)

---

## 15. Milestones and timeline

| Milestone | Target | Exit criterion |
| --- | --- | --- |
| M1: Production database live | Month 1 | Data migrated, backups running |
| M2: Auth and multi-tenancy | Month 2 | New building onboards in isolation |
| M3: Stripe billing live | Month 3 | First paid Growth subscription |
| M4: Three pilot buildings live | Month 4 | Pilots using the chain weekly |
| M5: Public Growth launch | Month 4 | Self-serve signup for paid tier |
| M6: Referral program live | Month 6 | First referred building |
| M7: Tenant mobile experience | Month 8 | Tenants get status updates |
| M8: First white-label deal | Month 12 | Signed management company |
| M9: Break-even | Month 24 | MRR covers fixed costs |
| M10: SOC 2 readiness | Year 2 | Enterprise procurement opens |

---

## 16. Legal and compliance

### 16.1 Already in place

- Privacy policy and terms of service published on the site
- Zero third-party tracking; no analytics scripts, no advertising cookies
- Resident data (names, phones, balances) is access-controlled at the API layer;
  only the super admin and relevant department staff can view it

### 16.2 To establish (Phase 1)

- Data processing agreement (DPA) for customer data
- GDPR/CCPA-compliant data handling: export and deletion paths for resident
  data (CSV export already exists on every list; deletion API is built)
- Cookie and tracking policy (we currently use no third-party tracking; keep it
  that way)
- Incorporate legal entity in the launch jurisdiction

### 16.3 Later (Phase 4)

- SOC 2 Type I, then Type II, for enterprise procurement
- Audit log retention policy (admin actions are already tracked per-request in
  the maintenance and inquiry chains)
- Vendor review for hosting, payments, email
- Penetration testing by an independent firm before enterprise sales

---

## 17. KPIs and reporting

### 17.1 Product and growth metrics

| Metric | Target (mature) |
| --- | --- |
| Monthly recurring revenue (MRR) | Per Section 11 |
| Annual recurring revenue (ARR) | Per Section 11 |
| Net revenue retention | 105%+ |
| Monthly gross churn | Below 1.5% |
| CAC payback | Under 12 months |
| Activation (building with an inquiry within 14 days) | 70%+ |
| Time to first resolved issue | Under 7 days |
| Weekly active buildings | 60%+ of customers |
| NPS | 40+ |

### 17.2 Reporting cadence

- Monthly: MRR, churn, activations, support load (board)
- Quarterly: full review vs. plan, roadmap adjustments
- Annual: business plan refresh, next-year budget

---

## 18. Appendices

### 18.1 Glossary

- **Chain**: the report-to-resolve workflow
- **Unit**: a rentable/sellable space; the pricing unit
- **Team**: a work group (plumbing, electrical, security, and so on); teams are
  data, not code
- **MRR/ARR**: monthly/annual recurring revenue
- **CAC/LTV**: customer acquisition cost / lifetime value
- **White-label**: a customer selling Building OS under their own brand

### 18.2 Assumptions log

Every planning figure in this document (unit counts, churn, CAC, conversion
rates, financial projections) is an assumption to be replaced with real data as
pilots and paid customers produce it. The first refresh of this log happens at
M4 (pilot cohort review).

### 18.3 Demo credentials

- Super admin: admin@buildingos.app / admin123
- Team member example: plumbing@buildingos.app / plumbing123 (one per team)

### 18.4 Related documents

- Business proposal (one-page-ready summary and the ask)
- Pilot onboarding playbook (once drafted)

### 18.5 Change log

Every product change that affects this plan is recorded here, with the
sections it touched.

| Date | Change | Sections updated |
| --- | --- | --- |
| Aug 2026 | Initial business plan created | All |
| Aug 2026 | Fixed React hydration error on the landing page scroll-reveal component (server and client now render identical initial state; reduced-motion handled in CSS) | None (bug fix, no business impact) |
| Aug 2026 | Repo consolidated so it is push-ready: business docs moved into `docs/`, stale root scaffolding removed | Section 18.4 |
| Aug 2026 | Data layer moved to TanStack Query; every list page and the dashboard fetch live and update without reloads | Sections 5, 9, 10.6 |
| Aug 2026 | Department members are real, manageable users (super admin can view/add/edit/delete members); delete added everywhere | Sections 5.4, 10.3 |
| Aug 2026 | Dashboard charts fully data-driven with richer seed data; landing page stats derive from live data | Sections 5.3, 9.1 |
| Aug 2026 | Landing page upgraded with custom on-brand illustration assets and 3D interactions (tilt cards, perspective hero mock with parallax and floating badges) | Sections 5.3, 9.1 |
| Aug 2026 | Security hardening: HMAC-signed sessions, scrypt password hashing, rate limiting (login + inquiry form), security headers, atomic JSON writes, photos on disk, first Vitest unit tests | Sections 5.3, 10.3, 18.3 |
| Aug 2026 | Maintenance completion + approval loop (technician marks done with note, management approves/reopens, dashboard alert), department-scoped maintenance for team members, detail view modals everywhere, password show/hide | Sections 5.3, 5.4 |
| Aug 2026 | "Reset filters" button on every list page and the dashboard; profile photos for residents and department members (upload, display, sidebar avatar); member edit reveals current password (admin-only) and requires typing a new password twice; add-unit form supports creating a new building | Sections 5.3, 5.4 |
| Aug 2026 | Three-role approval chain (super admin → department manager → worker): managers assign workers and approve their completed work; the super admin gives final approval; workers act only on their own assignments. Tenant report form adds an optional department suggestion; new routine **Inspection reports** module per department | Sections 5.3, 5.4, 5.5 |
| Aug 2026 | Page-level animated charts on every module: finance (collections + collection status), maintenance (status distribution + department/worker workload), departments (open vs resolved + inquiry pipeline), units (occupancy), residents (balance status), visitors (on-premises + by building) | Sections 5.3, 9.1 |
| Aug 2026 | Business plan refreshed: placeholder fields filled ($50k-$75k ask), security/compliance section expanded (GDPR, pen testing), competitive feature comparison matrix added, security as a differentiator documented, financial projections expanded with sensitivity analysis and unit economics detail, change log updated | Sections 1, 2, 4, 11, 12, 16 |

---

*Prepared with Building OS. Product descriptions reflect the working product.
Financial projections and market sizing are indicative planning figures, not
guarantees. Maintained in sync with the product and with
`BUSINESS_PROPOSAL.md`.*
