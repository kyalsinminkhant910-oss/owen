"""Scene list. Lengths follow the recorded lines."""
import os, wave, json, math
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 30; LEN = {}
for i in range(1, 15): k = f'c{i}'; w = wave.open(f'{HERE}/../voice/{k}.wav'); LEN[k] = w.getnframes() / 24000
#        scene     lines         lead  gap  tail
PLAN = [('gate',   ['c1', 'c2'], .25, .3, .35), ('bed', ['c3', 'c4'], .35, .4, .45), ('doors', ['c5'], .25, 0, .85), ('cell', ['c6'], .35, 0, .5),
        ('stage',  ['c7'],       .5,  0,  .7),  ('run', ['c8'], .35, 0, .9), ('bags', ['c9', 'c10'], .45, .35, .8), ('candles', ['c11'], .3, 0, 1.2),
        ('throne', ['c12'],      .35, 0,  1.2), ('me',  ['c13', 'c14'], .7, .8, 1.75)]
SC, AT, t = [], {}, 0.0
for n, ks, a, g, z in PLAN:
    s = t; t += a
    for i, k in enumerate(ks): AT[k] = t; t += LEN[k] + (g if i < len(ks) - 1 else z)
    t = math.ceil(t * FPS) / FPS; SC.append((n, s, t))
DUR = t; N = round(DUR * FPS)
if __name__ == '__main__': print(json.dumps(dict(len=LEN, at=AT, scenes=SC, dur=DUR)))
