import { describe, it, expect } from "vitest";
import {
  signupSchema,
  loginSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../src/lib/validators";

describe("Auth Zod validators", () => {
  it("validates signup input and rejects short passwords", () => {
    expect(
      signupSchema.safeParse({
        name: "Alice Builder",
        email: "ALICE@EXAMPLE.COM",
        password: "Password123!",
      }).success
    ).toBe(true);

    expect(
      signupSchema.safeParse({
        name: "A",
        email: "bad-email",
        password: "123",
      }).success
    ).toBe(false);
  });

  it("validates login, reset password, and verify email payloads", () => {
    expect(loginSchema.safeParse({ email: "x@y.com", password: "secret" }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ token: "short", password: "Password123!" }).success).toBe(false);
    expect(verifyEmailSchema.safeParse({ token: "abcdef1234567890" }).success).toBe(true);
  });
});
