"""Synthesize the sound effects, the character 'voices' (blips) and a trattoria waltz.
Usage: python3 sfx.py OUT_DIR MUSIC_SECONDS"""
import numpy as np, wave, sys, os

sr = 44100
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(3)


def save(name, x, stereo=None):
    x = np.asarray(x, dtype=float)
    if stereo is None:
        L = R = x
    else:
        L, R = stereo
    m = max(np.abs(L).max(), np.abs(R).max(), 1e-9)
    L = L / m * 0.9
    R = R / m * 0.9
    st = np.empty(2 * len(L), dtype=np.int16)
    st[0::2] = (L * 32767).astype(np.int16)
    st[1::2] = (R * 32767).astype(np.int16)
    w = wave.open(os.path.join(out, name), 'wb')
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(sr)
    w.writeframes(st.tobytes())
    w.close()


def T(s):
    return np.arange(int(s * sr)) / sr


def env(t, a, d):
    return np.minimum(1, t / a) * np.exp(-t / d)


def lp(x, a):
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


N = lambda m: 440 * 2 ** ((m - 69) / 12)

# pop: bubble appears
t = T(0.12)
f = 900 * np.exp(-t * 25) + 300
save('pop.wav', np.sin(2 * np.pi * np.cumsum(f) / sr) * env(t, 0.002, 0.03))

# voices: syllable blips, one timbre per character
def voice(base, spread, rate, dur=4.0, tone=0.35):
    n = int(dur * sr)
    y = np.zeros(n)
    tt = 0.0
    k = 0
    while tt < dur:
        ln = 1 / rate * rng.uniform(0.7, 1.0)
        t = T(ln * 0.85)
        f0 = base * 2 ** (rng.choice(spread) / 12)
        f = f0 * (1 + 0.04 * np.sin(2 * np.pi * 6 * t))
        ph = 2 * np.pi * np.cumsum(f) / sr
        s = np.sin(ph) + tone * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
        e = np.minimum(1, t / 0.008) * np.minimum(1, (t[-1] - t) / 0.03)
        i = int(tt * sr)
        j = min(n, i + len(t))
        y[i:j] += (s * e)[: j - i]
        tt += ln
        k += 1
    return y

save('voice_maria.wav', voice(520, [0, 2, 4, 7, 9, 12], 13))
save('voice_tomas.wav', voice(230, [0, 2, 3, 5, 7], 11, tone=0.6))
save('voice_lucas.wav', voice(300, [0, 2, 4, 5, 7, 9], 12, tone=0.5))
save('voice_lia.wav', voice(410, [0, 3, 5, 7, 10], 11))
save('voice_cook.wav', voice(190, [0, 2, 5, 7], 10, tone=0.8))

# scan: two short beeps
y = np.zeros(int(0.35 * sr))
for st, fr in ((0, 1760), (0.14, 2350)):
    t = T(0.09)
    s = np.sin(2 * np.pi * fr * t) * np.minimum(1, t / 0.004) * np.minimum(1, (0.09 - t) / 0.01)
    i = int(st * sr)
    y[i:i + len(s)] += s
save('scan.wav', y)

# whoosh: filtered noise sweep
t = T(0.45)
x = rng.standard_normal(len(t))
a = 0.02 + 0.25 * np.sin(np.pi * t / t[-1]) ** 2
yy = np.zeros_like(x)
acc = 0.0
for i in range(len(x)):
    acc += a[i] * (x[i] - acc)
    yy[i] = acc
yy *= np.sin(np.pi * t / t[-1]) ** 1.5
save('whoosh.wav', yy, (yy * np.linspace(1.2, 0.6, len(t)), yy * np.linspace(0.6, 1.2, len(t))))

# kitchen bell: ding
t = T(1.6)
s = sum(g * np.sin(2 * np.pi * N(88) * r * t) * np.exp(-t / d) for r, g, d in ((1, 1, 0.7), (2.76, 0.5, 0.25), (5.4, 0.25, 0.1)))
save('ding.wav', s * np.minimum(1, t / 0.002))

# phone buzz
t = T(0.7)
gate = ((t % 0.35) < 0.22).astype(float)
s = (np.sin(2 * np.pi * 170 * t) + 0.5 * np.sign(np.sin(2 * np.pi * 85 * t))) * gate
save('buzz.wav', lp(s, 0.2) * 0.8)

# cash: two bright chimes + noise
t = T(0.9)
s = np.zeros(len(t))
for st, m in ((0, 96), (0.08, 100)):
    tt = np.maximum(0, t - st)
    s += (t >= st) * np.sin(2 * np.pi * N(m) * tt) * np.exp(-tt / 0.25)
s += rng.standard_normal(len(t)) * np.exp(-t / 0.03) * 0.3
save('cash.wav', s)

