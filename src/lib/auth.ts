import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { generateRandomToken, hashToken, signJwt, verifyJwt } from "./crypto";
import type { AuthenticatedActor } from "./rbac";

export const SESSION_COOKIE_NAME = "apexbuild_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export async function createDbSession(params: {
  userId: string;
  role: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ jwt: string; expiresAt: Date }> {
  const rawSid = generateRandomToken(24);
  const tokenHash = hashToken(rawSid);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId: params.userId,
      expiresAt,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
    },
  });

  const jwt = signJwt(
    {
      sub: params.userId,
      role: params.role,
      sid: rawSid,
    },
    SESSION_TTL_SECONDS
  );

  return { jwt, expiresAt };
}

export async function setSessionCookie(jwt: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Resolve the currently authenticated user from the HTTP-only JWT cookie and DB session table.
 */
export async function getSessionActor(): Promise<AuthenticatedActor | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifyJwt(token);
    if (!payload) return null;

    const tokenHash = hashToken(payload.sid);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            zoneId: true,
            organizationId: true,
            isActive: true,
          },
        },
      },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return null;
    }

    if (!session.user || !session.user.isActive) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      zoneId: session.user.zoneId,
      organizationId: session.user.organizationId,
    };
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return;
    const payload = verifyJwt(token);
    if (!payload) return;
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(payload.sid), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // Ignore errors during logout
  }
}

export function unauthorizedResponse(message = "Authentication required"): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbiddenResponse(message = "Forbidden: insufficient permissions"): NextResponse {
  return NextResponse.json({ error: message }, { status: 403 });
}
