import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAccessProject, canCreateBoqQuote } from "@/lib/rbac";
import { createQuoteSchema } from "@/lib/validators";
import { calculateBoqTotals } from "@/lib/boq";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (!canCreateBoqQuote(actor)) {
    return forbiddenResponse("Only engineering, management, or admin staff can issue BOQ quotes.");
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canAccessProject(actor, project)) return forbiddenResponse();

  const body = await req.json();
  const parsed = createQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid BOQ quote payload" },
      { status: 400 }
    );
  }

  const configs = await prisma.platformConfig.findMany();
  const configMap = Object.fromEntries(configs.map((c) => [c.key, Number(c.value)]));
  const taxRate = configMap.DEFAULT_TAX_RATE || 8.25;
  const commissionRate = configMap.PLATFORM_COMMISSION_RATE || 2.5;
  const maxDiscountCapPct = configMap.MAX_DISCOUNT_CAP_PCT || 20;

  let promo = null;
  if (parsed.data.promoCode) {
    promo = await prisma.promoCode.findUnique({
      where: { code: parsed.data.promoCode.toUpperCase() },
    });
  }

  const totals = calculateBoqTotals(parsed.data.lineItems, {
    taxRate,
    retentionRate: project.retentionRate,
    commissionRate,
    maxDiscountCapPct,
    promo,
  });

  const count = await prisma.quote.count({ where: { projectId: project.id } });
  const prefix = parsed.data.type === "CHANGE_ORDER" ? "CO" : "BOQ";
  const code = `${prefix}-${project.code.slice(-3)}-${String(count + 1).padStart(3, "0")}`;

  const quote = await prisma.quote.create({
    data: {
      projectId: project.id,
      code,
      title: parsed.data.title,
      type: parsed.data.type,
      status: "SENT",
      promoCode: totals.promoApplied,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxRate: totals.taxRate,
      taxAmount: totals.taxAmount,
      retentionAmount: totals.retentionAmount,
      commissionAmount: totals.commissionAmount,
      totalAmount: totals.totalAmount,
      notes: parsed.data.notes ?? null,
      createdById: actor.id,
      lineItems: {
        create: totals.lineItems,
      },
    },
    include: {
      lineItems: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { name: true, role: true } },
    },
  });

  await logAuditEvent({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "BOQ_QUOTE_CREATED",
    resource: "Quote",
    resourceId: quote.id,
    details: `Issued ${quote.code} ($${quote.totalAmount}) for ${project.code}`,
  });

  return NextResponse.json({ quote }, { status: 201 });
}
