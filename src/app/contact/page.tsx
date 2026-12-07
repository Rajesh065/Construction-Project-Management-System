import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";
import { Mail, MapPin, Phone } from "lucide-react";

export default async function ContactPage() {
  const actor = await getSessionActor();

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-600">
            Contact Us
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Reach ApexBuild Project Controls &amp; Solutions Engineering
          </h1>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3 font-semibold text-slate-900">
                <MapPin className="h-5 w-5 text-amber-600" />
                Headquarters (Zone NE)
              </div>
              <p className="mt-1 text-sm text-slate-600">
                420 Lexington Ave, Suite 1800, New York, NY 10170
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3 font-semibold text-slate-900">
                <Mail className="h-5 w-5 text-amber-600" />
                Project Controls Desk
              </div>
              <p className="mt-1 font-mono text-sm text-slate-600">controls@apexbuild.io</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3 font-semibold text-slate-900">
                <Phone className="h-5 w-5 text-amber-600" />
                24/7 Field Operations Line
              </div>
              <p className="mt-1 font-mono text-sm text-slate-600">+1 (212) 555-0199</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900">Request Sandbox Provisioning</h2>
            <p className="mt-1 text-sm text-slate-600">
              For existing clients or site personnel, please sign in and open a ticket in the
              Support Center for tracked SLA resolution.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Organization
                </label>
                <input
                  type="text"
                  placeholder="Meridian Civic Properties"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Work Email
                </label>
                <input
                  type="email"
                  placeholder="director@company.com"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Scope &amp; Regional Zone
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your active construction corridors, BOQ volume, and ERP targets..."
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <p className="mt-4 font-mono text-xs text-slate-500">
              Demo tip: Sign in via /login to submit live tracked tickets in /support.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
