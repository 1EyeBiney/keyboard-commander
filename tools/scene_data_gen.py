"""Build kc_scene_data.js from docs/story/cutscene_scripts_v1.md.
The tutorial changes (Part 1) and the five elevator rides (Part 2) become scene
player steps. A line whose recording is in audio/scenes/ plays the clip; any
other line is read by the screen reader until it is recorded."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
doc = open(os.path.join(ROOT, 'docs', 'story', 'cutscene_scripts_v1.md'), encoding='utf-8').read()
have = {os.path.splitext(f)[0] for f in os.listdir(os.path.join(ROOT, 'audio', 'scenes')) if f.endswith('.mp3')} \
    if os.path.isdir(os.path.join(ROOT, 'audio', 'scenes')) else set()

# Keys each ride teaches; Belle gives finger directions only for these.
NEW_KEYS = {1: 'qwertyuiop', 2: 'zxcvbnm,.1234567890', 3: '', 4: '!@#$%^&*()?', 5: ''}
RIDES = {1: 'Up to the Crew Quarters Deck', 2: 'Up to the Engineering Deck', 3: 'Up to the Medbay Deck',
         4: 'Up to the Tactical Deck', 5: 'Up to the Bridge Deck'}
# Sound effects at the start of a ride step (Suno music cues are separate).
SOUNDS = {'cs1_s1': ['lift_close'], 'cs1_s4': ['lift_up'], 'cs1_s8': ['music_cut', 'intercom'], 'cs1_s9': ['lift_open', 'small_cheer'],
          'cs2_s1': ['lock_clunk'], 'cs2_s2': ['lift_fall'], 'cs2_s5': ['brakes'], 'cs2_s6': ['lift_grind', 'shriek'], 'cs2_s8': ['chime_purr'],
          'cs3_s1': ['lift_close'], 'cs3_s6': ['lift_open', 'waiting_room'],
          'cs4_s1': ['lift_close'], 'cs4_s7': ['broadcast'], 'cs4_s9': ['signal_fizzle', 'lift_open'],
          'cs5_s1': ['lift_smooth'], 'cs5_s3': ['intercom'], 'cs5_s6': ['lift_open']}
# v3.139.0 (Brian, Barb approved 16 December 2026): the picture shown from the step
# whose script names it, and on through the next steps until the next picture.
PICS = {
    'tut': {'1': 'locations/web/01_ship_exterior.jpg', '1b': 'locations/web/02_ship_cutaway.jpg',
            '2': 'locations/web/03_blast_door.jpg', '3': 'locations/web/04_garbage_deck.jpg',
            '4': 'scenes/web/01_ck_first_meeting.jpg'},
    1: {'1': 'locations/web/05_lift_interior.jpg', '2': 'locations/web/06_lift_polka.jpg', '3': 'scenes/web/11_crew_quarters_arrival.jpg'},
    2: {'1': 'locations/web/07_lift_shaft.jpg', '2': 'locations/web/08_lift_free_fall.jpg', '3': 'scenes/web/04_engineering_vger.jpg'},
    3: {'1': 'locations/web/09_lift_shouting.jpg', '2': 'scenes/web/05_medbay_didja.jpg', '3': 'locations/web/10_quarantine_door.jpg'},
    4: {'1': 'locations/web/11_lift_red_alert.jpg', '2': 'scenes/web/06_tactical_snippy.jpg'},
    5: {'1': 'scenes/web/07_lift_ck_bridge.jpg', '2': 'scenes/web/08_captain_bridge.jpg'},
    'lift': {'start': 'locations/web/05_lift_interior.jpg'},
}
# Where the script's picture line sits later than the moment it shows (ride, step): label.
PIC_AT = {(2, 6): '3'}
def pic_path(group, label):
    f = PICS.get(group, {}).get(label)
    return ('art/' + f) if f and os.path.exists(os.path.join(ROOT, 'art', f)) else None

TUT_IDS = {'D00-04': 'tut_d0004', 'D00-05': 'tut_d0005', 'D00-04b': 'tut_d0004b', 'D00-19': 'tut_d0019', 'D00-27': 'tut_d0027', 'D00-28': 'tut_d0028'}

def clean_text(t):
    return re.sub(r'\s+', ' ', re.sub(r'\([^)]*\)', '', t)).strip()

def parse_block(block, prefix):
    """One step's markdown -> dict(lines, after, sequence, guide, prompt, desc)."""
    st = {'lines': [], 'after': [], 'sequence': None, 'guide': False, 'prompt': None, 'desc': [], 'loop': None, 'ambient': None, 'pic': None}
    n = 0; typed = False
    for raw in block.split('\n'):
        m = re.match(r'^> \*\*([^*]+):\*\* (.*)$', raw)
        if m:
            n += 1
            key = f'{prefix}_{n}'
            entry = {'who': m.group(1), 'text': clean_text(m.group(2)), 'keys': [key]}
            (st['after'] if typed else st['lines']).append(entry)
            continue
        m = re.match(r'^> \(Random each time.*?"\.\.\.(.*?)" and "\.\.\.(.*?)"\)', raw)
        if m:
            e = (st['after'] if typed else st['lines'])[-1]
            e['keys'] = [e['keys'][0] + s for s in 'abc']
            continue
        m = re.match(r'^Typed: `([^`]*)`(.*)$', raw)
        if m:
            st['sequence'] = m.group(1); st['guide'] = 'Belle helps' in m.group(2); typed = True
            continue
        m = re.match(r'^Loop: (\w+)', raw)
        if m: st['loop'] = m.group(1); continue
        m = re.match(r'^Ambient: (\w+)', raw)
        if m: st['ambient'] = m.group(1); continue
        m = re.match(r'^Prompt: (.*)$', raw)
        if m: st['prompt'] = m.group(1).strip(); continue
        m = re.match(r'^\*\*Picture ([^:]*):\*\* (.*)$', raw)
        if m: st['desc'].append(m.group(2).strip()); st['pic'] = m.group(1).strip()
    return st

