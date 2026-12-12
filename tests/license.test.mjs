import assert from "node:assert/strict";
import { test } from "node:test";
import { reconcileRows, LEDGER_SAMPLE, MOODLE_SAMPLE } from "../src/site.js";
import { buildMoodleRelease } from "../src/domain/learning/release.js";
import { moodleReceiptCsv } from "../src/infrastructure/learning/question-bank.js";
import { GRACE_SECONDS, ORGANIZATION_ID, RECHECK_SECONDS, VALIDATE_URL, checkLicense, licenseLink, storedKey } from "../src/license.js";
import { EVALUATION_MARK, evaluationFilename } from "../src/evaluation.js";
import { workbookSheets } from "../src/features/fulfillment/workbook.js";
import { releaseFiles, reviewReceiptFile } from "../src/features/learning/release-files.js";

const benefitId = "5168fa6d-1c82-4af4-a916-34246d5d670c";
const key = "7F2C4F0E-1B9D-4C11-9A51-3D0F6B2E8A47";
const now = 1_800_000_000;
const link = "https://buy.polar.sh/polar_cl_x?utm_source=rhemahq&utm_medium=tool&utm_campaign=n27_ledger";
const licensed = { licensed: true, product: "Fulfillment Ledger", link };
const unlicensed = { licensed: false, product: "Fulfillment Ledger", link };

function fakeStorage() {
  const items = new Map();
  return {
    items,
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => items.set(name, String(value)),
    removeItem: (name) => items.delete(name),
  };
}

function fakeFetch(...responses) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return { status: next.status, json: async () => next.body };
  };
  return { calls, fetchImpl };
}

const granted = { status: 200, body: { status: "granted", customer: { email: "buyer@example.com", name: "Buyer" } } };
const missing = { status: 404, body: { error: "ResourceNotFound", detail: "Not found" } };

test("a granted key is licensed and only the key, digest and check time are stored", async () => {
  const storage = fakeStorage();
  const { calls, fetchImpl } = fakeFetch(granted);
  const result = await checkLicense("  " + key + " ", { benefitId, fetchImpl, nowSeconds: now, storage });
  assert.deepEqual(result, { status: "licensed", licensed: true, checkedAt: now, cached: false });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, VALIDATE_URL);
  assert.equal(calls[0].init.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].init.body), { key, organization_id: ORGANIZATION_ID, benefit_id: benefitId });
  const [stored] = storage.items.values();
  const record = JSON.parse(stored);
  assert.deepEqual(Object.keys(record).sort(), ["checkedAt", "digest", "key"]);
  assert.match(record.digest, /^[0-9a-f]{64}$/);
  assert.doesNotMatch(stored, /buyer@example\.com|Buyer|granted/);
  assert.equal(storedKey(benefitId, storage), key);
});

test("a 404 is not valid and clears the stored key", async () => {
  const storage = fakeStorage();
  await checkLicense(key, { benefitId, fetchImpl: fakeFetch(granted).fetchImpl, nowSeconds: now, storage });
  const { fetchImpl } = fakeFetch(missing);
  const result = await checkLicense(key, { benefitId, fetchImpl, nowSeconds: now + RECHECK_SECONDS, storage });
  assert.deepEqual(result, { status: "invalid", licensed: false });
  assert.equal(storage.items.size, 0);
});

test("a reply that is not Polar's own keeps the last good result instead of erasing the key", async () => {
  const strays = [{ status: 404, body: { message: "page not found" } }, { status: 200, body: {} }, { status: 200, body: { status: 1 } }];
  for (const stray of strays) {
    const storage = fakeStorage();
    await checkLicense(key, { benefitId, fetchImpl: fakeFetch(granted).fetchImpl, nowSeconds: now, storage });
    const result = await checkLicense(key, { benefitId, fetchImpl: fakeFetch(stray).fetchImpl, nowSeconds: now + RECHECK_SECONDS, storage });
    assert.deepEqual(result, { status: "licensed", licensed: true, checkedAt: now, cached: true, offline: true });
    assert.equal(storedKey(benefitId, storage), key);
  }
  const revoked = { status: 200, body: { status: "revoked" } };
  const result = await checkLicense(key, { benefitId, fetchImpl: fakeFetch(revoked).fetchImpl, nowSeconds: now, storage: fakeStorage() });
  assert.deepEqual(result, { status: "invalid", licensed: false });
});

