import { describe, expect, it } from "vitest";
import { loginErrorFrom, loginMessage } from "@/lib/cloud/login-error";

const read = (query: string, hash = "") => loginErrorFrom(new URLSearchParams(query), new URLSearchParams(hash));

describe("Google log-in errors", () => {
  it("tells an account without access apart from a cancelled log-in", () => {
    expect(read("error=access_denied&error_code=signup_disabled&error_description=Signups+not+allowed")).toBe("no-account");
    expect(read("", "error=access_denied&error_code=signup_disabled")).toBe("no-account");
    expect(read("error=access_denied&error_description=The+user+denied")).toBe("cancelled");
  });
  it("calls anything else a failure, and a normal return no error", () => {
    expect(read("error=server_error&error_description=x")).toBe("failed");
    expect(read("code=abc")).toBeNull();
  });
  it("never shows text from the address", () => {
    expect(loginMessage("no-account")?.title).toMatch(/access/);
    expect(loginMessage("call this number")).toEqual(loginMessage("failed"));
    expect(loginMessage("toString")).toEqual(loginMessage("failed"));
    expect(loginMessage(undefined)).toBeNull();
  });
});
