"""Emit the static trust, guide, procurement, service, post-checkout and apps pages for rhemahq.com.

Run:  python -X utf8 scripts/build_site_pages.py
Writes pages and search metadata into the site root. The sitemap also includes
product routes from the catalog. Guide prices were verified 2026-11-23.
"""
import json
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import quote

SITE = Path(__file__).resolve().parents[1]
BASE = "https://rhemahq.com"
TODAY = "2026-11-26"
SUPPORT = "support@rhemahq.com"
LEARNING_OFFER = json.loads((SITE / "src/domain/learning/offer.json").read_text(encoding="utf-8"))
LEARNING_NAME = escape(LEARNING_OFFER["name"])

TPL = Template("""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$title</title>
<meta name="description" content="$desc">
<link rel="canonical" href="$canonical">
<meta property="og:title" content="$title">
<meta property="og:description" content="$desc">
<meta property="og:url" content="$canonical">
<meta property="og:type" content="$og_type">
<meta property="og:image" content="$og_image">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="$title">
<meta name="twitter:description" content="$desc">
<meta name="twitter:image" content="$og_image">$head_first
<!-- Privacy-friendly analytics by Plausible -->
<script async src="https://plausible.io/js/pa-DQwO4r3loK1DPy8YgeXlG.js"></script>
<script>
  window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init()
</script>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%23214337'/><path d='M9,17l5,5l9,-11' stroke='%23DDE9CF' stroke-width='2.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>">
<link rel="stylesheet" href="${root_href}assets/base.css">
<link rel="stylesheet" href="${root_href}assets/page.css">
$extra_head
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="$root_href"><span class="brand-mark" aria-hidden="true"></span>Sync Sanctuary</a>
    <nav class="main-nav" aria-label="Primary">
      <a href="$root_href#tools">Tools</a>
      <a href="$root_href#demos">Demos</a>
      <a href="$guides_href"$guide_current>Guides</a>
      <a href="${root_href}apps/"$apps_current>Apps</a>
    </nav>
    <a class="button header-action" href="$root_href#get">Get the tools <span aria-hidden="true">↗</span></a>
  </div>
</header>
<main class="container page-content" id="main">
$breadcrumb$body
</main>
<footer class="site-footer">
  <div class="container footer-inner">
    <a class="brand" href="$root_href"><span class="brand-mark" aria-hidden="true"></span>Sync Sanctuary</a>
    <nav aria-label="Footer">
      <a href="$guides_href">Guides</a><a href="${root_href}refund.html">Refunds</a><a href="${root_href}privacy.html">Privacy</a><a href="${root_href}terms.html">Terms</a>
    </nav>
    <p>© 2026 Sync Sanctuary</p>
  </div>
</footer>
$track_script</body>
</html>
""")

EMITTED = []

GUIDE_ABOUT = {
    "moodle-merge-multiple-xml.html": "Assessment Release Pack",
    "moodle-import-verification.html": "Assessment Release Pack",
    "moodle-duplicate-id-troubleshooting.html": "Assessment Release Pack",
    "fulfyld-bdr-reconciliation.html": "Fulfillment Ledger",
    "ojs-35-galley-production.html": "OJS Galley Studio",
    "ojs-35-galley-validation-checklist.html": "OJS Galley Studio",
    "3pl-reconciliation-comparison.html": "Fulfillment Ledger",
    "ledger-sample-packet.html": "Fulfillment Ledger",
    "zod-schema-from-csv.html": "ChaosMonkey CSV",
    "vscode-excel-viewer-xlsx.html": "Workbook Inspector for XLSX",
    "contract-red-flag-trap-clauses.html": "ContractRedline",
    "pure-white-background-photo-checker.html": "AlgorithmShield",
    "ai-prompt-diff-compare-two-versions.html": "PromptVault Git",
    "nginx-conf-formatter-indent-braces.html": "Safe Formatter and Linter for nginx conf",
    "jenkinsfile-formatter-vs-code.html": "Pipeline Syntax for Jenkinsfile",
    "saas-pricing-page-audit-checklist.html": "PaywallArchitect",
    "cheap-ai-coding-plans-chinese-models.html": "AI coding plan pricing",
}

# Visible FAQ text per guide (must match page body verbatim; schema mirrors it).
GUIDE_FAQ = {
    "moodle-duplicate-id-troubleshooting.html": [
        ("Is the same question ID in two different categories a duplicate?",
         "No. Duplicates are judged on the (category, id) pair, so the same id in different categories merges cleanly; the same id twice in one category is rejected before import."),
        ("Will the merge renumber my questions automatically?",
         "No. It rejects a duplicate (category, id) pair rather than silently renumbering, and the receipt gives you the id, category, source file, and source line so you can fix the source export."),
        ("Which Moodle versions was this verified on?",
         "Native import and round-trip on Moodle 4.5.16 LTS, 5.2.5 and 5.3.1, including cloze subquestions, embedded files, and teacher/student import permissions."),
    ],
    "ojs-35-galley-validation-checklist.html": [
        ("Does OJS 3.5 convert a Word manuscript into galleys itself?",
         "No. The production stage expects you to supply PDF, HTML, and JATS galleys; the conversion is a local step before registration, and PKP's planned built-in production for OJS 3.6 should be tested against your house style when available on your installation."),
        ("If the JATS validates, will it display correctly inside OJS?",
         "Not necessarily. Valid JATS XML and a working in-OJS viewer are separate problems — plan for viewer maintenance risk (the Lens/eLens family has known maintenance problems, per PKP forum discussion)."),
        ("Which OJS version was this workflow verified on?",
         "On a disposable OJS 3.5.0.4 installation; the live guide records 3.5.0-6 as the current 3.5 line (released 2026-11-01), so re-run the sample fixture on your exact version before relying on it."),
    ],
    "ledger-sample-packet.html": [
        ("Are the USD and EUR amounts in the sample packet netted together?",
         "No. Currencies are never netted together: November 2026 stays as USD 8.00 and EUR 11.11 in separate rows, never as one combined total."),
        ("Are the two credits in the packet kept with their sign?",
         "Yes. The October credit of −0.75 USD and the November credit of −2.00 USD are retained as negative amounts, not dropped, zeroed, or converted to absolute values."),
        ("Do the files I open in Fulfillment Ledger get uploaded?",
         "No. The browser tools process files on your device and are not uploaded; an offline ZIP is also available for evaluation before buying."),
    ],
    "zod-schema-from-csv.html": [
        ("Does it read the CSV directly, or do I convert to JSON first?",
         "Directly. Load the .csv file, check the inferred column types and anomalies, then copy the schema from the Zod tab — no JSON intermediate step."),
        ("Why does a field get .nullable()?",
         "Because at least one loaded row has an empty cell in that column. If empty cells are a loading error rather than real missing data, fix the file or the repairs first and regenerate."),
        ("Is the generated schema the final validation for my importer?",
         "No. It mirrors the types inferred from the loaded rows. Add your own ranges, required-field rules and cross-field checks, and decide what to do with cells the anomaly grid flags."),
    ],
    "vscode-excel-viewer-xlsx.html": [
        ("Can Workbook Inspector edit and save an .xlsx file?",
         "No. It opens .xlsx, .xlsm and .ods files read-only in a grid; nothing is ever written back to the file. Open the workbook in Excel or another spreadsheet editor to change it."),
        ("What is free, and what does Pro add?",
         "Viewing is free: the read-only grid, the cell inspector, hidden sheets and defined names, Go to Cell, and copy as CSV or Markdown all work without a key. Comparing two workbooks is the Pro feature."),
        ("Do my workbooks leave my machine?",
         "No. Workbooks are read on your device and their contents never leave it. The only network request is the Pro license check, made only if you enter a key."),
    ],
    "contract-red-flag-trap-clauses.html": [
        ("Does ContractRedline upload my contract?",
         "No. Contract text is scanned on your device and never uploaded; the only request the app makes on its own is the Polar license check when you enter a key. The optional deep review sends text only to the provider you choose, only when you run it."),
        ("What does the free plan include?",
         "Unlimited scans with all 15 trap-clause rules, the fairness score out of 100 with a letter grade, the highlighted contract, and a plain-English explanation with a suggested balanced clause for every flag. Pro adds one-click replacement of a flagged clause, redlined .md and .html export, and the negotiation email builder."),
        ("Is ContractRedline legal advice?",
         "No. It is general information from 15 fixed pattern rules, not a legal determination. A clause phrased differently can slip past a rule, and a flagged clause is not automatically unenforceable - have a licensed attorney review final terms."),
    ],
    "pure-white-background-photo-checker.html": [
        ("Does AlgorithmShield upload my product photo?",
         "No. Photos are decoded and audited on your device and never uploaded; the only request the app makes on its own is the Polar license check when you enter a key."),
        ("What does the free plan include?",
         "The audit scores, near-white snapping to pure #FFFFFF and ZIP export all work free, with ZIP export limited to 5 images per batch. Pro adds auto-crop and pad to 86% frame fill and batch ZIP export of up to 1000 images."),
        ("What does the pure white score actually measure?",
         "The share of pixels in the outer one-pixel border ring that are exactly RGB(255,255,255). The target is at least 99%; snapping rewrites every pixel whose red, green and blue channels are all above 240 to pure #FFFFFF, then the photo is audited again."),
    ],
    "ai-prompt-diff-compare-two-versions.html": [
        ("Does PromptVault Git upload my prompts to diff them?",
         "No. Prompts and commits are stored only in this browser's local storage and the diff is computed on your device; the only request the app makes on its own is the Polar license check when you enter a key."),
        ("What does the free plan include?",
         "Up to 3 prompt repos, with unlimited commits and diffs, the token and cost estimator and the offline mock test runner. Pro removes the repo and test-case limits, adds copy and download of the TypeScript and Python export, and adds A/B comparison of a test run against the previous commit."),
        ("Can I diff any two texts I paste?",
         "No. Both sides must be saved commits in the same prompt repo: commit each version with a message first, then pick Before (old) and After (new) in History & Diff."),
    ],
    "nginx-conf-formatter-indent-braces.html": [
        ("Does formatting an nginx.conf file change any of its tokens?",
         "No. The formatter copies every token's text unchanged, re-tokenises its own output, and compares the token sequence with the original; if anything differs it changes nothing and reports the safety check instead."),
        ("What happens if the braces are unbalanced?",
         "Nothing is formatted. The formatter checks braces first and, on an unbalanced file, leaves it unchanged and shows the reason in the status bar - for example a '{' that is never closed or a '}' without a matching '{'."),
        ("Is the nginx formatter free, and does it work offline?",
         "Yes. Safe Formatter and Linter for nginx conf is MIT licensed with no Pro tier, account or license key, and the extension makes no network requests: it reads only the nginx documents you open in VS Code."),
    ],
    "jenkinsfile-formatter-vs-code.html": [
        ("What does Format Document change in a Jenkinsfile?",
         "Only indentation and trailing whitespace. Each line is re-indented from its bracket depth ({, ( and [) using your editor's tab size and insertSpaces setting, and trailing whitespace is trimmed outside multi-line strings."),
        ("What happens if my Jenkinsfile has a bracket or string problem?",
         "Nothing is changed. The formatter returns no edits while the file has a lexing error or a bracket problem, so formatting cannot silently alter code that does not parse cleanly."),
        ("Is the Jenkinsfile formatter free, and does it contact a Jenkins server?",
         "Yes, it is free, and no. Pipeline Syntax for Jenkinsfile is MIT licensed with no Pro tier or license key, and the extension never connects to a Jenkins server; it reads only the Jenkinsfile you open, offline in VS Code."),
    ],
    "saas-pricing-page-audit-checklist.html": [
        ("Are these pricing rules, or conversion heuristics?",
         "They are conversion-psychology heuristics — patterns such as anchoring, the compromise effect and charm pricing — not rules that guarantee revenue. Treat the score as a checklist for review and a starting point for your own price tests, not a prediction of sales."),
        ("Does PaywallArchitect work for any SaaS pricing model?",
         "It is built for recurring subscription tiers: 2 to 4 tiers with monthly, annual and optional lifetime prices, feature lists and checkout links. Usage-based, seat-based per-unit or enterprise \"contact sales\" pricing is not modelled."),
        ("Do my pricing tiers leave my browser?",
         "No. Tiers and settings stay in this browser's local storage, and the only request the app makes on its own is the Polar license check when you enter a key."),
    ],
    "cheap-ai-coding-plans-chinese-models.html": [
        ("What are the best cheap plans for Chinese models?",
         "For the lowest price, Alibaba Cloud Token Plan Lite at $6/month includes Qwen4 Max, Qwen3.8, DeepSeek V4 and GLM-5.4 for interactive use. For the widest model choice on one bill, OpenCode Go at $10/month includes 23 Chinese-provider chat models. For a single flagship model, the vendor's own plans start at $18/month for GLM Coding Plan Lite, $19/month for Kimi Plus and $22/month for MiniMax M Plan Go."),
        ("What is the cheapest plan that includes Chinese AI models?",
         "Among the paid plans compared here, Alibaba Cloud Token Plan Lite is the cheapest at $6/month, with 20,000 monthly Credits for Qwen, DeepSeek, GLM and Wan models. OpenCode Go at $10/month is the cheapest plan that also includes Kimi and MiniMax models alongside GLM, Qwen and DeepSeek, with 23 Chinese-provider chat models on one bill."),
        ("Is OpenCode Go the best value for Chinese models?",
         "It depends on the model. OpenCode Go's allowance is model-specific: $200/month for GLM-5.3 and $100/month for DeepSeek V4.1 Flash on the $10 Go plan, but only $15/month for GLM-5.4, Kimi K3, Qwen4 Max, Qwen3.8 Max, MiniMax M4 and DeepSeek V4 Pro. For GLM-5.4, Kimi K3 and MiniMax M4, the vendor's own plan is built around that model and starts at $18, $19 and $22 a month: GLM Coding Plan Lite, Kimi Plus and MiniMax M Plan Go."),
        ("What is the best plan for GLM-5.4?",
         "Z.ai's GLM Coding Plan Lite at $18/month ($12.60/month billed yearly) includes GLM-5.4, GLM-5.3 and GLM-5.3-Flash with 10,000 weekly credits. Z.ai estimates 72 to 146 million GLM-5.4 tokens per week on Lite at a 95% cache-hit rate. OpenCode Go includes only $15/month of GLM-5.4 usage on its $10 plan."),
        ("What is the best plan for Kimi K3.1 Pro?",
         "Kimi Plus at $19/month ($15/month billed yearly as $180/year) includes Kimi Code, Kimi K3.1 Pro and Kimi K3, with a rolling 5-hour limit and no weekly limit on new plans. The shared monthly credit pool does not roll over. Kimi Pro at $39/month adds 1M context for K3.1 Pro and K3 plus HighSpeed access."),
        ("Which plan is best for MiniMax M4?",
         "MiniMax M Plan Go at $22/month ($18.33/month billed yearly as $220/year) includes MiniMax M4, M3.1 Flash, DeepSeek V4.1 Flash, H3 Image and speech. M4 and DeepSeek V4.1 Flash draw only on the weekly quota. OpenCode Go gives M4 only $15/month of usage on its $10 plan. Video generation needs MiniMax Explore at $55/month."),
        ("What is the cheapest way to use Qwen4 Max and DeepSeek together?",
         "Alibaba Cloud Token Plan Lite at $6/month gives 20,000 monthly Credits usable across Qwen4 Max, Qwen3.8 Max, Qwen3.8 Flash, DeepSeek V4.1 Flash, DeepSeek V4 Pro, GLM-5.4 and GLM-5.3. It is interactive-use only and available only in the Singapore region. OpenCode Go at $10/month is the alternative if you want dollar-denominated allowances: $15/month for Qwen4 Max and $100/month for DeepSeek V4.1 Flash."),
        ("Do these subscriptions allow automation, scripts or production use?",
         "Most do not. Alibaba Cloud Token Plan prohibits automation scripts, application backends and non-interactive batch calls. Z.ai restricts GLM Coding Plan to officially supported tools. MiniMax says M Plan is for individual interactive use and recommends pay-as-you-go for production. OpenCode Go is designed for coding agents and monitors traffic for abuse. DeepSeek's API is pay-as-you-go with no such subscription limits."),
        ("Are the prices monthly or annual?",
         "Prices in the tables are monthly in USD unless stated. Cheaper longer terms exist: OpenCode Go is $108 for 12 months ($9/month), GLM Coding Plan yearly billing is 30% off ($12.60/month for Lite), Kimi annual billing is $180/year for Plus ($15/month), and MiniMax annual billing charges 10 months for 12."),
    ],
}


# First-publication dates per guide file: the site-repo commit that first
# added the generated page (75e3549 2026-11-23; 2918ce5 2026-12-09).
# Guides absent here fall back to their LASTMOD date (dateModified).
# Never derive these from the build date.
GUIDE_PUBLISHED = {
    "moodle-merge-multiple-xml.html": "2026-11-23",
    "moodle-import-verification.html": "2026-11-23",
    "fulfyld-bdr-reconciliation.html": "2026-11-23",
    "ojs-35-galley-production.html": "2026-11-23",
    "3pl-reconciliation-comparison.html": "2026-11-23",
    "moodle-duplicate-id-troubleshooting.html": "2026-12-09",
    "ojs-35-galley-validation-checklist.html": "2026-12-09",
    "zod-schema-from-csv.html": "2026-12-13",
    "vscode-excel-viewer-xlsx.html": "2026-12-13",
    "contract-red-flag-trap-clauses.html": "2026-12-13",
    "pure-white-background-photo-checker.html": "2026-12-13",
    "ai-prompt-diff-compare-two-versions.html": "2026-12-13",
    "nginx-conf-formatter-indent-braces.html": "2026-12-13",
    "jenkinsfile-formatter-vs-code.html": "2026-12-13",
    "saas-pricing-page-audit-checklist.html": "2026-12-16",
    "cheap-ai-coding-plans-chinese-models.html": "2026-12-20",
}


def article_jsonld(headline, desc, canonical, about, published=None, modified=None):
    data = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": headline,
        "description": desc,
        "url": canonical,
        "mainEntityOfPage": canonical,
        "inLanguage": "en",
        "image": f"{BASE}/assets/archive-cover.webp",
        "about": about,
        "author": {"@id": f"{BASE}/#organization"},
        "publisher": {"@id": f"{BASE}/#organization"},
        "isPartOf": {"@id": f"{BASE}/#website"},
    }
    if published:
        data["datePublished"] = published
    if modified:
        data["dateModified"] = modified
    return '<script type="application/ld+json">\n' + json.dumps(data, indent=2) + "\n</script>"


def breadcrumb_jsonld(items):
    data = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": name, "item": url}
            for i, (name, url) in enumerate(items)
        ],
    }
    return '<script type="application/ld+json">\n' + json.dumps(data, indent=2) + "\n</script>"


def itemlist_jsonld(guides):
    data = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "numberOfItems": len(guides),
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": title,
             "url": f"{BASE}/guides/{rel}"}
            for i, (rel, title, *_rest) in enumerate(guides)
        ],
    }
    return '<script type="application/ld+json">\n' + json.dumps(data, indent=2) + "\n</script>"


def faq_jsonld(pairs):
    data = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q,
             "acceptedAnswer": {"@type": "Answer", "text": a}}
            for q, a in pairs
        ],
    }
    return '<script type="application/ld+json">\n' + json.dumps(data, indent=2) + "\n</script>"


SECTIONS = {"guides": "Guides", "apps": "Apps"}


def emit(rel: str, title: str, desc: str, body: str, *, indexable: bool = True, extra_head: str = "", head_first: str = "", track: bool = False, og_type: str = "website", og_image: str = f"{BASE}/assets/archive-cover.webp"):
    path = SITE / rel
    depth = rel.count("/")
    root_href = "../" * depth if depth else "./"
    guides_href = root_href + "guides/"
    section = rel.split("/")[0] if depth else ""
    section_index = rel == f"{section}/index.html"
    canonical_path = rel.removesuffix("index.html")
    breadcrumb = ""
    if depth and not section_index:
        label = escape(title.split(" — ")[0])
        breadcrumb = (f'<nav class="breadcrumb" aria-label="Breadcrumb">'
                      f'<a href="{root_href}">Home</a> / <a href="{"../" * (depth - 1) or "./"}">{SECTIONS[section]}</a> / '
                      f'<span aria-current="page">{label}</span></nav>\n')
    html = TPL.substitute(
        title=escape(title), desc=escape(desc), canonical=BASE + "/" + canonical_path,
        og_type=og_type, og_image=og_image,
        root_href=root_href, guides_href=guides_href,
        track_script=(f'<script type="module" src="{root_href}src/track.js"></script>\n' if track else ""),
        guide_current=' aria-current="page"' if rel == "guides/index.html" else "",
        apps_current=' aria-current="page"' if rel == "apps/index.html" else "",
        extra_head=("" if indexable else '<meta name="robots" content="noindex, follow">') + extra_head,
        head_first=("\n" + head_first if head_first else ""),
        breadcrumb=breadcrumb, body=body.strip(),
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html, encoding="utf-8", newline="\n")
    EMITTED.append((rel, canonical_path, indexable))


def cta_row(root="./"):
    return (
        f'<p class="page-actions"><a class="cta solid" href="{root}#get">Get the tools</a>'
        f'<a class="cta" href="{root}#demos">Run the free demos</a>'
        f'<a class="cta" href="mailto:{SUPPORT}">Ask a question</a></p>'
    )


# ---------------------------------------------------------------- legal / trust
emit("refund.html", "Refunds — Sync Sanctuary", "How refunds work for Sync Sanctuary tools purchased through Polar as merchant of record.", f"""
<p class="kicker">Policies</p>
<h1>Refunds</h1>
<p class="lede">For browser-tool licenses and Sync Sanctuary Pro purchased through <strong>Polar</strong>, Polar handles payments, tax and refunds as merchant of record. We handle the product and your license.</p>
<h2>How to request a refund</h2>
<ol>
<li>Reply to your Polar receipt email, or use the customer portal link in that email, and request a refund from Polar.</li>
<li>You can also write to <a href="mailto:{SUPPORT}">{SUPPORT}</a> and we will route the request to Polar with your order reference.</li>
</ol>
<p>Polar's buyer terms govern the transaction. Polar may grant discretionary refunds up to 60 days after purchase; statutory consumer rights in your country are unaffected.</p>
<h2>What happens to your license</h2>
<ul>
<li>On a refunded order, the associated <strong>license key is revoked</strong> and commercial use of the tool must stop.</li>
<li>For subscriptions, cancellation stops future billing at the end of the paid period unless Polar refunds the current period.</li>
<li>Files you already produced with a self-serve tool remain yours. The software processes those files on your device.</li>
</ul>
<h2>Before you buy</h2>
<p>Try Fulfillment Ledger and {LEARNING_NAME} with a sample or your own files in the <a href="./#demos">browser demos</a>. Galley Studio is available under the license in its download.</p>
<div class="note">Refund processing fees charged by the payment network are not returned to us by Polar; this does not change the amount Polar refunds you under its terms.</div>
{cta_row()}
""")