def line_items(entries):
    out = []
    for i, e in enumerate(entries):
        keys = [k for k in e['keys'] if k in have]
        item = {'clips': keys, 'text': f"{e['who']}: {e['text']}", 'who': e['who']}
        # v3.133.0 (Brian): a line that follows one cut off mid-sentence is an interruption: no pause.
        if i and re.search(r'[A-Za-z]$', entries[i - 1]['text']): item['cut'] = True
        out.append(item)
    return out

def to_step(st, name):
    step = {'name': name}
    allx = st['lines'] + st['after']
    step['briefing'] = '\n\n'.join(f"{e['who']}: {e['text']}" for e in st['lines']) or name
    if st['lines']: step['lines'] = line_items(st['lines'])
    if st['after']: step['after_lines'] = line_items(st['after'])
    if st['sequence']:
        step['sequence'] = st['sequence']
        step['briefing_prompt'] = 'Type it now.'
        if st['guide']: step['guide'] = 'belle'
    else:
        step['briefing_prompt'] = st['prompt'] or 'Press Enter to continue.'
    if st['desc']: step['image_desc'] = ' '.join(st['desc'])
    if st['loop'] and (st['loop'] in ('stop', 'spacebattle', 'spacewonder') or os.path.exists(os.path.join(ROOT, 'audio', 'scenes', 'music', st['loop'] + '.mp3'))):
        step['loop'] = st['loop']
    if st['ambient'] and (st['ambient'] == 'stop' or os.path.exists(os.path.join(ROOT, 'audio', 'scenes', 'sfx', st['ambient'] + '.mp3'))):
        step['ambient'] = st['ambient']
    return step

part1 = doc[doc.index('## Part 1'):doc.index('## Part 2')]
part2 = doc[doc.index('## Part 2'):doc.index('## Length and cost')]

tut = {}
for blk in re.split(r'\n(?=### )', part1):
    m = re.match(r'### (?:New )?[Ss]tep (D00-\d+b?), ([^(]+)', blk)
    if not m: continue
    lid = m.group(1)
    st = parse_block(blk, TUT_IDS[lid])
    tut[lid] = to_step(st, m.group(2).strip())
    if st['pic'] and pic_path('tut', st['pic']): tut[lid]['image'] = pic_path('tut', st['pic'])

rides = {}
for blk in re.split(r'\n(?=### Scene )', part2):
    m = re.match(r'### Scene (\d)', blk)
    if not m: continue
    d = int(m.group(1)); steps = []
    for sb in re.split(r'\n(?=\*\*Step \d+)', blk)[1:]:
        sm = re.match(r'\*\*Step (\d+)(?:, ([^*(]+))?', sb)
        title = (sm.group(2) or '').strip().rstrip(',').strip()
        st = parse_block(sb, f'cs{d}_s{sm.group(1)}')
        step = to_step(st, (title[0].upper() + title[1:]) if title and title != 'typed' else ('Your turn' if st['sequence'] else f'Step {sm.group(1)}'))
        if step.get('guide'): step['guide_keys'] = NEW_KEYS[d]
        snd = [f'sfx_{x}' for x in SOUNDS.get(f'cs{d}_s{sm.group(1)}', [])
               if os.path.exists(os.path.join(ROOT, 'audio', 'scenes', 'sfx', f'sfx_{x}.mp3'))]
        if snd: step['sounds'] = snd
        lab = PIC_AT.get((d, int(sm.group(1))), st['pic'])
        cur_pic = pic_path(d, lab) if lab else (steps[-1].get('image') if steps else pic_path('lift', 'start'))
        if cur_pic: step['image'] = cur_pic
        steps.append(step)
    rides[d] = {'title': f'Elevator: {RIDES[d]}', 'belle_intro': True, 'steps': steps}
    # v3.132.0 (Brian): the tutorial's lock sound plays just before Deiter says he locked the lift.
    if d == 1 and os.path.exists(os.path.join(ROOT, 'audio', 'scenes', 'sfx', 'sfx_lock_reset.mp3')):
        for stp in steps:
            for li, ln in enumerate(stp.get('lines', [])):
                if ln['text'].startswith('Deiter: And I have locked'):
                    stp['lines'].insert(li, {'clips': ['sfx_lock_reset'], 'text': '', 'who': 'sfx'}); break

