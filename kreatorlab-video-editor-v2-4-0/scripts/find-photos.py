#!/usr/bin/env python3
"""Find free-licence real photos for a podcast cutaway: the named people, places, buildings, events and things.

  python3 find-photos.py "sugarcane mill" "salt pan Madura" "Manila skyline" --out work/<id>/photos
  python3 find-photos.py --person "Soekarno" "B. J. Habibie" --out work/<id>/photos     # public figures by name
  python3 find-photos.py --own /path/IMG_0412.HEIC /path/foto2.jpg --out work/<id>/photos  # the user's own photos

Searches Wikimedia Commons, then Openverse (Flickr and other open collections). Only licences that allow
commercial use AND changes are kept: public domain, CC0, CC BY, CC BY-SA (never NC, ND, fair use or "all rights
reserved"). Kept in search order (most relevant first), the two sources interleaved; CC BY-SA a little later.
Writes, in --out:
  <slug>-<k>.jpg  each candidate (max 1920 px wide, re-encoded; Commons' standard thumbnail size)
  photos.json     [{query, file, title, author, license, license_url, page, source, width, height, credit, note}]
  sheet.jpg       numbered contact sheet: look at it, pick per shot, then set shots[].photo to the file
Credits: the planner puts each used photo's credit on the picture and writes work/<id>/credits.txt for the post.
No network or no hit: says so and exits 0 - draw the shot with a scene instead (references/podcast-kit.md).
Search in English for things and places ("rice field", "colonial building Jakarta"); proper names as they are.
--person: each query is a public figure's name. Wikidata finds the person (so "Soekarno" is the man, not the airport
named after him): their main portrait first, then photos from their Commons category, then a plain search. Only people
the script names; never a private person (a friend, a parent): those come from the user or are drawn.
--own: the user's own photos (any format a phone makes, HEIC included): turned upright, converted to JPEG, no credit.
Every saved photo gets its faces (OpenCV YuNet, when available): the planner keeps a face clear of the line.
"""
import argparse, html, json, os, re, shutil, ssl, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
try:
    import sandbox_ca  # certificate files this machine already has (checking is never switched off)
except Exception:  # noqa: BLE001
    sandbox_ca = None

UA = "KreatorlabVideoEditor/2.3 (offline video editing tool; python-urllib)"
COMMONS = "https://commons.wikimedia.org/w/api.php"
OPENVERSE = "https://api.openverse.org/v1/images/"
WIKIDATA = "https://www.wikidata.org/w/api.php"
PERSON_NOTE = "a real person: show them where the script names them, never as if they endorse anything"


_CTX = []  # the SSL context that worked last


def _contexts():
    yield from _CTX
    yield None
    for f in (sandbox_ca.ca_candidates() if sandbox_ca else []):
        yield ssl.create_default_context(cafile=f)


def _cert_error(e):
    return isinstance(e, ssl.SSLCertVerificationError) or isinstance(getattr(e, "reason", None), ssl.SSLCertVerificationError) \
        or "CERTIFICATE_VERIFY_FAILED" in str(e)


def get(url, timeout=25):
    """HTTPS GET. A Python without its own certificates (python.org builds on a Mac, some sandboxes) tries the
    machine's certificate files, then curl, which uses the system store."""
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for ctx in _contexts():
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
                    data = r.read()
                if ctx is not None and ctx not in _CTX:
                    _CTX.insert(0, ctx)
                return data
            except urllib.error.HTTPError as e:
                if e.code != 429 or attempt == 2:
                    raise
                time.sleep(min(20, float(e.headers.get("Retry-After") or 4 * (attempt + 1))))  # the server asks us to slow down
            except Exception as e:  # noqa: BLE001
                if not _cert_error(e):
                    raise
                break
    r = subprocess.run(["curl", "-sSL", "--fail", "-A", UA, "--max-time", str(timeout), url], capture_output=True)
    if r.returncode:
        raise RuntimeError(f"curl: {r.stderr.decode(errors='ignore').strip()[:160]}")
    return r.stdout


