import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject } from "@/lib/rbac";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const savedSites = await prisma.savedSite.findMany({
    where: { userId: actor.id },
    include: {
      project: {
        include: {
          zone: { select: { code: true, name: true } },
          clientOrg: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ savedSites });
}

export async function POST(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const body = await req.json();
  const projectId = typeof body.projectId === "string" ? body.projectId : "";
  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canAccessProject(actor, project)) return forbiddenResponse();

  const existing = await prisma.savedSite.findUnique({
    where: { userId_projectId: { userId: actor.id, projectId } },
  });

  if (existing) {
    await prisma.savedSite.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }

  const created = await prisma.savedSite.create({
    data: {
      userId: actor.id,
      projectId,
      label: typeof body.label === "string" ? body.label : project.sector,
    },
  });

  return NextResponse.json({ saved: true, savedSite: created });
}