# message: soft two-note
t = T(0.6)
s = np.zeros(len(t))
for st, m in ((0, 79), (0.11, 86)):
    tt = np.maximum(0, t - st)
    s += (t >= st) * (np.sin(2 * np.pi * N(m) * tt) + 0.3 * np.sin(4 * np.pi * N(m) * tt)) * np.exp(-tt / 0.18)
save('msg.wav', s)

# door bell: three little bells
t = T(1.4)
s = np.zeros(len(t))
for st, m in ((0, 93), (0.09, 97), (0.18, 100), (0.3, 97)):
    tt = np.maximum(0, t - st)
    s += (t >= st) * (np.sin(2 * np.pi * N(m) * tt) + 0.4 * np.sin(2 * np.pi * N(m) * 2.7 * tt)) * np.exp(-tt / 0.35)
save('bell.wav', s)

# sparkle: rising glitter
t = T(1.0)
s = np.zeros(len(t))
for k in range(14):
    st = k * 0.055
    m = 84 + (k * 5) % 19
    tt = np.maximum(0, t - st)
    s += (t >= st) * np.sin(2 * np.pi * N(m) * tt) * np.exp(-tt / 0.09) * (0.6 + 0.4 * rng.random())
save('sparkle.wav', s)

# flambé: noise burst
t = T(1.0)
x = rng.standard_normal(len(t))
s = lp(x, 0.08) * np.minimum(1, t / 0.03) * np.exp(-t / 0.35)
save('flame.wav', s)

# ---- music: trattoria waltz, plucked (Karplus-Strong) ----
dur = float(sys.argv[2])
n = int(dur * sr)
L = np.zeros(n)
R = np.zeros(n)


def ks(freq, length, bright=0.5, decay=0.996):
    p = int(sr / freq)
    buf = rng.uniform(-1, 1, p)
    buf = lp(buf, bright)
    m = int(length * sr)
    y = np.zeros(m)
    for i in range(m):
        y[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return y


cache = {}


def pluck(m, length, bright=0.5, decay=0.996):
    k = (m, round(length, 2), bright, decay)
    if k not in cache:
        cache[k] = ks(N(m), length, bright, decay)
    return cache[k]


def add(sig, t, pan, g):
    i = int(t * sr)
    if i >= n:
        return
    j = min(n, i + len(sig))
    s = sig[: j - i] * g
    L[i:j] += s * (1 - pan)
    R[i:j] += s * (1 + pan)


bpm = 168
beat = 60 / bpm
chords = ['C', 'C', 'G', 'G', 'G7', 'G7', 'C', 'C', 'C', 'C', 'F', 'F', 'G', 'G', 'C', 'C']
CH = {'C': (48, [60, 64, 67]), 'G': (43, [59, 62, 67]), 'G7': (43, [59, 65, 67]), 'F': (41, [60, 65, 69])}
mel = [
    [(76, 2), (79, 1)], [(84, 2), (79, 1)], [(83, 2), (81, 1)], [(79, 3)],
    [(77, 2), (79, 1)], [(81, 2), (83, 1)], [(84, 1), (79, 1), (76, 1)], [(72, 3)],
    [(76, 1), (77, 1), (79, 1)], [(84, 2), (83, 1)], [(81, 2), (84, 1)], [(77, 3)],
    [(74, 1), (76, 1), (77, 1)], [(83, 2), (81, 1)], [(79, 1), (76, 1), (74, 1)], [(72, 3)],
]
bar = 3 * beat
k = 0
t0 = 0.0
while t0 < dur:
    b = k % 16
    root, ch = CH[chords[b]]
    add(pluck(root, 0.9, 0.35, 0.997), t0, 0, 0.9)
    for bt in (1, 2):
        for m in ch:
            add(pluck(m, 0.35, 0.45, 0.993), t0 + bt * beat + 0.004 * (m % 3), 0.25, 0.28)
    # tambourine-ish on 2 and 3
    for bt in (1, 2):
        tt = T(0.08)
        add(np.diff(np.concatenate([[0], rng.standard_normal(len(tt))])) * np.exp(-tt / 0.02), t0 + bt * beat, -0.3, 0.12)
    if k >= 1:
        tb = t0
        for m, ln in mel[b]:
            if ln >= 2:  # mandolin tremolo
                steps = int(ln * beat / (beat / 4))
                for s in range(steps):
                    add(pluck(m, 0.2, 0.7, 0.99), tb + s * beat / 4, -0.2, 0.22 if s % 2 == 0 else 0.16)
            else:
                add(pluck(m, 0.45, 0.7, 0.995), tb, -0.2, 0.3)
            tb += ln * beat
    t0 += bar
    k += 1

fade = int(1.5 * sr)
L[-fade:] *= np.linspace(1, 0, fade)
R[-fade:] *= np.linspace(1, 0, fade)
save('music.wav', L, (L, R))
print('ok')