def text(s):
    s = re.sub(r"<span[^>]*display:\s*none[^>]*>.*?</span>", "", s or "", flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def licence_rank(name):
    """0 = public domain / CC0, 1 = CC BY, 2 = CC BY-SA, None = not allowed."""
    n = (name or "").strip().lower().replace("_", " ")
    if not n or any(k in n for k in ("nc", "nd", "fair use", "non-free", "all rights", "copyrighted")):
        return None
    if n.startswith(("public domain", "pd", "cc0", "cc-zero", "no restrictions")) or n in ("pdm",):
        return 0
    if re.match(r"^cc[ -]by[ -]sa\b", n) or n.startswith("by-sa"):
        return 2
    if re.match(r"^cc[ -]by\b", n) or n.startswith("by "):
        return 1
    return None


def thumb(ii):
    """Commons serves its standard thumbnail widths (960, 1280, 1920) from cache and throttles original files (HTTP 429):
    ask for the largest standard width the original has."""
    u, w = ii.get("thumburl") or ii.get("url") or "", ii.get("width") or 0
    m = re.match(r"(https://upload\.wikimedia\.org/wikipedia/commons/)([0-9a-f]/[0-9a-f]{2}/)([^?/]+\.(?:jpe?g|png|webp))", ii.get("url") or "", re.I)
    if "/thumb/" in u or not m or w <= 960:
        return u
    tw = 1920 if w > 1920 else 1280 if w > 1280 else 960
    return f"{m[1]}thumb/{m[2]}{m[3]}/{tw}px-{m[3]}"


def commons(q, want, search=None, titles=None):
    """Commons files: a full-text search (q), a raw search string (search, e.g. incategory:"Sukarno"), or exact titles."""
    p = {"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1920,
         "iiextmetadatafilter": "LicenseShortName|LicenseUrl|Artist|Credit|ObjectName|Restrictions"}
    if titles:
        p["titles"] = "|".join(titles)
    else:
        p.update({"generator": "search", "gsrsearch": search or f"{q} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": max(12, want * 4)})
    d = json.loads(get(COMMONS + "?" + urllib.parse.urlencode(p)))
    pages = list((d.get("query") or {}).get("pages", {}).values())
    order = {t: k for k, t in enumerate(titles or [])}
    out = []
    for pg in sorted(pages, key=lambda x: order.get(x.get("title"), x.get("index", 99))):
        ii = (pg.get("imageinfo") or [{}])[0]
        m = {k: (v or {}).get("value", "") for k, v in (ii.get("extmetadata") or {}).items()}
        lic = text(m.get("LicenseShortName", ""))
        rank = licence_rank(lic)
        if rank is None or ii.get("mime") not in ("image/jpeg", "image/png", "image/webp", "image/tiff"):
            continue
        author = text(m.get("Artist", "")) or "unknown author"
        out.append({"source": "Wikimedia Commons", "title": text(m.get("ObjectName", "")) or pg["title"].replace("File:", "").rsplit(".", 1)[0],
                    "author": author[:80], "license": lic, "license_url": m.get("LicenseUrl", ""), "page": ii.get("descriptionurl", ""),
                    "url": thumb(ii), "width": ii.get("width", 0), "height": ii.get("height", 0), "rank": rank,
                    "note": "personality rights: a real person - never imply they endorse anything" if "personality" in m.get("Restrictions", "") else ""})
    return out


def person(q, want):
    """A public figure by name: Wikidata finds the human (P31 = Q5) the name means, then their main image (P18) and the
    photos in their Commons category (P373) come first, then a plain Commons search for their name."""
    def wd(**p):
        return json.loads(get(WIKIDATA + "?" + urllib.parse.urlencode({**p, "format": "json"})))
    ids = []
    for lang in ("id", "en"):
        ids += [x["id"] for x in wd(action="wbsearchentities", search=q, language=lang, uselang="en", type="item", limit=6).get("search", [])
                if x["id"] not in ids]
    label, imgs, cats = q, [], []
    if ids:
        ents = wd(action="wbgetentities", ids="|".join(ids[:12]), props="claims|labels", languages="en|id").get("entities", {})
        val = lambda c, k: [v["mainsnak"]["datavalue"]["value"] for v in c.get(k, []) if v.get("mainsnak", {}).get("datavalue")]
        for i in ids[:12]:
            c = (ents.get(i) or {}).get("claims", {})
            if any(isinstance(v, dict) and v.get("id") == "Q5" for v in val(c, "P31")):
                L = ents[i].get("labels", {})
                label = (L.get("en") or L.get("id") or {}).get("value", q)
                imgs, cats = val(c, "P18"), val(c, "P373")
                break
    out = []
    if imgs:
        out += commons(q, want, titles=["File:" + x for x in imgs[:3]])
    for cat in cats[:1]:
        out += commons(q, want, search=f'incategory:"{cat}" filetype:bitmap')
    out += commons(label, want)
    for c in out:
        c["person"] = label
        c["note"] = PERSON_NOTE
    return out


def openverse(q, want):
    p = {"q": q, "license_type": "commercial,modification", "page_size": max(12, want * 4), "mature": "false"}
    d = json.loads(get(OPENVERSE + "?" + urllib.parse.urlencode(p)))
    out = []
    for r in d.get("results", []):
        if "wikimedia" in (r.get("provider") or r.get("source") or "").lower():
            continue  # Commons is searched directly
        code = (r.get("license") or "").lower()
        lic = "Public domain" if code in ("pdm", "cc0") else f"CC {code.upper()} {r.get('license_version') or ''}".strip()
        rank = licence_rank(lic)
        if rank is None:
            continue
        out.append({"source": f"Openverse/{r.get('provider') or r.get('source') or 'web'}", "title": (r.get("title") or q)[:120],
                    "author": (r.get("creator") or "unknown author")[:80], "license": lic, "license_url": r.get("license_url", ""),
                    "page": r.get("foreign_landing_url") or "", "url": r.get("url"), "width": r.get("width") or 0, "height": r.get("height") or 0,
                    "rank": rank, "note": ""})
    return out


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:40] or "photo"


