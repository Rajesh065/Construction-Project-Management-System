import { NextResponse } from "next/server";
import { getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
      zoneId: true,
      organizationId: true,
      zone: { select: { code: true, name: true } },
      organization: { select: { name: true } },
    },
  });

  if (!user) return unauthorizedResponse();
  return NextResponse.json({ user });
}
