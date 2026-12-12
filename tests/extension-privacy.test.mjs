import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../extension-privacy/", import.meta.url);
const read = (name) => readFile(new URL(name, root), "utf8");
const withoutLicense = new Set(["cookiediet.html", "envshield.html", "index.html"]);
const text = (html) => html.slice(html.indexOf("<body"), html.indexOf("</body>")).replace(/<[^>]+>/g, " ")
  .replace(/&[a-z]+;|&#x?[0-9a-f]+;/gi, " ").replace(/\s+/g, " ");
const noNetwork = /\b(?:makes|initiates|sends) no (?:outbound )?network (?:requests?|connections?)\b|\bno (?:outbound )?network (?:requests?|connections?)\b/i;

test("each licensed extension's privacy page describes the Polar license check", async () => {
  const pages = (await readdir(root)).filter((name) => name.endsWith(".html") && !withoutLicense.has(name));
  assert.equal(pages.length, 13);
  for (const name of pages) {
    const body = text(await read(name));
    assert.match(body, /api\.polar\.sh/, name);
    assert.match(body, /license (?:key )?check|to check that it is valid|to confirm it is valid/i, name);
    for (const sentence of body.split(/(?<=[.!?])\s+/)) {
      if (noNetwork.test(sentence)) assert.match(sentence, /license|content script|apart from/i, `${name}: ${sentence}`);
    }
  }
});

test("ScopeCreep Radar's page dates the license check to version 1.0.3", async () => {
  assert.match(text(await read("scopecreep-radar.html")), /From version 1\.0\.3: if you enter a Sync Sanctuary Pro license key/);
});
