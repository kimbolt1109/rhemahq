import { checkLicense, forgetLicense, licenseLink, looksLikeKey, storedKey } from "./license.js";

const day = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

export function createLicense({ name, sku, checkout, license_benefit: benefitId }) {
  const link = licenseLink(checkout);
  const listeners = new Set();
  const key = storedKey(benefitId);
  let state = { status: key ? "checking" : "evaluation", licensed: false };
  let revision = 0;

  function update(next) {
    state = next;
    for (const listener of listeners) listener(state);
  }

  async function apply(input, startup = false) {
    const typed = String(input ?? "").trim();
    const current = ++revision;
    if (!typed) {
      forgetLicense(benefitId);
      update({ status: "removed", licensed: false });
      return;
    }
    if (!looksLikeKey(typed)) {
      update({ ...state, status: "malformed" });
      return;
    }
    update({ ...state, status: "checking" });
    const result = await checkLicense(typed, { benefitId });
    if (current === revision) update({ ...result, startup });
  }

  if (key) apply(key, true);
  return {
    name, sku, link, key,
    get licensed() { return state.licensed; },
    get state() { return state; },
    mark: () => ({ licensed: state.licensed, product: name, link }),
    apply,
    subscribe(listener) {
      listeners.add(listener);
      listener(state);
    },
  };
}

function licenseAnchor(license, kind) {
  const anchor = document.createElement("a");
  anchor.className = "text-link";
  anchor.href = license.link;
  anchor.target = "_blank";
  anchor.rel = "noopener";
  anchor.dataset.track = "checkout_click";
  anchor.dataset.trackKind = kind;
  anchor.dataset.product = license.sku;
  anchor.innerHTML = "Get a license <span aria-hidden='true'>↗</span>";
  return anchor;
}

function statusMessage(state, product) {
  switch (state.status) {
    case "checking": return ["Checking the key with Polar…", ""];
    case "licensed":
      if (state.offline) return ["Polar could not be reached. The key was valid on " + day(state.checkedAt) + ", so downloads stay unmarked for now.", "success"];
      return state.startup ? ["", ""] : ["License valid. Downloads no longer carry the evaluation mark.", "success"];
    case "invalid": return ["This key is not valid for " + product + ". Copy the whole key from your Polar receipt or customer portal.", "error"];
    case "malformed": return ["That does not look like a license key. Copy the whole key from your Polar receipt.", "error"];
    case "offline": return ["Polar could not be reached, so the key was not checked. Downloads keep the evaluation mark until a check succeeds.", "error"];
    case "removed": return ["License key removed. Downloads carry the evaluation mark.", ""];
    default: return ["", ""];
  }
}

let panels = 0;

export function mountLicensePanel(slot, license) {
  const id = "license-" + ++panels;
  slot.setAttribute("aria-labelledby", id + "-title");
  slot.innerHTML = "<div class='bench-license-head'><h4 id='" + id + "-title'>License</h4><p class='bench-license-state' data-license-state></p></div>" +
    "<form class='bench-license-form' novalidate><label for='" + id + "-key'>License key</label><div class='bench-license-row'>" +
    "<input id='" + id + "-key' name='licenseKey' type='text' autocomplete='off' autocapitalize='off' spellcheck='false' aria-describedby='" + id + "-hint'>" +
    "<button class='button' type='submit'>Apply</button></div></form>" +
    "<p class='bench-status' role='status' aria-live='polite' data-license-status></p>" +
    "<p class='bench-hint' id='" + id + "-hint'>Paste the key from your Polar receipt. Without one, downloads carry an evaluation mark. </p>";
  slot.querySelector(".bench-hint").append(licenseAnchor(license, "license_panel"));
  const form = slot.querySelector("form");
  const field = form.elements.namedItem("licenseKey");
  const apply = form.querySelector("button");
  const badge = slot.querySelector("[data-license-state]");
  const status = slot.querySelector("[data-license-status]");
  field.value = license.key;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    license.apply(field.value);
  });
  license.subscribe((state) => {
    const [message, kind] = statusMessage(state, license.name);
    badge.textContent = state.licensed ? "Licensed" : "Evaluation copy";
    badge.dataset.licensed = String(state.licensed);
    status.textContent = message;
    status.dataset.kind = kind;
    apply.disabled = state.status === "checking";
  });
  slot.hidden = false;
}

export function evaluationNote(license) {
  const element = document.createElement("p");
  element.className = "bench-license-note";
  element.hidden = true;
  element.append("This is an evaluation copy. A license removes the mark and covers commercial use. ", licenseAnchor(license, "evaluation_note"));
  let built = false;
  const refresh = () => {
    element.hidden = !built || license.licensed;
  };
  license.subscribe(refresh);
  return {
    element,
    show(value) {
      built = value;
      refresh();
    },
  };
}
