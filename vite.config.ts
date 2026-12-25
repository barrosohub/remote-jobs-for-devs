import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
import { parsePublicEnv } from "./src/config/env.schema.ts";

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  define: {
    __PUBLIC_ENV__: JSON.stringify(
      parsePublicEnv(loadEnv(mode, process.cwd(), "VITE_")),
    ),
  },
  build: {
    target: "baseline-widely-available",
    sourcemap: false,
  },
}));
