import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject } from "@/lib/rbac";
import { createFieldLogSchema } from "@/lib/validators";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (actor.role === "CLIENT") {
    return forbiddenResponse("Clients cannot author field inspection logs.");
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canAccessProject(actor, project)) return forbiddenResponse();

  const body = await req.json();
  const parsed = createFieldLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid field log" },
      { status: 400 }
    );
  }

  const log = await prisma.dailyFieldLog.create({
    data: {
      projectId: project.id,
      weather: parsed.data.weather,
      crewCount: parsed.data.crewCount,
      safetyScore: parsed.data.safetyScore,
      incidentsCount: parsed.data.incidentsCount,
      summary: parsed.data.summary,
      hazardsNoted: parsed.data.hazardsNoted ?? null,
      authorId: actor.id,
    },
    include: { author: { select: { name: true, role: true } } },
  });

  return NextResponse.json({ log }, { status: 201 });
}
