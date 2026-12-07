import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { Bookmark, ArrowUpRight } from "lucide-react";

export default async function SavedSitesPage() {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const savedSites = await prisma.savedSite.findMany({
    where: { userId: actor.id },
    include: {
      project: {
        include: {
          zone: { select: { code: true } },
          clientOrg: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <WorkspaceShell user={actor}>
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
            <Bookmark className="h-5 w-5 text-amber-600" />
            Saved Sites &amp; Clients
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Bookmarked construction sites for rapid field &amp; BOQ access.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {savedSites.map((s) => (
            <div key={s.id} className="rounded-lg border border-slate-200 bg-white p-5">
              <span className="font-mono text-xs text-slate-500">
                {s.project.code} &middot; {s.project.zone.code}
              </span>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{s.project.title}</h2>
              <p className="mt-1 text-xs text-slate-500">{s.project.clientOrg.name}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-800">
                  {s.project.phase}
                </span>
                <Link
                  href={`/projects/${s.project.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-amber-600"
                >
                  Open Site <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
          {savedSites.length === 0 && (
            <p className="text-sm text-slate-500">No saved sites yet. Bookmark any project from its detail workspace.</p>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
