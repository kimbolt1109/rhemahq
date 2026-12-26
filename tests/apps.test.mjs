import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const apps = JSON.parse(await read("src/domain/apps/apps.json"));
const pro = JSON.parse(await read("src/domain/apps/pro.json"));
const pagePath = (app) => `apps/${app.slug}/index.html`;
const pages = ["apps/index.html", ...apps.map(pagePath)];
const decode = (text) => text.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const anchors = (html) => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, text]) => ({
  attrs, text, href: decode(attrs.match(/\bhref="([^"]*)"/)?.[1] ?? ""),
}));
const exists = (url) => access(url).then(() => true, () => false);
const hosted = /^apps\/[^/]+\/app\//;
const rootRelative = /\b(?:src|href)\s*=\s*["']?\//i;
const older = (version, than) => {
  const [a, b] = [version, than].map((text) => text.split(".").map(Number));
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) < (b[i] ?? 0);
  }
  return false;
};
// A store version older than pro_from_version cannot take a license key yet.
// A browser extension no store has published yet cannot sell Pro either.
const liveStores = (app) => (app.stores ?? []).filter((store) => store.url);
const keyWorks = (app) => !(app.kind === "browser-extension" && liveStores(app).length === 0)
  && !(app.pro_from_version && app.live_version && older(app.live_version, app.pro_from_version));

async function files(dir, skip = new Set()) {
  const found = [];
  for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    if (entry.isDirectory()) found.push(...await files(`${dir}${entry.name}/`, skip));
    else found.push(dir + entry.name);
  }
  return found;
}

const primary = {
  "web-app": () => ({ href: "./app/", text: "Open the app" }),
  "chrome-extension": (app) => ({ href: app.store_url, text: "Add to Chrome" }),
  "browser-extension": (app) => {
    const [live] = liveStores(app);
    return live ? { href: live.url, text: `Add to ${live.browser}` } : { href: "#stores", text: "Where to get it" };
  },
  "vscode-extension": (app) => ({ href: `./${app.vsix}`, text: "Download the .vsix" }),
};

test("apps.json lists each app once with a known kind", () => {
  assert.ok(apps.length > 0);
  assert.equal(new Set(apps.map((app) => app.slug)).size, apps.length);
  for (const app of apps) assert.ok(app.kind in primary, app.slug);
});

test("every page has one h1, a title, a description and its canonical link", async () => {
  for (const path of pages) {
    const html = await read(path);
    const canonical = `https://rhemahq.com/${path.replace(/index\.html$/, "")}`;
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, path);
    assert.match(html, /<title>[^<]+<\/title>/, path);
    assert.match(html, /<meta name="description" content="[^"]+">/, path);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`), path);
  }
});

test("each app page leads with the primary action for its kind", async () => {
  for (const app of apps) {
    const html = await read(pagePath(app));
    const main = html.slice(html.indexOf("<main"));
    const first = anchors(main).find(({ attrs }) => attrs.includes('class="cta solid"'));
    const expected = primary[app.kind](app);
    assert.equal(first?.href, expected.href, app.slug);
    assert.ok(first.text.startsWith(expected.text), app.slug);
    if (app.kind === "vscode-extension") {
      assert.match(first.attrs, /\sdownload[\s>]/, app.slug);
      assert.ok(first.text.includes(`(${Math.round(app.vsix_size / 1024)} KB)`), app.slug);
      assert.ok(main.includes(`<code>${app.vsix_sha256}</code>`), app.slug);
      assert.ok(main.includes(`${app.vsix_size.toLocaleString("en-US")} bytes`), app.slug);
      const marketplace = `https://marketplace.visualstudio.com/items?itemName=syncsanctuary.${app.slug}`;
      assert.ok(decode(main).includes(`href="${marketplace}"`), app.slug);
      assert.doesNotMatch(main, /not on the Visual Studio Marketplace yet/, app.slug);
      for (const step of app.install_steps) assert.ok(decode(main).includes(`<li>${step}</li>`), step);
    }
    if (app.kind === "chrome-extension") {
      assert.ok(main.includes(`The Chrome Web Store has version ${app.live_version}.`), app.slug);
      if (app.note) assert.ok(decode(main).includes(app.note), app.slug);
    }
    if (app.kind === "browser-extension") {
      assert.ok(main.includes('<h2 id="stores">Where to get it</h2>'), app.slug);
      for (const store of app.stores) assert.ok(decode(main).includes(store.name), `${app.slug}: ${store.name}`);
      for (const store of liveStores(app)) assert.ok(decode(main).includes(`href="${store.url}"`), app.slug);
    }
    if (app.kind === "chrome-extension" || app.kind === "browser-extension") {
      assert.ok(main.includes(`href="../../extension-privacy/${app.slug}.html"`), `${app.slug} links its privacy policy`);
    }
  }
});

