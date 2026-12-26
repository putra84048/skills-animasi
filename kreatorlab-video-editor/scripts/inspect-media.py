#!/usr/bin/env python3
"""kreatorlab-video-editor · inspect-media.py

Read the real metadata of the user's footage, normalise it into a safe working copy, and (optionally)
track the speaker's face so zooms stay centred on it. The original file is opened read-only and never modified.

  python3 inspect-media.py INPUT --work work/                      # metadata only -> work/media.json
  python3 inspect-media.py INPUT --work work/ --normalize --faces  # + work/source.mp4, audio WAVs, work/faces.json
  python3 inspect-media.py --check                                 # environment check (ffmpeg, node, chromium, python libs)

What --normalize produces (all in --work):
  source.mp4    rotation applied (display orientation), constant 60 fps (this product always outputs 60 fps), H.264 CRF 16, BT.709, no audio
  voice48k.wav  original audio, mono 48 kHz PCM (used for the final mix)
  audio16k.wav  mono 16 kHz PCM (used for transcription)
HDR (HLG/PQ) sources are tone-mapped to SDR BT.709 with zscale when available.
"""
import argparse, json, os, shutil, subprocess, sys
from fractions import Fraction
from pathlib import Path


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def ffprobe(path):
    r = run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)])
    if r.returncode != 0:
        sys.exit(f"ffprobe could not read {path}: {r.stderr.strip()}")
    return json.loads(r.stdout)


def recorded_date(path, tags):
    """The day the clip was RECORDED, only from sources that keep it: a date in the camera/app file name
    (Teleprompter-2026-09-11_..., VID_20260911_..., PXL_20260911...) or the iPhone's own creation-date tag. The generic
    creation_time is rewritten on every copy/export/AirDrop, so it is never used. None when unknown."""
    import re as _re, datetime as _dt
    m = _re.search(r"(?<!\d)(20\d\d)[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])(?!\d)", Path(path).name)
    if m:
        try: return {"date": _dt.date(int(m[1]), int(m[2]), int(m[3])).isoformat(), "from": "file name"}
        except ValueError: pass
    cd = (tags or {}).get("com.apple.quicktime.creationdate")
    if cd and _re.match(r"\d{4}-\d\d-\d\d", cd): return {"date": cd[:10], "from": "camera metadata"}
    return None


def rotation_of(vs):
    for sd in vs.get("side_data_list", []) or []:
        if "rotation" in sd:
            return int(round(float(sd["rotation"])))
    tag = (vs.get("tags") or {}).get("rotate")
    return int(tag) if tag else 0


def fr(s):
    try:
        f = Fraction(s)
        return float(f) if f.denominator else 0.0
    except Exception:  # noqa: BLE001
        return 0.0


def loudness(path):
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    out = {}
    for line in r.stderr.splitlines()[-20:]:
        line = line.strip()
        if line.startswith("I:"): out["integrated_lufs"] = float(line.split()[1])
        if line.startswith("LRA:"): out["lra"] = float(line.split()[1])
        if line.startswith("Peak:"): out["true_peak_dbfs"] = float(line.split()[1])
    return out


def silences(path, noise=-35, d=0.25):
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af",
             f"silencedetect=noise={noise}dB:d={d}", "-f", "null", "-"])
    out, s = [], None
    for line in r.stderr.splitlines():
        if "silence_start" in line: s = float(line.split("silence_start:")[1])
        if "silence_end" in line and s is not None:
            e = float(line.split("silence_end:")[1].split("|")[0]); out.append([round(s, 3), round(e, 3)]); s = None
    return out