emit("privacy.html", "Privacy — Sync Sanctuary", "What rhemahq.com and the Sync Sanctuary tools collect: local file processing, no uploads, and checkout data.", f"""
<p class="kicker">Policies</p>
<h1>Privacy</h1>
<p class="lede">The browser tools process files on your device. This page covers how the site, Polar checkout and service engagements handle data.</p>
<div class="card privacy-glance">
<h2 id="at-a-glance">At a glance</h2>
<div class="scroll" tabindex="0" role="region" aria-labelledby="at-a-glance"><table>
<tr><th scope="col">Data</th><th scope="col">Collected</th><th scope="col">Who receives it, and why</th></tr>
<tr><td>Files you open in the tools</td><td class="state none">Not collected</td><td>Read on your device by the browser tools or local scripts</td></tr>
<tr><td>Account details</td><td class="state none">Not collected</td><td>No accounts are required</td></tr>
<tr><td>Advertising or tracking cookies</td><td class="state none">Not collected</td><td>None are set</td></tr>
<tr><td>Interaction events</td><td class="state">Counted, cookieless</td><td>Sent to Plausible Analytics (plausible.io) as page path, product and link only — never file names or file contents</td></tr>
<tr><td>Request metadata (IP address, user agent)</td><td class="state">Logged by hosts</td><td>GitHub Pages serves the site; jsDelivr serves the homepage's optional 3D renderer</td></tr>
<tr><td>License key you enter in a tool</td><td class="state">Sent to Polar</td><td>Polar checks that the key is valid; a valid key is re-checked at most once a day. Your files never leave the device</td></tr>
<tr><td>License key shown after checkout</td><td class="state none">Not collected</td><td>Your browser reads it from Polar with the one-hour session Polar adds to the return address. The session is removed from the address before analytics loads; neither it nor the key is stored or sent to us</td></tr>
<tr><td>Billing and payment details</td><td class="state">Collected by Polar</td><td>To process the order, calculate tax and issue receipts and invoices</td></tr>
<tr><td>Order details and contact email</td><td class="state">Shared with us</td><td>We receive them from Polar for support and license delivery</td></tr>
<tr><td>Support emails</td><td class="state">Kept by us</td><td>To answer you and improve the product. Never sold or shared; deleted on request</td></tr>
<tr><td>Files for a service engagement</td><td class="state">Only if agreed</td><td>File handling is confirmed before you send anything; deleted on request</td></tr>
</table></div>
</div>
<h2>The tools</h2>
<ul>
<li><strong>File processing is local.</strong> Invoices, manuscripts and question banks are read in your browser (or by the local scripts) and are not uploaded to us or to Polar.</li>
<li><strong>License checks.</strong> The key you enter in a tool's License panel is sent to Polar to check it. The tool keeps the key, a SHA-256 checksum and the time of the last successful check in your browser's storage, and discards Polar's reply. Your files never leave the device.</li>
<li><strong>No accounts</strong> are required on this site, and we set no advertising or tracking cookies.</li>
</ul>
<h2>This website</h2>
<ul>
<li>Static pages served by GitHub Pages. GitHub logs standard request metadata (IP, user agent) under its own privacy statement.</li>
<li>Fonts and the spreadsheet library are served with this site. The homepage can load its optional 3D renderer from jsDelivr, which receives standard request metadata.</li>
<li>Interaction events are counted with Plausible Analytics, a cookieless service that sets no advertising or tracking cookies. Events carry the page path, product name and link only — never file names or file contents.</li>
</ul>
<h2>Checkout</h2>
<p>For purchases using <strong>Polar</strong> checkout, Polar collects billing and payment data to process the order, calculate tax and issue receipts and invoices under its privacy policy. We receive order details and the contact email you provide for support and license delivery.</p>
<h2>Support email</h2>
<p>If you write to <a href="mailto:{SUPPORT}">{SUPPORT}</a>, we keep the correspondence to answer you and to improve the product. We do not sell or share it. Ask us to delete it at any time.</p>
<h2>Files you send us</h2>
<p>For an agreed service engagement, we confirm file handling before you send source material. You can request deletion by emailing support.</p>
<h2>Retention and rights</h2>
<p>Records of purchases through Polar are retained as required for tax and accounting. You may request access, correction or deletion of correspondence we hold by emailing support.</p>
<div class="note">Last updated {TODAY}. Questions: <a href="mailto:{SUPPORT}">{SUPPORT}</a>.</div>
""")

emit("terms.html", "Terms — Sync Sanctuary", "Browser-tool licenses, Galley Studio's GNU GPL release, and the terms for purchases through Polar.", f"""
<p class="kicker">Policies</p>
<h1>Terms</h1>
<p class="lede">These terms cover use of rhemahq.com. Purchases made through Polar are governed by <strong>Polar's buyer terms</strong>.</p>
<h2>Software licenses</h2>
<ul>
<li><strong>Fulfillment Ledger and {LEARNING_NAME}.</strong> Internal, non-commercial evaluation is free. A valid standard license key grants one non-transferable commercial seat.</li>
<li><strong>Agency and Campus software quotes.</strong> A separately accepted agreement covers the licensee, each named operator, authorized client workflows or the named campus, the billing term and payment method. The licensee runs the software locally with authorized files. Sync Sanctuary's production services follow their own written scope.</li>
<li><strong>OJS Galley Studio.</strong> The included <code>LICENSE.txt</code> sets out the GNU GPL version 3 terms for the covered files. Any production or support engagement has its own written scope.</li>
<li><strong>Sync Sanctuary Pro.</strong> One key unlocks Pro in every <a href="./apps/">Sync Sanctuary app</a> that has Pro. The support, warranty and liability terms below apply to these apps as they do to the tools.</li>
</ul>
<h2>What the tools do and do not do</h2>
<ul>
<li>They serialize, consolidate and compare <strong>what you supplied</strong>, and attach source addresses and checksums so a reviewer can verify the output.</li>
<li>They do <strong>not</strong> make accounting postings, tax decisions, grading decisions, typesetting judgments or legal determinations. A qualified person at your organization approves the result.</li>
<li>Capabilities are verified on synthetic and public fixtures; the version ranges stated on each product page are the versions actually tested. Your real inputs may differ — evaluate first.</li>
</ul>
<h2>Availability, support and changes</h2>
<ul>
<li>Browser-tool license customers can request best-effort email support at <a href="mailto:{SUPPORT}">{SUPPORT}</a>.</li>
<li>Manage subscriptions bought through Polar in its customer portal. Prices and billing terms are shown at checkout.</li>
<li>We may update the tools and these terms; material changes to licensed functionality will be noted in the product README.</li>
</ul>
<h2>Warranty and liability</h2>
<p>The tools are provided "as is" without warranty of any kind, to the maximum extent permitted by law. Our aggregate liability arising from the tools is limited to the amount you paid for the license in the twelve months preceding the claim. Nothing here limits rights you have under mandatory consumer law or Polar's buyer terms.</p>
<div class="note">Last updated 2026-12-12. The license file inside each download controls over this summary where they differ.</div>
{cta_row()}
""")

# ---------------------------------------------------------------- post-checkout
# Polar sends the buyer back with customer_session_token in the address. This runs
# before the analytics script so the token is gone from the address by then;
# src/thanks.js picks it up, shows the key and forgets it.
SESSION_HANDOFF = """<script id="session-handoff">
(function () {
  var url = new URL(location.href);
  var token = url.searchParams.get("customer_session_token");
  if (token === null) return;
  url.searchParams.delete("customer_session_token");
  history.replaceState(null, "", url.pathname + url.search + url.hash);
  if (/^polar_cst_[A-Za-z0-9_-]{8,256}$/.test(token)) window.__polarSession = token;
})();
</script>"""

emit("thanks.html", "After checkout — Sync Sanctuary", "Find your Polar receipt and license and download the Sync Sanctuary tools.", f"""
<p class="kicker">After checkout</p>
<h1>Your receipt and license</h1>
<p class="lede">Thank you. Right after checkout your license key appears on this page. Later you find it in your Polar customer portal.</p>
<div class="card" id="keys" hidden>
<h2>Your license key</h2>
<p id="keys-status" role="status">Loading your key from Polar…</p>
<ul id="keys-list" class="key-list"></ul>
<p class="note">The key is shown on this visit only and is not stored by this site. It stays in your Polar customer portal.</p>
</div>
<div class="card" id="pro">
<h2>Bought Sync Sanctuary Pro?</h2>
<p>Your license key is shown above right after checkout, and in your Polar customer portal at any time.</p>
<ol>
<li>Open any Sync Sanctuary app.</li>
<li>Open its upgrade or license panel. In Workbook Inspector for XLSX, run the command <strong>Workbook Inspector: Enter License Key</strong>.</li>
<li>Paste the key. The same key unlocks Pro in every Sync Sanctuary app that has Pro.</li>
</ol>
<p class="page-actions"><a class="cta" href="./apps/" data-track="apps_click">See the apps</a></p>
</div>
<div class="card">
<h2>Find your order</h2>
<ol>
<li>Look for the receipt email from Polar. Check your spam folder if it hasn't arrived.</li>
<li>Press <strong>Access purchase</strong> in that email to open your Polar customer portal, where you manage billing, invoices or subscriptions.</li>
<li>For help finding an order, email <a href="mailto:{SUPPORT}">{SUPPORT}</a> with your checkout reference.</li>
</ol>
<h2>Can't find your key or receipt?</h2>
<p>Your license key and receipts live in the Polar customer portal. This page shows the key only when you arrive from checkout, and it can't confirm payment.</p>
<ol>
<li>Check your inbox and spam folder for the Polar receipt email and press <strong>Access purchase</strong>. It opens the portal already signed in.</li>
<li>In the portal, <strong>Overview</strong> shows your license key and <strong>Orders</strong> shows your receipts and invoices.</li>
<li>No email? Open the portal with the button below and sign in with your purchase email; Polar emails you a code. If the sign-in says "Verification failed", Polar's bot check did not load: turn off content blockers for polar.sh or use another browser.</li>
<li>Paste the key into the <strong>License</strong> panel in Fulfillment Ledger or {LEARNING_NAME} to remove the evaluation mark from your downloads. Keys for Sync Sanctuary Pro apps are entered inside those apps, not here.</li>
<li>Still stuck? Email <a id="support-mail" href="mailto:{SUPPORT}?subject=Help%20finding%20my%20license%20key&body=Purchase%20email%3A%20%0A%0ACheckout%20reference%3A%20">{SUPPORT}</a> with your purchase email and the checkout reference below.</li>
</ol>
<p class="page-actions"><a class="cta solid" id="portal-link" href="https://polar.sh/syncsanctuary/portal">Open your Polar customer portal</a></p>
<p class="note" id="ref-note" hidden>Checkout reference <code id="ref"></code></p>
</div>
<h2>Downloads</h2>
<p class="page-actions">
<a class="cta" href="./tools/ojs-galley-studio.zip" download data-track="eval_download" data-product="n13">OJS Galley Studio</a>
<a class="cta" href="./tools/fulfillment-ledger.zip" download data-track="eval_download" data-product="n27">Fulfillment Ledger</a>
<a class="cta" href="./tools/moodle-release-pack.zip" download data-track="eval_download" data-product="n31">{LEARNING_NAME}</a>
</p>
<p class="note">Extract the ZIP and follow the included instructions. Each download contains its software license.</p>
<script>
const reference = new URLSearchParams(location.search).get("checkout_id");
if (reference) {{
  const clean = reference.slice(0, 128);
  document.getElementById("ref").textContent = clean;
  document.getElementById("ref-note").hidden = false;
  const supportMail = document.getElementById("support-mail");
  if (supportMail) supportMail.href += encodeURIComponent(clean);
}}
</script>
<script type="module" src="./src/thanks.js"></script>
""", indexable=False, track=True, head_first=SESSION_HANDOFF)

# ---------------------------------------------------------------- procurement
emit("procurement.html", f"Institutional procurement — {LEARNING_OFFER['name']}", "Annual seat licensing, campus software quotes, tested Moodle versions and institutional purchase requirements.", f"""
<p class="kicker">For institutions · print-friendly</p>
<h1>{LEARNING_NAME}</h1>
<p class="lede">A verified question-bank handoff for Moodle: merges previously exported Moodle XML banks into one import file plus a per-question receipt — category, stable id, source line and SHA-256 — so a reviewer can spot-check before importing.</p>
<div class="card">
<h3>At a glance</h3>
<div class="scroll" tabindex="0" role="region" aria-label="License and compatibility details"><table>
<tr><th>Item</th><th>Detail</th></tr>
<tr><td>Price per commercial seat</td><td class="num">{escape(LEARNING_OFFER["price"])} / {escape(LEARNING_OFFER["period"])} (USD)</td></tr>
<tr><td>License</td><td>One non-transferable commercial seat per key; evaluation free</td></tr>
<tr><td>Verified Moodle versions</td><td>4.5.16 LTS, 5.2.5, 5.3.1 (native import + round-trip, teacher/student permissions)</td></tr>
<tr><td>Question types</td><td>multichoice, truefalse, shortanswer, numerical, essay, cloze; embedded files preserved</td></tr>
<tr><td>Data handling</td><td>Runs locally in the browser; question banks are never uploaded</td></tr>
<tr><td>Merchant of record</td><td>Polar — handles tax, receipts and invoices</td></tr>
<tr><td>Support</td><td>Email <a href="mailto:{SUPPORT}">{SUPPORT}</a> (best-effort, licensed customers)</td></tr>
<tr><td>Billing</td><td>Annual</td></tr>
</table></div>
</div>
<h2>Buying for an institution</h2>
<ol>
<li><strong>Quote:</strong> email <a href="mailto:{SUPPORT}?subject=Institutional%20license%20quote">{SUPPORT}</a> with your institution name, billing contact and number of seats.</li>
<li><strong>Requirements:</strong> tell us before ordering if your institution needs purchase-order payment or specific vendor, tax or security documents. We can confirm what is available for your purchase.</li>
<li><strong>Online purchase:</strong> the current checkout accepts card payment through Polar. Review the billing details and price before paying. For invoices and license details after payment, use your Polar receipt and customer portal.</li>
</ol>
<p class="page-actions"><a class="cta solid" href="{escape(LEARNING_OFFER["checkout"])}" data-track="checkout_click" data-product="{escape(LEARNING_OFFER["sku"])}">Buy Annual license — {escape(LEARNING_OFFER["price"])}/{escape(LEARNING_OFFER["period"])} via Polar</a></p>
<section aria-labelledby="campus-purchasing">
<h2 id="campus-purchasing">{escape(LEARNING_OFFER["quote_name"])}</h2>
<p>{escape(LEARNING_OFFER["quote_price"])} USD per {escape(LEARNING_OFFER["quote_period"])} by written software quote. {escape(LEARNING_OFFER["quote_scope"])}.</p>
<p>Tell us the purchasing entity, campus, number of operators, staging version, and documents or payment method your institution requires. Keep question banks on your device. We confirm the pilot scope and software payment route before accepting an order.</p>
<p class="page-actions"><a class="cta solid" href="{escape(LEARNING_OFFER["quote_inquiry"])}">Request an {escape(LEARNING_OFFER["quote_name"])} quote</a><a class="cta" href="./{escape(LEARNING_OFFER["slug"])}/#{escape(LEARNING_OFFER["quote_anchor"])}">View campus license scope</a></p>
</section>
<h2>What it does not do</h2>
<p>It does not author questions, assign grades, or decide import approval. Grading, content and pedagogical decisions remain the institution's. Duplicate question ids within a category are rejected rather than silently merged.</p>
<h2>Evaluation before purchase</h2>
<p>Open the <a href="./moodle-release-pack/#release">browser demo</a> with a representative exported bank to check the merge and receipt before purchasing.</p>
<div class="note">Sync Sanctuary · rhemahq.com · {TODAY}. Purchases governed by Polar buyer terms; product license in the download's LICENSE.txt.</div>
""", track=True)

# ---------------------------------------------------------------- services
emit("services.html", "Production services — Sync Sanctuary", "Discuss a scoped invoice handoff, journal galley pack or assessment bank release.", f"""
<p class="kicker">Services</p>
<h1>Production services</h1>
<p class="lede">Tell us about the handoff you need. We’ll confirm availability, deliverables, timing and payment arrangements before work begins.</p>
<div class="card">
<h3>Fulfillment close pack</h3>
<p>A fee rollup and source-reference workbook from compatible CSV or Excel invoice exports. Tell us the provider, export format and number of files.</p>
</div>
<div class="card">
<h3>Journal galley pack</h3>
<p>A PDF, standalone HTML and JATS XML handoff for your editor, starting from an accepted Word manuscript. Tell us your publication date, house style and validation requirements.</p>
</div>
<div class="card">
<h3>Assessment bank release</h3>
<p>One merged assessment XML import file, category counts and a per-question receipt. Tell us the number of exports and questions you need to release.</p>
</div>
<h2>Discuss your project</h2>
<ol>
<li>Email <a href="mailto:{SUPPORT}?subject=Service%20inquiry">{SUPPORT}</a> with the file formats, counts and deadline. Start with a description of the files.</li>
<li>If we can take on the project, we’ll confirm price, payment, delivery, and file handling in writing.</li>
</ol>
<p>Your team reviews and approves the result.</p>
{cta_row()}
""")

