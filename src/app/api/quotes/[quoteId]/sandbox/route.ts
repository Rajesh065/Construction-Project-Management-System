import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenResponse, getSessionActor, unauthorizedResponse } from "@/lib/auth";
import { canAcceptSandboxQuote, canAccessProject } from "@/lib/rbac";
import { sandboxQuoteActionSchema } from "@/lib/validators";
import { calculateBoqTotals } from "@/lib/boq";
import { resolveSandboxQuoteUpdate } from "@/lib/lifecycle";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ quoteId: string }> }
) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();
  if (!canAcceptSandboxQuote(actor)) {
    return forbiddenResponse("Only clients, owners, or admins can execute quote acceptance.");
  }

  const { quoteId } = await context.params;
  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    include: {
      project: true,
      lineItems: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!quote) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }
  if (!canAccessProject(actor, quote.project)) {
    return forbiddenResponse();
  }

  const body = await req.json();
  const parsed = sandboxQuoteActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sandbox action" }, { status: 400 });
  }

  const transition = resolveSandboxQuoteUpdate(quote.status, parsed.data.action);
  if (!transition) {
    return NextResponse.json(
      { error: `Quote in status ${quote.status} cannot transition via ${parsed.data.action}` },
      { status: 400 }
    );
  }

  // Re-calculate server-side if a promoCode is supplied
  let updateFinancials: Record<string, unknown> = {};
  if (parsed.data.promoCode !== undefined) {
    const code = parsed.data.promoCode.trim().toUpperCase();
    const promo = code
      ? await prisma.promoCode.findUnique({ where: { code } })
      : null;

    if (code && (!promo || !promo.active)) {
      return NextResponse.json(
        { error: `Promo/contract code "${code}" is invalid or inactive.` },
        { status: 400 }
      );
    }

    const totals = calculateBoqTotals(
      quote.lineItems.map((li) => ({
        category: li.category,
        description: li.description,
        unit: li.unit,
        quantity: li.quantity,
        unitPrice: li.unitPrice,
      })),
      {
        taxRate: quote.taxRate,
        retentionRate: quote.project.retentionRate,
        commissionRate: 2.5,
        promo,
      }
    );

    updateFinancials = {
      promoCode: totals.promoApplied,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      retentionAmount: totals.retentionAmount,
      commissionAmount: totals.commissionAmount,
      totalAmount: totals.totalAmount,
    };
  }

  const updated = await prisma.quote.update({
    where: { id: quote.id },
    data: {
      ...updateFinancials,
      status: transition.nextStatus,
      sandboxState: transition.sandboxState,
      approvedById: transition.nextStatus === "ACCEPTED" ? actor.id : quote.approvedById,
    },
    include: {
      lineItems: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { name: true, role: true } },
      approvedBy: { select: { name: true, role: true } },
    },
  });

  if (transition.nextStatus === "ACCEPTED") {
    await prisma.project.update({
      where: { id: quote.projectId },
      data: {
        budgetSpent: { increment: updated.totalAmount },
      },
    });
  }

  await logAuditEvent({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: `QUOTE_SANDBOX_${transition.sandboxState}`,
    resource: "Quote",
    resourceId: quote.id,
    details: `Quote ${quote.code} -> ${transition.nextStatus} ($${updated.totalAmount})`,
  });

  return NextResponse.json({ quote: updated });
}
