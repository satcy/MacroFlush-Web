# Music tutorial: 8-beat with the Note Kit preset

`start.json` (V2) is a 720 x 406, 60 fps, 120-frame (2 s) Composition at 120 BPM (one bar of 4/4) with one HTML Clip, `Title`, that draws "MAKE SOME NOISE." centered. The completed title animates from Score events through `onNote()`.
`complete.json` (V6, MacroFlush 0.4.5 or later) adds one Instrument, one Score, a Music Layer and an Instrument Clip.

- Instrument1: the **Note Kit** preset (Patch editor > Preset > Drums > Note Kit), unchanged. Note 36 kick, 38 snare, 42 closed hi-hat.
- Score1: one bar at 960 ticks per beat. Closed hi-hat on every eighth note (velocity 100 on the beat, 80 on the upbeat),
  kick on beats 1 and 3 (velocity 110), snare on beats 2 and 4 (velocity 105).
- The `Visual` layer is in both files. The tutorial preview plays the completed V6 project with the public Player from v0.4.9. Use Sound off in the preview controls to enable sound.

Regenerate with `node scripts/generate-music-tutorial.mjs` (patch text and notes live in `src/music-beat-code.js`).
Both files load with the app's persistent project reader (`readPersistentProject`), and the steps in
`src/music-beat-tutorial.js` were run in the browser Editor from `start.json` (Add Music Layer, Add Instrument Clip,
Preset > Note Kit > Apply, Piano Roll double-click and Cmd+D) to the same notes. Playback and export were not listened to.
