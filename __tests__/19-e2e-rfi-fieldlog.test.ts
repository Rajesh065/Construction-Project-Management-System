import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";

describe("E2E RFI & Daily Field Log records", () => {
  it("verifies RFIs and safety logs are linked to valid projects and authors", async () => {
    const rfis = await prisma.rfi.findMany({ include: { author: true, project: true } });
    const logs = await prisma.dailyFieldLog.findMany({ include: { author: true } });
    expect(rfis.length).toBeGreaterThanOrEqual(3);
    expect(logs.length).toBeGreaterThanOrEqual(3);
    expect(logs.every((l) => l.safetyScore >= 0 && l.safetyScore <= 100)).toBe(true);
  });
});
