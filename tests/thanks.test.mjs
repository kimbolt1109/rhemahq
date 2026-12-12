import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { LICENSE_KEYS_URL, PORTAL_URL, PRO_BENEFIT_ID, fetchKeys, fetchKeysWhenIssued, portalLink, validToken } from "../src/thanks.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const TOKEN = "polar_cst_Abc123_def-456GHI789jkl";

function runHandoff(html, href) {
  const script = html.match(/<script id="session-handoff">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "thanks.html has the session hand-off script");
  const win = {};
  const replaced = [];
  const history = { replaceState: (_state, _title, next) => replaced.push(next) };
  new Function("window", "location", "history", script)(win, { href }, history);
  return { win, replaced };
}

test("the session token leaves the address before analytics loads", async () => {
  const html = await read("thanks.html");
  const handoff = html.indexOf('<script id="session-handoff">');
  assert.ok(handoff > 0 && handoff < html.indexOf("plausible.io/js"), "hand-off script comes before the analytics script");

  const { win, replaced } = runHandoff(html, `https://rhemahq.com/thanks.html?checkout_id=abc&customer_session_token=${TOKEN}#pro`);
  assert.deepEqual(replaced, ["/thanks.html?checkout_id=abc#pro"]);
  assert.equal(win.__polarSession, TOKEN);
});

test("a visit without a session token changes nothing", async () => {
  const { win, replaced } = runHandoff(await read("thanks.html"), "https://rhemahq.com/thanks.html?checkout_id=abc");
  assert.deepEqual(replaced, []);
  assert.equal("__polarSession" in win, false);
});

test("a value that is not a Polar session token is removed from the address and dropped", async () => {
  const junk = encodeURIComponent('"><img src=x onerror=alert(1)>');
  const { win, replaced } = runHandoff(await read("thanks.html"), `https://rhemahq.com/thanks.html?customer_session_token=${junk}`);
  assert.deepEqual(replaced, ["/thanks.html"]);
  assert.equal("__polarSession" in win, false);
});

test("only Polar's session token format is accepted", () => {
  assert.equal(validToken(TOKEN), TOKEN);
  for (const bad of [undefined, null, "", "polar_cst_", "polar_pat_abcdefghijkl", `${TOKEN}<script>`, `${TOKEN} x`, `polar_cst_${"a".repeat(400)}`]) {
    assert.equal(validToken(bad), null, String(bad).slice(0, 30));
  }
});

test("the portal link signs the buyer in when there is a token", () => {
  assert.equal(PORTAL_URL, "https://polar.sh/syncsanctuary/portal");
  assert.equal(portalLink(TOKEN), `${PORTAL_URL}?customer_session_token=${TOKEN}`);
  assert.equal(portalLink(null), PORTAL_URL);
  assert.equal(portalLink("not a token"), PORTAL_URL);
});

test("keys are read from Polar with the session as a bearer token and no cookies", async () => {
  const calls = [];
  const fakeFetch = async (url, init) => {
    calls.push({ url, init });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        items: [
          { key: "SSPRO-AAAA-BBBB", benefit_id: PRO_BENEFIT_ID, status: "granted" },
          { key: "LEDGER-CCCC", benefit_id: "another-benefit", status: "granted" },
          { key: "SSPRO-OLD", benefit_id: PRO_BENEFIT_ID, status: "revoked" },
          { benefit_id: PRO_BENEFIT_ID, status: "granted" },
        ],
      }),
    };
  };

  const keys = await fetchKeys(TOKEN, fakeFetch);

  assert.deepEqual(keys, [
    { key: "SSPRO-AAAA-BBBB", label: "Sync Sanctuary Pro" },
    { key: "LEDGER-CCCC", label: "License key" },
  ]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, LICENSE_KEYS_URL);
  assert.equal(LICENSE_KEYS_URL, "https://api.polar.sh/v1/customer-portal/license-keys/");
  assert.equal(calls[0].init.headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(calls[0].init.credentials, "omit");
  assert.ok(!calls[0].init.method || calls[0].init.method === "GET");
});

test("a refused session is an error, and no request is made without a valid token", async () => {
  await assert.rejects(fetchKeys(TOKEN, async () => ({ ok: false, status: 401, json: async () => ({}) })), /401/);
  let called = false;
  await assert.rejects(fetchKeys("nope", async () => { called = true; }), /token/);
  assert.equal(called, false);
});

test("an empty answer is asked again until Polar has issued the key", async () => {
  const answers = [[], [], [{ key: "SSPRO-AAAA-BBBB", benefit_id: PRO_BENEFIT_ID, status: "granted" }]];
  let calls = 0;
  const waits = [];
  const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ items: answers[calls++] ?? [] }) });
  const wait = async (ms) => { waits.push(ms); };

  const keys = await fetchKeysWhenIssued(TOKEN, { fetchImpl, wait, attempts: 6, delayMs: 2000 });

  assert.deepEqual(keys, [{ key: "SSPRO-AAAA-BBBB", label: "Sync Sanctuary Pro" }]);
  assert.equal(calls, 3);
  assert.deepEqual(waits, [2000, 2000]);
});

test("asking stops after the last attempt and a refusal is not retried", async () => {
  let calls = 0;
  const empty = async () => { calls += 1; return { ok: true, status: 200, json: async () => ({ items: [] }) }; };
  assert.deepEqual(await fetchKeysWhenIssued(TOKEN, { fetchImpl: empty, wait: async () => {}, attempts: 3 }), []);
  assert.equal(calls, 3);

  calls = 0;
  const refused = async () => { calls += 1; return { ok: false, status: 401, json: async () => ({}) }; };
  await assert.rejects(fetchKeysWhenIssued(TOKEN, { fetchImpl: refused, wait: async () => {}, attempts: 3 }), /401/);
  assert.equal(calls, 1);
});

test("the Pro benefit id is the one the apps are built with", async (t) => {
  const shared = await readFile(new URL("../shared/entitlements/src/portfolio-polar.ts", root), "utf8").catch(() => null);
  if (shared === null) return t.skip("the apps folder is not beside this copy of the site");
  assert.ok(shared.includes(`proBenefitId: "${PRO_BENEFIT_ID}"`));
});

test("the page keeps the key card hidden until a key arrives", async () => {
  const html = await read("thanks.html");
  assert.match(html, /<div class="card" id="keys" hidden>/);
  assert.match(html, /<script type="module" src="\.\/src\/thanks\.js"><\/script>/);
  const portal = html.match(/<a\b[^>]*id="portal-link"[^>]*>/)?.[0] ?? "";
  assert.ok(portal.includes(`href="${PORTAL_URL}"`), "the portal link works without scripts");
  assert.doesNotMatch(portal, /data-track/, "a tracked link would send its address to analytics");
});

test("the thanks script keeps the key and the session away from analytics and storage", async () => {
  const source = await read("src/thanks.js");
  assert.doesNotMatch(source, /plausible|dataLayer|localStorage|sessionStorage|document\.cookie|innerHTML|\.href\s*=/);
});
