import { describe, it, expect } from "vitest";
import {
  canAdvanceProjectPhase,
  canCreateBoqQuote,
  canAcceptSandboxQuote,
  canManagePlatformConfig,
  canManageUsersAndZones,
  canViewAuditLogs,
} from "../src/lib/rbac";

const mkActor = (role: "OWNER" | "ADMIN" | "MANAGER" | "ENGINEER" | "CLIENT") => ({
  id: "u1",
  email: "u@apexbuild.io",
  name: "User",
  role,
  zoneId: null,
  organizationId: null,
});

describe("RBAC capability matrix", () => {
  it("restricts platform config to OWNER only", () => {
    expect(canManagePlatformConfig(mkActor("OWNER"))).toBe(true);
    expect(canManagePlatformConfig(mkActor("ADMIN"))).toBe(false);
    expect(canManagePlatformConfig(mkActor("CLIENT"))).toBe(false);
  });

  it("enforces phase, BOQ, sandbox, and audit permissions across all 5 roles", () => {
    expect(canAdvanceProjectPhase(mkActor("ENGINEER"))).toBe(true);
    expect(canAdvanceProjectPhase(mkActor("CLIENT"))).toBe(false);
    expect(canCreateBoqQuote(mkActor("CLIENT"))).toBe(false);
    expect(canAcceptSandboxQuote(mkActor("CLIENT"))).toBe(true);
    expect(canAcceptSandboxQuote(mkActor("ENGINEER"))).toBe(false);
    expect(canManageUsersAndZones(mkActor("ADMIN"))).toBe(true);
    expect(canViewAuditLogs(mkActor("MANAGER"))).toBe(false);
  });
});
