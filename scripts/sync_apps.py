"""Copy the Sync Sanctuary app kits into the site so this repository stands alone.

Run:  python -X utf8 scripts/sync_apps.py [--apps-root PATH]
The apps root defaults to the sideproject folder two levels above the site. For
each app it reads <folder>/site-kit/ (site.json, shot-1.png, shot-2.png) and writes
src/domain/apps/apps.json, the screenshots and any .vsix under apps/<slug>/, and a
web app's dist-site build under apps/<slug>/app/ without its source maps. npm test
and npm run build never run it; run it when an app or its kit changes, then run
npm run build.
"""
import argparse
import hashlib
import json
import shutil
import sys
from io import BytesIO
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

SITE = Path(__file__).resolve().parents[1]
APPS_JSON = SITE / "src/domain/apps/apps.json"
FOLDERS = (
    "04-algorithmshield", "05-chaosmonkey-csv", "09-talktrack-hud", "12-paywallarchitect",
    "16-contractredline", "17-demopolish", "18-promptvault-git",
    "08-scopecreep-radar", "24-envshield",
    "26-jenkinsfile-support", "27-nginx-conf-tools", "28-xlsx-inspector",
    "29-crossword-maker", "30-pdf-split-namer",
    "23-formautopsy",
    "01-ghostdiff", "02-shadowledger", "03-proofofwork", "06-blastradius", "07-coldopen",
    "10-domtimemachine", "13-bugcapsule", "14-sponsoredradar", "15-typestack-xray",
    "20-copythief-guard", "22-decktodoc",
)
REQUIRED = ("name", "slug", "one_line", "bullets", "free_tier", "pro_unlocks", "privacy", "version")
REQUIRED_BY_KIND = {
    "web-app": (),
    "chrome-extension": ("store_url", "live_version"),
    "browser-extension": ("stores",),
    "vscode-extension": ("vsix", "requires", "install_steps"),
}
SHOT_WIDTH = 1280
THUMB_WIDTH = 640
SHOT_BUDGET = 300_000


def read_kit(root, folder):
    """Return (kit, errors) for one app folder without writing anything."""
    kit_dir = root / folder / "site-kit"
    if not kit_dir.is_dir():
        return None, [f"{folder}: kit folder missing: {kit_dir}"]
    files = [kit_dir / name for name in ("site.json", "shot-1.png", "shot-2.png")]
    missing = [str(path) for path in files if not path.is_file()]
    if missing:
        return None, [f"{folder}: kit file missing: {path}" for path in missing]
    kit = json.loads(files[0].read_text(encoding="utf-8"))
    kind = kit.setdefault("kind", "web-app")
    if kind not in REQUIRED_BY_KIND:
        return None, [f"{folder}: unknown kind {kind!r} in {files[0]}"]
    errors = [f"{folder}: site.json has no {key!r}" for key in (*REQUIRED, *REQUIRED_BY_KIND[kind]) if key not in kit]
    if kind == "web-app" and not (root / folder / "dist-site/index.html").is_file():
        errors.append(f"{folder}: hosted build missing: {root / folder / 'dist-site/index.html'} (run npm run build:site there)")
    if kind == "vscode-extension" and "vsix" in kit and not (root / folder / kit["vsix"]).is_file():
        errors.append(f"{folder}: .vsix missing: {root / folder / kit['vsix']}")
    return kit, errors


def png_size(path):
    header = path.read_bytes()[:24]
    return int.from_bytes(header[16:20], "big"), int.from_bytes(header[20:24], "big")


def write_image(source, target_dir, stem, width):
    """Write a WebP at the given width when Pillow is available, otherwise copy the PNG."""
    if Image is None:
        target = target_dir / f"{stem}.png"
        shutil.copyfile(source, target)
        image_width, image_height = png_size(target)
        return {"file": target.name, "width": image_width, "height": image_height}
    with Image.open(source) as opened:
        image = opened.convert("RGB")
    if image.width != width:
        image = image.resize((width, round(image.height * width / image.width)), Image.Resampling.LANCZOS)
    for quality in (85, 80, 75, 70, 65, 60):
        buffer = BytesIO()
        image.save(buffer, "WEBP", quality=quality, method=6)
        if buffer.tell() <= SHOT_BUDGET:
            break
    else:
        print(f"  note: {target_dir.name}/{stem}.webp is {buffer.tell() // 1024} KB at quality 60", file=sys.stderr)
    target = target_dir / f"{stem}.webp"
    target.write_bytes(buffer.getvalue())
    return {"file": target.name, "width": image.width, "height": image.height}


def sync_app(root, folder, kit):
    source = root / folder
    target = SITE / "apps" / kit["slug"]
    target.mkdir(parents=True, exist_ok=True)
    for old in [*target.glob("shot-*.*"), *target.glob("thumb.*"), *target.glob("*.vsix")]:
        old.unlink()
    entry = {"folder": folder, **kit}
    shots = [source / "site-kit" / f"shot-{n}.png" for n in (1, 2)]
    entry["shots"] = [write_image(shot, target, shot.stem, SHOT_WIDTH) for shot in shots]
    entry["thumb"] = write_image(shots[0], target, "thumb", THUMB_WIDTH) if Image else entry["shots"][0]
    sizes = ", ".join(f'{image["file"]} {(target / image["file"]).stat().st_size // 1024} KB'
                      for image in (*entry["shots"], entry["thumb"]))
    print(f"{kit['slug']}: {sizes}")
    if kit["kind"] == "web-app":
        app = target / "app"
        if app.exists():
            shutil.rmtree(app)
        shutil.copytree(source / "dist-site", app, ignore=shutil.ignore_patterns("*.map"))
        print(f"  app/: {sum(1 for path in app.rglob('*') if path.is_file())} files from {folder}/dist-site, source maps left out")
    if "vsix" in kit:
        data = (source / kit["vsix"]).read_bytes()
        (target / kit["vsix"]).write_bytes(data)
        entry["vsix_size"] = len(data)
        entry["vsix_sha256"] = hashlib.sha256(data).hexdigest()
        print(f"  {kit['vsix']}: {len(data)} bytes, sha256 {entry['vsix_sha256']}")
    return entry


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--apps-root", type=Path, default=SITE.parents[1],
                        help="folder that holds the app folders (default: %(default)s)")
    root = parser.parse_args().apps_root.resolve()
    kits, errors = [], []
    for folder in FOLDERS:
        kit, problems = read_kit(root, folder)
        errors += problems
        kits.append((folder, kit))
    slugs = [kit["slug"] for _, kit in kits if kit and "slug" in kit]
    errors += [f"slug {slug!r} is used by more than one app" for slug in sorted(set(slugs)) if slugs.count(slug) > 1]
    if errors:
        print(f"sync_apps: nothing was written. Fix these in {root}:", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1
    if Image is None:
        print("Pillow is not installed: keeping the screenshots as PNG.")
    entries = [sync_app(root, folder, kit) for folder, kit in kits]
    APPS_JSON.parent.mkdir(parents=True, exist_ok=True)
    APPS_JSON.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"Wrote {APPS_JSON.relative_to(SITE).as_posix()} with {len(entries)} apps from {root}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
