/* kc_boss_options.js - v3.151.1
 *
 * Harder options for the older bosses (Brian, 2026-12-19): The Incinerator,
 * The Core and Lieutenant Deiter; The Advance Guard since v3.153.0. Each is a row on the setup screen worth 10
 * extra store vouchers for a win. The easier choice comes first and is the
 * default. Same wording and keys as The Virus (GAME_DATA.virus_options).
 * Saved as profile.settings[boss][option]. The Core's Number pace row
 * (v3.147.0) keeps its own code and is added in by the mission.
 */

window.KC = window.KC || {};
window.GAME_DATA = window.GAME_DATA || {};

// v3.159.0 (Brian): each boss has its own voice row, and no longer borrows the one
// chosen in Interception or Shift Change. `plain` rows pay nothing.
GAME_DATA.boss_voice = { name: "Target voice", plain: true, choices: [
    { id: "belle",  name: "Belle",         bonus: 0, text: "she names the keys and symbols" },
    { id: "amelia", name: "Amelia",        bonus: 0, text: "she names the keys and symbols" },
    { id: "reader", name: "Screen reader", bonus: 0, text: "it names the keys and symbols" } ] };

GAME_DATA.boss_options = {
    incinerator: {
        speed: { name: "Fire speed", choices: [
            { id: "steady", name: "Steady", bonus: 0,  text: "the normal speed", rise: 1, window: 1, drop: 1 },
            { id: "fast",   name: "Fast",   bonus: 10, text: "heat climbs faster, and the letters come sooner", label: "Fast fire", rise: 1.5, window: 0.85, drop: 0.75 } ] },
        chance: { name: "One chance", choices: [
            { id: "off", name: "Off", bonus: 0,  text: "a meltdown restarts only that stage" },
            { id: "on",  name: "On",  bonus: 10, text: "a meltdown sends you back to stage 1", label: "One chance" } ] }
    },
    core: {
        swarm: { name: "Swarm speed", choices: [
            { id: "steady", name: "Steady", bonus: 0,  text: "the normal speed", drop: 1 },
            { id: "fast",   name: "Fast",   bonus: 10, text: "the glitches in stage 2 come sooner", label: "Fast swarm", drop: 0.65 } ] },
        once: { name: "Codes read once", choices: [
            { id: "off", name: "Off", bonus: 0,  text: "Space and Slash repeat a code" },
            { id: "on",  name: "On",  bonus: 10, text: "Belle reads each code once, and no key repeats it", label: "Codes read once" } ] }
    },
    deiter: {
        strikes: { name: "Deiter's strikes", choices: [
            { id: "three", name: "Three", bonus: 0,  text: "the third wrong answer ends it", strikes: 3 },
            { id: "one",   name: "One",   bonus: 10, text: "the first wrong answer ends it", label: "One strike", strikes: 1 } ] },
        timer: { name: "Deiter's answer timer", choices: [
            { id: "off", name: "Off", bonus: 0,  text: "take as long as you like", seconds: 0 },
            { id: "on",  name: "On",  bonus: 10, text: "you have 10 seconds to answer each question", label: "Answer timer", seconds: 10 } ] }
    },
    advance: {
        voice: GAME_DATA.boss_voice,
        speed: { name: "Upgrade speed", choices: [
            { id: "steady", name: "Steady", bonus: 0,  text: "the normal speed", rise: 1, window: 1 },
            { id: "fast",   name: "Fast",   bonus: 10, text: "the upgrades rise faster, and you have less time for each symbol", label: "Fast upgrades", rise: 1.5, window: 0.85 } ] },
        keyhelp: { name: "Key by key help", choices: [
            { id: "on",  name: "On",  bonus: 0,  text: "in stage 3 you hear each order, then each key as you type" },
            { id: "off", name: "Off", bonus: 10, text: "in stage 3 you hear each order once, and no key by key help. Space still repeats it", label: "Key by key help off" } ] },
        chance: { name: "One chance", choices: [
            { id: "off", name: "Off", bonus: 0,  text: "at 100 percent only that stage starts again" },
            { id: "on",  name: "On",  bonus: 10, text: "at 100 percent you go back to stage 1", label: "One chance" } ] }
    },
    finalexam: {
        voice: GAME_DATA.boss_voice,
        speed: { name: "Shutdown speed", choices: [
            { id: "steady", name: "Steady", bonus: 0,  text: "the normal speed", rise: 1, window: 1 },
            { id: "fast",   name: "Fast",   bonus: 10, text: "the shutdown rises faster, and you have less time for each key", label: "Fast shutdown", rise: 1.5, window: 0.85 } ] },
        hints: { name: "Key hints", choices: [
            { id: "on",  name: "On",  bonus: 0,  text: "after a miss you hear where the right key is" },
            { id: "off", name: "Off", bonus: 10, text: "a miss only buzzes. Tab still tells you where the key is", label: "Key hints off" } ] },
        chance: { name: "One chance", choices: [
            { id: "off", name: "Off", bonus: 0,  text: "at 100 percent you go back to the stage or the sentence you were on" },
            { id: "on",  name: "On",  bonus: 10, text: "at 100 percent you go back to the Garbage Deck", label: "One chance" } ] }
    }
};