# ---------------------------------------------------------------- guides
GUIDES = [
    ("moodle-merge-multiple-xml.html", "Import multiple XML files into a Moodle question bank",
     "Step-by-step: merge several exported Moodle XML question banks into one import without losing categories, ids or embedded files.",
     "How to import multiple Moodle XML question banks into one bank — categories, duplicate ids, embedded files, and a verification receipt.", f"""
<p class="kicker">Guide · Moodle</p>
<h1>Import multiple XML files into a Moodle question bank</h1>
<p class="lede">Moodle's import screen takes <strong>one file at a time</strong>. When a course arrives as several exported banks — per topic, per author, per legacy course — the naive loop loses categories, collides ids and silently drops embedded files. Here is the reliable path, and how to prove the result.</p>
<h2>What Moodle XML actually carries</h2>
<p>A Moodle XML export is a <code>&lt;quiz&gt;</code> element containing <code>&lt;question&gt;</code> elements. Two details matter when merging:</p>
<ul>
<li><strong>Categories are questions too.</strong> A <code>&lt;question type="category"&gt;</code> element sets the category for the questions that follow it, via a path like <code>$course$/top/Topic 1</code>. If you concatenate files without re-emitting category markers, later questions land in the wrong category — or the default one.</li>
<li><strong>Embedded files are references.</strong> Images and media appear as <code>@@PLUGINFILE@@</code> URLs with base64 <code>&lt;file&gt;</code> elements. A merge that strips or re-encodes them breaks the question on import.</li>
</ul>
<h2>The manual path (and where it fails)</h2>
<ol>
<li>In the source course, export each bank: <em>Question bank → Export → Moodle XML format</em>, one category at a time.</li>
<li>In the target course, import each file: <em>Question bank → Import → Moodle XML format</em>. Tick <strong>"Get category from file"</strong> if you want the export's category path honored; otherwise pick the category explicitly.</li>
<li>Repeat per file. After each import, check the count shown against the source.</li>
</ol>
<p>Failure modes we see in practice: two files use the same question name (Moodle treats names as identifiers within a category, so the second can overwrite or duplicate); a file exported from an older Moodle carries category paths that no longer exist in the target; cloze subquestions are miscounted because they share the parent's name in some queries; embedded files import but render broken because the reference was rewritten.</p>
<h2>The merged-file path</h2>
<p>Instead of N imports, build <strong>one</strong> import file that re-emits a category marker whenever the category changes, preserves each question element byte-for-byte, and rejects duplicate <code>(category, id)</code> pairs before you ever touch Moodle:</p>
<pre><code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;quiz&gt;
  &lt;question type="category"&gt;&lt;category&gt;&lt;text&gt;$course$/top/Topic 1&lt;/text&gt;&lt;/category&gt;&lt;/question&gt;
  ...questions from bank A, unchanged...
  &lt;question type="category"&gt;&lt;category&gt;&lt;text&gt;$course$/top/Topic 2&lt;/text&gt;&lt;/category&gt;&lt;/question&gt;
  ...questions from bank B, unchanged...
&lt;/quiz&gt;</code></pre>
<p>Then import once, with "Get category from file" enabled. One import, one count to check, categories intact.</p>
<h2>Prove it with a receipt</h2>
<p>Before importing, produce a row per question: <strong>source file, category, id, source line, SHA-256 of the question element</strong>. After importing, export the target bank and compare counts per category and a sample of checksums. If a row is missing or changed, you know exactly which source line to re-open — not "something went wrong with 300 questions".</p>
<div class="card">
<h3>Do it with the tool</h3>
<p>The <strong>{LEARNING_NAME}</strong> does the merge, the duplicate rejection and the receipt in your browser — nothing uploaded. Free evaluation; commercial use via a Polar license key. Verified by native import and round-trip on Moodle 4.5.16 LTS, 5.2.5 and 5.3.1, including cloze subquestions, embedded files and teacher/student import permissions.</p>
<p class="page-actions"><a class="cta solid" href="../#demos" data-track="guide_product_click" data-product="n31">Run the free demo</a><a class="cta" href="../moodle-release-pack/" data-track="guide_product_click" data-product="n31">Explore Assessment Release Pack</a><a class="cta" href="../tools/moodle/index.html" data-track="guide_product_click" data-product="n31">Open the tool</a><a class="cta" href="../procurement.html" data-track="guide_product_click" data-product="n31">Procurement one-pager</a><a class="cta" href="mailto:{SUPPORT}?subject=Synthetic%20sample%20packet%20request%20%E2%80%94%20Assessment%20Release%20Pack" data-track="sample_packet_request" data-product="n31">Request the synthetic sample packet</a></p>
</div>
<h2>Limits</h2>
<p>The merge preserves what you supplied; it does not author, regrade or approve questions. Import capability still depends on your role (editing teacher or above). The free WordTable plugin covers Word-table input but its published support stops at Moodle 5.0; native XML merge is a different job.</p>
<p class="note">Sources: Moodle docs <a href="https://docs.moodle.org/en/Import_questions">Import questions</a> and <a href="https://docs.moodle.org/en/Moodle_XML_format">Moodle XML format</a>; version verification performed 2026-11-21 on disposable native installations. </p>
"""),
    ("moodle-import-verification.html", "Verify a Moodle question import: counts, categories, checksums",
     "A repeatable spot-check procedure for Moodle question-bank imports: per-category counts, duplicate ids, cloze subquestions, embedded files and a SHA-256 receipt.",
     "How to verify a Moodle question bank import actually preserved every question, category, cloze field and embedded file — with a checksum receipt.", f"""
<p class="kicker">Guide · Moodle</p>
<h1>Verify a Moodle question import, line by line</h1>
<p class="lede">"Import successful" is not evidence. Moodle can report success while a category collapsed, a duplicate name overwrote a question, or an embedded file broke. This is a spot-check procedure you can run in ten minutes, and the receipt that makes it mechanical.</p>
<h2>What silently goes wrong</h2>
<ul>
<li><strong>Category drift.</strong> Without "Get category from file", everything lands in the chosen category; with it, a stale path can create an unexpected one.</li>
<li><strong>Name collisions.</strong> Question names act as identifiers within a category. Two banks using "Q1" collide.</li>
<li><strong>Cloze undercount.</strong> Cloze subquestions can share the parent name in indexed queries; a naive count reports <code>shortanswer</code> children as separate questions or misses them.</li>
<li><strong>Embedded files.</strong> Base64 <code>&lt;file&gt;</code> payloads must survive byte-for-byte; a rewritten <code>@@PLUGINFILE@@</code> reference renders broken.</li>
<li><strong>Settings loss.</strong> Default marks, penalties, shuffle flags and answer fractions are easy to drop in a hand-rolled conversion.</li>
</ul>
<h2>The ten-minute spot-check</h2>
<ol>
<li><strong>Count per category, not total.</strong> Export the target bank (Moodle XML) and count top-level questions per category. Compare against the source counts. Totals can match while two categories swapped contents.</li>
<li><strong>Check top-level vs children.</strong> Count cloze parents separately from their subquestions; verify each parent's child count and answer settings.</li>
<li><strong>Sample five questions across types</strong> (multichoice with multiple correct, truefalse, shortanswer case sensitivity, numerical tolerance, essay attachment config). Open each in the preview and confirm grading settings.</li>
<li><strong>Hash the embedded files.</strong> Extract each <code>&lt;file&gt;</code> payload from source and target exports and compare SHA-256. Equal hashes mean the bytes survived.</li>
<li><strong>Test permissions.</strong> Confirm an editing teacher can import and re-export, and a student cannot import — the capability check, not just the happy path.</li>
</ol>
<h2>Make it a receipt instead of a ritual</h2>
<p>A receipt row per question — <strong>source file, category, id, type, source line, SHA-256 of the question element</strong> — turns the spot-check into a diff. Re-run the export after import, recompute hashes, and any mismatch points at an exact source line. Keep the receipt with the release record so an auditor can re-open what was read.</p>
<div class="card">
<h3>Do it with the tool</h3>
<p>The <strong>{LEARNING_NAME}</strong> emits the merged import file and this receipt together, rejects duplicate <code>(category, id)</code> pairs, and preserves embedded files. The identical contract was verified natively on Moodle 4.5.16 LTS, 5.2.5 and 5.3.1: seven questions, six types, category split, cloze fields, four embedded attachments, teacher import and student denial.</p>
<p class="page-actions"><a class="cta solid" href="../#demos" data-track="guide_product_click" data-product="n31">Run the free demo</a><a class="cta" href="../moodle-release-pack/" data-track="guide_product_click" data-product="n31">Explore Assessment Release Pack</a><a class="cta" href="../tools/moodle/index.html" data-track="guide_product_click" data-product="n31">Open the tool</a><a class="cta" href="mailto:{SUPPORT}?subject=Synthetic%20sample%20packet%20request%20%E2%80%94%20Assessment%20Release%20Pack" data-track="sample_packet_request" data-product="n31">Request the synthetic sample packet</a></p>
</div>
<h2>Limits</h2>
<p>Verification proves the bytes and settings you supplied survived. It does not prove the questions are pedagogically sound, correctly keyed, or approved for release — those remain the institution's decisions.</p>
<p class="note">Sources: Moodle docs <a href="https://docs.moodle.org/en/Import_questions">Import questions</a>, <a href="https://docs.moodle.org/en/Export_questions">Export questions</a>; native contract checks 2026-11-21. </p>
"""),
    ("fulfyld-bdr-reconciliation.html", "Reconcile Fulfyld Billing Detail Reports (BDR) in a workbook",
     "The Fulfyld BDR CSV export, field by field, and how to cite each original Excel row or CSV record in a reconciliation workbook.",
     "Fulfyld Billing Detail Report (BDR) CSV fields, download path, and a source-row reconciliation workflow for 3PL finance ops.", """
<p class="kicker">Guide · 3PL finance ops</p>
<h1>Reconcile Fulfyld Billing Detail Reports without losing the source row</h1>
<p class="lede">Fulfyld publishes an itemized <strong>Billing Detail Report (BDR)</strong> per invoice. It is the right input for a tie-out — but only if every billed row keeps its original address, so a disputed line can be re-opened in the exact file it came from.</p>
<h2>Getting the export</h2>
<p>Download the <strong>CSV attached to an Invoiced invoice</strong> or export the detailed Excel report from the Billing section of the Fulfyld dashboard. Check the header names in your own file before mapping the fee fields.</p>
<h2>Fields that matter for a tie-out</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Fields to review"><table>
<tr><th>Field</th><th>Use in reconciliation</th></tr>
<tr><td>Date</td><td>Month bucket (normalize Excel serials to ISO dates first)</td></tr>
<tr><td>Order number</td><td>Join key back to your order system</td></tr>
<tr><td>SKU</td><td>Line-level identity</td></tr>
<tr><td>Service type / fee label</td><td>Rollup label — keep the provider's exact wording</td></tr>
<tr><td>Quantity</td><td>Sum only where supplied; blank stays blank</td></tr>
<tr><td>Unit cost</td><td>Blank stays blank; do not infer</td></tr>
<tr><td>Total</td><td>Signed amount — credits stay negative</td></tr>
</table></div>
<h2>The workflow</h2>
<ol>
<li><strong>Collect</strong> the BDR CSVs for the period, one per invoice. Keep the original filenames.</li>
<li><strong>Normalize dates.</strong> Spreadsheet exports often carry Excel serial numbers; convert to <code>YYYY-MM-DD</code> before bucketing by month, or your rollup grows a "46114.3" month.</li>
<li><strong>Roll up</strong> by provider × currency × month × exact fee label. Count rows, sum quantities only where present, sum signed totals.</li>
<li><strong>Keep a source-reference sheet:</strong> retain the original file name and SHA-256, together with the worksheet row or CSV record, label and total. CSV records include the header and can span more than one text line if a field contains a quoted line break.</li>
<li><strong>Review exceptions</strong> — labels that changed wording mid-period, currencies mixed in one invoice, credits without a matching charge. The workbook surfaces them; a human decides.</li>
</ol>
<h2>What this is not</h2>
<p>A consolidation and evidence workbook is <strong>not</strong> an error detector and not a ledger posting. It does not decide that a charge is wrong; it makes every charge re-openable. Published "3–15% billing leakage" figures in this market are vendor-reported — WareAudit's own site notes no independent study exists — so treat any error-rate claim, including ours if we ever made one, as marketing until measured on your own bills.</p>
<div class="card">
<h3>Do it with the tool</h3>
<p>Open the original export in <strong>Fulfillment Ledger</strong>. If the headers differ from its standard columns, use the column-matching dialog. Check which source columns represent the date, service type and signed total. Set a provider or currency for the sheet only after checking the invoice. The workbook records the selected file's original checksum and source positions.</p>
<p class="page-actions"><a class="cta solid" href="../#demos" data-track="guide_product_click" data-product="n27">Run the free demo</a><a class="cta" href="../fulfillment-ledger/" data-track="guide_product_click" data-product="n27">Explore Fulfillment Ledger</a><a class="cta" href="../tools/ledger/index.html" data-track="guide_product_click" data-product="n27">Open the tool</a><a class="cta" href="./3pl-reconciliation-comparison.html" data-track="guide_product_click" data-product="n27">Compare the options</a><a class="cta" href="mailto:support@rhemahq.com?subject=Synthetic%20sample%20packet%20request%20%E2%80%94%20Fulfillment%20Ledger" data-track="sample_packet_request" data-product="n27">Request the synthetic sample packet</a></p>
</div>
<p class="note">Source: <a href="https://www.fulfyld.com/docs/download-review-excel-billing-detail-reports/">Fulfyld — download &amp; review Excel billing detail reports</a> (opened 2026-11-22). Exact fee-label column to be confirmed against a customer-authorized export. </p>
"""),
    ("ojs-35-galley-production.html", "OJS 3.5 galley production: Word to PDF, HTML and JATS",
     "End-to-end galley production on OJS 3.5: the native add-galley workflow, JATS Publishing 1.2 DTD validation, and where a local pipeline fits.",
     "OJS 3.5 production workflow guide: DOCX to PDF + HTML + JATS Publishing 1.2 galleys, DTD validation, and native galley registration.", """
<p class="kicker">Guide · Scholarly publishing</p>
<h1>OJS 3.5 galley production: Word → PDF + HTML + JATS</h1>
<p class="lede">OJS 3.5 is the current LTS line (3.5.0-6, released 2026-11-01). Its production stage expects you to <strong>supply galleys</strong>; it does not typeset your Word manuscript. This guide walks the native workflow and where a local conversion pipeline fits — including the parts that still need a human.</p>
<h2>The native workflow</h2>
<ol>
<li>Submission reaches <strong>Production</strong> after copyediting. The production editor works from the final draft files.</li>
<li><em>Publication → Galleys → Add galley</em>: give it a label (PDF, HTML, XML), upload the file, set language and rights.</li>
<li>For HTML galleys, dependent files (images, CSS) are uploaded as <strong>dependent files</strong> of the galley.</li>
<li>For JATS XML, OJS stores the file; rendering depends on your viewer (the Lens/eLens family has known maintenance problems — PKP staff say so plainly in the community forum).</li>
<li>Assign galleys to the issue, set volume/issue metadata, and publish.</li>
</ol>
<h2>Producing the three formats from one Word source</h2>
<p>A reproducible local pipeline:</p>
<ol>
<li><strong>DOCX → HTML</strong> with pandoc (<code>--to=html5</code>), preserving structure: abstract, headings, tables, figures, references.</li>
<li><strong>DOCX → JATS</strong> with pandoc's <code>jats_publishing</code> writer, then insert the journal's volume/issue metadata into the XML.</li>
<li><strong>Validate JATS</strong> against the official Publishing 1.2 MathML2 DTD. Check the receiving indexer’s requirements as part of submission review.</li>
<li><strong>HTML → PDF</strong> with a paged-media renderer (a headless browser print pipeline works; commercial engines like PrinceXML offer PDF/UA). Two-column layout, running heads, figure placement.</li>
<li><strong>Register</strong> the three files on the submission via OJS's galley repositories (or the UI), associate figures as dependent files, and verify stored checksums match the originals.</li>
</ol>
<div class="card">
<h3>Verified, not asserted</h3>
<p>This pipeline was executed end-to-end on a disposable <strong>OJS 3.5.0.4</strong> installation: a generated DOCX produced PDF, HTML and JATS; the JATS passed the official Publishing 1.2 MathML2 DTD; all three galleys registered natively on one draft with the PNG associated as a dependent file; MIME types matched and all four files matched their original SHA-256 in OJS private storage.</p>
<p class="page-actions"><a class="cta solid" href="../tools/ojs-galley-studio.zip" data-track="guide_product_click" data-product="n13">Download the GPLv3 release</a><a class="cta" href="../ojs-galley-studio/" data-track="guide_product_click" data-product="n13">Explore Galley Studio</a><a class="cta" href="../services.html" data-track="guide_product_click" data-product="n13">Ask about production help</a></p>
</div>
<h2>Honest limits</h2>
<ul>
<li><strong>Complex layouts need an editor.</strong> Free DOCX→JATS converters (including the OJS <code>docxConverter</code> plugin) handle simple articles; a journal editor in the PKP forum reports their journal was "too complex for it". Multi-column figures, custom floats and heavy math still need review.</li>
<li><strong>JATS display is a separate problem.</strong> Producing valid JATS does not give you a working in-OJS viewer; plan for the viewer maintenance risk.</li>
<li><strong>Native production is planned for OJS 3.6.</strong> PKP describes built-in HTML, PDF and JATS XML output. Review the release notes and test your house style when the features are available on your installation.</li>
<li><strong>Version drift.</strong> Our native verification ran on 3.5.0.4; 3.5.0-6 is current. Re-run the fixture on your exact version before relying on it.</li>
</ul>
<h2>Compare production options on one article</h2>
<p>Use the same accepted manuscript and house style for each option. Include setup, editor review and corrections in your estimate. If you need a handoff by a specific date, <a href="../services.html">ask about a scoped galley pack</a>.</p>
<p class="note">Sources: <a href="https://docs.pkp.sfu.ca/learning-ojs/en/production">PKP production guide</a>, <a href="https://public.nlm.nih.gov/projects/jats/publishing/1.2/">JATS Publishing 1.2 DTD</a>, <a href="https://pkp.sfu.ca/2026/05/26/ojs-3-6-bringing-manuscript-editing-and-production-under-one-roof/">PKP’s OJS 3.6 production plan</a>, and <a href="https://pkp.sfu.ca/software/ojs/download/">OJS download page</a>.</p>
"""),
    ("3pl-reconciliation-comparison.html", "3PL billing reconciliation options compared (2026)",
     "An honest comparison of Cartwright Labs ShipBob Billing Reconciler, WareAudit, SKU.io and the Fulfillment Ledger workbook: price, inputs, hosting, evidence.",
     "Compare 3PL invoice reconciliation tools in 2026: Cartwright Labs, WareAudit, SKU.io and an offline workbook — prices, inputs, hosting and source evidence.", """
<p class="kicker">Guide · 3PL finance ops</p>
<h1>3PL billing reconciliation: four options, honestly compared</h1>
<p class="lede">Prices and scopes below were read from vendor pages on 2026-11-22. They change; check before you buy. We sell one of these options, so read the "what it does not do" column first.</p>
<div class="scroll" tabindex="0" role="region" aria-label="3PL tool comparison"><table>
<tr><th>Option</th><th>Price (as read)</th><th>Inputs</th><th>Hosting</th><th>Evidence per finding</th></tr>
<tr><td><strong>Cartwright Labs — ShipBob Billing Reconciler</strong></td><td class="num">$49/mo from run 3; first two runs free; private pilot arranged directly (not billed through Shopify, terms updated 2026-11-29)</td><td>Shopify orders/fulfillments/refunds ↔ ShipBob shipments/billing, via API install + token</td><td>Hosted app</td><td>Findings list, 8 checks over 7/14/30-day windows; sample PDF</td></tr>
<tr><td><strong>WareAudit</strong></td><td class="num">$149/mo Starter (≤3,000 orders); $299 one-off (3 months of bills); ~10% annual discount</td><td>Any-3PL CSV upload</td><td>Hosted</td><td>Findings reports; evidence column labeled provider Line ID</td></tr>
<tr><td><strong>SKU.io</strong></td><td class="num">from $1,000/mo</td><td>Synced ShipBob bills (account connection)</td><td>Hosted</td><td>Groups by original fee name, count, total; export omits original file/worksheet/row</td></tr>
<tr><td><strong>Fulfillment Ledger (ours)</strong></td><td class="num">$49/mo</td><td>CSV or Excel with the tool's expected headers</td><td><strong>Local browser; nothing uploaded</strong></td><td>Per-row original file, worksheet/line, SHA-256 of source; rollup + source-reference sheets</td></tr>
</table></div>
<h2>How to choose</h2>
<ul>
<li><strong>You live in Shopify + ShipBob and want automated checks:</strong> Cartwright is built for exactly that, at the same $49 price. It connects accounts and runs eight discrepancy checks. If that is your whole stack, it is a strong fit.</li>
<li><strong>You want a findings-based audit across providers and will pay for it:</strong> WareAudit's $149/mo or $299 one-off covers any-3PL CSV with dispute-oriented reports.</li>
<li><strong>You are already paying for SKU.io sync:</strong> its bill grouping is included; you do not need another tool for rollups.</li>
<li><strong>You have multiple 3PLs, are not on Shopify, cannot connect APIs, or need the original row address for credit disputes:</strong> the offline workbook is the only option here that needs no account connection and keeps file/worksheet/line + hash per row.</li>
</ul>
<h2>What our tool does not do</h2>
<p>It does <strong>not</strong> detect overcharges automatically, connect to Shopify or ShipBob, or decide that a charge is wrong. It consolidates and preserves evidence so a human can dispute fast. If you want automated discrepancy detection, buy Cartwright or WareAudit — that is their job, and they do it.</p>
<h2>About those "3–15% leakage" numbers</h2>
<p>Every error-rate statistic in this market is vendor-reported. WareAudit's own site states no independent study exists. We therefore sell <strong>hours saved at close and faster credit disputes</strong>, not a recovery percentage. Measure your own baseline before believing anyone's number, including ours.</p>
<div class="card">
<h3>Try before you buy</h3>
<p>Free evaluation download and a live browser demo with a synthetic sample — run your own export through it, nothing uploaded.</p>
<p class="page-actions"><a class="cta solid" href="../#demos" data-track="guide_product_click" data-product="n27">Run the free demo</a><a class="cta" href="../fulfillment-ledger/" data-track="guide_product_click" data-product="n27">Explore Fulfillment Ledger</a><a class="cta" href="../tools/ledger/index.html" data-track="guide_product_click" data-product="n27">Open the tool</a><a class="cta" href="./fulfyld-bdr-reconciliation.html" data-track="guide_product_click" data-product="n27">Fulfyld BDR guide</a><a class="cta" href="mailto:support@rhemahq.com?subject=Synthetic%20sample%20packet%20request%20%E2%80%94%20Fulfillment%20Ledger" data-track="sample_packet_request" data-product="n27">Request the synthetic sample packet</a></p>
</div>
<p class="note">Sources opened 2026-11-22: <a href="https://www.cartwrightlabs.com/shipbob-billing-audit/">cartwrightlabs.com</a>, <a href="https://wareaudit.com/">wareaudit.com</a>, <a href="https://www.sku.io/pricing/">sku.io/pricing</a>. Cartwright was in private pilot at reading time. Update 2026-12-09: Cartwright terms now state pilot continuation is arranged directly, not billed through Shopify; two newer Shopify apps (FeeCatch free, WarehouseAudit $75/mo, both 0 reviews at check) are not evaluated in this comparison. </p>
"""),
    ("moodle-duplicate-id-troubleshooting.html", "Fix duplicate question IDs when merging Moodle XML banks",
     "Troubleshooting checklist: find duplicate (category, id) pairs across exported Moodle XML banks by source line and SHA-256 receipt, resolve them before one import, and prove per-category counts.",
     "Fix duplicate (category, id) pairs before merging Moodle XML banks: locate collisions by source line, resolve them, and prove counts with a receipt.", """
<p class="kicker">Guide · Moodle question banks</p>
<h1>Fix duplicate question IDs when merging Moodle XML banks</h1>
<p class="lede">A duplicate question ID is the same (category, id) pair appearing twice: the same id in two different categories is not a duplicate, but the same id twice in one category must be resolved before import, because a merge must reject it rather than silently overwrite a question.</p>
<p>Moodle's import screen takes one file at a time, and question names act as identifiers within a category, so two banks that both use the same idnumber in the same category collide. The fix is to find every collision by source line before you build the merged file, decide which question is canonical, and only then import once with “Get category from file” enabled.</p>
<h2>What counts as a duplicate</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Duplicate cases"><table>
<tr><th>Case</th><th>Duplicate?</th><th>Why</th></tr>
<tr><td>Same idnumber, same category, two source files</td><td>Yes — reject</td><td>The merge key is (category path, id); an identical key is a collision</td></tr>
<tr><td>Same idnumber, different categories</td><td>No</td><td>Category is part of the key</td></tr>
<tr><td>No idnumber, same question name in one category</td><td>Treat as collision risk</td><td>Names act as identifiers within a category</td></tr>
<tr><td>Cloze parent and its subquestions</td><td>Count parents separately</td><td>Cloze children can share the parent name in naive counts</td></tr>
</table></div>
<h2>The five-step checklist</h2>
<ol>
<li><strong>Export per category, one file at a time</strong> — in the source course: Question bank → Export → Moodle XML format.</li>
<li><strong>Inventory before you concatenate</strong> — one receipt row per question: source file, category, id, type, source line, SHA-256 of the question element. Group by (category, id); any key occurring twice is your collision list, each row pointing at an exact source line and file.</li>
<li><strong>Resolve each collision explicitly</strong> — keep one question canonical; for the other, re-export from its source course with a distinct idnumber. Do not hand-edit and guess. The merge step does not auto-renumber — it rejects duplicates, by design.</li>
<li><strong>Build one merged file</strong> — re-emit a category marker whenever the category changes, preserve each question element unchanged, and preserve embedded references byte-for-byte.</li>
<li><strong>Import once, then re-export and compare</strong> — import with “Get category from file” enabled; export the target bank; compare counts per category (totals can match while two categories swapped) and sample at least five questions across types in preview.</li>
</ol>
<h2>Inputs, outputs, limits, and versions tested</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Inputs and versions"><table>
<tr><th>Item</th><th>Detail</th></tr>
<tr><td>Input</td><td>Multiple well-formed Moodle XML exports, one question element per question, with category markers</td></tr>
<tr><td>Output</td><td>One import file plus a CSV receipt: Source, Category, ID, Type, Line, SHA-256</td></tr>
<tr><td>Versions tested</td><td>Moodle 4.5.16 LTS, 5.2.5, 5.3.1 — native import and round-trip, teacher import permitted / student import denied; fixture: seven questions, six types, category split, cloze fields, four embedded attachments (verification guide, 2026-11-21)</td></tr>
<tr><td>Question types in scope</td><td>Multichoice, truefalse, shortanswer, numerical, essay, cloze; embedded files preserved</td></tr>
<tr><td>Limits</td><td>Rejects duplicate (category, id) instead of renumbering; does not author, regrade, or approve questions; import still requires an editing-teacher-or-above role</td></tr>
</table></div>
<h2>When the import goes wrong</h2>
<ul>
<li><strong>Everything lands in one category</strong> → “Get category from file” was off, or category markers were stripped during a manual concatenation.</li>
<li><strong>Import “succeeds” but a question is missing</strong> → name/id collision inside one category; check the receipt's collision list.</li>
<li><strong>Cloze questions undercounted</strong> → subquestions counted as top-level questions; count cloze parents separately.</li>
<li><strong>Images render broken after import</strong> → the embedded-file payload was rewritten or stripped; it must survive unchanged.</li>
</ul>
<h2>FAQ</h2>
<h3>Is the same question ID in two different categories a duplicate?</h3>
<p>No. Duplicates are judged on the (category, id) pair, so the same id in different categories merges cleanly; the same id twice in one category is rejected before import.</p>
<h3>Will the merge renumber my questions automatically?</h3>
<p>No. It rejects a duplicate (category, id) pair rather than silently renumbering, and the receipt gives you the id, category, source file, and source line so you can fix the source export.</p>
<h3>Which Moodle versions was this verified on?</h3>
<p>Native import and round-trip on Moodle 4.5.16 LTS, 5.2.5 and 5.3.1, including cloze subquestions, embedded files, and teacher/student import permissions.</p>
<p><strong>Honest limits:</strong> this rejects duplicate (category, id) pairs rather than renumbering them for you, and it does not judge whether a question is correct, well-keyed, or approved for release — those decisions stay with the institution.</p>
<div class="card">
<h3>Run the checker free</h3>
<p>Assessment Release Pack merges exported banks on your device and emits the per-question receipt used above. Evaluate free before buying.</p>
<p class="page-actions"><a class="cta solid" href="../moodle-release-pack/" data-track="guide_product_click" data-product="n31">Explore Assessment Release Pack</a><a class="cta" href="../tools/moodle/index.html" data-track="guide_product_click" data-product="n31">Open the tool</a><a class="cta" href="./moodle-merge-multiple-xml.html" data-track="guide_product_click" data-product="n31">Merge guide</a><a class="cta" href="mailto:support@rhemahq.com?subject=Synthetic%20sample%20packet%20request%20%E2%80%94%20Assessment%20Release%20Pack" data-track="sample_packet_request" data-product="n31">Request the synthetic sample packet</a></p>
</div>
"""),
    ("ojs-35-galley-validation-checklist.html", "Word to PDF + HTML + JATS for OJS 3.5: validation checklist",
     "Pass/fail checks before registering galleys in OJS 3.5: title, author, date, abstract, journal and volume/issue agree across PDF, HTML and JATS Publishing 1.2; the JATS passes the official DTD; MIME types and SHA-256 still match after registration — worked on the synthetic sample.",
     "Validate Word-to-PDF, HTML and JATS galleys for OJS 3.5 before registration: metadata checks, JATS Publishing 1.2 DTD validation, and SHA-256 checks.", """
<p class="kicker">Guide · Journal production</p>
<h1>Word to PDF, HTML and JATS for OJS 3.5: a validation checklist</h1>
<p class="lede">A valid OJS 3.5 galley pack is one accepted DOCX plus its metadata record producing three files — a print PDF, standalone HTML, and JATS Publishing 1.2 XML — whose article title, author, sections, and journal metadata agree across all three formats, whose JATS passes the official Publishing 1.2 DTD, and whose SHA-256 checksums still match the registered files in OJS.</p>
<p>OJS 3.5's production stage expects you to supply galleys; it does not typeset your Word manuscript. That makes the handoff to your production editor a validation problem: run the checks below on the three outputs before registering them, so a mismatch is caught against the accepted manuscript — not after publication.</p>
<h2>Freeze the expected values first</h2>
<p>Worked example expectations from the synthetic sample (presented as example expected values, never as values for a real manuscript):</p>
<div class="scroll" tabindex="0" role="region" aria-label="Sample expected values"><table>
<tr><th>Field</th><th>Sample expected value</th><th>Check</th></tr>
<tr><td>Article title</td><td>“A repeatable editorial handoff”</td><td>Identical in PDF title, HTML title/H1, JATS article-title</td></tr>
<tr><td>Author</td><td>Sample Editor (given names “Sample”, surname “Editor”)</td><td>Same in all three formats</td></tr>
<tr><td>Date</td><td>2026-11-23</td><td>Same date in JATS pub-date; consistent in PDF/HTML</td></tr>
<tr><td>Abstract</td><td>“A synthetic production note for comparing the print, web, and structured outputs from one accepted manuscript.”</td><td>Present and identical in all three</td></tr>
<tr><td>Journal</td><td>“Rhema Production Notes”, publisher-id rhema-production-notes</td><td>JATS journal-title and journal-id match your journal record</td></tr>
<tr><td>Sections, in order</td><td>Introduction → Methods → Results → Conclusion</td><td>Same order and headings in PDF, HTML, and JATS body</td></tr>
</table></div>
<h2>Produce the three formats from the one source</h2>
<ol>
<li><strong>DOCX → HTML</strong> with pandoc, preserving abstract, headings, tables, figures, and references as a standalone file.</li>
<li><strong>DOCX → JATS</strong> with pandoc's jats_publishing writer, then insert your journal's volume/issue metadata; confirm the DOCTYPE declares JATS Publishing DTD v1.2.</li>
<li><strong>HTML → PDF</strong> with a paged-media renderer: two-column layout, running heads, figure placement.</li>
<li><strong>Replace every placeholder before submission</strong> — the synthetic sample deliberately ships empty ISSN, publisher-name, permissions, and back matter: substitute your journal's real ISSN, publisher, and permissions statement, or the pack is a proof, not a submission.</li>
</ol>
<h2>Cross-format proofread</h2>
<ul>
<li>Title, author, date, and abstract agree across PDF, HTML, and JATS front matter.</li>
<li>Section order and headings agree in all three bodies.</li>
<li>Every figure/table in the DOCX appears in the formats meant to carry it, with HTML dependent files (images, CSS) identified for upload.</li>
</ul>
<h2>Validate the JATS</h2>
<ul>
<li>Validate against the official JATS Publishing 1.2 MathML2 DTD; check the receiving indexer's requirements as part of submission review.</li>
<li>Confirm front/back separation: journal-meta and article-meta in front matter, article body sections in the body, references (when present) in back matter — the sample's back matter is intentionally empty and must not be copied into a real article with references.</li>
</ul>
<h2>Register in OJS, then verify storage</h2>
<ol>
<li>Publication → Galleys → Add galley: label (PDF/HTML/XML), upload, language, rights; upload HTML images/CSS as dependent files.</li>
<li>Assign galleys to the issue; set volume/issue metadata; publish only after verification.</li>
<li><strong>Verify:</strong> MIME types match the uploaded files and each registered file's SHA-256 still equals the checksum you computed before upload.</li>
</ol>
<p>This pipeline was executed end-to-end on a disposable <strong>OJS 3.5.0.4</strong> installation: a generated DOCX produced PDF, HTML and JATS; the JATS passed the official Publishing 1.2 MathML2 DTD; all three galleys registered natively on one draft with the PNG associated as a dependent file; MIME types matched and all four files matched their original SHA-256 in OJS private storage.</p>
<h2>FAQ</h2>
<h3>Does OJS 3.5 convert a Word manuscript into galleys itself?</h3>
<p>No. The production stage expects you to supply PDF, HTML, and JATS galleys; the conversion is a local step before registration, and PKP's planned built-in production for OJS 3.6 should be tested against your house style when available on your installation.</p>
<h3>If the JATS validates, will it display correctly inside OJS?</h3>
<p>Not necessarily. Valid JATS XML and a working in-OJS viewer are separate problems — plan for viewer maintenance risk (the Lens/eLens family has known maintenance problems, per PKP forum discussion).</p>
<h3>Which OJS version was this workflow verified on?</h3>
<p>On a disposable OJS 3.5.0.4 installation; the live guide records 3.5.0-6 as the current 3.5 line (released 2026-11-01), so re-run the sample fixture on your exact version before relying on it.</p>
<p><strong>Honest limits:</strong> Free DOCX→JATS converters, including the OJS docxConverter plugin, handle simple articles — complex multi-column layouts, custom floats, and heavy math still need an editor's review, and valid JATS does not by itself give you a working in-OJS viewer.</p>
<div class="card">
<h3>Download the free release</h3>
<p>OJS Galley Studio is a free GPLv3 download that processes files locally. Production help is available by written scope.</p>
<p class="page-actions"><a class="cta solid" href="../tools/ojs-galley-studio.zip" data-track="guide_product_click" data-product="n13">Download the GPLv3 release</a><a class="cta" href="../ojs-galley-studio/" data-track="guide_product_click" data-product="n13">Explore Galley Studio</a><a class="cta" href="./ojs-35-galley-production.html" data-track="guide_product_click" data-product="n13">Production guide</a></p>
</div>
<p class="note">Sources: <a href="https://docs.pkp.sfu.ca/learning-ojs/en/production">PKP production guide</a>, <a href="https://public.nlm.nih.gov/projects/jats/publishing/1.2/">JATS Publishing 1.2 DTD</a>, <a href="https://pkp.sfu.ca/2026/05/26/ojs-3-6-bringing-manuscript-editing-and-production-under-one-roof/">PKP’s OJS 3.6 production plan</a>, and <a href="https://pkp.sfu.ca/software/ojs/download/">OJS download page</a>.</p>
"""),
    ("ledger-sample-packet.html", "Run the Ledger sample packet: two CSVs to a signed rollup",
     "Run the synthetic Fulfillment Ledger sample packet end to end: map Posting Date, Service, Signed Amount and Bill Currency in two CSVs, keep credits signed, never net USD with EUR, and check October 2026 USD 9.20, November 2026 USD 8.00 and November 2026 EUR 11.11 against six source references.",
     "Run the synthetic Ledger sample packet: map the four columns in two CSVs, keep credits signed, keep currencies separate, and verify six source references.", """
<p class="kicker">Guide · 3PL finance ops</p>
<h1>Run the Ledger sample packet: two CSVs to a signed rollup</h1>
<p class="lede">Two synthetic CSVs — October and November 2026, three data rows each — should roll up by month and currency to <strong>October 2026 USD 9.20</strong>, <strong>November 2026 USD 8.00</strong> and <strong>November 2026 EUR 11.11</strong>, with six source references kept behind the totals. If your run lands anywhere else, the tables below tell you which mapping or sign went wrong.</p>
<p>The packet is synthetic evaluation material, sent after you confirm in writing that it will be run as synthetic files only — please do not send real ledgers by email. This walkthrough uses the same two files, the free browser tool, and the expected values below, so you can reproduce the whole run before buying.</p>
<h2>Freeze the expected values first</h2>
<p>Independently re-summed from the CSVs (signed amounts grouped by currency — currencies are never netted together):</p>
<div class="scroll" tabindex="0" role="region" aria-label="Expected sample totals"><table>
<tr><th>Month</th><th>Currency</th><th>Signed rows</th><th>Net</th></tr>
<tr><td>October 2026</td><td>USD</td><td>9.75, −0.75, 0.20</td><td><strong>9.20</strong></td></tr>
<tr><td>November 2026</td><td>USD</td><td>10.00, −2.00</td><td><strong>8.00</strong></td></tr>
<tr><td>November 2026</td><td>EUR</td><td>11.11</td><td><strong>11.11</strong></td></tr>
</table></div>
<p>In minor units, a second way to check: October USD 920, November USD 800, November EUR 1111. The October file contains one blank line after its first data row; it contributes no amount and no source reference, so October still accounts for three references, not four.</p>
<h2>The walkthrough</h2>
<ol>
<li><strong>Select an Agency workflow first.</strong> Open <strong>Agency client workflows</strong>, enter <code>Ledger sample packet</code> in <strong>New client label</strong> and click <strong>Add workflow</strong>, then choose <code>Ledger sample packet</code> in the <strong>Active client workflow</strong> dropdown (if you already created it, just select it). Do this before adding any files: selecting a workflow clears current files and results, and the status line should read "Selected Ledger sample packet." This selection is what produces the month-and-currency totals below — with a workflow selected, the preview is headed "Close review by month and currency"; with <strong>No client</strong> selected, the default Fee rollup groups by provider, currency, month and fee label instead, and will not show the three month totals.</li>
<li><strong>Add both CSVs</strong> — the October file and the November file, with <strong>Add invoices</strong>. Nothing is uploaded: the browser tools process files on your device.</li>
<li><strong>Map the columns in each file, and enter the fixed Provider.</strong> When the <strong>Match invoice columns</strong> dialog opens, choose the source column for each field:</li>
</ol>
<div class="scroll" tabindex="0" role="region" aria-label="Column mapping"><table>
<tr><th>CSV column</th><th>Ledger field</th></tr>
<tr><td>Posting Date</td><td>Date</td></tr>
<tr><td>Service</td><td>Fee label</td></tr>
<tr><td>Signed Amount</td><td>Signed total</td></tr>
<tr><td>Bill Currency</td><td>Currency</td></tr>
<tr><td>No CSV column — fixed value for the sheet</td><td>Provider — enter <code>Ledger sample packet</code> in <strong>Provider for this sheet</strong></td></tr>
</table></div>
<p><strong>Provider is required, and neither CSV has a provider column.</strong> In each file's dialog, leave the <strong>Provider</strong> dropdown on "Use value below" and enter <code>Ledger sample packet</code> in <strong>Provider for this sheet</strong> — the dialog will not read the sheet without a mapped provider column or that fixed value. Leave <strong>Quantity (optional)</strong> and <strong>Unit price (optional)</strong> blank, then click <strong>Read sheet</strong>. Repeat the same mapping and fixed-provider entry for the second file when its dialog opens.</p>
<p>In the November file, map the <code>Bill Currency</code> column itself rather than entering one fixed currency for the sheet: that file mixes USD rows with an EUR row, and a single fixed currency would mislabel the EUR amount.</p>
<ol start="4">
<li><strong>Build and download the workbook.</strong> Click <strong>Build workbook</strong>. The "Close review by month and currency" preview should read: October 2026 USD 9.20, November 2026 USD 8.00, November 2026 EUR 11.11 — with USD and EUR kept in separate rows, never netted together. Then click <strong>Download XLSX</strong> for the workbook (Fee rollup and Source references sheets, plus the Close review and Close source trace sheets).</li>
<li><strong>Check the credits kept their sign.</strong> The October credit stays <strong>−0.75 USD</strong> and the November credit stays <strong>−2.00 USD</strong>: negative in the source references and inside the signed totals, not dropped, zeroed, or converted to absolute values.</li>
<li><strong>Count the source references: six.</strong> One per non-blank data row — three from each file — each keeping its original file and record position with the charge, so every amount in the rollup can be re-opened in the file it came from.</li>
<li><strong>Re-sum independently if you want proof.</strong> Add the Signed Amount column yourself, per month per currency: 920, 800 and 1111 minor units. Matching those three numbers is the whole acceptance test for this packet.</li>
</ol>
<h2>Inputs, outputs, limits</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Inputs and outputs"><table>
<tr><th>Item</th><th>Detail</th></tr>
<tr><td>Input</td><td>Two synthetic CSVs (<code>ledger-october.csv</code>, <code>ledger-november.csv</code>), header <code>Posting Date,Service,Signed Amount,Bill Currency</code>, three data rows each</td></tr>
<tr><td>Output</td><td>A signed rollup by month and currency plus six source references, one per non-blank data row</td></tr>
<tr><td>Expected totals</td><td>October 2026 USD 9.20; November 2026 USD 8.00; November 2026 EUR 11.11</td></tr>
<tr><td>Limits</td><td>Consolidates and preserves evidence from what you supplied; it does not decide that a charge is wrong, and it does not make accounting postings or tax decisions — a qualified person approves the result</td></tr>
</table></div>
<h2>When the totals don't match</h2>
<ul>
<li><strong>Six fee-label rows instead of three month totals</strong> → no Agency workflow was selected: with <strong>No client</strong> in <strong>Active client workflow</strong> the workbook is the default Fee rollup grouped by label. Select a workflow before adding files (selecting one clears files already added, so re-add them).</li>
<li><strong>The dialog refuses to read a sheet and asks for a provider and currency</strong> → <strong>Provider for this sheet</strong> was left blank and no Provider column was chosen. Enter <code>Ledger sample packet</code> in <strong>Provider for this sheet</strong> and click <strong>Read sheet</strong> again.</li>
<li><strong>October USD reads 9.95</strong> → the −0.75 credit was dropped or zeroed (9.75 + 0.20).</li>
<li><strong>October USD reads 10.70</strong> → the credit was converted to an absolute value (9.75 + 0.75 + 0.20).</li>
<li><strong>November shows one combined figure such as 19.11</strong> → USD and EUR were netted together instead of kept separate (8.00 USD + 11.11 EUR).</li>
<li><strong>Only five source references</strong> → one file was not read in full; the October blank line is not a data row and should not gain a reference of its own.</li>
<li><strong>The EUR row is labelled USD</strong> → a fixed sheet currency was entered for the November file instead of mapping its <code>Bill Currency</code> column.</li>
</ul>
<h2>FAQ</h2>
<h3>Are the USD and EUR amounts in the sample packet netted together?</h3>
<p>No. Currencies are never netted together: November 2026 stays as USD 8.00 and EUR 11.11 in separate rows, never as one combined total.</p>
<h3>Are the two credits in the packet kept with their sign?</h3>
<p>Yes. The October credit of −0.75 USD and the November credit of −2.00 USD are retained as negative amounts, not dropped, zeroed, or converted to absolute values.</p>
<h3>Do the files I open in Fulfillment Ledger get uploaded?</h3>
<p>No. The browser tools process files on your device and are not uploaded; an offline ZIP is also available for evaluation before buying.</p>
<p><strong>Honest limits:</strong> this packet proves the rollup arithmetic and the source trail on synthetic files; it does not detect overcharges or decide that a charge is wrong. Disputes still need a human to re-open the source row and make the call.</p>
<div class="card">
<h3>Try it with the tool</h3>
<p>Fulfillment Ledger turns CSV and Excel invoices into a fee rollup where every charge links back to its source file and row. Evaluate free before buying — the browser tools process files on your device and are not uploaded.</p>
<p class="page-actions"><a class="cta solid" href="../fulfillment-ledger/" data-track="guide_product_click" data-product="n27">Explore Fulfillment Ledger</a><a class="cta" href="../#demos" data-track="guide_product_click" data-product="n27">Run the free demo</a><a class="cta" href="../tools/ledger/index.html" data-track="guide_product_click" data-product="n27">Open the tool</a><a class="cta" href="./fulfyld-bdr-reconciliation.html" data-track="guide_product_click" data-product="n27">Fulfyld BDR guide</a><a class="cta" href="mailto:support@rhemahq.com?subject=Synthetic%20sample%20packet%20request%20%E2%80%94%20Fulfillment%20Ledger" data-track="sample_packet_request" data-product="n27">Request the synthetic sample packet</a></p>
</div>
<p class="note">Packet: two synthetic CSVs and a reviewer checklist, sent after you confirm in writing that they will be run as synthetic files only. Please do not send real ledgers by email.</p>
"""),
    ("zod-schema-from-csv.html", "Generate a Zod schema from a CSV file",
     "Generate a Zod schema from a CSV file: infer each column's type from the rows, spot anomalies and missing cells, then copy a z.object schema with .nullable() where needed.",
     "Generate a Zod schema directly from a CSV file: infer column types from the loaded rows, check anomalies and missing cells, then copy the z.object schema.", """
<p class="kicker">Guide · CSV schemas</p>
<h1>Generate a Zod schema from a CSV file</h1>
<p class="lede">JSON-to-Zod tools start from JSON you have already shaped. When the data arrives as a CSV export, the first job is different: decide each column's type from the cells themselves, and which columns may legitimately be empty. ChaosMonkey CSV does that inference from the loaded rows and emits the Zod schema — no JSON intermediate step.</p>
<h2>What you get</h2>
<p>A copy-paste <code>z.object</code> schema plus its inferred TypeScript type. Field names come from the CSV headers in snake_case, and a column with any empty cells gets <code>.nullable()</code>:</p>
<pre><code>import { z } from 'zod';

export const customersSchema = z.object({
  id: z.number().int(),
  email: z.string().email(),
  created_at: z.string().datetime(),
  note: z.string().nullable(),
});

export type Customers = z.infer&lt;typeof customersSchema&gt;;</code></pre>
<h2>How inferred types map to Zod</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Inferred type mapping"><table>
<tr><th>Inferred column type</th><th>Zod output</th></tr>
<tr><td>Integer</td><td><code>z.number().int()</code></td></tr>
<tr><td>Number</td><td><code>z.number()</code></td></tr>
<tr><td>Boolean</td><td><code>z.boolean()</code></td></tr>
<tr><td>ISO date, date-only values</td><td><code>z.string().date()</code></td></tr>
<tr><td>ISO date with times</td><td><code>z.string().datetime()</code></td></tr>
<tr><td>Email address</td><td><code>z.string().email()</code></td></tr>
<tr><td>UUID</td><td><code>z.string().uuid()</code></td></tr>
<tr><td>URL</td><td><code>z.string().url()</code></td></tr>
<tr><td>Anything else</td><td><code>z.string()</code></td></tr>
<tr><td>Column has empty cells</td><td><code>.nullable()</code> appended</td></tr>
</table></div>
<h2>The steps</h2>
<ol>
<li><strong>Open the CSV.</strong> Load the file in <a href="../apps/chaosmonkey-csv/app/">ChaosMonkey CSV</a>. The file is parsed on your device and never uploaded. The free plan analyzes the first 500 rows; reprocessing a larger file needs Pro.</li>
<li><strong>Read the inferred types, then check the anomalies.</strong> Every cell that breaks its column's majority type is flagged in the anomaly grid. Fix the source cell, apply a one-click repair (for example trim whitespace or standardize nulls), or override that column's type in the grid — each choice changes the schema you generate.</li>
<li><strong>Check the missing cells.</strong> A column with any empty cell becomes <code>.nullable()</code> in the output. If an empty cell is a loading error rather than real missing data, fix it before generating, or you will bake a wrong nullability into your importer.</li>
<li><strong>Set the table name and copy from the Zod tab.</strong> The name drives the schema and type names (<code>customersSchema</code>, <code>Customers</code>). Review the generated field names before pasting them into your code.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>Inference is a majority vote over the rows loaded</strong> — the first 500 on the free plan. A column that is mostly integers stays numeric even where a few text cells appear; those cells are anomalies for you to decide on, not silently absorbed.</li>
<li><strong>CSV cells are text on disk.</strong> A column inferred as integer generates <code>z.number().int()</code>, so feed the schema parsed numbers (or coerce on read), not raw strings, or validation will fail on type alone.</li>
<li><strong>The generated schema mirrors the data; it is not your business rules.</strong> Ranges, required-field policy and cross-field checks are yours to add with <code>.refine()</code> and friends.</li>
</ul>
<h2>FAQ</h2>
<h3>Does it read the CSV directly, or do I convert to JSON first?</h3>
<p>Directly. Load the .csv file, check the inferred column types and anomalies, then copy the schema from the Zod tab — no JSON intermediate step.</p>
<h3>Why does a field get .nullable()?</h3>
<p>Because at least one loaded row has an empty cell in that column. If empty cells are a loading error rather than real missing data, fix the file or the repairs first and regenerate.</p>
<h3>Is the generated schema the final validation for my importer?</h3>
<p>No. It mirrors the types inferred from the loaded rows. Add your own ranges, required-field rules and cross-field checks, and decide what to do with cells the anomaly grid flags.</p>
<div class="card">
<h3>Generate yours free</h3>
<p>ChaosMonkey CSV infers the schema from your CSV in the browser — audit, repairs and all four code generators (TypeScript, Zod, Pydantic v2, PostgreSQL) work free on the first 500 rows. Files are never uploaded.</p>
<p class="page-actions"><a class="cta solid" href="../apps/chaosmonkey-csv/app/" data-track="guide_product_click" data-product="chaosmonkey-csv">Open ChaosMonkey CSV</a><a class="cta" href="../apps/chaosmonkey-csv/" data-track="guide_product_click" data-product="chaosmonkey-csv">Explore ChaosMonkey CSV</a></p>
</div>
"""),
    ("vscode-excel-viewer-xlsx.html", "Open .xlsx in VS Code with an Excel viewer extension",
     "Open .xlsx, .xlsm and .ods files read-only in VS Code: install the viewer extension from its .vsix, inspect each cell's value, formula and number format, check hidden sheets and defined names, and copy a range as CSV or Markdown.",
     "Open .xlsx, .xlsm and .ods files read-only in VS Code with the Workbook Inspector extension: inspect value, formula and number format per cell, and copy ranges as CSV or Markdown.", """
<p class="kicker">Guide - VS Code spreadsheets</p>
<h1>Open .xlsx in VS Code with an Excel viewer extension</h1>
<p class="lede">VS Code cannot render a spreadsheet on its own. Workbook Inspector for XLSX registers as the viewer for <code>.xlsx</code>, <code>.xlsm</code> and <code>.ods</code> files, so opening one in VS Code shows a read-only grid instead of raw file bytes - and every cell can be inspected.</p>
<h2>What you get</h2>
<ul>
<li><strong>A read-only grid</strong> for .xlsx, .xlsm and .ods files. Nothing is ever written back to the file.</li>
<li><strong>A cell inspector:</strong> select a cell to see its type, stored value, displayed text, formula and number format in a side panel, with a Show formulas toggle that puts formulas in the grid instead of values.</li>
<li><strong>Sheet facts:</strong> the used range and the row, column and formula counts of each sheet, hidden and very hidden sheets included, plus defined names with their scope.</li>
<li><strong>Copy as CSV or Markdown</strong> for the selected range, and a Go to Cell command for jumping to a cell or range by address.</li>
</ul>
<h2>The steps</h2>
<ol>
<li><strong>Install the extension.</strong> Download the .vsix from the <a href="../apps/xlsx-inspector/">Workbook Inspector page</a> (it needs VS Code 1.110 or newer), then in the Extensions view choose "Install from VSIX..." from the "..." menu - or run <code>code --install-extension xlsx-inspector-0.1.0.vsix</code> in a terminal.</li>
<li><strong>Open the workbook.</strong> Open the .xlsx, .xlsm or .ods file in VS Code; it opens in the Workbook Inspector grid. Workbooks are parsed on your device and their contents never leave it.</li>
<li><strong>Inspect a cell.</strong> Select a cell: the side panel shows its type, stored value, displayed text, formula and number format. Turn on Show formulas to read formulas in the grid itself.</li>
<li><strong>Check the sheet, then take data out.</strong> Read the used range and counts in the status line, look for hidden sheets and defined names, jump with Go to Cell, and copy the selection as CSV or Markdown when you need it elsewhere.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>Read-only by design.</strong> This is a viewer, not a spreadsheet editor: it displays and inspects workbooks and never writes changes back to the file. Edit in Excel or another spreadsheet editor, then reopen here to inspect the result.</li>
<li><strong>Three formats.</strong> .xlsx, .xlsm and .ods open in the viewer; older .xls files do not.</li>
<li><strong>Comparing workbooks is Pro.</strong> Viewing - the grid, the cell inspector, hidden sheets and defined names, Go to Cell and copy as CSV or Markdown - is free. The same Sync Sanctuary Pro key unlocks the two-workbook comparison in every Sync Sanctuary app that has Pro.</li>
</ul>
<h2>FAQ</h2>
<h3>Can Workbook Inspector edit and save an .xlsx file?</h3>
<p>No. It opens .xlsx, .xlsm and .ods files read-only in a grid; nothing is ever written back to the file. Open the workbook in Excel or another spreadsheet editor to change it.</p>
<h3>What is free, and what does Pro add?</h3>
<p>Viewing is free: the read-only grid, the cell inspector, hidden sheets and defined names, Go to Cell, and copy as CSV or Markdown all work without a key. Comparing two workbooks is the Pro feature.</p>
<h3>Do my workbooks leave my machine?</h3>
<p>No. Workbooks are read on your device and their contents never leave it. The only network request is the Pro license check, made only if you enter a key.</p>
<div class="card">
<h3>Open yours in VS Code</h3>
<p>Workbook Inspector for XLSX renders .xlsx, .xlsm and .ods files read-only in VS Code, on your device, with the cell inspector free to use. It is distributed as a .vsix download, not from the Visual Studio Marketplace yet.</p>
<p class="page-actions"><a class="cta solid" href="../apps/xlsx-inspector/xlsx-inspector-0.1.0.vsix" download data-track="guide_product_click" data-product="xlsx-inspector">Download the .vsix</a><a class="cta" href="../apps/xlsx-inspector/" data-track="guide_product_click" data-product="xlsx-inspector">Explore Workbook Inspector</a></p>
</div>
"""),
    ("contract-red-flag-trap-clauses.html", "Check a contract for red flags and trap clauses online",
     "Check a contract online for red flags and trap clauses: paste text or upload a .txt or .md file, get Critical and Warning flags with the flagged sentence highlighted, a fairness score out of 100 with a letter grade, and a suggested balanced clause for each flag.",
     "Check a contract online for red flags and trap clauses: paste text or upload a .txt or .md file, get Critical and Warning flags with the flagged sentence highlighted, a fairness score out of 100 with a letter grade, and a suggested balanced clause for each flag - scanned on your device, never uploaded.", """
<p class="kicker">Guide - Freelancer contracts</p>
<h1>Check a contract for red flags and trap clauses online</h1>
<p class="lede">Most freelancer contract traps are familiar patterns: IP assigned before payment, Net 90 terms, unlimited revisions, a non-compete wider than the job. ContractRedline checks pasted text or an uploaded .txt or .md contract against 15 trap-clause rules in your browser, highlights the flagged sentence, and grades every flag Critical, Warning or Friendly.</p>
<h2>What it checks</h2>
<p>Sentence-level rules catch trap clauses that are present - pre-payment IP assignment, slow payment (Net 45+), uncapped indemnification, termination without a kill fee, overbroad non-compete, unlimited revisions, perpetual or one-sided confidentiality, unilateral amendment, distant venue, and unlimited warranty. Document-level rules catch protections that are missing: no late fee or right to pause work, no carve-out for your pre-existing IP, no portfolio rights, no statement of work or change-order process, no expense reimbursement, and indemnity with no liability cap. Freelancer-friendly patterns that are present (Net 30 or faster, a liability cap, IP transferring only on payment) are shown as reassuring, not risky.</p>
<h2>The steps</h2>
<ol>
<li><strong>Open ContractRedline.</strong> Load <a href="../apps/contractredline/app/">ContractRedline</a>, paste the contract text, upload a .txt or .md file, or load the sample contract to try it with nothing of your own. Contract text is scanned on your device and never uploaded.</li>
<li><strong>Read the flags.</strong> Each flag highlights its sentence in the contract, with a plain-English explanation of why it matters and a suggested balanced clause. Filter by Critical, Warning or Friendly to work through the worst flags first.</li>
<li><strong>Read the fairness score.</strong> The score starts at 100, drops 12 points per Critical flag and 6 per Warning, and rises by up to 10 points for friendly patterns present, shown out of 100 with a letter grade.</li>
<li><strong>Negotiate.</strong> Use the suggested balanced clause wording in your reply. With Pro, replace a flagged clause with its balanced version in one click, export a redlined .md or .html, and build a negotiation email covering the flagged clauses.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>15 fixed pattern rules.</strong> The scanner is deterministic: a trap clause phrased in an unusual way can slip past a rule, and a missing-protection flag means the pattern was not detected, not that no protection exists anywhere in the document.</li>
<li><strong>General information, not legal advice.</strong> A flag is not a legal determination that a clause is unenforceable, and a suggested balanced clause is a starting template. Have a licensed attorney review final terms.</li>
<li><strong>Optional deep review is the one exception to local-only scanning.</strong> It uses your own API key and sends the text only to the provider you choose, only when you run it.</li>
</ul>
<h2>FAQ</h2>
<h3>Does ContractRedline upload my contract?</h3>
<p>No. Contract text is scanned on your device and never uploaded; the only request the app makes on its own is the Polar license check when you enter a key. The optional deep review sends text only to the provider you choose, only when you run it.</p>
<h3>What does the free plan include?</h3>
<p>Unlimited scans with all 15 trap-clause rules, the fairness score out of 100 with a letter grade, the highlighted contract, and a plain-English explanation with a suggested balanced clause for every flag. Pro adds one-click replacement of a flagged clause, redlined .md and .html export, and the negotiation email builder.</p>
<h3>Is ContractRedline legal advice?</h3>
<p>No. It is general information from 15 fixed pattern rules, not a legal determination. A clause phrased differently can slip past a rule, and a flagged clause is not automatically unenforceable - have a licensed attorney review final terms.</p>
<div class="card">
<h3>Scan yours free</h3>
<p>ContractRedline scans a freelancer contract for 15 kinds of trap clauses in your browser - flags, fairness score, explanations and balanced clause text included, with nothing uploaded.</p>
<p class="page-actions"><a class="cta solid" href="../apps/contractredline/app/" data-track="guide_product_click" data-product="contractredline">Open ContractRedline</a><a class="cta" href="../apps/contractredline/" data-track="guide_product_click" data-product="contractredline">Explore ContractRedline</a></p>
</div>
"""),
    ("pure-white-background-photo-checker.html", "Pure white #FFFFFF background checker for product photos",
     "Check a product photo for a pure white #FFFFFF background online: the white perimeter score counts border pixels that are exactly RGB(255,255,255) against a 99% target, near-white pixels above 240 on every channel snap to pure white in one click, and the photo is audited again.",
     "Check a product photo for a pure white #FFFFFF background online: white perimeter score against a 99% target, one-click snapping of near-white pixels above 240 to pure white, frame fill and mobile pop scores, audited on your device with nothing uploaded.", """
<p class="kicker">Guide - Product photos</p>
<h1>Check a pure white #FFFFFF background in a product photo</h1>
<p class="lede">A background that looks white on screen can still fail a pure-white check: a pixel counts only when its red, green and blue channels are all exactly 255. AlgorithmShield audits each photo on your device and reports the share of border pixels that are strictly RGB(255,255,255), then snaps near-white pixels to pure #FFFFFF in one click and audits the result again.</p>
<h2>What it checks</h2>
<p>Three scores, each against its own target. <strong>White perimeter:</strong> the percentage of pixels in the outer one-pixel border ring that are exactly RGB(255,255,255), target at least 99%. <strong>Frame fill:</strong> the detected product box as a share of the canvas, target at least 85%. <strong>Mobile pop:</strong> contrast and edge sharpness measured on a 150x150 downsample, target at least 45. An image passes the audit only when all three targets are met.</p>
<h2>The steps</h2>
<ol>
<li><strong>Open AlgorithmShield.</strong> Load <a href="../apps/algorithmshield/app/">AlgorithmShield</a> and drop in JPG, PNG or WebP product photos, one or several at a time. Each photo is decoded and audited on your device; nothing is uploaded.</li>
<li><strong>Read the white perimeter score.</strong> It tells you how much of the outer border is already pure #FFFFFF. Anything below 100% means some border pixels are near-white rather than pure white.</li>
<li><strong>Snap near-white to pure white.</strong> The snap button rewrites every pixel whose red, green and blue channels are all above 240 to RGB(255,255,255), then re-audits the photo so you can see the new perimeter score. Reset restores the original pixels.</li>
<li><strong>Export.</strong> Choose an Amazon (2000x2000), Etsy (2000x1600) or Shopify (2048x2048) preset, fit the photo onto the preset canvas with white padding, and download a ZIP named from your SKU with an audit report listing the white, fill and pop scores per image. JPEG exports have EXIF metadata stripped.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>The perimeter is the outer one-pixel ring only.</strong> A passing perimeter score says nothing about off-white pixels deeper inside the frame.</li>
<li><strong>Snapping is by channel value, not a background mask.</strong> Any pixel with all three channels above 240 becomes pure white, including pale product detail. Check the preview after snapping, and use Reset if it went too far.</li>
<li><strong>The product box is detected by a threshold.</strong> A pixel counts as product when any channel is below 250, so a soft shadow can enlarge the box and change the fill ratio.</li>
<li><strong>Large images are downscaled before the audit.</strong> A photo larger than 4096 pixels on either side is scaled down first, so scores are measured on the scaled copy.</li>
<li><strong>A passing score is this tool's audit, not a marketplace decision.</strong> It reports three measurements against three targets; it does not promise that any marketplace will accept or surface a listing.</li>
</ul>
<h2>FAQ</h2>
<h3>Does AlgorithmShield upload my product photo?</h3>
<p>No. Photos are decoded and audited on your device and never uploaded; the only request the app makes on its own is the Polar license check when you enter a key.</p>
<h3>What does the free plan include?</h3>
<p>The audit scores, near-white snapping to pure #FFFFFF and ZIP export all work free, with ZIP export limited to 5 images per batch. Pro adds auto-crop and pad to 86% frame fill and batch ZIP export of up to 1000 images.</p>
<h3>What does the pure white score actually measure?</h3>
<p>The share of pixels in the outer one-pixel border ring that are exactly RGB(255,255,255). The target is at least 99%; snapping rewrites every pixel whose red, green and blue channels are all above 240 to pure #FFFFFF, then the photo is audited again.</p>
<div class="card">
<h3>Check yours free</h3>
<p>AlgorithmShield audits a product photo for a pure white #FFFFFF border, frame fill and mobile thumbnail pop on your device, snaps near-white pixels to pure white in one click, and exports a ZIP with an audit report - with nothing uploaded.</p>
<p class="page-actions"><a class="cta solid" href="../apps/algorithmshield/app/" data-track="guide_product_click" data-product="algorithmshield">Open AlgorithmShield</a><a class="cta" href="../apps/algorithmshield/" data-track="guide_product_click" data-product="algorithmshield">Explore AlgorithmShield</a></p>
</div>
"""),
    ("ai-prompt-diff-compare-two-versions.html", "AI prompt diff: compare two prompt versions",
     "Compare two AI prompt versions with a word-level diff online: commit each version in PromptVault Git, pick Before and After in History & Diff, and see added and removed words inline with word counts and a similarity percentage.",
     "Compare two AI prompt versions with a word-level diff online: commit each version, pick Before and After in History & Diff, and read added words highlighted and removed words struck through - computed on your device, nothing uploaded.", """
<p class="kicker">Guide - LLM prompts</p>
<h1>AI prompt diff: compare two prompt versions</h1>
<p class="lede">When you edit a system prompt, the useful question is exactly what changed between two versions. PromptVault Git saves each version as a numbered commit and diffs any two commits in the same repo word by word in History &amp; Diff: added words are highlighted, removed words are struck through, and the tab shows added, removed and unchanged word counts with a similarity percentage.</p>
<h2>What it compares</h2>
<p>Two committed versions of one prompt. The diff tokenises each commit into words and whitespace runs and aligns them with a longest-common-subsequence pass, then renders the result inline as one readable paragraph: text present in both versions stays plain, words only in the After version are highlighted, and words only in the Before version are struck through. The counts split the differing words into added and removed, and similarity is the unchanged word count divided by unchanged plus removed plus added words, as a percentage.</p>
<h2>The steps</h2>
<ol>
<li><strong>Commit the first version.</strong> Open <a href="../apps/promptvault-git/app/">PromptVault Git</a>, select or create a prompt repo, write the prompt, and click <strong>Commit new version</strong> with a commit message. It is saved as the next numbered version, v1, v2 and so on, in this browser only.</li>
<li><strong>Edit and commit the second version.</strong> Change the wording, then commit again. Each commit keeps its full prompt text and message, so any two versions can be compared later, not only neighbours.</li>
<li><strong>Pick Before and After.</strong> Open <strong>History &amp; Diff</strong>, choose the older commit as Before (old) and the newer one as After (new), and press <strong>Diff</strong>. Changing either picker re-renders the inline diff for the new pair.</li>
<li><strong>Read the diff.</strong> Work through the paragraph: highlighted words were added, struck-through words were removed, and plain words are unchanged. The word-count chips and similarity percentage refresh when the tab re-renders.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>Committed versions only.</strong> Both sides must be commits in the same prompt repo. There is no paste-two-texts mode, so a one-off text you never committed cannot be diffed.</li>
<li><strong>Word-level, not meaning-level.</strong> A paraphrase or a moved sentence shows as removals and additions even if the meaning barely changes, and similarity is a word-count ratio, not a quality score.</li>
<li><strong>Very large prompts fall back to a coarse diff.</strong> When the two token counts multiply beyond 6,000,000 cells, the alignment gives up and shows the whole Before text as removed and the whole After text as added instead of word-level alignment.</li>
<li><strong>Stored in this browser only.</strong> Repos, commits and prompts live in browser local storage and are not synced or backed up by the app; clearing browser storage removes them.</li>
</ul>
<h2>FAQ</h2>
<h3>Does PromptVault Git upload my prompts to diff them?</h3>
<p>No. Prompts and commits are stored only in this browser's local storage and the diff is computed on your device; the only request the app makes on its own is the Polar license check when you enter a key.</p>
<h3>What does the free plan include?</h3>
<p>Up to 3 prompt repos, with unlimited commits and diffs, the token and cost estimator and the offline mock test runner. Pro removes the repo and test-case limits, adds copy and download of the TypeScript and Python export, and adds A/B comparison of a test run against the previous commit.</p>
<h3>Can I diff any two texts I paste?</h3>
<p>No. Both sides must be saved commits in the same prompt repo: commit each version with a message first, then pick Before (old) and After (new) in History &amp; Diff.</p>
<div class="card">
<h3>Diff your two versions free</h3>
<p>PromptVault Git commits numbered versions of a prompt and diffs any two of them word by word in your browser - highlighted additions, struck-through removals, and word counts - with nothing uploaded.</p>
<p class="page-actions"><a class="cta solid" href="../apps/promptvault-git/app/" data-track="guide_product_click" data-product="promptvault-git">Open PromptVault Git</a><a class="cta" href="../apps/promptvault-git/" data-track="guide_product_click" data-product="promptvault-git">Explore PromptVault Git</a></p>
</div>
"""),
    ("nginx-conf-formatter-indent-braces.html", "nginx.conf formatter: indent by braces in VS Code",
     "Format an nginx.conf file in VS Code by brace depth: Format Document re-indents each block, keeps line breaks and token text, checks braces first, and changes nothing if its token safety check disagrees.",
     "Format an nginx.conf file in VS Code by brace depth: re-indent by braces, keep every token's text, and verify with a re-tokenised safety check before anything is written.", """
<p class="kicker">Guide - nginx configuration</p>
<h1>Indent nginx.conf by braces, without changing a token</h1>
<p class="lede">A messy nginx.conf is usually an indentation problem, not a content problem: server blocks drift, location blocks sit at the wrong depth, and closing braces land wherever the last edit left them. Safe Formatter and Linter for nginx conf re-indents by brace depth in VS Code - and proves, token by token, that it changed nothing else.</p>
<h2>What Format Document does</h2>
<p>Format Document, registered for the nginx language, walks the file token by token tracking brace depth. The indent unit is your editor's tabSize in spaces, or a tab when insertSpaces is off. Token text is copied unchanged and line breaks are kept; runs of blank lines are shortened to <code>nginxSafeFormat.maxBlankLines</code> (1 by default). Before anything is written, the output is re-tokenised and its token sequence compared with the input - a difference means no change at all.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Indent by brace depth"><table>
<tr><th>Case</th><th>Indent</th></tr>
<tr><td>Directive inside one unclosed <code>{</code> block</td><td>One indent unit per open brace</td></tr>
<tr><td>Line starting with a closing brace</td><td>One level less, so the brace aligns with its opening block</td></tr>
<tr><td>Run of blank lines</td><td>Shortened to <code>maxBlankLines</code> blank lines</td></tr>
</table></div>
<h2>The steps</h2>
<ol>
<li><strong>Install the extension.</strong> Download <code>safe-format-nginx-conf-0.1.0.vsix</code> from the <a href="../apps/safe-format-nginx-conf/">Safe Formatter and Linter for nginx conf page</a> (it needs VS Code 1.110 or newer), then in the Extensions view choose "Install from VSIX..." from the "..." menu - or run <code>code --install-extension safe-format-nginx-conf-0.1.0.vsix</code> in a terminal.</li>
<li><strong>Open your nginx.conf.</strong> The file opens as an nginx document, and lint problems, if any, appear in the Problems panel as you type.</li>
<li><strong>Run Format Document.</strong> The file is re-indented by brace depth. If the safety check disagrees with the result, nothing is written and a status-bar message names the reason.</li>
<li><strong>Optional settings.</strong> <code>nginxSafeFormat.inlineSpacing</code> is <code>keep</code> by default, so aligned columns on a line stay aligned; set it to <code>single</code> to collapse them to one space. Format on save is off by default and applies only to manual saves.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>Indentation only.</strong> Line breaks are kept, so several directives written on one line stay on that line and are re-indented as a whole line.</li>
<li><strong>It refuses rather than guesses.</strong> Unbalanced braces, an unterminated quoted string or Lua block, or a token difference in the safety check leave the file unchanged, with the reason in the status bar.</li>
<li><strong>Formatting does not fix lint problems.</strong> It changes whitespace only; it does not add a missing semicolon or remove a duplicate directive. Those are reported separately in the Problems panel.</li>
</ul>
<h2>FAQ</h2>
<h3>Does formatting an nginx.conf file change any of its tokens?</h3>
<p>No. The formatter copies every token's text unchanged, re-tokenises its own output, and compares the token sequence with the original; if anything differs it changes nothing and reports the safety check instead.</p>
<h3>What happens if the braces are unbalanced?</h3>
<p>Nothing is formatted. The formatter checks braces first and, on an unbalanced file, leaves it unchanged and shows the reason in the status bar - for example a '{' that is never closed or a '}' without a matching '{'.</p>
<h3>Is the nginx formatter free, and does it work offline?</h3>
<p>Yes. Safe Formatter and Linter for nginx conf is MIT licensed with no Pro tier, account or license key, and the extension makes no network requests: it reads only the nginx documents you open in VS Code.</p>
<div class="card">
<h3>Format yours in VS Code</h3>
<p>Safe Formatter and Linter for nginx conf re-indents an nginx file by brace depth on your machine, offline, with a token safety check before it writes anything. Free and MIT licensed, with no account.</p>
<p class="page-actions"><a class="cta solid" href="../apps/safe-format-nginx-conf/safe-format-nginx-conf-0.1.0.vsix" download data-track="guide_product_click" data-product="safe-format-nginx-conf">Download the .vsix</a><a class="cta" href="../apps/safe-format-nginx-conf/" data-track="guide_product_click" data-product="safe-format-nginx-conf">Explore Safe Formatter and Linter for nginx conf</a></p>
</div>
"""),
    ("jenkinsfile-formatter-vs-code.html", "Jenkinsfile formatter for VS Code: Format Document",
     "Format a Jenkinsfile in VS Code with Format Document: re-indent every line from its bracket depth, trim trailing whitespace, give continuation lines an extra level, and change nothing while the file has a bracket or string problem.",
     "Format a Jenkinsfile in VS Code: Format Document re-indents by bracket depth ({, ( and [), trims trailing whitespace, and returns no edits while the file has a bracket or string problem.", """
<p class="kicker">Guide - Jenkins pipelines</p>
<h1>Format a Jenkinsfile in VS Code with Format Document</h1>
<p class="lede">VS Code has no built-in Jenkinsfile formatter, so a pasted pipeline keeps whatever indentation it arrived with: stages at column zero, steps blocks drifting, closing braces wherever they landed. Pipeline Syntax for Jenkinsfile registers a Format Document formatter for Jenkinsfiles that re-indents from bracket depth - and leaves the file alone entirely while it has a bracket or string problem.</p>
<h2>What Format Document does</h2>
<p>The formatter is registered for the jenkinsfile language - <code>Jenkinsfile</code>, <code>jenkinsfile</code>, <code>Jenkinsfile.*</code> and <code>.jenkinsfile</code> files. Each line is re-indented from its bracket depth, using your editor's tabSize and insertSpaces setting, and trailing whitespace is trimmed outside multi-line strings. A continuation line - one starting with <code>.</code>, <code>?.</code>, <code>&amp;&amp;</code>, <code>||</code>, <code>?</code> or <code>:</code>, or following a line that ends with an operator such as <code>&amp;&amp;</code> or <code>+</code> - gets one extra level. Lines that begin inside a multi-line string are never touched.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Indent by bracket depth"><table>
<tr><th>Case</th><th>Indent</th></tr>
<tr><td>Line inside a <code>{</code>, <code>(</code> or <code>[</code> block</td><td>One indent unit per bracket level</td></tr>
<tr><td>Line starting with <code>}</code>, <code>)</code> or <code>]</code></td><td>One level less, aligning with the opening line</td></tr>
<tr><td>Continuation line</td><td>One extra level beyond the bracket depth</td></tr>
</table></div>
<h2>The steps</h2>
<ol>
<li><strong>Install the extension.</strong> Download <code>jenkinsfile-pipeline-syntax-0.1.0.vsix</code> from the <a href="../apps/jenkinsfile-pipeline-syntax/">Pipeline Syntax for Jenkinsfile page</a> (it needs VS Code 1.115 or newer), then in the Extensions view choose "Install from VSIX..." from the "..." menu - or run <code>code --install-extension jenkinsfile-pipeline-syntax-0.1.0.vsix</code> in a terminal.</li>
<li><strong>Open your Jenkinsfile.</strong> It opens as a jenkinsfile document, with structure problems, if any, in the Problems panel.</li>
<li><strong>Run Format Document.</strong> Every line is re-indented from its bracket depth and trailing whitespace is trimmed. Nothing else is rewritten.</li>
<li><strong>If nothing changes, fix the file first.</strong> The formatter returns no edits while the file has a bracket or string problem, so a silent Format Document usually means there is a bracket, string or comment problem to clear first.</li>
</ol>
<h2>Limits</h2>
<ul>
<li><strong>Re-indentation only.</strong> The formatter does not wrap, join or split lines, so a whole stage written on one line stays on one line, re-indented as a whole line.</li>
<li><strong>It follows the brackets as written.</strong> It indents by bracket depth, not by pipeline meaning; whether a section is misplaced is a structure question reported separately, not something formatting rearranges.</li>
<li><strong>No edits on a problem file.</strong> While there is a bracket or string problem the formatter changes nothing at all, rather than formatting around it.</li>
</ul>
<h2>FAQ</h2>
<h3>What does Format Document change in a Jenkinsfile?</h3>
<p>Only indentation and trailing whitespace. Each line is re-indented from its bracket depth ({, ( and [) using your editor's tab size and insertSpaces setting, and trailing whitespace is trimmed outside multi-line strings.</p>
<h3>What happens if my Jenkinsfile has a bracket or string problem?</h3>
<p>Nothing is changed. The formatter returns no edits while the file has a lexing error or a bracket problem, so formatting cannot silently alter code that does not parse cleanly.</p>
<h3>Is the Jenkinsfile formatter free, and does it contact a Jenkins server?</h3>
<p>Yes, it is free, and no. Pipeline Syntax for Jenkinsfile is MIT licensed with no Pro tier or license key, and the extension never connects to a Jenkins server; it reads only the Jenkinsfile you open, offline in VS Code.</p>
<div class="card">
<h3>Format yours in VS Code</h3>
<p>Pipeline Syntax for Jenkinsfile adds a Format Document formatter to VS Code for Jenkinsfiles - bracket-depth re-indentation and trailing-whitespace trimming, offline, with no edits while the file has a bracket or string problem. Free and MIT licensed.</p>
<p class="page-actions"><a class="cta solid" href="../apps/jenkinsfile-pipeline-syntax/jenkinsfile-pipeline-syntax-0.1.0.vsix" download data-track="guide_product_click" data-product="jenkinsfile-pipeline-syntax">Download the .vsix</a><a class="cta" href="../apps/jenkinsfile-pipeline-syntax/" data-track="guide_product_click" data-product="jenkinsfile-pipeline-syntax">Explore Pipeline Syntax for Jenkinsfile</a></p>
</div>
"""),
    ("saas-pricing-page-audit-checklist.html", "SaaS pricing page audit: 20 conversion checks",
     "Run a 20-point pricing psychology audit on your SaaS tiers: decoy ratio, anchoring, annual framing, feature load, CTA copy and pricing grammar.",
     "A 20-point SaaS pricing page audit checklist: decoy and anchor ratios, annual framing, feature load, guarantees, CTA copy and charm pricing, with the thresholds to test.", """
<p class="kicker">Guide · SaaS pricing</p>
<h1>SaaS pricing page audit: 20 conversion checks</h1>
<p class="lede">Most pricing pages are edited by taste: one more bullet on Pro, a badge here, a discount there. This checklist turns the same review into 20 concrete checks across five groups — decoy and anchor, annual framing, cognitive load, risk reversal and CTA, pricing grammar — with the thresholds to test each one against.</p>
<h2>1. Decoy &amp; anchor (5 checks)</h2>
<p>The lineup around a price changes how the price feels. These checks cover the architecture of the table itself:</p>
<ul>
<li><strong>3-tier architecture.</strong> A 3-tier lineup lets the middle "Pro" tier act as the compromise choice; 2 tiers force a binary yes/no decision.</li>
<li><strong>Middle tier highlighted.</strong> The compromise effect only works if the target tier is badged ("Most Popular") and elevated.</li>
<li><strong>Decoy ratio: Pro priced near anchor.</strong> Pro converts best when it sits at ~55–85% of the anchor price, making the top plan the decoy.</li>
<li><strong>High anchor ≥ 2.5× starter.</strong> A premium anchor raises the reference price so every other plan feels reasonable.</li>
<li><strong>Tiers ordered low → high.</strong> Left-to-right ascending prices match reading gravity and reduce comparison friction.</li>
</ul>
<h2>2. Annual framing (4 checks)</h2>
<ul>
<li><strong>Annual discount in the 10–35% band.</strong> Under 10% nobody switches; over 35% you torch cash flow. Two months free ≈ 17% is the sweet spot.</li>
<li><strong>Annual framing matched to price level.</strong> Under $50/mo "2 months free" beats "Save 20%"; over $50/mo absolute "Save $X/yr" beats percentages (numerosity effect).</li>
<li><strong>Annual savings computed for every tier.</strong> Every paid tier needs a concrete annual price so the toggle shows real savings, not "contact us".</li>
<li><strong>Hybrid capture: at least one lifetime deal.</strong> A single lifetime option captures price-sensitive buyers without discounting subscriptions for everyone.</li>
</ul>
<h2>3. Cognitive load (4 checks)</h2>
<ul>
<li><strong>No tier exceeds 7 feature bullets.</strong> Miller's law: more than 7 ungrouped bullets causes choice paralysis. Group or trim.</li>
<li><strong>Feature count grows with price.</strong> Higher tiers must never look emptier than cheaper ones — visual density signals value.</li>
<li><strong>Every tier lists ≥ 3 concrete features.</strong> Fewer than 3 bullets makes a tier feel hollow; name outcomes, limits, and integrations explicitly.</li>
<li><strong>Starter tier stays lean (≤ 5 bullets).</strong> A bloated starter cannibalizes upgrades. Keep it useful but visibly limited.</li>
</ul>
<h2>4. Risk reversal &amp; CTA (4 checks)</h2>
<ul>
<li><strong>CTAs use value-driven verbs.</strong> "Start saving receipts" beats "Submit": lead with Start / Get / Unlock / Try, never Submit.</li>
<li><strong>CTAs are specific (≥ 2 words).</strong> One-word buttons ("Buy", "Go") underperform specific outcome CTAs by hiding the payoff.</li>
<li><strong>Guarantee micro-copy under every CTA.</strong> A "30-day money-back · Cancel anytime" line under the button de-risks the click.</li>
<li><strong>Trial or money-back somewhere on the table.</strong> At least one tier must offer a trial or money-back promise, or first-time buyers stall.</li>
</ul>
<h2>5. Pricing grammar (3 checks)</h2>
<ul>
<li><strong>Charm pricing (prices end in 9).</strong> $49 feels meaningfully cheaper than $50 (left-digit effect). End prices in 9.</li>
<li><strong>Exactly one badge guides the eye.</strong> One badge ("Most Popular") focuses attention; zero confuses, two or more split it.</li>
<li><strong>Distinct, non-empty tier names.</strong> Blank or duplicated names break comparison and exported code clarity.</li>
</ul>
<h2>How to run the audit</h2>
<ol>
<li><strong>Enter your real lineup.</strong> Add 2 to 4 tiers with monthly, annual and (optionally) lifetime prices, features and checkout links.</li>
<li><strong>Read the 20 checks.</strong> Each check shows pass or fail with a one-line reason and, on many failures, a suggested fix — raise the anchor, sort the tiers, fill annual prices.</li>
<li><strong>Watch the score move.</strong> The live score is out of 100 and updates as you edit; the preview shows the pricing cards in monthly, annual and lifetime billing, light or dark.</li>
<li><strong>Model the business.</strong> The MRR simulator shows the customers and months needed to reach $10, $100, $1,000 and $5,000 per month at your prices, so a pricing change can be judged on revenue, not vibes.</li>
<li><strong>Ship the table.</strong> When the lineup passes, export the pricing table as Tailwind HTML or React TSX, and generate a purchasing-power price list by country.</li>
</ol>
<div class="card">
<h3>Run the audit on your own tiers</h3>
<p>PaywallArchitect runs these 20 checks live in your browser: edit 2 to 4 tiers, get a score out of 100, the annual-framing recommendation, the MRR simulator and a live preview of the pricing cards. Tier editing, the full audit and the simulator are free; one-click fixes and the Tailwind HTML / React TSX export are Pro features, unlocked with the Sync Sanctuary Pro key ($19 once). Your tiers stay in this browser's local storage.</p>
<p class="page-actions"><a class="cta solid" href="../apps/paywallarchitect/app/" data-track="guide_product_click" data-product="paywallarchitect">Open PaywallArchitect</a><a class="cta" href="../apps/paywallarchitect/" data-track="guide_product_click" data-product="paywallarchitect">Explore PaywallArchitect</a></p>
</div>
<h2>FAQ</h2>
<h3>Are these pricing rules, or conversion heuristics?</h3>
<p>They are conversion-psychology heuristics — patterns such as anchoring, the compromise effect and charm pricing — not rules that guarantee revenue. Treat the score as a checklist for review and a starting point for your own price tests, not a prediction of sales.</p>
<h3>Does PaywallArchitect work for any SaaS pricing model?</h3>
<p>It is built for recurring subscription tiers: 2 to 4 tiers with monthly, annual and optional lifetime prices, feature lists and checkout links. Usage-based, seat-based per-unit or enterprise "contact sales" pricing is not modelled.</p>
<h3>Do my pricing tiers leave my browser?</h3>
<p>No. Tiers and settings stay in this browser's local storage, and the only request the app makes on its own is the Polar license check when you enter a key.</p>
<p class="note">Thresholds are the app's own 20 audit rules (version 1.0.1). Pricing is a test-and-learn decision; measure your own conversion before and after any change.</p>
"""),
]

