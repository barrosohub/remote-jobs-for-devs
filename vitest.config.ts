import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { parsePublicEnv } from "./src/config/env.schema.ts";

export default defineConfig({
  plugins: [react()],
  define: { __PUBLIC_ENV__: JSON.stringify(parsePublicEnv({})) },
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globals: true,
    // Page tests type and click through the full interface, slow on a busy machine.
    testTimeout: 20_000,
    // Component tests opt in to jsdom with a docblock; it is slow to create.
    environment: "node",
    setupFiles: ["./src/test/setup.ts"],
    include: ["{src,scripts}/**/*.{test,spec}.{ts,tsx}"],
  },
});