KC.bossOptions = {
    find: function(boss, row) {
        const all = GAME_DATA.boss_options[boss];
        return (all && Object.prototype.hasOwnProperty.call(all, row)) ? all[row] : null;
    },

    // The chosen setting of one option; the first (easier) when none is saved.
    saved: function(boss, row) {
        const st = (KC.state && KC.state.profile && KC.state.profile.settings) || {};
        const s = st[boss] || {};
        const list = this.find(boss, row).choices;
        const pv = this.find(boss, row).plain ? String(st.preferred_voice || "").toLowerCase() : "";
        return list.find(c => c.id === s[row]) || list.find(c => c.id === pv) || list[0];
    },

    // Every option's choice, for a mission's init: { speed: {...}, ... }.
    all: function(boss) {
        const out = {};
        Object.keys(GAME_DATA.boss_options[boss] || {}).forEach(k => { out[k] = this.saved(boss, k); });
        return out;
    },

    // spoken: with the choice's number, "Fire speed: Steady, 1 of 2" (v3.180.0, Brian).
    rowText: function(boss, row, spoken) {
        return this.describe(this.find(boss, row), this.saved(boss, row), spoken);
    },

    describe: function(o, c, spoken) {
        const name = `${o.name}: ${c.name}${spoken ? `, ${o.choices.indexOf(c) + 1} of ${o.choices.length}` : ""}`;
        if (o.plain) return `${name}. ${c.text[0].toUpperCase()}${c.text.slice(1)}. Left and Right change it`;
        return `${name}, ${c.bonus ? `plus ${c.bonus} store vouchers for a win` : "no extra vouchers"}. ${c.text[0].toUpperCase()}${c.text.slice(1)}. Left and Right change it`;
    },

    change: function(boss, row, dir) {
        const list = this.find(boss, row).choices;
        const i = list.indexOf(this.saved(boss, row));
        const s = KC.state.profile.settings = KC.state.profile.settings || {};
        s[boss] = Object.assign({}, s[boss], { [row]: list[(i + dir + list.length) % list.length].id });
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    // What the chosen options pay: { extra, names, text, tail }. `more` adds
    // { bonus, label } pairs from outside the table.
    pay: function(opt, more) {
        const hard = Object.keys(opt || {}).map(k => opt[k]).concat(more || []).filter(c => c.bonus > 0);
        const names = hard.map(c => c.label);
        const extra = hard.reduce((sum, c) => sum + c.bonus, 0);
        const text = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] || "");
        return { extra: extra, names: names, text: text, tail: extra ? `, with ${extra} extra for ${text}` : "" };
    }
};