def inspect(path):
    info = ffprobe(path)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    if v is None:
        sys.exit("no video stream found")
    rot = rotation_of(v)
    w, h = int(v["width"]), int(v["height"])
    dw, dh = (h, w) if abs(rot) % 180 == 90 else (w, h)
    dur = float(info["format"].get("duration") or v.get("duration") or 0)
    nb = int(v.get("nb_frames") or 0)
    r_fps, avg_fps = fr(v.get("r_frame_rate", "0/1")), fr(v.get("avg_frame_rate", "0/1"))
    # Container duration may be audio-limited and differ by a video frame; prefer the video stream clock.
    video_dur = float(v.get("duration") or 0) or dur
    counted = nb / video_dur if nb and video_dur else avg_fps
    transfer = v.get("color_transfer", "")
    m = {
        "file": str(Path(path).resolve()),
        "recorded": recorded_date(path, info["format"].get("tags")),
        "size_bytes": int(info["format"].get("size", 0)),
        "container": info["format"].get("format_name"),
        "duration": round(dur, 3),
        "video": {
            "codec": v.get("codec_name"), "profile": v.get("profile"),
            "coded_width": w, "coded_height": h, "rotation": rot,
            "display_width": dw, "display_height": dh,
            "orientation": "portrait" if dh > dw else "landscape" if dw > dh else "square",
            "aspect": f"{dw}:{dh}",
            "r_frame_rate": round(r_fps, 3), "avg_frame_rate": round(avg_fps, 3),
            "frames": nb, "fps_from_count": round(counted, 3),
            "variable_frame_rate": abs(r_fps - avg_fps) > 0.05 or abs(counted - r_fps) > 0.2,
            "pix_fmt": v.get("pix_fmt"), "color_transfer": transfer, "color_primaries": v.get("color_primaries"),
            "hdr": transfer in ("arib-std-b67", "smpte2084"), "bit_rate": int(v.get("bit_rate", 0) or 0),
        },
        "audio": None,
    }
    if a:
        m["audio"] = {"codec": a.get("codec_name"), "sample_rate": int(a.get("sample_rate", 0)),
                      "channels": a.get("channels"), "layout": a.get("channel_layout"),
                      "duration": round(float(a.get("duration") or dur), 3)}
        m["audio"].update(loudness(path))
        m["audio"]["silences_-35dB_0.25s"] = silences(path)
    notes = []
    if rot: notes.append(f"display matrix rotation {rot} deg: coded {w}x{h} is shown as {dw}x{dh}; normalisation applies it")
    if m["video"]["variable_frame_rate"]: notes.append("variable frame rate: normalised to the selected constant output fps")
    if m["video"]["hdr"]: notes.append("HDR transfer detected: tone-mapped to SDR BT.709")
    if not a: notes.append("NO AUDIO STREAM: captions/transcription impossible; ask the user")
    m["notes"] = notes
    return m


def has_filter(name):
    r = run(["ffmpeg", "-hide_banner", "-filters"])
    return any(len(ln.split()) > 1 and ln.split()[1] == name for ln in (r.stdout or "").splitlines())


# Apple's HLG -> SDR tone curve (AVFoundation / avconvert / Photos export), measured 2026-11-10 on an iPhone HLG clip:
# display luminance of the BT.2100 OOTF picture (log10, 1.0 = 1000 nit) -> SDR linear luminance (log10). 41 frame pairs,
# mean error 0.0037 (display 0..1). Shadows lifted ~2.5x, diffuse white lands near 60 % SDR, highlights compressed.
HLG_APPLE_X = [-6.106, -5.837, -5.569, -5.301, -5.032, -4.764, -4.496, -4.227, -3.959, -3.69, -3.422, -3.154, -2.885,
               -2.617, -2.349, -2.08, -1.812, -1.543, -1.275, -1.007, -0.738, -0.47]
HLG_APPLE_Y = [-7.0, -7.0, -6.9821, -6.2817, -5.5424, -5.1903, -4.7673, -4.3553, -3.9389, -3.5259, -3.1308, -2.7747,
               -2.4588, -2.1693, -1.9111, -1.6693, -1.4327, -1.2096, -0.9918, -0.7796, -0.5716, -0.4044]


