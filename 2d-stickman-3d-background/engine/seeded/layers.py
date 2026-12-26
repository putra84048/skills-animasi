# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Which image layers a head is built from, and how each layer is drawn. Pure Python: runs in the prep step (no Blender)
and inside Blender. A layer is one PNG; a head state is a stack of them, composited in Blender by rig.py.

Layer order (back to front):  under  wrinkles  eyes  mid  mouth  top  brows
  under = backhair ear skin   mid = nose beard   top = stache front-hair/hat   mouth = mouth lip teeth
"""
import hashlib
import json
import os

from . import heads_layered as H

CW, CH = 440, 520      # one cell in generator units, head centre in the middle
SCALE = 2.5            # PNG pixels per unit: 1100x1300 per cell, sharp enough for an MCU at 1080x1920
YAW = 0.55             # heads are three-quarter only; turns are not animated (mirror via flip)

LAYER_PARTS = {'under': ['backhair', 'ear', 'skin'], 'mid': ['nose', 'beard'], 'top': ['stache', 'top']}
MOUTH_PARTS = ['mouth', 'lip', 'teeth']
GROUP_EXPR = {'n': 'warm', 'w': 'shocked', 'm': 'manic'}     # brow height depends on how open the eye is


def identity_dir(cid, info):
    """Cache folder for this character: changes whenever the identity, the resolution or the generator changes."""
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heads_layered.py'), 'rb').read()
    h = hashlib.sha1(json.dumps([info['I'], info['hand'], SCALE, YAW], sort_keys=True).encode() + src).hexdigest()[:10]
    return f'{cid}-{h}'


def layer_args(key):
    """(head() keyword arguments, list of parts) for a layer name."""
    kind, *rest = key.split('__')
    if kind in LAYER_PARTS:
        return dict(expr='warm'), LAYER_PARTS[kind]
    if kind == 'wrinkles':
        return dict(expr='shocked' if rest[0] == 'w' else 'warm'), ['wrinkles']
    if kind == 'eyes':
        ex, gaze = rest
        a = dict(expr='warm', eyes='blink') if ex == 'blink' else dict(expr=ex)
        if gaze != 'none':
            a['gaze'] = gaze
        return a, ['eyes']
    if kind == 'brows':
        group, b = rest
        return dict(expr=GROUP_EXPR[group], brow=b), ['brows']
    if kind == 'mouth':
        return dict(expr='warm', mouth=rest[0]), MOUTH_PARTS
    raise ValueError(f'unknown layer {key!r}')


def draw_layer(I, hand, key, x, y):
    """SVG for one layer with the head centre at (x, y)."""
    args, parts = layer_args(key)
    L = H.head(I, hand=hand, yaw=YAW, x=x, y=y, s=1.0, flip=False, **args)
    return L['_open'] + ''.join(L[n] for n in parts) + '</g>'


def geometry(I, hand):
    return H.head(I, 'warm', hand=hand, yaw=YAW)['_geo']
