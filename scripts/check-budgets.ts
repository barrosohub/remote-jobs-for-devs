import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { root } from "./platforms.ts";

/** Compares what each page downloads on a first visit with its budget. */
interface Budget {
  page: string;
  scriptsKiB: number;
  totalKiB: number;
}

const outDir = join(root, "dist/client");
const budgets = JSON.parse(
  await readFile(join(root, "performance-budgets.json"), "utf8"),
) as Budget[];

async function transferSize(path: string): Promise<number> {
  const content = await readFile(join(outDir, path));
  // Fonts are compressed already and are sent as they are.
  return (path.endsWith(".woff2") ? content : gzipSync(content)).length / 1024;
}

async function sum(paths: Iterable<string>): Promise<number> {
  const sizes = await Promise.all([...paths].map(transferSize));
  return sizes.reduce((total, size) => total + size, 0);
}

for (const { page, scriptsKiB, totalKiB } of budgets) {
  const html = await readFile(join(outDir, page), "utf8");
  const scripts = new Set(html.match(/\/assets\/[\w.-]+\.js/g));
  const styles = new Set(html.match(/\/assets\/[\w.-]+\.css/g));
  const fonts = ["fonts/inter-latin.woff2", "fonts/jetbrains-mono-latin.woff2"];
  const js = await sum(scripts);
  const total = js + (await sum([page, ...styles, ...fonts]));

  console.log(
    `${page}: scripts ${js.toFixed(1)}/${scriptsKiB} KiB, total ${total.toFixed(1)}/${totalKiB} KiB`,
  );
  if (js > scriptsKiB || total > totalKiB) {
    console.error(`${page} is over budget, see docs/performance-budgets.md`);
    process.exitCode = 1;
  }
}
