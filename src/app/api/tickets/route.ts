import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canManageUsersAndZones } from "@/lib/rbac";
import { createTicketSchema, resolveTicketSchema } from "@/lib/validators";

export async function GET() {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const isAdminOrOwner = canManageUsersAndZones(actor);
  const tickets = await prisma.supportTicket.findMany({
    where: isAdminOrOwner ? {} : { userId: actor.id },
    include: {
      user: { select: { name: true, email: true, role: true } },
      project: { select: { code: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tickets });
}

export async function POST(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const body = await req.json();
  const parsed = createTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid ticket payload" },
      { status: 400 }
    );
  }

  const count = await prisma.supportTicket.count();
  const ticket = await prisma.supportTicket.create({
    data: {
      ticketNumber: `TKT-2026-${String(count + 100)}`,
      userId: actor.id,
      projectId: parsed.data.projectId || null,
      subject: parsed.data.subject,
      description: parsed.data.description,
      category: parsed.data.category,
      priority: parsed.data.priority,
    },
  });

  return NextResponse.json({ ticket }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (!canManageUsersAndZones(actor)) {
    return forbiddenResponse("Only Admin or Owner can resolve support tickets.");
  }

  const body = await req.json();
  const ticketId = typeof body.ticketId === "string" ? body.ticketId : "";
  const parsed = resolveTicketSchema.safeParse(body);
  if (!ticketId || !parsed.success) {
    return NextResponse.json({ error: "Valid ticketId and resolution required" }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      status: parsed.data.status,
      resolutionNotes: parsed.data.resolutionNotes,
      resolvedById: actor.id,
    },
  });

  return NextResponse.json({ ticket });
}
