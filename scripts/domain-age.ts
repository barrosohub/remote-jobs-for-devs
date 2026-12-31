/** Registries whose RDAP server is missing from the IANA list. */
const EXTRA_SERVERS: Record<string, string> = {
  co: "https://rdap.registry.co/co/",
  io: "https://rdap.identitydigital.services/rdap/",
};

interface Bootstrap {
  services: [string[], string[]][];
}

interface Domain {
  events?: { eventAction: string; eventDate: string }[];
}

async function read<T>(url: string): Promise<T | undefined> {
  try {
    const response = await fetch(url, {
      headers: { accept: "application/rdap+json, application/json" },
      signal: AbortSignal.timeout(15_000),
    });
    return response.ok ? ((await response.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Asks the domain registry when a site's domain was registered. Undefined when
 * the registry does not answer, so that a person looks it up.
 */
export async function registrationDate(
  host: string,
): Promise<string | undefined> {
  const labels = host.split(".");
  const zone = labels.at(-1) ?? "";
  const bootstrap = await read<Bootstrap>(
    "https://data.iana.org/rdap/dns.json",
  );
  const server =
    EXTRA_SERVERS[zone] ??
    bootstrap?.services
      .find(([zones]) => zones.includes(zone))?.[1]
      .find((url) => url.startsWith("https:"));
  if (!server) return undefined;
  // jobs.example.com.br is registered as example.com.br: drop names from the left.
  for (let start = 0; start <= labels.length - 2; start += 1) {
    const domain = labels.slice(start).join(".");
    const answer = await read<Domain>(
      `${server.replace(/\/$/, "")}/domain/${domain}`,
    );
    const event = answer?.events?.find(
      ({ eventAction }) => eventAction === "registration",
    );
    if (event) return event.eventDate;
  }
  return undefined;
}
