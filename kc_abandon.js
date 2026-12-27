/* kc_abandon.js - Escape during a mission (Brian, 2026-12-19)
 * One rule for every mission and boss:
 *   - Escape in a run goes to that mission's setup screen.
 *   - The run is saved in the session log as unfinished (result "left") with
 *     the keys, accuracy and time so far. A teacher's report will read it.
 *   - It pays no Data Blocks, personal best or first clear, and takes none away.
 *   - A boss run counts as an attempt; the typing counts in the lifetime totals.
 * Not a run, so nothing is saved: the countdown, the engine timing check,
 * Launch Codes before its first Space, and a
 * crew member's quick reminder.
 * A run that is already won or over goes to its results instead, so Escape in
 * a victory speech never loses the win. Escape on a results screen goes to the
 * deck hub, as before.
 *
 * KC.input.escapeMission -> KC.mission.abortActiveMission -> KC.abandon.run.
 * A new mission needs an entry in `missions`:
 *   info(m)   the KC.economy.pay fields for the run so far. accuracy or wpm
 *             null means "not known yet".
 *   over(m)   optional: if the run is already decided, a function that shows
 *             its results; otherwise null.
 *   skip(m)   optional: true when there is no run to save.
 *   attempt(m) optional: counts a boss attempt that is not counted at the start.
 */

KC.abandon = {

    // Accuracy from right and asked; null when nothing has been asked yet.
    _pct: function(right, asked) { return asked > 0 ? 100 * Math.min(right, asked) / asked : null; },
    _since: function(t) { return t ? Date.now() - t : undefined; },
    _sincePerf: function(t) { return t ? performance.now() - t : undefined; },

    // The four stage bosses share their fields (kc_boss_options.js has the labels).
    _boss: function(name, stages, extraNames) {
        return {
            info: (m) => {
                const names = (extraNames ? extraNames(m) : []).concat(KC.bossOptions.pay(m.opt).names);
                return { id: m.id, name: name, level: names.length ? names.join(" + ") : undefined,
                    keys: m.keys, errors: m.errors, durationMs: KC.abandon._since(m.startTime), missed: m.missMap || m.symMiss || m.capMiss };
            },
            over: (m) => {
                const last = m.stageIdx >= GAME_DATA[stages].length - 1;
                // v3.158.0: "CLEARED" is also the moment of "Go!", so something must be done.
                return ((m.state === "CLEARED" && last && m.done > 0) || (m.state === "BRIEFING" && m.won === true)) ? () => m._finish() : null;
            }
        };
    },

    missions: {},

    _find: function() {
        const h = KC.mission.activeHandler;
        if (!h) return null;
        if (h === KC.mission_launch) return { key: "launch", m: h, def: this.missions.launch };
        const key = Object.keys(this.missions).find(k => KC.handlers[k] === h);
        if (!key) return null;
        return { key: key, m: KC.mission[key] || h, def: this.missions[key] };
    },

    // The four missions on the shared setup screen (kc_mission_core.js).
    _shared: function(level, keys, errors, startTime, missed) {
        const lesson = KC.state.activeLesson || {};
        return { id: lesson.id, name: lesson.name, level: level, keySet: KC.mission.regionName(),
            keys: keys, errors: errors, durationMs: this._since(startTime), missed: missed };
    },

    // The run is over and its report is on the way: Escape waits for it.
    busy: function() {
        const f = this._find();
        return !!(f && f.def.busy && f.def.busy(f.m));
    },

    run: function() {
        const f = this._find();
        if (!f) { KC.input.flush(); KC.mission.activeHandler = null; KC.hub.enterHub(); return; }
        const m = f.m, def = f.def;

        if (m.state === "COMPLETE" || m.state === "FINISHING") { KC.input.flush(); m.exitToHub(); return; }   // results screen
        const results = def.over ? def.over(m) : null;
        if (results) { KC.input.flush(); results(); return; }

        const skip = !!(def.skip && def.skip(m));
        const line = skip ? "" : this._save(def, m);
        KC.input.flush();                                     // after the save: it may read the line being typed
        if (KC.audio.playSynth) KC.audio.playSynth(18);       // power down

        if (line) KC.core.announceWithNext(line);
        if (def.quit) {
            def.quit(m);
            KC.mission.activeHandler = null;
            KC.state.status = "MISSION_START";
            const lesson = KC.state.activeLesson;
            KC.core.announceWithNext(`${lesson.name} Setup.`);
            KC.mission.renderMissionStart(lesson, false, true);   // the row only: no recorded intro again
        } else {
            m.replayFromResults();
        }
        if (line && KC.els.statusBar) KC.els.statusBar.textContent = line;   // sighted players
    },

    _save: function(def, m) {
        const info = def.info(m);
        info.result = "left";
        if (def.attempt) def.attempt(m);
        const pay = KC.economy.pay(info);
        const keys = Math.max(0, Math.round(info.typed || info.keys || 0));
        const bits = [];
        if (keys > 0) {
            bits.push(`${keys} ${keys === 1 ? "key" : "keys"}`);
            if (typeof pay.accuracy === "number") bits.push(`${pay.accuracy} percent accuracy`);
        }
        return `Unfinished run saved.${bits.length ? ` ${bits.join(", ")}.` : ""}${info.noPay ? "" : " Nothing earned."}`;
    }
};

