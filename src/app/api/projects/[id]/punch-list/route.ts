import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject } from "@/lib/rbac";
import { createPunchTaskSchema, updatePunchTaskSchema } from "@/lib/validators";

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
  const parsed = createPunchTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid punch-list task" },
      { status: 400 }
    );
  }

  const task = await prisma.punchListTask.create({
    data: {
      projectId: project.id,
      title: parsed.data.title,
      location: parsed.data.location,
      trade: parsed.data.trade,
      priority: parsed.data.priority,
      assigneeId: project.engineerId,
    },
    include: { assignee: { select: { name: true, role: true } } },
  });

  return NextResponse.json({ task }, { status: 201 });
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
  const taskId = typeof body.taskId === "string" ? body.taskId : "";
  const parsed = updatePunchTaskSchema.safeParse(body);
  if (!taskId || !parsed.success) {
    return NextResponse.json({ error: "Valid taskId and status required" }, { status: 400 });
  }

  const task = await prisma.punchListTask.update({
    where: { id: taskId, projectId: project.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ task });
}
