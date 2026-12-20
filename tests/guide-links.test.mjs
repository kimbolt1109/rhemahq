import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const generator = await read("scripts/build_site_pages.py");
const apps = JSON.parse(await read("src/domain/apps/apps.json"));
const appSlugs = new Set(apps.map((app) => app.slug));
const decode = (text) => text.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const hrefsOf = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(([, href]) => decode(href));
const exists = (url) => access(url).then(() => true, () => false);
const normalize = (path) => (path.endsWith("/index.html") ? path.slice(0, -"index.html".length) : path);
const resolved = (fromPath, href) => {
  if (!href || /^(?:mailto:|data:|#)/.test(href)) return null;
  const url = new URL(href, `https://rhemahq.com/${fromPath}`);
  if (url.hostname !== "rhemahq.com") return null;
  url.search = "";
  url.hash = "";
  return normalize(url.pathname.replace(/^\//, ""));
};
const linksTo = (fromPath, html, toPath) =>
  hrefsOf(html).some((href) => resolved(fromPath, href) === normalize(toPath));

// Product pages named at the top level of the site (not under apps/<slug>/).
const topLevelProducts = new Set(["moodle-release-pack", "fulfillment-ledger", "ojs-galley-studio"]);
// Covered explicitly as well as through APP_GUIDES below.
const explicitPairs = [{ guide: "zod-schema-from-csv.html", product: "apps/chaosmonkey-csv/" }];

function blockBetween(startMarker, endMarker) {
  const start = generator.indexOf(startMarker);
  assert.ok(start >= 0, `generator is missing ${startMarker}`);
  const end = generator.indexOf(endMarker, start);
  assert.ok(end > start, `generator is missing ${endMarker} after ${startMarker}`);
  return generator.slice(start, end);
}

function productsIn(text) {
  const found = new Set();
  for (const [, path] of text.matchAll(/href="\.\.\/((?:apps\/[^"/]+\/)[^"]*|[^"/]+\/[^"]*)"/g)) {
    const [head, slug] = path.split("/");
    if (head === "apps" && slug) found.add(`apps/${slug}/`);
    else if (topLevelProducts.has(head)) found.add(`${head}/`);
  }
  return found;
}

// GUIDES tuples: guide file -> the one product its body links to.
const guidesBlock = blockBetween("\nGUIDES = [", "\n]\n");
const tupleStarts = [...guidesBlock.matchAll(/^\s*\("([^"]+\.html)",/gm)]
  .map((match) => ({ rel: match[1], index: match.index }));
const tupleProducts = new Map();
for (const [i, { rel, index }] of tupleStarts.entries()) {
  const text = guidesBlock.slice(index, tupleStarts[i + 1]?.index ?? guidesBlock.length);
  tupleProducts.set(rel, productsIn(text));
}

// EDITORIAL_GUIDES: tuples for vendor comparisons that serve no single product.
const editorialBlock = blockBetween("\nEDITORIAL_GUIDES = [", "\n]\n");
const editorialStarts = [...editorialBlock.matchAll(/^\s*\("([^"]+\.html)",/gm)]
  .map((match) => ({ rel: match[1], index: match.index }));
const editorial = new Map(editorialStarts.map(({ rel, index }, i) => [
  rel, editorialBlock.slice(index, editorialStarts[i + 1]?.index ?? editorialBlock.length),
]));

// APP_GUIDES: app slug -> guide files linked from that app's product page.
const appGuidesBlock = blockBetween("APP_GUIDES = {", "\n}\n");
const slugStarts = [...appGuidesBlock.matchAll(/"([^"]+)":\s*\[/g)]
  .map((match) => ({ slug: match[1], index: match.index }));
const appGuides = new Map();
for (const [i, { slug, index }] of slugStarts.entries()) {
  const text = appGuidesBlock.slice(index, slugStarts[i + 1]?.index ?? appGuidesBlock.length);
  const rels = [...text.matchAll(/\("([^"]+\.html)",/g)].map(([, rel]) => rel);
  appGuides.set(slug, rels);
}
const parsedAppGuides = new Map(appGuides);
for (const { guide, product } of explicitPairs) {
  const slug = product.replace(/^apps\//, "").replace(/\/$/, "");
  const rels = appGuides.get(slug) ?? [];
  if (!rels.includes(guide)) appGuides.set(slug, [...rels, guide]);
}

test("generator guide tuples each name exactly one product they serve", () => {
  assert.ok(tupleStarts.length > 0);
  for (const [rel, products] of tupleProducts) {
    assert.equal(products.size, 1, `${rel}: GUIDES tuple links to [${[...products].join(", ")}]`);
  }
});

test("APP_GUIDES names real apps and real guides, including zod-schema-from-csv", () => {
  assert.ok(parsedAppGuides.size > 0);
  for (const [slug, rels] of parsedAppGuides) {
    assert.ok(appSlugs.has(slug), `APP_GUIDES slug ${slug} is not in apps.json`);
    assert.ok(rels.length > 0, slug);
    for (const rel of rels) assert.ok(tupleProducts.has(rel), `${slug} -> guides/${rel}: not a GUIDES tuple`);
  }
  for (const { guide, product } of explicitPairs) {
    const slug = product.replace(/^apps\//, "").replace(/\/$/, "");
    assert.deepEqual([...tupleProducts.get(guide) ?? []], [product], `guides/${guide} -> ${product}`);
    assert.ok(parsedAppGuides.get(slug)?.includes(guide), `apps/${slug}/ -> guides/${guide}: missing from APP_GUIDES`);
  }
});

test("editorial guide tuples name real pages and serve no single product", async () => {
  assert.ok(editorial.size > 0);
  for (const [rel, text] of editorial) {
    assert.ok(!tupleProducts.has(rel), `${rel}: listed in both GUIDES and EDITORIAL_GUIDES`);
    assert.equal(productsIn(text).size, 0, `${rel}: editorial guide links to a product page`);
  }
});

test("every guides/ page except the hub is a GUIDES or EDITORIAL_GUIDES tuple", async () => {
  const onDisk = (await readdir(new URL("guides/", root)))
    .filter((name) => name.endsWith(".html") && name !== "index.html")
    .sort();
  assert.deepEqual(onDisk, [...tupleProducts.keys(), ...editorial.keys()].sort(),
    "guides/*.html on disk must match exactly the GUIDES and EDITORIAL_GUIDES tuples (index.html is the hub)");
  for (const rel of onDisk) {
    const path = `guides/${rel}`;
    const html = await read(path);
    if (editorial.has(rel)) {
      assert.ok(html.includes('href="https://'), `${path}: editorial guide has no external source link`);
      continue;
    }
    const expected = [...tupleProducts.get(rel)];
    assert.ok(expected.length === 1 && linksTo(path, html, expected[0]),
      `${path} -> ${expected.join(", ")}: missing link to the product it serves`);
  }
});

test("every app product page with guides links to each of its guides", async () => {
  for (const [slug, rels] of appGuides) {
    const path = `apps/${slug}/index.html`;
    assert.ok(await exists(new URL(path, root)), `${path}: product page is missing`);
    const html = await read(path);
    for (const rel of rels) {
      assert.ok(linksTo(path, html, `guides/${rel}`), `${path} -> guides/${rel}: missing link`);
    }
  }
});