# Editorial guides compare several vendors and serve no single product, so they
# are kept in their own list: GUIDES stays one-guide-one-product for the tests.
EDITORIAL_GUIDES = [
    ("cheap-ai-coding-plans-chinese-models.html",
     "Cheapest AI coding plans for Chinese models: GLM, Kimi, Qwen, MiniMax, DeepSeek (2026)",
     "Cheapest plans for Chinese models compared by value: OpenCode Go, GLM Coding Plan, Kimi Plus, MiniMax M Plan, Alibaba Cloud Token Plan and DeepSeek API, with per-model allowances and vendor prices checked 2026-12-20.",
     """<p class="kicker">Editorial review · AI coding plans</p>
<h1>Cheapest AI coding plans for Chinese models, compared by actual value</h1>
<p class="lede">Ask which cheap plan to use for Chinese models and you will hear <strong>OpenCode Go</strong>, usually because it puts GLM, Kimi, Qwen, MiniMax and DeepSeek on one $10 bill. It is a good default, but it is not the cheapest or the most generous option for every model. This page compares the vendor plans that include Chinese models, per model and per dollar, using prices and limits read from the vendors' own pages on <strong>2026-12-20</strong>.</p>
<div class="note"><strong>How to read this page.</strong> Prices and limits change often. Every number below comes from a vendor page linked in <a href="#sources">Sources</a>, with the vendor's effective date where one is published. Where a vendor publishes no exact figure we say so instead of estimating it.</div>
<h2 id="answer">The direct answer</h2>
<p>If you want the lowest price for a plan that includes Chinese models, <strong>Alibaba Cloud Token Plan Lite at $6/month</strong> is the cheapest entry. If you want the widest choice on one bill, <strong>OpenCode Go at $10/month</strong> includes 23 Chinese-provider chat models. If you mainly use one flagship model, check the vendor's own plan too: OpenCode Go gives its lowest allowance to the flagship models, and on GLM-5.4 the published numbers favour GLM Coding Plan Lite.</p>
<div class="scroll" tabindex="0" role="region" aria-label="OpenCode Go allowance and vendor plan per Chinese model"><table>
<tr><th>If your main model is</th><th>OpenCode Go ($10/month) includes</th><th>Vendor's own plan for that model</th><th>Plan price</th></tr>
<tr><td><strong>GLM-5.4</strong> (Z.ai)</td><td class="num">$15/month of usage</td><td>GLM Coding Plan Lite — Z.ai estimates 72–146M GLM-5.4 tokens per week at 95% cache hit (see GLM section)</td><td class="num">$18/month, or $12.60/month billed yearly</td></tr>
<tr><td><strong>Kimi K3.1 Pro</strong> or <strong>Kimi K3</strong></td><td class="num">$60/month for K3.1 Pro; $15/month for K3</td><td>Kimi Plus — includes K3.1 Pro and K3, no weekly limit on new plans; 1M context needs Pro at $39</td><td class="num">$19/month, or $15/month billed yearly</td></tr>
<tr><td><strong>MiniMax M4</strong></td><td class="num">$15/month of usage</td><td>MiniMax M Plan Go — includes M4, M3.1 Flash and DeepSeek V4.1 Flash</td><td class="num">$22/month, or about $18.33/month billed yearly</td></tr>
<tr><td><strong>Qwen4 Max</strong></td><td class="num">$15/month of usage</td><td>Alibaba Cloud Token Plan Lite — cheaper than Go and includes Qwen4 Max, Qwen3.8, DeepSeek and GLM</td><td class="num">$6/month</td></tr>
<tr><td><strong>DeepSeek V4.1 Flash</strong></td><td class="num">$100/month of usage</td><td>DeepSeek API pay-as-you-go — no monthly fee, or stay on OpenCode Go for 10x the fee in list-price usage</td><td class="num">$0.15/$0.60 per 1M tokens off-peak</td></tr>
<tr><td><strong>One bill across many Chinese labs</strong></td><td class="num">$10/month, or $9/month billed yearly; 23 Chinese-provider chat models</td><td>No vendor plan covers multiple labs except Alibaba Token Plan (Qwen, DeepSeek, GLM; not Kimi or MiniMax)</td><td class="num">$6–$50/month</td></tr>
</table></div>
<p>The next table shows the plans side by side.</p>
<h2 id="plans">Plans compared</h2>
<div class="scroll" tabindex="0" role="region" aria-label="Plans that include Chinese models"><table>
<tr><th>Plan</th><th>Entry price (USD/month)</th><th>Chinese models included</th><th>Usage limits</th><th>Annual or longer billing</th><th>Main limit</th></tr>
<tr><td><a href="https://opencode.ai/docs/go/">OpenCode Go</a></td><td class="num">$10</td><td>GLM-5.4, GLM-5.3, GLM-5.3-Flash, GLM-5.3 Fast, Kimi K3.1 Pro, Kimi K3, Kimi K3.1 Pro Fast, Qwen4 Max, Qwen3.8 Max, Qwen3.8 Flash, Qwen3.7 Plus, MiniMax M4, MiniMax-M3, MiniMax M3.1 Flash, DeepSeek V4.1 Flash 1214 and Flash Fast, DeepSeek V4 Pro, MiMo-V2.6-Pro, MiMo-V2.6-Flash, LongCat-2.5, Step 5, Hy4, Hy4 flash</td><td>One shared monthly allowance; 5-hour limit 20% of it, weekly limit 50%, monthly resets each billing cycle</td><td>$108/12 months ($9/month), $55.50/6 months ($9.25/month), $28.50/3 months ($9.50/month)</td><td>Allowance is model-specific: $15/month for GLM-5.4, MiniMax M4, Qwen4 Max, DeepSeek V4 Pro and Kimi K3 on Go</td></tr>
<tr><td><a href="https://docs.z.ai/devpack/overview">GLM Coding Plan Lite</a></td><td class="num">$18</td><td>GLM-5.4, GLM-5.3, GLM-5.3-Flash</td><td>2,000 credits per 5 hours; 10,000 credits per week</td><td>Yearly billing 30% off: $151.20/year ($12.60/month); the checkout toggle also shows quarterly at 20% off</td><td>Only GLM models; supported tools only; usage outside supported tools is not allowed</td></tr>
<tr><td><a href="https://www.kimi.ai/help/membership/membership-pricing">Kimi Plus</a></td><td class="num">$19</td><td>Kimi K3.1 Pro, Kimi K3</td><td>One monthly shared credit pool; rolling 5-hour limit; no weekly limit on new plans</td><td>$180/year ($15/month)</td><td>No rollover; K3.1 Pro and K3 1M context need Pro at $39/month</td></tr>
<tr><td><a href="https://www.minimax.io/m-plan">MiniMax M Plan Go</a></td><td class="num">$22</td><td>MiniMax M4, MiniMax M3.1 Flash, DeepSeek V4.1 Flash; H3 Image and speech; no video</td><td>1x baseline; weekly quota only for M4, DeepSeek V4.1 Flash, image and video; M3.1 Flash uses both 5-hour and weekly quota</td><td>$220/year (10 months for 12, about $18.33/month)</td><td>No video generation; docs give only usage multipliers, not absolute credit totals</td></tr>
<tr><td><a href="https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview">Alibaba Cloud Token Plan Lite</a></td><td class="num">$6</td><td>Qwen4 Max, Qwen3.8 Max, Qwen3.8 Flash, Qwen3.7 Plus, Qwen3.7 Max, DeepSeek V4.1 Flash 1214, DeepSeek V4 Pro, GLM-5.4, GLM-5.3, plus Wan image and video and Qwen audio models</td><td>20,000 Credits per month; monthly quota only (weekly quota removed 2026-09-22); 1-2 concurrent agents</td><td>Monthly, quarterly and yearly terms exist; exact longer-term prices are not published on the docs page</td><td>Interactive use only; Singapore region only; one subscription per verified identity per edition</td></tr>
<tr><td><a href="https://www.alibabacloud.com/help/en/model-studio/coding-plan">Alibaba Cloud Coding Plan Pro (legacy)</a></td><td class="num">$50</td><td>qwen3.7-plus, qwen3.6-plus, qwen3.5-plus, kimi-k2.5, glm-5, MiniMax-M2.5</td><td>6,000 requests per 5 hours; 45,000 per week; 90,000 per month</td><td>Not published on the docs page</td><td>Older models than Token Plan; Lite plan closed to new buyers since 2026-03-20</td></tr>
<tr><td><a href="https://api-docs.deepseek.com/quick_start/pricing">DeepSeek API (pay-as-you-go)</a></td><td class="num">No monthly fee</td><td>DeepSeek V4.1 Flash 1214, DeepSeek V4 Pro</td><td>1M context; no subscription quota; 2,500 concurrency limit on Flash, 500 on Pro</td><td>None</td><td>No flat allowance; cost follows token use</td></tr>
</table></div>
<h2 id="opencode-go">What OpenCode Go actually includes</h2>
<p>OpenCode Go is a real plan: $10/month for one shared allowance across 29 paid chat models — 23 from Chinese providers and six Western models — plus three free chat models. The 5-hour limit is 20% of the allowance, the weekly limit is 50% and resets Monday at 00:00 UTC, and the allowance resets each billing cycle. The official models endpoint lists each model's monthly allowance in dollars. That list is where the value question gets interesting:</p>
<div class="scroll" tabindex="0" role="region" aria-label="OpenCode Go monthly allowances and model list prices"><table>
<tr><th>Model on OpenCode Go</th><th>Go monthly allowance</th><th>Go Plus ($40/month) allowance</th><th>List price per 1M input / output tokens</th></tr>
<tr><td>GLM-5.3</td><td class="num">$200</td><td class="num">$400</td><td class="num">$1.40 / $4.40</td></tr>
<tr><td>DeepSeek V4.1 Flash 1214</td><td class="num">$100</td><td class="num">$200</td><td class="num">$0.15 / $0.60</td></tr>
<tr><td>GLM-5.3-Flash</td><td class="num">$60</td><td class="num">$180</td><td class="num">$0.15 / $0.50</td></tr>
<tr><td>Kimi K3.1 Pro</td><td class="num">$60</td><td class="num">$120</td><td class="num">$2.00 / $10.00</td></tr>
<tr><td>Qwen3.7 Plus</td><td class="num">$60</td><td class="num">$180</td><td class="num">$0.40 / $1.60</td></tr>
<tr><td>Qwen3.8 Flash</td><td class="num">$30</td><td class="num">$90</td><td class="num">$0.15 / $0.47</td></tr>
<tr><td>MiniMax M3.1 Flash</td><td class="num">$20</td><td class="num">$80</td><td class="num">$0.15 / $0.60</td></tr>
<tr><td>GLM-5.4</td><td class="num">$15</td><td class="num">$60</td><td class="num">$1.40 / $4.40</td></tr>
<tr><td>Kimi K3</td><td class="num">$15</td><td class="num">$60</td><td class="num">$3.00 / $15.00</td></tr>
<tr><td>Qwen4 Max</td><td class="num">$15</td><td class="num">$60</td><td class="num">$1.50 / $4.50</td></tr>
<tr><td>Qwen3.8 Max</td><td class="num">$15</td><td class="num">$60</td><td class="num">$2.00 / $6.00</td></tr>
<tr><td>MiniMax M4</td><td class="num">$15</td><td class="num">$60</td><td class="num">$0.80 / $3.10</td></tr>
<tr><td>DeepSeek V4 Pro</td><td class="num">$15</td><td class="num">$60</td><td class="num">$0.66 / $1.98</td></tr>
</table></div>
<p>The pattern is simple. OpenCode Go is excellent value for <strong>GLM-5.3</strong> ($200 of usage on a $10 plan), <strong>DeepSeek V4.1 Flash</strong> ($100) and the cheaper Flash and Plus models. On those models, the included usage is many times the monthly fee at list prices. It is much weaker value for the flagship releases that arrived in December 2026 — <strong>GLM-5.4</strong>, <strong>MiniMax M4</strong>, <strong>Qwen4 Max</strong> and <strong>Kimi K3</strong> all carry only a $15/month allowance on Go. OpenCode's own docs explain why: newer or already-discounted models get lower included usage.</p>
<p>OpenCode also has Go Plus at $40/month and Go Teams at $20/member/month. Go Plus costs four times Go: 19 of the 29 paid chat models get exactly 4x the Go allowance on Plus, while 10 get only 2x or 3x. So Plus matches Go's value per dollar on 19 models and gives less on the other 10; it buys more usage, not a discount. Teams gives each member their own allowance, and Go Teams is monthly only.</p>
<div class="note"><strong>Free models in the OpenCode Go catalog.</strong> The models endpoint also lists three chat models with no monthly allowance and $0 price: Iceman Contributor Free, Beam Contributor and SubQ Savant 1.4 Free. OpenCode's docs list Iceman Contributor Free and SubQ Savant 1.4 Free as not zero-data-retention, describe Iceman as free in exchange for permission to use your prompts to improve the model, and note that Beam Contributor is not available in several regions including China, Hong Kong, Macau and Russia. Treat them as separate products from the paid plan.</div>
<h2 id="glm">GLM: Z.ai GLM Coding Plan</h2>
<p>If GLM-5.4 is your main model, the official GLM Coding Plan Lite is $18/month or $12.60/month billed yearly; the checkout toggle also offers quarterly at 20% off. Z.ai says all plans support GLM-5.4, GLM-5.3 and GLM-5.3-Flash, with two tiers of credits:</p>
<div class="scroll" tabindex="0" role="region" aria-label="GLM Coding Plan tiers and credits"><table>
<tr><th>Tier</th><th>Monthly price</th><th>Yearly price</th><th>5-hour credits</th><th>Weekly credits</th></tr>
<tr><td>Lite</td><td class="num">$18/month</td><td class="num">$12.60/month ($151.20/year)</td><td class="num">2,000</td><td class="num">10,000</td></tr>
<tr><td>Pro</td><td class="num">$80/month</td><td class="num">$56/month ($672/year)</td><td class="num">12,000</td><td class="num">60,000</td></tr>
<tr><td>Max</td><td class="num">$168/month</td><td class="num">$117.60/month ($1,411.20/year)</td><td class="num">28,000</td><td class="num">140,000</td></tr>
</table></div>
<p>Lite's 10,000 weekly credits are 5x its 2,000-credit 5-hour allowance, so the weekly pool binds first for steady users. Z.ai's own estimate at a 95% cache-hit rate is 72–146 million GLM-5.4 tokens per week on Lite, 440–870 million on Pro and 1,014–2,028 million on Max. Credits reset 5 hours after consumption for the 5-hour pool and every 7 days for the weekly pool. Off-peak usage costs 50% of the standard credit rate; peak hours are Monday to Friday, 14:00–18:00 Singapore time (UTC+8). From November 24 to December 24, 2026, GLM-5.3-Flash is also charged at 50% of its normal credit rate.</p>
<p>Compare that with OpenCode Go's $15/month of GLM-5.4 usage. At GLM-5.4's list price of $4.40 per 1M output tokens, $15 buys about 3.4 million output tokens if the allowance were spent on output alone; cached input tokens stretch that further. Z.ai's Lite plan, by contrast, is built around GLM-5.4 with 10,000 weekly credits and the 72–146 million weekly tokens per week it estimates at a 95% cache-hit rate. The GLM plan is limited to GLM models, though, and Z.ai restricts it to officially supported tools. Its usage policy also says no refunds and that subscriptions are exclusive to the subscriber.</p>
<h2 id="kimi">Kimi: Kimi membership with Kimi Code</h2>
<p>Kimi's current international plans are Plus, Pro, Max and Ultra. All four include Kimi Code. The entry tier for coding is <strong>Plus at $19/month</strong>, or $180/year ($15/month billed yearly). The old mainland China plans are separate: Go at ¥49/month does not include Kimi Code; Plus, Pro, Max and Ultra at ¥99, ¥199, ¥699 and ¥1,399 per month do.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Kimi international plans"><table>
<tr><th>Plan</th><th>Monthly</th><th>Annual total</th><th>Monthly equivalent with annual billing</th><th>Notable differences</th></tr>
<tr><td>Plus</td><td class="num">$19/month</td><td class="num">$180/year</td><td class="num">$15/month</td><td>Kimi Code, K3.1 Pro and K3 access</td></tr>
<tr><td>Pro</td><td class="num">$39/month</td><td class="num">$372/year</td><td class="num">$31/month</td><td>More credits, Goal Mode, dedicated Kimi Claw, K3.1 Pro and K3 with 1M context, HighSpeed access</td></tr>
<tr><td>Max</td><td class="num">$99/month</td><td class="num">$948/year</td><td class="num">$79/month</td><td>More credits and higher Agent task concurrency for intensive use</td></tr>
<tr><td>Ultra</td><td class="num">$199/month</td><td class="num">$1,908/year</td><td class="num">$159/month</td><td>10x Agent credits, up to 4 parallel Agent tasks, 100 projects, 50GB storage</td></tr>
</table></div>
<p>Kimi does not publish a dollar credit total per tier. What it does publish is how the quota works: all membership features, including Kimi Code, share one monthly credit pool; new plans with Kimi Code have a rolling 5-hour limit and no weekly limit; unused credits do not roll over; and exhausting the monthly pool also freezes Kimi Code. Extra Usage is an opt-in pay-as-you-go balance that takes over when the quota runs out. For K3.1 Pro and K3 together, Kimi Plus at $19/month is built around Kimi Code and includes both; on OpenCode Go, K3.1 Pro gets $60/month of usage on the $10 plan and Kimi K3 gets only $15.</p>
<h2 id="minimax">MiniMax: M Plan</h2>
<p>MiniMax's M Plan comes in Go, Explore, Build and Scale. The official plan page lists Go at <strong>$22/month</strong>, Explore at $55, Build at $132 and Scale at $200. Annual billing charges 10 months for 12: $220, $550, $1,320 and $2,000 a year, which is about $18.33, $45.83, $110 and $166.67 per month.</p>
<div class="scroll" tabindex="0" role="region" aria-label="MiniMax M Plan tiers"><table>
<tr><th>Tier</th><th>Monthly</th><th>Annual</th><th>Usage vs Go</th><th>What changes</th></tr>
<tr><td>Go</td><td class="num">$22/month</td><td class="num">$220/year (about $18.33/month)</td><td class="num">1x</td><td>M4, M3.1 Flash, DeepSeek V4.1 Flash, H3 Image, speech; no video</td></tr>
<tr><td>Explore</td><td class="num">$55/month</td><td class="num">$550/year (about $45.83/month)</td><td class="num">3x</td><td>Adds H3 video and H3 Image Highspeed</td></tr>
<tr><td>Build</td><td class="num">$132/month</td><td class="num">$1,320/year (about $110/month)</td><td class="num">7.5x</td><td>Adds priority peak-hour access and early features</td></tr>
<tr><td>Scale</td><td class="num">$200/month</td><td class="num">$2,000/year (about $166.67/month)</td><td class="num">11.5x</td><td>All models use only a weekly quota; no 5-hour limit</td></tr>
</table></div>
<p>On Go, Explore and Build, MiniMax M4, DeepSeek V4.1 Flash, image and video models draw only on the weekly quota; M3.1 Flash uses both the 5-hour and weekly quota. MiniMax does not publish an absolute credit number for the tiers, only the multipliers above. The limits reset from first use: the 5-hour window starts with first use and lasts five hours, the weekly window starts with first use and lasts seven days. Unused quota does not carry over. A 50% off-peak discount applies only inside MiniMax Code, 7:00 AM–5:00 PM PST daily; DeepSeek V4.1 Flash also has a 50% off-peak discount during DeepSeek's own off-peak hours. MiniMax recommends pay-as-you-go for production use and says M Plan is for individual, interactive developer use.</p>
<p>OpenCode Go gives MiniMax M4 only $15/month of usage on its $10 plan. If M4 is your main model, M Plan Go at $22/month gives a much larger allowance for $12 more, and it also includes DeepSeek V4.1 Flash without a 5-hour limit. If you can live with M3 and M3.1 Flash but not M4, OpenCode Go's allowances for those two ($60 and $20 per month) are competitive with a $22 plan whose exact allowance is unpublished.</p>
<h2 id="qwen-deepseek">Qwen, DeepSeek and the multi-lab option: Alibaba Cloud Token Plan</h2>
<p>Alibaba Cloud's Token Plan Personal Edition is the cheapest subscription that includes Chinese models from several labs. The docs page was last updated <strong>2026-12-15</strong>. Its Lite plan is <strong>$6/month</strong> for 20,000 Credits per month, with a limited-time new-user price of $3/month until 00:00 on 2027-01-01 (UTC+8) for accounts that have never bought a Token Plan. The tier list:</p>
<div class="scroll" tabindex="0" role="region" aria-label="Alibaba Cloud Token Plan tiers"><table>
<tr><th>Plan</th><th>Price</th><th>Monthly quota</th><th>Concurrent agents</th></tr>
<tr><td>Lite</td><td class="num">$6/month (new-user $3/month)</td><td class="num">20,000 Credits</td><td class="num">1-2</td></tr>
<tr><td>Essential</td><td class="num">$10/month (new-user $5/month)</td><td class="num">45,000 Credits</td><td class="num">2-3</td></tr>
<tr><td>Standard</td><td class="num">$18/month</td><td class="num">80,000 Credits</td><td class="num">3-4</td></tr>
<tr><td>Pro</td><td class="num">$43/month</td><td class="num">200,000 Credits</td><td class="num">6-8</td></tr>
</table></div>
<p>Extra bundles are $15 per month for 20,000 more Credits, up to five at a time, and expire after one month. The supported model list includes Qwen4 Max, Qwen3.8 Max, Qwen3.8 Flash, Qwen3.7 Max, Qwen3.7 Plus, DeepSeek V4.1 Flash 1214, DeepSeek V4 Pro, GLM-5.4, GLM-5.3, Wan image and video models, Qwen image and audio models, and more. Credits are consumed per request based on the model, tokens, thinking mode and tool calls, so the same 20,000 Credits buy different amounts of each model. Alibaba does not publish a token estimate per Credit on this page.</p>
<p>The restrictions are real: interactive use only inside coding and agent tools, no automation scripts, backends or non-interactive batch calls; Singapore region only; one subscription per verified identity per edition; no unsubscription and no downgrade. There is no 5-hour or weekly limit — the weekly quota was removed on 2026-09-22, and the monthly quota resets each subscription month. Night discounts from 22:00 to 08:00 UTC+8 take 60% off qwen3.8-max and qwen3.8-flash and 50% off several DeepSeek V4 model IDs, including deepseek-v4.1-flash-1214 and deepseek-v4-pro-0813.</p>
<p>The older <strong>Coding Plan</strong> is marked legacy and kept for existing subscribers: Pro is $50/month for 6,000 requests per 5 hours, 45,000 per week and 90,000 per month, on qwen3.7-plus, qwen3.6-plus, qwen3.5-plus, kimi-k2.5, glm-5 and MiniMax-M2.5. The Lite Coding Plan stopped accepting new purchases on 2026-03-20 and renewals/upgrades on 2026-04-13. Token Plan has newer models and a lower entry price, so Coding Plan Pro is hard to recommend for a new buyer.</p>
<p>If Qwen4 Max is what you want, Token Plan Lite at $6/month is the cheapest plan here that includes it, and DeepSeek and GLM come on the same bill, provided you are an interactive-tool user in the Singapore region. OpenCode Go gives Qwen4 Max $15/month of usage on its $10 plan, plus Kimi and MiniMax models that Token Plan does not include.</p>
<h3>DeepSeek API: the pay-as-you-go baseline</h3>
<p>DeepSeek's own API charges by token, not by month. DeepSeek V4.1 Flash 1214 is $0.15 per 1M input tokens (cache miss), $0.003 cache hit and $0.60 per 1M output tokens in off-peak hours, doubling to $0.30/$0.006/$1.20 in peak hours. DeepSeek V4 Pro is $0.66/$0.022/$1.98 off-peak and $1.32/$0.044/$3.96 peak. Off-peak is the reverse of peak, not a small window: peak hours are only 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday, excluding Chinese public holidays. Context is 1M tokens and max output is 384K. There is no flat allowance, so it is the right choice for light or spiky use, automation and anything that is not interactive coding-tool use. At these prices, OpenCode Go's $100/month of DeepSeek V4.1 Flash usage on a $10 plan is ten times the monthly fee at list price, which is why the Flash model is one of Go's strongest value items.</p>
<p class="note">MiniMax M Plan publishes usage multipliers, not credit totals, so this comparison does not claim a dollar allowance for M Plan Go against OpenCode Go's $15 of M4 usage. Compare them by what you actually use: M Plan Go includes M4, M3.1 Flash, DeepSeek V4.1 Flash, H3 Image and speech for $22, and M4 has no 5-hour cap; OpenCode Go is $10 and gives M4 $15/month of list-price usage.</p>
<h2 id="when-go-wins">When OpenCode Go is the right answer</h2>
<ul>
<li><strong>You want one bill across labs.</strong> OpenCode Go is the only plan here that includes GLM, Kimi, Qwen, MiniMax and DeepSeek chat models together on one subscription. Alibaba Token Plan covers Qwen, DeepSeek and GLM but not Kimi or MiniMax; every other plan is one lab.</li>
<li><strong>Your main models are GLM-5.3, DeepSeek V4.1 Flash or the cheaper Flash/Plus models.</strong> The model-specific allowances are unusually large: $200/month for GLM-5.3, $100 for DeepSeek V4.1 Flash, $60 for GLM-5.3-Flash, Qwen3.7 Plus and Kimi K3.1 Pro.</li>
<li><strong>You use an OpenCode-style coding agent and want Western models too.</strong> Claude Haiku 5.5, GPT-6 Luna, GPT-5.6 Luna, Grok 4.7, Gemini 4 Argon and Muse Ember 1.1 are on the same allowance; five of the six get $15/month on Go and Muse Ember gets $60.</li>
<li><strong>You want to stay under $10.</strong> Only Alibaba Token Plan Lite at $6 is cheaper among the plans compared here, and it excludes Kimi and MiniMax.</li>
</ul>
<h2 id="when-go-loses">When OpenCode Go is not the best answer</h2>
<ul>
<li><strong>You mainly use GLM-5.4.</strong> OpenCode Go allows $15/month of it on the $10 plan. Z.ai's Lite plan at $18/month ($12.60/month yearly) is built around GLM-5.4 with 10,000 weekly credits and its estimated weekly token allowances.</li>
<li><strong>You mainly use MiniMax M4.</strong> OpenCode Go allows $15/month of it. MiniMax M Plan Go at $22/month includes M4 with weekly-only quota for it, plus image and speech models; MiniMax does not publish an absolute M4 allowance for Go, so compare by your own usage.</li>
<li><strong>You mainly use Kimi K3 or K3.1 Pro with Kimi Code.</strong> Kimi Plus at $19/month ($15/month yearly) is built for that, with a monthly shared credit pool and no weekly limit on new plans. K3 on Go gets only $15/month.</li>
<li><strong>You want Qwen, DeepSeek and GLM for the lowest price.</strong> Token Plan Lite is $6/month, with 20,000 Credits across Qwen4 Max, DeepSeek V4 and GLM-5.4, for interactive use in the Singapore region.</li>
<li><strong>You need video generation.</strong> OpenCode Go has no video models. MiniMax M Plan Explore at $55/month includes H3 video; Alibaba Token Plan includes Wan video models, which consume Credits.</li>
<li><strong>You need automation, scripts or a backend.</strong> None of the subscription plans are meant for that. Use DeepSeek's API, Alibaba's pay-as-you-go API or MiniMax pay-as-you-go.</li>
</ul>
<h2 id="choosing">How to choose in one minute</h2>
<ol>
<li><strong>Name your single most-used model.</strong> If one model accounts for most of your usage, buy that vendor's plan at the entry tier.</li>
<li><strong>If you switch between labs daily,</strong> take OpenCode Go at $10/month, or $108/year.</li>
<li><strong>If you are price-sensitive and can work in interactive tools only,</strong> take Alibaba Token Plan Lite at $6/month.</li>
<li><strong>If you write code in scripts or run batch jobs,</strong> pay as you go, starting with DeepSeek V4.1 Flash.</li>
<li><strong>Re-check the vendor page before paying.</strong> Prices, model lists and limits changed several times in late 2026; the dates in the notes below are the check dates.</li>
</ol>
<h2 id="method">Method and limitations</h2>
<p>What this comparison counts: published monthly prices in USD, official annual or longer-term prices where published, the models each plan includes, and the quota windows and restrictions published by the vendor. Where a vendor publishes no dollar allowance for a model that OpenCode Go does publish a dollar allowance for — MiniMax M Plan, Kimi Plus, GLM Coding Plan credits and Alibaba Token Plan Credits — the comparison stays at list price and quota structure rather than converting credits into guessed token counts. OpenCode Go's allowances are in dollars of list-price usage; vendor plans mostly use credits or multiplier-based quotas, so there is no single honest "tokens per dollar" number across all plans.</p>
<p>We did not sign up for or test the plans. Availability, taxes and local pricing can differ by country, and several vendors change or withdraw promotions without notice. The Alibaba Token Plan new-user price, the GLM-5.3-Flash temporary discount and the MiniMax off-peak offer all have stated end dates.</p>
<h2 id="faq">FAQ</h2>
<h3>What are the best cheap plans for Chinese models?</h3>
<p>For the lowest price, Alibaba Cloud Token Plan Lite at $6/month includes Qwen4 Max, Qwen3.8, DeepSeek V4 and GLM-5.4 for interactive use. For the widest model choice on one bill, OpenCode Go at $10/month includes 23 Chinese-provider chat models. For a single flagship model, the vendor's own plans start at $18/month for GLM Coding Plan Lite, $19/month for Kimi Plus and $22/month for MiniMax M Plan Go.</p>
<h3>What is the cheapest plan that includes Chinese AI models?</h3>
<p>Among the paid plans compared here, Alibaba Cloud Token Plan Lite is the cheapest at $6/month, with 20,000 monthly Credits for Qwen, DeepSeek, GLM and Wan models. OpenCode Go at $10/month is the cheapest plan that also includes Kimi and MiniMax models alongside GLM, Qwen and DeepSeek, with 23 Chinese-provider chat models on one bill.</p>
<h3>Is OpenCode Go the best value for Chinese models?</h3>
<p>It depends on the model. OpenCode Go's allowance is model-specific: $200/month for GLM-5.3 and $100/month for DeepSeek V4.1 Flash on the $10 Go plan, but only $15/month for GLM-5.4, Kimi K3, Qwen4 Max, Qwen3.8 Max, MiniMax M4 and DeepSeek V4 Pro. For GLM-5.4, Kimi K3 and MiniMax M4, the vendor's own plan is built around that model and starts at $18, $19 and $22 a month: GLM Coding Plan Lite, Kimi Plus and MiniMax M Plan Go.</p>
<h3>What is the best plan for GLM-5.4?</h3>
<p>Z.ai's GLM Coding Plan Lite at $18/month ($12.60/month billed yearly) includes GLM-5.4, GLM-5.3 and GLM-5.3-Flash with 10,000 weekly credits. Z.ai estimates 72 to 146 million GLM-5.4 tokens per week on Lite at a 95% cache-hit rate. OpenCode Go includes only $15/month of GLM-5.4 usage on its $10 plan.</p>
<h3>What is the best plan for Kimi K3.1 Pro?</h3>
<p>Kimi Plus at $19/month ($15/month billed yearly as $180/year) includes Kimi Code, Kimi K3.1 Pro and Kimi K3, with a rolling 5-hour limit and no weekly limit on new plans. The shared monthly credit pool does not roll over. Kimi Pro at $39/month adds 1M context for K3.1 Pro and K3 plus HighSpeed access.</p>
<h3>Which plan is best for MiniMax M4?</h3>
<p>MiniMax M Plan Go at $22/month ($18.33/month billed yearly as $220/year) includes MiniMax M4, M3.1 Flash, DeepSeek V4.1 Flash, H3 Image and speech. M4 and DeepSeek V4.1 Flash draw only on the weekly quota. OpenCode Go gives M4 only $15/month of usage on its $10 plan. Video generation needs MiniMax Explore at $55/month.</p>
<h3>What is the cheapest way to use Qwen4 Max and DeepSeek together?</h3>
<p>Alibaba Cloud Token Plan Lite at $6/month gives 20,000 monthly Credits usable across Qwen4 Max, Qwen3.8 Max, Qwen3.8 Flash, DeepSeek V4.1 Flash, DeepSeek V4 Pro, GLM-5.4 and GLM-5.3. It is interactive-use only and available only in the Singapore region. OpenCode Go at $10/month is the alternative if you want dollar-denominated allowances: $15/month for Qwen4 Max and $100/month for DeepSeek V4.1 Flash.</p>
<h3>Do these subscriptions allow automation, scripts or production use?</h3>
<p>Most do not. Alibaba Cloud Token Plan prohibits automation scripts, application backends and non-interactive batch calls. Z.ai restricts GLM Coding Plan to officially supported tools. MiniMax says M Plan is for individual interactive use and recommends pay-as-you-go for production. OpenCode Go is designed for coding agents and monitors traffic for abuse. DeepSeek's API is pay-as-you-go with no such subscription limits.</p>
<h3>Are the prices monthly or annual?</h3>
<p>Prices in the tables are monthly in USD unless stated. Cheaper longer terms exist: OpenCode Go is $108 for 12 months ($9/month), GLM Coding Plan yearly billing is 30% off ($12.60/month for Lite), Kimi annual billing is $180/year for Plus ($15/month), and MiniMax annual billing charges 10 months for 12.</p>
<h2 id="sources">Sources</h2>
<p>All pages were opened on 2026-12-20 unless noted. Vendor pages change; check the price again before buying.</p>
<ul>
<li><strong>OpenCode Go:</strong> <a href="https://opencode.ai/docs/go/">OpenCode docs — Go</a> (redirects from <code>/docs/go</code> to <code>/docs/console/go/</code>) and the official model list at <a href="https://opencode.ai/inference/go/v1/models">opencode.ai/inference/go/v1/models</a>, which carries the monthly allowances and retention table. Go's billing terms and privacy notes are on the same page.</li>
<li><strong>GLM Coding Plan:</strong> <a href="https://docs.z.ai/devpack/overview">docs.z.ai/devpack/overview</a> (last modified 2026-12-09 per the page metadata), <a href="https://docs.z.ai/devpack/faq">docs.z.ai/devpack/faq</a>, <a href="https://docs.z.ai/devpack/usage-policy">docs.z.ai/devpack/usage-policy</a>, and the <a href="https://z.ai/subscribe">z.ai/subscribe</a> checkout page read in a signed-in browser on 2026-12-20 for the monthly, quarterly and yearly toggle prices.</li>
<li><strong>Kimi:</strong> <a href="https://www.kimi.ai/help/membership/membership-pricing">Kimi Help Center — Pricing details</a> (prices captured 2026-10-19, page opened 2026-12-20), <a href="https://www.kimi.ai/help/kimi-code/benefits">Kimi Code — Membership Benefits</a>, and the mainland pricing article at <a href="https://www.kimi.com/help/membership/membership-pricing">kimi.com/help/membership/membership-pricing</a>.</li>
<li><strong>MiniMax M Plan:</strong> <a href="https://platform.minimax.io/docs/m-plan/intro">Introduction</a>, <a href="https://platform.minimax.io/docs/m-plan/faq">FAQ</a>, <a href="https://platform.minimax.io/docs/m-plan/off-peak-offer">Off-Peak Usage: 50% Off</a>, <a href="https://platform.minimax.io/docs/m-plan/monthly-offer">Monthly offer</a>, and <a href="https://www.minimax.io/m-plan">minimax.io/m-plan</a>; the Go/Explore/Build/Scale prices and the $220/$550/$1,320/$2,000 annual totals were read from the plan page's public product feed on 2026-12-20.</li>
<li><strong>Alibaba Cloud Model Studio:</strong> <a href="https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview">Token Plan (Personal Edition)</a> (last updated 2026-12-15) and <a href="https://www.alibabacloud.com/help/en/model-studio/coding-plan">Coding Plan overview</a> (last updated 2026-12-04).</li>
<li><strong>DeepSeek:</strong> <a href="https://api-docs.deepseek.com/quick_start/pricing">Models &amp; Pricing</a>, opened 2026-12-20.</li>
</ul>
<p class="note">Check date: 2026-12-20. No vendor paid for this page. The author earns from Sync Sanctuary tools and apps sold separately from the plans reviewed here; none of them is a plan reseller or affiliate. Not financial or legal advice.</p>
"""),
]

