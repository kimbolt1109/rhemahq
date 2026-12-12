import { sha256Hex } from "./lib/file-integrity.js";

export const VALIDATE_URL = "https://api.polar.sh/v1/customer-portal/license-keys/validate";
export const ORGANIZATION_ID = "8a2aefae-5871-4734-9932-ca4687e01007";
export const RECHECK_SECONDS = 24 * 60 * 60;
export const GRACE_SECONDS = 7 * RECHECK_SECONDS;
const KEY_SHAPE = /^(?:[A-Za-z0-9]+-)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const looksLikeKey = (key) => KEY_SHAPE.test(key);

export function licenseLink(checkout) {
  const url = new URL(checkout);
  url.searchParams.set("utm_source", "rhemahq");
  url.searchParams.set("utm_medium", "tool");
  return url.toString();
}

function localStore() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

const recordName = (benefitId) => "rhemahq.license." + benefitId;

function readRecord(storage, benefitId) {
  try {
    const record = JSON.parse(storage?.getItem(recordName(benefitId)) ?? "null");
    return record && typeof record === "object" ? record : {};
  } catch {
    return {};
  }
}

function writeRecord(storage, benefitId, record) {
  try {
    if (record) storage?.setItem(recordName(benefitId), JSON.stringify(record));
    else storage?.removeItem(recordName(benefitId));
  } catch {
    // Storage can be unavailable or full; the check result still applies to this visit.
  }
}

export function storedKey(benefitId, storage = localStore()) {
  const { key } = readRecord(storage, benefitId);
  return typeof key === "string" ? key : "";
}

export function forgetLicense(benefitId, storage = localStore()) {
  writeRecord(storage, benefitId, null);
}

async function validate(fetchImpl, key, benefitId) {
  const response = await fetchImpl(VALIDATE_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key, organization_id: ORGANIZATION_ID, benefit_id: benefitId }),
    signal: globalThis.AbortSignal?.timeout?.(10000),
  });
  if (response.status !== 200 && response.status !== 404) throw new Error("License check unavailable (" + response.status + ")");
  const reply = await response.json();
  if (response.status === 404) {
    if (reply?.error === "ResourceNotFound") return false;
    throw new Error("License check unavailable (404)");
  }
  if (typeof reply?.status !== "string") throw new Error("License check unavailable (no status)");
  return reply.status === "granted";
}

export async function checkLicense(input, {
  benefitId,
  fetchImpl = globalThis.fetch?.bind(globalThis),
  nowSeconds = Math.floor(Date.now() / 1000),
  storage = localStore(),
} = {}) {
  const key = String(input ?? "").trim().toUpperCase();
  if (!key) return { status: "empty", licensed: false };
  if (!looksLikeKey(key)) return { status: "malformed", licensed: false };
  let digest;
  try {
    digest = await sha256Hex(ORGANIZATION_ID + ":" + benefitId + ":" + key);
  } catch {
    return { status: "offline", licensed: false };
  }
  const saved = readRecord(storage, benefitId);
  const checkedAt = saved.digest === digest && Number.isFinite(saved.checkedAt) ? saved.checkedAt : undefined;
  const age = checkedAt === undefined ? Infinity : nowSeconds - checkedAt;
  if (age >= 0 && age < RECHECK_SECONDS) return { status: "licensed", licensed: true, checkedAt, cached: true };

  let granted;
  try {
    granted = await validate(fetchImpl, key, benefitId);
  } catch {
    writeRecord(storage, benefitId, checkedAt === undefined ? { key } : { key, digest, checkedAt });
    if (age >= 0 && age <= GRACE_SECONDS) return { status: "licensed", licensed: true, checkedAt, cached: true, offline: true };
    return { status: "offline", licensed: false };
  }
  if (!granted) {
    writeRecord(storage, benefitId, null);
    return { status: "invalid", licensed: false };
  }
  writeRecord(storage, benefitId, { key, digest, checkedAt: nowSeconds });
  return { status: "licensed", licensed: true, checkedAt: nowSeconds, cached: false };
}
