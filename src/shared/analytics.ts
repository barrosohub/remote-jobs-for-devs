import { env } from "@/config/env";

/** Everything the site counts. No event carries text that someone typed. */
interface Events {
  platform_opened: { platform: string };
  platform_visited: { platform: string };
  filter_used: { filter: string; value: string };
  donate_clicked: Record<string, never>;
}

/** Only in memory: a reload is a new visit, and nothing is stored. */
let visitId: string | undefined;

/**
 * Sends one event to PostHog. Its library is almost half the weight of a page,
 * and the site only needs these events. Without a token nothing is sent.
 */
export function track<Name extends keyof Events>(
  event: Name,
  properties: Events[Name],
): void {
  if (!env.VITE_POSTHOG_TOKEN) return;
  visitId ??= crypto.randomUUID();
  // A plain text body needs no preflight request.
  void fetch(new URL("/i/v0/e/", env.VITE_POSTHOG_HOST), {
    method: "POST",
    // The request outlives the page when the click leaves the site.
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    body: JSON.stringify({
      api_key: env.VITE_POSTHOG_TOKEN,
      event,
      distinct_id: visitId,
      properties: {
        ...properties,
        language: document.documentElement.lang,
        $process_person_profile: false,
        $geoip_disable: true,
      },
    }),
  }).catch(() => {
    // Blocked or offline. Counting never gets in the way of the visitor.
  });
}
