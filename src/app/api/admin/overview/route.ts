import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canViewAuditLogs, canViewDevOutbox } from "@/lib/rbac";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const [zones, subcontractors, promoCodes, configs] = await Promise.all([
    prisma.regionalZone.findMany({ orderBy: { code: "asc" } }),
    prisma.subcontractor.findMany({
      include: { zone: { select: { code: true, name: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.promoCode.findMany({ orderBy: { code: "asc" } }),
    prisma.platformConfig.findMany({ orderBy: { key: "asc" } }),
  ]);

  if (!canViewAuditLogs(actor) && actor.role !== "MANAGER") {
    return forbiddenResponse("Governance overview requires Manager, Admin, or Owner role.");
  }

  const auditLogs = canViewAuditLogs(actor)
    ? await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 })
    : [];

  const devOutbox = canViewDevOutbox(actor)
    ? await prisma.devOutbox.findMany({ orderBy: { createdAt: "desc" }, take: 25 })
    : [];

  const users = canViewAuditLogs(actor)
    ? await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          title: true,
          isActive: true,
          emailVerified: true,
          zone: { select: { code: true } },
        },
        orderBy: { role: "asc" },
      })
    : [];

  return NextResponse.json({
    zones,
    subcontractors,
    promoCodes,
    configs,
    auditLogs,
    devOutbox,
    users,
  });
}
