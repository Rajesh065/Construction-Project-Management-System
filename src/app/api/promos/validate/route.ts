import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionActor, unauthorizedResponse } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const actor = await getSessionActor();
  if (!actor) return unauthorizedResponse();

  const body = await req.json();
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  const subtotal = Number(body.subtotal) || 0;

  if (!code) {
    return NextResponse.json({ error: "Promo code is required" }, { status: 400 });
  }

  const promo = await prisma.promoCode.findUnique({ where: { code } });
  if (!promo || !promo.active) {
    return NextResponse.json({ valid: false, error: "Code is invalid or inactive." }, { status: 404 });
  }

  if (promo.expiresAt && promo.expiresAt < new Date()) {
    return NextResponse.json({ valid: false, error: "Code has expired." }, { status: 400 });
  }

  if (subtotal < promo.minSubtotal) {
    return NextResponse.json(
      { valid: false, error: `Minimum subtotal of $${promo.minSubtotal.toLocaleString()} required.` },
      { status: 400 }
    );
  }

  const estimatedDiscount = Math.min((subtotal * promo.discountPct) / 100, promo.maxDiscount);

  return NextResponse.json({
    valid: true,
    promo: {
      code: promo.code,
      description: promo.description,
      discountPct: promo.discountPct,
      maxDiscount: promo.maxDiscount,
      estimatedDiscount,
    },
  });
}