# Frozen last-significant-change date (YYYY-MM-DD) per canonical path.
# Never derive these from the build date/time, TODAY, or file mtimes:
# both search engines disregard sitemap-generation stamps. Omit any
# path not listed. Bump a value only in the same commit that makes a
# significant change (main content, structured data, or links) to
# that page - not for template/head-only rebuilds.
# Defined here (not at the sitemap) so guide article dateModified
# values come from the same source as sitemap <lastmod>.
LASTMOD = {
    "": "2026-12-12",
    "fulfillment-ledger/": "2026-12-11",
    "moodle-release-pack/": "2026-12-11",
    "ojs-galley-studio/": "2026-12-11",
    "guides/moodle-merge-multiple-xml.html": "2026-12-10",
    "guides/moodle-import-verification.html": "2026-12-10",
    "guides/fulfyld-bdr-reconciliation.html": "2026-12-10",
    "guides/ojs-35-galley-production.html": "2026-12-11",
    "guides/3pl-reconciliation-comparison.html": "2026-12-10",
    "guides/moodle-duplicate-id-troubleshooting.html": "2026-12-10",
    "guides/ojs-35-galley-validation-checklist.html": "2026-12-09",
    "guides/ledger-sample-packet.html": "2026-12-10",
    "guides/zod-schema-from-csv.html": "2026-12-13",
    "guides/vscode-excel-viewer-xlsx.html": "2026-12-13",
    "guides/contract-red-flag-trap-clauses.html": "2026-12-13",
    "guides/pure-white-background-photo-checker.html": "2026-12-13",
    "guides/ai-prompt-diff-compare-two-versions.html": "2026-12-13",
    "guides/nginx-conf-formatter-indent-braces.html": "2026-12-13",
    "guides/jenkinsfile-formatter-vs-code.html": "2026-12-13",
    "guides/saas-pricing-page-audit-checklist.html": "2026-12-16",
    "guides/cheap-ai-coding-plans-chinese-models.html": "2026-12-20",
    "apps/": "2026-12-12",
    "apps/algorithmshield/": "2026-12-12",
    "apps/chaosmonkey-csv/": "2026-12-13",
    "apps/talktrack-hud/": "2026-12-12",
    "apps/paywallarchitect/": "2026-12-16",
    "apps/contractredline/": "2026-12-12",
    "apps/demopolish/": "2026-12-13",
    "apps/promptvault-git/": "2026-12-12",
    "apps/scopecreep-radar/": "2026-12-12",
    "apps/envshield/": "2026-12-12",
    "apps/jenkinsfile-pipeline-syntax/": "2026-12-13",
    "apps/safe-format-nginx-conf/": "2026-12-13",
    "apps/xlsx-inspector/": "2026-12-12",
}

