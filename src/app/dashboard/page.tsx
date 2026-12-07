import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildProjectScopeWhere, canViewAuditLogs, canViewDevOutbox } from "@/lib/rbac";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { DashboardClient } from "@/components/DashboardClient";

export default async function DashboardPage() {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { id: actor.id },
    select: { id: true, name: true, email: true, role: true, title: true },
  });
  if (!dbUser) redirect("/login");

  const scopeWhere = buildProjectScopeWhere(actor);

  const projects = await prisma.project.findMany({
    where: scopeWhere,
    include: {
      zone: { select: { code: true, name: true } },
      clientOrg: { select: { name: true } },
      engineer: { select: { name: true } },
      manager: { select: { name: true } },
      _count: { select: { rfis: true, quotes: true, fieldLogs: true, punchTasks: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const projectIds = projects.map((p) => p.id);

  const [quotes, configs, subcontractors, auditLogs, devOutbox, tickets] = await Promise.all([
    prisma.quote.findMany({
      where: { projectId: { in: projectIds } },
      include: { project: { select: { code: true, title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    actor.role === "OWNER"
      ? prisma.platformConfig.findMany({ orderBy: { key: "asc" } })
      : Promise.resolve([]),
    actor.role === "OWNER" || actor.role === "ADMIN"
      ? prisma.subcontractor.findMany({
          include: { zone: { select: { code: true } } },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    canViewAuditLogs(actor)
      ? prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 })
      : Promise.resolve([]),
    canViewDevOutbox(actor)
      ? prisma.devOutbox.findMany({ orderBy: { createdAt: "desc" }, take: 15 })
      : Promise.resolve([]),
    prisma.supportTicket.findMany({
      where: actor.role === "OWNER" || actor.role === "ADMIN" ? {} : { userId: actor.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <WorkspaceShell user={dbUser}>
      <DashboardClient
        user={dbUser}
        projects={projects}
        quotes={quotes}
        configs={configs}
        subcontractors={subcontractors}
        auditLogs={auditLogs.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() }))}
        devOutbox={devOutbox.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
        tickets={tickets}
      />
    </WorkspaceShell>
  );
}
