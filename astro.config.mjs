// @ts-check
import { readdirSync, readFileSync } from "node:fs";
import { URL } from "node:url";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const INSIGHTS = new URL("./src/content/insights/", import.meta.url);

/**
 * When each Insights address last changed, for the sitemap: an article's
 * `updated` date, else `published`. The hub takes the date of the newest one.
 * @type {Map<string, string>}
 */
const lastChanged = new Map();
for (const file of readdirSync(INSIGHTS).filter((name) => /\.mdx?$/.test(name))) {
  const frontMatter = readFileSync(new URL(file, INSIGHTS), "utf8").split(/^---$/m)[1] ?? "";
  if (/^draft:\s*true/m.test(frontMatter)) continue;
  /** @param {string} field */
  const date = (field) =>
    frontMatter.match(new RegExp(`^${field}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, "m"))?.[1];
  const changed = date("updated") ?? date("published");
  if (!changed) continue;
  lastChanged.set(`/insights/${file.replace(/\.mdx?$/, "")}/`, changed);
  if (changed > (lastChanged.get("/insights/") ?? "")) lastChanged.set("/insights/", changed);
}

/** Pages left out of the sitemap. Topic pages are lists of links, set to noindex. */
const UNLISTED = ["/404", "/og/", "/insights/tags/"];

// https://astro.build/config
export default defineConfig({
  site: "https://www.neurally.co.uk",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !UNLISTED.some((path) => page.includes(path)),
      serialize: (item) => {
        const lastmod = lastChanged.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Keep every script external so the CSP can stay free of 'unsafe-inline' for scripts.
    build: { assetsInlineLimit: 0 },
  },
});