KC.abandon.missions = {

    /* ---------------- shared setup screen ---------------- */
    reflex: {
        info: () => { const s = KC.state.stats; return KC.abandon._shared(KC.state.missionParams.difficulty, s.totalKeys, s.errors, s.startTime, s.missed); },
        quit: (m) => {
            m.isActive = false;
            m.clearHint();
            if (KC.state.instability) KC.state.instability.active = false;
            KC.audio.stopHazardLoop(0);
        }
    },
    stream: {
        busy: (m) => m.ending === true,
        info: () => { const s = KC.state.stats; return KC.abandon._shared(KC.state.missionParams.difficulty, s.totalKeys, s.errors, s.startTime, s.missed); },
        quit: (m) => m.stop()
    },
    race: {
        busy: (m) => !m.isActive,                              // Commander Keyboard's closing line
        info: (m) => Object.assign(KC.abandon._shared(KC.state.missionParams.difficulty, m.totalKeys, m.errors, m.startTime, m.missed),
            { id: (KC.state.activeLesson || {}).id || "D00-MISSION-RACE", name: "Keyboard Commander race" }),
        quit: (m) => {
            m.isActive = false;
            m.stopCoach();
            if (m.ckTimer) clearTimeout(m.ckTimer);
            m.ckTimer = null;
            (m.spellTimers || []).forEach(clearTimeout);
            m.spellTimers = [];
        }
    },
    launch: {
        skip: (m) => m.state === "WAITING",                    // Space has not started it yet
        // A broken chain is how a Sequence run ends, so it keeps its result.
        over: (m) => (m.isActive && m.chainBroken) ? () => m.endMission() : null,
        info: (m) => {
            if (!m.isSequence()) m.tally();                   // v3.198.0: the code being typed; adds it once
            return { id: m.id, name: "Launch Codes", level: m.isSequence() ? "sequence" : m.codeLength, keySet: m.zone,
                keys: m.totalKeys, errors: m.errors, durationMs: KC.abandon._since(m.startedAt) };
        },
        quit: (m) => {
            m.isActive = false;
            if (m.timerInterval) clearInterval(m.timerInterval);
            m.timerInterval = null;
            if (m.advanceTimer) clearTimeout(m.advanceTimer);
            m.advanceTimer = null;
            m.dictationId = (m.dictationId || 0) + 1;
        }
    },

    /* ---------------- missions with their own setup screen ---------------- */
    archive: {
        over: (m) => (m.state === "WORD_COMPLETE" && m.wordIndex >= m.vocab.length - 1) ? () => m._onArchiveComplete() : null,
        info: (m) => {
            const letters = m.vocab.slice(0, m.wordIndex).reduce((n, w) => n + w.word.length, 0) + m.letterIndex;
            return { id: m.id, name: "The Earth Archive", level: m.activeVolume || "all", keys: letters + m.totalMisses,
                errors: m.totalMisses, durationMs: KC.abandon._since(m.startedAt), noPay: true };
        }
    },
    acoustic: {
        over: (m) => (m.state === "REPAIRED" && m.msgIndex >= m.queue.length - 1) ? () => m._onComplete() : null,
        info: (m) => ({ id: m.id, name: "Acoustic Analysis", level: m.level, keys: 0, typed: m.keys,
            accuracy: KC.abandon._pct(m.firstTry, m.totalGaps + (m.state === "LISTENING" && m.gapMisses > 0 ? 1 : 0)), durationMs: KC.abandon._since(m.startTime) })
    },
    comms: {
        over: (m) => {
            if (!m.node || m.node.end !== true || m.node.reminder === true) return null;
            const o = m.node.outcome;
            return () => m._finish((o === "win" || o === "fail") ? o : "done");
        },
        skip: (m) => !m.conv || !!(m.node && m.node.reminder === true),
        attempt: (m) => { if (m.conv.kind === "boss") m.countTry(); },
        info: (m) => ({ id: m.conv.record || m.id, name: `Crew Comms: ${m.conv.name}`,
            level: [m.conv.id].concat(KC.bossOptions.pay(m.opt).names).join(" + "), keys: 0, typed: m.keys,
            accuracy: KC.abandon._pct(m.firstTry, m.answered + (m.misses > 0 && m.rightNode !== m.nodeId ? 1 : 0)), durationMs: KC.abandon._since(m.startTime) })
    },
    engine: {
        skip: (m) => m.calibrating === true,
        over: (m) => (m.state === "SUMMARY" && !m.calibrating && m.round >= m.totalRounds) ? () => m._finish() : null,
        info: (m) => {
            const T = m.totals;
            return { id: m.id, name: "Engine Tuning", level: m.cfg.mode + " " + m.level.n, keySet: m.cfg.keys, keys: T.notes,
                accuracy: KC.abandon._pct(T.perfect + T.good + T.ok, T.notes), durationMs: KC.abandon._since(m.startTime) };
        }
    },
    // v3.208.0: The Compost Run and False Alarms.
    terra: {
        skip: (m) => m.keys === 0,                             // nothing typed yet
        info: (m) => m._info()
    },
    // v3.210.0: the Away Missions. Leaving during a rescue's story keeps the finished run.
    away: {
        skip: (m) => m.answered === 0 || m.mode === "phones" || m.mode === "checkup",
        over: (m) => (m.state === "ENDING" || m.state === "AFTER") ? () => m._finish("") : null,
        info: (m) => m._info()
    },
    typetest: {
        info: (m) => {
            const s = m.stats(), missed = {};
            s.top.forEach(([k, n]) => { missed[k] = n; });
            const now = performance.now();
            const some = m.results.length > 0;                 // a line must be sent in before it can be marked
            return { id: m.id, name: "Typing Certification", level: m.level.id, keys: s.typedChars + m._typed().length, errors: s.errors,
                accuracy: some ? s.acc : null, wpm: some ? s.net : null,
                durationMs: m.typingMs + m._lineElapsed(now), missed: missed };
        }
    },
    shift: {
        over: (m) => (m.walkouts >= m.MAX_WALKOUTS) ? () => m._finish("Three walkouts. The shift is over.") : null,
        info: (m) => ({ id: m.id, name: "Shift Change", level: m.level.id, keys: m.keys, errors: m.keys - m.goodKeys,
            accuracy: KC.abandon._pct(m.capFirst, m.capTotal + m.extraCaps), durationMs: KC.abandon._sincePerf(m.firstKeyAt), missed: m.capMiss })
    },
    intercept: {
        info: (m) => ({ id: m.id, name: "Interception", level: m.level.id, keySet: m.speed && m.speed.id, keys: m.symFirst + m.misses,
            errors: m.misses, accuracy: KC.abandon._pct(m.symFirst, m.symFirst + m.misses),
            durationMs: KC.abandon._sincePerf(m.startedAt), missed: m.missMap })
    },
    safari: {
        over: (m) => {
            const answered = !m.exam && !m.cur && ((m.state === "CALLS" && m.deck && m.calls >= m.deck.length)
                || (m.state === "GUIDE" && m.gPhase === "quiz" && m.calls > 0 && !m.gQueue.length));
            return (m.allDone || answered) ? () => m._finish("complete") : null;
        },
        // The exam is a boss: its attempts are the saved rounds.
        attempt: (m) => {
            if (!m.exam || !KC.state.profile) return;
            const recs = KC.state.profile.mission_records = KC.state.profile.mission_records || {};
            recs[m.id] = Object.assign({}, recs[m.id], { rounds: m._getRecord().rounds + 1 });
        },
        info: (m) => {
            const calls = m.calls - (m.cur && !m.cur.teach ? 1 : 0);   // not the one still waiting for an answer
            const orders = m.done + m.byJunie;
            let acc = null;
            if (m.exam && m.exam.total > 0) acc = KC.abandon._pct(m.exam.pts, m.exam.total);
            else if (m.state === "CALLS" || m.state === "GUIDE") acc = KC.abandon._pct(m.firstTry, calls);
            else if (m.state === "ORDERS") acc = KC.abandon._pct(m.done, orders);
            return { id: m.id, name: m.exam ? "Shortcut Safari exam" : `Bridge station: ${m._title()}`, level: m.level.id,
                keySet: m.cfg.platform, keys: m.keys, accuracy: acc,
                durationMs: KC.abandon._sincePerf(m.startedAt) };
        }
    },

    /* ---------------- bosses (each counts its try at the start) ---------------- */
    incinerator: KC.abandon._boss("The Incinerator", "incinerator_stages"),
    core: KC.abandon._boss("The Core", "core_stages", (m) => [m.paceId]),
    virus: KC.abandon._boss("The Virus", "virus_stages"),
    advance: KC.abandon._boss("The Armada's Advance Guard", "advance_stages"),
    finalexam: {
        info: KC.abandon._boss("The Final Exam", "final_stages").info,
        over: (m) => (m.chairOn || m.sceneOnly) ? () => m._skipScene() : m.winning ? () => m._finish() : null,
        skip: (m) => m.chairOn || !!m.sceneOnly               // a scene is not a run
    }
};
