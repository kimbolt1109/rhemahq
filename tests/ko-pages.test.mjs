import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const PAGES = Object.fromEntries(
  ["", "korean-manufacturer-websites-2026.html", "english-website-cost.html", "manufacturer-english-site-checklist.html"]
    .map((name) => [`ko/${name || "index.html"}`, `https://rhemahq.com/ko/${name}`]));

test("the Korean pages say they are Korean, name their own address and are in the sitemap", () => {
  const sitemap = read("sitemap.xml");
  for (const [path, url] of Object.entries(PAGES)) {
    const html = read(path);
    assert.match(html, /<html lang="ko">/, path);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), path);
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), path);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, path);
  }
});

test("the services page links to the Korean page and every sample picture exists", () => {
  assert.match(read("services.html"), /href="ko\/"/);
  const images = [...read("ko/index.html").matchAll(/<img src="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(images.length, 2);
  for (const image of images) assert.ok(existsSync(new URL(`ko/${image}`, root)), image);
});

test("every row of the survey table matches the counts in its data file", () => {
  const { groups } = JSON.parse(read("src/domain/ko-survey/survey.json"));
  const html = read("ko/korean-manufacturer-websites-2026.html");
  const rows = [["english", true], ["form", true], ["moq", false], ["price", false], ["lead_time", false],
    ["samples", false], ["reply_time", false], ["mail_auth", true], ["secure", true], ["crawlable", true]];
  const printed = [...html.matchAll(/<tr><td>[^<]*<\/td>((?:<td class="num">[^<]*<\/td>){2})<\/tr>/g)].map((match) => match[1]);
  const expected = rows.map(([key, missing]) => ["machine-tools", "cosmetics"].map((group) => {
    const { yes, n } = groups[group].checks[key];
    const part = missing ? n - yes : yes;
    return `<td class="num">${part}/${n}곳 (${Math.floor((part / n) * 100 + 0.5)}%)</td>`;
  }).join(""));
  assert.deepEqual(printed, expected);
});

test("no page promises rankings, recommendations or sales", () => {
  const service = read("ko/index.html");
  assert.ok(service.includes("약속드리지 않습니다"));
  for (const path of Object.keys(PAGES)) assert.doesNotMatch(read(path), /(상위\s*노출|1위|매출|수주).{0,12}(보장|약속합니다)/, path);
});