def hdr_lut(work, transfer):
    """33^3 .cube LUT: HLG (or PQ) BT.2020 RGB -> SDR BT.709 RGB.
    HLG (iPhone): Apple's own SDR rendition, so the picture looks like the user's Photos / AirDrop / export copy. The
    curve (HLG_APPLE_*) and the x1.112 chroma were fitted on frame pairs (source vs avconvert); the user compared four
    conversions and picked Apple's. (v4 betas used the OOTF curve - pale skin - and a gamma-2.6 reading - too bright/warm.)
    PQ: scene light through a luminance tone curve that keeps reference white (203 nit) at ~SDR 74 % and rolls highlights
    off smoothly, BT.2020 -> BT.709 primaries, soft gamut clip, BT.709 display encoding (gamma 2.4)."""
    import numpy as np
    n = 33; g = np.linspace(0, 1, n)
    b_, g_, r_ = np.meshgrid(g, g, g, indexing="ij")  # .cube order: red fastest
    rgb = np.stack([r_, g_, b_], -1).reshape(-1, 3)
    if transfer == "smpte2084":  # PQ -> absolute nits / 1000
        m1, m2, c1, c2, c3 = 0.1593017578125, 78.84375, 0.8359375, 18.8515625, 18.6875
        e = np.power(np.clip(rgb, 0, 1), 1 / m2)
        lin = np.power(np.maximum(e - c1, 0) / (c2 - c3 * e), 1 / m1) * 10.0  # 10000 nit -> units of 1000 nit
    else:  # HLG: Apple's own HDR -> SDR rendition, learned from paired frames (see docstring)
        a, b, c = 0.17883277, 0.28466892, 0.55991073
        x = np.clip(rgb, 0, 1)
        sc = np.where(x <= 0.5, x * x / 3.0, (np.exp((x - c) / a) + b) / 12.0)          # inverse OETF -> scene light
        lin = sc * np.power(np.maximum(sc @ np.array([0.2627, 0.6780, 0.0593]), 1e-6), 0.2)[:, None]  # OOTF, 1.0 = 1000 nit
        M = np.array([[1.6605, -0.5876, -0.0728], [-0.1246, 1.1329, -0.0083], [-0.0182, -0.1006, 1.1187]])
        l709 = lin @ M.T
        y = np.maximum(l709 @ np.array([0.2126, 0.7152, 0.0722]), 1e-7)
        lx = np.log10(y)
        ly = np.interp(lx, HLG_APPLE_X, HLG_APPLE_Y)
        x1, y1, s1 = HLG_APPLE_X[-1], HLG_APPLE_Y[-1], 0.624            # above the fitted range (~340 nit): log-log
        cq = (-y1 - s1 * (-x1) + np.log10(0.9)) / (x1 * x1)             # quadratic shoulder to 90 % at 1000 nit
        ly = np.where(lx > x1, y1 + s1 * (lx - x1) + cq * (lx - x1) ** 2, ly)
        ly = np.where(lx < HLG_APPLE_X[0], HLG_APPLE_Y[0] + (lx - HLG_APPLE_X[0]), ly)
        out = l709 * (10 ** ly / y)[:, None]
        yo = (out @ np.array([0.2126, 0.7152, 0.0722]))[:, None]; out = yo + (out - yo) * 1.112
        mx = out.max(1, keepdims=True)
        out = np.where(mx > 1, out / np.maximum(mx, 1e-6), out)
        out = np.clip(out, 0, 1) ** (1 / 2.4)
        work = Path(work); work.mkdir(parents=True, exist_ok=True)
        f = work / "hdr2sdr_hlg_apple.cube"
        with open(f, "w") as fh:
            fh.write(f"LUT_3D_SIZE {n}\n")
            for v in out: fh.write(f"{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n")
        return str(f)
    if False:  # (kept for reference: the v3.10 OOTF path for HLG)
        a, b, c = 0.17883277, 0.28466892, 0.55991073
        x = np.clip(rgb, 0, 1)
        sc = np.where(x <= 0.5, x * x / 3.0, (np.exp((x - c) / a) + b) / 12.0)
        ys = sc @ np.array([0.2627, 0.6780, 0.0593])
        lin = sc * np.power(np.maximum(ys, 1e-6), 0.2)[:, None]
    M = np.array([[1.6605, -0.5876, -0.0728], [-0.1246, 1.1329, -0.0083], [-0.0182, -0.1006, 1.1187]])
    lin709 = lin @ M.T
    y = np.maximum(lin @ np.array([0.2627, 0.6780, 0.0593]), 1e-7)
    ref = 0.203; yn = y / ref * 0.74  # reference white -> 74 % SDR linear (phone-SDR brightness, skin not blown)
    k = 0.66  # knee: linear below, smooth shoulder above (never clips to flat white)
    yt = np.where(yn <= k, yn, k + (1 - k) * np.tanh((yn - k) / (1 - k)))
    out = lin709 / ref * 0.74 * (yt / yn)[:, None]
    yo = (out @ np.array([0.2126, 0.7152, 0.0722]))[:, None]; out = yo + (out - yo) * 0.9  # BT.2020 colour reads hot in 709
    mx = out.max(1, keepdims=True)
    out = np.where(mx > 1, out / np.maximum(mx, 1e-6), out)  # hue-preserving clip of the few out-of-range colours
    out = np.clip(out, 0, 1) ** (1 / 2.4)
    work = Path(work); work.mkdir(parents=True, exist_ok=True)
    f = work / f"hdr2sdr_{transfer or 'hlg'}.cube"
    with open(f, "w") as fh:
        fh.write(f"LUT_3D_SIZE {n}\n")
        for v in out: fh.write(f"{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n")
    return str(f)


