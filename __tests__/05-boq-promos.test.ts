import { describe, it, expect } from "vitest";
import { calculateBoqTotals } from "../src/lib/boq";

describe("BOQ promo and contract discount rules", () => {
  it("applies promo discount capped by maxDiscount and maxDiscountCapPct", () => {
    const result = calculateBoqTotals(
      [{ category: "Steel", description: "Girders", unit: "TON", quantity: 100, unitPrice: 1000 }],
      {
        taxRate: 8,
        retentionRate: 10,
        maxDiscountCapPct: 12,
        promo: {
          code: "STEEL15",
          discountPct: 15, // capped to 12%
          maxDiscount: 20000,
          minSubtotal: 50000,
          active: true,
        },
      }
    );

    expect(result.subtotal).toBe(100000);
    expect(result.discountAmount).toBe(12000);
    expect(result.promoApplied).toBe("STEEL15");
  });

  it("ignores inactive or expired promo codes", () => {
    const result = calculateBoqTotals(
      [{ category: "Concrete", description: "Slab", unit: "CY", quantity: 100, unitPrice: 200 }],
      {
        promo: {
          code: "EXPIRED20",
          discountPct: 20,
          maxDiscount: 5000,
          minSubtotal: 1000,
          active: false,
        },
      }
    );

    expect(result.discountAmount).toBe(0);
    expect(result.promoApplied).toBeNull();
  });
});
