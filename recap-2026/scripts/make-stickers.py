"""Cuts die-cut stickers out of the Drive photos. Pixels are only masked, never redrawn or flipped.

Usage: python scripts/make-stickers.py path/to/isnet-general-use.onnx   (model: github.com/danielgatis/rembg releases)
Needs: numpy pillow opencv-python-headless onnxruntime
"""
import sys
from pathlib import Path
import cv2, numpy as np, onnxruntime as ort
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/media/stickers'
SIZE, EDGE = 620, 15  # longest side of the subject and white edge, in output pixels
# name: photo, crop box (0-1), how far to close gaps such as fingers (share of size)
JOBS = {
    'gaylord': ('GRID 2026 (20).png', (.2, .25, .85, .98), .0),
    'wellup': ('GRID 2026 (28).png', (.25, .32, .75, .78), .0),
    'pepsi': ('2.png', (.2, .38, .8, .9), .0),
    'orebella': ('7 (2).png', (.15, .36, .85, .9), .0),
    'garnish': ('GRID 2026 (23).png', (.05, .05, .95, .85), .12),
    'guest': ('21.png', (0, 0, 1, 1), .0),
    'dog': ('GRID 2026 (24).png', (.26, .46, .64, .92), .0),
    'vondutch': ('DY1A3415.JPG', (.27, .18, .52, .62), .1),
    'evermore': ('GRID 2026 (25).png', (.42, .52, .85, .9), .12),
    'bloomingdales': ('IMG_4949.JPG', (.18, .5, .65, 1), .0),
}

def main(model):
    sess = ort.InferenceSession(model); inp = sess.get_inputs()[0].name
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (photo, b, close) in JOBS.items():
        im = ImageOps.exif_transpose(Image.open(ROOT / 'public/media' / photo)).convert('RGB')
        w, h = im.size
        im = im.crop((int(b[0] * w), int(b[1] * h), int(b[2] * w), int(b[3] * h)))
        im.thumbnail((1600, 1600), Image.LANCZOS)
        x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), np.float32) / 255 - .5
        m = sess.run(None, {inp: x.transpose(2, 0, 1)[None]})[0].squeeze()
        m = cv2.resize((m - m.min()) / (m.max() - m.min()), im.size, interpolation=cv2.INTER_CUBIC)
        k = (m > .5).astype('uint8')
        if close:
            r = int(max(im.size) * close)
            pad = cv2.copyMakeBorder(k, r, r, r, r, cv2.BORDER_CONSTANT)
            k = cv2.morphologyEx(pad, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r)))[r:-r, r:-r]
        n, lab, st, _ = cv2.connectedComponentsWithStats(k)
        k = (lab == 1 + st[1:, cv2.CC_STAT_AREA].argmax()).astype('uint8')
        ys, xs = np.where(k); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        s = SIZE / max(y1 - y0, x1 - x0); size = (round((x1 - x0) * s), round((y1 - y0) * s))
        rgb = im.crop((x0, y0, x1, y1)).resize(size, Image.LANCZOS)
        a = cv2.GaussianBlur(cv2.resize(k[y0:y1, x0:x1].astype(np.float32), size, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC), (0, 0), 2)
        a = np.clip((a - .5) * 3 + .4, 0, 1)
        P = EDGE + 6
        a = cv2.copyMakeBorder(a, P, P, P, P, cv2.BORDER_CONSTANT)
        rgb = cv2.copyMakeBorder(np.asarray(rgb), P, P, P, P, cv2.BORDER_REPLICATE).astype(np.float32)
        d = cv2.dilate((a > .5).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (EDGE * 2 + 1,) * 2))
        d = np.clip((cv2.GaussianBlur(d, (0, 0), 3) - .5) * 4 + .5, 0, 1)  # rounded die-cut edge
        d = np.maximum(d, a)
        out = np.dstack([rgb * a[..., None] + 255 * (1 - a[..., None]), d * 255]).round().astype('uint8')
        Image.fromarray(out, 'RGBA').save(OUT / f'{name}.png'); print(name, out.shape[1], out.shape[0])

main(sys.argv[1])