test("input that does not look like a key makes no network call", async () => {
  const { calls, fetchImpl } = fakeFetch(granted);
  const storage = fakeStorage();
  for (const input of ["", "   ", "not-a-key", "ABC-123", key + "x", "pre fix-" + key, "-" + key]) {
    const result = await checkLicense(input, { benefitId, fetchImpl, nowSeconds: now, storage });
    assert.equal(result.licensed, false, input);
  }
  assert.equal(calls.length, 0);
  assert.equal(storage.items.size, 0);
  const prefixed = await checkLicense("SYNC-" + key, { benefitId, fetchImpl, nowSeconds: now, storage });
  assert.equal(prefixed.status, "licensed");
  assert.equal(calls.length, 1);
});

test("a key pasted in lower case is sent in upper case, because Polar matches case exactly", async () => {
  const storage = fakeStorage();
  const { calls, fetchImpl } = fakeFetch(granted);
  const result = await checkLicense(key.toLowerCase(), { benefitId, fetchImpl, nowSeconds: now, storage });
  assert.equal(result.licensed, true);
  assert.equal(JSON.parse(calls[0].init.body).key, key);
  assert.equal(storedKey(benefitId, storage), key);
});

test("offline uses the last good result for up to seven days", async () => {
  const storage = fakeStorage();
  await checkLicense(key, { benefitId, fetchImpl: fakeFetch(granted).fetchImpl, nowSeconds: now, storage });
  const fresh = await checkLicense(key, {
    benefitId, fetchImpl: fakeFetch(new TypeError("Failed to fetch")).fetchImpl, nowSeconds: now + GRACE_SECONDS, storage,
  });
  assert.deepEqual(fresh, { status: "licensed", licensed: true, checkedAt: now, cached: true, offline: true });
  const stale = await checkLicense(key, {
    benefitId, fetchImpl: fakeFetch(new TypeError("Failed to fetch")).fetchImpl, nowSeconds: now + GRACE_SECONDS + 1, storage,
  });
  assert.deepEqual(stale, { status: "offline", licensed: false });
  assert.equal(storedKey(benefitId, storage), key);
  const unavailable = await checkLicense(key, { benefitId, fetchImpl: fakeFetch({ status: 503 }).fetchImpl, nowSeconds: now, storage: fakeStorage() });
  assert.deepEqual(unavailable, { status: "offline", licensed: false });
  const noFetch = await checkLicense(key, { benefitId, fetchImpl: null, nowSeconds: now, storage: fakeStorage() });
  assert.deepEqual(noFetch, { status: "offline", licensed: false });
});

test("a licensed key is re-checked at most once a day", async () => {
  const storage = fakeStorage();
  const { calls, fetchImpl } = fakeFetch(granted, granted);
  await checkLicense(key, { benefitId, fetchImpl, nowSeconds: now, storage });
  const sameDay = await checkLicense(key, { benefitId, fetchImpl, nowSeconds: now + RECHECK_SECONDS - 1, storage });
  assert.equal(sameDay.cached, true);
  assert.equal(calls.length, 1);
  const nextDay = await checkLicense(key, { benefitId, fetchImpl, nowSeconds: now + RECHECK_SECONDS, storage });
  assert.deepEqual(nextDay, { status: "licensed", licensed: true, checkedAt: now + RECHECK_SECONDS, cached: false });
  assert.equal(calls.length, 2);
  const otherKey = await checkLicense(key.replace("7F2C", "8F2C"), { benefitId, fetchImpl: fakeFetch(missing).fetchImpl, nowSeconds: now + RECHECK_SECONDS, storage });
  assert.equal(otherKey.status, "invalid");
});

