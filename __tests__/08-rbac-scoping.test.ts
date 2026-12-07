import { describe, it, expect } from "vitest";
import { canAccessProject, buildProjectScopeWhere } from "../src/lib/rbac";

const sampleProject = {
  zoneId: "zone-ne",
  clientId: "client-1",
  engineerId: "eng-1",
  managerId: "mgr-1",
};

describe("RBAC project & zone scoping", () => {
  it("grants OWNER and ADMIN global access", () => {
    expect(
      canAccessProject({ id: "o1", email: "o@a.io", name: "O", role: "OWNER", zoneId: null, organizationId: null }, sampleProject)
    ).toBe(true);
    expect(
      buildProjectScopeWhere({ id: "a1", email: "a@a.io", name: "A", role: "ADMIN", zoneId: null, organizationId: null })
    ).toEqual({});
  });

  it("scopes MANAGER by zone, ENGINEER by assignment, CLIENT by ownership", () => {
    expect(
      canAccessProject({ id: "mgr-2", email: "m@a.io", name: "M", role: "MANAGER", zoneId: "zone-sw", organizationId: null }, sampleProject)
    ).toBe(false);
    expect(
      canAccessProject({ id: "eng-1", email: "e@a.io", name: "E", role: "ENGINEER", zoneId: "zone-ne", organizationId: null }, sampleProject)
    ).toBe(true);
    expect(
      canAccessProject({ id: "client-2", email: "c@a.io", name: "C", role: "CLIENT", zoneId: "zone-ne", organizationId: null }, sampleProject)
    ).toBe(false);
  });
});
