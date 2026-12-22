"""Copy the rendered Crew files voices into audio/crew.
Snippy and TerraByte go through Brian's Reaper chains (TerraByte raised 2 semitones first, as in
the podcast), Belle gets atempo 1.10 like her other API clips. Everything is matched for loudness.
Doctor Barb's line is cut from her podcast recording, path given as the first argument."""
import glob, os, re, subprocess, sys, time
R = "C:/nbs/kc"; OUT = R + "/audio/crew"; CH = R + "/voice/listen/incinerator/work"
WORK = R + "/voice/listen/crew/_work"
TARGET = -18.0
os.makedirs(OUT, exist_ok=True); os.makedirs(WORK, exist_ok=True)
def ff(*a): subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *a], check=True)
def lufs(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128=peak=sample", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = r[r.rindex("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", s).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+)", s).group(1))
def reaper(src, chain):
    out = f"{WORK}/rp_{int(time.time()*1000)}"; os.makedirs(out); lst = out + ".txt"
    w = lambda p: p.replace("/", "\\")
    open(lst, "w").write(f'{w(src)}\n<CONFIG\nFXCHAIN "{w(CH + "/" + chain)}"\nOUTPATH "{w(out)}"\nSRATE 44100\nNCH 1\n>\n')
    subprocess.run(["C:/Program Files/REAPER (x64)/reaper.exe", "-batchconvert", lst], check=True, timeout=60)
    return glob.glob(out + "/*")[0]
srcs = {re.match(r"(crew_[a-z]+_\w)_", os.path.basename(f)).group(1): f.replace("\\", "/")
        for f in glob.glob(R + "/voice/renders/crew_files/section_1/*/*_take_1.mp3")}
if len(sys.argv) > 1: srcs["crew_barb_q"] = sys.argv[1]
for cid, src in sorted(srcs.items()):
    tmp = WORK + "/tmp.wav"; af = []
    if cid == "crew_belle_q": af = ["-af", "atempo=1.10"]
    pre = []
    if cid == "crew_barb_q": pre = ["-ss", "17.80", "-t", "5.0"]; af = ["-af", "afade=t=in:d=0.03,afade=t=out:st=4.85:d=0.15"]
    if cid == "crew_terrabyte_q": af = ["-af", "rubberband=pitch=1.12246"]
    ff(*pre, "-i", src, *af, "-ac", "1", "-ar", "44100", tmp)
    inp = tmp
    if cid == "crew_snippy_q": inp = reaper(tmp, "snippy.RfxChain")
    if cid == "crew_terrabyte_q": inp = reaper(tmp, "robocop.RfxChain")
    i, peak = lufs(inp)
    gain = min(TARGET - i, 6 - peak)
    ff("-i", inp, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false", "-ac", "1", "-ar", "44100", "-b:a", "128k", f"{OUT}/{cid}.mp3")
print(len(srcs), "clips")
