import Link from "next/link";
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckIcon,
  DollarIcon,
  FileTextIcon,
  HomeIcon,
  InboxIcon,
  ShieldIcon,
  UsersIcon,
  ZapIcon,
  CameraIcon,
  LayersIcon,
} from "@/components/icons";
import AnimeReveal, { StaggerReveal } from "@/components/anime-reveal";
import { AnimatedStatBand } from "@/components/animated-counter";
import HeroMock from "@/components/hero-mock";
import HeroEntrance from "@/components/hero-entrance";
import HeroParticles from "@/components/hero-particles";
import FeatureShowcase from "@/components/feature-showcase";
import TimelineSteps from "@/components/timeline-steps";
import TiltCard from "@/components/tilt-card";
import ScrollProgress from "@/components/scroll-progress";
import ComparisonSection from "@/components/comparison-section";
import {
  CornerTower,
  FacadeTower,
  WireCube,
  WirePyramid,
  WireRing,
} from "@/components/building-art";
import {
  getFinanceRecords,
  getInquiries,
  getResidents,
  getUnits,
} from "@/lib/db";
import type { FinanceRecord } from "@/lib/types";

/* ─── Data ───────────────────────────────────────────────────────────── */

interface Stats {
  units: number;
  residents: number;
  openIssues: number;
  collected: number;
  occupied: number;
  vacant: number;
}

export default function LandingPage() {
  const units = getUnits();
  const residents = getResidents();
  const inquiries = getInquiries();
  const finance = getFinanceRecords();

  const openIssues = inquiries.filter((i) => i.status !== "resolved").length;
  const collected = finance.reduce((s, r) => s + r.paidAmount, 0);
  const occupied = residents.filter((r) =>
    units.some((u) => u.id === r.unitId)
  ).length;

  const stats: Stats = {
    units: units.length,
    residents: residents.length,
    openIssues,
    collected,
    occupied,
    vacant: units.length - occupied,
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <ScrollProgress />
      <AnnouncementBar />
      <LandingHeader />
      <main>
        <HeroEntrance>
          <Hero stats={stats} finance={finance} />
        </HeroEntrance>
        <StatsBand stats={stats} />
        <ProblemSection />
        <ComparisonBand />
        <Features />
        <HowItWorks />
        <TrustSection />
        <Pricing />
        <Faq />
        <TenantCta />
      </main>
      <LandingFooter />
    </div>
  );
}

/* ─── Announcement Bar ──────────────────────────────────────────────── */

function AnnouncementBar() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-xs font-medium text-cyan-100">
      <span className="inline-flex items-center gap-2">
        <ZapIcon width={12} height={12} className="text-gold-light" />
        New: tenants can attach photos when reporting an issue. See it live in
        the{" "}
        <Link
          href="/app"
          className="text-gold-light underline underline-offset-2 hover:text-white"
        >
          management console
        </Link>
      </span>
    </div>
  );
}

/* ─── Header ────────────────────────────────────────────────────────── */

