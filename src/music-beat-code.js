// Patch text of the "Note Kit" preset in MacroFlush 0.4.6 (Patch editor > Preset > Drums > Note Kit).
// Source: ../MacroFlush/src/music/instrumentPresets.ts. The tutorial uses it unchanged.
export const noteKitPatch = `return voice(({ vel }) => byNote([
  [36, osc("sine", sweep(145, 48, 0.04)).gain(0.45)],
  [38, noise("white", 38).hp(1700).gain(0.28)],
  [42, noise("white", 42).hp(7000).gain(0.12)]
], osc("sine", 110).gain(0)).gain(vel).env(adsr(0.002, 0.16, 0, 0)), { oneShot: 0.18 });`;

// One bar of 8-beat in 4/4 at 960 ticks per beat: eight eighth notes (480 ticks) of closed hi-hat,
// kick on beats 1 and 3, snare on beats 2 and 4. The kick and snare share a start with a hi-hat on the beat,
// so the velocity lane of every upbeat hi-hat (2nd, 4th, 6th, 8th) holds that note alone.
const eighth = 480;
const kick = 36, snare = 38, hat = 42;
export const beatNotes = [
  ...Array.from({ length: 8 }, (_, i) => ({ id: `hat-${i + 1}`, start: i * eighth, duration: eighth, pitch: hat, velocity: i % 2 === 0 ? 100 : 80 })),
  ...[0, 4].map((step, i) => ({ id: `kick-${i + 1}`, start: step * eighth, duration: eighth, pitch: kick, velocity: 110 })),
  ...[2, 6].map((step, i) => ({ id: `snare-${i + 1}`, start: step * eighth, duration: eighth, pitch: snare, velocity: 105 }))
].sort((a, b) => a.start - b.start || a.pitch - b.pitch);

// Centered title drawn by an HTML Clip in both the starter and the finished project (not described in the article).
export const titleCode = `clip.use("centi");
setup(() => {
  size(720, 406);
  bg(0, 0);
});
onFrame(() => {
  clear();
  col("white");
  font("sans-serif", 52, true);
  getContext().textAlign = "center";
  getContext().textBaseline = "middle";
  fill();
  text("MAKE SOME NOISE.", 360, 203);
});`;
