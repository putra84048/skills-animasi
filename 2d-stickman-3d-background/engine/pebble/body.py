# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Whole-body back view for pebble characters (STYLE_BIBLE section 4: when a beat sets `back`, the whole character
turns, not only the head).

On the same frames as the head's `back` swap (PebbleRig.finish builds the timeline):
- torso: the front clothes (Cutout.decor_names) hide and a back side shows. Each torso decor factory in
  engine/actors.py carries a `.back` builder (collar back, yoke/seams, belt round; no buttons, lapels, ties, pockets,
  medals, badges). A look without one gets auto_back(): body colour, a collar band, and the front's belt/webbing/sash
  mirrored round the back. Same colours; the parts join rig.parts, so lit cards light them with the body group.
- arms (and the hand dots, watch) drop behind the torso through delta_location z, so `_front` keys stay untouched.
- legs: the feet are folded under the ankle (the toe would point away from us). actors._walk_cycle uses an away gait
  (the lower leg lifts behind) when rig.is_back() is true at that step.
Nothing here runs for takes without `back`: plans that never set it build exactly what they built before.
"""
import bpy

from cutout import LAYER, INK

ARM_BACK = -LAYER * 13.5      # arms sit at LAYER*12: -> -1.5 LAYER, behind the torso fill (0), in front of the legs (-2)
HAND_BACK = -LAYER * 14.5     # hand empties sit at LAYER*13: hand dots -> -1.5 LAYER
BELT_TAGS = ('_belt', '_web', '_sash')


def fcurves(idb):
    """fcurves of an ID's action (Blender 5 layered actions: the channelbag for this ID's slot)."""
    ad = getattr(idb, 'animation_data', None)
    if not ad or not ad.action:
        return []
    act = ad.action
    out = list(getattr(act, 'fcurves', []) or [])
    slot = getattr(ad, 'action_slot', None)
    for layer in getattr(act, 'layers', []):
        for strip in layer.strips:
            for cb in getattr(strip, 'channelbags', []):
                if slot is None or getattr(cb, 'slot', slot) == slot:
                    out += list(cb.fcurves)
    return out


def _mat_hex(m):
    """sRGB hex of a flat material's emission colour (None for patterned ones)."""
    try:
        em = next(n for n in m.node_tree.nodes if n.type == 'EMISSION')
        if em.inputs['Color'].is_linked:
            return None
        c = em.inputs['Color'].default_value
    except (StopIteration, AttributeError, KeyError):
        return None
    f = lambda v: 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(f(c[i]) * 255))) for i in range(3))


def auto_back(ch, front):
    """Back for a look whose decor has no `.back`: a collar band in a darker body colour, and any belt, webbing or sash
    from the front mirrored round the back (buckles and every other front detail stay hidden)."""
    import actors
    body = _mat_hex(ch.spec.get('body_mat')) or '#6b6b6b'
    actors._collar_back(ch, ch.body, LAYER * 4, actors._mixh(body, INK, 0.25), cw=0.08, h=0.042)
    for o in front:
        if o.type != 'MESH' or not any(o.name.endswith(t) for t in BELT_TAGS):
            continue
        me = o.data.copy()
        for v in me.vertices:
            v.co.x = -v.co.x
        me.flip_normals()
        cp = bpy.data.objects.new(o.name + '_bk', me)
        bpy.context.scene.collection.objects.link(cp)
        cp.parent = o.parent
        cp.location, cp.rotation_euler, cp.scale = o.location, o.rotation_euler, o.scale


def build(rig):
    """Build the back side once (hidden); returns the parts the swap keys."""
    if getattr(rig, 'body_back', None) is not None:
        return rig.body_back
    ch = rig.ch
    front = [bpy.data.objects[n] for n in getattr(ch, 'decor_names', []) if n in bpy.data.objects]
    before = set(bpy.data.objects.keys())
    own = False
    for i, dec in enumerate(ch.spec.get('torso_decor', [])):
        bk = getattr(dec, 'back', None)
        if bk is not None:
            bk(ch, ch.body, LAYER * (4 + i))
            own = True
    if not own:
        auto_back(ch, front)
    back = [o for n, o in bpy.data.objects.items() if n not in before]
    for o in back:
        o.hide_render = o.hide_viewport = True
        o['cp_back'] = 1
    rig.parts += back
    hands = [c for h in ch.hands.values() for c in h.children
             if c.type in ('MESH', 'CURVE') and ('_handdot' in c.name or '_watch' in c.name)]
    rig.body_back = dict(front=front, back=back, arms=list(ch.arms.values()), hands=hands, own=own)
    print(f"[pebble] {ch.name}: back view with {len(back)} parts ({'look' if own else 'auto'}), {len(front)} front parts hidden")
    return rig.body_back


def _set(B, on):
    for o in B['front']:
        o.hide_render = o.hide_viewport = on
    for o in B['back']:
        o.hide_render = o.hide_viewport = not on
    for o in B['arms']:
        o.delta_location.z = ARM_BACK if on else 0.0
    for o in B['hands']:
        o.delta_location.z = HAND_BACK if on else 0.0


def pose(rig, on):
    """Sheets/stills without keys."""
    if on or getattr(rig, 'body_back', None) is not None:
        _set(build(rig), on)


def key(rig, back):
    """back = [(frame, on)] with the start state first, as PebbleRig.finish builds it for the head."""
    if not any(b for _, b in back):
        return
    B = build(rig)
    for f, b in back:
        _set(B, b)
        for o in B['front'] + B['back']:
            o.keyframe_insert('hide_render', frame=f)
            o.keyframe_insert('hide_viewport', frame=f)
        for o in B['arms'] + B['hands']:
            o.keyframe_insert('delta_location', index=2, frame=f)
    for o in B['arms'] + B['hands']:
        for fc in fcurves(o):
            if fc.data_path == 'delta_location':
                for kp in fc.keyframe_points:
                    kp.interpolation = 'CONSTANT'
    _feet(rig.ch, back)


def _feet(ch, back):
    """Fold each foot under its ankle (last leg point x = ankle x) on every key inside a back window."""
    at = lambda fr: [b for f, b in back if f <= fr][-1] if any(f <= fr for f, _ in back) else back[0][1]
    edges = set()
    for f, _ in back[1:]:
        edges |= {f - 1, f}
    for leg in ch.legs.values():
        cu, sp = leg.data, leg.data.splines[0]
        p3, p2 = 'splines[0].points[3].co', 'splines[0].points[2].co'
        fcs = {(fc.data_path, fc.array_index): fc for fc in fcurves(cu)}

        def val(path, i, k, f):
            fc = fcs.get((path, k))
            return fc.evaluate(f) if fc is not None else sp.points[i].co[k]
        frames = {kp.co[0] for (p, _), fc in fcs.items() if p == p3 for kp in fc.keyframe_points} | edges
        frames.add(back[0][0])
        if not fcs:
            frames |= {f for f, _ in back}
        rows = [(f, [val(p3, 3, k, f) for k in range(4)], val(p2, 2, 0, f)) for f in sorted(frames)]
        for f, co, ax in rows:
            if at(f):
                co[0] = ax
            sp.points[3].co = co
            sp.points[3].keyframe_insert('co', frame=f)
