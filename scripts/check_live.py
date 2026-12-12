"""Live-site health check for rhemahq.com (stdlib only).

Fetches each sitemap URL and verifies: HTTP 200, exactly one Plausible
pa- snippet, JSON-LD present where expected, canonical present, and no
legacy "Buy license" CTA. Also checks robots.txt bot groups and llms.txt,
and for the apps in src/domain/apps/apps.json: each page is in the sitemap,
each hosted app's index.html is served without analytics or root-relative
links, and each .vsix matches the size and SHA-256 in apps.json.

Usage: python scripts/check_live.py [base_url]   (default https://rhemahq.com)
Exit code = number of FAILs (0 = all pass).
"""
import hashlib
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "https://rhemahq.com"
PA = "pa-DQwO4r3loK1DPy8YgeXlG.js"
SCHEMA_PAGES = {"/", "/fulfillment-ledger/", "/moodle-release-pack/", "/ojs-galley-studio/"}
APPS = json.loads((Path(__file__).resolve().parent.parent / "src/domain/apps/apps.json").read_text(encoding="utf-8"))
APP_PAGES = ["/apps/", *(f"/apps/{app['slug']}/" for app in APPS)]
ROOT_RELATIVE = re.compile(r"""\b(?:src|href)\s*=\s*["']?/""", re.I)
DUAL_SCHEMA_PAGES = {
    "/guides/moodle-duplicate-id-troubleshooting.html",
    "/guides/ojs-35-galley-validation-checklist.html",
    "/guides/ledger-sample-packet.html",
}
fails = 0


def fetch(path, binary=False):
    req = urllib.request.Request(BASE + path, headers={"User-Agent": "rhemahq-check_live/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
        return resp.status, data if binary else data.decode("utf-8", "replace")


def check(name, ok, detail=""):
    global fails
    print(f"{'PASS' if ok else 'FAIL'}  {name} {detail}")
    if not ok:
        fails += 1


def warn(name, detail=""):
    print(f"WARN  {name} {detail}")


# Sitemap first: drives the page list.
try:
    status, xml_text = fetch("/sitemap.xml")
    check("sitemap.xml 200", status == 200, f"({status})")
    root = ET.fromstring(xml_text)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls = [e.text for e in root.findall(".//sm:loc", ns)]
except Exception as e:  # noqa: BLE001
    check("sitemap.xml fetch/parse", False, f"({e})")
    urls = ["/", "/fulfillment-ledger/", "/moodle-release-pack/", "/ojs-galley-studio/", *APP_PAGES]

check("sitemap url count >= 18", len(urls) >= 18, f"({len(urls)} urls)")
for page in APP_PAGES:
    check(f"sitemap lists {page}", any(url.endswith(page) for url in urls))

for url in urls:
    path = url.removeprefix(BASE)
    try:
        status, html = fetch(path)
    except Exception as e:  # noqa: BLE001
        check(f"{path} fetch", False, f"({e})")
        continue
    check(f"{path} 200", status == 200)
    if path.endswith("/") or path.endswith(".html"):
        check(f"{path} plausible x1", html.count(PA) == 1, f"(count={html.count(PA)})")
        check(f"{path} canonical", 'rel="canonical"' in html)
        if path in SCHEMA_PAGES or "/guides/" in path and path != "/guides/" or path.startswith("/apps/"):
            check(f"{path} json-ld", "application/ld+json" in html)
        if path in DUAL_SCHEMA_PAGES:
            n_ld = html.count("application/ld+json")
            check(
                f"{path} TechArticle+FAQPage json-ld x2",
                n_ld >= 2 and "TechArticle" in html and "FAQPage" in html,
                f"(count={n_ld})",
            )
        check(f"{path} no Buy license", "Buy license" not in html)

for app in APPS:
    page = f"/apps/{app['slug']}/"
    if app["kind"] == "web-app":
        try:
            status, html = fetch(page + "app/index.html")
            check(f"{page}app/index.html 200", status == 200)
            check(f"{page}app/ no analytics", PA not in html and "plausible" not in html.lower())
            check(f"{page}app/ no root-relative src/href", not ROOT_RELATIVE.search(html))
        except Exception as e:  # noqa: BLE001
            check(f"{page}app/index.html fetch", False, f"({e})")
    if "vsix" in app:
        try:
            status, data = fetch(page + app["vsix"], binary=True)
            check(f"{page}{app['vsix']} 200", status == 200)
            check(f"{page}{app['vsix']} size", len(data) == app["vsix_size"], f"({len(data)} bytes)")
            check(f"{page}{app['vsix']} sha256", hashlib.sha256(data).hexdigest() == app["vsix_sha256"])
        except Exception as e:  # noqa: BLE001
            check(f"{page}{app['vsix']} fetch", False, f"({e})")

try:
    _, robots = fetch("/robots.txt")
    for bot in ("Googlebot", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot", "Bingbot"):
        check(f"robots allows {bot}", f"User-agent: {bot}" in robots)
    check("robots sitemap line", f"{BASE}/sitemap.xml" in robots)
except Exception as e:  # noqa: BLE001
    check("robots.txt fetch", False, f"({e})")

try:
    from pathlib import Path

    key_files = [p for p in Path(__file__).resolve().parent.parent.glob("*.txt") if len(p.stem) == 32]
    key = key_files[0].stem if len(key_files) == 1 else ""
    status, key_body = fetch(f"/{key}.txt")
    check("IndexNow key file served", bool(key) and status == 200 and key_body.strip() == key, f"({key}.txt)")
except Exception as e:  # noqa: BLE001
    check("IndexNow key file fetch", False, f"({e})")

try:
    status, llms = fetch("/llms.txt")
    check("llms.txt 200 + products", status == 200 and "Fulfillment Ledger" in llms)
except Exception as e:  # noqa: BLE001
    check("llms.txt fetch", False, f"({e})")

# Report-only: duplicate-canonical risk on legacy tool paths (do not fail yet).
for tool_path in ("/tools/ledger/", "/tools/moodle/"):
    try:
        t_status, t_html = fetch(tool_path)
    except Exception:  # noqa: BLE001
        continue
    if t_status == 200 and 'rel="canonical"' not in t_html and "noindex" not in t_html.lower():
        warn(f"{tool_path} 200 without canonical/noindex (duplicate-canonical risk)")

print(f"\n{'ALL PASS' if fails == 0 else f'{fails} FAILURES'} ({BASE})")
sys.exit(1 if fails else 0)