# frames leave the chain tagged SDR BT.709: FFmpeg >= 7 writes the frame tags, not -color_trc, so without this an
# SDR file stays labelled HLG/BT.2020 and the browser tone-maps it a second time
TAG709 = "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709"


def hdr_to_sdr(work, transfer):
    """FFmpeg filter chain HDR (HLG/PQ, BT.2020) -> SDR BT.709 yuv420p, plus a note when the fallback is used.
    Used for the main footage and for the user's b-roll clips, so both get the same conversion."""
    if has_filter("zscale") and transfer == "smpte2084":
        return ("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,"
                "zscale=t=bt709:m=bt709:r=tv,format=yuv420p," + TAG709), None
    lut = hdr_lut(work, transfer)  # HLG always (same look everywhere); PQ when ffmpeg has no zimg (macOS/Homebrew)
    return ("scale=in_color_matrix=bt2020:in_range=tv:out_range=pc,format=gbrp16le,"
            f"lut3d=file='{lut}':interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p," + TAG709), \
        "HDR converted with a generated LUT (HLG: Apple's SDR rendition, as Photos exports it)"


def normalize(path, m, work, fps=60):
    work.mkdir(parents=True, exist_ok=True)
    dw, dh = m["video"]["display_width"], m["video"]["display_height"]
    short = min(dw, dh)
    scale = 1080 / short if short < 1080 else 1.0  # upscale small sources so the 1080 canvas is never soft-scaled twice
    tw, th = int(round(dw * scale / 2) * 2), int(round(dh * scale / 2) * 2)
    vf = []
    if m["video"]["hdr"]:
        chain, note = hdr_to_sdr(work, m["video"].get("color_transfer"))
        vf.append(chain)
        if note: m.setdefault("notes", []).append(note)
    vf += [f"fps={fps}", f"scale={tw}:{th}:flags=lanczos", "setsar=1", "format=yuv420p"]
    out = work / "source.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-map", "0:v:0", "-vf", ",".join(vf),
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", str(fps // 2), "-bf", "0",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
           "-movflags", "+faststart", "-an", str(out)]
    r = run(cmd)
    if r.returncode != 0:
        sys.exit("normalisation failed: " + r.stderr[-800:])
    if m["audio"]:
        run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", "48000",
             "-c:a", "pcm_s16le", str(work / "voice48k.wav")], check=True)
        run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", "16000",
             "-c:a", "pcm_s16le", str(work / "audio16k.wav")], check=True)
    p = ffprobe(out)["streams"][0]
    m["normalized"] = {"file": str(out.resolve()), "width": int(p["width"]), "height": int(p["height"]), "fps": fps,
                       "frames": int(p.get("nb_frames", 0)), "duration": round(float(p.get("duration", 0)), 3),
                       "voice48k": str((work / "voice48k.wav").resolve()) if m["audio"] else None,
                       "audio16k": str((work / "audio16k.wav").resolve()) if m["audio"] else None}
    return m


