# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Generic fallback stage: ground slab, sun, sky colour. Anchors: stage.center, stage.left, stage.right."""
import look, setkit


def build(ctx, ground='#d9b98a', sky='#8fc8ff', sun=(55, 0, 30), size=30):
    setkit.world(sky, 1.0)
    setkit.sun('sun', sun, 3.0)
    setkit.box('ground', -size, size, -size, size, -0.1, 0.0, look.paint(ground, 0.8, 'ground'))
    ctx.anchor('stage.center', (0, 0, 0), 2)
    ctx.anchor('stage.left', (-0.5, 0, 0), 2)
    ctx.anchor('stage.right', (0.5, 0, 0), 2)
