import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  HardHat,
  Layers,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";

const MODULES = [
  {
    icon: Layers,
    code: "MOD-01",
    title: "Project Scheduling & Phase Kanban",
    desc: "Server-verified lifecycle transitions from Planning and Permitting through Foundation, Structural, MEP Finishing, and Handover.",
  },
  {
    icon: FileSpreadsheet,
    code: "MOD-02",
    title: "BOQ & Bid Estimator",
    desc: "Authoritative server-side bill-of-quantities math with contract promo validation, tax, retention holdback, and principal commission.",
  },
  {
    icon: HardHat,
    code: "MOD-03",
    title: "Daily Field Logs & Safety Inspections",
    desc: "Capture crew headcount, weather conditions, OSHA safety scores, hazard notes, and punch-list verifications directly from job sites.",
  },
  {
    icon: Truck,
    code: "MOD-04",
    title: "Subcontractor & Material Tracking",
    desc: "Zone-scoped trade compliance, license verification, and regional budget cap enforcement across active heavy-civil corridors.",
  },
  {
    icon: ClipboardCheck,
    code: "MOD-05",
    title: "Change Order & Draw Quote Builder",
    desc: "Issue milestone draws and change orders with transparent line-item breakdowns and sandbox client acceptance states.",
  },
  {
    icon: ShieldCheck,
    code: "MOD-06",
    title: "5-Role RBAC & Audit Governance",
    desc: "Strict scoping across Owner, Admin, Project Manager, Site Engineer, and Client portals backed by immutable audit logs.",
  },
];

export default async function HomePage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />

      {/* Full-width Hero */}
      <section className="blueprint-grid w-full border-b border-slate-200 bg-white">
        <div className="grid w-full grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-16">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-amber-800">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Heavy-Civil &amp; Commercial Field Operations
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Precision Project Controls from Groundbreak to Handover.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              ApexBuild CPMS unifies BOQ estimating, phase-gate scheduling, daily safety logs,
              RFI tracking, and client milestone draws in one role-scoped engineering platform.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={actor ? "/dashboard" : "/login"}
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {actor ? "Go to My Dashboard" : "Launch 5-Role Demo"}
                <ArrowRight className="h-4 w-4 text-amber-400" />
              </Link>
              <Link
                href="/modules"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                Explore Platform Modules
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
              <div>
                <div className="font-mono text-2xl font-bold text-slate-900">$60.7M</div>
                <div className="text-xs text-slate-500">Active Demo Portfolio</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-slate-900">5 Roles</div>
                <div className="text-xs text-slate-500">Scoped RBAC Controls</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-amber-600">98.2%</div>
                <div className="text-xs text-slate-500">Site Safety Compliance</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-900 shadow-sm">
              <img
                src="/images/hero-construction.svg"
                alt="Steel-frame commercial high-rise construction site"
                className="h-56 w-full bg-slate-950 object-contain sm:h-96 sm:object-cover"
              />
              <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950 px-4 py-2.5 font-mono text-xs text-slate-300">
                <span>SITE: PRJ-2026-101 // HUDSON YARDS ANNEX</span>
                <span className="text-amber-400">PHASE: STRUCTURAL (68%)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Modules Grid */}
      <section className="w-full px-4 py-14 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
              Core Architecture
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Built for Principal Contractors, Engineers &amp; Capital Owners
            </h2>
          </div>
          <Link
            href="/modules"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-amber-600"
          >
            View full specifications <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.code}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition hover:border-slate-400"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-900">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {mod.code}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{mod.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Blueprint Workspace Showcase */}
      <section className="w-full border-y border-slate-200 bg-white px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <img
                src="/images/blueprint-workspace.svg"
                alt="Structural engineering desk with blueprints and digital schedule"
                className="h-72 w-full object-cover sm:h-88"
              />
            </div>
          </div>
          <div className="space-y-5 lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
              Server-Verified Financials
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Zero Spreadsheet Drift on Change Orders &amp; Retention Holdbacks
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Every BOQ quote and milestone draw is computed authoritatively on the server—applying
              verified contract promo codes, regional tax rates, retention holdbacks, and principal
              escrow commissions before presenting sandbox acceptance to the client.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Building2 className="h-4 w-4 text-amber-600" />
                  Regional Zone Scoping
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Northeast Metro, Southwest Industrial, and Midwest Logistics corridors.
                </p>
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  Audit &amp; DEV_OUTBOX
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Full security audit trail and persistent email verification outbox.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
