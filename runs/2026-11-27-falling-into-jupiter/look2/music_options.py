"""Three background music options for the Jupiter video (2026-11-28), after Biku found the first
background "funny" (it was the 'curious' mood in the plucked-strings style). Each is the same 13 s
of the opening: the voice at its own speed, the new thunderclap on "thunderstorms", the same other
effects, and a different bed of music about 16 dB under the voice.

  A  dark and vast: a bowed pad, slow strings, a cello and a few low piano notes (unease, immersive)
  B  warm wonder: a warm pad, a soft halo, a celesta high above (reflective, immersive)
  C  deep space: a low drone and a slow chord, nothing else (made here)

Run from audio/:  uv run python ../runs/2026-11-27-falling-into-jupiter/look2/music_options.py
"""
import sys
from math import gcd

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.path.insert(0, 'src')
from studio_audio import music  # noqa: E402
from studio_audio.sfx import make  # noqa: E402

SR = 48000
RUN = '../runs/2026-11-27-falling-into-jupiter/'
LEN = 13.0
total = int(LEN * SR)

voice, vsr = sf.read(RUN + 'part-1/audio/voice.wav')
if vsr != SR:
    g = gcd(SR, vsr)
    voice = resample_poly(voice, SR // g, vsr // g, axis=0)
if voice.ndim == 1:
    voice = np.stack([voice, voice], axis=1)
voice = voice[:total]
voice = np.pad(voice, ((0, total - len(voice)), (0, 0)))


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)) + 1e-9)


def env(n, a, b):
    e = np.ones(n)
    na, nb = int(a * SR), int(b * SR)
    if na:
        e[:na] = np.linspace(0, 1, na) ** 2
    if nb:
        e[n - nb:] = np.linspace(1, 0, nb) ** 2
    return e[:, None]


fx = np.zeros((total, 2))


def put(sound, at, gain_db):
    i = int(at * SR)
    n = min(len(sound), total - i)
    if n > 0:
        fx[i:i + n] += sound[:n] * (10 ** (gain_db / 20))


put(make('boom', None, 1), 0.25, 0)
put(make('wind', 2.4, 2)[: int(2.4 * SR)] * env(int(2.4 * SR), 0.5, 0.6), 3.2, -6)
put(make('thunder-close', None, 3), 3.9, 2)
put(make('glint', None, 4), 5.6, -2)
put(make('bloom', None, 5), 5.7, -4)
rain = make('rain', 3.5, 6)[: int(3.5 * SR)]
put(rain * env(len(rain), 0.4, 1.2), 6.8, -2)
put(make('whoosh', None, 7), 9.3, 0)
put(make('rocket', 3.0, 8)[: int(3.0 * SR)] * env(int(3.0 * SR), 0.6, 0.8), 10.2, -3)
fx *= (np.max(np.abs(voice)) * 10 ** (-4 / 20)) / (np.max(np.abs(fx)) + 1e-9)

t = np.arange(total) / SR
beds = {}
for name, mood in (('A', 'unease'), ('B', 'reflective')):
    beds[name] = music.arc([{'mood': mood, 'startMs': 0}], LEN, 7, {'style': 'atmos', 'seed': 7, 'palette': 'own'})
drone = 0.5 * np.sin(2 * np.pi * 41 * t) + 0.4 * np.sin(2 * np.pi * 61.5 * t + 1) + 0.25 * np.sin(2 * np.pi * 82.2 * t)
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)
chord = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([110, 130.8, 164.8, 220]))
chord *= np.clip(t / 6, 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
beds['C'] = np.stack([drone + 0.35 * chord, drone * 0.95 + 0.35 * chord], axis=1)

v_rms = rms(voice[voice.any(axis=1)])
for name, bed in beds.items():
    bed = bed[:total] * env(total, 1.2, 1.0)
    bed *= v_rms * 10 ** (-16 / 20) / rms(bed)
    mix = voice + bed + fx
    mix *= 0.89 / np.max(np.abs(mix))
    mix *= env(total, 0.05, 0.6)
    sf.write(RUN + f'look2/music-{name}.wav', mix, SR)
    print(name, 'ok')
