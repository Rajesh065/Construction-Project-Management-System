import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateRandomToken } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validators";
import { deliverEmailOrOutbox, logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (user) {
      const resetToken = generateRandomToken(24);
      const resetTokenExp = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken, resetTokenExp },
      });

      await deliverEmailOrOutbox({
        toEmail: user.email,
        subject: "ApexBuild CPMS Password Reset",
        body: `Use reset token ${resetToken} at /reset-password?token=${resetToken} (valid for 1 hour).`,
        type: "PASSWORD_RESET",
        token: resetToken,
      });

      await logAuditEvent({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "PASSWORD_RESET_REQUESTED",
        resource: "User",
        resourceId: user.id,
        ipAddress: ip,
      });
    }

    // Always return generic success to prevent email enumeration
    return NextResponse.json({
      message: "If an account exists for that email, a reset link has been queued.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}