for rel, title, desc, meta, body in GUIDES:
    modified = LASTMOD.get("guides/" + rel)
    published = GUIDE_PUBLISHED.get(rel, modified)
    canonical = f"{BASE}/guides/{rel}"
    head_extra = article_jsonld(title, meta, canonical,
                                GUIDE_ABOUT.get(rel, "Sync Sanctuary"),
                                published=published, modified=modified)
    head_extra += "\n" + breadcrumb_jsonld([
        ("Home", f"{BASE}/"), ("Guides", f"{BASE}/guides/"), (title, canonical)])
    if rel in GUIDE_FAQ:
        head_extra += "\n" + faq_jsonld(GUIDE_FAQ[rel])
    emit("guides/" + rel, title + " — Sync Sanctuary", meta, body,
         extra_head=head_extra, track=True, og_type="article")

for rel, title, desc, body in EDITORIAL_GUIDES:
    modified = LASTMOD["guides/" + rel]
    published = GUIDE_PUBLISHED.get(rel, modified)
    canonical = f"{BASE}/guides/{rel}"
    head_extra = article_jsonld(title, desc, canonical,
                                GUIDE_ABOUT[rel],
                                published=published, modified=modified)
    head_extra += "\n" + breadcrumb_jsonld([
        ("Home", f"{BASE}/"), ("Guides", f"{BASE}/guides/"), (title, canonical)])
    if rel in GUIDE_FAQ:
        head_extra += "\n" + faq_jsonld(GUIDE_FAQ[rel])
    emit("guides/" + rel, title + " — Sync Sanctuary", desc, body,
         extra_head=head_extra, track=True, og_type="article")

