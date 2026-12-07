import { ProjectPhase, QuoteStatus } from "@prisma/client";

export const PROJECT_PHASES_ORDER: ProjectPhase[] = [
  "PLANNING",
  "PERMITTING",
  "FOUNDATION",
  "STRUCTURAL",
  "MEP_FINISHING",
  "HANDOVER",
];

export const PHASE_PROGRESS_MAP: Record<ProjectPhase, number> = {
  PLANNING: 10,
  PERMITTING: 25,
  FOUNDATION: 45,
  STRUCTURAL: 70,
  MEP_FINISHING: 90,
  HANDOVER: 100,
  ON_HOLD: 0,
};

const ALLOWED_TRANSITIONS: Record<ProjectPhase, ProjectPhase[]> = {
  PLANNING: ["PERMITTING", "ON_HOLD"],
  PERMITTING: ["FOUNDATION", "PLANNING", "ON_HOLD"],
  FOUNDATION: ["STRUCTURAL", "ON_HOLD"],
  STRUCTURAL: ["MEP_FINISHING", "ON_HOLD"],
  MEP_FINISHING: ["HANDOVER", "ON_HOLD"],
  HANDOVER: [],
  ON_HOLD: ["PLANNING", "PERMITTING", "FOUNDATION", "STRUCTURAL", "MEP_FINISHING"],
};

export function canTransitionPhase(from: ProjectPhase, to: ProjectPhase): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getAllowedNextPhases(current: ProjectPhase): ProjectPhase[] {
  return ALLOWED_TRANSITIONS[current] ?? [];
}

export type SandboxAction = "succeeded" | "failed" | "cancelled";

export function resolveSandboxQuoteUpdate(
  currentStatus: QuoteStatus,
  action: SandboxAction
): { nextStatus: QuoteStatus; sandboxState: string } | null {
  if (currentStatus === "ACCEPTED" || currentStatus === "CANCELLED") {
    return null;
  }
  switch (action) {
    case "succeeded":
      return { nextStatus: "ACCEPTED", sandboxState: "SUCCEEDED" };
    case "failed":
      return { nextStatus: "FAILED", sandboxState: "FAILED" };
    case "cancelled":
      return { nextStatus: "CANCELLED", sandboxState: "CANCELLED" };
    default:
      return null;
  }
}
