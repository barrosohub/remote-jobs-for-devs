/** Page addresses. Free of aliases, because the build config imports it too. */
export const homePaths = { en: "/", pt: "/pt/", es: "/es/" } as const;
/** Where the category pages live. The folder itself redirects to the home page. */
export const categoriesPaths = {
  en: "/categories/",
  pt: "/pt/categorias/",
  es: "/es/categorias/",
} as const;
