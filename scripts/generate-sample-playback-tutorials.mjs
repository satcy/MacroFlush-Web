// Regenerate the Sample Zone grouping and reverse-playback tutorial projects.
import { mkdir, writeFile } from "node:fs/promises";
import { embedded, html, layer, project, root, wav } from "./tutorial-project-utils.mjs";
import { roundRobinVisual, reverseVisual } from "../src/sample-playback-visual.js";

const sampleRate = 24000;
const frames = 240;
const adsr = { attack: 0.008, decay: 0, sustain: 1, release: 0.09 };
const noise = (index, seed) => {
  let bits = Math.imul(index + seed, 0x9e3779b1);
  bits = Math.imul(bits ^ (bits >>> 16), 0x85ebca6b);
  return ((bits ^ (bits >>> 13)) >>> 0) / 0x80000000 - 1;
};
const fade = (time, seconds) => Math.min(1, time / 0.004, (seconds - time) / 0.015);

function addWav(doc, id, name, seconds, render) {
  doc.assets.push({
    id, name: `${name}.wav`, kind: "audio", detail: "24 kHz · PCM16 mono",
    durationFrames: Math.round(seconds * 60),
    sourceRef: { kind: "embedded", dataUrl: embedded("audio/wav", wav(render, seconds, sampleRate)) }
  });
}

function zone(id, note, gain) {
  return { id, audioAssetId: id, rootNote: note, cents: 0, gain,
    noteLow: note, noteHigh: note, trimStartUs: 0, trimEndUs: "eof" };
}

function make(id, name, visual) {
  const doc = project(id, frames);
  doc.clipFormatVersion = 8;
  Object.assign(doc.assets[0], { name, detail: "720 x 406, 60 fps" });
  Object.assign(root(doc), { width: 720, height: 406 });
  layer(doc, html(doc, `${id}-visual`, "Notes to Motion", visual), { name: "Visual" });
  return doc;
}

function music(doc, id, name, sample, notes) {
  const instrumentId = `${id}-instrument`;
  const scoreId = `${id}-score`;
  doc.assets.push(
    { id: instrumentId, kind: "instrument", name, sample: { adsr, ...sample } },
    { id: scoreId, kind: "score", name: `${name} Score`, ticksPerBeat: 960,
      notes: notes.sort((a, b) => a.start - b.start).map((note, i) => ({ id: `${id}-${i + 1}`, ...note })) }
  );
  root(doc).layers.push({ id: `${id}-layer`, kind: "music", name, clips: [
    { id: `${id}-clip`, kind: "instrument", name, inFrame: 0, outFrame: frames,
      instrumentId, scoreId, scoreOffsetTicks: 0 }
  ] });
}

function drumKit() {
  const doc = make("sample-round-robin", "Drum Kit Groups", roundRobinVisual);
  addWav(doc, "kick", "Kick", 0.24, t =>
    fade(t, 0.24) * Math.exp(-17 * t) * Math.sin(2 * Math.PI * (49 * t + 1.2 * (1 - Math.exp(-65 * t)))));
  addWav(doc, "snare-body", "Snare Body", 0.18, (t, i) =>
    fade(t, 0.18) * Math.exp(-25 * t) * (0.66 * Math.sin(2 * Math.PI * 176 * t) + 0.34 * noise(i, 12)));
  addWav(doc, "snare-snap", "Snare Snap", 0.10, (t, i) =>
    fade(t, 0.10) * Math.exp(-55 * t) * (noise(i, 712) - noise(i - 1, 712)) * 0.55);
  for (const [take, decay, seed] of [["a", 42, 25], ["b", 27, 351], ["c", 60, 821]]) {
    addWav(doc, `hat-${take}`, `Hat ${take.toUpperCase()}`, 0.11, (t, i) =>
      fade(t, 0.11) * Math.exp(-decay * t) * (noise(i, seed) - noise(i - 1, seed)) * 0.50);
  }
  const notes = [];
  for (let bar = 0; bar < 2; bar++) {
    for (let step = 0; step < 16; step++) {
      const start = bar * 3840 + step * 240;
      notes.push({ pitch: 42, start, duration: 120, velocity: 88 });
      if ([0, 6, 8, 14].includes(step)) notes.push({ pitch: 36, start, duration: 240, velocity: 110 });
      if ([4, 12].includes(step)) notes.push({ pitch: 38, start, duration: 240, velocity: 102 });
    }
  }
  music(doc, "kit", "Drum Kit", {
    mode: "one-shot", zones: [zone("kick", 36, 0.78), zone("snare-body", 38, 0.52), zone("hat-a", 42, 0.32)]
  }, notes);
  const complete = structuredClone(doc);
  complete.clipFormatVersion = 9;
  const kit = complete.assets.find(asset => asset.id === "kit-instrument").sample;
  kit.zones.push(zone("hat-b", 42, 0.32), zone("hat-c", 42, 0.32), zone("snare-snap", 38, 0.32));
  kit.zoneGroups = [
    { id: "hat-takes", mode: "round-robin", zoneIds: ["hat-a", "hat-b", "hat-c"] },
    { id: "snare-layers", mode: "layer", zoneIds: ["snare-body", "snare-snap"] }
  ];
  return { start: doc, complete };
}

function reverseAndLoop() {
  const doc = make("sample-reverse", "Crash Riser & Loop", reverseVisual);
  addWav(doc, "crash", "Crash", 1.5, (t, i) =>
    fade(t, 1.5) * Math.exp(-3.6 * t) *
      (0.35 * (noise(i, 893) - noise(i - 1, 893)) +
        0.13 * Math.sin(2 * Math.PI * 1423 * t) + 0.11 * Math.sin(2 * Math.PI * 1867 * t)));
  addWav(doc, "pad", "Pad", 2, t =>
    0.40 * Math.sin(2 * Math.PI * 110 * t) + 0.24 * Math.sin(2 * Math.PI * 220 * t) +
    0.11 * Math.sin(2 * Math.PI * 330 * t) + 0.04 * Math.sin(2 * Math.PI * 550 * t));
  music(doc, "crashes", "Crash", {
    mode: "one-shot", zones: [zone("crash", 49, 0.68),
      { ...zone("crash-lead", 48, 0.68), audioAssetId: "crash" }]
  }, [
    { pitch: 48, start: 960, duration: 2880, velocity: 105 },
    { pitch: 49, start: 3840, duration: 2880, velocity: 112 }
  ]);
  music(doc, "sustain", "Pad", {
    mode: "gate", adsr: { attack: 0.09, decay: 0.18, sustain: 0.85, release: 0.16 },
    zones: [{ ...zone("pad", 45, 0.42), loop: { startUs: 500000, endUs: 1500000, crossfadeUs: 0 } }]
  }, [{ pitch: 45, start: 0, duration: 7200, velocity: 97 }]);
  const complete = structuredClone(doc);
  complete.clipFormatVersion = 10;
  complete.assets.find(asset => asset.id === "crashes-instrument").sample.zones[1].direction = "reverse";
  root(complete).sampleSeekMode = "resume-loop";
  return { start: doc, complete };
}

for (const [id, variants] of Object.entries({ "sample-round-robin": drumKit(), "sample-reverse": reverseAndLoop() })) {
  const dir = `projects/tutorials/${id}`;
  await mkdir(dir, { recursive: true });
  for (const [variant, doc] of Object.entries(variants)) {
    await writeFile(`${dir}/${variant}.json`, JSON.stringify(doc, null, 2) + "\n");
  }
}
