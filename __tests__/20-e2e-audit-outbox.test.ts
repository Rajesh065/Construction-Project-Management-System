import { describe, it, expect } from "vitest";
import { prisma } from "../src/lib/prisma";
import { deliverEmailOrOutbox, logAuditEvent } from "../src/lib/audit";

describe("Audit logging & DEV_OUTBOX persistence", () => {
  it("persists audit events and DEV_OUTBOX messages cleanly", async () => {
    await logAuditEvent({
      action: "TEST_AUDIT_PING",
      resource: "System",
      details: "Vitest audit verification",
    });

    const outboxResult = await deliverEmailOrOutbox({
      toEmail: "qa@apexbuild.io",
      subject: "Vitest Outbox Ping",
      body: "Verification body",
      type: "NOTIFICATION",
    });

    expect(outboxResult.channel).toBe("DEV_OUTBOX");
    const log = await prisma.auditLog.findFirst({ where: { action: "TEST_AUDIT_PING" } });
    const mail = await prisma.devOutbox.findFirst({ where: { toEmail: "qa@apexbuild.io" } });
    expect(log).not.toBeNull();
    expect(mail).not.toBeNull();

    if (log) await prisma.auditLog.delete({ where: { id: log.id } });
    if (mail) await prisma.devOutbox.delete({ where: { id: mail.id } });
  });
});
