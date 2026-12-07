import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";
import { buildProjectScopeWhere } from "../src/lib/rbac";

describe("Cross-tenant & zone scoping in Prisma queries", () => {
  it("prevents Meridian client from seeing Helios projects", async () => {
    const meridian = await prisma.user.findUnique({ where: { email: "client@apexbuild.io" } });
    expect(meridian).not.toBeNull();

    const projects = await prisma.project.findMany({
      where: buildProjectScopeWhere(meridian!),
    });

    expect(projects.length).toBeGreaterThan(0);
    expect(projects.every((p) => p.clientId === meridian!.id)).toBe(true);
    expect(projects.some((p) => p.code === "PRJ-2026-201")).toBe(false);
  });
});
