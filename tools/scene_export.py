"""Copy rendered cut scene voices into the game.
Dialogue: voice/renders/kc_scenes/section_1/<id>_<tag>/..._take_1.mp3 -> audio/scenes/<id>.mp3
Belle:    voice/renders/kc_scenes_belle/section_1/<id>_belle/... -> audio/mg_archive/<id>.mp3
Snippy goes through Brian's Reaper Snippy chain first; Belle API clips get atempo 1.10
like every other API Belle clip. Everything is peak-normalised to -1.5 dB, mono 44.1 kHz 128k.
Existing outputs are skipped unless --force. Listen copies go to voice/listen/scenes/."""
import glob, os, re, shutil, subprocess, sys
ROOT = "C:/nbs/kc"
REAPER = "C:/Program Files/REAPER (x64)/reaper.exe"
CHAIN = ROOT + "/voice/listen/incinerator/work/snippy.RfxChain"
WORK = ROOT + "/voice/listen/scenes/_work"
force = "--force" in sys.argv
os.makedirs(WORK, exist_ok=True)

def peak(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"max_volume: (-?[\d.]+) dB", r.stderr)
    return float(m.group(1)) if m else 0.0

def ff(args):
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"] + args, check=True)

jobs = []  # (src, id, tag, dest)
for f in sorted(glob.glob(ROOT + "/voice/renders/kc_scenes/section_1/*/*_take_1.mp3")):
    m = re.match(r"(.+)_([a-z]+)_take_1\.mp3$", os.path.basename(f))
    jobs.append((f, m.group(1), m.group(2), f"{ROOT}/audio/scenes/{m.group(1)}.mp3"))
for f in sorted(glob.glob(ROOT + "/voice/renders/kc_scenes_belle/section_1/*/*_take_1.mp3")):
    cid = re.sub(r"_belle_take_1\.mp3$", "", os.path.basename(f))
    jobs.append((f, cid, "belle", f"{ROOT}/audio/mg_archive/{cid}.mp3"))
jobs = [j for j in jobs if force or not os.path.exists(j[3])]
os.makedirs(ROOT + "/audio/scenes", exist_ok=True)

# Snippy: one Reaper batch for all her lines.
snip = [j for j in jobs if j[2] == "snippy"]
processed = {}
if snip:
    import time
    out = WORK + "/snip_out_" + str(int(time.time()))
    os.makedirs(out)
    lst = WORK + "/snip_list.txt"
    with open(lst, "w") as fh:
        for j in snip: fh.write(j[0].replace("/", "\\") + "\n")
        fh.write(f'<CONFIG\nFXCHAIN "{CHAIN.replace("/", chr(92))}"\nOUTPATH "{out.replace("/", chr(92))}"\nSRATE 44100\nNCH 1\n>\n')
    subprocess.run([REAPER, "-batchconvert", lst], check=True)
    for j in snip:
        stem = os.path.splitext(os.path.basename(j[0]))[0]
        cands = glob.glob(f"{out}/{stem}*")
        if not cands: sys.exit("Reaper made no output for " + stem)
        processed[j[1]] = cands[0]

n = 0
for src, cid, tag, dest in jobs:
    inp = processed.get(cid, src)
    tmp = WORK + "/_tmp.wav"
    af = ["-af", "atempo=1.10"] if tag == "belle" else []
    ff(["-i", inp] + af + ["-ac", "1", "-ar", "44100", tmp])
    gain = -1.5 - peak(tmp)
    ff(["-i", tmp, "-af", f"volume={gain:.2f}dB", "-ac", "1", "-ar", "44100", "-b:a", "128k", dest])
    lst = f"{ROOT}/voice/listen/scenes/{'belle' if tag == 'belle' else cid.split('_')[0]}"
    os.makedirs(lst, exist_ok=True)
    shutil.copy(dest, f"{lst}/{cid}.mp3")
    n += 1
print("exported", n, "snippy via reaper", len(snip))
