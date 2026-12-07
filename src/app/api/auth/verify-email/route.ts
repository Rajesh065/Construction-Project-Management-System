import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyEmailSchema } from "@/lib/validators";
import { logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification token." }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: { emailVerifyToken: parsed.data.token },
    });

    if (!user) {
      return NextResponse.json({ error: "Verification token not found." }, { status: 404 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, emailVerifyToken: null },
    });

    await logAuditEvent({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "EMAIL_VERIFIED",
      resource: "User",
      resourceId: user.id,
    });

    return NextResponse.json({ message: "Email verified successfully." });
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
