"""Original temporary soundtrack for the Coconut Stock Club Space recap.

Synthesised from scratch (no samples, no third-party audio), so it is free to use
as a placeholder. 120 BPM so every section boundary in the brief
(4.0 / 7.0 / 11.0 / 15.0 / 19.0 / 21.5 / 23.5 / 24.0 s) falls exactly on a beat.

Arrangement
  0.0 - 4.0   intro groove, bass filter opening, kick from the first frame
  4.0 - 15.0  full tech-house groove (kick, clap, hats, offbeat bass, stabs)
  15.0 - 19.0 collage: groove + pad, 17.0 build (snare roll, noise riser),
              kick drops out 18.5 - 19.0
  19.0 - 21.5 drop: impact, highest energy, extra stabs
  21.5        logo hit: sub boom + crash, groove carries the end card
  23.5        final accent: stab with tail, fade to 24.0

Usage: python3 scripts/make_music.py <out.wav> [full|short]
  full  = 24 s arrangement for the 24 s recap (times above)
  short = 15 s arrangement for the simple 15 s cut (groove 3.5, build 9.5,
          break 11.0, drop 11.5, hit 13.5, final accent 14.5)
"""
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
BPM = 120
BEAT = 60 / BPM
ARR = {
    'full':  dict(LEN=24.0, GROOVE=4.0, RIM=7.0, PAD=15.0, BUILD=17.0, MID=18.0, BREAK=18.5, DROP=19.0, HIT=21.5, END=23.5, FADE=23.75),
    'short': dict(LEN=15.0, GROOVE=3.5, RIM=5.5, PAD=7.5, BUILD=9.5, MID=10.5, BREAK=11.0, DROP=11.5, HIT=13.5, END=14.5, FADE=14.75),
}[sys.argv[2] if len(sys.argv) > 2 else 'full']
LEN = ARR['LEN']
N = int(SR * LEN)
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def add(buf, start, x, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    x = x[: N - i]
    buf[i : i + len(x)] += x * gain


def addst(start, x, gain=1.0, pan=0.0):
    add(L, start, x, gain * np.sqrt(0.5 * (1 - pan)))
    add(R, start, x, gain * np.sqrt(0.5 * (1 + pan)))


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="high", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="low", fs=SR, output="sos"), x)


# ---------------------------------------------------------------- drums
def kick(big=False):
    t = t_(0.5 if big else 0.32)
    f = 48 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * (5 if big else 9))
    x = np.sin(ph) * env
    click = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 400) * 0.25
    return np.tanh((x + click) * 1.6)


def clap():
    t = t_(0.25)
    n = rng.standard_normal(len(t))
    env = np.zeros(len(t))
    for d in (0.0, 0.011, 0.022):
        k = (t >= d)
        env += k * np.exp(-(t - d).clip(0) * 60) * 0.6
    env += np.exp(-t * 18) * 0.5
    return bp(n, 900, 4500) * env


def hat(open_=False):
    t = t_(0.22 if open_ else 0.05)
    n = rng.standard_normal(len(t))
    return hp(n, 7000, 4) * np.exp(-t * (14 if open_ else 90))


def rim():
    t = t_(0.06)
    return bp(np.sin(2 * np.pi * 1700 * t) + rng.standard_normal(len(t)) * 0.4, 1200, 3200) * np.exp(-t * 80)


def crash(dur=1.8):
    t = t_(dur)
    n = rng.standard_normal(len(t))
    return hp(n, 3500, 2) * np.exp(-t * 2.2)


# ---------------------------------------------------------------- tonal
def saw(f, dur):
    t = t_(dur)
    return 2 * ((t * f) % 1.0) - 1


def bass_note(f, dur, cutoff):
    x = saw(f, dur) * 0.6 + np.sin(2 * np.pi * f * t_(dur)) * 0.8
    x = lp(x, cutoff, 2)
    t = t_(dur)
    env = np.minimum(1, t * 200) * np.exp(-t * 7)
    return np.tanh(x * env * 1.5)


def chord_stab(freqs, dur, cutoff=2400):
    t = t_(dur)
    x = sum(saw(f * d, dur) for f in freqs for d in (0.997, 1.003))
    x = lp(x / (len(freqs) * 2), cutoff, 2)
    return x * np.minimum(1, t * 300) * np.exp(-t * 9)


def pad(freqs, dur):
    t = t_(dur)
    x = sum(saw(f * d, dur) for f in freqs for d in (0.995, 1.0, 1.005))
    x = lp(x / (len(freqs) * 3), 1400, 2)
    env = np.minimum(1, t / (dur * 0.6)) * np.minimum(1, (dur - t) / 0.15)
    return x * env


def reverb(x, decay=1.6, mix=0.35):
    t = t_(decay)
    ir = rng.standard_normal(len(t)) * np.exp(-t * 4.5 / decay)
    ir = lp(ir, 5000)
    y = signal.fftconvolve(x, ir)[: len(x) + len(ir)]
    y /= np.max(np.abs(y)) + 1e-9
    out = np.zeros(len(y))
    out[: len(x)] = x * (1 - mix)
    return out + y * mix * np.max(np.abs(x))


