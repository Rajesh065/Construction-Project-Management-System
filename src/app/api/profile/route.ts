import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validators";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const user = await prisma.user.findUnique({
    where: { id: actor.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      title: true,
      phone: true,
      emailVerified: true,
      createdAt: true,
      zone: { select: { code: true, name: true } },
      organization: { select: { name: true, industry: true } },
    },
  });

  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: actor.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
      title: parsed.data.title ?? null,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      title: true,
      phone: true,
    },
  });

  return NextResponse.json({ user: updated });
}
