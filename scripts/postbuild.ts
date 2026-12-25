import { createHash } from "node:crypto";
import { globSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { loadEnv } from "vite";
import { parsePublicEnv } from "../src/config/env.schema.ts";
import { writeAgentFiles } from "./agent-files.ts";
import { writeMarkdownPages } from "./markdown-pages.ts";

const root = join(import.meta.dirname, "..");
const outDir = join(root, "dist/client");
const env = parsePublicEnv(loadEnv("production", root, "VITE_"));

function sha256(code: string): string {
  return `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
}

/**
 * Puts the stylesheet in the page, so the first paint does not wait for another
 * round trip. The link stays for React, which expects it, but a disabled link is
 * not downloaded.
 */
async function inlineStyles(html: string): Promise<string> {
  const link = /<link rel="stylesheet" href="([^"]+)"\/>/.exec(html);
  if (!link?.[1]) throw new Error("No stylesheet found");
  const css = await readFile(join(outDir, link[1]), "utf8");
  return html.replace(
    link[0],
    () =>
      `<style>${css.trim()}</style><link rel="stylesheet" href="${String(link[1])}" disabled=""/>`,
  );
}

/**
 * React Router inlines the page data as scripts, so the policy lists the hash of
 * each one instead of allowing every inline script. It lives in the page because
 * the hashes differ per page and the 404 page can answer any path. Directives
 * that a <meta> policy cannot carry are in public/_headers.
 */
function contentSecurityPolicy(html: string): string {
  const [, css = ""] = /<style>(.*?)<\/style>/s.exec(html) ?? [];
  const hashes = [
    ...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>(.*?)<\/script>/gs),
  ].map(([, code = ""]) => sha256(code));
  return [
    "default-src 'self'",
    [
      "script-src 'self'",
      ...new Set(hashes),
      // Cloudflare adds its Web Analytics script to every page of the domain. It
      // reports to /cdn-cgi/rum, on the same origin.
      "https://static.cloudflareinsights.com",
    ].join(" "),
    `style-src 'self' ${sha256(css)}`,
    ["connect-src 'self'", env.VITE_POSTHOG_TOKEN && env.VITE_POSTHOG_HOST]
      .filter(Boolean)
      .join(" "),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

// Workers Static Assets answers an unknown path with the closest 404.html. That
// page ships no scripts: the router would see a different path and render it a
// second time.
for (const folder of [outDir, join(outDir, "pt"), join(outDir, "es")]) {
  const notFound = await readFile(join(folder, "404/index.html"), "utf8");
  await writeFile(
    join(folder, "404.html"),
    notFound
      .replace(/<script\b[^>]*>.*?<\/script>/gs, "")
      .replace(/<link rel="modulepreload"[^>]*>/g, ""),
  );
  await rm(join(folder, "404"), { recursive: true });
}
// Every page is prerendered, so nothing uses the SPA fallback.
await rm(join(outDir, "__spa-fallback.html"), { force: true });

const pages = globSync("**/*.html", { cwd: outDir }).sort();
for (const page of pages) {
  const file = join(outDir, page);
  const html = await inlineStyles(await readFile(file, "utf8"));
  const policy = contentSecurityPolicy(html);
  const secured = html.replace(
    /<head>/,
    `<head><meta http-equiv="Content-Security-Policy" content="${policy}"/>`,
  );
  if (secured === html) throw new Error(`No <head> found in ${page}`);
  await writeFile(file, secured);
}

const entries: string[] = [];
for (const page of pages.filter((path) => path.endsWith("index.html"))) {
  const path = page.slice(0, -"index.html".length);
  const url = new URL(path, env.VITE_SITE_URL).href;
  // Only the list pages carry the day their data was checked.
  const html = await readFile(join(outDir, page), "utf8");
  const [, day] = /"dateModified":"(\d{4}-\d{2}-\d{2})"/.exec(html) ?? [];
  const lastmod = day ? `<lastmod>${day}</lastmod>` : "";
  entries.push(`  <url><loc>${url}</loc>${lastmod}</url>`);
}
await writeFile(
  join(outDir, "sitemap.xml"),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n"),
);
// Crawling stays open even before launch: a blocked page cannot show noindex.
// The list is open data, so search engines and AI may all use it. The signals
// are explained at https://contentsignals.org.
await writeFile(
  join(outDir, "robots.txt"),
  [
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "Allow: /",
    `Sitemap: ${new URL("sitemap.xml", env.VITE_SITE_URL).href}`,
    "",
  ].join("\n"),
);

await writeAgentFiles(outDir, env.VITE_SITE_URL);
const markdown = await writeMarkdownPages(outDir, env.VITE_SITE_URL);

console.log(
  `postbuild: secured ${String(pages.length)} pages, ${String(markdown)} also in Markdown`,
);
