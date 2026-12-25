import type { PublicEnv } from "./env.schema";

declare const __PUBLIC_ENV__: PublicEnv;

/** Parsed in vite.config.ts and inlined at build time. */
export const env: Readonly<PublicEnv> = __PUBLIC_ENV__;
