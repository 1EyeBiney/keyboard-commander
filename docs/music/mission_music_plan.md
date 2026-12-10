# Keyboard Commander: Mission Music Plan

Written 2026-12-08 for game version 3.65.6. Updated 2026-12-08: Earth Archive now African safari, The Incinerator now light industrial (third try). This is a planning document only. The game does not read it, and no music is wired in yet.

## How music works in the game today

- Music plays as a style. Each style is a playlist of 8 tracks in `audio/music`. The game shuffles them and crossfades for 2 seconds between tracks.
- Tracks do not need to loop seamlessly. Each one plays to the end, then the next one fades in.
- Default music volume is 10 out of 40, so music sits quietly under voices.
- Styles the player can pick in the hub: Default, Spaghetti Western, Arcade, Bluegrass, Celestial (Celestial was the last music added, version 3.49.0, May 2026).
- Mission styles the game switches to by itself:
  - System Override: Systems music (`bmu_systems1` to `8`)
  - Keyboard Commander race: Keyboard music (`bmu_keyboard1` to `8`)
  - Data Dump: Data music (`bmu_data1` to `8`)
  - Launch Codes, all three modes including Sequence: Launch music (`bmu_launch1` to `8`)
- Missions with no music of their own. These keep whatever hub style the player chose, which is Default for most players:
  - Earth Archive
  - Acoustic Analysis
  - Crew Comms (Junie, Jerry and Deiter's Deductions)
  - The Incinerator (Snippy talk and the boss fight)
  - Echo Chamber and the tutorial

## Rules for every track (audio first)

These matter more than the style, because players listen for letters, words and cues.

- Instrumental only. Turn on Suno's Instrumental switch. No singing, no choir, no vocal chops, no spoken samples. Any voice in the music fights Amelia, Belle, Snippy and the crew.
- Keep the middle quiet. Speech lives mostly between 300 and 3,000 Hz. Favour low bass, soft pads and high sparkle, and avoid a loud lead melody in the middle.
- Steady energy. No big drops, sudden hits or long builds. A sudden hit can sound like a game cue.
- No sounds the game already uses as signals: no beeps, alarms, sirens, knocks, chimes, typing sounds, static or radio noise.
- Length 2 to 4 minutes per track. 4 to 6 tracks per mission is enough. The game can handle any number, it does not need 8.
- Suno's style box: paste the prompt as it is. Suno refuses artist and band names, so the prompts below describe sounds instead.

## Status (v3.67.0, 2026-12-08)

In the game now: Earth Archive (bmu_archive1-4), Crew Comms talks (bmu_comms1-6), Deiter's Deductions (bmu_deiter1-4), The Incinerator including the Snippy talk (bmu_incinerator1-6), Launch Codes Sequence mode (bmu_sequence1-4). Still on hub music: Acoustic Analysis.

## Missions that would benefit from their own music

Listed in the order I would make them.

### 1. The Incinerator (Garbage Deck boss)

- Story: the garbage chute jammed and the incinerator is overheating. Three stages, heat rising. Snippy talks first, then the Incinerator itself growls in a robot voice.
- Watch out: the heat meter is a sound. The game plays a low drone that rises in pitch with the heat, plus a fire loop and a crackle band. The music must leave room for it, so no sub bass rumble, no fire or crackle textures, and no alarm sounds.
- History: try 1 was heavy industrial (too harsh for students). Try 2 was a cartoon adventure (not appealing). Try 3 below, 2026-12-08: industrial, but light. Keep the pipes and metal thumping, lose the heavy metal guitar and the grungy, distorted sounds.
- Mood: a busy, clanking engine room that is working hard. Driving and focused, but clean and bright, never angry or dark.
- Tempo: about 110 BPM.
- Instruments: pipe and metal percussion (struck pipes, tin cans, anvil taps), a tight mid-range kick and snare, clean muted bass guitar or clean synth bass in the low mids, short clean synth stabs or a pulsing clean arpeggio. Keep out electric guitar (distorted or heavy), grinding noise, fuzz, screeching feedback and sub bass.
- Option: three versions, one per stage, at 100, 115 and 125 BPM, so the music climbs with the stages. One set of 4 tracks is also fine.
- Suno style prompt (one set):

  `instrumental light industrial groove, clanking metal pipes and tin percussion, crisp tight drums, clean muted bass guitar, clean pulsing synth arpeggio, busy engine room, driving but bright, 110 bpm, no guitar, no distortion, no grunge, no heavy metal, no sub bass, no vocals, no alarms`

- Stage 3 version (faster, more urgent, still clean):

  `instrumental fast light industrial, rapid metal pipe percussion, crisp driving drums, clean bass ostinato, tense clean synth stabs, urgent factory rhythm, 125 bpm, bright and clean, no guitar, no distortion, no grunge, no heavy metal, no sub bass, no vocals, no sirens`

- If it still comes out too rough, add `minimal, polished, lo-fi warmth` to the prompt, or add `glockenspiel accents` to soften it.

### 2. Deiter's Deductions (Crew Comms boss)

- Story: Lieutenant Deiter, head of security. German accent, obsessed with efficiency and precision, hates dust, alphabetizes the sugar packets. You answer his deduction questions with the right word. Three strikes, no timer.
- Mood: precise, clockwork, a little pompous and funny. Tension without a countdown feel.
- Tempo: 120 BPM, perfectly steady, like a metronome.
- Instruments: analog synth arpeggios, robotic drum machine, a clean electronic bass line, a soft tick on the beat (kept quiet so it does not sound like a timer).
- Suno style prompt:

  `instrumental 1970s german electronic, precise motorik drum machine, clean sequenced analog synth arpeggios, robotic bassline, clockwork precision, orderly and slightly comedic, 120 bpm, steady, no vocals`

### 3. Crew Comms talks (Junie and Jerry)

- Story: Crew Quarters Deck. Junie is the cheerful navigator who laminates everything. Jerry is the dramatic morale officer with jazz hands. The crew are AIs with no hands, so you type their side of the talk.
- Mood: warm, friendly, a bit of lounge humour. The safe, homey deck before the boss.
- Tempo: about 90 BPM, relaxed.
- Instruments: brushed drums, upright bass, soft electric piano, light vibraphone. No sax or trumpet leads (they sit right in the speech range).
- Suno style prompt:

  `instrumental lounge jazz, brushed drums, warm upright bass, soft electric piano chords, gentle vibraphone, cozy space station lounge, cheerful and relaxed, 90 bpm, low and mellow, no horns, no vocals`

### 4. Earth Archive (Belle)

- Story: Belle, the Earth Archivist, teaches where the keys are with animal sounds and finger guides. Pressure free, no score, no rewards.
- Watch out: the animal sounds are the game. No birdsong, nature sounds or animal noises in the music. Belle speaks after every letter, so the music should be the softest in the game.
- Changed 2026-12-08 at Brian's request: an African, safari feel, to go with the animals.
- Mood: warm, sunny, curious and gentle. A slow morning drive across the savanna, wide open and unhurried.
- Tempo: about 75 BPM, relaxed.
- Instruments: kalimba (thumb piano), soft marimba or balafon, a gentle fingerpicked kora or acoustic guitar, soft hand drums and a light shaker kept low in the mix, warm low pad. No talking drum solos and no loud djembe, so the beat stays in the background.
- Watch out: keep it free of animal calls, birds, insects, wind or any other safari nature sounds, even though the style invites them. The game's animal sounds must be the only animals the player hears. Also no chanting or choir, which African styles often include.
- Suno style prompt:

  `instrumental gentle african safari, soft kalimba melody, warm marimba, fingerpicked kora, light hand drums and shaker low in the mix, sunny savanna morning, calm and curious, 75 bpm, sparse, no vocals, no chanting, no animal sounds, no nature sounds`

- Softer version (if the first one is too busy under Belle):

  `instrumental calm african ambient, slow kalimba and soft marimba, warm low pad, no drums, peaceful savanna sunrise, gentle and spacious, 70 bpm, no vocals, no chanting, no animal or nature sounds`

### 5. Launch Codes, Sequence mode only

- Story: the virus knocked out the Core's security lattice, and the Core rebuilds it link by link. The code grows one character each round and you type the whole chain from memory.
- Why: Shadow and Recall are fine on the current Launch music. Sequence is untimed and asks players to remember long chains, so busy music makes it harder. A calmer track helps players focus.
- Mood: focused, building, crystalline. Like a structure assembling itself.
- Tempo: 80 BPM, or beatless with a slow pulse.
- Instruments: soft synth pads, a slow plucked arpeggio, deep but quiet bass.
- Suno style prompt:

  `instrumental ambient electronic, slow crystalline synth arpeggio, soft evolving pads, gentle low pulse, focused and meditative, sci fi computer core, 80 bpm, minimal, no drums, no vocals`

### 6. Acoustic Analysis (optional, lowest priority)

- Story: the virus chewed holes in the crew's voice messages. You hear a message with static over one word and type the missing word.
- Watch out: this is a listening test. Any music makes it harder, and noise textures could be mistaken for the static. My honest suggestion is to try very quiet music, or none during the messages.
- If you make it: beatless, low, smooth. No crackle, hiss, vinyl noise or radio sounds.
- Suno style prompt:

  `instrumental dark ambient drone, smooth low synth pad, slow and spacious, quiet listening room, calm concentration, beatless, no percussion, no noise, no crackle, no vocals`

### 7. Shift Change (Medbay Deck, Doctor Didja Reboot), added 2026-12-10

- Story: Medbay's waiting room fills with patients (space cows, contract chickens, crew), and you type their charts with proper capitals for Doctor Didja Reboot, a goofy Eastern European accented doctor AI whose answer to everything is "Have you rebooted yet?". Wrong Shift key gets a comic zap.
- Watch out: the waiting room is told by sounds. Patients arriving, a room murmur that gets busier, a quickening heart monitor beep when it is nearly full, and the zap. So the music must have no beeps, no heart monitor or hospital sounds, no crowd chatter, no electric buzz or zaps, and no door sounds.
- Mood: a silly medical comedy. Bouncy and a little mischievous, never creepy or hospital-sad.
- Tempo: about 120 BPM. A steady bounce helps typing.
- Keep the middle quiet: accordion and clarinet are mid range instruments, so keep them soft and in the background, and let the tuba, plucked strings and high sparkle carry it.

Option A, my pick: quirky Eastern European folk comedy (fits the doctor's accent)

  `instrumental quirky eastern european folk comedy, bouncy oom-pah tuba bass, pizzicato strings, soft background accordion, light brushed snare, playful glockenspiel accents, mischievous and silly, 120 bpm, steady energy, no vocals, no beeps, no hospital sounds, no crowd noise`

Option B: retro waiting room lounge (plays on the waiting room joke)

  `instrumental retro 1960s waiting room lounge, light bossa nova groove, soft vibraphone, gentle upright bass, brushed drums, cheesy and calm with a wink, 110 bpm, no vocals, no beeps, no ringing phones, no crowd noise`

- File names: `bmu_shift1.mp3`, `bmu_shift2.mp3` and so on. 4 tracks is plenty.

### Bonus idea: Garbage Deck calm track

- For the Snippy talk before the Incinerator fight, so the fight music arrives as a change.
- Suno style prompt:

  `instrumental quirky lo-fi junkyard groove, soft found-object percussion, plucky bass, playful muted synth, sarcastic and relaxed, 85 bpm, no vocals`

## Missions I would leave on their existing music

- System Override: Systems music fits.
- Keyboard Commander race: Keyboard music fits.
- Data Dump: Data music fits.
- Launch Codes Shadow and Recall modes: Launch music fits.
- Echo Chamber, the tutorial and the hub: keep the player's chosen style.

## Where to put the music

- Suno downloads and drafts: `C:\nbs\kc\voice\music\<mission>\`. The voice folder is already kept out of git, so drafts stay on your computer and do not use up GitHub space. Keep backups there or in Google Drive.
- Finished tracks you pick: `C:\nbs\kc\audio\music\`, named like the existing mission music:
  - The Incinerator: `bmu_incinerator1.mp3`, `bmu_incinerator2.mp3` and so on (or `bmu_incinerator_s1_1.mp3` for stage sets)
  - Deiter's Deductions: `bmu_deiter1.mp3` ...
  - Crew Comms talks: `bmu_comms1.mp3` ...
  - Earth Archive: `bmu_archive1.mp3` ...
  - Launch Codes Sequence: `bmu_sequence1.mp3` ...
  - Acoustic Analysis: `bmu_acoustic1.mp3` ...
  - Shift Change (Medbay): `bmu_shift1.mp3` ...
  - Garbage Deck talk: `bmu_garbage1.mp3` ...
- Only commit tracks you are sure of. Once a file is pushed, it stays in the history forever and counts toward the repository size, even if it is deleted later.
- When the tracks are ready, I will match their loudness to the existing music, convert them to a smaller file size, and wire them into the missions.
- This document lives at `C:\nbs\kc\docs\music\mission_music_plan.md`.

## Space on GitHub

### Where the repository stands (checked 2026-12-08)

- Files in the game right now: 1,397 tracked files, 320 MB in total.
  - Music: 72 tracks, 229 MB. That is 72 percent of the whole game. Tracks average 3.2 MB (about 3 to 4 minutes at 192 kbps).
  - Voice clips and sound effects: about 1,290 files, about 90 MB. A typical clip is about 0.15 MB.
- Repository size as GitHub reports it, including history: about 330 MB.

### GitHub's limits (from GitHub's documentation, 2026-12-08)

- Published GitHub Pages site: no larger than 1 GB.
- Pages source repository: recommended limit of 1 GB.
- General repository guidance: ideally under 1 GB, under 5 GB strongly recommended.
- Single file: warning above 50 MB, blocked above 100 MB. A music track is about 3 to 6 MB, so this is no problem.
- Bandwidth: soft limit of 100 GB per month for the website.
- One folder can hold up to 3,000 files. `audio/words` has 376, so no problem.

### Headroom

- About 670 MB left before the 1 GB guidance, for both the site and the repository.
- Music at the current quality (192 kbps, about 3.5 minutes): about 5 MB a track, so about 130 more tracks.
- Music at 128 kbps, 3 minutes (sounds the same under voices at volume 10): about 2.9 MB a track, so about 230 more tracks.
- Voice clips: about 4,000 more.
- The full plan above, 6 missions with 6 tracks each (36 tracks), at 128 kbps: about 105 MB. You would still have more than half a gigabyte left.

### Bandwidth

- Music is the main cost. A player who plays for an hour streams about 15 tracks, about 50 MB at the current quality.
- 100 GB a month covers roughly 2,000 hour-long play sessions a month. Browsers cache files, so returning players cost less.
- Smaller music files (128 kbps) would stretch that by about a third.

### Free and non-commercial

- GitHub Pages is not meant as free hosting for online businesses, shops or paid software. A free, non-commercial game fits what Pages is for.
- If the game ever grows past these limits, the same files can move to rented hosting. Nothing in the game depends on GitHub.
- Note: the repository is public, so this document is also readable on the web.