def credit(c):
    src = "Wikimedia Commons" if c["source"].startswith("Wikimedia") else c["source"].split("/", 1)[-1].title()
    return f'Foto: {c["author"]} / {c["license"]} / {src}'


def open_image(src):
    """Any photo a phone or camera makes, as an upright RGB PIL image: Pillow first, then the system's converters for
    what Pillow cannot read (HEIC/HEIF: sips on a Mac, ffmpeg elsewhere)."""
    from PIL import Image, ImageOps
    src = Path(src)
    try:
        im = Image.open(src); im.load()
        return ImageOps.exif_transpose(im).convert("RGB")
    except Exception:  # noqa: BLE001
        pass
    tmp = Path(tempfile.mkdtemp()) / "photo.png"
    for cmd in (["sips", "-s", "format", "png", str(src), "--out", str(tmp)],
                ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-frames:v", "1", str(tmp)]):
        if shutil.which(cmd[0]) and subprocess.run(cmd, capture_output=True).returncode == 0 and tmp.exists():
            im = Image.open(tmp); im.load()
            return im.convert("RGB")
    raise RuntimeError(f"cannot read {src.name}: ask for it as JPG or PNG")


def faces_in(src):
    """Faces in a photo, largest first: [{cx, cy, w, h}] as fractions of the picture. None when no detector is available
    (OpenCV's YuNet model is fetched by inspect-media.py --faces into the shared model cache)."""
    try:
        import cv2, numpy as np
        model = Path(os.environ.get("VY_MODELS_DIR") or os.environ.get("VY_MODELS") or Path.home() / ".cache" / "kreatorlab-models") / "face_detection_yunet_2023mar.onnx"
        if not model.exists() or not hasattr(cv2, "FaceDetectorYN"):
            return None
        im = open_image(src)
        im.thumbnail((640, 640))
        a = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)
        h, w = a.shape[:2]
        det = cv2.FaceDetectorYN.create(str(model), "", (w, h), 0.7, 0.3, 5000)
        _, fs = det.detect(a)
        out = [{"cx": round(float(f[0] + f[2] / 2) / w, 4), "cy": round(float(f[1] + f[3] / 2) / h, 4), "w": round(float(f[2]) / w, 4),
                "h": round(float(f[3]) / h, 4)} for f in (fs if fs is not None else [])]
        return sorted(out, key=lambda f: -f["w"] * f["h"])
    except Exception:  # noqa: BLE001
        return None


