import { describe, expect, it } from "vitest";
import { passwordLoginMessage, passwordProblem, setPasswordMessage } from "@/lib/cloud/password";

const twice = (p: string, email?: string) => passwordProblem(p, p, email);

describe("passwords", () => {
  it("asks for a long password typed the same way twice", () => {
    expect(twice("short")).toMatch(/15/);
    expect(passwordProblem("copper lantern violet", "copper lantern violot")).toMatch(/same/);
    expect(twice("copper lantern violet")).toBeNull();
    expect(twice("č".repeat(20) + "copper lantern violet moss river stone oak birch")).toMatch(/shorter/);
  });
  it("refuses long passwords that are easy to guess", () => {
    expect(twice("aaaaaaaaaaaaaaaaaaaa")).toMatch(/guess/);
    expect(twice("MyPassword2026!!!!")).toMatch(/guess/);
    expect(twice("jordan-lantern-violet", "jordan@example.com")).toMatch(/email/);
  });
  it("answers every refused log-in the same way", () => {
    const wrong = passwordLoginMessage({ status: 400, code: "invalid_credentials", message: "x" });
    expect(wrong).toMatch(/Wrong email or password/);
    expect(passwordLoginMessage({ status: 400, code: "user_banned", message: "User is banned" })).toBe(wrong);
    expect(passwordLoginMessage({ status: 400, code: "email_not_confirmed", message: "x" })).toBe(wrong);
    expect(passwordLoginMessage({ status: 429, message: "x" })).toMatch(/Too many/);
  });
  it("explains why a new password wasn't saved", () => {
    expect(setPasswordMessage({ code: "same_password", message: "x" })).toMatch(/already/);
    expect(setPasswordMessage({ code: "reauthentication_needed", message: "x" })).toMatch(/log in with Google again/);
  });
});
