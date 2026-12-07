import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildProjectScopeWhere } from "@/lib/rbac";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { History } from "lucide-react";

export default async function HistoryPage() {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const scopedProjects = await prisma.project.findMany({
    where: buildProjectScopeWhere(actor),
    select: { id: true },
  });

  const events = await prisma.phaseStageEvent.findMany({
    where: { projectId: { in: scopedProjects.map((p) => p.id) } },
    include: {
      project: { select: { id: true, code: true, title: true } },
      actor: { select: { name: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  return (
    <WorkspaceShell user={actor}>
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <History className="h-5 w-5 text-amber-600" />
            Project Phase &amp; Lifecycle History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Chronological log of phase-gate transitions across your scoped sites.
          </p>
        </div>

        <div className="space-y-3">
          {events.map((ev) => (
            <div key={ev.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/projects/${ev.project.id}`}
                  className="font-mono text-xs font-bold text-amber-700 hover:underline"
                >
                  {ev.project.code} — {ev.project.title}
                </Link>
                <span className="font-mono text-xs text-slate-500">
                  {ev.actor.name} ({ev.actor.role})
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 font-mono text-xs">
                <span className="rounded bg-slate-100 px-2 py-0.5">{ev.fromPhase ?? "INIT"}</span>
                <span>&rarr;</span>
                <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                  {ev.toPhase}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{ev.notes}</p>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}
