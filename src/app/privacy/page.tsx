import Link from "next/link";

export const metadata = {
  title: "Privacy policy - Building OS",
  description:
    "How Building OS handles the information tenants and property managers share through the platform.",
};

const sections = [
  {
    title: "What we collect",
    body: "Building OS stores the information you choose to share: names, emails, phone numbers, unit details, issue descriptions, photos attached to inquiries, and billing amounts. We only collect what the platform needs to run.",
  },
  {
    title: "How we use it",
    body: "Your information is used to operate the platform: routing inquiries to departments, coordinating inspections, managing billing, and keeping records for your building. We do not sell personal data to anyone.",
  },
  {
    title: "Photos and attachments",
    body: "Photos attached to an inquiry are visible to the property management team and the inspectors assigned to that issue. They are stored with the inquiry record and removed when that record is deleted.",
  },
  {
    title: "Data retention",
    body: "Records are kept for as long as your building uses the platform, so management can review history and resolve disputes. Contact your property manager to request deletion of specific records.",
  },
  {
    title: "Contact",
    body: "For questions about this policy or your data, contact your property management office directly. Building OS operates the software on their behalf.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="text-sm font-medium text-emerald-deep hover:text-emerald-light">
          ← Back to home
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
          Privacy policy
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
