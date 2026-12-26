# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Sailing-ship set builder (merchant hero / pirate villain).

    build(ctx, id='hero', style='merchant', at=(0, 0), heading=0.0, storm=None, roll=None, bob=None,
          lift=None, ride=None, sails=True, scale=1.0) -> dict
    spin_wheel(ctx, ship_id, t0, t1, turns=0.5)

  lift   [[t, dz], ...] eased extra height keys (old plans). Ignored when `ride` is set.
  ride   float the ship ON giant waves (sets/giant_wave.py) instead of hand-keyed `lift`:
           true                 ride every giant_wave in the take
           "wave2" / [ids]      only the giant_wave(s) with those `id`s (default wave id is "wave")
           {"wave": id|[ids]|null, "lag": 0.25, "pitch_max": 30, "deck_clear": 0.3, "float_max": 0.8}
         Every frame the wave's surface (exact shape-key mesh, giant_wave.surface_z; the sea is z = 0 elsewhere) is
         sampled under 7 hull stations (stern .. bow, port / centre / starboard). A line fit gives the waterline
         height + pitch the hull wants, so the bow rises first as the face arrives and the ship tips over the crest.
         A critically damped follow (`lag` s ~ ramp delay) adds inertia. Hard limits afterwards: the deck stays
         >= `deck_clear` m above the local surface everywhere (bob, roll and pitch included), and some part of the
         hull is never more than `float_max` m above its waterline (it sits IN the water, never hovers). Pitch is
         capped at `pitch_max` deg. The motion is keyed on an extra Empty `<id>_ride` (root -> ride -> children),
         so the root's bob / roll keys and sets/capsize.py's `<id>_capsize` layer (inserted under the ride layer)
         still stack. Order of set items does not matter: a ride waits for its wave and re-solves when another
         wave is built. The build log prints `[ride] <id>: ... max dip ... max pitch ...`.

Ship-local frame (before `heading`/`scale`): origin = deck centre at the waterline (z = 0 is the sea surface),
bow toward +Y, port = -X. Hull 18 m long (y -9 .. +9), beam 5.5 m, keel z = -1.5, main deck z = 2.4,
quarterdeck (stern, y < -4) z = 3.4, rails 1.0 m above each deck, mainmast y = +1.0 (13 m above deck),
foremast y = +5.6, bowsprit to y = +13.5.

Everything hangs off one root Empty `<id>_ship` (location z / rotation x,y keyed for bob, pitch, roll; x, y and the
heading rotation z are left unkeyed so a take can still move/turn the ship). The wheel is its own object
`<id>_wheel` (spins about its local Y axis). All geometry is primitives/bmesh; materials are lit `paint`-style.
"""
import math
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

import look
from look import hexrgb

FPS = 30
TAU = 2 * math.pi

# ------------------------------------------------------------------ dimensions (ship-local metres)
HB = 2.75            # half beam
KEEL = -1.5
DECK = 2.4           # main deck surface
QD = 3.4             # quarterdeck surface
QD_Y = -4.0          # quarterdeck front edge
BULW = 0.45          # bulwark height above the deck
RAIL = 1.0           # rail top above the deck
MAIN_Y, MAIN_H = 1.0, 13.0
FORE_Y, FORE_H = 5.6, 10.5
WHEEL_Y, WHEEL_ZC, WHEEL_R = -6.0, QD + 1.05, 0.62

STYLES = {
    'merchant': dict(
        bottom='#7e2b20', low='#d9432d', trim='#f0a52a', band='#f7e8c4', upper='#d9432d', top='#a8582a',
        deck=('#f09c4e', '#df8a42', '#6e3617'), wall=('#c97a3c', '#bb6d34', '#5e2d12'),
        post='#f6ead0', rail='#7a3b1c', cap='#f0a52a', mast='#cf7f38', yard='#9b5f2c',
        sail='#f4e6c6', sail_band='#d9432d', sail_bands=True, rope='#8a6a44', iron='#2b2b30',
        glass='#ffd27a', crate='#d79a55', barrel='#c7783a', carriage='#9a3a22',
        flag=('#d9432d', '#f8efd8'), ports='portholes', cannons=[(4.3,)], lanterns=True, buoy=True),
    'pirate': dict(
        bottom='#1d1720', low='#33283a', trim='#ead9b4', band='#7b3fb8', upper='#33283a', top='#5a3a28',
        deck=('#c07a42', '#ad6b3a', '#3d2312'), wall=('#8e5a34', '#80502e', '#2e1a0e'),
        post='#4a3326', rail='#2c1e18', cap='#c99a35', mast='#7a5232', yard='#5a3a22',
        sail='#3a3542', sail_band='#7b3fb8', sail_bands=False, rope='#4a3a2c', iron='#1f1f24',
        glass='#b8ff7a', crate='#9c6a3e', barrel='#8f5a30', carriage='#4a2a1a',
        flag=('#1c1a20', '#ead9b4'), ports='guns', cannons=[(-2.8,), (4.0,)], lanterns=True, buoy=False),
}


def _smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def _lerp(a, b, u):
    return a + (b - a) * u


# ------------------------------------------------------------------ hull shape functions
_SEC = [(-1.5, 0.30), (-1.0, 0.62), (-0.4, 0.84), (0.0, 0.92), (0.55, 0.97), (1.25, 1.0), (2.4, 1.0), (4.2, 0.965)]


def _sec(z):
    """Cross-section width factor at height z (round bilge, slight tumblehome)."""
    if z <= _SEC[0][0]:
        return _SEC[0][1]
    for (za, a), (zb, b) in zip(_SEC, _SEC[1:]):
        if z <= zb:
            u = (z - za) / (zb - za)
            return a + (b - a) * (u if a > b else math.sin(u * math.pi / 2))
    return _SEC[-1][1]


def _plan(u):
    """Plan-view width factor along the hull, u = 0 stern .. 1 bow."""
    if u > 0.5:
        t = (u - 0.5) / 0.5
        return max(0.0, 1 - t * t * (0.6 + 0.4 * t))
    if u < 0.3:
        return 1 - 0.2 * ((0.3 - u) / 0.3) ** 2
    return 1.0


def _ystern(z):
    return -9.0 + (DECK + BULW - z) * 0.22


def _ybow(z):
    return 9.0 - (DECK + BULW - z) * 0.75


def _top(y):
    """Bulwark top height: low midships, raised round the quarterdeck, sheer rising to the bow."""
    t = DECK + BULW
    if y < -3.7:
        t += (QD - DECK) * _smooth((-3.7 - y) / 0.4)
    if y > 4.0:
        t += 0.5 * _smooth((y - 4.0) / 5.0)
    return t


def _y_at(u, z):
    return _lerp(_ystern(z), _ybow(z), u)


def _hb(u, z):
    return max(0.08, HB * _plan(u) * _sec(z))


def _u_at(y, z):
    return (y - _ystern(z)) / (_ybow(z) - _ystern(z))


def hull_x(y, z):
    """Half-width of the hull's outer skin at ship-local (y, z)."""
    return _hb(min(1.0, max(0.0, _u_at(y, z))), z)


def hull_x_max(y):
    """Widest half-width of the hull at ship-local y (over all heights)."""
    return max(hull_x(y, KEEL + 0.1 * i) for i in range(int((QD + RAIL - KEEL) / 0.1) + 1))


def deck_z(y):
    """Walking surface height at ship-local y (quarterdeck aft of QD_Y)."""
    return QD if y < QD_Y else DECK


def rail_top(y):
    """Height of the top rail at ship-local y (bulwark top + rail posts)."""
    return _top(y) + (RAIL - BULW)


def y_range(z=DECK + BULW):
    """(stern y, bow y) of the hull at height z."""
    return _ystern(z), _ybow(z)


