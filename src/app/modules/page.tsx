import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";
import { Layers, FileSpreadsheet, HardHat, Truck, ClipboardCheck, ArrowRight } from "lucide-react";

const PLATFORM_MODULES = [
  {
    icon: Layers,
    code: "01",
    title: "Project Scheduling & Phase Kanban",
    summary:
      "Track every active job site across Planning, Permitting, Foundation, Structural, MEP Finishing, and Handover with immutable stage-transition logs.",
    highlights: ["Server-enforced phase state machine", "Automatic progress percentage updates", "On-Hold pause & resume controls"],
  },
  {
    icon: FileSpreadsheet,
    code: "02",
    title: "BOQ & Bid Estimator",
    summary:
      "Build itemized Bills of Quantities with unit quantities, trade categories, contract promo validation, tax, retention holdbacks, and commission.",
    highlights: ["Authoritative server-side math", "Promo code cap enforcement", "Line-item audit breakdown"],
  },
  {
    icon: HardHat,
    code: "03",
    title: "Daily Field Logs & Safety Inspections",
    summary:
      "Superintendents log weather, crew headcount, OSHA safety scores, incident counts, and hazard notes directly from the job site.",
    highlights: ["Daily safety score tracking", "Zero-incident streak visibility", "RFI & punch-list integration"],
  },
  {
    icon: Truck,
    code: "04",
    title: "Subcontractor & Material Tracking",
    summary:
      "Manage licensed subcontractors by regional zone, verify compliance status, and moderate approvals from Project Controls.",
    highlights: ["Trade & license registry", "Compliance audit status", "Zone-level budget cap tracking"],
  },
  {
    icon: ClipboardCheck,
    code: "05",
    title: "Change Order & Draw Quote Builder",
    summary:
      "Issue Milestone Draws and Change Orders to Client Portals with transparent sandbox acceptance states (succeeded, failed, cancelled).",
    highlights: ["Client portal review & sign-off", "Budget-spent auto-increment", "Full quote lifecycle audit"],
  },
];

export default async function ModulesPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
              Platform Modules &amp; Solutions
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Five Integrated Modules for Field &amp; Financial Control
            </h1>
          </div>
          <Link
            href={actor ? "/dashboard" : "/login"}
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Try Live in Demo <ArrowRight className="h-4 w-4 text-amber-400" />
          </Link>
        </div>

        <div className="mt-10 space-y-6">
          {PLATFORM_MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.code}
                className="grid grid-cols-1 gap-6 rounded-lg border border-slate-200 bg-white p-6 lg:grid-cols-12"
              >
                <div className="flex items-start gap-4 lg:col-span-7">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-slate-900 text-amber-400">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      MODULE {m.code}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900">{m.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.summary}</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Key Capabilities
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {m.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
