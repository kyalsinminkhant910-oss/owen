"""frames + zoom transitions + subtitles + sound. usage: compose.py <frames dir> <subs.mov> <audio.wav> <out.mp4> [height] [crf]"""
import sys, os, subprocess, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import timing as TM
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D, SUB, AU, OUT = sys.argv[1:5]; H = int(sys.argv[5]) if len(sys.argv) > 5 else 1920; CRF = sys.argv[6] if len(sys.argv) > 6 else '16'; K = 6; cuts = [round(a * 30) for n, a, b in TM.SC][1:]
def zoom(im, z):
    w, h = im.size; a, b = w / z / 2, h / z / 2; return im.resize((w, h), Image.BILINEAR, (w / 2 - a, h / 2 - b, w / 2 + a, h / 2 + b))
def frame(f):
    im = Image.open(f'{D}/{f:04d}.png').convert('RGB'); c = min(cuts, key=lambda x: abs(x - f - .5)); u = f - c + .5
    if abs(u) < K:  # push in and out of every cut, blurred along the zoom
        p = (1 - abs(u) / K) ** 2; z = 1 + .55 * p; s = .22 * p; n = 12; im = Image.fromarray((np.mean([np.asarray(zoom(im, z + s * i / n), 'f4') for i in range(n)], 0) + .5).astype('u1'))
    return im.resize((1080, 1920), Image.LANCZOS).tobytes()
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-i', SUB, '-i', AU, '-filter_complex', f"[0]eq=gamma=1.13:saturation=1.04,unsharp=5:5:.45:5:5:0,vignette=a=PI/10[v];[v][1]overlay=0:185:format=rgb,scale=-2:{H}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p[o]", '-map', '[o]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', str(TM.DUR), OUT], stdin=subprocess.PIPE)
with ThreadPoolExecutor(4) as ex:
    for i in range(0, TM.N, 32):
        for b in ex.map(frame, range(i, min(TM.N, i + 32))): p.stdin.write(b)
p.stdin.close(); sys.exit(p.wait())
