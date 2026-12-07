import { describe, it, expect } from "vitest";
import { signJwt, verifyJwt, hashToken } from "../src/lib/crypto";

describe("JWT signing and verification", () => {
  it("signs and verifies a valid payload", () => {
    const token = signJwt({ sub: "user_1", role: "CLIENT", sid: "sid_abc" }, 3600);
    const decoded = verifyJwt(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.sub).toBe("user_1");
    expect(decoded?.role).toBe("CLIENT");
    expect(decoded?.sid).toBe("sid_abc");
  });

  it("rejects tampered tokens and expired tokens", () => {
    const token = signJwt({ sub: "user_1", role: "OWNER", sid: "sid_abc" }, 3600);
    const parts = token.split(".");
    const tampered = `${parts[0]}.${parts[1]}.tamperedSignature`;
    expect(verifyJwt(tampered)).toBeNull();

    const expired = signJwt({ sub: "user_1", role: "CLIENT", sid: "sid_abc" }, -10);
    expect(verifyJwt(expired)).toBeNull();
  });

  it("hashes session tokens deterministically with SHA-256", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
    expect(hashToken("abc")).not.toBe(hashToken("abd"));
  });
});
