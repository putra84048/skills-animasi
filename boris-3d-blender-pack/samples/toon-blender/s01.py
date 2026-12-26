# S01 OFFICE CORNER day, 0.0-3.6 s (f1-109): "Odo saved the last cookie. Then Wren walked in."
# Odo stands by his desk and proudly shows the cookie; on "Then" he glances left, the camera flies wide, Wren walks in
# from the left, Odo hides his hands behind his back with a shocked take, Wren stops and points at him with a sly look.
import os, sys

F0, F1 = 1, 109


def build(ctx):
    cz, cam = ctx.cz, ctx.cam
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import common, cast
    W = cz.words()                                   # the narration's words from audio/timeline.json
    t_last = cz.at(W, 'last')['start']
    t_then = cz.at(W, 'then')['start']
    t_walked = cz.at(W, 'walked')['start']
    t_in = cz.at(W, 'in')['start']

    cz.setup(F1, world='#2a2622', world_strength=0.6)
    common.office()

    o = cast.odo()
    o.place(-1, 1.45, 0.40, -20); o.face(-1, 'smug'); o.look(-1, -0.3, -0.2)
    o.pose(t_last - 0.15, 'present', dur=0.2, antic=0.12); o.face(t_last, 'happy')
    o.pose(t_then - 0.1, 'rest', dur=0.25)
    o.look(t_then, -0.8, 0.0); o.set(t_then, dur=0.25, hyaw=-22)
    o.face(t_walked, 'shocked')                      # a take: the head squashes and stretches
    o.pose(t_walked - 0.12, 'behind', dur=0.2, antic=0.1)
    o.face(t_in + 0.3, 'nervous', big=False)
    o.bake(F0, F1)

    w = cast.wren()
    w.place(-1, -2.4, 0.25, 90); w.face(-1, 'neutral')
    w.walk(t_then - 0.25, t_in + 0.05, [(-2.4, 0.25), (-0.45, 0.30)])
    w.turn(t_in + 0.08, 35, 0.3); w.look(t_in + 0.1, 0.6, 0.0)
    w.face(t_in + 0.15, 'sly')
    w.pose(t_in + 0.2, 'point', dur=0.2, antic=0.12)
    w.bake(F0, F1)

    c = cam.Cam(lens=30, fstop=4.0)
    oh = (o.head, (0, 0, 0))
    # close on Odo and the cookie, then a flight back to the wide two-shot as Wren comes in
    c.frame(0.0, (1.05, -1.85, 1.25), (1.15, 0.65, 0.95), lens=32, focus=oh, fly=0, creep=0.0019)
    c.frame(t_then + 0.2, (0.35, -3.9, 1.25), (0.35, 0.6, 0.9), lens=22, focus=(0.4, 0.35, 1.0), fly=16, creep=0.0019, fstop=5.6)
    c.bake(F0, F1)
    return F0, F1
