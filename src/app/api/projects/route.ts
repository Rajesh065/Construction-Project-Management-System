import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { buildProjectScopeWhere } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const { searchParams } = new URL(req.url);
  const phase = searchParams.get("phase");
  const zoneId = searchParams.get("zoneId");
  const query = searchParams.get("q")?.trim();

  const scopeWhere = buildProjectScopeWhere(actor);

  const projects = await prisma.project.findMany({
    where: {
      AND: [
        scopeWhere,
        phase && phase !== "ALL" ? { phase: phase as never } : {},
        zoneId && zoneId !== "ALL" ? { zoneId } : {},
        query
          ? {
              OR: [
                { title: { contains: query } },
                { code: { contains: query } },
                { sector: { contains: query } },
              ],
            }
          : {},
      ],
    },
    include: {
      zone: { select: { id: true, code: true, name: true } },
      clientOrg: { select: { id: true, name: true } },
      engineer: { select: { id: true, name: true, email: true } },
      manager: { select: { id: true, name: true, email: true } },
      _count: {
        select: { rfis: true, quotes: true, fieldLogs: true, punchTasks: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ projects });
}