A1, C2, D2, E2, G1 = 55.0, 65.41, 73.42, 82.41, 49.0
Am = [220.0, 261.63, 329.63]           # A minor
F = [174.61, 220.0, 261.63]             # F major
G = [196.0, 246.94, 293.66]             # G major
Em = [164.81, 196.0, 246.94]

beats = int(LEN / BEAT)
prog = [Am, Am, F, G]                   # one chord per bar (4 beats)
bass_roots = [A1, A1, 43.65, G1]        # A, A, F, G

for b in range(beats):
    tb = b * BEAT
    bar = b // 4
    pos = b % 4
    in_break = ARR['BREAK'] <= tb < ARR['DROP']
    after_end = tb >= ARR['END']

    # kick: 4/4 everywhere except the pre-drop gap and after the final accent
    if not in_break and not after_end:
        addst(tb, kick(), 0.95)
    # clap on 2 & 4 from 2.0 s
    if pos in (1, 3) and tb >= 2.0 and not in_break and not after_end:
        addst(tb, clap(), 0.42, pan=0.05)
    # off-beat open hat from 1.0 s
    if tb >= 1.0 and not after_end:
        addst(tb + BEAT / 2, hat(True), 0.20, pan=0.25)
    # 16th closed hats from 4.0 s
    if ARR['GROOVE'] <= tb < ARR['END']:
        for k in range(4):
            if k == 2:
                continue
            g = 0.10 if k % 2 else 0.06
            addst(tb + k * BEAT / 4, hat(False), g, pan=-0.3)
    # syncopated rim
    if ARR['RIM'] <= tb < ARR['END'] and pos in (0, 2):
        addst(tb + 0.75 * BEAT, rim(), 0.16, pan=0.4)

    # off-beat bass, filter opens during the intro
    if not after_end and not in_break:
        root = bass_roots[bar % 4]
        cutoff = 300 + min(1.0, tb / ARR['GROOVE']) * 900 + (500 if tb >= ARR['DROP'] else 0)
        addst(tb + BEAT / 2, bass_note(root, BEAT * 0.45, cutoff), 0.55)
        if tb >= ARR['RIM'] and pos == 3:
            addst(tb + 0.75 * BEAT, bass_note(root * 2, BEAT * 0.2, cutoff), 0.35)

    # stabs on the "and" of beat 2 and 4 from section 2
    if ARR['GROOVE'] <= tb < ARR['END'] and pos in (1, 3):
        ch = prog[bar % 4]
        cut = 1800 if tb < ARR['DROP'] else 3200
        addst(tb + BEAT / 2, chord_stab(ch, 0.28, cut), 0.22, pan=-0.2 if pos == 1 else 0.2)
    if ARR['DROP'] <= tb < ARR['HIT'] and pos in (0, 2):
        addst(tb + 0.75 * BEAT, chord_stab(prog[bar % 4], 0.18, 3600), 0.14, pan=0.3)

# pads under the collage
for i, ch in enumerate([Am, F]):
    addst(ARR['PAD'] + i * 2.0, pad(ch, 2.0), 0.16)

# build -> drop: snare roll + noise riser
roll_t = ARR['BUILD']
step = BEAT / 2
while roll_t < ARR['DROP'] - 1e-6:
    g = 0.10 + 0.25 * (roll_t - ARR['BUILD']) / 2.0
    addst(roll_t, clap(), g)
    if roll_t >= ARR['MID']:
        step = BEAT / 4
    if roll_t >= ARR['BREAK']:
        step = BEAT / 8
    roll_t += step
rt = t_(2.0)
riser = hp(rng.standard_normal(len(rt)), 1500) * (rt / 2.0) ** 2
add(L, ARR['BUILD'], riser, 0.22)
add(R, ARR['BUILD'], riser, 0.22)

# drop impact
addst(ARR['DROP'], kick(big=True), 1.0)
addst(ARR['DROP'], crash(), 0.35)

# reverse swell into the hit, then accent
st = t_(0.5)
swell = hp(rng.standard_normal(len(st)), 2000) * (st / 0.5) ** 3
addst(ARR['HIT'] - 0.5, swell, 0.3)
addst(ARR['HIT'], kick(big=True), 1.05)
addst(ARR['HIT'], crash(2.2), 0.4)
sub_t = t_(1.5)
addst(ARR['HIT'], np.sin(2 * np.pi * 41 * sub_t) * np.exp(-sub_t * 2.5), 0.5)
# final accent: big kick, ringing stab, sub
addst(ARR['END'], kick(big=True), 1.0)
addst(ARR['END'], crash(0.5), 0.25)
fin = reverb(chord_stab(Am + [440.0], 0.6, 3000), decay=1.0, mix=0.5)
addst(ARR['END'], fin, 0.5)
addst(ARR['END'], np.sin(2 * np.pi * 41 * t_(0.5)) * np.exp(-t_(0.5) * 4), 0.45)

# ---------------------------------------------------------------- master
mix = np.stack([L, R], 1)
mix = hp(mix.T, 28).T
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
fade = np.ones(N)
fe = int(ARR['FADE'] * SR)
fade[fe:] = np.linspace(1, 0, N - fe)
mix *= fade[:, None]
mix /= np.max(np.abs(mix)) / 0.89  # about -1 dBFS peak
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
print("wrote", sys.argv[1], f"{N / SR:.2f}s")
