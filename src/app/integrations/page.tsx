import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";
import { Database, Layers, FileCode2, Workflow } from "lucide-react";

const INTEGRATIONS = [
  {
    icon: Layers,
    category: "BIM & CAD",
    name: "Autodesk Revit & Navisworks",
    status: "SUPPORTED",
    desc: "Map structural steel and MEP model element IDs directly to BOQ line items and RFI grid coordinates.",
  },
  {
    icon: Workflow,
    category: "Scheduling",
    name: "Oracle Primavera P6 & MS Project",
    status: "SUPPORTED",
    desc: "Synchronize critical-path phase milestones with server-verified stage-gate transitions.",
  },
  {
    icon: Database,
    category: "ERP & Accounting",
    name: "SAP S/4HANA & Sage 300 CRE",
    status: "ENTERPRISE",
    desc: "Export approved milestone draws, retention holdbacks, and subcontractor pay-apps to your general ledger.",
  },
  {
    icon: FileCode2,
    category: "Field & Safety",
    name: "OSHA 300A & Procore Webhooks",
    status: "SUPPORTED",
    desc: "Stream daily safety inspection scores and incident alerts into compliance reporting pipelines.",
  },
];

export default async function IntegrationsPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
            ERP &amp; BIM/CAD Integrations
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Connected to Your Existing Engineering &amp; Financial Stack
          </h1>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {INTEGRATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.name} className="rounded-lg border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase text-slate-500">
                    {item.category}
                  </span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800">
                    {item.status}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Icon className="h-6 w-6 text-slate-900" />
                  <h2 className="text-lg font-bold text-slate-900">{item.name}</h2>
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
