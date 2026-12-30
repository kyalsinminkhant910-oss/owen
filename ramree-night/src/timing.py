"""Scene list. Lengths follow the recorded lines."""
import os, wave, json, math
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 30; LEN = {}
for i in range(1, 11): k = f'c{i}'; w = wave.open(f'{HERE}/../voice/{k}.wav'); LEN[k] = w.getnframes() / 24000
#        scene     lines         lead  gap  tail
PLAN = [('boat',   ['c1', 'c2'], .3, .4, .45), ('flee', ['c3'], .3, 0, .45), ('mud', ['c4'], .3, 0, .6), ('tide', ['c5'], .35, 0, 1.),
        ('shots',  ['c6'],       .3,  0, 1.2), ('caps', ['c7'], .3, 0, .9), ('legend', ['c8'], .25, 0, .55), ('truth', ['c9'], .35, 0, 1.4),
        ('end',    ['c10'],      .9,  0, 2.2)]
SC, AT, t = [], {}, 0.0
for n, ks, a, g, z in PLAN:
    s = t; t += a
    for i, k in enumerate(ks): AT[k] = t; t += LEN[k] + (g if i < len(ks) - 1 else z)
    t = math.ceil(t * FPS) / FPS; SC.append((n, s, t))
DUR = t; N = round(DUR * FPS)
if __name__ == '__main__': print(json.dumps(dict(len=LEN, at=AT, scenes=SC, dur=DUR)))
