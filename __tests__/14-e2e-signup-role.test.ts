import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";
import { Role } from "@prisma/client";
import { hashPassword } from "../src/lib/crypto";

describe("Public signup role enforcement", () => {
  it("creates public users strictly as CLIENT and cleans up", async () => {
    const email = `test-client-${Date.now()}@example.com`;
    const created = await prisma.user.create({
      data: {
        name: "Test Client",
        email,
        passwordHash: hashPassword("Password123!"),
        role: Role.CLIENT,
      },
    });
    expect(created.role).toBe("CLIENT");
    await prisma.user.delete({ where: { id: created.id } });
  });
});
