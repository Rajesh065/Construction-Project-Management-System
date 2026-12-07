import { describe, it, expect } from "vitest";
import {
  phaseTransitionSchema,
  createRfiSchema,
  createFieldLogSchema,
  createPunchTaskSchema,
} from "../src/lib/validators";

describe("Project & field operations Zod validators", () => {
  it("validates phase transitions and rejects empty notes", () => {
    expect(
      phaseTransitionSchema.safeParse({ toPhase: "STRUCTURAL", notes: "Steel erected" }).success
    ).toBe(true);
    expect(
      phaseTransitionSchema.safeParse({ toPhase: "INVALID", notes: "ok" }).success
    ).toBe(false);
  });

  it("validates RFIs, field logs, and punch tasks", () => {
    expect(
      createRfiSchema.safeParse({
        subject: "Beam splice detail",
        question: "Confirm bolt grade for W24x76 splice.",
      }).success
    ).toBe(true);

    expect(
      createFieldLogSchema.safeParse({
        weather: "Clear",
        crewCount: 25,
        safetyScore: 105, // invalid > 100
        summary: "Pouring slab.",
      }).success
    ).toBe(false);

    expect(
      createPunchTaskSchema.safeParse({
        title: "Firestop sleeve",
        location: "Level 4",
        trade: "MEP",
      }).success
    ).toBe(true);
  });
});
