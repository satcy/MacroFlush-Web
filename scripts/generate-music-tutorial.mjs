// Regenerates projects/tutorials/music-beat/{start,complete}.json (the Music tutorial).
// start.json: V2, a 2 s / 120 BPM Composition with a centered title HTML Clip and no music. complete.json: V6 with one Instrument (Note Kit preset),
// one Score (8-beat, one bar), one Music Layer and one Instrument Clip. Run: node scripts/generate-music-tutorial.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { composition, project, html, layer } from "./tutorial-project-utils.mjs";
import { noteKitPatch, beatNotes, titleCode, beatVisualCode } from "../src/music-beat-code.js";

const id = "tutorial-music-beat";
const frames = 120; // 2 s at 60 fps = 4 beats at 120 BPM = one bar
const dir = "projects/tutorials/music-beat";
await mkdir(dir, { recursive: true });
const make = (visualCode) => {
  const p = project(id, frames);
  const comp = p.assets[0];
  Object.assign(comp, composition(id, frames, 720, 406), { name: "8 Beat", id });
  layer(p, html(p, "title", "Title", visualCode), { name: "Visual" });
  return p;
};
const start = make(titleCode);
const complete = make(beatVisualCode);
complete.clipFormatVersion = 6;
complete.assets.push(
  { id: "music-beat-instrument", kind: "instrument", name: "Instrument1", source: noteKitPatch },
  { id: "music-beat-score", kind: "score", name: "Score1", ticksPerBeat: 960, notes: beatNotes }
);
complete.assets[0].composition.layers.push({
  id: "music-beat-layer", kind: "music", name: "MusicLayer1",
  clips: [{ id: "music-beat-clip", kind: "instrument", name: "Instrument1", inFrame: 0, outFrame: frames, instrumentId: "music-beat-instrument", scoreId: "music-beat-score", scoreOffsetTicks: 0 }]
});
await writeFile(`${dir}/start.json`, JSON.stringify(start, null, 2) + "\n");
await writeFile(`${dir}/complete.json`, JSON.stringify(complete, null, 2) + "\n");
console.log(`Wrote ${dir}/start.json (V2) and complete.json (V6, ${beatNotes.length} notes).`);
