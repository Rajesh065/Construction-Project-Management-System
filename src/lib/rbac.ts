import { Prisma, Role } from "@prisma/client";

export interface AuthenticatedActor {
  id: string;
  email: string;
  name: string;
  role: Role;
  zoneId: string | null;
  organizationId: string | null;
}

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner / Principal Contractor",
  ADMIN: "Admin Project Controls",
  MANAGER: "Project Manager",
  ENGINEER: "Site Engineer / Superintendent",
  CLIENT: "Client / Property Owner",
};

export const ROLE_DASHBOARD_PATHS: Record<Role, string> = {
  OWNER: "/dashboard",
  ADMIN: "/dashboard",
  MANAGER: "/dashboard",
  ENGINEER: "/dashboard",
  CLIENT: "/dashboard",
};

/**
 * Build a Prisma `where` clause enforcing strict ownership & regional zone scoping.
 */
export function buildProjectScopeWhere(actor: AuthenticatedActor): Prisma.ProjectWhereInput {
  switch (actor.role) {
    case "OWNER":
    case "ADMIN":
      return {};
    case "MANAGER":
      return actor.zoneId
        ? { OR: [{ zoneId: actor.zoneId }, { managerId: actor.id }] }
        : { managerId: actor.id };
    case "ENGINEER":
      return { engineerId: actor.id };
    case "CLIENT":
      return { clientId: actor.id };
    default:
      return { id: "__none__" };
  }
}

export function canAccessProject(
  actor: AuthenticatedActor,
  project: { zoneId: string; clientId: string; engineerId: string; managerId: string }
): boolean {
  switch (actor.role) {
    case "OWNER":
    case "ADMIN":
      return true;
    case "MANAGER":
      return (actor.zoneId !== null && project.zoneId === actor.zoneId) || project.managerId === actor.id;
    case "ENGINEER":
      return project.engineerId === actor.id;
    case "CLIENT":
      return project.clientId === actor.id;
    default:
      return false;
  }
}

export function canAdvanceProjectPhase(actor: AuthenticatedActor): boolean {
  return ["OWNER", "ADMIN", "MANAGER", "ENGINEER"].includes(actor.role);
}

export function canCreateBoqQuote(actor: AuthenticatedActor): boolean {
  return ["OWNER", "ADMIN", "MANAGER", "ENGINEER"].includes(actor.role);
}

export function canAcceptSandboxQuote(actor: AuthenticatedActor): boolean {
  return ["CLIENT", "OWNER", "ADMIN"].includes(actor.role);
}

export function canManagePlatformConfig(actor: AuthenticatedActor): boolean {
  return actor.role === "OWNER";
}

export function canManageUsersAndZones(actor: AuthenticatedActor): boolean {
  return actor.role === "OWNER" || actor.role === "ADMIN";
}

export function canViewAuditLogs(actor: AuthenticatedActor): boolean {
  return actor.role === "OWNER" || actor.role === "ADMIN";
}

export function canViewDevOutbox(actor: AuthenticatedActor): boolean {
  return actor.role === "OWNER" || actor.role === "ADMIN";
}
