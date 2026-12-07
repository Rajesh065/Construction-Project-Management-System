import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getSessionActor, revokeCurrentSession } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const actor = await getSessionActor();
  await revokeCurrentSession();
  await clearSessionCookie();

  if (actor) {
    await logAuditEvent({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "USER_LOGOUT",
      resource: "Session",
      ipAddress: req.headers.get("x-forwarded-for") ?? "127.0.0.1",
    });
  }

  return NextResponse.json({ ok: true });
}
