import type { PostHog } from "posthog-js";
import { env } from "@/config/env";

let client: Promise<PostHog | undefined> | undefined;

/**
 * The one way to reach PostHog, from the browser only. The SDK is downloaded
 * apart from the page scripts, so it does not count against the first visit.
 * Resolves to nothing when PostHog is not configured or cannot be loaded.
 */
export function loadPostHog(): Promise<PostHog | undefined> {
  client ??= initPostHog();
  return client;
}

/** Records a user action without making the caller wait for the SDK. */
export function capture(
  event: string,
  properties?: Record<string, string | number | boolean>,
): void {
  void loadPostHog().then((posthog) => posthog?.capture(event, properties));
}

/**
 * Sends a line about what the app itself did to PostHog Logs. Only these lines
 * are exported: the browser console is left alone.
 */
export function log(
  level: "info" | "warn" | "error",
  message: string,
  attributes?: Record<string, string | number | boolean>,
): void {
  void loadPostHog().then((posthog) =>
    posthog?.logger[level](message, {
      ...attributes,
      // Replaces the address the SDK adds, whose query holds the search text.
      "url.full": location.origin + location.pathname,
    }),
  );
}

async function initPostHog(): Promise<PostHog | undefined> {
  const token = env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = env.VITE_PUBLIC_POSTHOG_HOST;

  if (!token || !host) {
    if (import.meta.env.DEV) {
      const name = token
        ? "VITE_PUBLIC_POSTHOG_HOST"
        : "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN";
      console.error(
        `${name} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${name} is configured`,
      );
    }
    return undefined;
  }

  try {
    const { default: posthog } = await import("posthog-js");
    posthog.init(token, {
      api_host: host,
      defaults: "2026-08-30",
      capture_exceptions: true,
      logs: {
        serviceName: "remote-jobs-for-devs",
        environment: import.meta.env.MODE,
      },
    });
    return posthog;
  } catch {
    // Analytics must never break the page.
    return undefined;
  }
}