def save_own(src, out):
    """The user's own photo: upright, sRGB-ish JPEG (max 2000 px), its faces; no credit needed."""
    src = Path(src)
    im = open_image(src)
    im.thumbnail((2000, 2000))
    dst = out / f"own-{slug(src.stem)}.jpg"
    im.save(dst, quality=92)
    return {"query": "own", "file": str(dst.resolve()), "title": src.name, "author": "", "license": "own photo", "license_url": "",
            "page": "", "source": "user", "width": im.width, "height": im.height, "credit": "", "note": "", "own": True, "faces": faces_in(dst)}


def save(c, dst):
    raw = get(c["url"], timeout=60)
    tmp = dst.with_suffix(".src")
    tmp.write_bytes(raw)
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-vf", "scale='min(1920,iw)':-2", "-q:v", "3", str(dst)],
                       capture_output=True, text=True)
    tmp.unlink(missing_ok=True)
    if r.returncode or not dst.exists():
        raise RuntimeError(r.stderr.strip()[:200] or "ffmpeg failed")
    pr = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(dst)],
                        capture_output=True, text=True).stdout.strip().split(",")
    return int(pr[0]), int(pr[1])


def sheet(items, out):
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return None
    tw, th, cols = 360, 270, 4
    rows = (len(items) + cols - 1) // cols
    S = Image.new("RGB", (cols * tw, rows * (th + 46)), (18, 20, 24))
    font = None
    try:
        from fontpack import fonts_dir  # the release zip packs the fonts into one file
        ttfs = sorted(fonts_dir().glob("*.ttf"))
    except Exception:  # noqa: BLE001  (a label font is optional)
        ttfs = []
    for f in ttfs:
        try:
            font = ImageFont.truetype(str(f), 18); break
        except OSError:
            pass
    font = font or ImageFont.load_default()
    D = ImageDraw.Draw(S)
    for k, it in enumerate(items):
        x, y = (k % cols) * tw, (k // cols) * (th + 46)
        im = Image.open(it["file"]).convert("RGB")
        im.thumbnail((tw - 8, th - 8))
        S.paste(im, (x + (tw - im.width) // 2, y + (th - im.height) // 2))
        D.text((x + 8, y + th + 2), f'{k + 1}. {Path(it["file"]).name}', fill=(235, 235, 235), font=font)
        D.text((x + 8, y + th + 22), f'{it["width"]}x{it["height"]}  {it["license"]}', fill=(150, 160, 170), font=font)
    S.save(out, quality=86)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("queries", nargs="+", help="what to look for, one search per argument")
    ap.add_argument("--out", required=True, help="folder for the photos (work/<id>/photos)")
    ap.add_argument("--n", type=int, default=4, help="candidates kept per query (default 4)")
    ap.add_argument("--min", type=int, default=None, help="smallest long side in px (default 1000; 560 with --person: old portraits are small)")
    ap.add_argument("--source", default="commons,openverse", help="commons, openverse or both (default)")
    ap.add_argument("--person", action="store_true", help="the queries are public figures' names (Wikidata portrait + Commons category first)")
    ap.add_argument("--own", action="store_true", help="the arguments are the user's own photo files: prepare them, no search")
    a = ap.parse_args()
    a.min = a.min or (560 if a.person else 1000)
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    index = out / "photos.json"
    have = json.loads(index.read_text()) if index.exists() else []
    found, offline = [], False
    if a.own:
        for f in a.queries:
            try:
                it = save_own(f, out); found.append(it)
                print(f"[photos] own {Path(f).name} -> {Path(it['file']).name} ({it['width']}x{it['height']}, "
                      f"{len(it['faces']) if it['faces'] is not None else '?'} face(s))")
            except Exception as e:  # noqa: BLE001
                print(f"[photos] own {f}: {e}")
        a.queries = []
    for q in a.queries:
        lists, errs = [], []
        for name, fn in ((("person", person),) if a.person else (("commons", commons), ("openverse", openverse))):
            if name not in a.source and name != "person":
                continue
            try:
                lists.append(fn(q, a.n))
            except Exception as e:  # noqa: BLE001 - network, API or JSON trouble: try the other source
                errs.append(f"{name}: {e}")
            time.sleep(0.4)
        ids = {m for c in (lists[0] if lists else []) for m in re.findall(r"\((\d{8,})\)", c["title"])}  # Flickr ids of Commons copies
        cands = []
        for k in range(max([len(L) for L in lists] or [0])):
            for L in lists:
                if k < len(L) and not any(i in (L[k]["url"] or "") + L[k]["page"] for i in ids):
                    cands.append({**L[k], "pos": len(cands) + (2 if L[k]["rank"] == 2 else 0)})
        if errs and not cands:
            offline = True
            print(f"[photos] {q!r}: no answer ({'; '.join(errs)[:160]})")
            continue
        cands = [c for c in cands if max(c["width"], c["height"]) >= a.min and c.get("url")]
        cands.sort(key=lambda c: c["pos"])
        seen, kept, spare, tries = set(), 0, [], 0
        for c in cands:
            if kept >= a.n or tries >= a.n + 4:
                break
            key = c["page"] or c["url"]
            if key in seen or any(h.get("page") == c["page"] and c["page"] for h in have):
                continue
            seen.add(key); tries += 1
            time.sleep(1.0)  # be gentle with the image servers (they answer 429 to bursts)
            dst = out / f"{slug(q)}-{kept + len(spare) + 1}.jpg"
            try:
                w, h = save(c, dst)
            except Exception as e:  # noqa: BLE001
                print(f"[photos] skip {c['url'][:80]}: {str(e)[:90]}")
                continue
            it = {"query": q, "file": str(dst.resolve()), "title": c["title"], "author": c["author"], "license": c["license"],
                  "license_url": c["license_url"], "page": c["page"], "source": c["source"], "width": w, "height": h, "credit": credit(c), "note": c["note"],
                  "faces": faces_in(dst), **({"person": c["person"]} if c.get("person") else {})}
            if a.person and it["faces"] is not None and not any(f["w"] >= 0.05 for f in it["faces"]):
                spare.append(it); continue  # a person search: photos where a face shows come first (not a grave, a street)
            found.append(it); kept += 1
        need = max(0, a.n - kept)
        for it in spare[:need]:
            found.append(it); kept += 1
        for it in spare[need:]:
            Path(it["file"]).unlink(missing_ok=True)
        print(f"[photos] {q!r}: {kept} kept of {len(cands)} free-licence hits" + (f" (person: {cands[0].get('person')})" if a.person and cands else ""))
    allp = [h for h in have if h["file"] not in {f["file"] for f in found}] + found
    index.write_text(json.dumps(allp, ensure_ascii=False, indent=1))
    if not allp:
        print("[photos] nothing found" + (" (offline?)" if offline else "") + " - draw these shots with scenes instead (podcast-kit.md)")
        return 0
    sh = sheet(allp, out / "sheet.jpg")
    print(f"[photos] {len(allp)} photos -> {index}" + (f"; look at {sh} and pick" if sh else ""))
    for it in found:
        print(f"  {Path(it['file']).name}: {it['title'][:60]} | {it['credit']}" + (f" | {it['note']}" if it["note"] else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
