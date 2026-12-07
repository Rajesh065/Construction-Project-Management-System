import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../src/lib/crypto";

describe("Password hashing (scrypt)", () => {
  it("generates unique salted hashes for the same password", () => {
    const h1 = hashPassword("Password123!");
    const h2 = hashPassword("Password123!");
    expect(h1).not.toBe(h2);
    expect(h1.split(":")).toHaveLength(2);
  });

  it("verifies valid passwords and rejects wrong passwords", () => {
    const hash = hashPassword("StrongPass#2026");
    expect(verifyPassword("StrongPass#2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass#2026", hash)).toBe(false);
    expect(verifyPassword("StrongPass#2026", "malformed")).toBe(false);
  });
});
