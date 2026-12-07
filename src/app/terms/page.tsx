import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";

export default async function TermsPage() {
  const actor = await getSessionActor();
  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <h1 className="text-3xl font-bold text-slate-950">Terms &amp; Conditions</h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">
          Use of ApexBuild CPMS is governed by your regional project contract, retention schedule,
          and authorized RBAC role. Sandbox milestone draw acceptances in this demonstration
          environment simulate contractual draw workflows and do not process live bank transfers.
        </p>
      </main>
      <Footer />
    </div>
  );
}
