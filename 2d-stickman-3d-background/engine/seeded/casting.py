# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Casting: main characters come from a brief (traits + a chosen seed), crowds and extras stay random.

A brief is a list of traits; each trait narrows the generator's ranges. Later traits win where they overlap.
Original characters only: the generator's TYCOON and STATESMAN presets are real-person caricatures and are never used,
and villainy never reads through a hooked nose (`nose_hook` stays low on every path here).
"""
import random
import zlib

from . import heads_layered as H

BROWN = ['#3a2416', '#5b3a22', '#9a5a2c', '#2b2420']
GREYS = ['#7d6a55', '#b8b2a8', '#3a2f28', '#9a948c']
TRAITS = {
    # age
    'young':   dict(age=(0.3, 0.4), wr=[0], bags=[0], clean=[True], hair=BROWN, jaw=(0.8, 0.95)),
    'middle':  dict(age=(0.55, 0.75), wr=[1, 2], bags=[1]),
    'old':     dict(age=(0.85, 1.0), wr=[3], bags=[2], hair=['#7d6a55', '#b8b2a8']),
    # who they are to the audience
    'good':    dict(rx=(78, 92), ry=(102, 118), jaw=(0.84, 0.98), chin=(-1, 6), nose=(28, 40), nose_type=['button', 'button', 'hook'],
                    nose_hook=(-0.2, 0.15), eye_w=(19, 25), eye_h=(10, 13), bulge=(0.0, 0.2), brow_w=(6, 9), mouth_w=(30, 42), lip=(0.3, 0.6),
                    teeth=['none'], asym=(-1.2, 1.2), beard=['none'], hat=['none'], hair_style=['side', 'centre', 'curly'], hair_len=['short'],
                    hair_weird=[1], vol=(6, 12)),
    'bad':     dict(rx=(66, 78), ry=(118, 136), jaw=(0.62, 0.78), chin=(8, 18), fore=(0.92, 1.05), nose=(36, 48), nose_type=['long'], nose_hook=(-0.3, 0.0),   # villains read through narrow faces, small eyes and heavy brows, never a hooked nose
                    eye_w=(16, 20), eye_h=(7, 9), bulge=(0.0, 0.1), brow_w=(10, 13), mouth_w=(26, 36), lip=(0.0, 0.3), teeth=['none'], asym=(1, 3),
                    beard=['none', 'none', 'moustache', 'goatee'], hat=['none'], hair_style=['slick', 'receding', 'side'], hair_len=['short'], hair_weird=[1], vol=(4, 9)),
    # widened (known fix): bosses were too alike. Size, jaw, nose, brows, facial hair and hair now spread far more.
    'pompous': dict(rx=(82, 96), ry=(96, 124), jaw=(0.92, 1.12), chin=(-8, 8), fore=(0.86, 1.02), nose=(34, 68), nose_type=['bulb', 'bulb', 'long', 'button'],
                    nose_hook=(0.0, 0.15), eye_w=(14, 20), eye_h=(6, 10), bulge=(0.0, 0.25), brow_w=(9, 13), mouth_w=(32, 46), teeth=['none'],
                    beard=['none', 'moustache', 'moustache', 'goatee', 'stubble'], hat=['none'],
                    hair_style=['tufts', 'bald', 'receding', 'slick', 'side'], hair=GREYS + ['#5b3a22'], asym=(-3, 3)),
    # build
    'macho':   dict(rx=(94, 100), ry=(104, 118), jaw=(1.12, 1.2), chin=(-10, -4), fore=(0.86, 0.96), nose=(36, 54), nose_type=['bulb', 'long', 'button'], nose_hook=(0.0, 0.1),
                    eye_y=(-24, -14), eye_w=(14, 17), eye_h=(6, 8), brow_w=(12, 14), mouth_w=(42, 48), mouth_y=(68, 80), bulge=(0.0, 0.15), beard=['none', 'none', 'stubble'], asym=(-2, 2)),
    'thin':    dict(rx=(66, 76), ry=(118, 134), jaw=(0.70, 0.84), chin=(2, 10), fore=(0.96, 1.08)),
    # what they seem to be like
    'smart':   dict(fore=(1.06, 1.15), eye_y=(-22, -12), eye_gap=(0.38, 0.42), mouth_y=(66, 76)),
    'dumb':    dict(fore=(0.85, 0.94), eye_y=(-38, -28), eye_gap=(0.46, 0.5), bulge=(0.6, 0.85), pupil=(3.0, 3.6), chin=(-8, -1), mouth_y=(76, 84),
                    teeth=['top'], teeth_n=[2], ear=(1.1, 1.28), hair_style=['fringe', 'messy', 'tufts'], asym=(2, 4)),
}

# Who talks how (known fix: talking shapes were shared). First trait in this order wins.
TALK = (('bad', 'sneer'), ('pompous', 'bellow'), ('good', 'smiley'), ('dumb', 'gape'))
# Resting expression used for "dot" eyes
BASE = (('bad', 'smug'), ('pompous', 'smug'))
# Mouths a character's surprised face can use (with 'wide' eyes and the plan's "o" mouth).
SHOCK_MOUTHS = ['scream', 'gasp', 'gasp', 'scream', 'small_o']

NOSE_HOOK_MAX = 0.15     # extras too: no hooked-nose faces at any point


def _shock(key):
    """Shocked differs per character: eye size, pupils, brows, mouth."""
    r = random.Random(f'shock:{key}')
    return dict(eye_w=r.uniform(0.85, 1.25), eye_h=r.uniform(0.8, 1.3), pupil=r.uniform(0.55, 1.1),
                brow=[r.uniform(8, 22), r.uniform(6, 26)], mouth=r.choice(SHOCK_MOUTHS), mouth_k=r.uniform(0.75, 1.2))


def cast(traits, seed, role=''):
    """Identity for this role and seed: same inputs, same person."""
    unknown = [t for t in traits if t not in TRAITS]
    if unknown:
        raise ValueError(f'unknown cast trait(s) {unknown}; known: {sorted(TRAITS)}')
    r = random.Random(f'{role}:{seed}')
    over = {}
    for t in traits:
        for k, v in TRAITS[t].items():
            if isinstance(v, tuple):
                over[k] = r.uniform(*v)
            elif isinstance(v, list):
                over[k] = r.choice(v)
            else:
                over[k] = v
    I = H.identity(seed, **over)
    I['nose_hook'] = min(I['nose_hook'], NOSE_HOOK_MAX)
    I['brow_col'] = H.darker(I['hair'], 0.6)      # brows stay visible when they sit over the hair
    I['talk'] = next((talk for trait, talk in TALK if trait in traits), 'plain')
    I['shock'] = _shock(f'{role}:{seed}')
    I['_seed'] = seed
    return I


def extra(key, wears_hat=False):
    """Crowd/extra: a random but repeatable face; nothing hand-picked."""
    seed = zlib.crc32(key.encode())
    I = H.identity(seed)
    if wears_hat:
        I['hat'] = 'none'
    I['nose_hook'] = min(I['nose_hook'], NOSE_HOOK_MAX)
    I['brow_col'] = H.darker(I['hair'], 0.6)
    I['talk'] = 'plain'
    I['shock'] = _shock(key)
    I['_seed'] = seed
    return I


def base_of(traits, fallback='warm'):
    return next((b for trait, b in BASE if trait in (traits or [])), fallback)


def resolve(plan, cid, entry, wears_hat):
    """Who this cast entry is, as a dict shared by the prep step and the Blender rig."""
    brief = entry.get('brief')
    seed = entry.get('seed')
    if brief is not None and seed is None:
        raise SystemExit(f"[seeded] cast '{cid}' has a brief but no \"seed\": run  engine/seeded_heads.py sheet <plan> --role {cid}  and pick one")
    if brief is not None:
        I = cast(list(brief), seed, entry.get('role', cid))
        hand = seed
    else:
        I = extra(f"{plan.get('slug', '')}:{cid}", wears_hat)
        hand = I['_seed']
    I.update(entry.get('identity') or {})   # plan-level identity options: front (big/gap/rotten), soot, hat (peaked/helmet/head_mirror), any generator field
    if wears_hat:                  # a hat replaces big hair: keep it tight to the head so the brim sits right
        I['hat'] = 'none'
        I['hair_len'] = 'short'
        I['vol'] = min(I['vol'], 6)
    return dict(I=I, hand=hand, base=entry.get('base') or base_of(brief), traits=list(brief) if brief else None,
                extra=brief is None)
