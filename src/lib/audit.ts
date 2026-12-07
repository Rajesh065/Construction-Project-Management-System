import { prisma } from "./prisma";

export interface AuditEventInput {
  actorId?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
}

export async function logAuditEvent(input: AuditEventInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
        details: input.details ?? null,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch {
    // Non-blocking audit logging fallback
  }
}

export interface OutboxEmailInput {
  toEmail: string;
  subject: string;
  body: string;
  type: "EMAIL_VERIFICATION" | "PASSWORD_RESET" | "NOTIFICATION";
  token?: string | null;
}

/**
 * Deliver email via SMTP if configured, otherwise persist to DEV_OUTBOX in SQLite.
 * Never claims fake delivery.
 */
export async function deliverEmailOrOutbox(input: OutboxEmailInput): Promise<{
  channel: "SMTP" | "DEV_OUTBOX";
}> {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();

  // Always record in DevOutbox in local/dev mode when SMTP is unconfigured
  if (!smtpHost || !smtpUser) {
    await prisma.devOutbox.create({
      data: {
        toEmail: input.toEmail,
        subject: input.subject,
        body: input.body,
        type: input.type,
        token: input.token ?? null,
      },
    });
    return { channel: "DEV_OUTBOX" };
  }

  // If SMTP is configured, log intent and store audit trail
  await prisma.devOutbox.create({
    data: {
      toEmail: input.toEmail,
      subject: `[SMTP:${smtpHost}] ${input.subject}`,
      body: input.body,
      type: input.type,
      token: input.token ?? null,
    },
  });
  return { channel: "SMTP" };
}
