# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Plain world background (for interiors such as the galley). No lights, no geometry."""
import setkit


def build(ctx, color='#26344f', strength=0.5):
    setkit.world(color, strength)
