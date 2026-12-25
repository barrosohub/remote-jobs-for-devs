import { z } from "zod";
import {
  AREAS,
  CANDIDATE_COSTS,
  FOCUSES,
  LANGUAGES,
  PLATFORM_TYPES,
} from "./vocabulary.ts";

const httpsUrl = z.url({ protocol: /^https$/ });

/** Platform content is written in two languages; the interface has three. */
function localized(text: z.ZodString): z.ZodObject<{
  en: z.ZodString;
  pt: z.ZodString;
}> {
  return z.strictObject({ en: text, pt: text });
}

const sourced = {
  sourceUrl: httpsUrl,
  evidence: z.union([
    /** Copied word for word from the source, in the language it was written. */
    z.strictObject({
      quote: z.string().min(10).max(220),
      lang: z.enum(LANGUAGES),
    }),
    /** What the source shows, when it has no sentence to quote. */
    z.strictObject({ note: localized(z.string().min(10).max(220)) }),
  ]),
};

const openToSchema = z.discriminatedUnion("scope", [
  z.strictObject({ scope: z.literal("worldwide"), ...sourced }),
  /** Each listing sets its own location rule. */
  z.strictObject({ scope: z.literal("varies"), ...sourced }),
  z.strictObject({
    scope: z.literal("regions"),
    areas: z.array(z.enum(AREAS)).min(1),
    ...sourced,
  }),
  // Without evidence there is nothing to cite, so a source is not accepted.
  z.strictObject({ scope: z.literal("unconfirmed") }),
]);

export const platformSchema = z.strictObject({
  name: z.string().min(1).max(60),
  url: httpsUrl,
  type: z.enum(PLATFORM_TYPES),
  openTo: openToSchema,
  focus: z.enum(FOCUSES),
  candidateCost: z.enum(CANDIDATE_COSTS),
  languages: z.array(z.enum(LANGUAGES)).min(1),
  description: localized(z.string().min(20).max(90)),
  verifiedAt: z.iso.date(),
  /** Sites that refuse automated requests are checked by hand. */
  manualLinkCheck: z.boolean().optional(),
});

export type PlatformRecord = z.infer<typeof platformSchema>;
export type Platform = PlatformRecord & { slug: string };
