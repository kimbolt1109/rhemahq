import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const site = new URL("../", import.meta.url);
const apps = JSON.parse(readFileSync(new URL("src/domain/apps/apps.json", site), "utf8"));

test("every app page links three other apps and is linked by three", () => {
  const inbound = new Map(apps.map((app) => [app.slug, 0]));
  for (const app of apps) {
    const html = readFileSync(new URL(`apps/${app.slug}/index.html`, site), "utf8");
    const block = html.split("<h2>Related apps</h2>")[1]?.split("</ul>")[0] ?? "";
    const links = [...block.matchAll(/href="\.\.\/([^"/]+)\/"/g)].map((match) => match[1]);
    assert.equal(new Set(links).size, 3, app.slug);
    assert.ok(!links.includes(app.slug), app.slug);
    for (const slug of links) inbound.set(slug, inbound.get(slug) + 1);
  }
  for (const [slug, count] of inbound) assert.equal(count, 3, slug);
});
