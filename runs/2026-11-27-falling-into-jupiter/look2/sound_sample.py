"""A sound sample for Biku (2026-11-28): the first 12 seconds of part 1 with sound you can hear.

Part 1's mix had its effects about 37 dB under the voice and its music about 27 dB under, so it
sounded like the voice alone. This sample puts a deep space drone and a slow rising chord under
the voice at about 14 dB below it, and places effects on the words loud enough to feel: a low
boom on "Jupiter has no ground", thunder on "thunderstorms", a metallic shimmer on "liquid metal",
falling rain on "rain", a long fall into silence on "never land", then the rocket's roar.

Run from audio/:  uv run python ../runs/2026-11-27-falling-into-jupiter/look2/sound_sample.py
"""
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, 'src')
from studio_audio.sfx import make  # noqa: E402

SR = 48000
RUN = '../runs/2026-11-27-falling-into-jupiter/'
voice, vsr = sf.read(RUN + 'part-1/audio/voice.wav')
# The voice is recorded at 24 kHz; bring it to 48 kHz so it plays at its own speed and pitch
# (written as it was, it played twice as fast).
if vsr != SR:
    from math import gcd
    from scipy.signal import resample_poly
    g = gcd(SR, vsr)
    voice = resample_poly(voice, SR // g, vsr // g, axis=0)
if voice.ndim == 1:
    voice = np.stack([voice, voice], axis=1)
LEN = 13.0
total = int(LEN * SR)
voice = voice[:total]
if len(voice) < total:
    voice = np.pad(voice, ((0, total - len(voice)), (0, 0)))


def env(n, a, b):
    e = np.ones(n)
    na, nb = int(a * SR), int(b * SR)
    if na:
        e[:na] = np.linspace(0, 1, na) ** 2
    if nb:
        e[n - nb:] = np.linspace(1, 0, nb) ** 2
    return e[:, None]


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)) + 1e-9)


t = np.arange(total) / SR
rng = np.random.default_rng(5)

# the drone of space: two low tones that beat slowly, a soft hiss on top
drone = 0.5 * np.sin(2 * np.pi * 41 * t) + 0.4 * np.sin(2 * np.pi * 61.5 * t + 1) + 0.25 * np.sin(2 * np.pi * 82.2 * t)
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)
hiss = np.convolve(rng.standard_normal(total), np.ones(400) / 400, mode='same') * 0.6
pad = np.stack([drone + hiss, drone * 0.95 + np.roll(hiss, 900)], axis=1)
# a slow chord rising in under the voice (minor, wondering)
chord = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([110, 130.8, 164.8, 220]))
chord *= np.clip(t / 6, 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
pad += np.stack([chord, chord], axis=1) * 0.35
pad *= env(total, 1.5, 1.0)

fx = np.zeros((total, 2))


def put(sound, at, gain_db):
    i = int(at * SR)
    n = min(len(sound), total - i)
    if n > 0:
        fx[i:i + n] += sound[:n] * (10 ** (gain_db / 20))


put(make('boom', None, 1), 0.25, 0)                           # "Jupiter has no ground."
put(make('thunder', None, 2), 3.95, 0)                        # "thunderstorms"
s = make('glint', None, 3)
put(s, 5.6, -2)                                               # "liquid metal": a shimmer
put(make('bloom', None, 4), 5.7, -4)
r = make('rain', 3.5, 5) * env(int(3.5 * SR) if len(make('rain', 3.5, 5)) >= int(3.5 * SR) else len(make('rain', 3.5, 5)), 0.4, 1.2)
put(r, 6.8, -3)                                               # "rain"
put(make('whoosh', None, 6), 9.3, 0)                          # "never land": the long fall
put(make('rise', None, 7), 9.0, -4)
# the rocket's roar after "So let's fall": low rumbling noise that swells
roar_n = int(2.6 * SR)
roar = np.convolve(rng.standard_normal(roar_n), np.ones(60) / 60, mode='same')
roar *= 0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(roar_n) / SR) ** 2
roar = np.stack([roar, roar], axis=1) * env(roar_n, 0.6, 0.8)
put(roar / rms(roar) * 0.1, 10.3, 0)

# levels: the bed about 14 dB under the voice, the effects up to about 6 dB under at their peaks
v_rms = rms(voice[voice.any(axis=1)])
pad *= v_rms * 10 ** (-14 / 20) / rms(pad)
fx *= (np.max(np.abs(voice)) * 10 ** (-4 / 20)) / (np.max(np.abs(fx)) + 1e-9)
mix = voice + pad + fx
mix *= 0.89 / np.max(np.abs(mix))
mix *= env(total, 0.05, 0.6)
sf.write(RUN + 'look2/sound-sample.wav', mix, SR)
print('ok', round(20 * np.log10(rms(pad) / v_rms), 1), 'dB bed under voice')