bank = {k: f'audio/scenes/{k}.mp3' for k in sorted(have)}
sfxdir = os.path.join(ROOT, 'audio', 'scenes', 'sfx')
if os.path.isdir(sfxdir):
    bank.update({f[:-4]: f'audio/scenes/sfx/{f}' for f in sorted(os.listdir(sfxdir)) if f.endswith('.mp3')})
musdir = os.path.join(ROOT, 'audio', 'scenes', 'music')
if os.path.isdir(musdir):
    bank.update({f[:-4]: f'audio/scenes/music/{f}' for f in sorted(os.listdir(musdir)) if f.endswith('.mp3')})
# v3.143.0: every clip path carries a short fingerprint of the file, so a browser never
# keeps an old copy after a clip is re-recorded or its level is changed.
import hashlib
def _fp(rel):
    try:
        with open(os.path.join(ROOT, rel), 'rb') as fh: return hashlib.md5(fh.read()).hexdigest()[:8]
    except OSError: return ''
bank = {k: (v + '?v=' + _fp(v)) if _fp(v) else v for k, v in bank.items()}
js = ['/* kc_scene_data.js - generated by tools/scene_data_gen.py from',
      ' * docs/story/cutscene_scripts_v1.md. Do not edit by hand; edit the script and rerun. */',
      'Object.assign(GAME_DATA.audio_bank, ' + json.dumps(bank, indent=1) + ');',
      'Object.assign(GAME_DATA.audio_bank, {',
      '  "belle_patch_in_snu": "audio/mg_archive/belle_patch_in_snu.mp3",',
      '  "belle_capital_snu": "audio/mg_archive/belle_capital_snu.mp3",',
      '  "belle_press_now_snu": "audio/mg_archive/belle_press_now_snu.mp3"',
      '});']
# Belle guide clips that exist on disk
g = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'audio', 'mg_archive'))
           if re.match(r'guide_(period|comma|\d|exclamation|at|hash|dollar|percent|caret|ampersand|asterisk|open_paren|close_paren|question|shift_left|shift_right)_snu\.mp3$', f))
js.append('Object.assign(GAME_DATA.audio_bank, ' + json.dumps({k: f'audio/mg_archive/{k}.mp3' for k in g}, indent=1) + ');')
for d, sc in rides.items():
    js.append(f'GAME_DATA.scenes.ride_{d} = ' + json.dumps(sc, indent=1, ensure_ascii=False) + ';')
js.append('(function () {')
js.append('  const L = GAME_DATA.lessons, T = ' + json.dumps(tut, indent=1, ensure_ascii=False) + ';')
js.append('''  ["D00-04", "D00-19", "D00-27"].forEach(id => {
    const o = L[id]; if (!o) return;
    o.briefing = T[id].briefing; o.lines = T[id].lines; o.rank = "Cadet";
    if (T[id].image) o.image = T[id].image;
    if (id === "D00-27") o.briefing_prompt = "Press Enter to continue.";
  });
  if (L["D00-05"] && T["D00-05"]) {
    L["D00-05"].lines = [{ clips: ["audio/d00_tu_mix_01.mp3"], text: L["D00-05"].briefing, who: "mix" }].concat(T["D00-05"].lines);
    L["D00-05"].briefing += "\\n\\n" + T["D00-05"].briefing;
    L["D00-05"].image = "art/scenes/web/03_snippy_garbage_deck.jpg";
  }
  // v3.124.0 (Brian): the blast doors open after "Blast doors opening".
  if (L["D00-27"] && L["D00-27"].lines && GAME_DATA.audio_bank.sfx_blast_door)
    L["D00-27"].lines.splice(1, 0, { clips: ["sfx_blast_door"], text: "", who: "sfx" });
  L["D00-04b"] = Object.assign({ id: "D00-04b", type: "tutorial", rank: "Cadet" }, T["D00-04b"]);
  L["D00-28"] = Object.assign({ id: "D00-28", type: "tutorial", rank: "Cadet" }, T["D00-28"]);
  const s = GAME_DATA.scenes.tutorial.steps;
  if (s.indexOf("D00-04b") < 0) s.splice(s.indexOf("D00-04") + 1, 0, "D00-04b");
  if (s.indexOf("D00-28") < 0) s.push("D00-28");
  // v3.139.0: a tutorial picture stays up through the steps after it, until the next one.
  let pic = null;
  s.forEach(id => { const o = L[id]; if (!o) return; if (o.image) pic = o.image; else if (pic) o.image = pic; });
})();''')
open(os.path.join(ROOT, 'kc_scene_data.js'), 'w', encoding='utf-8').write('\n'.join(js) + '\n')
print('rides', {d: len(sc['steps']) for d, sc in rides.items()}, 'tutorial', list(tut), 'clips', len(bank), 'guides', len(g))
