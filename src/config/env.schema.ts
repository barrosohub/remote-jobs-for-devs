import { z } from "zod";

/**
 * Public build-time configuration. Every VITE_* value ships to the browser and
 * must never hold a secret. Validated by the build, so a bad value stops the
 * release and the browser never downloads the validator.
 */
const publicEnvSchema = z.object({
  /** Canonical origin, without a trailing slash. */
  VITE_SITE_URL: z.url().default("http://127.0.0.1:4173"),
  /** Search engines stay blocked until the final domain is live. */
  VITE_ALLOW_INDEXING: z.stringbool().default(false),
  VITE_APP_RELEASE: z.string().min(1).default("local"),
  /** PostHog stays off unless both are set, so neither one can stop a build. */
  VITE_PUBLIC_POSTHOG_PROJECT_TOKEN: z.string().trim().optional(),
  VITE_PUBLIC_POSTHOG_HOST: z.string().trim().optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function parsePublicEnv(source: Record<string, unknown>): PublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    const fields = Object.keys(z.flattenError(result.error).fieldErrors);
    throw new Error(`Invalid public environment: ${fields.join(", ")}`);
  }
  return result.data;
}
