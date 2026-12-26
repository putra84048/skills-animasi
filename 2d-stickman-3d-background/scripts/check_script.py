# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Automatic checks for a short script (see SCRIPT_RULES.md).

    python3 scripts/check_script.py scripts/drafts/<slug>.md          # report
    python3 scripts/check_script.py scripts/drafts/<slug>.md --vo     # print plain VO text for TTS

Draft format (markdown):
    title: Why Bakers Slash Their Bread
    format: story            # story (default) | whatif | explainer
    length: full             # full (default, 205-235 words, ~65 s) | short (140-170 words, ~45 s)
    cast: baker, rival baker, customer
    props: loaf, blade, oven

    ## Script
    | # | beat | line | picture |
    |---|---|---|---|
    | 1 | HOOK | She slashed every loaf ... | the baker drags a razor across the dough ... |

Each table row = one narration sentence (or one quoted dialogue line). Beat tags:
HOOK SETUP DOUBT ESCALATE TURN REVEAL ANALOGY MAP BUTTON (a row without a tag continues the
previous beat). Exit code 1 if any FAIL.
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scriptlib as L  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
WPM_OURS = 205      # our TTS target pace
WPM_CHANNEL = 215   # target pace, words per minute
BEATS = ["HOOK", "SETUP", "DOUBT", "ESCALATE", "TURN", "REVEAL", "REHOOK", "ANALOGY", "MAP", "BUTTON"]
RUNTIME_MAX = 75    # s
EXPLAIN_MAX = 12    # s from REVEAL to BUTTON without a REHOOK row (provisional, W17)
TIME_OPENER = re.compile(r"^(meanwhile|then|later|next|soon|after|afterward|afterwards|eventually|finally|"
                         r"on (?:the |that |opening |parade |his |one )?\w*\s?(?:day|night|morning|afternoon|evening)|"
                         r"one (?:\w+ )?(?:day|night|morning|afternoon|evening)|by (?:the|noon|morning|nightfall)|"
                         r"that (?:night|day|morning|afternoon|evening)|the (?:next|following|second|third) \w+|"
                         r"\w+ (?:days|weeks|months|years) later|at (?:noon|dawn|midnight|night))\b", re.I)


def spoken_words(s):
    """Word count as voiced: 660 -> three words, 2015 -> two."""
    s = re.sub(r"\d+", lambda m: {1: "x", 2: "x x", 3: "x x x", 4: "x x"}.get(len(m.group()), "x x x"), s)
    return len(re.findall(r"[A-Za-z']+", s))
REQUIRED = {"story": ["HOOK", "SETUP", "DOUBT", "ESCALATE", "TURN", "REVEAL", "BUTTON"],
            "whatif": ["HOOK", "SETUP", "ESCALATE", "TURN", "REVEAL", "BUTTON"],
            "explainer": ["HOOK", "SETUP", "REVEAL", "BUTTON"]}
BANNED = ["subscribe", "like and", "in this video", "did you know", "let's dive", "fascinating",
          "today we", "welcome back", "stay tuned", "comment below", "the moral", "lesson here"]
WEAK_OPENERS = ("how ", "what ", "why ", "did you", "have you", "in this", "today", "imagine",
                "look at", "you just", "ever ")
TRANSFER = re.compile(r"\b(pour\w*|throw\w*|threw|toss\w*|swung (?:in|across|over|onto|from)|swing(?:s|ing)? (?:in|across|over|from|onto)|drop\w*|hand\w* (?:over|him|her)|"
                      r"board(?:s|ed|ing)? (?:the|a|our|their)|jump(?:s|ed|ing)? (?:in|onto|off|over|across|from|to)|push\w*|pull\w*|drag\w*|slide\w*|slid|kick\w*|fling\w*|flung|"
                      r"carr\w*|fire[sd]?|shoot\w*|shot)\b", re.I)


def parse(path):
    txt = open(path).read()
    meta = {}
    for k in ("title", "format", "cast", "props", "length", "text_hook"):
        m = re.search(rf"^{k}:\s*(.+)$", txt, re.M)
        meta[k] = m.group(1).strip() if m else ""
    sec = re.split(r"^##\s+Script\s*$", txt, flags=re.M)
    if len(sec) < 2:
        sys.exit("no '## Script' section")
    body = re.split(r"^##\s", sec[1], flags=re.M)[0]
    rows, beat = [], None
    for ln in body.splitlines():
        if not ln.strip().startswith("|"):
            continue
        cells = [c.strip() for c in ln.strip().strip("|").split("|")]
        if len(cells) < 4 or cells[0] in ("#", "") or set(cells[0]) <= set("-: "):
            continue
        tag = cells[1].upper().strip("* ")
        if tag:
            beat = tag
        rows.append(dict(n=cells[0], beat=beat, line=cells[2], picture=cells[3]))
    return meta, rows


