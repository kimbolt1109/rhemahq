"""Public indexing probe for rhemahq.com (stdlib only, Bing HTML only).

Companion to check_live.py. Fetches the live sitemap.xml and parses its
URLs, then queries Bing HTML search for:
  site:rhemahq.com
  site:rhemahq.com/guides
with a browser User-Agent. For each query it reports the results-count
text snippet and whether rhemahq.com appears in the result links.

No Google scraping. A count snippet alone is never treated as proof of
indexing -- only an actual rhemahq.com result link counts.

Usage: python scripts/check_indexing.py [base_url]  (default https://rhemahq.com)
Exit codes:
  0 = at least one rhemahq.com result link found (and no query blocked)
  1 = Bing reachable and parsed, but zero rhemahq.com result links found
  2 = BLOCKED / UNVERIFIED (403, 429, challenge/captcha page, fetch or
      parse failure) -- indexing can be neither confirmed nor denied
Blocked/unverifiable takes precedence: if any query is BLOCKED or
UNVERIFIED the exit code is 2, even if another query found a result.
"""
import base64
import html as html_lib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "https://rhemahq.com"
HOST = urllib.parse.urlparse(BASE).netloc or "rhemahq.com"
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/126.0.0.0 Safari/537.36"
)
# No bare "cloudflare": valid Bing pages embed challenges.cloudflare.com in
# an allowlist script. Markers are also only applied when no recognisable
# results page was parsed (see probe()).
CHALLENGE_MARKERS = (
    "captcha",
    "are you a robot",
    "please solve",
    "verify you are human",
    "verify you're human",
    "unusual traffic",
    "are you sure you are not a bot",
    "type the characters you see",
)


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            for name, value in attrs:
                if name == "href" and value:
                    self.hrefs.append(value)


def clean_text(fragment):
    text = re.sub(r"<[^>]+>", " ", fragment)
    text = html_lib.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def fetch(url, ua):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": ua,
            "Accept": "text/html,application/xhtml+xml",
            "Accept-Language": "en-GB,en;q=0.9",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
        return resp.status, data.decode("utf-8", "replace")


def extract_count_snippet(page):
    m = re.search(r'class="sb_count"[^>]*>(.*?)</span>', page, re.I | re.S)
    if m:
        return clean_text(m.group(1))
    m = re.search(r"(There\s+are\s+no\s+results[^<>]{0,120})", page, re.I | re.S)
    if m:
        return clean_text(m.group(1))[:160]
    m = re.search(
        r"(About\s+[\d,]+\s+results?|[\d,]+\s+results?|No\s+results\s+found)",
        clean_text(page),
        re.I,
    )
    return m.group(1).strip() if m else "(no results-count snippet found)"


def decode_href(href):
    """Resolve a Bing ck/a redirect to its real target URL, else return href."""
    href = html_lib.unescape(href.strip())
    parsed = urllib.parse.urlparse(href)
    if "bing.com" in parsed.netloc and "/ck/a" in parsed.path:
        token = urllib.parse.parse_qs(parsed.query).get("u", [None])[0]
        if token:
            if token.startswith("a1"):
                token = token[2:]
            token += "=" * (-len(token) % 4)
            try:
                decoded = base64.urlsafe_b64decode(token.encode()).decode(
                    "utf-8", "replace"
                )
                if decoded.startswith("http"):
                    return decoded
            except Exception:  # noqa: BLE001
                pass
    return urllib.parse.unquote(href)


def find_host_links(page, host):
    """Real result targets whose host is `host`.

    Internal Bing links (e.g. /search?q=site%3Arhemahq.com) have an empty or
    bing.com netloc after decoding and never count; only a decoded target
    whose netloc is the host (or a subdomain of it) counts.
    """
    parser = LinkParser()
    try:
        parser.feed(page)
    except Exception:  # noqa: BLE001
        pass
    found, seen = [], set()
    for href in parser.hrefs:
        target = decode_href(href)
        netloc = urllib.parse.urlparse(target).netloc.lower()
        if (netloc == host or netloc.endswith("." + host)) and target not in seen:
            seen.add(target)
            found.append(target)
    return found


