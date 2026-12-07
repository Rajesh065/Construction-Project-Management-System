import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";
import { calculateBoqTotals } from "../src/lib/boq";

describe("E2E BOQ quote & promo persistence", () => {
  it("verifies seeded BOQ quotes match server-calculated totals", async () => {
    const quote = await prisma.quote.findUnique({
      where: { code: "BOQ-101-004" },
      include: { lineItems: true, project: true },
    });
    expect(quote).not.toBeNull();
    const recomputed = calculateBoqTotals(quote!.lineItems, {
      taxRate: quote!.taxRate,
      retentionRate: quote!.project.retentionRate,
      commissionRate: 2.5,
    });
    expect(quote!.subtotal).toBe(recomputed.subtotal);
    expect(quote!.totalAmount).toBe(recomputed.totalAmount);
  });
});
