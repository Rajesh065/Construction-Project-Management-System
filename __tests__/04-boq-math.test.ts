import { describe, it, expect } from "vitest";
import { calculateBoqTotals } from "../src/lib/boq";

describe("BOQ server-side financial calculation", () => {
  it("calculates subtotal, tax, retention, commission, and net total accurately", () => {
    const result = calculateBoqTotals(
      [
        { category: "Steel", description: "Wide Flange", unit: "TON", quantity: 10, unitPrice: 3000 },
        { category: "Deck", description: "Metal Deck", unit: "SQFT", quantity: 1000, unitPrice: 5 },
      ],
      { taxRate: 8, retentionRate: 10, commissionRate: 2.5 }
    );

    expect(result.subtotal).toBe(35000);
    expect(result.discountAmount).toBe(0);
    expect(result.taxAmount).toBe(2800);
    expect(result.retentionAmount).toBe(3500);
    expect(result.commissionAmount).toBe(875);
    expect(result.totalAmount).toBe(34300); // 35000 + 2800 - 3500
  });
});
