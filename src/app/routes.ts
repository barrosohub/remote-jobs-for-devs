import {
  index,
  prefix,
  route,
  type RouteConfig,
  type RouteConfigEntry,
} from "@react-router/dev/routes";

/** The languages share the route modules, so each needs its own ids. */
function pages(locale: string, categories: string): RouteConfigEntry[] {
  return [
    index("routes/home.tsx", { id: `${locale}-home` }),
    route(categories, "routes/categories.tsx", { id: `${locale}-categories` }),
    route(`${categories}/:slug`, "routes/category.tsx", {
      id: `${locale}-category`,
    }),
    route("404", "routes/not-found.tsx", { id: `${locale}-not-found` }),
  ];
}

export default [
  ...pages("en", "categories"),
  ...prefix("pt", pages("pt", "categorias")),
  ...prefix("es", pages("es", "categorias")),
  route("*", "routes/not-found.tsx", { id: "catch-all" }),
] satisfies RouteConfig;
