import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject } from "@/lib/rbac";
import { answerRfiSchema, createRfiSchema } from "@/lib/validators";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canAccessProject(actor, project)) return forbiddenResponse();

  const body = await req.json();
  const parsed = createRfiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid RFI data" },
      { status: 400 }
    );
  }

  const count = await prisma.rfi.count({ where: { projectId: project.id } });
  const rfi = await prisma.rfi.create({
    data: {
      projectId: project.id,
      code: `RFI-${project.code.slice(-3)}-${String(count + 1).padStart(3, "0")}`,
      subject: parsed.data.subject,
      question: parsed.data.question,
      priority: parsed.data.priority,
      authorId: actor.id,
      assigneeId: project.managerId,
    },
    include: { author: { select: { name: true, role: true } } },
  });

  return NextResponse.json({ rfi }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canAccessProject(actor, project)) return forbiddenResponse();

  const body = await req.json();
  const rfiId = typeof body.rfiId === "string" ? body.rfiId : "";
  const parsed = answerRfiSchema.safeParse(body);
  if (!rfiId || !parsed.success) {
    return NextResponse.json({ error: "Valid rfiId and response required" }, { status: 400 });
  }

  const rfi = await prisma.rfi.update({
    where: { id: rfiId, projectId: project.id },
    data: {
      response: parsed.data.response,
      status: parsed.data.status,
    },
  });

  return NextResponse.json({ rfi });
}
