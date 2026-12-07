import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canManageUsersAndZones } from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

export async function PATCH(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (!canManageUsersAndZones(actor)) {
    return forbiddenResponse("Only Admin or Owner can moderate subcontractors.");
  }

  const body = await req.json();
  const id = typeof body.id === "string" ? body.id : "";
  const isApproved = Boolean(body.isApproved);
  if (!id) {
    return NextResponse.json({ error: "Subcontractor id is required" }, { status: 400 });
  }

  const sub = await prisma.subcontractor.update({
    where: { id },
    data: {
      isApproved,
      complianceStatus: isApproved ? "VERIFIED" : "SUSPENDED",
    },
  });

  await logAuditEvent({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: isApproved ? "SUBCONTRACTOR_APPROVED" : "SUBCONTRACTOR_SUSPENDED",
    resource: "Subcontractor",
    resourceId: sub.id,
    details: `${sub.name} -> ${sub.complianceStatus}`,
  });

  return NextResponse.json({ subcontractor: sub });
}
