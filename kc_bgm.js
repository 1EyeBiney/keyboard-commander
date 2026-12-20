/* kc_bgm.js */
window.KC = window.KC || {};

KC.bgm = {
    audioA: new Audio(),
    audioB: new Audio(),
    activeAudio: null,
    volumeStages: [0.0, 0.05, 0.1, 0.2, 0.3, 0.4],
    currentVolumeIndex: 2, // Default to 0.1 (Volume 10)
    currentStyle: "default",
    crossfadeTimer: null,
    grabBag: [],
    isInitialized: false,

    playlists: {
        default: ["mu_default1", "mu_default2", "mu_default3", "mu_default4", "mu_default5", "mu_default6", "mu_default7", "mu_default8"],
        spaghetti: ["mu_spaghetti1", "mu_spaghetti2", "mu_spaghetti3", "mu_spaghetti4", "mu_spaghetti5", "mu_spaghetti6", "mu_spaghetti7", "mu_spaghetti8"],
        arcade: ["mu_arcade1", "mu_arcade2", "mu_arcade3", "mu_arcade4", "mu_arcade5", "mu_arcade6", "mu_arcade7", "mu_arcade8"],
        data: ["bmu_data1", "bmu_data2", "bmu_data3", "bmu_data4", "bmu_data5", "bmu_data6", "bmu_data7", "bmu_data8"],
        keyboard: ["bmu_keyboard1", "bmu_keyboard2", "bmu_keyboard3", "bmu_keyboard4", "bmu_keyboard5", "bmu_keyboard6", "bmu_keyboard7", "bmu_keyboard8"],
        systems: ["bmu_systems1", "bmu_systems2", "bmu_systems3", "bmu_systems4", "bmu_systems5", "bmu_systems6", "bmu_systems7", "bmu_systems8"],
        launch: ["bmu_launch1", "bmu_launch2", "bmu_launch3", "bmu_launch4", "bmu_launch5", "bmu_launch6", "bmu_launch7", "bmu_launch8"],
        bluegrass: ["mu_bluegrass1", "mu_bluegrass2", "mu_bluegrass3", "mu_bluegrass4", "mu_bluegrass5", "mu_bluegrass6", "mu_bluegrass7", "mu_bluegrass8"],
        // v3.140.0 (Brian): his eight space battle songs, a hub style and the Tactical Deck's music
        spacebattle: ["mu_spacebattle1", "mu_spacebattle2", "mu_spacebattle3", "mu_spacebattle4", "mu_spacebattle5", "mu_spacebattle6", "mu_spacebattle7", "mu_spacebattle8"],
        // v3.141.0 (Brian): his eight Orchestral Space Wonder songs, a hub style and the Bridge's music
        spacewonder: ["mu_spacewonder1", "mu_spacewonder2", "mu_spacewonder3", "mu_spacewonder4", "mu_spacewonder5", "mu_spacewonder6", "mu_spacewonder7", "mu_spacewonder8"],
        celestial: ["mu_celestial1", "mu_celestial2", "mu_celestial3", "mu_celestial4", "mu_celestial5", "mu_celestial6", "mu_celestial7", "mu_celestial8"],
        // v3.67.0: mission music made by Brian in Suno (docs/music/mission_music_plan.md)
        archive: ["bmu_archive1", "bmu_archive2", "bmu_archive3", "bmu_archive4"],
        comms: ["bmu_comms1", "bmu_comms2", "bmu_comms3", "bmu_comms4", "bmu_comms5", "bmu_comms6"],
        deiter: ["bmu_deiter1", "bmu_deiter2", "bmu_deiter3", "bmu_deiter4"],
        incinerator: ["bmu_incinerator1", "bmu_incinerator2", "bmu_incinerator3", "bmu_incinerator4", "bmu_incinerator5", "bmu_incinerator6"],
        sequence: ["bmu_sequence1", "bmu_sequence2", "bmu_sequence3", "bmu_sequence4"],
        // v3.81.0: Shift Change (Medbay), Brian's Suno set
        shift: ["bmu_shift1", "bmu_shift2", "bmu_shift3", "bmu_shift4", "bmu_shift5", "bmu_shift6"],
        // v3.95.0: Interception, Brian's cues from Chatbot Chronicles S2E2
        intercept: ["bmu_intercept1", "bmu_intercept2", "bmu_intercept3"]
    },

    // v3.67.0: mission styles are not hub choices, so cycleStyle skips them.
    missionOnly: ["archive", "comms", "deiter", "incinerator", "sequence", "shift", "intercept"],

    init: function() {
        this.activeAudio = this.audioA;
        
        // Wrap playNextTrack to preserve scope
        this._onTrackEnded = () => this.playNextTrack();
        
        this.audioA.addEventListener('ended', this._onTrackEnded);
        this.audioB.addEventListener('ended', this._onTrackEnded);
        this.isInitialized = true;
    },

    switchToStyle: function(style) {
        if (!this.playlists[style]) return;
        
        // Seamless check: If we are already playing this style, do nothing!
        if (this.currentStyle === style) return; 
        
        console.log("BGM Engine: Crossfading to style ->", style);
        this.currentStyle = style;
        this.grabBag = []; // v3.67.0: empty bag makes getNextTrack shuffle, so the first track varies
        this.playNextTrack(); // Triggers the crossfade to the new style
    },

    // v3.143.0 (Brian): the Bridge keeps its own music choice. It starts on Space Wonder,
    // and a style picked while on the Bridge is saved for the Bridge only.
    styleKey: function() {
        const p = KC.state.profile;
        return (p && p.currentDeck === 5) ? "bridge_bgm_style" : "bgm_style";
    },
    savedStyle: function() {
        const s = KC.state.profile && KC.state.profile.settings;
        const key = this.styleKey();
        if (s && s[key]) return s[key];
        return key === "bridge_bgm_style" ? "spacewonder" : "default";
    },
    saveStyle: function(style) {
        const s = KC.state.profile && KC.state.profile.settings;
        if (s) s[this.styleKey()] = style;
    },

    restoreStyle: function() {
        this.switchToStyle(this.savedStyle());
    },

    start: function(style = "default", vol = 10) {
        this.currentStyle = style;
        const volFloat = vol / 100;
        this.currentVolumeIndex = this.volumeStages.indexOf(volFloat);
        if (this.currentVolumeIndex === -1) this.currentVolumeIndex = 2;
        this.playNextTrack(true); 
    },

    getNextTrack: function() {
        if (this.grabBag.length === 0) {
            this.grabBag = [...this.playlists[this.currentStyle]];
            // Fisher-Yates Shuffle
            for (let i = this.grabBag.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.grabBag[i], this.grabBag[j]] = [this.grabBag[j], this.grabBag[i]];
            }
        }
        return this.grabBag.pop();
    },

    playNextTrack: function(isInitial = false) {
        if (KC.fanfare) KC.fanfare.musicStarts();   // v3.164.0: a fanfare gives way to new music
        const standbyAudio = this.activeAudio === this.audioA ? this.audioB : this.audioA;
        const previousAudio = this.activeAudio;
        const targetVolume = this.volumeStages[this.currentVolumeIndex];
        const nextTrack = this.getNextTrack();

        if (this.crossfadeTimer) {
            clearInterval(this.crossfadeTimer);
            this.crossfadeTimer = null;
        }
        // v3.162.0: a fade back in must not fight the crossfade over the same song.
        if (this.duckTimer && !this.ducked) { clearInterval(this.duckTimer); this.duckTimer = null; }

        previousAudio.removeEventListener('ended', this._onTrackEnded);
        standbyAudio.pause();
        standbyAudio.currentTime = 0;
        // v3.29.1: Smart path resolver for missing dictionary entries
        standbyAudio.src = (typeof GAME_DATA !== 'undefined' && GAME_DATA.audio_bank && GAME_DATA.audio_bank[nextTrack]) ? GAME_DATA.audio_bank[nextTrack] : "audio/music/" + nextTrack + ".mp3";
        standbyAudio.volume = 0;
        
        const playPromise = standbyAudio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch((error) => console.warn('Ambient playback blocked:', error));
        }

        const durationMs = 2000;
        const stepMs = 100;
        const totalSteps = durationMs / stepMs;
        let step = 0;
        const startVolume = previousAudio.paused ? 0 : previousAudio.volume;

        this.crossfadeTimer = setInterval(() => {
            step += 1;
            const progress = Math.min(step / totalSteps, 1);
            if (!isInitial) {
                previousAudio.volume = Math.max(0, startVolume * (1 - progress));
            }
            standbyAudio.volume = Math.min(targetVolume, targetVolume * progress);

            if (progress >= 1) {
                clearInterval(this.crossfadeTimer);
                this.crossfadeTimer = null;
                if (!isInitial) {
                    previousAudio.pause();
                    previousAudio.currentTime = 0;
                }
                previousAudio.volume = targetVolume;
                this.activeAudio = standbyAudio;
                this.activeAudio.removeEventListener('ended', this._onTrackEnded);
                this.activeAudio.addEventListener('ended', this._onTrackEnded);
            }
        }, stepMs);
    },

    // v3.66.0: fade the music out and pause it (on = true), or bring it
    // back (on = false). Engine Tuning makes its own beat, and a song that
    // is not locked to it would throw the player off.
    ducked: false,
    duckTimer: null,
    duck: function(on) {
        if (!this.isInitialized || !this.activeAudio) return;
        if (on === this.ducked) return;
        this.ducked = on;
        if (this.duckTimer) { clearInterval(this.duckTimer); this.duckTimer = null; }
        if (this.crossfadeTimer) { clearInterval(this.crossfadeTimer); this.crossfadeTimer = null; }
        const a = this.activeAudio;
        const other = (a === this.audioA) ? this.audioB : this.audioA;
        const target = this.volumeStages[this.currentVolumeIndex];
        const steps = 15;
        let step = 0;
        if (on) {
            other.pause();
            const from = a.volume;
            this.duckTimer = setInterval(() => {
                step += 1;
                a.volume = Math.max(0, from * (1 - step / steps));
                if (step >= steps) { clearInterval(this.duckTimer); this.duckTimer = null; a.pause(); }
            }, 100);
        } else {
            a.removeEventListener('ended', this._onTrackEnded);
            a.addEventListener('ended', this._onTrackEnded);
            a.volume = 0;
            const p = a.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
            this.duckTimer = setInterval(() => {
                step += 1;
                a.volume = Math.min(target, target * step / steps);
                if (step >= steps) { clearInterval(this.duckTimer); this.duckTimer = null; }
            }, 100);
        }
    },

    applyProfileSettings: function(profile) {
        if (!profile || !profile.settings) return;
        
        const wanted = this.savedStyle();   // v3.143.0
        let needsNewTrack = (this.currentStyle !== wanted);
        this.currentStyle = wanted;
        
        const volFloat = profile.settings.bgm_volume / 100;
        const newVolIndex = this.volumeStages.indexOf(volFloat);
        if (newVolIndex !== -1) this.currentVolumeIndex = newVolIndex;

        const targetVol = this.volumeStages[this.currentVolumeIndex];

        if (needsNewTrack) {
            this.grabBag = []; // Clear bag to force new style
            this.playNextTrack(); // Triggers crossfade
        } else {
            this.activeAudio.volume = targetVol; // Instantly apply volume
        }
    },

    cycleVolume: function() {
        this.currentVolumeIndex++;
        if (this.currentVolumeIndex >= this.volumeStages.length) this.currentVolumeIndex = 0;
        const targetVol = this.volumeStages[this.currentVolumeIndex];
        
        this.activeAudio.volume = targetVol;
        if (KC.fanfare) KC.fanfare.musicVolume();   // v3.164.0
        
        const displayVol = Math.round(targetVol * 100);
        if (KC.state.profile && KC.state.profile.settings) {
            KC.state.profile.settings.bgm_volume = displayVol;
            KC.core.saveProgress();
        }
        KC.core.announce(`Music Volume ${displayVol}`);
    },

    cycleStyle: function() {
        const styles = Object.keys(this.playlists).filter(s => this.missionOnly.indexOf(s) === -1);
        let idx = styles.indexOf(this.currentStyle);
        idx++;
        if (idx >= styles.length) idx = 0;
        this.currentStyle = styles[idx];
        
        if (KC.state.profile && KC.state.profile.settings) {
            this.saveStyle(this.currentStyle);   // v3.143.0
            KC.core.saveProgress();
        }
        
        const styleNames = { default: "Default", spaghetti: "Spaghetti Western", arcade: "Arcade", bluegrass: "Bluegrass", celestial: "Celestial", spacebattle: "Space Battle", spacewonder: "Space Wonder" };
        let styleName = styleNames[this.currentStyle] || this.currentStyle;
        KC.core.announce(`Music Style: ${styleName}`);
        
        this.grabBag = []; // Clear bag
        this.playNextTrack(); // Crossfade to new style
    },

    setVolume: function(displayVol) {
        // displayVol is on the 0-40 display scale: [0, 5, 10, 20, 30, 40]
        // Divide by 100 to map to the internal volumeStages float array
        const volFloat = displayVol / 100;
        const idx = this.volumeStages.indexOf(volFloat);
        this.currentVolumeIndex = (idx !== -1) ? idx : 2;
        if (this.activeAudio) this.activeAudio.volume = this.volumeStages[this.currentVolumeIndex];
        if (KC.state.profile && KC.state.profile.settings) {
            KC.state.profile.settings.bgm_volume = displayVol;
            KC.core.saveProgress();
        }
    },

    playPreview: function(style) {
        if (!this.playlists[style]) return;
        
        this.currentStyle = style;
        this.grabBag = []; // Clear grab bag to force a fresh shuffle
        
        // Stop any active crossfades
        if (this.crossfadeTimer) {
            clearInterval(this.crossfadeTimer);
            this.crossfadeTimer = null;
        }
        
        const standbyAudio = this.activeAudio === this.audioA ? this.audioB : this.audioA;
        const previousAudio = this.activeAudio;
        const targetVolume = this.volumeStages[this.currentVolumeIndex];
        const nextTrack = this.getNextTrack();
        
        // Instantly kill current audio
        if (previousAudio) {
            previousAudio.removeEventListener('ended', this._onTrackEnded);
            previousAudio.pause();
            previousAudio.currentTime = 0;
        }
        
        // Hard cut to new audio
        standbyAudio.pause();
        standbyAudio.currentTime = 0;
        // v3.29.1: Smart path resolver for missing dictionary entries
        standbyAudio.src = (typeof GAME_DATA !== 'undefined' && GAME_DATA.audio_bank && GAME_DATA.audio_bank[nextTrack]) ? GAME_DATA.audio_bank[nextTrack] : "audio/music/" + nextTrack + ".mp3";
        standbyAudio.volume = targetVolume;
        
        const playPromise = standbyAudio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch((error) => console.warn('Ambient playback blocked:', error));
        }
        
        this.activeAudio = standbyAudio;
        this.activeAudio.removeEventListener('ended', this._onTrackEnded);
        this.activeAudio.addEventListener('ended', this._onTrackEnded);
    }
};
