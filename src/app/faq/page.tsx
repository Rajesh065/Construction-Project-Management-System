import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";

const FAQS = [
  {
    q: "How does public registration assign user roles?",
    a: "Public sign-up (/signup) always assigns the CLIENT role. Elevated roles (OWNER, ADMIN, MANAGER, ENGINEER) are strictly provisioned internally by Project Controls.",
  },
  {
    q: "How are BOQ quotes and change orders calculated?",
    a: "All line-item totals, promo/contract discounts (such as CIVIL10 or STEEL15), tax rates, retention holdbacks, and principal commissions are calculated authoritatively on the server.",
  },
  {
    q: "What happens when SMTP is not configured in development?",
    a: "Verification and password-reset messages are persisted to the DEV_OUTBOX database table so Owner and Admin roles can inspect them without fake email delivery.",
  },
  {
    q: "How is regional zone & site scoping enforced?",
    a: "Every API route and dashboard query filters projects by the authenticated actor's role, assigned regional zone, or direct site ownership.",
  },
];

export default async function FaqPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
            Frequently Asked Questions
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Platform Architecture &amp; Field Operations FAQ
          </h1>
        </div>
        <div className="mt-8 space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">{item.q}</h2>
              <p className="mt-2 text-sm text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
