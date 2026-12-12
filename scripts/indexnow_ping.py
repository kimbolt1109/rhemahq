"""Notify IndexNow (Bing and others) of every URL in sitemap.xml.

Usage: python scripts/indexnow_ping.py [--send]
Default is a dry run that prints the JSON body. With --send it POSTs the body
to https://api.indexnow.org/indexnow and exits non-zero unless the status is
200 or 202. The key is the single 32-hex .txt file at the site root.
"""
import json
import re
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


def build_body():
    root = ET.parse(SITE / "sitemap.xml").getroot()
    urls = [e.text.strip() for e in root.findall(".//sm:loc", NS)]
    host = urlparse(urls[0]).netloc
    key = find_key()
    return {"host": host, "key": key, "keyLocation": f"https://{host}/{key}.txt", "urlList": urls}


def main():
    body = build_body()
    if "--send" not in sys.argv[1:]:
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
