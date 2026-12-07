import { notFound, redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAccessProject } from "@/lib/rbac";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { ProjectWorkspaceClient } from "@/components/ProjectWorkspaceClient";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      zone: true,
      clientOrg: true,
      engineer: { select: { name: true, email: true } },
      manager: { select: { name: true, email: true } },
      phaseEvents: {
        include: { actor: { select: { name: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
      rfis: {
        include: { author: { select: { name: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
      fieldLogs: {
        include: { author: { select: { name: true } } },
        orderBy: { logDate: "desc" },
      },
      quotes: {
        include: { lineItems: { orderBy: { sortOrder: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
      punchTasks: { orderBy: { createdAt: "desc" } },
      milestones: { orderBy: { dueDate: "asc" } },
    },
  });

  if (!project) notFound();
  if (!canAccessProject(actor, project)) redirect("/access-denied");

  const saved = await prisma.savedSite.findUnique({
    where: { userId_projectId: { userId: actor.id, projectId: project.id } },
  });

  return (
    <WorkspaceShell user={actor}>
      <ProjectWorkspaceClient
        userRole={actor.role}
        initialIsSaved={Boolean(saved)}
        project={{
          ...project,
          phaseEvents: project.phaseEvents.map((e) => ({
            ...e,
            createdAt: e.createdAt.toISOString(),
          })),
          fieldLogs: project.fieldLogs.map((l) => ({
            ...l,
            logDate: l.logDate.toISOString(),
          })),
          milestones: project.milestones.map((m) => ({
            ...m,
            dueDate: m.dueDate.toISOString(),
          })),
        }}
      />
    </WorkspaceShell>
  );
}
