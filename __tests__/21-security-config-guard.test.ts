import { describe, it, expect } from "vitest";
import { canManagePlatformConfig, canManageUsersAndZones } from "../src/lib/rbac";

describe("Security governance guards", () => {
  it("ensures non-OWNER cannot mutate platform config and non-ADMIN/OWNER cannot moderate zones", () => {
    const roles = ["ADMIN", "MANAGER", "ENGINEER", "CLIENT"] as const;
    for (const role of roles) {
      expect(
        canManagePlatformConfig({
          id: "1",
          email: "x@a.io",
          name: "X",
          role,
          zoneId: null,
          organizationId: null,
        })
      ).toBe(false);
    }

    for (const role of ["MANAGER", "ENGINEER", "CLIENT"] as const) {
      expect(
        canManageUsersAndZones({
          id: "2",
          email: "y@a.io",
          name: "Y",
          role,
          zoneId: null,
          organizationId: null,
        })
      ).toBe(false);
    }
  });
});
