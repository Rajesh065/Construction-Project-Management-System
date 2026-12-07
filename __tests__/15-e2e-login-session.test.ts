import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";
import { createDbSession } from "../src/lib/auth";
import { hashToken, verifyJwt } from "../src/lib/crypto";

describe("DB-backed JWT session lifecycle", () => {
  it("creates a DB session, verifies JWT, and supports revocation", async () => {
    const owner = await prisma.user.findUnique({ where: { email: "owner@apexbuild.io" } });
    expect(owner).not.toBeNull();

    const { jwt } = await createDbSession({
      userId: owner!.id,
      role: owner!.role,
      ipAddress: "127.0.0.1",
    });

    const decoded = verifyJwt(jwt);
    expect(decoded?.sub).toBe(owner!.id);

    const tokenHash = hashToken(decoded!.sid);
    const dbSession = await prisma.session.findUnique({ where: { tokenHash } });
    expect(dbSession).not.toBeNull();
    expect(dbSession?.revokedAt).toBeNull();

    await prisma.session.update({
      where: { id: dbSession!.id },
      data: { revokedAt: new Date() },
    });

    const revoked = await prisma.session.findUnique({ where: { id: dbSession!.id } });
    expect(revoked?.revokedAt).not.toBeNull();

    await prisma.session.delete({ where: { id: dbSession!.id } });
  });
});
