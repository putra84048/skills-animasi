# The sample's set: a small office corner. Floor, back wall with a skirting board, a desk (monitor, no clutter) with a
# plate and the last cookie on it, a filing cabinet, a plant, a wall clock; a warm key, a cool rim and a soft fill.
import cz

COOKIE = (0.95, 0.75, 0.72)          # where the plate sits on the desk top (world, metres)


def office():
    cz.box('o_floor', (10, 8, 0.1), (0, 0, -0.05), cz.toon('o_floorm', '#c9a983', tex='grain'), bevel=0, ol=0)
    cz.box('o_wall', (10, 0.2, 4), (0, 2.2, 2.0), cz.toon('o_wallm', '#e3c77a', tex='grain'), bevel=0, ol=0)
    cz.box('o_skirt', (10, 0.04, 0.12), (0, 2.08, 0.06), cz.toon('o_skirtm', '#7a5a3c'), bevel=0.005, ol=0.003)
    cz.prop('office_desk', 'o_desk', (0.5, 0.95, 0), rot=0, clutter=False, monitor=True)
    cz.prop('filing_cabinet', 'o_cab', (-1.5, 1.8, 0), rot=0)
    cz.prop('potted_plant', 'o_plant', (2.0, 1.7, 0))
    cz.prop('wall_clock', 'o_clock', (0.3, 2.09, 2.25), time=(4, 0))
    x, y, z = COOKIE
    cz.cyl('o_plate', 0.10, 0.012, (x, y, z), cz.toon('o_platem', '#f2efe6'), bevel=0.003, ol=0.003)
    cz.cyl('o_cookie', 0.065, 0.02, (x, y, z + 0.012), cz.toon('o_cookiem', '#c48a4a', tex='grain'), bevel=0.006, ol=0.004)
    for i, (dx, dy) in enumerate(((-0.025, 0.01), (0.02, -0.02), (0.015, 0.025), (-0.01, -0.03))):
        cz.sphere(f'o_chip{i}', 0.008, (x + dx, y + dy, z + 0.033), cz.toon('o_chipm', '#3a2214'), ol=0)
    cz.light('o_key', 'AREA', (-2.2, -3.4, 3.6), color='#fff0d8', power=950, size=4, target=(0.4, 0.6, 1.0))
    cz.light('o_rim', 'AREA', (2.6, 1.8, 3.0), color='#dfe9ff', power=340, size=3, target=(0.6, 0.6, 1.0))
    cz.light('o_fill', 'AREA', (2.8, -2.6, 1.6), color='#ffe3c8', power=180, size=3, target=(0.4, 0.6, 1.0))
