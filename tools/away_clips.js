// away_clips.js - writes every Away Missions clip as JSON: { id: { voice, text } }
//   node tools/away_clips.js out.json
const fs = require("fs"), path = require("path"), vm = require("vm");
const box = { GAME_DATA: { arcade: [{ items: [] }, { items: [] }, { items: [] }], part2_scenes: { warp_jump: { steps: [{}, {}, {}] } } }, KC: { part2: { _build() {} } } };
vm.createContext(box);
try { vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "kc_away_data.js"), "utf8"), box); }
catch (err) { if (!box.GAME_DATA.away || !box.GAME_DATA.away.clips) throw err; }      // the scenes at the end of the file need the whole game
const clips = box.GAME_DATA.away.clips();
fs.writeFileSync(process.argv[2], JSON.stringify(clips));
console.log(Object.keys(clips).length + " clips, " + Object.values(clips).reduce((n, c) => n + c.text.length, 0) + " characters");