emit("guides/index.html", "Guides — Sync Sanctuary",
     "Practical, source-cited guides for Moodle question-bank handoffs, OJS galley production, 3PL invoice reconciliation and AI coding plan pricing.", """
<p class="kicker">Guides</p>
<h1>Guides for the <em>handoff</em>.</h1>
<p class="lede">Step-by-step guides to journal galleys, invoice reconciliation, Moodle question-bank releases and AI plan pricing.</p>
<ul class="guide-list">
<li><a href="./moodle-merge-multiple-xml.html">Import multiple XML files into a Moodle question bank</a><p>Categories, duplicate ids, embedded files, and the merged-file path with a receipt.</p></li>
<li><a href="./moodle-import-verification.html">Verify a Moodle question import, line by line</a><p>Per-category counts, cloze subquestions, embedded-file hashes, permission checks.</p></li>
<li><a href="./fulfyld-bdr-reconciliation.html">Reconcile Fulfyld Billing Detail Reports</a><p>The BDR CSV field by field, and a tie-out that keeps every row's original address.</p></li>
<li><a href="./ojs-35-galley-production.html">OJS 3.5 galley production: Word → PDF + HTML + JATS</a><p>The native add-galley workflow, DTD validation, and the 3.6 roadmap watch.</p></li>
<li><a href="./3pl-reconciliation-comparison.html">3PL billing reconciliation: four options compared</a><p>Cartwright, WareAudit, SKU.io and the offline workbook — prices, inputs, evidence, limits.</p></li>
<li><a href="./moodle-duplicate-id-troubleshooting.html">Fix duplicate question IDs when merging Moodle XML banks</a><p>Find (category, id) collisions by source line, resolve them, and prove counts with a receipt.</p></li>
<li><a href="./ojs-35-galley-validation-checklist.html">Word to PDF + HTML + JATS for OJS 3.5: validation checklist</a><p>Cross-format metadata checks, JATS DTD validation, and SHA-256 verification before registration.</p></li>
<li><a href="./ledger-sample-packet.html">Run the Ledger sample packet: two CSVs to a signed rollup</a><p>Map four columns in the October and November CSVs, keep credits signed and currencies separate, and verify six source references.</p></li>
<li><a href="./zod-schema-from-csv.html">Generate a Zod schema from a CSV file</a><p>Infer each column's type from the rows, check anomalies and missing cells, then copy the z.object schema.</p></li>
<li><a href="./vscode-excel-viewer-xlsx.html">Open .xlsx in VS Code with an Excel viewer extension</a><p>Read-only .xlsx, .xlsm and .ods viewing in VS Code, with value, formula and number format per cell.</p></li>
<li><a href="./contract-red-flag-trap-clauses.html">Check a contract for red flags and trap clauses online</a><p>Paste or upload a contract: 15 trap-clause rules flag Critical and Warning clauses, highlight the sentence, and score fairness out of 100.</p></li>
<li><a href="./pure-white-background-photo-checker.html">Pure white #FFFFFF background checker for product photos</a><p>Count border pixels that are exactly RGB(255,255,255) against a 99% target, snap near-white pixels above 240 to pure white, then re-audit.</p></li>
<li><a href="./ai-prompt-diff-compare-two-versions.html">AI prompt diff: compare two prompt versions</a><p>Commit two prompt versions, pick Before and After in History &amp; Diff, and read the word-level diff inline with added, removed and unchanged counts.</p></li>
<li><a href="./nginx-conf-formatter-indent-braces.html">nginx.conf formatter: indent by braces in VS Code</a><p>Re-indent an nginx.conf by brace depth with Format Document: token text unchanged, line breaks kept, and a safety check that changes nothing on a mismatch.</p></li>
<li><a href="./jenkinsfile-formatter-vs-code.html">Jenkinsfile formatter for VS Code: Format Document</a><p>Re-indent a Jenkinsfile by bracket depth and trim trailing whitespace, with no edits at all while the file has a bracket or string problem.</p></li>
<li><a href="./saas-pricing-page-audit-checklist.html">SaaS pricing page audit: 20 conversion checks</a><p>Decoy and anchor ratios, annual framing, feature load, CTA copy and pricing grammar — with the thresholds to test.</p></li>
<li><a href="./cheap-ai-coding-plans-chinese-models.html">Cheapest AI coding plans for Chinese models, compared by actual value</a><p>OpenCode Go, GLM Coding Plan, Kimi Plus, MiniMax M Plan, Alibaba Token Plan and DeepSeek API — prices and per-model allowances checked 2026-12-20.</p></li>
</ul>
""" + cta_row("../"), track=True,
     extra_head=itemlist_jsonld(GUIDES + EDITORIAL_GUIDES) + "\n" + breadcrumb_jsonld(
         [("Home", f"{BASE}/"), ("Guides", f"{BASE}/guides/")]))

