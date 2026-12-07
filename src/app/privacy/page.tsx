import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSessionActor } from "@/lib/auth";

export default async function PrivacyPage() {
  const actor = await getSessionActor();
  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Navbar isAuthenticated={Boolean(actor)} />
      <main className="w-full flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <h1 className="text-3xl font-bold text-slate-950">Privacy Policy</h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">
          ApexBuild CPMS stores only operational construction project data, authentication session
          hashes, and immutable audit trails required for role-based access control and financial
          compliance. Passwords are salted and hashed with scrypt; sessions are stored as SHA-256
          token digests in HTTP-only cookies.
        </p>
      </main>
      <Footer />
    </div>
  );
}
