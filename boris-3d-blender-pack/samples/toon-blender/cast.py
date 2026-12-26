# The sample's cast: ODO, a tidy clerk in a green shirt with glasses and a tuft of hair, and WREN, his colleague in an
# orange shirt with a fringe. Both are built with the engine's char.Char (white round head, drawn face, noodle limbs).
import char as ch


def odo():
    return ch.Char('odo', shirt='#5c9a4a', shoe='#3b2a1e',
                   hair=ch.hair_cap('#3a2a1a', front=0.70, sides=0.10, back=-0.60, tuft=(0.08, 10)),
                   extras=ch.glasses('#1a1410'),
                   face_style={'character': 'odo', 'brow_w': 1.1})


def wren():
    return ch.Char('wren', shirt='#d9773a', scale=0.95, shoe='#5a2e2a',
                   hair=ch.hair_cap('#7a2f1c', front=0.55, sides=-0.10, back=-0.90, bangs=0.25),
                   face_style={'character': 'wren', 'brow_w': 0.9})
