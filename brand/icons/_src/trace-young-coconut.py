"""Trace Variation B's flat coconut icon (assets/gen/icon-young-coconut.png) into vector layers.
Writes young-coconut-trace.json with one SVG path per colour layer, in the PNG's own 240x288 pixel space.
Usage: pip install potracer numpy pillow scipy && python3 trace-young-coconut.py"""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
import potrace

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '../../../assets/gen/icon-young-coconut.png')
UP = 4
im = Image.open(SRC).convert('RGBA')
im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS)
a = np.asarray(im).astype(np.float32)
rgb, alpha = a[..., :3], a[..., 3]

def near(hexc, tol):
    c = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    return (np.sqrt(((rgb - c) ** 2).sum(-1)) < tol) & (alpha > 128)

layers = {
    'dark': alpha > 128,                                  # whole silhouette (shadow + cap + stem)
    'light': ndi.binary_opening(near('#78A640', 16), iterations=2),
    'shine': ndi.binary_opening(near('#A8CB56', 26), iterations=1),
}

def to_d(mask):
    path = potrace.Bitmap(~mask).trace(  # potracer fills False pixels, so invert
        turdsize=40, alphamax=1.0, opticurve=True, opttolerance=0.3)
    f = lambda p: f'{p.x / UP:.1f} {p.y / UP:.1f}'
    d = ''
    for curve in path:
        d += f'M{f(curve.start_point)}'
        for seg in curve.segments:
            d += f'L{f(seg.c)}L{f(seg.end_point)}' if seg.is_corner else f'C{f(seg.c1)} {f(seg.c2)} {f(seg.end_point)}'
        d += 'Z'
    return d

out = {k: to_d(v) for k, v in layers.items()}
out['size'] = [im.width // UP, im.height // UP]
json.dump(out, open(os.path.join(HERE, 'young-coconut-trace.json'), 'w'))
print({k: len(v) for k, v in out.items() if k != 'size'}, out['size'])