test("version comparison for the Pro gate counts each part as a number", () => {
  assert.equal(older("1.0.1", "1.0.3"), true);
  assert.equal(older("1.0.3", "1.0.3"), false);
  assert.equal(older("1.0.10", "1.0.3"), false);
  assert.equal(older("1.0", "1.0.1"), true);
});

test("an app whose store version cannot take a key yet shows its note instead of selling Pro", async () => {
  for (const app of apps.filter((entry) => entry.pro_unlocks && !keyWorks(entry))) {
    const html = decode(await read(pagePath(app)));
    assert.ok(app.note, `${app.slug} needs a note that says when keys will work`);
    const proCard = html.match(/<div class="card"><h3>Pro<\/h3>[\s\S]*?<\/div>/)?.[0] ?? "";
    assert.ok(proCard.includes(app.note), app.slug);
    assert.doesNotMatch(html, /"name": ?"Sync Sanctuary Pro"/, `${app.slug} structured data must not offer Pro yet`);
  }
});

test("the hosted builds carry no source maps", async () => {
  assert.deepEqual((await files("apps/")).filter((path) => path.endsWith(".map")), []);
});

test("apps whose Pro key works link to checkout with the three utm parameters; the others do not", async () => {
  for (const app of apps) {
    const checkout = anchors(await read(pagePath(app))).filter(({ href }) => href.startsWith(pro.checkout));
    if (!app.pro_unlocks || !keyWorks(app)) {
      assert.equal(checkout.length, 0, app.slug);
      continue;
    }
    assert.ok(checkout.length > 0, app.slug);
    for (const { href, attrs, text } of checkout) {
      const url = new URL(href);
      assert.equal(url.origin + url.pathname, pro.checkout, app.slug);
      assert.equal(url.searchParams.get("utm_source"), "site", app.slug);
      assert.equal(url.searchParams.get("utm_medium"), "apps", app.slug);
      assert.equal(url.searchParams.get("utm_campaign"), app.slug, app.slug);
      assert.match(attrs, /data-track="checkout_click"/, app.slug);
      assert.equal(text, `Get Pro — ${pro.price} ${pro.currency} ${pro.period}`, app.slug);
    }
  }
});

test("every local file an apps page links to exists", async () => {
  for (const path of pages) {
    const base = new URL(path, root);
    const html = await read(path);
    for (const [, value] of html.matchAll(/\b(?:src|href)="([^"]*)"/g)) {
      const link = decode(value);
      if (/^(?:https?:|mailto:|data:|#)/.test(link)) continue;
      const url = new URL(link, base);
      url.hash = "";
      url.search = "";
      if (url.pathname.endsWith("/")) url.pathname += "index.html";
      assert.ok(await exists(url), `${path} -> ${link}`);
    }
  }
});

test("images on the apps pages have a size and alt text, and only the first loads eagerly", async () => {
  for (const path of pages) {
    const images = [...(await read(path)).matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
    assert.ok(images.length >= 2, path);
    for (const [index, tag] of images.entries()) {
      assert.match(tag, /\swidth="\d+"/, tag);
      assert.match(tag, /\sheight="\d+"/, tag);
      assert.match(tag, /\salt="[^"]+"/, tag);
      if (index === 0) assert.doesNotMatch(tag, /\sloading="lazy"/, `${path}: ${tag}`);
      else assert.match(tag, /\sloading="lazy"/, tag);
    }
  }
});

test("each hosted app links its files relative to its own folder", async () => {
  const webApps = apps.filter((app) => app.kind === "web-app");
  assert.ok(webApps.length > 0);
  for (const app of webApps) {
    const html = await read(`apps/${app.slug}/app/index.html`);
    assert.doesNotMatch(html, rootRelative, app.slug);
  }
});

test("each .vsix matches the size and SHA-256 in apps.json", async () => {
  for (const app of apps.filter((entry) => entry.vsix)) {
    const bytes = await readFile(new URL(`apps/${app.slug}/${app.vsix}`, root));
    assert.equal(bytes.length, app.vsix_size, app.vsix);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), app.vsix_sha256, app.vsix);
  }
});