YUNET_URL = "https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx"
YUNET_SHA256 = "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4"  # OpenCV Zoo YuNet 2023mar, MIT licence


def fetch(url, dst, sha256=None, min_size=0):
    """Download to the model cache: urllib first, curl as a fallback (some Python builds have no CA bundle). Returns the
    path, or None when the network refuses it. A wrong checksum is treated as a failed download."""
    import hashlib
    dst = Path(dst); dst.parent.mkdir(parents=True, exist_ok=True)
    def good(f):
        if not f.exists() or f.stat().st_size < min_size: return False
        return not sha256 or hashlib.sha256(f.read_bytes()).hexdigest() == sha256
    if good(dst): return dst
    tmp = dst.with_suffix(dst.suffix + ".part")
    try:
        import urllib.request
        with urllib.request.urlopen(url, timeout=120) as r, open(tmp, "wb") as out: shutil.copyfileobj(r, out)
    except Exception:  # noqa: BLE001
        if shutil.which("curl"): run(["curl", "-sfL", "--max-time", "300", "-o", str(tmp), url])
    if good(tmp):
        tmp.rename(dst); return dst
    if tmp.exists(): tmp.unlink()
    return None


def models_dir():
    return Path(os.environ.get("VY_MODELS_DIR") or os.environ.get("VY_MODELS") or Path.home() / ".cache" / "kreatorlab-models")


