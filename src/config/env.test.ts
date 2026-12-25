import { parsePublicEnv } from "./env.schema";

describe("parsePublicEnv", () => {
  it("blocks indexing unless it is switched on", () => {
    expect(parsePublicEnv({}).VITE_ALLOW_INDEXING).toBe(false);
    expect(
      parsePublicEnv({ VITE_ALLOW_INDEXING: "true" }).VITE_ALLOW_INDEXING,
    ).toBe(true);
  });

  it("names the invalid field without printing its value", () => {
    expect(() => parsePublicEnv({ VITE_SITE_URL: "nope" })).toThrow(
      "Invalid public environment: VITE_SITE_URL",
    );
  });
});
