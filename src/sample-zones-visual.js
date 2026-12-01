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

function drawKick() {
  push();
  translate(480, 297);
  for (let i = 0; i < 3; i++) {
    col(255, 108, 154, 80 + kick * 155 - i * 20);
    stroke();
    lineWidth(1 + kick * 4);
    oval(0, 0, 32 + i * 19 + kick * 36);
  }
  col("#ff6c9a");
  fill();
  oval(0, 0, 11 + kick * 17);
  pop();
}

function drawLow(time) {
  const frequency = 0.55 + (low.pitch - 36) / 30;
  for (let i = 0; i < 21; i++) {
    const wave = abs(sin(i * frequency - time * 9));
    const height = 8 + low.strength * (20 + 112 * wave);
    col(93, 212, 255, 86 + 154 * low.strength);
    fill();
    rect(74 + i * 9, 297 - height / 2, 5, height, 2);
  }
}

function drawHigh() {
  push();
  translate(787, 298);
  rotate((high.pitch - 60) * 0.17);
  for (let i = 0; i < 8; i++) {
    rotate(PI / 4);
    const reach = 30 + high.strength * (i % 2 === 0 ? 70 : 43);
    col(255, 218, 123, 75 + 170 * high.strength);
    lineWidth(1 + high.strength * 3);
    line(15, 0, reach, 0);
    fill();
    oval(reach, 0, 2 + high.strength * 3);
  }
  pop();
}

onFrame(({ time }) => {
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
  drawLow(time);
  drawKick();
  drawHigh();
});`;