def track_faces(video, work, step=0.25):
    """Haar-cascade face track (OpenCV, offline). Output centre/size normalised to the frame, median-smoothed.
    Frontal faces first; a profile pass (the profile cascade and its mirror) runs too, and wins when the speaker is
    turned 3/4 away (podcast / interview framing), where the frontal detector finds little or locks on a chin or hand."""
    try:
        import cv2
        casc = Path(cv2.data.haarcascades) / "haarcascade_frontalface_default.xml"
        if not casc.exists(): raise ImportError("cascade missing")
    except (ImportError, AttributeError):
        print("[inspect] opencv-python-headless<5 not available -> pip install 'opencv-python-headless<5'", file=sys.stderr)
        return None
    import numpy as np
    # YuNet (OpenCV's small DNN face detector, 230 KB, MIT) finds faces behind a mic, in a 3/4 view and in low light where
    # the Haar cascades lose them; its box is mapped to the Haar box geometry the rest of the engine was tuned on.
    if hasattr(cv2, "FaceDetectorYN"):
        ym = fetch(YUNET_URL, models_dir() / "face_detection_yunet_2023mar.onnx", YUNET_SHA256, 100000)
        if ym:
            out = track_faces_yunet(cv2, np, str(ym), video, work, step)
            if out and out.get("coverage", 0) >= 0.3: return out
    det = cv2.CascadeClassifier(str(casc))
    pcasc = Path(cv2.data.haarcascades) / "haarcascade_profileface.xml"
    pdet = cv2.CascadeClassifier(str(pcasc)) if pcasc.exists() else None
    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    W, H = cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(cv2.CAP_PROP_FRAME_HEIGHT)
    every = max(1, int(round(step * fps)))
    raw, i = [], 0
    while True:
        ok = cap.grab()
        if not ok: break
        if i % every == 0:
            ok, fr_ = cap.retrieve()
            if ok:
                small = cv2.resize(fr_, (int(W / 3), int(H / 3)))
                g = cv2.equalizeHist(cv2.cvtColor(small, cv2.COLOR_BGR2GRAY))
                ms = (int(W / 3 * 0.12),) * 2
                fs = det.detectMultiScale(g, scaleFactor=1.1, minNeighbors=6, minSize=ms)
                fr = max(fs, key=lambda f: f[2] * f[3]) if len(fs) else None
                pr = None
                if pdet is not None:
                    gw = g.shape[1]
                    ps = [tuple(b) for b in pdet.detectMultiScale(g, scaleFactor=1.1, minNeighbors=5, minSize=ms)]
                    ps += [(gw - b[0] - b[2], b[1], b[2], b[3]) for b in pdet.detectMultiScale(cv2.flip(g, 1), scaleFactor=1.1, minNeighbors=5, minSize=ms)]
                    pr = max(ps, key=lambda f: f[2] * f[3]) if ps else None
                norm_ = lambda b: [(b[0] + b[2] / 2) * 3 / W, (b[1] + b[3] / 2) * 3 / H, b[2] * 3 / W, b[3] * 3 / H] if b is not None else [None] * 4
                raw.append([i / fps] + norm_(fr) + norm_(pr))
        i += 1
    cap.release()
    cov_f = sum(1 for r in raw if r[1] is not None) / max(1, len(raw))
    cov_p = sum(1 for r in raw if r[5] is not None) / max(1, len(raw))
    # a 3/4 view: the frontal cascade finds the face in under a third of the samples while the profile pass keeps it
    use_profile = cov_f < 0.34 and cov_p > max(0.6, 2 * cov_f)
    if use_profile:
        print(f"[inspect] face: frontal found in {cov_f:.0%} of samples, profile in {cov_p:.0%} -> using the profile track (3/4 view)", file=sys.stderr)
    def near(a, b):  # a profile box fills a frontal gap only when it is where the frontal face was
        return a[0] is not None and b[0] is not None and abs(a[0] - b[0]) < 0.6 * max(b[2], 0.05) and abs(a[1] - b[1]) < 0.6 * max(b[3], 0.05)
    if use_profile:
        pick = lambda r: r[5:9] if r[5] is not None else r[1:5]
    else:
        last = [None] * 4
        def pick(r):
            nonlocal last
            if r[1] is not None: last = r[1:5]; return r[1:5]
            return r[5:9] if near(r[5:9], last) else [None] * 4
    raw = [[r[0]] + list(pick(r)) for r in raw]
    found = [r for r in raw if r[1] is not None]
    if not found:
        return {"found": False, "samples": [], "median": {"cx": 0.5, "cy": 0.33, "w": 0.3, "h": 0.17}}
    arr = np.array([r[1:] for r in found])
    med = np.median(arr, 0)
    # fill gaps with nearest detection, then a 5-tap median filter + light EMA to remove jitter
    filled, last = [], found[0][1:]
    for r in raw:
        last = r[1:] if r[1] is not None else last
        filled.append([r[0]] + list(last))
    f = np.array(filled)
    sm = f.copy()
    for k in range(len(f)):
        lo, hi = max(0, k - 2), min(len(f), k + 3)
        sm[k, 1:] = np.median(f[lo:hi, 1:], 0)
    for k in range(1, len(sm)):
        sm[k, 1:] = 0.6 * sm[k - 1, 1:] + 0.4 * sm[k, 1:]
    out = {"found": True, "coverage": round(len(found) / len(raw), 3), "step": step, "detector": "profile" if use_profile else "frontal",
           "median": {"cx": round(float(med[0]), 4), "cy": round(float(med[1]), 4), "w": round(float(med[2]), 4), "h": round(float(med[3]), 4)},
           "samples": [{"t": round(r[0], 3), "cx": round(r[1], 4), "cy": round(r[2], 4), "w": round(r[3], 4), "h": round(r[4], 4)}
                       for r in sm]}
    (work / "faces.json").write_text(json.dumps(out, indent=1))
    return out


