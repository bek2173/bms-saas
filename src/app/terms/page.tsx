import Link from "next/link";

export const metadata = {
  title: "Terms of service - Building OS",
  description:
    "The terms that apply when property managers and tenants use Building OS.",
};

const sections = [
  {
    title: "What Building OS is",
    body: "Building OS is a property management platform that connects tenants, property managers and inspectors. It provides an inquiry chain, unit and resident records, maintenance tracking, billing, and inspection checklists.",
  },
  {
    title: "Account responsibilities",
    body: "Property managers are responsible for keeping resident information accurate and up to date, and for responding to inquiries in a reasonable time. Tenant information is provided at the tenant's own direction.",
  },
  {
    title: "Acceptable use",
    body: "You agree not to use the platform to store unlawful content, harass others, or attempt to break or overload the service. Management may remove content that violates these terms.",
  },
  {
    title: "Service availability",
    body: "We work to keep the platform available, but we do not guarantee uninterrupted access. The platform is provided as is, without warranties of any kind.",
  },
  {
    title: "Liability",
    body: "Building OS is a record-keeping and communication tool. It does not replace physical inspections, insurance, or legal advice. We are not liable for damages arising from the use of the platform.",
  },
  {
    title: "Changes",
    body: "We may update these terms from time to time. Continued use of the platform after changes means you accept the updated terms.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="text-sm font-medium text-emerald-deep hover:text-emerald-light">
          ← Back to home
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
          Terms of service
        </h1>
        <p className="mt-2 text-sm text-taupe">Last updated: August 2026</p>
        <div className="mt-10 space-y-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="font-semibold text-ink">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-taupe">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
