import { describe, it, expect } from "vitest";
import {
  createQuoteSchema,
  sandboxQuoteActionSchema,
  createTicketSchema,
} from "../src/lib/validators";

describe("BOQ & Support Ticket Zod validators", () => {
  it("requires at least one line item for BOQ quotes", () => {
    expect(
      createQuoteSchema.safeParse({
        title: "Empty Quote",
        lineItems: [],
      }).success
    ).toBe(false);

    expect(
      createQuoteSchema.safeParse({
        title: "Steel Package",
        lineItems: [
          { category: "Steel", description: "Columns", unit: "TON", quantity: 5, unitPrice: 3000 },
        ],
      }).success
    ).toBe(true);
  });

  it("validates sandbox actions and support tickets", () => {
    expect(sandboxQuoteActionSchema.safeParse({ action: "succeeded" }).success).toBe(true);
    expect(sandboxQuoteActionSchema.safeParse({ action: "hacked" }).success).toBe(false);
    expect(
      createTicketSchema.safeParse({
        subject: "Billing retention inquiry",
        description: "Please clarify 10% retention release schedule.",
      }).success
    ).toBe(true);
  });
});
