# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Set library registry. plan.json take "set": [{"use": "sea", ...params}, {"use": "ship", "id": "hero", ...}]
Each module exposes build(ctx, **params) -> None and registers anchors via ctx.anchor()."""
import importlib


def build(ctx, item):
    item = dict(item)
    name = item.pop('use')
    mod = importlib.import_module('sets.' + name)
    return mod.build(ctx, **item)
