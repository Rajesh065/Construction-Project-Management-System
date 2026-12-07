import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject } from "@/lib/rbac";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const { id } = await context.params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      zone: true,
      clientOrg: true,
      client: { select: { id: true, name: true, email: true, title: true } },
      engineer: { select: { id: true, name: true, email: true, title: true } },
      manager: { select: { id: true, name: true, email: true, title: true } },
      phaseEvents: {
        include: { actor: { select: { name: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
      rfis: {
        include: {
          author: { select: { name: true, role: true } },
          assignee: { select: { name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      fieldLogs: {
        include: { author: { select: { name: true, role: true } } },
        orderBy: { logDate: "desc" },
      },
      quotes: {
        include: {
          lineItems: { orderBy: { sortOrder: "asc" } },
          createdBy: { select: { name: true, role: true } },
          approvedBy: { select: { name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      punchTasks: {
        include: { assignee: { select: { name: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
      milestones: {
        orderBy: { dueDate: "asc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (!canAccessProject(actor, project)) {
    return forbiddenResponse("You do not have scope access to this construction site.");
  }

  const saved = await prisma.savedSite.findUnique({
    where: { userId_projectId: { userId: actor.id, projectId: project.id } },
  });

  return NextResponse.json({ project, isSaved: Boolean(saved) });
}