def pour_clear_x(y0, y1, z_top, drift=(0.0, 0.0), margin=0.3):
    """Smallest ship-local |x| a pour stream may start at so that it clears the hull skin, the gunwale cap and the
    rail (+ margin) all the way down. The stream starts at height z_top anywhere in y0..y1 and falls in a straight
    line to the sea (z = 0), drifting horizontally by drift = (outboard, along +y) metres on the way down."""
    need = 0.0
    for k in range(5):
        y = _lerp(y0, y1, k / 4)
        for i in range(31):
            u = i / 30
            z = z_top * (1 - u)
            yy = y + drift[1] * u
            if z > rail_top(yy) + 0.1:
                continue
            hx = hull_x(yy, min(z, _top(yy))) + 0.12          # + gunwale cap / rail overhang
            need = max(need, hx + margin - drift[0] * u)
    return need


def _top_point(u):
    y0 = _y_at(u, DECK + BULW)
    tz = _top(y0)
    return _y_at(u, tz), tz


def _stations():
    us = [i / 40 for i in range(41)]
    us += [0.95 + i * 0.01 for i in range(1, 5)] + [0.985, 0.995]
    ys0, yb0 = _ystern(DECK + BULW), _ybow(DECK + BULW)
    for y in (-3.55, -3.65, -3.75, -3.85, -3.95, -4.05, -4.15, -4.25):
        us.append((y - ys0) / (yb0 - ys0))
    us = sorted(set(round(u, 5) for u in us))
    return us