def corpus_ngrams(n):
    grams = {}
    for f in sorted(glob.glob(os.path.join(HERE, "corpus", "*.txt"))):     # your own transcripts, one per file
        for g in L.ngrams(L.words(open(f).read()), n):
            grams[g] = os.path.basename(f)
    return grams


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    meta, rows = parse(sys.argv[1])
    fmt = (meta["format"] or "story").lower()
    vo = " ".join(r["line"] for r in rows)
    if "--vo" in sys.argv:
        print(vo)
        return
    extra = [w.strip() for w in (meta["cast"] + "," + meta["props"]).replace(",", " ").split() if w.strip()]
    res = []  # (level, code, msg)

    def add(level, code, msg):
        res.append((level, code, msg))

    ws = L.words(vo)
    n = len(ws)
    d_ours, d_ch = n / WPM_OURS * 60, n / WPM_CHANNEL * 60
    lo, hi, flo, fhi = (140, 170, 125, 185) if meta["length"].lower() == "short" else (205, 235, 190, 250)
    lvl = "PASS" if lo <= n <= hi else ("WARN" if flo <= n <= fhi else "FAIL")
    add(lvl, "S1", f"{n} words -> {d_ours:.1f} s at {WPM_OURS} wpm ({d_ch:.1f} s at {WPM_CHANNEL}); target {lo}-{hi} words")

    # retention pass (W17, provisional: warnings only until retention data confirms them)
    runtime = spoken_words(vo) / WPM_CHANNEL * 60
    if meta["length"].lower() != "short":
        add("PASS" if runtime <= RUNTIME_MAX else "WARN", "S15",
            f"voiced runtime about {runtime:.1f} s at {WPM_CHANNEL} wpm (top shorts 41-{RUNTIME_MAX} s)")
    run = longest = 0
    for r in rows:
        run = run + 1 if TIME_OPENER.search(r["line"].strip('"“ ')) else 0
        longest = max(longest, run)
    add("PASS" if longest < 3 else "WARN", "S16",
        f"longest chain of lines opening on a time marker: {longest} (keep it under 3; swap one for But/So)")
    seq_ = [r["beat"] for r in rows]
    if fmt != "explainer" and "REVEAL" in seq_ and "BUTTON" in seq_ and seq_.index("REVEAL") < seq_.index("BUTTON"):
        between = rows[seq_.index("REVEAL"):seq_.index("BUTTON")]
        secs = sum(spoken_words(r["line"]) for r in between) / WPM_CHANNEL * 60
        rehook = any(r["beat"] == "REHOOK" for r in between)
        add("PASS" if rehook or secs <= EXPLAIN_MAX else "WARN", "S17",
            f"{secs:.1f} s from REVEAL to BUTTON, REHOOK row: {'yes' if rehook else 'no'} (over {EXPLAIN_MAX} s needs a REHOOK that opens the next question)")
    if not meta["text_hook"]:
        add("INFO", "S18", "no text_hook: header; plan on-screen text that matches the spoken and visual hook")
    if rows and rows[-1]["line"].rstrip(' "\u201d').endswith("?"):
        add("WARN", "S19", "script ends on a question; hit shorts end on the story, so put prompts in a pinned comment")

    sents = [r["line"] for r in rows]
    lens = [len(L.words(s)) for s in sents]
    hook = sents[0]
    hl = lens[0]
    lvl = "PASS" if 5 <= hl <= 18 else ("WARN" if hl <= 23 else "FAIL")
    add(lvl, "S2", f"hook {hl} words (5-18; top shorts 5-23, median 15): \"{hook}\"")
    if hook.strip().endswith("?") or hook.lower().startswith(WEAK_OPENERS):
        add("FAIL", "S2b", "hook is a question / 'imagine' / 'look at' opener: lowest-performing hook type; open on a person doing the strange action")
    if re.match(r"^(he|she|they|his|her)\b", hook.strip(), re.I):
        add("WARN", "S2c", "hook opens on a bare pronoun: name the hero's role")
    mx = max(lens)
    lvl = "PASS" if mx <= 26 else ("WARN" if mx <= 34 else "FAIL")
    add(lvl, "S3", f"longest sentence {mx} words (≤26): \"{sents[lens.index(mx)][:90]}…\"")
    mean = sum(lens) / len(lens)
    add("PASS" if 10 <= mean <= 17 else "WARN", "S3b", f"mean sentence {mean:.1f} words (target 14.4)")

    # picture column + visual nouns (director R1)
    for r in rows:
        if not r["picture"]:
            add("FAIL", "S4", f"#{r['n']} has no picture")
        elif not (L.concrete_nouns(r["picture"], extra)):
            add("FAIL", "S4", f"#{r['n']} picture has no concrete noun: \"{r['picture'][:70]}\"")
    for r in rows:
        s = r["line"]
        caps = [w for w in L.words(s)[1:] if w[0].isupper() and w.lower() not in ("i",)]
        if not (L.concrete_nouns(s, extra) or L.numbers(s) or L.quotes(s) or caps):
            lv = "INFO" if len(L.words(s)) <= 6 else "WARN"
            add(lv, "S5", f"#{r['n']} line has no concrete noun/number/quote ({'reaction beat: make sure the picture is a face/action' if lv == 'INFO' else 'rewrite with the object in it'}): \"{s}\"")
        ab = L.abstract_words(s)
        if ab:
            add("WARN", "S5b", f"#{r['n']} abstract/filler words {ab}")

    # pivot
    piv = [i for i, s in enumerate(sents) if L.PIVOT_RE.search(s)]
    if fmt != "explainer":
        if not piv:
            add("WARN", "S6", "no 'You see,' pivot (use one; it marks the reveal)")
        else:
            pos = sum(lens[:piv[-1]]) / n
            add("PASS" if 0.45 <= pos <= 0.90 else "WARN", "S6", f"last 'You see' at {pos:.2f} of the script (reveal pivot 0.45-0.90)")
        if len(piv) > 2:
            add("WARN", "S6", f"{len(piv)} 'You see' pivots (max 2)")

    qs = L.quotes(vo)
    if fmt == "story":
        add("PASS" if 1 <= len(qs) <= 4 else "WARN", "S7", f"{len(qs)} dialogue lines (story format: 1-4)")
    for q in qs:
        if len(L.words(q)) > 14:
            add("WARN", "S7", f"dialogue line >14 words: \"{q[:60]}\"")

    nums = L.numbers(vo)
    add("PASS" if len(nums) >= 2 else "WARN", "S8", f"{len(nums)} specific numbers {nums[:8]} (≥2)")
    yrs = L.years(vo)
    if len(yrs) > 1:
        add("WARN", "S8b", f"{len(yrs)} years/dates {yrs}: use ≤1; say 'back then' instead")

    tm = L.TIME_RE.findall(vo)
    add("PASS" if len(tm) >= 2 or fmt == "explainer" else "WARN", "S9", f"{len(tm)} escalation time markers {tm[:6]}")

    seq = [r["beat"] for r in rows]
    for b in REQUIRED.get(fmt, REQUIRED["story"]):
        if b not in seq:
            add("FAIL", "S10", f"missing beat {b}")
    unknown = sorted({b for b in seq if b not in BEATS})
    if unknown:
        add("WARN", "S10", f"unknown beat tags {unknown}")
    if seq and seq[0] != "HOOK":
        add("FAIL", "S10", "first row must be HOOK")
    if seq and seq[-1] not in ("BUTTON", "REVEAL", "MAP"):
        add("FAIL", "S10", f"last beat is {seq[-1]}: end on the BUTTON (payoff image) or the reveal")

    low = vo.lower()
    for b in BANNED:
        if b in low:
            add("FAIL", "S11", f"banned phrase '{b}'")

    last = sents[-1]
    if len(L.words(last)) > 25:
        add("WARN", "S12", f"last line {len(L.words(last))} words (≤25 lands harder)")
    if last.strip().endswith("?") and fmt == "story":
        add("WARN", "S12", "story format ends on a question; end on the payoff image")
    # S20: no seamless loop endings (W17): the last line is a complete sentence
    tail = last.strip().rstrip('"”’\' ')
    last_word = (L.words(tail) or [""])[-1].lower()
    if tail.endswith(("—", "–", "-", "…", "...")) or last_word in ("because", "and", "so"):
        add("FAIL", "S20", f"last line ends on a loop hinge or a dash/ellipsis (no loop endings): \"…{tail[-40:]}\"")
    else:
        add("PASS", "S20", "last line ends as a complete sentence (no loop hinge)")

    for k, lv in ((8, "FAIL"), (6, "WARN")):
        cg = corpus_ngrams(k)
        hits = sorted({g for g in L.ngrams(ws, k) if g in cg})
        if hits:
            add(lv, "S13", f"{len(hits)} {k}-word runs copied from the corpus: {hits[:4]}")
            break
    else:
        add("PASS", "S13", "no 6-word run shared with the corpus (original wording)")

    for r in rows:
        if TRANSFER.search(r["line"]) and "→" not in r["picture"] and "->" not in r["picture"]:
            add("WARN", "S14", f"#{r['n']} transfer verb '{TRANSFER.search(r['line']).group(0)}': picture should read source → path → target (R2)")

    order = {"FAIL": 0, "WARN": 1, "INFO": 2, "PASS": 3}
    res.sort(key=lambda x: (order[x[0]], x[1]))
    print(f"{meta['title'] or sys.argv[1]}  [{fmt}]  {len(rows)} lines")
    for lv, code, msg in res:
        print(f"  {lv:4} {code:4} {msg}")
    fails = sum(1 for x in res if x[0] == "FAIL")
    warns = sum(1 for x in res if x[0] == "WARN")
    print(f"\n{fails} FAIL, {warns} WARN")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
