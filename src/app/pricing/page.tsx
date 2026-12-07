import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Field Sandbox",
    price: "$0",
    cadence: "Demo & Evaluation",
    desc: "Full 5-role evaluation environment with seeded heavy-civil projects, BOQ math, and sandbox draw states.",
    features: [
      "All 5 RBAC role personas pre-seeded",
      "Server-side BOQ & promo validation",
      "Persistent DEV_OUTBOX & Audit Logs",
      "SQLite + Prisma zero-config backend",
    ],
    cta: "Launch Demo Login",
    href: "/login",
    featured: false,
  },
  {
    name: "Regional Contractor",
    price: "$1,450",
    cadence: "per month / up to 15 active sites",
    desc: "Designed for mid-market general contractors managing multi-zone field crews and subcontractor compliance.",
    features: [
      "Unlimited daily field & safety logs",
      "RFI & punch-list workflow automation",
      "Zone-scoped Project Manager dashboards",
      "Client Milestone Draw Portal",
    ],
    cta: "Register Client Portal",
    href: "/signup",
    featured: true,
  },
  {
    name: "Enterprise Principal",
    price: "Custom",
    cadence: "unlimited corridors & ERP sync",
    desc: "For ENR Top-400 principal contractors requiring custom retention rules, BIM/ERP connectors, and dedicated SLA.",
    features: [
      "Custom margin, tax & retention governance",
      "Procore, Primavera P6 & Revit connectors",
      "Dedicated SSO & immutable audit export",
      "24/7 Project Controls engineering support",
    ],
    cta: "Contact Sales Engineering",
    href: "/contact",
    featured: false,
  },
];

export default async function PricingPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
            Pricing &amp; Sandbox Plans
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Transparent Licensing with Zero Per-Seat Surprises
          </h1>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col justify-between rounded-lg border p-6 ${
                plan.featured
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">{plan.name}</h2>
                  {plan.featured && (
                    <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-950">
                      POPULAR
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold">{plan.price}</span>
                  <span className={`text-xs ${plan.featured ? "text-slate-300" : "text-slate-500"}`}>
                    {plan.cadence}
                  </span>
                </div>
                <p className={`mt-3 text-sm ${plan.featured ? "text-slate-300" : "text-slate-600"}`}>
                  {plan.desc}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-amber-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.href}
                className={`mt-8 block rounded-md px-4 py-2.5 text-center text-sm font-semibold transition ${
                  plan.featured
                    ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
