// @vitest-environment jsdom
import { track } from "./analytics";

const env = vi.hoisted(() => ({
  VITE_POSTHOG_TOKEN: "",
  VITE_POSTHOG_HOST: "https://us.i.posthog.com",
}));
vi.mock("@/config/env", () => ({ env }));

describe("track", () => {
  const send = vi.fn(() => Promise.resolve(new Response()));

  beforeEach(() => {
    send.mockClear();
    vi.stubGlobal("fetch", send);
  });

  it("sends nothing without a token", () => {
    env.VITE_POSTHOG_TOKEN = "";
    track("platform_opened", { platform: "gun-io" });
    expect(send).not.toHaveBeenCalled();
  });

  it("sends an anonymous event that identifies nobody", () => {
    env.VITE_POSTHOG_TOKEN = "phc_test";
    track("platform_visited", { platform: "gun-io" });
    const [url, init] = send.mock.calls[0] as unknown as [URL, RequestInit];
    expect(url.href).toBe("https://us.i.posthog.com/i/v0/e/");
    expect(init.credentials).toBe("omit");
    expect(JSON.parse(init.body as string)).toMatchObject({
      api_key: "phc_test",
      event: "platform_visited",
      properties: {
        platform: "gun-io",
        $process_person_profile: false,
        $geoip_disable: true,
      },
    });
  });

  it("stays quiet when a blocker stops the request", () => {
    env.VITE_POSTHOG_TOKEN = "phc_test";
    send.mockImplementationOnce(() => Promise.reject(new Error("blocked")));
    expect(() => {
      track("platform_opened", { platform: "gun-io" });
    }).not.toThrow();
  });
});
