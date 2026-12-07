import { describe, it, expect } from "vitest";
import { canTransitionPhase, getAllowedNextPhases, PHASE_PROGRESS_MAP } from "../src/lib/lifecycle";

describe("Project phase lifecycle state machine", () => {
  it("allows valid sequential phase transitions", () => {
    expect(canTransitionPhase("PLANNING", "PERMITTING")).toBe(true);
    expect(canTransitionPhase("PERMITTING", "FOUNDATION")).toBe(true);
    expect(canTransitionPhase("FOUNDATION", "STRUCTURAL")).toBe(true);
    expect(canTransitionPhase("STRUCTURAL", "MEP_FINISHING")).toBe(true);
    expect(canTransitionPhase("MEP_FINISHING", "HANDOVER")).toBe(true);
  });

  it("rejects skipping phases or transitioning out of HANDOVER", () => {
    expect(canTransitionPhase("PLANNING", "STRUCTURAL")).toBe(false);
    expect(canTransitionPhase("HANDOVER", "PLANNING")).toBe(false);
    expect(getAllowedNextPhases("HANDOVER")).toEqual([]);
    expect(PHASE_PROGRESS_MAP.HANDOVER).toBe(100);
  });
});
