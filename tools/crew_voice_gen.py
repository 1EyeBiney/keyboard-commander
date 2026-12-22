"""Build the labs_pipe cast and script for the Crew files (kc_crew.js).
Hope reads each bio; every character speaks their own line. Ids:
crew_<id>_0 = the list line, crew_<id>_1.. = bio parts, crew_<id>_q = the character's line.
Doctor Barb is a real person: her line comes from podcast audio and is never rendered."""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
crew = json.loads(subprocess.run(["node", "-e",
    "global.KC={};eval(require('fs').readFileSync('kc_crew.js','utf8'));console.log(JSON.stringify(KC.crew.list))"],
    cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout)
WHO = {"amelia": "AMELIA", "ck": "CK", "snippy": "SNIPPY", "belle": "BELLE", "junie": "JUNIE", "jerry": "JERRY",
       "deiter": "DEITER", "vger": "VGER", "fluffernaut": "VGER", "didja": "DIDJA", "captain": "CAPTAIN",
       "terrabyte": "TERRA", "jacques": "JACQUES"}
# Delivery tags for eleven_v3 voices only (multilingual v2 speaks them aloud).
TAG = {"amelia": "[proud] ", "snippy": "[dry] ", "belle": "[warm] ", "junie": "[dreamy] ", "jerry": "[grandly] ",
       "deiter": "[deadpan] ", "vger": "[solemn] ", "fluffernaut": "[calm] ", "terrabyte": "[urgently] ", "jacques": "[boasting] "}
cast = json.load(open(ROOT + "/voice/casts/kc_opening.json", encoding="utf-8"))
cast["cast_name"] = "kc_crew_files"
cast["_comment"] = "Crew files bios (Archive): Hope reads, each character speaks one line. Built by tools/crew_voice_gen.py."
cast["characters"].update({
    "HOPE": {"name": "Hope (soothing narrator)", "voice_id": "iCrDUkL56s3C8sCRl7wb"},
    "CAPTAIN": {"name": "The Captain", "voice_id": "kOb2h3PIDanE46lLTFCu", "model": "eleven_multilingual_v2"},
    "TERRA": {"name": "TerraByte the first", "voice_id": "hYz2tGilB9fGRiOliBxl"},
    "JACQUES": {"name": "Pirate 1 (Cap'n Jacques)", "voice_id": "ADHPRN4eesxWRRjGL92P"}})
out = ["@project: crew_files", "@section: 1", "@cast: casts/kc_crew_files.json",
       "@defaults: takes=1 keep=pick model=eleven_v3", "@continuity: off", ""]
n = 0
def add(who, cid, text):
    global n
    n += len(text)
    out.extend([f"[{who}] {{id={cid}}} {text}", ""])
for c in crew:
    for i, t in enumerate([c["line"]] + c["bio"]):
        add("HOPE", f"crew_{c['id']}_{i}", t)
    if c["id"] not in WHO: continue
    q = c["quote"].strip('"')
    if c["id"] == "fluffernaut": q = "He says you may stay. For now."   # his coo is a game sound
    add(WHO[c["id"]], f"crew_{c['id']}_q", TAG.get(c["id"], "") + q)
json.dump(cast, open(ROOT + "/voice/casts/kc_crew_files.json", "w", encoding="utf-8"), indent=2)
open(ROOT + "/voice/scripts/crew_files_01.txt", "w", encoding="utf-8").write("\n".join(out))
print("characters:", n)