def track_faces_yunet(cv2, np, model, video, work, step):
    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    W, H = cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(cv2.CAP_PROP_FRAME_HEIGHT)
    sw = 360; sh = int(round(sw * H / W))
    det = cv2.FaceDetectorYN.create(model, "", (sw, sh), 0.6, 0.3, 5000)
    every = max(1, int(round(step * fps)))
    raw, i, prev = [], 0, None
    while True:
        ok = cap.grab()
        if not ok: break
        if i % every == 0:
            ok, fr_ = cap.retrieve()
            if ok:
                _, fs = det.detect(cv2.resize(fr_, (sw, sh)))
                box = None
                if fs is not None and len(fs):
                    cands = [(f[0] / sw, f[1] / sh, f[2] / sw, f[3] / sh, f[14]) for f in fs]
                    if prev is not None:  # stay on the same person: nearest strong face to the last one
                        strong = [c for c in cands if c[4] >= 0.75] or cands
                        box = min(strong, key=lambda c: (c[0] + c[2] / 2 - prev[0]) ** 2 + (c[1] + c[3] / 2 - prev[1]) ** 2)
                    else:
                        box = max(cands, key=lambda c: c[4] * c[2] * c[3])
                if box is not None:
                    x, y, w, h = box[:4]
                    cx, cy = x + w / 2, y + h / 2; prev = (cx, cy)
                    # Haar-equivalent geometry (calibrated on 208 paired detections): centre 5 % of h higher,
                    # width x1.10, height x0.85
                    raw.append([i / fps, cx - 0.03 * w, cy - 0.05 * h, 1.096 * w, 0.854 * h])
                else:
                    raw.append([i / fps, None, None, None, None])
        i += 1
    cap.release()
    found = [r for r in raw if r[1] is not None]
    if not found: return None
    arr = np.array([r[1:] for r in found]); med = np.median(arr, 0)
    filled, last = [], found[0][1:]
    for r in raw:
        last = r[1:] if r[1] is not None else last
        filled.append([r[0]] + list(last))
    f = np.array(filled); sm = f.copy()
    for k in range(len(f)):
        lo, hi = max(0, k - 2), min(len(f), k + 3)
        sm[k, 1:] = np.median(f[lo:hi, 1:], 0)
    for k in range(1, len(sm)):
        sm[k, 1:] = 0.6 * sm[k - 1, 1:] + 0.4 * sm[k, 1:]
    out = {"found": True, "coverage": round(len(found) / len(raw), 3), "step": step, "detector": "yunet",
           "median": {"cx": round(float(med[0]), 4), "cy": round(float(med[1]), 4), "w": round(float(med[2]), 4), "h": round(float(med[3]), 4)},
           "samples": [{"t": round(r[0], 3), "cx": round(r[1], 4), "cy": round(r[2], 4), "w": round(r[3], 4), "h": round(r[4], 4)} for r in sm]}
    (work / "faces.json").write_text(json.dumps(out, indent=1))
    return out


def local_computer():
    """True on the buyer's own computer (Claude Code, Codex, Antigravity...), False in a claude.ai chat sandbox."""
    return not Path("/mnt/user-data").exists()