test("storage that throws never breaks the check", async () => {
  const broken = { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); }, removeItem() { throw new Error("denied"); } };
  const result = await checkLicense(key, { benefitId, fetchImpl: fakeFetch(granted).fetchImpl, nowSeconds: now, storage: broken });
  assert.equal(result.status, "licensed");
  assert.equal(storedKey(benefitId, broken), "");
});

test("the license link keeps the campaign and marks the tool as the source", () => {
  const url = new URL(licenseLink("https://buy.polar.sh/polar_cl_x?utm_source=rhemahq&utm_medium=site&utm_campaign=n31_moodle"));
  assert.equal(url.origin + url.pathname, "https://buy.polar.sh/polar_cl_x");
  assert.equal(url.searchParams.get("utm_source"), "rhemahq");
  assert.equal(url.searchParams.get("utm_medium"), "tool");
  assert.equal(url.searchParams.get("utm_campaign"), "n31_moodle");
});

test("an unlicensed workbook starts with an evaluation sheet and keeps the data sheets unchanged", () => {
  const output = reconcileRows(LEDGER_SAMPLE);
  const clean = workbookSheets(output, licensed);
  assert.deepEqual(clean.map(({ name }) => name), ["Fee rollup", "Source references"]);
  assert.ok(clean.every(({ aoa }) => aoa === undefined));
  const marked = workbookSheets(output, unlicensed);
  assert.equal(marked[0].name, EVALUATION_MARK);
  assert.ok(marked[0].aoa.length >= 2 && marked[0].aoa.length <= 3);
  assert.ok(marked[0].aoa.every((row) => row.length === 1 && typeof row[0] === "string"));
  assert.ok(marked[0].aoa.some(([line]) => line.includes(link)));
  assert.deepEqual(marked.slice(1), clean);
});

test("the Moodle import XML is identical in both states and only the receipt carries the mark", async () => {
  const output = await buildMoodleRelease(MOODLE_SAMPLE);
  const clean = releaseFiles(output, licensed);
  const marked = releaseFiles(output, unlicensed);
  assert.equal(marked.importXml.contents, clean.importXml.contents);
  assert.equal(clean.importXml.contents, output.importXml);
  assert.equal(clean.importXml.name, "moodle_import.xml");
  assert.equal(marked.importXml.name, "moodle_import-evaluation.xml");
  assert.equal(clean.receipt.name, "moodle_receipt.csv");
  assert.equal(marked.receipt.name, "moodle_receipt-evaluation.csv");
  assert.equal(clean.receipt.contents, moodleReceiptCsv(output.receipt));
  assert.equal(marked.receipt.contents, clean.receipt.contents + '\r\n"Evaluation copy","' + link + '"');
  assert.doesNotMatch(clean.receipt.contents, /Evaluation copy/);
});

test("the campus review receipt is marked only without a license", () => {
  const receipt = { outcome: "matched", counts: { matched: 1 } };
  const clean = reviewReceiptFile(receipt, licensed);
  const marked = reviewReceiptFile(receipt, unlicensed);
  assert.equal(clean.name, "campus_review_receipt.json");
  assert.equal(clean.contents, JSON.stringify(receipt, null, 2) + "\n");
  assert.equal(marked.name, "campus_review_receipt-evaluation.json");
  const parsed = JSON.parse(marked.contents);
  assert.deepEqual(Object.keys(parsed).at(-1), "evaluation");
  assert.deepEqual(parsed.evaluation, { notice: "Evaluation copy", license: link });
});

test("evaluation file names insert the mark before the extension", () => {
  assert.equal(evaluationFilename("fulfillment_ledger.xlsx", { licensed: false }), "fulfillment_ledger-evaluation.xlsx");
  assert.equal(evaluationFilename("archive.tar.gz", { licensed: false }), "archive.tar-evaluation.gz");
  assert.equal(evaluationFilename("README", { licensed: false }), "README-evaluation");
  assert.equal(evaluationFilename("moodle_import.xml", { licensed: true }), "moodle_import.xml");
});
