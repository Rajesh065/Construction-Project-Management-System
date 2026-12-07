import { describe, it, expect } from "vitest";
import { canTransitionPhase, PHASE_PROGRESS_MAP } from "../src/lib/lifecycle";
import { prisma } from "../src/lib/prisma";

describe("E2E phase workflow & persistence", () => {
  it("verifies seeded phase stage events match project phase progression", async () => {
    const proj = await prisma.project.findUnique({
      where: { code: "PRJ-2026-101" },
      include: { phaseEvents: true },
    });
    expect(proj).not.toBeNull();
    expect(proj!.phaseEvents.length).toBeGreaterThanOrEqual(3);
    expect(canTransitionPhase(proj!.phase, "MEP_FINISHING")).toBe(true);
    expect(PHASE_PROGRESS_MAP.MEP_FINISHING).toBe(90);
  });
});
