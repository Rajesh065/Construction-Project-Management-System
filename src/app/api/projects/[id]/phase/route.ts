import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject, canAdvanceProjectPhase } from "@/lib/rbac";
import { phaseTransitionSchema } from "@/lib/validators";
import { canTransitionPhase, PHASE_PROGRESS_MAP } from "@/lib/lifecycle";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (!canAdvanceProjectPhase(actor)) {
    return forbiddenResponse("Clients cannot directly advance construction phases.");
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  if (!canAccessProject(actor, project)) {
    return forbiddenResponse();
  }

  const body = await req.json();
  const parsed = phaseTransitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid phase transition payload" },
      { status: 400 }
    );
  }

  const { toPhase, notes } = parsed.data;
  if (!canTransitionPhase(project.phase, toPhase)) {
    return NextResponse.json(
      { error: `Invalid lifecycle transition from ${project.phase} to ${toPhase}` },
      { status: 400 }
    );
  }

  const nextProgress =
    toPhase === "ON_HOLD" ? project.progressPct : PHASE_PROGRESS_MAP[toPhase];

  const [updatedProject, event] = await prisma.$transaction([
    prisma.project.update({
      where: { id: project.id },
      data: {
        phase: toPhase,
        progressPct: nextProgress,
      },
    }),
    prisma.phaseStageEvent.create({
      data: {
        projectId: project.id,
        fromPhase: project.phase,
        toPhase,
        notes,
        actorId: actor.id,
      },
      include: { actor: { select: { name: true, role: true } } },
    }),
  ]);

  await logAuditEvent({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "PROJECT_PHASE_TRANSITION",
    resource: "Project",
    resourceId: project.id,
    details: `${project.phase} -> ${toPhase}: ${notes}`,
  });

  return NextResponse.json({ project: updatedProject, event });
}
