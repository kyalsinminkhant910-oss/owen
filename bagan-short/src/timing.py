"""Scene list. Lengths follow the recorded lines."""
import os, wave, json, math
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 30
LEN = {}
for k in [f'b{i}' for i in range(1, 12)]: w = wave.open(f'{HERE}/../voice/{k}.wav'); LEN[k] = w.getnframes() / 24000
#        scene     lines        lead  gap   tail
PLAN = [('hall',   ['b1'],       .35, 0,   .35), ('ask',   ['b2'],  .25, 0, .55), ('plain', ['b3'], .7, 0, .5), ('build', ['b4'], .5, 0, 1.0),
        ('throne', ['b5'],       .5,  0,   .6),  ('work',  ['b6'],  .4,  0, .5), ('needle', ['b7'], .35, 0, 1.3), ('fall', ['b8'], .45, 0, 1.0),
        ('listen', ['b9'],       .4,  0,   .4),  ('dusk',  ['b10', 'b11'], .6, .55, 1.7)]
SC, AT, t = [], {}, 0.0
for n, ks, a, g, z in PLAN:
    s = t; t += a
    for i, k in enumerate(ks): AT[k] = t; t += LEN[k] + (g if i < len(ks) - 1 else z)
    t = math.ceil(t * FPS) / FPS; SC.append((n, s, t))
DUR = t; N = round(DUR * FPS)
if __name__ == '__main__': print(json.dumps(dict(len=LEN, at=AT, scenes=SC, dur=DUR)))
