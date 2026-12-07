import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";
import { MapPin, Factory, Building, Zap } from "lucide-react";

const ZONES = [
  {
    code: "ZONE-NE",
    name: "Northeast Metro Corridor",
    region: "New York / Boston",
    budgetCap: "$48,000,000",
    sectors: ["Commercial High-Rise", "Heavy Civil & Transit", "Civic Infrastructure"],
  },
  {
    code: "ZONE-SW",
    name: "Southwest Industrial Basin",
    region: "Austin / Phoenix",
    budgetCap: "$36,500,000",
    sectors: ["Semiconductor Cleanrooms", "Energy & BESS Substations", "Data Centers"],
  },
  {
    code: "ZONE-MW",
    name: "Midwest Logistics & Transit",
    region: "Chicago / Columbus",
    budgetCap: "$29,000,000",
    sectors: ["Intermodal Freight Hubs", "Cold-Chain Warehousing", "Bridge & Rail"],
  },
];

export default async function ZonesPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
            Regional Zones &amp; Building Sectors
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Multi-Corridor Operations with Strict Regional Scoping
          </h1>
          <p className="mt-3 max-w-3xl text-base text-slate-600">
            Each regional zone enforces its own capital budget cap, approved subcontractor roster,
            and project manager oversight.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ZONES.map((z) => (
            <div key={z.code} className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="rounded bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-amber-400">
                  {z.code}
                </span>
                <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {z.region}
                </span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">{z.name}</h2>
              <div className="mt-3 rounded border border-slate-200 bg-slate-50 p-3">
                <span className="block font-mono text-[11px] uppercase text-slate-500">
                  Authorized Zone Budget Cap
                </span>
                <span className="font-mono text-lg font-bold text-slate-900">{z.budgetCap}</span>
              </div>
              <div className="mt-4 space-y-2">
                <span className="block font-mono text-xs font-semibold uppercase text-slate-500">
                  Active Sectors
                </span>
                {z.sectors.map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-slate-700">
                    <Building className="h-4 w-4 text-amber-600" />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 rounded-lg border border-slate-200 bg-white p-6 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Building className="mt-0.5 h-5 w-5 text-slate-900" />
            <div>
              <h3 className="font-bold text-slate-900">Commercial &amp; Civic</h3>
              <p className="mt-1 text-sm text-slate-600">High-rise steel frames, transit concourses, and LEED-certified towers.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Factory className="mt-0.5 h-5 w-5 text-slate-900" />
            <div>
              <h3 className="font-bold text-slate-900">Industrial &amp; Cleanroom</h3>
              <p className="mt-1 text-sm text-slate-600">ISO Class-5 semiconductor fabs, orbital UPW piping, and waffle slabs.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="mt-0.5 h-5 w-5 text-slate-900" />
            <div>
              <h3 className="font-bold text-slate-900">Energy &amp; Grid</h3>
              <p className="mt-1 text-sm text-slate-600">138kV substations, utility BESS pads, and heavy foundation civil works.</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
