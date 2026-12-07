import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";

describe("Seeded database integrity", () => {
  it("contains all 5 RBAC roles, 3 regional zones, and demo projects", async () => {
    const roles = await prisma.user.groupBy({ by: ["role"] });
    const roleSet = new Set(roles.map((r) => r.role));
    expect(roleSet.has("OWNER")).toBe(true);
    expect(roleSet.has("ADMIN")).toBe(true);
    expect(roleSet.has("MANAGER")).toBe(true);
    expect(roleSet.has("ENGINEER")).toBe(true);
    expect(roleSet.has("CLIENT")).toBe(true);

    const zonesCount = await prisma.regionalZone.count();
    const projectsCount = await prisma.project.count();
    expect(zonesCount).toBeGreaterThanOrEqual(3);
    expect(projectsCount).toBeGreaterThanOrEqual(4);
  });
});