# ------------------------------------------------------------------ materials
def _planks(name, c1, c2, mortar, u='Y', v='Z', length=2.4, width=0.28, mortar_size=0.03, rough=0.7, offset=0.5):
    """Plank texture (Brick Texture in object space). u = axis the planks run along, v = across."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Specular IOR Level'].default_value = 0.25
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    comb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    nt.links.new(sep.outputs[u], comb.inputs['X'])
    nt.links.new(sep.outputs[v], comb.inputs['Y'])
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.offset = offset
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Brick Width'].default_value = length
    br.inputs['Row Height'].default_value = width
    br.inputs['Mortar Size'].default_value = mortar_size
    br.inputs['Mortar Smooth'].default_value = 0.0
    br.inputs['Color1'].default_value = hexrgb(c1)
    br.inputs['Color2'].default_value = hexrgb(c2)
    br.inputs['Mortar'].default_value = hexrgb(mortar)
    nt.links.new(comb.outputs[0], br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], bsdf.inputs['Base Color'])
    return m


def _shade(h, k):
    r, g, b = (int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(c * k))) for c in (r, g, b))


def _materials(st, sid):
    P = lambda key, col, rough=0.7, **kw: look.paint(col, rough=rough, name=f'{sid}_{key}', **kw)
    m = {}
    for role in ('bottom', 'low', 'band', 'upper', 'top'):
        c = st[role]
        m[role] = _planks(f'{sid}_hull_{role}', c, _shade(c, 0.93), _shade(c, 0.62), u='Y', v='Z',
                          length=3.1, width=0.3, mortar_size=0.022)
    m['trim'] = P('trim', st['trim'], 0.35)
    d1, d2, dm = st['deck']
    m['deck'] = _planks(f'{sid}_deck', d1, d2, dm, u='Y', v='X', length=2.6, width=0.26, mortar_size=0.022)
    w1, w2, wm = st['wall']
    m['wall'] = _planks(f'{sid}_wall', w1, w2, wm, u='Z', v='X', length=1.9, width=0.26, mortar_size=0.025)
    m['grate'] = _planks(f'{sid}_grate', '#6b4424', '#6b4424', '#21140b', u='X', v='Y', length=0.2, width=0.2,
                         mortar_size=0.06, offset=0.0)
    m['crate'] = _planks(f'{sid}_crate', st['crate'], _shade(st['crate'], 0.9), _shade(st['crate'], 0.55),
                         u='X', v='Z', length=1.1, width=0.22, mortar_size=0.04)
    m['post'] = P('post', st['post'], 0.6)
    m['rail'] = P('rail', st['rail'], 0.6)
    m['cap'] = P('cap', st['cap'], 0.35)
    m['mast'] = P('mast', st['mast'], 0.65)
    m['yard'] = P('yard', st['yard'], 0.65)
    m['sail'] = P('sail', st['sail'], 0.9)
    m['sail_band'] = P('sailband', st['sail_band'], 0.9)
    m['rope'] = P('rope', st['rope'], 0.9)
    m['iron'] = P('iron', st['iron'], 0.4)
    m['glass'] = P('glass', st['glass'], 0.3, emit=4.0)
    m['barrel'] = P('barrel', st['barrel'], 0.6)
    m['carriage'] = P('carriage', st['carriage'], 0.6)
    m['flag'] = P('flag', st['flag'][0], 0.9)
    m['flag2'] = P('flag2', st['flag'][1], 0.9)
    m['white'] = P('white', '#f4efe6', 0.6)
    m['red'] = P('red', '#e0353b', 0.6)
    m['bone'] = P('bone', '#efe6cf', 0.8)
    m['ink'] = P('ink', '#1a1a1f', 0.8)
    m['bandana'] = P('bandana', '#e0353b', 0.8)
    m['porthole'] = P('porthole', '#2b4f6e', 0.25)
    return m


# ------------------------------------------------------------------ mesh accumulator
class _MB:
    """Accumulates many primitives into one bmesh / one object (keeps object count and overhead low)."""

    def __init__(self):
        self.bm = bmesh.new()
        self.mats = []

    def mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def _tag(self, verts, mat, smooth_axis=None):
        idx = self.mi(mat)
        faces = set()
        for v in verts:
            faces.update(v.link_faces)
        for f in faces:
            f.material_index = idx
            if smooth_axis is not None:
                f.normal_update()
                f.smooth = abs(f.normal.dot(smooth_axis)) < 0.5
        return faces

    def box(self, c, s, mat, rot=(0, 0, 0)):
        M = Matrix.Translation(Vector(c)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((s[0], s[1], s[2], 1))
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self._tag(r['verts'], mat)

    def bbox(self, x0, x1, y0, y1, z0, z1, mat):
        self.box(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), mat)

    @staticmethod
    def _frame(p0, p1):
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        L = d.length
        a = d.normalized()
        up = Vector((0, 0, 1)) if abs(a.z) < 0.95 else Vector((1, 0, 0))
        side = up.cross(a).normalized()
        up2 = a.cross(side).normalized()
        return p0, p1, L, a, side, up2

    def seg(self, p0, p1, w, h, mat, ext=0.0):
        """Box beam from p0 to p1 (w across horizontally, h vertical-ish)."""
        p0, p1, L, a, side, up2 = self._frame(p0, p1)
        if L < 1e-5:
            return
        R = Matrix((a * (L + ext), side * w, up2 * h)).transposed()
        M = Matrix.Translation((p0 + p1) / 2) @ R.to_4x4()
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self._tag(r['verts'], mat)

    def cyl(self, p0, p1, r, mat, seg=12, r1=None, smooth=True):
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        L = d.length
        if L < 1e-5:
            return
        q = d.normalized().to_track_quat('Z', 'Y')
        M = Matrix.Translation((p0 + p1) / 2) @ q.to_matrix().to_4x4()
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r,
                                    radius2=r if r1 is None else r1, depth=L, matrix=M)
        self._tag(res['verts'], mat, d.normalized() if smooth else None)

    def torus(self, c, axis, R, r, mats, seg=24, rseg=8):
        """Torus; mats is one material or a list cycled around the ring (life-buoy stripes)."""
        c, ax = Vector(c), Vector(axis).normalized()
        u = (Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))).cross(ax).normalized()
        v = ax.cross(u)
        mats = mats if isinstance(mats, (list, tuple)) else [mats]
        ring = []
        for i in range(seg):
            a = TAU * i / seg
            radial = u * math.cos(a) + v * math.sin(a)
            row = []
            for j in range(rseg):
                b = TAU * j / rseg
                row.append(self.bm.verts.new(c + radial * (R + r * math.cos(b)) + ax * (r * math.sin(b))))
            ring.append(row)
        for i in range(seg):
            mat = mats[(i * len(mats)) // seg]
            idx = self.mi(mat)
            for j in range(rseg):
                f = self.bm.faces.new((ring[i][j], ring[(i + 1) % seg][j], ring[(i + 1) % seg][(j + 1) % rseg],
                                       ring[i][(j + 1) % rseg]))
                f.material_index = idx
                f.smooth = True

    def poly(self, pts, mat, smooth=False):
        vs = [self.bm.verts.new(Vector(p)) for p in pts]
        f = self.bm.faces.new(vs)
        f.material_index = self.mi(mat)
        f.smooth = smooth
        return f

    def fan(self, centre, ring, mat):
        c = self.bm.verts.new(Vector(centre))
        vs = [self.bm.verts.new(Vector(p)) for p in ring]
        idx = self.mi(mat)
        for i in range(len(vs)):
            f = self.bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)]))
            f.material_index = idx

    def grid(self, P, nu, nv, matfn, smooth=True):
        """Surface from P(i, j) -> Vector over (nu+1) x (nv+1) verts; matfn(i, j) -> material per quad."""
        V = [[self.bm.verts.new(P(i, j)) for j in range(nv + 1)] for i in range(nu + 1)]
        for i in range(nu):
            for j in range(nv):
                f = self.bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
                f.material_index = self.mi(matfn(i, j))
                f.smooth = smooth

    def obj(self, name, coll, parent):
        me = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(name, me)
        coll.objects.link(ob)
        ob.parent = parent
        return ob


# ------------------------------------------------------------------ hull, decks
_LEVELS = [KEEL, -1.0, -0.4, 0.0, 0.55, 1.15, 1.27, 1.75, 2.28, DECK, None]   # None = bulwark top (varies)
_ROLES = ['bottom', 'bottom', 'bottom', 'low', 'low', 'trim', 'band', 'upper', 'trim', 'top']


def _build_hull(mats, sid, coll, root):
    us = _stations()
    bm = bmesh.new()
    order = ['bottom', 'low', 'trim', 'band', 'upper', 'top']
    V = [[], []]
    for side, sx in ((0, -1), (1, 1)):
        for u in us:
            col = []
            for z in _LEVELS:
                if z is None:
                    y, z = _top_point(u)
                else:
                    y = _y_at(u, z)
                col.append(bm.verts.new((sx * _hb(u, z), y, z)))
            V[side].append(col)
    N, L = len(us), len(_LEVELS)

    def face(vs, role, smooth):
        f = bm.faces.new(vs)
        f.material_index = order.index(role)
        f.smooth = smooth
        return f

    for i in range(N - 1):
        for j in range(L - 1):
            face((V[0][i][j], V[0][i][j + 1], V[0][i + 1][j + 1], V[0][i + 1][j]), _ROLES[j], True)
            face((V[1][i][j], V[1][i + 1][j], V[1][i + 1][j + 1], V[1][i][j + 1]), _ROLES[j], True)
        face((V[0][i][0], V[0][i + 1][0], V[1][i + 1][0], V[1][i][0]), 'bottom', False)
    for j in range(L - 1):   # transom (stern) and stem (bow)
        face((V[0][0][j], V[1][0][j], V[1][0][j + 1], V[0][0][j + 1]), _ROLES[j], False)
        face((V[0][-1][j], V[0][-1][j + 1], V[1][-1][j + 1], V[1][-1][j]), _ROLES[j], False)
    bm.normal_update()
    # gunwale top polyline (closed loop: port stern->bow, starboard bow->stern)
    loop = [Vector(V[0][i][-1].co) for i in range(N)] + [Vector(V[1][i][-1].co) for i in reversed(range(N))]
    me = bpy.data.meshes.new(f'{sid}_hull')
    bm.to_mesh(me)
    bm.free()
    for r in order:
        me.materials.append(mats[r])
    ob = bpy.data.objects.new(f'{sid}_hull', me)
    coll.objects.link(ob)
    ob.parent = root
    return ob, loop


def _deck_outline(z, y_max=None, inset=0.05):
    pts_p, pts_s = [], []
    for u in _stations():
        y = _y_at(u, z)
        if y_max is not None and y > y_max:
            break
        x = max(0.02, _hb(u, z) - inset)
        pts_p.append((-x, y, z))
        pts_s.append((x, y, z))
    if y_max is not None:
        u = _u_at(y_max, z)
        x = _hb(u, z) - inset
        pts_p.append((-x, y_max, z))
        pts_s.append((x, y_max, z))
    return pts_p + list(reversed(pts_s))


def _build_decks(mats, sid, coll, root):
    mb = _MB()
    # main deck: single plank ngon just above the hull's internal deck line
    mb.poly(_deck_outline(DECK), mats['deck'])
    # quarterdeck block: plank top + vertical-plank front wall
    top = _deck_outline(QD, y_max=QD_Y, inset=0.04)
    bot = [(x, y, DECK + 0.005) for (x, y, z) in top]
    f = mb.poly(top, mats['deck'])
    vt = list(f.verts)
    vb = [mb.bm.verts.new(p) for p in bot]
    n = len(vt)
    wall = mb.mi(mats['wall'])
    for i in range(n):
        g = mb.bm.faces.new((vb[i], vb[(i + 1) % n], vt[(i + 1) % n], vt[i]))
        g.material_index = wall
    return mb.obj(f'{sid}_decks', coll, root)


# ------------------------------------------------------------------ helpers for the kit
def _resample(loop, spacing):
    out = []
    acc = 0.0
    pts = loop + [loop[0]]
    out.append(pts[0].copy())
    for a, b in zip(pts, pts[1:]):
        L = (b - a).length
        if L < 1e-6:
            continue
        s = spacing - acc
        while s <= L:
            out.append(a.lerp(b, s / L))
            s += spacing
        acc = L - (s - spacing)
    return out


def _barrel(mb, m, x, y, z, r=0.36, h=0.9):
    mb.cyl((x, y, z), (x, y, z + h), r, m['barrel'], seg=14)
    for zz in (0.18, h - 0.18):
        mb.cyl((x, y, z + zz - 0.04), (x, y, z + zz + 0.04), r + 0.025, m['iron'], seg=14)
    mb.cyl((x, y, z + h - 0.01), (x, y, z + h + 0.02), r - 0.06, m['rail'], seg=14, smooth=False)


def _crate(mb, m, x, y, z, s=0.9, rz=0.0):
    mb.box((x, y, z + s / 2), (s, s, s), m['crate'], rot=(0, 0, rz))
    for zz in (0.12, s - 0.12):
        mb.box((x, y, z + zz), (s + 0.04, s + 0.04, 0.09), m['rail'], rot=(0, 0, rz))


def _coil(mb, m, x, y, z):
    for R in (0.40, 0.29, 0.18):
        mb.torus((x, y, z + 0.07), (0, 0, 1), R, 0.065, m['rope'], seg=18, rseg=6)
    mb.torus((x, y, z + 0.19), (0, 0, 1), 0.3, 0.065, m['rope'], seg=18, rseg=6)


def _cannon(mb, m, x, y, z, side):
    """Deck cannon pointing outboard (side = -1 port, +1 starboard)."""
    mb.box((x, y, z + 0.28), (0.95, 0.75, 0.32), m['carriage'])
    for dx in (-0.3, 0.3):
        for dy in (-0.42, 0.42):
            mb.cyl((x + dx, y + dy - 0.06 * (dy > 0) + 0.06 * (dy < 0), z + 0.2), (x + dx, y + dy, z + 0.2), 0.2,
                   m['rail'], seg=12)
    zc = z + 0.62
    mb.cyl((x - side * 0.45, y, zc), (x + side * 0.85, y, zc), 0.19, m['iron'], seg=14, r1=0.15)
    mb.cyl((x + side * 0.78, y, zc), (x + side * 0.9, y, zc), 0.19, m['iron'], seg=14)
    mb.cyl((x - side * 0.6, y, zc), (x - side * 0.42, y, zc), 0.1, m['iron'], seg=10)


def _lantern(mb, m, x, y, z0, h=1.7):
    mb.box((x, y, z0 + h / 2), (0.12, 0.12, h), m['rail'])
    zc = z0 + h + 0.25
    mb.box((x, y, zc), (0.3, 0.3, 0.36), m['glass'])
    mb.box((x, y, zc - 0.21), (0.4, 0.4, 0.08), m['cap'])
    mb.box((x, y, zc + 0.21), (0.4, 0.4, 0.08), m['cap'])
    for dx in (-0.15, 0.15):
        for dy in (-0.15, 0.15):
            mb.box((x + dx, y + dy, zc), (0.05, 0.05, 0.36), m['cap'])
    mb.cyl((x, y, zc + 0.25), (x, y, zc + 0.45), 0.2, m['cap'], seg=4, r1=0.02, smooth=False)


def _rope(mb, m, a, b, r=0.04):
    mb.cyl(a, b, r, m['rope'], seg=6)


# ------------------------------------------------------------------ emblem (pirate: skull in a bandana over crossed bones)
def _emblem(mb, m, P, s, sides=(1,)):
    """P(a, b, off) -> Vector on the carrier surface (a right, b up, metres; off = metres along the facing normal).
    Shapes are in units of s (skull ~1.3 s tall)."""
    for sd in sides:
        def Q(a, b, layer):
            return P(a * s * sd, b * s, sd * (0.05 + 0.03 * layer))

        def disc(ca, cb, r, layer, mat, n=20):
            mb.fan(Q(ca, cb, layer), [Q(ca + r * math.cos(TAU * k / n), cb + r * math.sin(TAU * k / n), layer)
                                      for k in range(n)], mat)

        def strip(a0, b0, a1, b1, w, layer, mat, n=8):
            dx, dy = a1 - a0, b1 - b0
            L = math.hypot(dx, dy)
            px, py = -dy / L * w / 2, dx / L * w / 2
            mb.grid(lambda i, j: Q(a0 + dx * i / n + (px if j else -px), b0 + dy * i / n + (py if j else -py), layer),
                    n, 1, lambda i, j: mat, smooth=False)

        for (a0, b0, a1, b1) in ((-1.05, -1.0, 1.05, 0.75), (1.05, -1.0, -1.05, 0.75)):
            strip(a0, b0, a1, b1, 0.24, 0, m['bone'])
            L = math.hypot(a1 - a0, b1 - b0)
            px, py = -(b1 - b0) / L * 0.13, (a1 - a0) / L * 0.13
            for (ea, eb) in ((a0, b0), (a1, b1)):
                disc(ea + px, eb + py, 0.17, 0, m['bone'], 12)
                disc(ea - px, eb - py, 0.17, 0, m['bone'], 12)
        disc(0, 0.12, 0.66, 1, m['bone'], 24)                               # cranium
        strip(0, -0.12, 0, -0.62, 0.78, 1, m['bone'], 2)                   # jaw
        # bandana: cap of the cranium above b = 0.36, plus knot tails on the right
        r, cb, cut = 0.70, 0.12, 0.34
        a0 = math.asin((cut - cb) / r)
        arc = [(r * math.cos(t), cb + r * math.sin(t))
               for t in [a0 + (math.pi - 2 * a0) * k / 14 for k in range(15)]]
        mb.fan(Q(0, (cut + cb + r) / 2, 2), [Q(a, b, 2) for (a, b) in arc], m['bandana'])
        mb.fan(Q(0.82, 0.42, 2), [Q(0.62, 0.48, 2), Q(1.12, 0.66, 2), Q(1.02, 0.36, 2), Q(0.66, 0.36, 2)],
               m['bandana'])
        mb.fan(Q(0.85, 0.3, 2), [Q(0.65, 0.4, 2), Q(1.05, 0.22, 2), Q(0.92, 0.05, 2), Q(0.64, 0.30, 2)],
               m['bandana'])
        for k in range(3):                                                    # white dots on the bandana
            disc(-0.38 + 0.38 * k, 0.6 + 0.08 * (k == 1), 0.07, 3, m['white'], 8)
        disc(-0.26, 0.04, 0.17, 3, m['ink'], 14)                              # eyes
        disc(0.26, 0.04, 0.17, 3, m['ink'], 14)
        mb.fan(Q(0, -0.2, 3), [Q(-0.08, -0.14, 3), Q(0.08, -0.14, 3), Q(0, -0.28, 3)], m['ink'])   # nose
        for a in (-0.18, 0.0, 0.18):                                          # teeth gaps
            strip(a, -0.36, a, -0.6, 0.05, 3, m['ink'], 1)


# ------------------------------------------------------------------ sails, masts, rigging
def _sail(mb, m, st, y0, zb, h, wb, wt, depth, band, tatter=False, emblem=None, seed=1):
    nu, nv = 14, 8
    jag = []
    x = seed * 7919
    for i in range(nu + 1):
        x = (x * 1103515245 + 12345) & 0x7fffffff
        jag.append(((x >> 8) % 100) / 100.0)

    def surf(s, v):
        w = _lerp(wb, wt, v)
        return Vector((w * (s - 0.5), y0 + depth * math.sin(math.pi * s) * (0.35 + 0.65 * math.sin(math.pi * v)),
                       zb + v * h))

    def P(i, j):
        s, v = i / nu, j / nv
        p = surf(s, v)
        if tatter and j == 0:
            p.z += (0.15 + 0.45 * jag[i]) * (i % 2) + 0.1 * jag[i]
        return p

    def matfn(i, j):
        if band and 0.42 <= (j + 0.5) / nv <= 0.6:
            return m['sail_band']
        return m['sail']

    mb.grid(P, nu, nv, matfn)
    if emblem:
        zc = zb + h * 0.48

        def EP(a, b, off):
            v = (zc + b - zb) / h
            w = _lerp(wb, wt, v)
            p = surf(a / w + 0.5, v)
            p.y += off
            return p
        _emblem(mb, m, EP, emblem, sides=(1, -1))


def _mast(mb, m, st, sails, y, H, pirate, main, sid):
    m_ = m
    mb.cyl((0, y, DECK - 0.3), (0, y, DECK + H), 0.27 if main else 0.22, m_['mast'], seg=14, r1=0.13)
    mb.cyl((0, y, DECK), (0, y, DECK + 0.25), 0.42 if main else 0.36, m_['rail'], seg=14)    # mast collar
    for f in (0.35, 0.62):
        r = (0.27 if main else 0.22) * (1 - f * 0.5) + 0.03
        mb.cyl((0, y, DECK + H * f - 0.06), (0, y, DECK + H * f + 0.06), r, m_['iron'], seg=14)
    if main:
        lo = (3.0, 8.4, 7.6, 8.6)    # course: bottom, yard height, top width, bottom width
        hi = (9.5, 12.3, 5.6, 6.8)
        nest = 8.85
    else:
        lo = (3.0, 6.9, 6.0, 7.0)
        hi = (7.6, 9.9, 4.4, 5.4)
        nest = None
    yards = []
    for k, (zb, zy, wt, wbtm) in enumerate((lo, hi)):
        zb, zy = DECK + zb, DECK + zy
        half = wt / 2 + 0.6
        mb.cyl((-half, y + 0.3, zy), (half, y + 0.3, zy), 0.13, m_['yard'], seg=10)
        for sx in (-1, 1):
            mb.cyl((sx * half, y + 0.3, zy), (sx * (half + 0.2), y + 0.3, zy), 0.1, m_['cap'], seg=10)
        yards.append((half, zy))
        if sails:
            _sail(mb, m_, st, y + 0.45, zb, zy - zb - 0.12, wbtm, wt, depth=0.95 if k == 0 else 0.7,
                  band=(st['sail_bands'] and k == 0) or (pirate and k == 1), tatter=pirate, seed=k + (3 if main else 7),
                  emblem=(1.35 if (pirate and main and k == 0) else None))
        else:   # furled sail bundle on the yard
            mb.cyl((-wt / 2, y + 0.3, zy - 0.2), (wt / 2, y + 0.3, zy - 0.2), 0.2, m_['sail'], seg=10)
    if nest:
        z = DECK + nest
        mb.cyl((0, y, z), (0, y, z + 0.22), 0.85, m_['rail'], seg=18)
        mb.torus((0, y, z + 0.55), (0, 0, 1), 0.85, 0.05, m_['cap'], seg=18, rseg=5)
        for k in range(8):
            a = TAU * k / 8
            mb.cyl((0.82 * math.cos(a), y + 0.82 * math.sin(a), z + 0.2), (0.82 * math.cos(a), y + 0.82 * math.sin(a), z + 0.55),
                   0.035, m_['rail'], seg=6)
    return yards


def _flag(mb, m, st, y, ztop, pirate):
    mb.cyl((0, y, ztop - 0.2), (0, y, ztop + 1.5), 0.06, m['mast'], seg=8)
    mb.cyl((0, y, ztop + 1.5), (0, y, ztop + 1.6), 0.11, m['cap'], seg=10)
    L, Hh = (2.1, 1.35) if pirate else (3.0, 0.9)
    zt = ztop + 1.45
    nu, nv = 10, 4

    def wave(a):
        return 0.14 * math.sin(TAU * a / 1.4) * (a / L)

    def P(i, j):
        a, b = L * i / nu, j / nv
        h = Hh if pirate else Hh * (1 - 0.85 * a / L)
        return Vector((wave(a), y + 0.05 + a, zt - h + b * h))

    if pirate:
        mb.grid(P, nu, nv, lambda i, j: m['flag'], smooth=False)
        _emblem(mb, m, lambda a, b, off: Vector((wave(L / 2 - a) + off, y + 0.05 + L / 2 - a, zt - Hh / 2 + b)),
                0.4, sides=(1, -1))
    else:
        mb.grid(P, nu, nv, lambda i, j: m['flag2'] if j == 2 else m['flag'], smooth=False)


# ------------------------------------------------------------------ the ship
def build(ctx, id='hero', style='merchant', at=(0, 0), heading=0.0, storm=None, roll=None, bob=None, lift=None,
          ride=None, sails=True, scale=1.0, **_ignored):
    sid = id
    pirate = style == 'pirate'
    st = STYLES['pirate' if pirate else 'merchant']
    m = _materials(st, sid)
    sc = ctx.scene

    coll = bpy.data.collections.new(f'{sid}_ship')
    sc.collection.children.link(coll)
    root = bpy.data.objects.new(f'{sid}_ship', None)
    coll.objects.link(root)
    root.empty_display_size = 3
    root.location = (at[0], at[1], 0.0)
    root.rotation_euler = (0.0, 0.0, math.radians(heading))
    root.scale = (scale, scale, scale)

    hull, loop = _build_hull(m, sid, coll, root)
    decks = _build_decks(m, sid, coll, root)

    # ---------------------------------------------------------------- rails, trim, hull details
    mb = _MB()
    for a, b in zip(loop, loop[1:] + loop[:1]):                      # gunwale cap
        mb.seg(a + Vector((0, 0, 0.05)), b + Vector((0, 0, 0.05)), 0.24, 0.12, m['cap'], ext=0.12)
    posts = _resample(loop, 0.62)
    for p in posts:
        mb.cyl(p, p + Vector((0, 0, RAIL - BULW)), 0.055, m['post'], seg=8)
    for a, b in zip(loop, loop[1:] + loop[:1]):                      # top rail
        o = Vector((0, 0, RAIL - BULW))
        mb.seg(a + o, b + o, 0.15, 0.13, m['rail'], ext=0.12)
    # quarterdeck front rail with a gap for the stairs (starboard, x 0.95..1.95)
    xq = hull_x(QD_Y, QD) - 0.1
    for (x0, x1) in ((-xq, 0.95), (1.95, xq)):
        n = max(1, int((x1 - x0) / 0.55))
        for k in range(n + 1):
            x = _lerp(x0, x1, k / n)
            mb.cyl((x, QD_Y + 0.08, QD), (x, QD_Y + 0.08, QD + RAIL - 0.06), 0.055, m['post'], seg=8)
        mb.seg((x0 - 0.05, QD_Y + 0.08, QD + RAIL), (x1 + 0.05, QD_Y + 0.08, QD + RAIL), 0.15, 0.13, m['rail'])
    mb.bbox(-xq - 0.1, xq + 0.1, QD_Y - 0.06, QD_Y + 0.12, QD - 0.08, QD + 0.04, m['cap'])     # deck-edge trim
    for k in range(1, 5):                                                                      # stairs
        mb.bbox(0.95, 1.95, QD_Y, QD_Y + (5 - k) * 0.3, DECK, DECK + 0.25 * k, m['wall'])
    for x in (0.92, 1.98):
        mb.seg((x, QD_Y + 1.25, DECK + 0.25), (x, QD_Y + 0.05, QD + 0.85), 0.08, 0.1, m['rail'])
    # stern windows + gold transom strip
    nwin = (-1.15, 0.0, 1.15) if not pirate else (-0.8, 0.8)
    for x in nwin:
        z = 2.95
        yw = _ystern(z) - 0.02
        mb.box((x, yw, z), (0.72, 0.12, 0.58), m['cap'])
        mb.box((x, yw - 0.03, z), (0.56, 0.12, 0.44), m['glass'])
        mb.box((x, yw - 0.06, z), (0.06, 0.1, 0.44), m['cap'])
    mb.seg((-hull_x(_ystern(2.35), 2.35), _ystern(2.35) - 0.04, 2.35), (hull_x(_ystern(2.35), 2.35), _ystern(2.35) - 0.04, 2.35),
           0.1, 0.14, m['cap'])
    # hull side details
    port_ys = (-2.6, -0.6, 1.4, 3.4)
    for sx in (-1, 1):
        for y in port_ys:
            if st['ports'] == 'portholes':
                z = 1.51
                x = sx * (hull_x(y, z) + 0.01)
                mb.torus((x, y, z), (sx, 0, 0), 0.19, 0.055, m['cap'], seg=16, rseg=6)
                mb.cyl((x - sx * 0.05, y, z), (x + sx * 0.02, y, z), 0.17, m['porthole'], seg=16, smooth=False)
            else:
                z = 2.0
                x = sx * hull_x(y, z)
                mb.box((x, y, z), (0.12, 0.62, 0.55), m['trim'])
                mb.box((x + sx * 0.02, y, z), (0.12, 0.48, 0.42), m['ink'])
                mb.cyl((x - sx * 0.05, y, z), (x + sx * 0.55, y, z), 0.13, m['iron'], seg=12, r1=0.11)
                mb.cyl((x + sx * 0.45, y, z), (x + sx * 0.58, y, z), 0.15, m['iron'], seg=12)
    # bowsprit + stem ornament
    bs0, bs1 = Vector((0, 7.4, DECK + 0.4)), Vector((0, 13.5, DECK + 2.6))
    mb.cyl(bs0, bs1, 0.2, m['mast'], seg=12, r1=0.1)
    mb.cyl(bs0.lerp(bs1, 0.42), bs0.lerp(bs1, 0.47), 0.23, m['iron'], seg=12)
    mb.cyl(bs1 - (bs1 - bs0).normalized() * 0.1, bs1 + (bs1 - bs0).normalized() * 0.15, 0.14, m['cap'], seg=10)

    # ---------------------------------------------------------------- masts, sails, rigging
    yards_main = _mast(mb, m, st, sails, MAIN_Y, MAIN_H, pirate, True, sid)
    _mast(mb, m, st, sails, FORE_Y, FORE_H, pirate, False, sid)
    _flag(mb, m, st, MAIN_Y, DECK + MAIN_H, pirate)
    for (my, H) in ((MAIN_Y, MAIN_H), (FORE_Y, FORE_H)):
        top = Vector((0, my, DECK + 0.72 * H))
        for sx in (-1, 1):
            for dy in (-1.5, -0.8, -0.1):
                y = my + dy
                tz = _top(y)
                _rope(mb, m, top + Vector((sx * 0.2, 0, 0)), Vector((sx * (hull_x(y, tz) + 0.02), y, tz + 0.06)))
    _rope(mb, m, Vector((0, FORE_Y, DECK + FORE_H - 0.2)), bs1)                       # fore stay
    _rope(mb, m, Vector((0, MAIN_Y, DECK + MAIN_H - 0.3)), Vector((0, FORE_Y, DECK + FORE_H * 0.72)))   # main stay
    for sx in (-1, 1):                                                                 # backstays
        y = -7.6
        _rope(mb, m, Vector((0, MAIN_Y, DECK + MAIN_H - 0.4)), Vector((sx * (hull_x(y, _top(y)) - 0.05), y, _top(y) + 0.06)))

    # ---------------------------------------------------------------- deck props
    mb.bbox(-0.85, 0.85, 2.7, 4.1, DECK, DECK + 0.26, m['rail'])                     # hatch coaming
    mb.bbox(-0.72, 0.72, 2.83, 3.97, DECK + 0.25, DECK + 0.29, m['grate'])            # grating
    for (x, y) in ((-1.65, 2.3), (-1.95, 3.05), (-1.25, 3.0)):
        _barrel(mb, m, x, y, DECK)
    _barrel(mb, m, -1.55, 2.62, DECK + 0.9, r=0.32, h=0.8)
    _crate(mb, m, 1.75, 2.45, DECK, 0.95, 0.15)
    _crate(mb, m, 1.8, 2.5, DECK + 0.95, 0.7, -0.2)
    _crate(mb, m, 1.55, -2.55, DECK, 0.8, 0.3)
    _coil(mb, m, 0.95, -2.7, DECK)
    _coil(mb, m, -0.9, 6.6, DECK)
    _coil(mb, m, 1.2, -8.0, QD)
    for (y,) in st['cannons']:
        for sx in (-1, 1):
            _cannon(mb, m, sx * (hull_x(y, DECK) - 0.75), y, DECK, sx)
    if pirate:
        for sx in (-1, 1):
            _cannon(mb, m, sx * (hull_x(-7.0, QD) - 0.75), -7.2, QD, sx)
        _barrel(mb, m, 1.9, -3.1, DECK, r=0.34, h=0.8)                                   # powder keg
    if st['lanterns']:
        for sx in (-1, 1):
            y = -8.45
            _lantern(mb, m, sx * (hull_x(y, QD) - 0.35), y, QD, 1.75)
        _lantern(mb, m, 0.0, 7.75, DECK, 1.9)
    if st['buoy']:
        mb.torus((-1.7, QD_Y + 0.2, QD + 0.55), (0, 1, 0), 0.32, 0.09, [m['red'], m['white']] * 4, seg=24, rseg=8)
    # helm pedestal (the wheel itself is a separate object)
    mb.bbox(-0.2, 0.2, WHEEL_Y + 0.2, WHEEL_Y + 0.6, QD, WHEEL_ZC - 0.15, m['rail'])
    mb.bbox(-0.26, 0.26, WHEEL_Y + 0.14, WHEEL_Y + 0.66, QD, QD + 0.12, m['cap'])
    mb.cyl((0, WHEEL_Y + 0.1, WHEEL_ZC), (0, WHEEL_Y + 0.45, WHEEL_ZC), 0.08, m['iron'], seg=10)
    kit = mb.obj(f'{sid}_kit', coll, root)

    # ---------------------------------------------------------------- wheel (spins about local Y)
    wb = _MB()
    wb.torus((0, 0, 0), (0, 1, 0), WHEEL_R, 0.065, m['yard'], seg=28, rseg=8)
    wb.torus((0, 0, 0), (0, 1, 0), WHEEL_R * 0.42, 0.045, m['yard'], seg=18, rseg=6)
    wb.cyl((0, -0.12, 0), (0, 0.12, 0), 0.13, m['cap'], seg=14)
    for k in range(8):
        a = TAU * k / 8
        d = Vector((math.cos(a), 0, math.sin(a)))
        wb.cyl(d * 0.1, d * (WHEEL_R + 0.02), 0.04, m['yard'], seg=8)
        wb.cyl(d * (WHEEL_R + 0.02), d * (WHEEL_R + 0.26), 0.05, m['rail'], seg=8, r1=0.035)
        wb.cyl(d * (WHEEL_R + 0.24), d * (WHEEL_R + 0.3), 0.055, m['cap'], seg=8)
    wheel = wb.obj(f'{sid}_wheel', coll, root)
    wheel.location = (0, WHEEL_Y, WHEEL_ZC)
    wheel['spin_total'] = 0.0

    # ---------------------------------------------------------------- motion
    if ride and lift:
        print(f'[ride] {sid}: "ride" is set, so the explicit "lift" keys are ignored')
    _key_motion(ctx, root, sid, storm, roll, bob, None if ride else lift)

    # ---------------------------------------------------------------- anchors (ship-local, ride along with root)
    s = scale
    xr = hull_x(-1.0, DECK) - 0.45
    hxw = hull_x(0.0, 0.0)
    half_main, zy_main = yards_main[0]
    xpour = hull_x(-1.0, DECK) - 0.3
    xqd = hull_x(-6.5, QD) - 0.8
    YB = 3.7                                             # forward pour spot: aft of the bow cannon (y 3.9-4.7) and
    xbow = hull_x(YB, DECK) - 0.3                        # the foremast's aft shroud (y 4.1), crate ends at y ~3.0
    shy = MAIN_Y - 0.8                                   # the middle main shroud
    sh_top = Vector((0.2, MAIN_Y, DECK + 0.72 * MAIN_H))
    sh_bot = Vector((hull_x(shy, _top(shy)) + 0.02, shy, _top(shy) + 0.06))
    sh = sh_bot.lerp(sh_top, 0.37)
    shx, shz = sh.x, sh.z
    A = {
        'ship': ((0, 0.5, DECK), 20),
        'deck': ((0, -1.8, DECK), 3),
        'rail_port': ((-xr, -1.0, DECK), 1.6),
        'rail_starboard': ((xr, -1.0, DECK), 1.6),
        'rail_stern': ((0, _ystern(QD) + 0.55, QD), 1.6),
        'wheel': ((0, WHEEL_Y, WHEEL_ZC), 1.3),
        'helm': ((0, WHEEL_Y - 0.75, QD), 1.6),
        'mast': ((0, MAIN_Y, DECK), 2.5),
        'masttop': ((0, MAIN_Y, DECK + MAIN_H), 4),
        'bow': ((0, 7.3, DECK), 3),
        'stern': ((0, -7.6, QD), 3),
        'hull_port': ((-hxw, 0.0, 0.0), 6),
        'sea_port': ((-hxw - 3.0, 0.0, 0.0), 3),
        'yard_port': ((-half_main, MAIN_Y + 0.3, zy_main), 3),
        'yard_starboard': ((half_main, MAIN_Y + 0.3, zy_main), 3),
        # stand points for physical actions (actors.py: pour "into": "sea", swing "pivot"/"to")
        'pour_port': ((-xpour, -1.0, DECK), 1.6),            # feet ~0.3 m inside the bulwark, for pouring over the side
        'pour_starboard': ((xpour, -1.0, DECK), 1.6),
        'pour_bow_port': ((-xbow, YB, DECK), 1.6),          # forward (windward) pour spot, ~0.3 m inside the bulwark
        'pour_bow_starboard': ((xbow, YB, DECK), 1.6),
        'shroud_port': ((-shx, shy, shz), 1.6),               # ~37% up the main shrouds (a boarder waits here)
        'shroud_starboard': ((shx, shy, shz), 1.6),
        'quarterdeck_port': ((-xqd, -6.5, QD), 1.6),         # ~0.8 m inside the quarterdeck rail, near the helm
        'quarterdeck_starboard': ((xqd, -6.5, QD), 1.6),
    }
    anchors = {}
    for k, (loc, size) in A.items():
        anchors[k] = ctx.anchor(f'{sid}.{k}', loc, size * s, parent=root)

    # ---------------------------------------------------------------- ride giant waves (after the anchors exist)
    if ride:
        lay = _ride_layer(root, sid)
        ctx._rides = [r for r in getattr(ctx, '_rides', []) if r['id'] != sid]
        ctx._rides.append(dict(id=sid, root=root, layer=lay, scale=float(scale), **_ride_spec(ride)))
        ride_update(ctx)

    return dict(root=root, wheel=wheel, hull=hull, decks=decks, kit=kit, collection=coll, anchors=anchors,
                deck_z=DECK, quarterdeck_z=QD, style='pirate' if pirate else 'merchant')


# ------------------------------------------------------------------ motion
def _lift_at(lift, t):
    if not lift:
        return 0.0
    pts = sorted((float(a), float(b)) for a, b in lift)
    if t <= pts[0][0]:
        return pts[0][1]
    for (ta, va), (tb, vb) in zip(pts, pts[1:]):
        if t <= tb:
            return va + (vb - va) * _smooth((t - ta) / max(1e-6, tb - ta))
    return pts[-1][1]


def _key_motion(ctx, root, sid, storm, roll, bob, lift):
    s = ctx.storm if storm is None else storm
    s = max(0.0, min(1.0, float(s or 0.0)))
    ra = float(roll) if roll is not None else 1.0 + 11.0 * s          # degrees
    ba = float(bob) if bob is not None else 0.05 + 0.75 * s           # metres
    pa = 0.4 * ra
    sp = 1.0 - 0.3 * s                                                 # storms: quicker motion
    ph = (sum(ord(c) for c in sid) % 97) * 0.37
    root.rotation_mode = 'XYZ'
    hz = root.rotation_euler[2]
    for f in range(ctx.fr0 - 10, ctx.fr1 + 11):
        t = f / FPS
        z = ba * (0.7 * math.sin(TAU * t / (3.7 * sp) + ph) + 0.3 * math.sin(TAU * t / (2.3 * sp) + 1.3 * ph))
        z += _lift_at(lift, t)
        r = ra * (0.75 * math.sin(TAU * t / (4.9 * sp) + 0.7 * ph) + 0.25 * math.sin(TAU * t / (3.1 * sp) + 2.1 * ph))
        p = pa * math.sin(TAU * t / (4.3 * sp) + 1.9 * ph)
        root.location[2] = z
        root.rotation_euler = (math.radians(p), math.radians(r), hz)
        root.keyframe_insert('location', index=2, frame=f)
        root.keyframe_insert('rotation_euler', index=0, frame=f)
        root.keyframe_insert('rotation_euler', index=1, frame=f)


# ------------------------------------------------------------------ riding giant waves
RIDE_DEFAULTS = dict(lag=0.25, pitch_max=30.0, deck_clear=0.3, float_max=0.8)


def _ride_spec(ride):
    """plan `ride` value -> {'waves': None | [ids], 'opts': {...}}"""
    opts = dict(RIDE_DEFAULTS)
    waves = None
    if isinstance(ride, str):
        waves = [ride]
    elif isinstance(ride, (list, tuple)):
        waves = [str(w) for w in ride]
    elif isinstance(ride, dict):
        w = ride.get('wave', ride.get('waves'))
        waves = None if w in (None, True) else ([w] if isinstance(w, str) else [str(x) for x in w])
        for k in RIDE_DEFAULTS:
            if k in ride:
                opts[k] = float(ride[k])
    return dict(waves=waves, opts=opts)


def _ride_layer(root, sid):
    """Empty `<id>_ride` between the root and all its children (identity at rest, world transforms unchanged)."""
    name = f'{sid}_ride'
    lay = bpy.data.objects.get(name)
    if lay is not None and lay.parent is root:
        return lay
    lay = bpy.data.objects.new(name, None)
    for c in root.users_collection:
        c.objects.link(lay)
    lay.empty_display_size = 2.0
    lay.parent = root
    for ch in list(root.children):
        if ch is lay:
            continue
        mpi = ch.matrix_parent_inverse.copy()
        ch.parent = lay
        ch.matrix_parent_inverse = mpi
    return lay


def ride_update(ctx):
    """(Re)solve every ship that rides giant waves against the waves registered so far. Called by ship.build and by
    giant_wave.build, so the order of the set items does not matter."""
    waves = getattr(ctx, 'giant_waves', {})
    for sp in getattr(ctx, '_rides', []):
        use = [w for k, w in waves.items() if sp['waves'] is None or k in sp['waves']]
        if use:
            sp['stats'] = _solve_ride(ctx, sp, use)


def _crit_follow(xs, lag, dt=1.0 / FPS):
    """Critically damped 2nd-order follow of the series xs (ramp delay ~ lag seconds): the ship's inertia."""
    w = 2.0 / max(1e-3, lag)
    x, v, out, n = float(xs[0]), 0.0, [], 4
    h = dt / n
    for tgt in xs:
        for _ in range(n):
            v += (w * w * (tgt - x) - 2.0 * w * v) * h
            x += v * h
        out.append(x)
    return out


