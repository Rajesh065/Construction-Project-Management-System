import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateRandomToken, hashPassword } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validators";
import { createDbSession, setSessionCookie } from "@/lib/auth";
import { deliverEmailOrOutbox, logAuditEvent } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = checkRateLimit(`signup:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid signup input" },
        { status: 400 }
      );
    }

    const { name, email, password, phone } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const verifyToken = generateRandomToken(24);
    const passwordHash = hashPassword(password);

    // Public registration ALWAYS assigns CLIENT role (never OWNER/ADMIN/MANAGER/ENGINEER)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone: phone ?? null,
        role: Role.CLIENT,
        emailVerified: false,
        emailVerifyToken: verifyToken,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
      },
    });

    await deliverEmailOrOutbox({
      toEmail: user.email,
      subject: "Verify your ApexBuild CPMS account",
      body: `Welcome ${user.name}. Verify your email using token: ${verifyToken} or visit /verify-email?token=${verifyToken}`,
      type: "EMAIL_VERIFICATION",
      token: verifyToken,
    });

    const { jwt, expiresAt } = await createDbSession({
      userId: user.id,
      role: user.role,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent"),
    });
    await setSessionCookie(jwt, expiresAt);

    await logAuditEvent({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "USER_SIGNUP",
      resource: "User",
      resourceId: user.id,
      details: "Public registration assigned CLIENT role",
      ipAddress: ip,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to process registration." }, { status: 500 });
  }
}
