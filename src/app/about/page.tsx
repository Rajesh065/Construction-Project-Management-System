import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";
import { Building2, Shield, Compass } from "lucide-react";

export default async function AboutPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
            About ApexBuild CPMS
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Engineered for Heavy-Civil &amp; Commercial Construction Accountability
          </h1>
          <p className="mt-4 max-w-3xl text-base text-slate-600">
            ApexBuild replaces fragmented spreadsheets, email threads, and disconnected site binders
            with a single authoritative ledger for schedules, BOQ estimates, field safety logs,
            and client milestone draws.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <Compass className="h-6 w-6 text-amber-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">Phase-Gate Discipline</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every project moves through server-verified stages from Planning and Permitting to
              Foundation, Structural, MEP Finishing, and Handover.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <Building2 className="h-6 w-6 text-amber-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">Zone-Scoped Governance</h2>
            <p className="mt-2 text-sm text-slate-600">
              Regional Project Managers, Site Superintendents, and Client Organizations only see
              the corridors and sites within their contractual scope.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <Shield className="h-6 w-6 text-amber-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">Audit-First Architecture</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every login, quote approval, phase advance, and governance rule change is recorded
              with actor identity and timestamps.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
