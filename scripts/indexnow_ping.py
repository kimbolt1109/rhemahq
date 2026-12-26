"""Notify IndexNow (Bing and others) of URLs in sitemap.xml.

Usage: python scripts/indexnow_ping.py [--send] [--since REF]
Default is a dry run that prints the JSON body. With --send it POSTs the body
to https://api.indexnow.org/indexnow and exits non-zero unless the status is
200 or 202. The key is the single 32-hex .txt file at the site root.

--since REF keeps only the pages whose file changed between REF and HEAD.
Use it after a publish: IndexNow asks sites not to resubmit unchanged URLs.
"""
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlparse

SITE = Path(__file__).resolve().parent.parent
ENDPOINT = "https://api.indexnow.org/indexnow"
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def find_key():
    keys = [p.stem for p in SITE.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem)]
    if len(keys) != 1:
        sys.exit(f"expected exactly one 32-hex key file at the site root, found {len(keys)}")
    key = keys[0]
    if (SITE / f"{key}.txt").read_text(encoding="utf-8").strip() != key:
        sys.exit(f"{key}.txt does not contain its own key")
    return key


def changed_since(urls, ref):
    diff = subprocess.run(["git", "diff", "--name-only", ref, "HEAD"], cwd=SITE,
                          capture_output=True, text=True, check=True)
    changed = set(diff.stdout.splitlines())

    def source(url):
        path = urlparse(url).path.lstrip("/")
        return path + "index.html" if path == "" or path.endswith("/") else path

    return [url for url in urls if source(url) in changed]


def build_body(since=None):
    root = ET.parse(SITE / "sitemap.xml").getroot()
    urls = [e.text.strip() for e in root.findall(".//sm:loc", NS)]
    host = urlparse(urls[0]).netloc
    key = find_key()
    if since:
        urls = changed_since(urls, since)
    return {"host": host, "key": key, "keyLocation": f"https://{host}/{key}.txt", "urlList": urls}


def main():
    args = sys.argv[1:]
    since = args[args.index("--since") + 1] if "--since" in args else None
    body = build_body(since)
    if since and not body["urlList"]:
        print(f"no sitemap page changed since {since}, nothing to send")
        return 0
    if "--send" not in args:
        print(json.dumps(body, indent=2))
        print(f"dry run: {len(body['urlList'])} urls, not sent (use --send)", file=sys.stderr)
        return 0
    req = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            status = resp.status
    except urllib.error.HTTPError as e:
        status = e.code
    print(f"IndexNow HTTP {status}")
    return 0 if status in (200, 202) else 1


if __name__ == "__main__":
    sys.exit(main())
