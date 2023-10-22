import { CookieAuthGuard } from "./cookie-auth.guard";

describe("CookieAuthGuard", () => {
  it("should be defined", () => {
    expect(new CookieAuthGuard(null as any, null as any)).toBeDefined();
  });
});