def probe(query):
    """Return (verdict, detail_lines). Verdict: FOUND, ZERO, BLOCKED, UNVERIFIED."""
    url = "https://www.bing.com/search?" + urllib.parse.urlencode({"q": query})
    print(f"--- Query: {query}")
    print(f"    URL: {url}")
    try:
        status, page = fetch(url, UA)
    except urllib.error.HTTPError as e:
        if e.code in (403, 429):
            return "BLOCKED", [f"    HTTP {e.code} -- BLOCKED (Bing refused this probe)"]
        lines = [f"    HTTP {e.code} -- UNVERIFIED"]
        return "UNVERIFIED", lines
    except Exception as e:  # noqa: BLE001
        return "UNVERIFIED", [f"    fetch failed ({e}) -- UNVERIFIED"]

    lower = page.lower()
    snippet = extract_count_snippet(page)
    lines = [f"    HTTP {status}", f"    results-count snippet: {snippet!r}"]

    if status in (403, 429):
        lines.append("    BLOCKED (HTTP 403/429)")
        return "BLOCKED", lines
    if status != 200:
        lines.append(f"    UNVERIFIED (non-200 HTTP {status})")
        return "UNVERIFIED", lines
    links = find_host_links(page, HOST)
    if links:
        lines.append(f"    {HOST} in result links: YES ({len(links)} unique link(s))")
        for link in links[:10]:
            lines.append(f"      {link}")
        return "FOUND", lines

    lines.append(f"    {HOST} in result links: NO")
    looks_like_results = (
        'class="sb_count"' in lower
        or "b_algo" in lower
        or 'id="b_results"' in lower
        or "no results" in lower
        or "there are no results" in lower
    )
    marker = next((m for m in CHALLENGE_MARKERS if m in lower), None)
    if marker and not looks_like_results:
        lines.append(f"    BLOCKED/UNVERIFIED (challenge/captcha marker: {marker!r})")
        return "BLOCKED", lines
    if not looks_like_results:
        lines.append(
            "    UNVERIFIED (no recognisable Bing results page parsed;"
            " refusing to claim zero indexed)"
        )
        return "UNVERIFIED", lines
    lines.append("    Verdict: reachable, parsed, zero rhemahq.com result links")
    return "ZERO", lines


def main():
    print(f"Indexing probe: {BASE} (Bing HTML only, no Google)")
    overall_unverified = False

    # 1. Live sitemap.
    try:
        status, xml_text = fetch(BASE + "/sitemap.xml", "rhemahq-check_indexing/1.0")
        root = ET.fromstring(xml_text)
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = [e.text.strip() for e in root.findall(".//sm:loc", ns) if e.text]
        print(f"sitemap.xml: HTTP {status}, {len(urls)} URL(s) parsed")
        for u in urls:
            print(f"  {u}")
        guide_urls = [u for u in urls if "/guides/" in u]
        print(f"  ({len(guide_urls)} guide URL(s) in sitemap)")
        if status != 200 or not urls:
            overall_unverified = True
            print("sitemap.xml: UNVERIFIED (non-200 or no URLs parsed)")
    except Exception as e:  # noqa: BLE001
        overall_unverified = True
        print(f"sitemap.xml: UNVERIFIED (fetch/parse failed: {e})")

    # 2. Bing queries.
    queries = [f"site:{HOST}", f"site:{HOST}/guides"]
    verdicts = []
    for q in queries:
        verdict, lines = probe(q)
        verdicts.append(verdict)
        for line in lines:
            print(line)
        print(f"    -> {q}: {verdict}")

    # 3. Overall verdict + exit code.
    if overall_unverified or "BLOCKED" in verdicts or "UNVERIFIED" in verdicts:
        exit_code = 2
        overall = "UNVERIFIED/BLOCKED -- indexing cannot be confirmed or denied from this run"
    elif "FOUND" in verdicts:
        exit_code = 0
        overall = "INDEXED (at least one rhemahq.com result link found on Bing)"
    else:
        exit_code = 1
        overall = "ZERO INDEXED on Bing (reachable and parsed, no rhemahq.com result links)"

    print(f"\nOVERALL: {overall}")
    print(f"Exit code: {exit_code}")
    print(
        "\nDay-7 comparison instructions:\n"
        "  1. Re-run exactly this script on Day 7: python scripts/check_indexing.py\n"
        "  2. Re-run the same Bing queries manually if needed:\n"
        f"       https://www.bing.com/search?q=site%3A{HOST}\n"
        f"       https://www.bing.com/search?q=site%3A{HOST}%2Fguides\n"
        "  3. Success on Day 7 = exit code 0 and actual rhemahq.com URLs listed\n"
        "     under 'in result links: YES' (a results-count snippet alone is not proof).\n"
        "  4. Compare the Day-7 sitemap URL list against the Bing result links found;\n"
        "     expect rhemahq.com URLs, including /guides/ URLs, to appear.\n"
        "  5. If Day 7 still exits 1, Bing parsed but found zero -- not yet indexed.\n"
        "     If it exits 2, it is BLOCKED/UNVERIFIED again -- retry later; do not\n"
        "     claim indexed or unindexed from a blocked run.\n"
        "  6. Keep today's output so the Day-0 vs Day-7 counts can be compared."
    )
    sys.exit(exit_code)


if __name__ == "__main__":
    main()
