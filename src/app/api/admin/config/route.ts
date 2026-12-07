import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canManagePlatformConfig } from "@/lib/rbac";
import { updateConfigSchema } from "@/lib/validators";
import { logAuditEvent } from "@/lib/audit";

export async function PATCH(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (!canManagePlatformConfig(actor)) {
    return forbiddenResponse("Only the Principal Owner can modify platform governance rules.");
  }

  const body = await req.json();
  const parsed = updateConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid config key or value" }, { status: 400 });
  }

  const updated = await prisma.platformConfig.update({
    where: { key: parsed.data.key },
    data: { value: parsed.data.value },
  });

  await logAuditEvent({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "PLATFORM_CONFIG_UPDATED",
    resource: "PlatformConfig",
    resourceId: updated.key,
    details: `Set ${updated.key} = ${updated.value}`,
  });

  return NextResponse.json({ config: updated });
}