test("the sitemap and llms.txt list the apps index and every app page", async () => {
  const [sitemap, llms] = await Promise.all([read("sitemap.xml"), read("llms.txt")]);
  for (const path of ["apps/", ...apps.map((app) => `apps/${app.slug}/`)]) {
    assert.ok(sitemap.includes(`<loc>https://rhemahq.com/${path}</loc>`), path);
    assert.ok(llms.includes(`(https://rhemahq.com/${path})`), path);
  }
});

test("the apps index links every app page and the Pro checkout", async () => {
  const links = anchors(await read("apps/index.html"));
  for (const app of apps) assert.ok(links.some(({ href }) => href === `./${app.slug}/`), app.slug);
  const checkout = links.filter(({ href }) => href.startsWith(`${pro.checkout}?utm_source=site&utm_medium=apps&utm_campaign=`));
  assert.ok(checkout.length > 0);
});

test("the apps index and llms.txt carry each app's note beside its Pro offer", async () => {
  const [index, llms] = await Promise.all([read("apps/index.html"), read("llms.txt")]);
  const proList = decode(index.slice(index.indexOf('<dl class="app-pro">'), index.indexOf("</dl>")));
  for (const app of apps.filter((entry) => entry.note)) {
    assert.ok(proList.includes(app.note), app.slug);
    const line = llms.split("\n").find((entry) => entry.includes(`(https://rhemahq.com/apps/${app.slug}/)`));
    if (app.live_version) assert.match(line, new RegExp(`the store has ${app.live_version.replaceAll(".", "\\.")}\\b`), app.slug);
    else assert.match(line, /in review/, app.slug);
  }
});

test("app copy leaves out claims the products were found not to support", () => {
  const unsupported = {
    // The content script matches https://perplexity.ai/* only, and perplexity.ai redirects to www.perplexity.ai.
    envshield: [/Perplexity/],
    // The watermark is off by default and free exports never require it, so Pro removes nothing.
    demopolish: [/watermark/i],
  };
  for (const app of apps.filter((entry) => entry.slug in unsupported)) {
    const copy = [app.one_line, ...app.bullets, app.free_tier, app.pro_unlocks, app.privacy].join("\n");
    for (const claim of unsupported[app.slug]) assert.doesNotMatch(copy, claim, app.slug);
  }
});

test("every page with the primary navigation links to the apps index", async () => {
  const navPages = [];
  for (const path of (await files("", new Set(["node_modules", ".git", "src"]))).filter((entry) => entry.endsWith(".html"))) {
    if (hosted.test(path)) continue;
    const html = await read(path);
    const nav = html.match(/<nav class="main-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    if (!nav) continue;
    navPages.push(path);
    const link = anchors(nav).find(({ text }) => text === "Apps");
    assert.ok(link, path);
    const target = new URL(link.href, new URL(path, root));
    assert.equal(target.href, new URL("apps/", root).href, path);
    assert.equal(/aria-current="page"/.test(link.attrs), path === "apps/index.html", path);
  }
  assert.ok(navPages.length >= 20, String(navPages.length));
});

test("nothing under apps/ outside the hosted builds has a retired price or a placeholder", async () => {
  const banned = ["$7/mo", "$6/mo", "$24 lifetime", "Checkout not yet configured", "TODO"];
  const text = (await files("apps/")).filter((path) => !hosted.test(path) && /\.(?:html|css|js|json|txt|md|svg|xml)$/.test(path));
  for (const path of [...text, "src/domain/apps/apps.json", "src/domain/apps/pro.json"]) {
    const content = await read(path);
    for (const phrase of banned) assert.ok(!content.includes(phrase), `${path}: ${phrase}`);
    assert.doesNotMatch(content, /lorem/i, path);
  }
});