def _soft_max(c, k):
    """Smooth envelope >= c everywhere (max filter over +-k, then a Gaussian of the same reach)."""
    import numpy as np
    c = np.asarray(c, dtype=float)
    n = len(c)
    if k < 1 or n == 0:
        return c
    d = np.array([c[max(0, i - k):i + k + 1].max() for i in range(n)])
    g = np.exp(-0.5 * (np.arange(-k, k + 1) / (k / 2.0)) ** 2)
    g /= g.sum()
    return np.convolve(np.pad(d, k, mode='edge'), g, 'valid')


def _solve_ride(ctx, sp, waves):
    import numpy as np
    from sets import giant_wave
    from sets.sea import fcurves_of, set_interp
    root, lay, sid, sc = sp['root'], sp['layer'], sp['id'], sp['scale']
    o = sp['opts']
    lag, pmax, dclear, fmax = o['lag'], math.radians(o['pitch_max']), o['deck_clear'], o['float_max']
    frames = list(range(ctx.fr0 - 10, ctx.fr1 + 11))
    nF = len(frames)
    x0, y0, hz = root.location[0], root.location[1], root.rotation_euler[2]
    ch, sh = math.cos(hz), math.sin(hz)

    # hull stations (ship-local): waterline line-fit stations + deck stations for the clearance limit
    ys_w = np.linspace(_ystern(0.0) + 0.4, _ybow(0.0) - 0.3, 7)
    xs_w = (-0.8 * HB, 0.0, 0.8 * HB)
    ys_d = np.linspace(_ystern(DECK) + 0.3, _ybow(DECK) - 0.4, 9)
    st_w = [(x, y, 0.0) for y in ys_w for x in xs_w]
    st_d = [(sx * max(0.0, hull_x(y, deck_z(y)) - 0.25), y, deck_z(y)) for y in ys_d for sx in (-1, 0, 1)]

    def world_xy(st):
        return [(x0 + sc * (x * ch - y * sh), y0 + sc * (x * sh + y * ch)) for x, y, _z in st]
    xy_w, xy_d = world_xy(st_w), world_xy(st_d)

    def surf(f, xy):
        z = np.zeros(len(xy))                                     # the sea, z = 0
        for w in waves:
            z = np.maximum(z, giant_wave.surface_z(w, f, xy))
        return z
    S_w = np.array([surf(f, xy_w) for f in frames])               # (nF, 21)
    S_d = np.array([surf(f, xy_d) for f in frames])               # (nF, 27)

    # target waterline: line fit of the surface along the hull (max across the beam at each station)
    sy = S_w.reshape(nF, len(ys_w), len(xs_w)).max(axis=2)
    yy = ys_w * sc
    A = np.vstack([np.ones_like(yy), yy]).T
    coef = np.linalg.lstsq(A, sy.T, rcond=None)[0]                # (2, nF)
    a_t = coef[0]
    p_t = np.clip(np.arctan(coef[1]), -pmax, pmax)
    a_f = np.array(_crit_follow(a_t, lag))
    p_f = np.clip(np.array(_crit_follow(p_t, lag)), -pmax, pmax)

    # root motion (bob z, pitch, roll) per frame from its keys
    fcs = {(fc.data_path, fc.array_index): fc for fc in fcurves_of(root)}
    def rv(path, i, f, dflt):
        fc = fcs.get((path, i))
        return fc.evaluate(f) if fc else dflt
    Mroot = []
    for f in frames:
        loc = Vector((x0, y0, rv('location', 2, f, root.location[2])))
        eul = Euler((rv('rotation_euler', 0, f, 0.0), rv('rotation_euler', 1, f, 0.0), hz), 'XYZ')
        Mroot.append(Matrix.Translation(loc) @ eul.to_matrix().to_4x4() @ Matrix.Diagonal((sc, sc, sc, 1.0)))
    Pw = [Vector(p) for p in st_w]
    Pd = [Vector(p) for p in st_d]

    def zs(i, a, p, P):
        M = Mroot[i] @ Matrix.Translation((0.0, 0.0, a)) @ Matrix.Rotation(p, 4, 'X')
        return np.array([(M @ q).z for q in P])

    def clamp(i, a, p):
        """Hard limits for one frame -> a (deck clearance wins over the 'sits in the water' limit)."""
        for _ in range(3):
            cl = (zs(i, a, p, Pd) - S_d[i]).min()
            if cl >= dclear - 1e-4:
                break
            a += (dclear - cl) / (sc * max(0.5, math.cos(p)))
        cl = (zs(i, a, p, Pd) - S_d[i]).min()
        dip = (S_w[i] - zs(i, a, p, Pw)).max()                    # deepest water over the waterline
        if dip < -fmax:
            a -= min(-fmax - dip, max(0.0, cl - dclear)) / sc
        return a

    a_c = np.array(a_f)
    for i in range(nF):
        a_c[i] = clamp(i, a_f[i], p_f[i])
    corr = a_c - a_f
    k = 6
    a_s = a_f + _soft_max(np.maximum(corr, 0.0), k) - _soft_max(np.maximum(-corr, 0.0), k)
    a_fin = np.array(a_s)
    for i in range(nF):                                           # final safety pass: deck clearance only
        for _ in range(3):
            cl = (zs(i, a_fin[i], p_f[i], Pd) - S_d[i]).min()
            if cl >= dclear - 1e-4:
                break
            a_fin[i] += (dclear - cl) / (sc * max(0.5, math.cos(p_f[i])))

    lay.rotation_mode = 'XYZ'
    if lay.animation_data:
        lay.animation_data_clear()
    for i, f in enumerate(frames):
        lay.location = (0.0, 0.0, float(a_fin[i]))
        lay.rotation_euler = (float(p_f[i]), 0.0, 0.0)
        lay.keyframe_insert('location', index=2, frame=f)
        lay.keyframe_insert('rotation_euler', index=0, frame=f)
    set_interp(lay, 'LINEAR')

    # summary over the frames that render
    on = [i for i, f in enumerate(frames) if ctx.fr0 <= f <= ctx.fr1]
    dips = [(S_w[i] - zs(i, a_fin[i], p_f[i], Pw)).max() for i in on]
    cls = [(zs(i, a_fin[i], p_f[i], Pd) - S_d[i]).min() for i in on]
    i_l = max(on, key=lambda i: a_fin[i])
    pdeg = [math.degrees(p_f[i]) for i in on]
    n_cl = int(sum(1 for i in on if corr[i] > 1e-3))
    stats = dict(max_lift=float(a_fin[i_l]), t_max_lift=frames[i_l] / FPS, max_dip=float(max(dips)),
                 min_deck_clear=float(min(cls)), pitch_up=max(pdeg), pitch_down=min(pdeg),
                 t_pitch_up=frames[on[int(np.argmax(pdeg))]] / FPS, t_pitch_down=frames[on[int(np.argmin(pdeg))]] / FPS,
                 clamped_frames=n_cl, frames=(frames[on[0]], frames[on[-1]]))
    print(f"[ride] {sid}: on {[w['id'] for w in waves]} f{frames[on[0]]}-{frames[on[-1]]}: "
          f"max lift {stats['max_lift']:.2f} m @{stats['t_max_lift']:.2f}s, "
          f"max pitch {stats['pitch_up']:+.1f} deg (bow up @{stats['t_pitch_up']:.2f}s) / {stats['pitch_down']:+.1f} deg "
          f"(@{stats['t_pitch_down']:.2f}s), max dip below surface {stats['max_dip']:.2f} m (water over the waterline), "
          f"min deck clearance {stats['min_deck_clear']:+.2f} m, limits hit on {n_cl} frames, lag {lag:.2f}s")
    return stats


def spin_wheel(ctx, ship_id, t0, t1, turns=0.5):
    """Keyframe the wheel turning `turns` revolutions between t0 and t1 (seconds, absolute). Calls must be made in
    chronological order; each continues from where the previous one ended."""
    w = bpy.data.objects.get(f'{ship_id}_wheel')
    if w is None:
        raise KeyError(f'no wheel for ship {ship_id!r}')
    base = float(w.get('spin_total', 0.0))
    w.rotation_euler[1] = base
    w.keyframe_insert('rotation_euler', index=1, frame=ctx.F(t0))
    w.rotation_euler[1] = base + turns * TAU
    w.keyframe_insert('rotation_euler', index=1, frame=ctx.F(t1))
    w['spin_total'] = base + turns * TAU
    return w
