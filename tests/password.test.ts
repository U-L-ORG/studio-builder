import { describe, expect, it } from "vitest";
import { authHash, passwordProblem, signInMessage } from "@/lib/cloud/password";

describe("passwords", () => {
  it("asks for a long password typed the same way twice", () => {
    expect(passwordProblem("short", "short")).toMatch(/12/);
    expect(passwordProblem("a long password", "a long passw0rd")).toMatch(/same/);
    expect(passwordProblem("a long password", "a long password")).toBeNull();
  });
  it("doesn't say whether an email has an account", () => {
    expect(signInMessage({ status: 400, code: "invalid_credentials", message: "Invalid login credentials" })).toBe("Wrong email or password.");
    expect(signInMessage({ status: 429, message: "x" })).toMatch(/Too many/);
  });
  it("recognises password links, not other page anchors", () => {
    expect(authHash("#access_token=a&refresh_token=b&type=recovery")).toBe("#access_token=a&refresh_token=b&type=recovery");
    expect(authHash("#error=access_denied&error_description=Expired")).not.toBeNull();
    expect(authHash("#top")).toBeNull();
    expect(authHash("")).toBeNull();
  });
});
