import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { Settings, ShieldCheck } from "lucide-react";

export default async function SettingsPage() {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const activeSessions = await prisma.session.count({
    where: { userId: actor.id, revokedAt: null, expiresAt: { gt: new Date() } },
  });

  return (
    <WorkspaceShell user={actor}>
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Settings className="h-5 w-5 text-amber-600" />
            Account Settings &amp; Security
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-amber-600" />
              Active DB-Backed Sessions
            </div>
            <p className="mt-2 text-sm text-slate-600">
              You currently have <span className="font-mono font-bold">{activeSessions}</span>{" "}
              active HTTP-only JWT session(s) recorded in the database.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">Credential Recovery</h2>
            <p className="mt-2 text-sm text-slate-600">
              Need to rotate your password or verify an email token?
            </p>
            <div className="mt-4 flex gap-3">
              <Link
                href="/forgot-password"
                className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Reset Password
              </Link>
              <Link
                href="/verify-email"
                className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Verify Email
              </Link>
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
