"""away_encode.py - trims silence, evens out the loudness and makes small mono MP3s.
   python tools/away_encode.py <wav folder> <mp3 folder>
Every clip ends up at the same speech level, so the game can set how loud one
voice is against another exactly."""
import subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np

RATE, LEVEL = 32000, 0.09                 # speech level (RMS of the loud parts)
src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def tidy(a):
    n = RATE // 100
    r = np.sqrt((a[:len(a) // n * n].reshape(-1, n) ** 2).mean(1))
    loud = np.where(r > r.max() * 0.03)[0]
    a = a[max(0, loud[0] - 2) * n:(loud[-1] + 5) * n]
    a *= LEVEL / np.sqrt((r[r > r.max() * 0.1] ** 2).mean())
    return np.tanh(a / 0.9) * 0.9 if np.abs(a).max() > 0.9 else a

def save(a, name):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-i", "-", "-b:a", "48k", "-map_metadata", "-1", str(dst / f"{name}.mp3")], input=a.astype(np.float32).tobytes(), check=True)

files = sorted(p for p in src.glob("*.wav") if not p.stem.startswith("babble_"))
with ThreadPoolExecutor(6) as ex:
    list(ex.map(lambda p: save(tidy(load(p)), p.stem), files))

# The Checkup's crowd: four people talking at once, as one 8 second loop.
b = [tidy(load(p)) for p in sorted(src.glob("babble_*.wav"))]
if b:
    n = RATE * 8
    mix = sum(np.resize(x, n * 2)[k * RATE // 2:k * RATE // 2 + n] for k, x in enumerate(b * 2))
    save(mix * LEVEL / np.sqrt((mix ** 2).mean()), "babble")
print(len(files), "clips,", round(sum(p.stat().st_size for p in dst.glob("*.mp3")) / 1e6, 2), "MB")
