// After checkout Polar sends the buyer back with a one-hour customer session.
// This page uses it once, in the buyer's browser, to show the license key and to
// open the Polar portal already signed in. Nothing is stored and nothing is sent
// to this site. Pure helpers are exported for unit tests; DOM wiring only runs in
// a browser.

export const PORTAL_URL = "https://polar.sh/syncsanctuary/portal";
export const LICENSE_KEYS_URL = "https://api.polar.sh/v1/customer-portal/license-keys/";
export const PRO_BENEFIT_ID = "21ce28d5-4de2-4b06-9242-f24cf40d8ff8";

const TOKEN_SHAPE = /^polar_cst_[A-Za-z0-9_-]{8,256}$/;

export function validToken(value) {
  return typeof value === "string" && TOKEN_SHAPE.test(value) ? value : null;
}

export function portalLink(token) {
  const valid = validToken(token);
  return valid ? `${PORTAL_URL}?customer_session_token=${encodeURIComponent(valid)}` : PORTAL_URL;
}

export async function fetchKeys(token, fetchImpl = fetch) {
  const valid = validToken(token);
  if (!valid) throw new Error("No valid session token");
  const response = await fetchImpl(LICENSE_KEYS_URL, {
    headers: { Accept: "application/json", Authorization: `Bearer ${valid}` },
    credentials: "omit",
  });
  if (!response.ok) throw new Error(`Polar answered ${response.status}`);
  const body = await response.json();
  const items = Array.isArray(body?.items) ? body.items : [];
  return items
    .filter((item) => item?.status === "granted" && typeof item.key === "string" && item.key)
    .map((item) => ({ key: item.key, label: item.benefit_id === PRO_BENEFIT_ID ? "Sync Sanctuary Pro" : "License key" }));
}

/** Polar issues the key a moment after payment, so an empty answer is asked again a few times. */
export async function fetchKeysWhenIssued(token, { fetchImpl = fetch, attempts = 6, wait = (ms) => new Promise((done) => setTimeout(done, ms)), delayMs = 2000 } = {}) {
  for (let attempt = 1; ; attempt += 1) {
    const keys = await fetchKeys(token, fetchImpl);
    if (keys.length > 0 || attempt >= attempts) return keys;
    await wait(delayMs);
  }
}

/* ---------------- browser wiring (DOM only) ---------------- */
function keyRow(entry) {
  const row = document.createElement("li");
  const label = document.createElement("span");
  label.className = "key-label";
  label.textContent = entry.label;
  const code = document.createElement("code");
  code.textContent = entry.key;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "cta";
  copy.textContent = "Copy";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(entry.key);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Select the key and copy it";
    }
  });
  row.append(label, code, copy);
  return row;
}

function showKeys(token) {
  const card = document.getElementById("keys");
  const status = document.getElementById("keys-status");
  const list = document.getElementById("keys-list");
  const portal = document.getElementById("portal-link");
  if (portal) {
    portal.textContent = "Open your purchase in the Polar portal";
    portal.addEventListener("click", (event) => {
      event.preventDefault();
      window.location.assign(portalLink(token));
    });
  }
  if (!card || !status || !list) return;
  card.hidden = false;
  const fallback = "Your key could not be loaded here. Use the portal button below: it opens your purchase already signed in, and Overview shows the key.";
  fetchKeysWhenIssued(token).then(
    (keys) => {
      if (keys.length === 0) {
        status.textContent = fallback;
        return;
      }
      list.replaceChildren(...keys.map(keyRow));
      status.textContent = keys.length === 1
        ? "Copy the key and paste it into the app's upgrade or license panel."
        : "Copy the key for your product and paste it into its upgrade or license panel.";
    },
    () => {
      status.textContent = fallback;
    },
  );
}

if (typeof document !== "undefined") {
  const token = validToken(window.__polarSession);
  delete window.__polarSession;
  if (token) showKeys(token);
}