def pip_install(pkgs):
    """Install Python packages into the running interpreter, whatever kind it is (venv, conda, Homebrew, system)."""
    base = [sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--no-input"]
    for extra in (["--break-system-packages"], ["--user", "--break-system-packages"], [], ["--user"]):
        if subprocess.run(base + extra + pkgs, capture_output=True, text=True).returncode == 0:
            return True
    return False


def check_env(fix=False):
    ok = True
    def line(name, good, extra=""):
        nonlocal ok
        ok &= bool(good)
        print(f"{name:<22}{'OK' if good else 'MISSING'} {extra}")
    hint = "AGENT: run SKILL_DIR/scripts/setup-tools.sh node=20 ffmpeg (Windows: setup-tools.ps1); no admin needed"
    line("ffmpeg", shutil.which("ffmpeg"), shutil.which("ffmpeg") or hint)
    line("ffprobe", shutil.which("ffprobe"))
    node = shutil.which("node")
    ver = run(["node", "--version"]).stdout.strip() if node else ""
    line("node>=18", node and int(ver.lstrip("v").split(".")[0]) >= 18, ver or hint)
    line("npm", shutil.which("npm"))
    chrome = find_chrome()
    if not chrome and local_computer():
        # on a computer Remotion downloads its own Chrome Headless Shell (~90 MB) on the first render
        line("chromium (headless)", True, "Remotion downloads its own headless browser on the first render")
    else:
        line("chromium (headless)", chrome, chrome or "pip install playwright && playwright install chromium-headless-shell")
    # every third-party module the scripts import (sound.py needs scipy for its filters: without it the first full
    # render stops with "No module named 'scipy'")
    for mod, pipname in [("numpy", "numpy"), ("scipy", "scipy"), ("cv2", "'opencv-python-headless<5'"),
                         ("sherpa_onnx", "sherpa-onnx"), ("onnxruntime", "onnxruntime"), ("PIL", "pillow")]:
        try:
            m = __import__(mod)
            if mod == "cv2":  # face tracking needs the bundled Haar cascades (missing in OpenCV 5 wheels)
                casc = Path(m.data.haarcascades) / "haarcascade_frontalface_default.xml"
                if not casc.exists(): raise ImportError("haar cascades missing")
            line(f"python:{mod}", True)
        except (ImportError, AttributeError):
            if fix and pip_install([pipname.strip("'")]):
                line(f"python:{mod}", True, "installed now")
                continue
            line(f"python:{mod}", False, f"run: python3 {Path(__file__).name} --check --fix (installs it)")
    print("READY" if ok else "NOT READY (install the missing items above, then re-run --check)")
    return ok


def find_chrome():
    env = os.environ.get("VY_BROWSER")
    if env and Path(env).exists(): return env
    roots = [os.environ.get("PLAYWRIGHT_BROWSERS_PATH", ""), "/opt/pw-browsers", str(Path.home() / ".cache/ms-playwright"),
             str(Path.home() / "Library/Caches/ms-playwright"), str(Path(os.environ.get("LOCALAPPDATA", "~")) / "ms-playwright")]
    for root in roots:
        if root and Path(root).exists():
            for pat in ["chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell",
                        "chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell",
                        "chromium_headless_shell-*/chrome-linux/headless_shell",
                        "chromium_headless_shell-*/chrome-headless-shell-win64/chrome-headless-shell.exe",
                        "chromium-*/chrome-linux64/chrome", "chromium-*/chrome-linux/chrome"]:
                hits = sorted(Path(root).glob(pat))
                if hits: return str(hits[-1])
    for name in ["chromium", "chromium-browser", "google-chrome"]:
        if shutil.which(name): return shutil.which(name)
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", nargs="?")
    ap.add_argument("--work", default="work")
    ap.add_argument("--normalize", action="store_true")
    ap.add_argument("--faces", action="store_true")
    ap.add_argument("--fps", type=int, choices=[60], default=60,
                    help="working/output frames per second (default 60; footage below 60 fps is duplicated, not AI-interpolated)")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--fix", action="store_true", help="with --check: pip-install missing Python packages")
    a = ap.parse_args()
    if a.check:
        sys.exit(0 if check_env(a.fix) else 3)
    if not a.input: ap.error("input required")
    src = Path(a.input)
    if not src.exists(): sys.exit(f"not found: {src}")
    work = Path(a.work); work.mkdir(parents=True, exist_ok=True)
    if work.resolve() == src.resolve().parent:
        print("[inspect] note: work dir is the upload dir; originals are still only read", file=sys.stderr)
    m = inspect(src)
    if a.normalize:
        m = normalize(src, m, work, a.fps)
    if a.faces:
        vid = m.get("normalized", {}).get("file") or str(src)
        fc = track_faces(vid, work)
        m["faces"] = None if fc is None else {"found": fc["found"], "coverage": fc.get("coverage"), "median": fc["median"],
                                               "file": str((work / "faces.json").resolve())}
    (work / "media.json").write_text(json.dumps(m, indent=1))
    v = m["video"]
    print(f"{src.name}: {v['coded_width']}x{v['coded_height']} {v['codec']} rot={v['rotation']} -> display "
          f"{v['display_width']}x{v['display_height']} ({v['orientation']}), {m['duration']}s, "
          f"{v['r_frame_rate']} fps (avg {v['avg_frame_rate']}, VFR={v['variable_frame_rate']}), "
          f"audio={'yes' if m['audio'] else 'NO'}" + (f" {m['audio'].get('integrated_lufs')} LUFS" if m['audio'] else ""))
    for n in m["notes"]: print(" -", n)
    if "faces" in m and m["faces"]: print(" - face:", m["faces"])
    print("->", work / "media.json")


if __name__ == "__main__":
    main()