function LandingHeader() {
  return (
    <header className="sticky top-[3px] z-20 border-b border-stone-soft bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-strong text-white shadow-lg shadow-gold/30">
            <BuildingIcon width={18} height={18} />
          </span>
          <span className="text-base font-bold tracking-tight text-ink">
            Building OS
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-taupe md:flex">
          <a href="#features" className="transition-colors hover:text-ink">
            Features
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-ink">
            How it works
          </a>
          <a href="#pricing" className="transition-colors hover:text-ink">
            Pricing
          </a>
          <a href="#faq" className="transition-colors hover:text-ink">
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/inquiry"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-taupe transition-colors hover:text-ink sm:block"
          >
            Report an issue
          </Link>
          <Link
            href="/login"
            className="hidden rounded-lg border border-stone-soft px-3 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/app"
            className="rounded-lg bg-gradient-to-b from-gold to-gold-strong px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-gold-strong/30 transition-all hover:brightness-110"
          >
            Open dashboard
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ─── Hero ──────────────────────────────────────────────────────────── */

function Hero({ stats, finance }: { stats: Stats; finance: FinanceRecord[] }) {
  return (
    <section className="relative overflow-hidden bg-ink">
      {/* Layered background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(720px 360px at 12% -8%, rgba(14,116,144,0.5), transparent 70%), radial-gradient(560px 340px at 88% 10%, rgba(34,197,94,0.3), transparent 70%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-light/60 to-transparent" />

      <HeroParticles />

      {/* Floating 3D building art */}
      <div
        className="pointer-events-none absolute left-[max(1rem,calc(50%-36rem))] top-24 hidden w-72 rotate-y-[24deg] lg:block"
        aria-hidden
      >
        <div className="animate-float-3d">
          <FacadeTower className="h-auto w-full drop-shadow-2xl drop-shadow-black/50" />
        </div>
      </div>
      <div
        className="pointer-events-none absolute right-[max(1rem,calc(50%-36rem))] top-40 hidden w-60 rotate-y-[-22deg] rotate-z-[3deg] lg:block"
        aria-hidden
      >
        <div className="animate-float-3d [animation-delay:1.6s]">
          <CornerTower className="h-auto w-full drop-shadow-2xl drop-shadow-black/50" />
        </div>
      </div>

      {/* Wireframe shapes */}
      <div className="animate-spin-slow pointer-events-none absolute left-10 top-20 hidden h-28 w-28 text-cyan-300/25 md:block" aria-hidden>
        <WireCube className="h-full w-full" />
      </div>
      <div className="animate-spin-slow-reverse pointer-events-none absolute bottom-20 right-12 hidden h-24 w-24 text-emerald-300/20 md:block" aria-hidden>
        <WireRing className="h-full w-full" />
      </div>
      <div className="animate-spin-slow pointer-events-none absolute left-1/2 top-8 hidden h-16 w-16 -translate-x-[27rem] text-cyan-200/25 md:block" aria-hidden>
        <WirePyramid className="h-full w-full" />
      </div>

      {/* Hero content */}
      <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 text-center">
        <span className="hero-reveal inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-semibold text-gold-light">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-light opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-light" />
          </span>
          Property management for buildings of every size
        </span>

        <h1 className="hero-reveal mx-auto mt-6 max-w-4xl text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Run your building like a{" "}
          <span className="bg-gradient-to-r from-gold-light to-emerald-light bg-clip-text text-transparent">
            well-managed operation
          </span>
          .
        </h1>

        <p className="hero-reveal mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400 sm:text-xl">
          One console for <strong className="text-slate-200">tenants</strong>,{" "}
          <strong className="text-slate-200">management</strong>, and{" "}
          <strong className="text-slate-200">inspectors</strong>. Tenants
          report issues with photos, you route each one to the right team, and
          inspections close the loop.
        </p>

        <div className="hero-reveal mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/app"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-gold to-gold-strong px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-gold-strong/40 transition-all hover:brightness-110"
          >
            Explore the live demo
            <ArrowRightIcon
              width={16}
              height={16}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <Link
            href="/inquiry"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-gold-light/60 hover:bg-white/5"
          >
            I&apos;m a tenant: report an issue
          </Link>
        </div>

        <p className="hero-reveal mt-4 text-xs text-slate-500">
          Free for your first building. No card required.
        </p>

        <div className="hero-mock">
          <HeroMock stats={stats} finance={finance} />
        </div>
      </div>
    </section>
  );
}

/* ─── Stats Band ────────────────────────────────────────────────────── */

function StatsBand({ stats }: { stats: Stats }) {
  const items = [
    { label: "Units managed", value: stats.units, prefix: "", suffix: "" },
    { label: "Residents", value: stats.residents, prefix: "", suffix: "" },
    { label: "Open issues", value: stats.openIssues, prefix: "", suffix: "" },
    {
      label: "Collected",
      value: Math.round(stats.collected / 1000),
      prefix: "$",
      suffix: "k",
    },
  ];
  return (
    <section className="border-b border-stone-soft bg-white">
      <AnimatedStatBand
        items={items}
        className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 px-6 py-12 sm:grid-cols-4 sm:divide-x sm:divide-stone-soft"
      />
    </section>
  );
}

/* ─── Problem Section ──────────────────────────────────────────────── */

function ProblemSection() {
  const problems = [
    {
      icon: <span className="text-2xl">📋</span>,
      text: "Spreadsheets and sticky notes don't scale beyond one building.",
    },
    {
      icon: <span className="text-2xl">🔄</span>,
      text: "Tenant requests get lost between WhatsApp, email, and phone calls.",
    },
    {
      icon: <span className="text-2xl">🔍</span>,
      text: "No visibility into what's been fixed, what's pending, or who's responsible.",
    },
  ];

  return (
    <section className="bg-white border-b border-stone-soft">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <AnimeReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-rose-500">
              The problem
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Managing a building shouldn&apos;t feel like herding cats
            </h2>
            <p className="mt-4 text-base leading-relaxed text-taupe">
              Most property managers juggle spreadsheets, WhatsApp groups, and
              paper forms. Requests slip through cracks. Inspections are
              inconsistent. Nobody knows the full picture.
            </p>
          </div>
        </AnimeReveal>

        <StaggerReveal
          className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"
          staggerDelay={150}
        >
          {problems.map((p, i) => (
            <div
              key={i}
              className="stagger-item flex items-start gap-4 rounded-2xl border border-rose-100 bg-rose-50/50 p-6"
            >
              <span className="shrink-0 text-2xl">{p.icon}</span>
              <p className="text-sm font-medium leading-relaxed text-ink">
                {p.text}
              </p>
            </div>
          ))}
        </StaggerReveal>
      </div>
    </section>
  );
}

/* ─── Comparison Section ───────────────────────────────────────────── */

function ComparisonBand() {
  return (
    <section className="bg-sand/60 border-b border-stone-soft">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <AnimeReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-strong">
              Before vs. After
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              See the difference
            </h2>
            <p className="mt-4 text-base leading-relaxed text-taupe">
              Property management without a system versus property management
              with Building OS.
            </p>
          </div>
        </AnimeReveal>

        <div className="mt-12">
          <ComparisonSection />
        </div>
      </div>
    </section>
  );
}

/* ─── Features ──────────────────────────────────────────────────────── */

function Features() {
  const features = [
    {
      icon: <InboxIcon width={20} height={20} />,
      title: "Inquiry chain",
      text: "Tenant reports land in the console and move from intake → inspection → filed report, with a full audit trail.",
      accent: "bg-cyan-50 text-cyan-700",
      details: [
        "Tenants submit via a web form — no app install needed",
        "Each inquiry gets a unique reference number for follow-ups",
        "Full history: who handled it, what was done, when it was resolved",
        "Search and filter by status, department, date, or keyword",
        "Export to CSV for compliance records",
      ],
      visual: (
        <div className="flex items-center gap-2 p-3">
          <div className="h-2 w-2 rounded-full bg-gold-light animate-pulse" />
          <div className="h-2 flex-1 rounded bg-ink/10" />
          <svg width="16" height="16" viewBox="0 0 16 16" className="text-taupe/40">
            <path d="M4 8h8M9 5l3 3-3 3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </svg>
          <div className="h-2 w-2 rounded-full bg-emerald-light" />
          <div className="h-2 flex-1 rounded bg-ink/10" />
          <svg width="16" height="16" viewBox="0 0 16 16" className="text-taupe/40">
            <path d="M4 8h8M9 5l3 3-3 3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </svg>
          <div className="h-2 w-2 rounded-full bg-emerald-deep" />
          <div className="h-2 w-8 rounded bg-emerald-deep/20" />
        </div>
      ),
    },
    {
      icon: <UsersIcon width={20} height={20} />,
      title: "Smart routing",
      text: "Assign each issue to the right department — plumbing, electrical, security — and track workload across your team.",
      accent: "bg-teal-50 text-teal-700",
      details: [
        "Create custom departments to match your team structure",
        "Workers only see issues assigned to their department",
        "Manager dashboards show each team's open vs. resolved count",
        "Re-assign with one click if the wrong department was picked",
        "Track who's overloaded and who has capacity",
      ],
      visual: (
        <div className="flex items-center justify-center gap-3 p-3">
          {["🔧", "⚡", "🛡️"].map((e, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-lg">{e}</span>
              <div className="h-1.5 w-10 rounded-full bg-ink/10">
                <div
                  className="h-full rounded-full bg-teal-500"
                  style={{ width: `${[70, 45, 90][i]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      icon: <CameraIcon width={20} height={20} />,
      title: "Photo reports",
      text: "Tenants attach photos so the team knows exactly what to expect before anyone sets foot in the unit.",
      accent: "bg-sky-50 text-sky-700",
      details: [
        "Tenants can attach multiple photos per report",
        "Photos are visible to management and the assigned team",
        "Helps diagnose the issue before scheduling a visit",
        "No size limits — upload from any device",
        "Photos stored securely with the inquiry record",
      ],
      visual: (
        <div className="flex items-center justify-center gap-2 p-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-12 w-12 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center"
            >
              <CameraIcon width={14} height={14} className="text-sky-500" />
            </div>
          ))}
        </div>
      ),
    },
    {
      icon: <HomeIcon width={20} height={20} />,
      title: "Units & residents",
      text: "A floor-by-floor directory with occupancy status, move-in/move-out timelines, and resident profiles.",
      accent: "bg-slate-100 text-slate-700",
      details: [
        "Organize units by floor, building, or custom grouping",
        "See at a glance which units are occupied vs. vacant",
        "Move-in and move-out dates tracked automatically",
        "Resident profiles with contact info and unit history",
        "Quick-link from unit to related inquiries and maintenance",
      ],
      visual: (
        <div className="grid grid-cols-4 gap-1 p-3">
          {[1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0].map((occupied, i) => (
            <div
              key={i}
              className={`h-4 rounded-sm ${occupied ? "bg-emerald-deep/30" : "bg-rose-100"}`}
              title={occupied ? "Occupied" : "Vacant"}
            />
          ))}
        </div>
      ),
    },
    {
      icon: <DollarIcon width={20} height={20} />,
      title: "Collections dashboard",
      text: "Monthly billing charts show what's due, collected, and outstanding — with CSV export for accounting.",
      accent: "bg-emerald-50 text-emerald-700",
      details: [
        "Add billing months with rent and utility breakdowns",
        "Record partial or full payments against each month",
        "Visual charts: collections over time + payment status donut",
        "Filter by paid, partial, or unpaid status",
        "One-click CSV export for your accountant",
      ],
      visual: (
        <div className="flex items-end justify-center gap-1.5 p-3 h-full">
          {[40, 55, 35, 70, 85, 60].map((h, i) => (
            <div
              key={i}
              className="w-5 rounded-t bg-emerald-deep/40"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      ),
    },
    {
      icon: <CheckIcon width={20} height={20} />,
      title: "Inspection checklists",
      text: "Inspectors walk through rooms checking plumbing, electrical, HVAC, security, and IT — management sees the full status.",
      accent: "bg-cyan-50 text-cyan-700",
      details: [
        "Create checklists for any room — daily, weekly, or monthly",
        "Departments: plumbing, electrical, mechanical, security, IT",
        "Mark each department as pass, fail, needs attention, or N/A",
        "Failed items can include photo evidence automatically",
        "Management dashboard shows completion rates across all rooms",
      ],
      visual: (
        <div className="flex items-center gap-3 p-3">
          {["Plumbing", "Electrical", "Security"].map((dept, i) => (
            <div key={i} className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[10px] font-medium text-ink border border-stone-soft">
              <div className={`h-1.5 w-1.5 rounded-full ${i === 2 ? "bg-emerald-deep" : i === 1 ? "bg-amber-400" : "bg-emerald-deep"}`} />
              {dept}
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-24">
      <AnimeReveal>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-strong">
            Features
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Everything a management team needs
          </h2>
          <p className="mt-4 text-base leading-relaxed text-taupe">
            Built for the day-to-day of running a building: track issues, teams,
            and money from one console.
          </p>
        </div>
      </AnimeReveal>

      <div className="mt-14">
        <FeatureShowcase features={features} />
      </div>
    </section>
  );
}

/* ─── How It Works ──────────────────────────────────────────────────── */

function HowItWorks() {
  const steps = [
    {
      icon: <FileTextIcon width={20} height={20} />,
      step: 1,
      title: "Tenant reports the issue",
      text: "A resident opens the form, describes the problem in plain language, and can attach photos. They instantly get a reference number — no more wondering if anyone received their request.",
      visual: (
        <div className="flex flex-col gap-2 p-4">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-gold/20" />
            <div className="h-2 flex-1 rounded bg-ink/10" />
          </div>
          <div className="ml-7 flex gap-2">
            <div className="h-8 w-8 rounded bg-sky-100 flex items-center justify-center">
              <CameraIcon width={10} height={10} className="text-sky-500" />
            </div>
            <div className="h-8 w-8 rounded bg-sky-100 flex items-center justify-center">
              <CameraIcon width={10} height={10} className="text-sky-500" />
            </div>
          </div>
          <div className="ml-7 h-2 w-32 rounded bg-emerald-deep/20" />
        </div>
      ),
    },
    {
      icon: <InboxIcon width={20} height={20} />,
      step: 2,
      title: "You route it to the right team",
      text: "The inquiry lands in the console. You pick the department — plumbing, electrical, security — assign a worker, and track their workload. Nothing falls through the cracks.",
      visual: (
        <div className="flex items-center justify-center gap-4 p-4">
          <div className="h-8 w-8 rounded-full bg-gold/20" />
          <svg width="24" height="24" viewBox="0 0 24 24" className="text-gold">
            <path d="M5 12h14M15 7l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="flex flex-col gap-1">
            <div className="h-6 w-20 rounded bg-teal-100 text-[8px] flex items-center justify-center text-teal-700 font-medium">Plumbing</div>
            <div className="h-6 w-20 rounded bg-sky-100 text-[8px] flex items-center justify-center text-sky-700 font-medium">Electrical</div>
          </div>
        </div>
      ),
    },
    {
      icon: <ShieldIcon width={20} height={20} />,
      step: 3,
      title: "Inspection closes the loop",
      text: "After the fix, the team files a report with findings and outcome. Management sees the full picture — what was done, what it cost, and whether it passed. The issue is marked resolved.",
      visual: (
        <div className="flex items-center justify-center gap-3 p-4">
          <div className="flex flex-col gap-1">
            <div className="h-2 w-16 rounded bg-ink/10" />
            <div className="h-2 w-12 rounded bg-ink/10" />
          </div>
          <svg width="20" height="20" viewBox="0 0 20 20" className="text-emerald-deep">
            <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M6 10l3 3 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-deep">Resolved</div>
        </div>
      ),
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-24 bg-sand/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <AnimeReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-strong">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              One chain, three players
            </h2>
            <p className="mt-4 text-base leading-relaxed text-taupe">
              Every issue follows the same transparent path from report to
              resolution. No more guessing who&apos;s doing what.
            </p>
          </div>
        </AnimeReveal>

        <div className="mt-14">
          <TimelineSteps steps={steps} />
        </div>
      </div>
    </section>
  );
}

/* ─── Trust Section ─────────────────────────────────────────────────── */

function TrustSection() {
  const points = [
    {
      icon: <ShieldIcon width={20} height={20} />,
      title: "Security from day one",
      text: "HMAC sessions, scrypt password hashing, rate limiting, and security headers — built in, not bolted on.",
    },
    {
      icon: <ZapIcon width={20} height={20} />,
      title: "Zero tracking, zero ads",
      text: "No analytics scripts, no third-party trackers. Your tenants' data stays yours.",
    },
    {
      icon: <LayersIcon width={20} height={20} />,
      title: "Multi-tenant by design",
      text: "Each building is fully isolated. Departments, units, residents — all scoped to one property.",
    },
  ];

  return (
    <section className="border-y border-stone-soft bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <AnimeReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-strong">
              Why Building OS
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Built for how property teams actually work
            </h2>
          </div>
        </AnimeReveal>

        <StaggerReveal
          className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"
          staggerDelay={120}
        >
          {points.map((p) => (
            <div
              key={p.title}
              className="stagger-item rounded-2xl border border-stone-soft bg-cream/50 p-6 text-center"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10 text-gold-strong">
                {p.icon}
              </span>
              <h3 className="mt-4 font-semibold text-ink">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-taupe">
                {p.text}
              </p>
            </div>
          ))}
        </StaggerReveal>
      </div>
    </section>
  );
}

/* ─── Pricing ───────────────────────────────────────────────────────── */

function Pricing() {
  const tiers = [
    {
      name: "Starter",
      price: "$0",
      period: "free forever",
      blurb: "For a single building getting organized.",
      features: [
        "1 building, up to 20 units",
        "Tenant inquiry form",
        "Inquiry tracking",
        "Community support",
      ],
      cta: "Get started",
      href: "/app",
      highlight: false,
    },
    {
      name: "Growth",
      price: "$2",
      period: "per unit per month",
      blurb: "For portfolios that need the full chain.",
      features: [
        "Unlimited buildings and units",
        "Inspection reports",
        "Collections dashboard",
        "Room inspection checklists",
        "Priority support",
      ],
      cta: "Start free trial",
      href: "/app",
      highlight: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "annual billing",
      blurb: "For large property groups.",
      features: [
        "Everything in Growth",
        "Roles and audit logs",
        "API access",
        "Dedicated manager",
      ],
      cta: "Contact sales",
      href: "mailto:sales@buildingos.example",
      highlight: false,
    },
  ];

  return (
    <section id="pricing" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-24">
      <AnimeReveal>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-strong">
            Pricing
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Simple pricing that scales
          </h2>
          <p className="mt-4 text-base leading-relaxed text-taupe">
            Start free. Pay only when your portfolio grows.
          </p>
        </div>
      </AnimeReveal>

      <div className="mt-14 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
        {tiers.map((t, i) => (
          <AnimeReveal key={t.name} delay={i * 80}>
            <TiltCard
              className={`relative flex h-full flex-col rounded-2xl p-7 transition-colors ${
                t.highlight
                  ? "border-2 border-gold bg-white shadow-2xl shadow-gold/20"
                  : "border border-stone-soft bg-white shadow-sm hover:shadow-lg"
              }`}
            >
              {t.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-gold to-gold-strong px-3 py-0.5 text-xs font-semibold text-white shadow-sm shadow-gold-strong/30">
                  Most popular
                </span>
              )}
              <h3 className="font-semibold text-ink">{t.name}</h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-4xl font-bold tabular-nums tracking-tight text-ink">
                  {t.price}
                </span>
                <span className="text-sm text-taupe">{t.period}</span>
              </div>
              <p className="mt-2 text-sm text-taupe">{t.blurb}</p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-sm text-taupe"
                  >
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-deep">
                      <CheckIcon width={11} height={11} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={t.href}
                className={`mt-7 rounded-xl px-5 py-2.5 text-center text-sm font-semibold transition-all ${
                  t.highlight
                    ? "bg-gradient-to-b from-gold to-gold-strong text-white shadow-sm shadow-gold-strong/30 hover:brightness-110"
                    : "border border-stone-soft text-taupe hover:border-gold/50 hover:text-ink"
                }`}
              >
                {t.cta}
              </Link>
            </TiltCard>
          </AnimeReveal>
        ))}
      </div>
    </section>
  );
}

/* ─── FAQ ───────────────────────────────────────────────────────────── */

function Faq() {
  const items = [
    {
      q: "How do tenants report an issue?",
      a: "Tenants open a simple web form — no app download needed — describe the problem in their own words, and optionally attach photos. They receive a reference id instantly so they can follow up anytime.",
    },
    {
      q: "What happens after an inquiry is submitted?",
      a: "It appears in the management console in real time. You route it to the right department, assign a worker, and track progress. After the fix, an inspection report closes the issue with a full audit trail.",
    },
    {
      q: "Do I need any hardware or apps to install?",
      a: "No. Building OS runs entirely in the browser. Management works from the dashboard and tenants use a simple web form. There's nothing to install, configure, or maintain on your end.",
    },
    {
      q: "Can I try it before paying?",
      a: "Absolutely. The Starter plan is free forever for one building. The live demo is open — click the dashboard button to explore with real sample data.",
    },
    {
      q: "How does the inspection checklist work?",
      a: "Inspectors create a checklist for any room and walk through departments (plumbing, electrical, security, IT, etc.) marking each as passed, failed, or needs attention. Failed items can include photo evidence. Management sees a dashboard of completion rates across all rooms.",
    },
  ];

  return (
    <section id="faq" className="scroll-mt-24 bg-sand/60">
      <div className="mx-auto max-w-3xl px-6 py-24">
        <AnimeReveal>
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-gold-strong">
              FAQ
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>
        </AnimeReveal>
        <div className="mt-10 space-y-3">
          {items.map((f) => (
            <details
              key={f.q}
              className="group rounded-xl border border-stone-soft bg-white p-5 transition-all open:border-gold/40 open:shadow-md open:shadow-gold/10"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
                {f.q}
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand text-gold-strong transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-taupe">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Tenant CTA ────────────────────────────────────────────────────── */

function TenantCta() {
  const checks = [
    "No app to install — just a short form",
    "Attach photos so the team comes prepared",
    "Get a reference number for follow-ups",
    "See status updates on your request",
  ];

  return (
    <section id="for-tenants" className="mx-auto max-w-6xl px-6 py-24">
      <AnimeReveal>
        <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-14 text-center shadow-2xl shadow-ink/30 sm:px-16">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(560px 280px at 20% 0%, rgba(14,116,144,0.45), transparent 70%), radial-gradient(480px 260px at 85% 100%, rgba(34,197,94,0.28), transparent 70%)",
            }}
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div
              className="pointer-events-none mx-auto hidden w-72 rotate-y-[18deg] lg:block"
              aria-hidden
            >
              <div className="animate-float-3d">
                <FacadeTower className="h-auto w-full drop-shadow-2xl drop-shadow-black/60" />
              </div>
            </div>
            <div className="text-center lg:text-left">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold to-gold-strong text-white shadow-lg shadow-gold-strong/40">
                <HomeIcon width={22} height={22} />
              </span>
              <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Something broken in your unit?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-slate-400 lg:mx-0">
                Tell management what&apos;s wrong and add a photo if you can.
                We&apos;ll route it to the right team and keep you updated.
              </p>
              <div className="mx-auto mt-6 flex max-w-md flex-col items-start gap-2.5 text-left lg:mx-0">
                {checks.map((c) => (
                  <span
                    key={c}
                    className="flex items-center gap-2.5 text-sm text-slate-300"
                  >
                    <CheckIcon
                      width={15}
                      height={15}
                      className="shrink-0 text-emerald-light"
                    />
                    {c}
                  </span>
                ))}
              </div>
              <Link
                href="/inquiry"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-gold to-gold-strong px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-black/30 transition-all hover:brightness-110"
              >
                Report an issue now
                <ArrowRightIcon width={16} height={16} />
              </Link>
            </div>
          </div>
        </div>
      </AnimeReveal>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────────────── */

function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-ink">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div className="col-span-2 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold to-gold-strong text-white">
                <BuildingIcon width={15} height={15} />
              </span>
              <span className="text-sm font-semibold text-white">
                Building OS
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              The property management platform that connects tenants,
              management and inspectors.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-light/80">
              Product
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <a href="#features" className="transition-colors hover:text-gold-light">
                  Features
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition-colors hover:text-gold-light">
                  Pricing
                </a>
              </li>
              <li>
                <Link href="/app" className="transition-colors hover:text-gold-light">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/inquiry" className="transition-colors hover:text-gold-light">
                  Report an issue
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-light/80">
              Company
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <a href="#how-it-works" className="transition-colors hover:text-gold-light">
                  How it works
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-gold-light">
                  FAQ
                </a>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-gold-light">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-gold-light">
                  Terms of service
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Building OS. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <ZapIcon width={12} height={12} className="text-gold-light/70" />
            Built for property teams
          </p>
        </div>
      </div>
    </footer>
  );
}
