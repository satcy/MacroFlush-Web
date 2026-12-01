export const sampleZonesVisualCode = `clip.use("centi");

let kick = 0;
let low = { pitch: 48, strength: 0 };
let high = { pitch: 72, strength: 0 };

setup(() => {
  size(960, 540);
  bg("#0b1020");
});

function strength(note, time, decay) {
  const age = max(0, time - note.startTime);
  return note.velocity / 127 * exp(-age / decay);
}

onNote({ layerId: "kick-music-layer" }, ({ active, onsets, compTime }) => {
  kick = 0;
  for (const note of [...active, ...onsets]) {
    kick = max(kick, strength(note, compTime, 0.12));
  }
});

onNote({ layerId: "demo-music" }, ({ active, onsets, compTime }) => {
  low.pitch = 48;
  high.pitch = 72;
  low.strength = 0;
  high.strength = 0;
  for (const note of [...active, ...onsets]) {
    const band = note.pitch < 60 ? low : high;
    const value = strength(note, compTime, 0.36);
    if (value > band.strength) {
      band.pitch = note.pitch;
      band.strength = value;
    }
  }
});

function panel(x, label) {
  col("#151d33");
  fill();
  rect(x, 163, 276, 290, 16);
  col("#96a8c7");
  font("monospace", 15);
  text(label, x + 20, 430);
}

// Centiscript 1462364827648.ct: noise-driven translations accumulate between rings.
function drawKick(frame) {
  push();
  translate(480, 297);
  const spacing = 6 + kick * 6;
  stroke();
  lineWidth(1 + kick * 2);
  for (let i = 1; i < 9; i++) {
    const angle = 9 * nz(frame / 99, i) + i;
    translate(cos(angle) * spacing, sin(angle) * spacing);
    col(255, 108, 154, 78 + kick * 165);
    oval(0, 0, spacing * i);
  }
  pop();
}

// Centiscript 1416290241636.ct: mirrored lines follow the product of two sine waves.
function drawLow(frame) {
  const phase = frame + (low.pitch - 48) * 5;
  const spread = 28 + low.strength * 95;
  const length = 30 + low.strength * 150;
  lineWidth(1);
  for (let i = 0; i < 360; i++) {
    const x = sin(i * 0.01 + phase * 0.02) * sin(i * 0.003 + phase * 0.004) * spread;
    const tint = 130 + (sin(phase * 0.1 + i * 0.03) + 1) * 45;
    const opacity = (sin(phase * 0.1 + i * 0.04) + 1) * (12 + low.strength * 34);
    col(93, tint, 255, opacity);
    line(172 + x, 297 - length / 2, 172 + x, 297 + length / 2);
    line(172 - x, 297 - length / 2, 172 - x, 297 + length / 2);
  }
}

// Centiscript 1560957398783.ct: connect orbiting points with progressively larger radii.
function drawHigh(frame) {
  push();
  translate(788, 297);
  const phase = frame * 0.3 + (high.pitch - 60) * 60.17;
  const spacing = 3 + high.strength * 6;
  let px = 0;
  let py = 0;
  col(255, 218, 123, 85 + high.strength * 170);
  lineWidth(1 + high.strength * 2);
  fill();
  for (let i = 1; i < 13; i++) {
    const angle = phase * (1 + i * 0.01);
    const x = cos(angle) * spacing * i;
    const y = sin(angle) * spacing * i;
    oval(x, y, 2 + high.strength * 3);
    line(px, py, x, y);
    px = x;
    py = y;
  }
  pop();
}

onFrame(({ frame }) => {
  clear();
  col("#e6eeff");
  fill();
  font("sans-serif", 37, true);
  text("TRIANGLE / REED", 36, 85);
  col("#96a8c7");
  font("monospace", 16);
  text("SAMPLE ZONES   /   170 BPM", 38, 117);

  panel(34, "01   LOW TRIANGLE");
  panel(342, "02   KICK");
  panel(650, "03   HIGH REED");
  drawLow(frame);
  drawKick(frame);
  drawHigh(frame);
});`;
