"""Generate TIMELINE_MANIFEST.md from src/timeline/edl.json (the file the render reads)."""
import json
d = json.load(open('src/timeline/edl.json'))
fps = d['fps']
fmt = lambda s: f"{s:05.2f}"
src = lambda c: f"assets/raw-footage/{c}.mp4" if not c.startswith('photo:') else f"assets/photos/{c[6:]}.jpg"
L = ["# Timeline manifest: Coconut Stock, Club Space recap", "",
     f"Generated from `src/timeline/edl.json`. {d['width']}x{d['height']}, {fps} fps, {d['durationSec']} s "
     f"({int(d['durationSec']*fps)} frames). Music: `assets/{d['music']['file']}` ({d['music']['bpm']} BPM, beat = 0.5 s).", ""]
for sec in d['sections']:
    L += [f"## {sec['id']} {sec['name']} ({fmt(sec['start'])}-{fmt(sec['end'])} s)", "",
          "| Timeline (s) | Source | Source range (s) | Content |", "|---|---|---|---|"]
    rows = []
    if sec['id'] == 'S1':
        L.insert(len(L) - 2, d['intro']['note'] + "\n")
        for ri, row in enumerate(d['intro']['rows']):
            for t in row['tiles']:
                I = d['intro']; left = row['x0'] + I['tileW'] * row['tiles'].index(t)
                tin = max(0.0, (left - 1080) / I['speed']); tout = min(I['durationSec'], (left + I['tileW']) / I['speed'])
                if t.get('expand'): tout = I['durationSec']
                if tout <= tin: continue
                if 'montage' in t:
                    for c, si in t['montage']:
                        rows.append((tin, tout, c, si, f"Row {ri+1} montage tile (cuts every {t['every']} frames)"))
                    continue
                if 'card' in t:
                    rows.append((tin, tout, None, None, f"Row {ri+1} typography card \"{' '.join(t['card'])}\" on {t['bg']}"))
                    continue
                c = t['clip'] if 'clip' in t else 'photo:' + t['photo']
                rows.append((tin, tout, c, t.get('srcIn'), f"Row {ri+1} tile: {t['desc']}"))
    elif sec['id'] == 'S5':
        c = d['collage']
        for ci, col in enumerate(c['columns']):
            for t in col['tiles']:
                if 'clip' in t:
                    rows.append((c['start'], c['end'] if not t.get('expand') else c['end'], t['clip'], t['srcIn'], f"Column {ci+1} video tile" + (" (expands to full screen at 18.4)" if t.get('expand') else "")))
                elif 'photo' in t:
                    rows.append((c['start'], c['end'], 'photo:' + t['photo'], None, f"Column {ci+1} photo tile (digital push-in)"))
                elif 'before' in t:
                    rows.append((c['start'], t['at'], 'photo:' + t['before'], None, f"Column {ci+1} photo tile, replaced on the beat by"))
                    rows.append((t['at'], c['end'], None, None, f"Column {ci+1} typography card \"{' '.join(t['card'])}\" on {t['bg']}"))
                else:
                    rows.append((c['start'], c['end'], None, None, f"Column {ci+1} typography card \"{' '.join(t['card'])}\" on {t['bg']}"))
    for s in d['shots']:
        if s['section'] != sec['id']:
            continue
        if 'split' in s:
            for k, cl in enumerate(s['clips']):
                rows.append((s['start'], s['end'], cl['clip'], cl['srcIn'], f"Split ({s['split']}) panel {k+1}: {s['desc']}" + (f". In: {s['transitionIn']}" if k == 0 and s.get('transitionIn') else "")))
        else:
            c = s.get('clip') or 'photo:' + s['photo']
            rows.append((s['start'], s['end'], c, s.get('srcIn'), s['desc'] + (f". In: {s['transitionIn']}" if s.get('transitionIn') else "")))
    for a, b, c, i, desc in rows:
        if c is None:
            L.append(f"| {fmt(a)}-{fmt(b)} | (graphic) | n/a | {desc} |")
        elif i is None:
            L.append(f"| {fmt(a)}-{fmt(b)} | `{src(c)}` | still | {desc} |")
        else:
            L.append(f"| {fmt(a)}-{fmt(b)} | `{src(c)}` | {i:.2f}-{i + (b - a):.2f} | {desc} |")
    L.append("")
L += ["## Stickers (die-cut, timed on beats)", "", "| Timeline (s) | Lettering | Icon |", "|---|---|---|"]
for st in d['stickers']:
    what = ' / '.join(st['lines']) if 'lines' in st else f"`assets/{st['image']}` ({st.get('desc', '')})"
    L.append(f"| {fmt(st['t'])}-{fmt(st['t'] + st['len'])} | {what} | {st.get('icon', '')} |")
L += [""]
L += ["## Ambient event audio (mixed under the music)", "", "| Timeline (s) | Source | Source range (s) | Level |", "|---|---|---|---|"]
for a in d['ambientAudio']:
    L.append(f"| {fmt(a['start'])}-{fmt(a['end'])} | `{src(a['clip'])}` | {a['srcIn']:.2f}-{a['srcIn'] + a['end'] - a['start']:.2f} | {a['volume']:.2f} |")
open('TIMELINE_MANIFEST.md', 'w').write('\n'.join(L) + '\n')
print('ok', len(L))