# ---------------------------------------------------------------- apps
# Product copy comes from src/domain/apps/apps.json, which scripts/sync_apps.py
# writes from each app's site kit. The Pro offer is edited once in pro.json.
APPS = json.loads((SITE / "src/domain/apps/apps.json").read_text(encoding="utf-8"))
PRO = json.loads((SITE / "src/domain/apps/pro.json").read_text(encoding="utf-8"))
PRO_LABEL = f'Get Pro — {PRO["price"]} {PRO["currency"]} {PRO["period"]}'
PRO_SUMMARY = (f'One {PRO["name"]} key, {PRO["price"]} {PRO["currency"]} {PRO["period"]}, '
               "unlocks Pro in every Sync Sanctuary app that has Pro.")
# The shared sentence about the key that kits put before or after what Pro adds.
PRO_KIT_SUFFIX = " The same Sync Sanctuary Pro key (19 USD once) unlocks Pro in every Sync Sanctuary app."
PRO_KIT_PREFIX = "Sync Sanctuary Pro ($19 once, one key for every Sync Sanctuary app) "
KINDS = {
    "web-app": ("web app", "web apps", "They open in your browser from this site. There is nothing to install."),
    "chrome-extension": ("Chrome extension", "Chrome extensions", "Install them from the Chrome Web Store."),
    "vscode-extension": ("VS Code extension", "VS Code extensions",
                         "Install them from the Visual Studio Marketplace; each page also has the .vsix file and the install steps."),
}
APP_CATEGORIES = {"web-app": "BrowserApplication", "chrome-extension": "BrowserApplication",
                  "vscode-extension": "DeveloperApplication"}
APP_PLATFORMS = {"web-app": "Web browser", "chrome-extension": "Google Chrome", "vscode-extension": "Visual Studio Code"}
NUMBERS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
# Alt text for shot-1 and shot-2 of each kit, written from the 2026-12-12 screenshots.
# Rewrite a line when its kit screenshot is retaken.
SHOT_ALT = {
    "algorithmshield": ("AlgorithmShield audit of a sample photo: white perimeter 100%, frame fill 81% and mobile pop score 100.",
                        "AlgorithmShield mobile search grid with the photo shown as a thumbnail beside sample listings."),
    "chaosmonkey-csv": ("ChaosMonkey CSV with a messy sample file loaded: one-click repairs and the anomaly grid of inferred column types.",
                        "ChaosMonkey CSV code generator showing a TypeScript interface built from the inferred schema."),
    "talktrack-hud": ("TalkTrack HUD playbook editor with a script split into breath-phrases, the license box and a battlecard.",
                      "TalkTrack HUD battlecard answers and the session panel with the Launch Webcam HUD button."),
    "paywallarchitect": ("PaywallArchitect audit with a score of 95 out of 100 and the list of pricing checks.",
                         "PaywallArchitect MRR simulator with traffic and funnel sliders and a table of payback milestones."),
    "contractredline": ("ContractRedline after scanning the sample contract: grade F with 4 critical flags, 8 warnings and a fix card.",
                        "ContractRedline filtered to critical flags, with the fix card for pre-payment IP assignment."),
    "demopolish": ("DemoPolish studio with the sample clip on the canvas stage, framing controls and zoom keyframes.",
                   "DemoPolish background, framing and export settings beside the video preview."),
    "promptvault-git": ("PromptVault Git commit history and a word-level diff between two prompt versions.",
                        "PromptVault Git cost estimator comparing one prompt across 12 models."),
    "scopecreep-radar": ("ScopeCreep Radar scan of a sample client message: scope creep verdict, risk 93 out of 100 and the flagged phrases.",
                         "ScopeCreep Radar estimate of 7 extra hours at 75 dollars an hour, with a reply draft to copy."),
    "envshield": ("EnvShield on a test page: a pasted .env file with its secrets replaced by placeholders.",
                  "EnvShield popup showing the protection mode, the active site and 5 redacted keys."),
    "jenkinsfile-pipeline-syntax": ("A Jenkinsfile in VS Code with its stages in the Outline view and hover help for withCredentials.",
                                    "A Jenkinsfile with two structure problems listed in the VS Code Problems panel."),
    "safe-format-nginx-conf": ("An nginx config in VS Code with five lint problems in the Problems panel.",
                               "A messy nginx config beside the same file after Format Document."),
    "xlsx-inspector": ("A sales workbook in Workbook Inspector, with the formula and number format of cell F3 in the side panel.",
                       "Workbook Inspector with Show formulas on and a range of formula cells selected."),
    "crossword-maker": ("Crossword Maker with eleven words and clues loaded, showing the numbered grid and Across and Down clue lists.",
                        "Crossword Maker with Show answers ticked so the completed letters appear in the grid."),
}


def capitalized(text):
    return text[:1].upper() + text[1:]


def counted(number, kind):
    singular, plural, _ = KINDS[kind]
    words = NUMBERS[number] if number < len(NUMBERS) else str(number)
    return f"{words} {singular if number == 1 else plural}"


def has_pro(app):
    return bool(app["pro_unlocks"])


def version_key(text):
    return tuple(int(part) for part in text.split("."))


def key_works(app):
    """False while the store still has a version that cannot take a license key."""
    since = app.get("pro_from_version")
    return not (since and "live_version" in app and version_key(app["live_version"]) < version_key(since))


def sells_pro(app):
    return has_pro(app) and key_works(app)


def pro_adds(app):
    text = app["pro_unlocks"]
    if text.endswith(PRO_KIT_SUFFIX):
        return text.removesuffix(PRO_KIT_SUFFIX)
    if text.startswith(PRO_KIT_PREFIX):
        return capitalized(text.removeprefix(PRO_KIT_PREFIX))
    return text


def pro_button(campaign, product, solid=False):
    href = f'{PRO["checkout"]}?utm_source=site&utm_medium=apps&utm_campaign={campaign}'
    return (f'<a class="cta{" solid" if solid else ""}" href="{escape(href)}" data-track="checkout_click" '
            f'data-product="{escape(product)}">{PRO_LABEL}</a>')


def shot_alt(app, index):
    alts = SHOT_ALT.get(app["slug"])
    return alts[index] if alts else f'{app["name"]} screenshot {index + 1}'


def app_image(src, image, alt):
    return (f'<img src="{escape(src)}" width="{image["width"]}" height="{image["height"]}" '
            f'alt="{escape(alt)}" loading="lazy" decoding="async">')


def primary_action(app):
    slug = escape(app["slug"])
    if app["kind"] == "web-app":
        return f'<a class="cta solid" href="./app/" data-track="app_open" data-product="{slug}">Open the app</a>'
    if app["kind"] == "chrome-extension":
        return (f'<a class="cta solid" href="{escape(app["store_url"])}" data-track="store_click" '
                f'data-product="{slug}">Add to Chrome</a>')
    return (f'<a class="cta solid" href="./{escape(app["vsix"])}" download data-track="vsix_download" '
            f'data-product="{slug}">Download the .vsix ({round(app["vsix_size"] / 1024)} KB)</a>')


def app_plans(app):
    free = escape(app["free_tier"])
    if not has_pro(app):
        return f"<h2>Free</h2>\n<p>{free}</p>"
    if key_works(app):
        buy = f'<p class="page-actions">{pro_button(app["slug"], app["slug"], solid=True)}</p>'
    else:
        buy = f'<p class="note">{escape(app.get("note") or "Pro arrives with version " + app["pro_from_version"] + ".")}</p>'
    return f"""<h2>Free and Pro</h2>
<div class="app-plans">
<div class="card"><h3>Free</h3><p>{free}</p></div>
<div class="card"><h3>Pro</h3><p>{escape(pro_adds(app))}</p><p>{escape(PRO_SUMMARY)}</p>
{buy}</div>
</div>"""


def app_setup(app):
    name, slug = escape(app["name"]), escape(app["slug"])
    if app["kind"] == "web-app":
        return ("<h2>How to open it</h2>\n"
                f'<p><a href="./app/">Open {name}</a> in your browser. It runs from this site at '
                f"<code>rhemahq.com/apps/{slug}/app/</code>, so there is nothing to install.</p>")
    if app["kind"] == "chrome-extension":
        return ("<h2>How to install it</h2>\n"
                f'<p>Open its page in the <a href="{escape(app["store_url"])}">Chrome Web Store</a> '
                "and click <strong>Add to Chrome</strong>.</p>")
    vsix = escape(app["vsix"])
    steps = "\n".join(f"<li>{escape(step)}</li>" for step in app["install_steps"])
    marketplace = f"https://marketplace.visualstudio.com/items?itemName=syncsanctuary.{slug}"
    return f"""<h2>How to install it</h2>
<p>{name} is published on the <a href="{marketplace}">Visual Studio Marketplace</a> (extension ID <code>syncsanctuary.{slug}</code>); you can also install it from the .vsix file below.</p>
<div class="scroll app-file" tabindex="0" role="region" aria-label="Download details"><table>
<tr><th scope="row">File</th><td><a href="./{vsix}" download>{vsix}</a></td></tr>
<tr><th scope="row">Size</th><td class="num">{app["vsix_size"]:,} bytes ({round(app["vsix_size"] / 1024)} KB)</td></tr>
<tr><th scope="row">SHA-256</th><td><code>{escape(app["vsix_sha256"])}</code></td></tr>
<tr><th scope="row">Requires</th><td>{escape(app["requires"])}</td></tr>
</table></div>
<ol>
{steps}
</ol>"""


def app_version(app):
    if app["kind"] == "chrome-extension":
        return f'The Chrome Web Store has version {escape(app["live_version"])}.'
    return f'Version {escape(app["version"])}.'


# Guide pages linked from an app's product page: slug -> (guides/ file, title, blurb).
APP_GUIDES = {
    "chaosmonkey-csv": [
        ("zod-schema-from-csv.html", "Generate a Zod schema from a CSV file",
         "Infer each column's type from your CSV and copy a Zod object schema, with .nullable() where cells are missing."),
    ],
    "xlsx-inspector": [
        ("vscode-excel-viewer-xlsx.html", "Open .xlsx in VS Code with an Excel viewer extension",
         "Read-only .xlsx, .xlsm and .ods viewing in VS Code, with value, formula and number format per cell."),
    ],
    "contractredline": [
        ("contract-red-flag-trap-clauses.html", "Check a contract for red flags and trap clauses online",
         "Paste or upload a contract and get its red flags highlighted: 15 trap-clause rules, a fairness score, and a balanced clause for each flag."),
    ],
    "algorithmshield": [
        ("pure-white-background-photo-checker.html", "Pure white #FFFFFF background checker for product photos",
         "Count border pixels that are exactly RGB(255,255,255) against a 99% target, snap near-white pixels above 240 to pure white, then re-audit."),
    ],
    "promptvault-git": [
        ("ai-prompt-diff-compare-two-versions.html", "AI prompt diff: compare two prompt versions",
         "Commit two prompt versions, pick Before and After in History & Diff, and read the word-level diff inline with added, removed and unchanged counts."),
    ],
    "safe-format-nginx-conf": [
        ("nginx-conf-formatter-indent-braces.html", "nginx.conf formatter: indent by braces in VS Code",
         "Re-indent an nginx.conf by brace depth with Format Document: token text unchanged, line breaks kept, and a safety check that changes nothing on a mismatch."),
    ],
    "jenkinsfile-pipeline-syntax": [
        ("jenkinsfile-formatter-vs-code.html", "Jenkinsfile formatter for VS Code: Format Document",
         "Re-indent a Jenkinsfile by bracket depth and trim trailing whitespace, with no edits at all while the file has a bracket or string problem."),
    ],
    "paywallarchitect": [
        ("saas-pricing-page-audit-checklist.html", "SaaS pricing page audit: 20 conversion checks",
         "Run a 20-point pricing psychology audit on your SaaS tiers: decoy and anchor ratios, annual framing, feature load, CTA copy and charm pricing."),
    ],
}


def app_guides(app):
    entries = APP_GUIDES.get(app["slug"])
    if not entries:
        return ""
    items = "\n".join(
        f'<li><a href="../../guides/{rel}">{escape(title)}</a><p>{escape(blurb)}</p></li>'
        for rel, title, blurb in entries)
    return f"<h2>Guides</h2>\n<ul>\n{items}\n</ul>\n"


def app_page(app):
    actions = primary_action(app) + (pro_button(app["slug"], app["slug"]) if sells_pro(app) else "")
    note = f'\n<p class="note">{escape(app["note"])}</p>' if app.get("note") else ""
    bullets = "\n".join(f"<li>{escape(bullet)}</li>" for bullet in app["bullets"])
    figures = [f'<figure class="app-shot">{app_image("./" + shot["file"], shot, shot_alt(app, i))}</figure>'
               for i, shot in enumerate(app["shots"])]
    question = quote(f'{app["name"]} question')
    return f"""
<p class="kicker">{capitalized(KINDS[app["kind"]][0])}</p>
<h1 class="app-title">{escape(app["name"])}</h1>
<p class="lede">{escape(app["one_line"])}</p>
<p class="page-actions">{actions}</p>{note}
{figures[0]}
<h2>What it does</h2>
<ul>
{bullets}
</ul>
{figures[1]}
{app_plans(app)}
<h2>Privacy</h2>
<p>{escape(app["privacy"])}</p>
{app_setup(app)}
{app_guides(app)}<h2>Version</h2>
<p>{app_version(app)}</p>
<p class="page-actions"><a class="cta" href="../">All apps</a><a class="cta" href="mailto:{SUPPORT}?subject={question}">Ask a question</a></p>
"""


def app_jsonld(app, canonical):
    offers = [{"@type": "Offer", "name": "Free", "price": "0", "priceCurrency": PRO["currency"]}]
    if sells_pro(app):
        offers.append({"@type": "Offer", "name": PRO["name"], "price": PRO["price"],
                       "priceCurrency": PRO["currency"], "url": PRO["checkout"]})
    data = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "@id": canonical + "#software",
        "name": app["name"],
        "description": app["one_line"],
        "url": canonical,
        "image": canonical + app["shots"][0]["file"],
        "applicationCategory": APP_CATEGORIES[app["kind"]],
        "operatingSystem": APP_PLATFORMS[app["kind"]],
        "softwareVersion": app.get("live_version", app["version"]),
        "author": {"@id": f"{BASE}/#organization"},
        "publisher": {"@id": f"{BASE}/#organization"},
        "offers": offers,
    }
    if "requires" in app:
        data["softwareRequirements"] = app["requires"]
    return '<script type="application/ld+json">\n' + json.dumps(data, indent=2, ensure_ascii=False) + "\n</script>"


def apps_itemlist_jsonld():
    data = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "numberOfItems": len(APPS),
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": app["name"], "url": f'{BASE}/apps/{app["slug"]}/'}
            for i, app in enumerate(APPS)
        ],
    }
    return '<script type="application/ld+json">\n' + json.dumps(data, indent=2, ensure_ascii=False) + "\n</script>"


def app_card(app):
    tags = "<span>Free</span>" + ("<span>Pro</span>" if has_pro(app) else "")
    thumb = app_image("./" + app["slug"] + "/" + app["thumb"]["file"], app["thumb"], shot_alt(app, 0))
    return f"""<li>
{thumb}
<h3><a href="./{escape(app["slug"])}/">{escape(app["name"])}</a></h3>
<p>{escape(app["one_line"])}</p>
<p class="app-tags">{tags}</p>
</li>"""


def apps_index():
    groups = []
    for kind, (_, plural, blurb) in KINDS.items():
        members = [app for app in APPS if app["kind"] == kind]
        if not members:
            continue
        anchor = plural.lower().replace(" ", "-")
        cards = "\n".join(map(app_card, members))
        groups.append(f"""<section aria-labelledby="{anchor}">
<h2 id="{anchor}">{capitalized(plural)}</h2>
<p>{blurb}</p>
<ul class="app-list">
{cards}
</ul>
</section>""")
    sections = "\n".join(groups)
    counts = [counted(sum(app["kind"] == kind for app in APPS), kind) for kind in KINDS]
    summary = capitalized(", ".join(counts[:-1]) + " and " + counts[-1])
    pro_count = NUMBERS[sum(map(has_pro, APPS))]
    adds = "\n".join(f'<div><dt><a href="./{escape(app["slug"])}/">{escape(app["name"])}</a></dt>'
                     f"<dd>{escape(pro_adds(app))}</dd>"
                     + (f'<dd class="note">{escape(app["note"])}</dd>' if app.get("note") else "")
                     + "</div>" for app in APPS if has_pro(app))
    body = f"""
<p class="kicker">Apps</p>
<h1>Sync Sanctuary <em>apps</em>.</h1>
<p class="lede">{summary}. Every app has a free plan, and the {pro_count} that have Pro share one key.</p>
<div class="card">
<h2>{escape(PRO["name"])}</h2>
<p>{escape(PRO_SUMMARY)} Polar handles payments, tax and refunds as merchant of record. Your key is on your Polar receipt page and in the receipt email.</p>
<p class="page-actions">{pro_button("apps-index", "sync-sanctuary-pro", solid=True)}<a class="cta" href="#pro">What Pro adds in each app</a></p>
</div>
{sections}
<h2 id="pro">What Pro adds</h2>
<p>{escape(PRO_SUMMARY)}</p>
<dl class="app-pro">
{adds}
</dl>
<p class="page-actions">{pro_button("apps-index", "sync-sanctuary-pro", solid=True)}</p>
<p class="note">Before you buy, read the <a href="../refund.html">refund policy</a> and the <a href="../terms.html">terms</a>.</p>
"""
    return summary, body


APPS_STYLE = '<link rel="stylesheet" href="{root}assets/apps.css">'
apps_summary, apps_body = apps_index()
emit("apps/index.html", "Apps — Sync Sanctuary",
     f"{apps_summary} from Sync Sanctuary. {PRO_SUMMARY}", apps_body, track=True,
     extra_head=APPS_STYLE.format(root="../") + "\n" + apps_itemlist_jsonld() + "\n" + breadcrumb_jsonld(
         [("Home", f"{BASE}/"), ("Apps", f"{BASE}/apps/")]))
for app in APPS:
    canonical = f'{BASE}/apps/{app["slug"]}/'
    emit(f'apps/{app["slug"]}/index.html', f'{app["name"]} — Sync Sanctuary', app["one_line"], app_page(app),
         track=True, og_image=canonical + app["shots"][0]["file"],
         extra_head=APPS_STYLE.format(root="../../") + "\n" + app_jsonld(app, canonical) + "\n" + breadcrumb_jsonld(
             [("Home", f"{BASE}/"), ("Apps", f"{BASE}/apps/"), (app["name"], canonical)]))

# ---------------------------------------------------------------- sitemap / robots
# LASTMOD is defined above the guide-emission loop so guide article
# dateModified values share the sitemap source.
product_pages = [json.loads(offer.read_text(encoding="utf-8"))["slug"] + "/"
                 for offer in sorted((SITE / "src/domain").glob("*/offer.json"))]
pages = ["", *product_pages, *(canonical for _, canonical, indexable in EMITTED if indexable)]
assert set(LASTMOD) <= set(pages), f"LASTMOD keys not in sitemap paths: {set(LASTMOD) - set(pages)}"


def _sitemap_url(path: str) -> str:
    lastmod = LASTMOD.get(path)
    tag = f"<lastmod>{lastmod}</lastmod>" if lastmod else ""
    return f"  <url><loc>{BASE}/{path}</loc>{tag}</url>"


urls = "\n".join(_sitemap_url(path) for path in pages)
(SITE / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls + "\n</urlset>\n", encoding="utf-8", newline="\n")
ROBOTS = (
    "User-agent: Googlebot\nAllow: /\n\n"
    "User-agent: OAI-SearchBot\nAllow: /\n\n"
    "User-agent: PerplexityBot\nAllow: /\n\n"
    "User-agent: Claude-SearchBot\nAllow: /\n\n"
    "User-agent: Bingbot\nAllow: /\n\n"
    "# Training crawlers only (the search/answer bots above are separate tokens): opt out.\n"
    "User-agent: GPTBot\nDisallow: /\n\n"
    "User-agent: ClaudeBot\nDisallow: /\n\n"
    "User-agent: CCBot\nDisallow: /\n\n"
    "# Google-Extended omitted on purpose: it governs Gemini grounding/training access,\n"
    "# not Google Search / AI Mode inclusion, so it falls through to the default below.\n"
    "User-agent: *\nAllow: /\n\n"
    f"Sitemap: {BASE}/sitemap.xml\n"
)
(SITE / "robots.txt").write_text(ROBOTS, encoding="utf-8", newline="\n")

print(f"Emitted {len(EMITTED)} pages, sitemap.xml and robots.txt")
