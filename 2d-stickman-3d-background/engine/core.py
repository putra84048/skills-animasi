# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Engine core: the build context shared by set builders, actors, FX and the camera solver.

World conventions (every builder follows these):
  * metres, Z up, sea surface at z = 0, 30 fps, frames are ABSOLUTE timeline frames: F(t) = round(t*30).
  * camera azimuth 0 = camera on the -Y side looking +Y (like the pilot); 90 = camera on +X looking -X.
  * characters are camera-facing cards (kit/cutout.py), ~1.4-1.6 m tall.

An *anchor* is an Empty with a name like 'hero.wheel' and a custom prop 'size' (its framing height in m).
Set builders register anchors with ctx.anchor(); plan.json places actors at anchors and points the camera at
anchors or actors. Anchors may be parented to moving objects (a rolling ship), so actors placed on them ride along.
"""
import math, os, sys
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
for p in (os.path.join(ROOT, 'kit'), HERE):
    if p not in sys.path:
        sys.path.insert(0, p)

FPS = 30


def F(t):
    return int(round(t * FPS))


class Ctx:
    """Build context for ONE take. t0/t1 in seconds (absolute timeline); fr0/fr1 the frame range to render
    (padded by `pad` frames each side so dissolves have material)."""

    def __init__(self, t0=0.0, t1=4.0, storm=0.0, pad=4, plan=None, take=None, words=None):
        self.scene = bpy.context.scene
        self.t0, self.t1 = t0, t1
        self.fr0, self.fr1 = F(t0) - pad, F(t1) + pad
        self.storm = storm            # 0 calm .. 1 full storm (sets read it for waves, sky, rain, roll)
        self.plan = plan or {}
        self.take = take or {}
        self.words = words or []      # [(start, end, word)] whole VO
        self.anchors = {}
        self.actors = {}
        self.cam = None
        self._solve_hidden = []       # modifiers to disable while solving the camera (ocean etc.)

    F = staticmethod(F)

    def frames(self, step=1):
        return range(self.fr0, self.fr1 + 1, step)

    # ------------------------------------------------------------- anchors
    def anchor(self, name, loc=(0, 0, 0), size=1.0, parent=None, rot=None):
        """Register a named anchor Empty. loc is local to parent when parent is given."""
        e = bpy.data.objects.new('A:' + name, None)
        bpy.context.scene.collection.objects.link(e)
        e.empty_display_size = 0.2
        if parent is not None:
            e.parent = parent
        e.location = loc
        if rot is not None:
            e.rotation_euler = rot
        e['size'] = float(size)
        self.anchors[name] = e
        return e

    def solve_hide(self, modifier):
        """Builders call this for heavy modifiers (Ocean) so camera solving (frame_set per frame) stays fast."""
        self._solve_hidden.append(modifier)

    def world_pos(self, name):
        """Current evaluated world position of an anchor or actor (call after scene.frame_set)."""
        if name in self.anchors:
            return self.anchors[name].matrix_world.translation.copy()
        if name in self.actors:
            return self.actors[name].root.matrix_world.translation.copy()
        raise KeyError(f'unknown anchor/actor {name!r}; known: {sorted(self.anchors) + sorted(self.actors)}')


def standalone(t0=0.0, t1=2.0, storm=0.0, samples=8, pct=30):
    """Fresh empty scene + render settings + camera, for set-builder test scripts."""
    import look, setkit
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    look.setup_render(sc, samples=samples)
    sc.render.resolution_percentage = pct
    ctx = Ctx(t0, t1, storm)
    ctx.cam = setkit.camera('cam', lens=25)
    return ctx


def render_still(ctx, t, path):
    sc = ctx.scene
    sc.frame_set(F(t))
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('wrote', path)


def eval_float(spec, t, default=0.0):
    """Numbers in plan.json may be constants or [[t, v], ...] curves (linear)."""
    if spec is None:
        return default
    if isinstance(spec, (int, float)):
        return float(spec)
    pts = sorted(spec)
    if t <= pts[0][0]:
        return float(pts[0][1])
    for (ta, va), (tb, vb) in zip(pts, pts[1:]):
        if t <= tb:
            u = (t - ta) / max(1e-6, tb - ta)
            return va + (vb - va) * u
    return float(pts[-1][1])


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)
