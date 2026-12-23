"""Make a batch of pictures with the Gemini API.
  python tools/gemini_art.py docs/art/batch_08_stores.json art/batch8 [name ...]
Skips pictures already in the output folder. Each shot may have "refs", paths of approved pictures
used for style. The key is read from voice/gemini_key.txt (gitignored) and is never printed."""
import base64, concurrent.futures, json, os, sys, time, urllib.error, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = open(ROOT + "/voice/gemini_key.txt", encoding="utf-8-sig").read().strip()
MODEL = "gemini-nano-banana-3"
batch, out = json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2]
only = set(sys.argv[3:]); os.makedirs(out, exist_ok=True)
STYLE = "The attached pictures show the art style of this game. Match their line work, shading and colors. Do not copy their contents unless the description asks for it.\n\n"
def make(s):
    path = f"{out}/{s['name']}.jpg"
    if os.path.exists(path): return s["name"], "already there"
    parts = [{"type": "text", "text": (STYLE if s["refs"] else "") + s["prompt"]}]
    for r in s["refs"]:
        parts.append({"type": "image", "mime_type": "image/jpeg", "data": base64.b64encode(open(f"{ROOT}/{r}", "rb").read()).decode()})
    body = json.dumps({"model": MODEL, "input": parts, "response_format": {"type": "image", "mime_type": "image/jpeg", "aspect_ratio": "16:9", "image_size": "2K"}}).encode()
    for attempt in range(3):
        try:
            q = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", body, {"x-goog-api-key": KEY, "Content-Type": "application/json", "Api-Revision": "2026-05-20"})
            r = json.load(urllib.request.urlopen(q, timeout=180))
            imgs = []
            def walk(x):
                if isinstance(x, dict):
                    if x.get("type") == "image" and x.get("data"): imgs.append(x["data"])
                    for v in x.values(): walk(v)
                elif isinstance(x, list):
                    for v in x: walk(v)
            walk({k: v for k, v in r.items() if k != "input"})
            if not imgs: return s["name"], "no picture: " + json.dumps(r)[:300]
            open(path, "wb").write(base64.b64decode(imgs[-1])); return s["name"], "made " + json.dumps(r.get("usage", {}))[:200]
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace").replace(KEY, "[KEY]")[:300]
            if e.code not in (429, 500, 503) or attempt == 2: return s["name"], f"error {e.code}: {msg}"
            time.sleep(8 * (attempt + 1))
        except Exception as e:                     # may have been charged, so no automatic retry
            return s["name"], f"failed: {type(e).__name__}"
shots = [s for s in batch["shots"] if not only or s["name"] in only]
with concurrent.futures.ThreadPoolExecutor(3) as x:
    for n, m in x.map(make, shots): print(n, "-", m, flush=True)
