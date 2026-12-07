export interface BoqLineItemInput {
  category: string;
  description: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export interface PromoRule {
  code: string;
  discountPct: number;
  maxDiscount: number;
  minSubtotal: number;
  active: boolean;
  expiresAt?: Date | null;
}

export interface BoqCalculationOptions {
  taxRate?: number; // e.g., 8.25 (%)
  retentionRate?: number; // e.g., 10 (%)
  commissionRate?: number; // e.g., 2.5 (%)
  maxDiscountCapPct?: number; // e.g., 25 (%)
  promo?: PromoRule | null;
}

export interface BoqCalculationResult {
  lineItems: Array<BoqLineItemInput & { lineTotal: number; sortOrder: number }>;
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxRate: number;
  taxAmount: number;
  retentionAmount: number;
  commissionAmount: number;
  totalAmount: number;
  promoApplied: string | null;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Server-side authoritative BOQ calculation for line items, promo/contract discounts,
 * tax, retention holdback, and platform/principal commission.
 */
export function calculateBoqTotals(
  items: BoqLineItemInput[],
  options: BoqCalculationOptions = {}
): BoqCalculationResult {
  const taxRate = options.taxRate ?? 8.25;
  const retentionRate = options.retentionRate ?? 10;
  const commissionRate = options.commissionRate ?? 2.5;
  const maxDiscountCapPct = options.maxDiscountCapPct ?? 25;

  const computedItems = items.map((item, idx) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    const lineTotal = roundCurrency(qty * price);
    return {
      ...item,
      quantity: qty,
      unitPrice: price,
      lineTotal,
      sortOrder: idx + 1,
    };
  });

  const subtotal = roundCurrency(
    computedItems.reduce((sum, item) => sum + item.lineTotal, 0)
  );

  let discountAmount = 0;
  let promoApplied: string | null = null;

  if (options.promo && options.promo.active) {
    const now = new Date();
    const notExpired = !options.promo.expiresAt || options.promo.expiresAt > now;
    if (notExpired && subtotal >= options.promo.minSubtotal) {
      const effectivePct = Math.min(options.promo.discountPct, maxDiscountCapPct);
      const rawDiscount = (subtotal * effectivePct) / 100;
      discountAmount = roundCurrency(
        Math.min(rawDiscount, options.promo.maxDiscount)
      );
      promoApplied = options.promo.code;
    }
  }

  const taxableAmount = roundCurrency(Math.max(0, subtotal - discountAmount));
  const taxAmount = roundCurrency((taxableAmount * taxRate) / 100);
  const grossWithTax = roundCurrency(taxableAmount + taxAmount);
  const retentionAmount = roundCurrency((taxableAmount * retentionRate) / 100);
  const commissionAmount = roundCurrency((taxableAmount * commissionRate) / 100);
  const totalAmount = roundCurrency(Math.max(0, grossWithTax - retentionAmount));

  return {
    lineItems: computedItems,
    subtotal,
    discountAmount,
    taxableAmount,
    taxRate,
    taxAmount,
    retentionAmount,
    commissionAmount,
    totalAmount,
    promoApplied,
  };
}
