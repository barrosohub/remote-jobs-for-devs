/**
 * Checks a deployed site: node scripts/smoke.ts https://example.com [release]
 * The release is the value of VITE_APP_RELEASE the build should carry.
 */
const [origin, release] = process.argv.slice(2);
if (!origin) throw new Error("Usage: node scripts/smoke.ts <url> [release]");

interface Expected {
  path: string;
  status: number;
  includes: string;
}

const pages: Expected[] = [
  { path: "/", status: 200, includes: 'lang="en-US"' },
  { path: "/pt/", status: 200, includes: 'lang="pt-BR"' },
  { path: "/es/", status: 200, includes: 'lang="es"' },
  { path: "/categories/free/", status: 200, includes: "<details" },
  { path: "/llms.txt", status: 200, includes: "## Platforms" },
  { path: "/robots.txt", status: 200, includes: "Content-Signal: " },
  { path: "/pt/index.md", status: 200, includes: "# Veja" },
  { path: "/platforms.json", status: 200, includes: "whoCanApply" },
  { path: "/no-such-page", status: 404, includes: "Page not found" },
];

async function findProblems(): Promise<string[]> {
  const problems: string[] = [];
  for (const { path, status, includes } of pages) {
    const response = await fetch(new URL(path, origin));
    const html = await response.text();
    if (response.status !== status) {
      problems.push(`${path} answered ${response.status}, not ${status}`);
    }
    if (!html.includes(includes)) problems.push(`${path} has no ${includes}`);
    const isPage = response.headers.get("content-type")?.includes("html");
    if (
      release &&
      isPage &&
      !html.includes(`name="release" content="${release}"`)
    ) {
      problems.push(`${path} is not from release ${release}`);
    }
    if (response.headers.get("x-content-type-options") !== "nosniff") {
      problems.push(`${path} is missing the security headers`);
    }
  }

  // Programs find the Markdown version of a page through its Link header.
  const home = await fetch(new URL("/pt/", origin));
  if (!home.headers.get("link")?.includes("</pt/index.md>")) {
    problems.push("/pt/ does not link to its Markdown version");
  }

  const missing = await fetch(new URL("/assets/no-such-file.js", origin));
  if (
    missing.status !== 404 ||
    missing.headers.get("cache-control") !== "no-store"
  ) {
    problems.push("A missing file can stay in the browser");
  }

  // The categories page is gone. Its address was public, so it leads home.
  const moved = await fetch(new URL("/pt/categorias/", origin), {
    redirect: "manual",
  });
  if (moved.status !== 301 || moved.headers.get("location") !== "/pt/") {
    problems.push("/pt/categorias/ does not redirect to /pt/");
  }
  return problems;
}

// A new version takes a few seconds to reach every page.
const ATTEMPTS = 6;
let problems = await findProblems();
for (let retry = 1; retry < ATTEMPTS && problems.length > 0; retry++) {
  await new Promise((resolve) => setTimeout(resolve, 10_000));
  problems = await findProblems();
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`${origin} answers as expected`);
}
