import { describe, it, expect } from "vitest";
import { resolveSandboxQuoteUpdate } from "../src/lib/lifecycle";

describe("Sandbox quote acceptance state machine", () => {
  it("transitions SENT quotes to ACCEPTED, FAILED, or CANCELLED", () => {
    expect(resolveSandboxQuoteUpdate("SENT", "succeeded")).toEqual({
      nextStatus: "ACCEPTED",
      sandboxState: "SUCCEEDED",
    });
    expect(resolveSandboxQuoteUpdate("SENT", "failed")).toEqual({
      nextStatus: "FAILED",
      sandboxState: "FAILED",
    });
    expect(resolveSandboxQuoteUpdate("SENT", "cancelled")).toEqual({
      nextStatus: "CANCELLED",
      sandboxState: "CANCELLED",
    });
  });

  it("blocks transitions on already ACCEPTED or CANCELLED quotes", () => {
    expect(resolveSandboxQuoteUpdate("ACCEPTED", "failed")).toBeNull();
    expect(resolveSandboxQuoteUpdate("CANCELLED", "succeeded")).toBeNull();
  });
});
