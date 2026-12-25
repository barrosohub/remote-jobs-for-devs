import type { Config } from "@react-router/dev/config";
import { categoriesPaths, homePaths } from "./src/config/paths.ts";
import {
  CATEGORIES,
  categoryPaths,
} from "./src/features/platforms/categories.ts";

export default {
  appDirectory: "src/app",
  buildDirectory: "dist",
  ssr: false,
  prerender: [
    ...Object.values(homePaths),
    ...Object.values(categoriesPaths),
    ...CATEGORIES.flatMap((category) => Object.values(categoryPaths(category))),
    "/404",
    "/pt/404",
    "/es/404",
  ],
} satisfies Config;
