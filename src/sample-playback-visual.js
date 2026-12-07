export const roundRobinVisual = `clip.use("centi");
setup(() => size(720, 406));

const pitches = [36, 38, 42];
const lastHit = new Map();
const paper = "#f4e8ce";
const ink = "#202033";
const orange = "#e7462d";

onNote(({ active, onsets, phase, compTime }) => {
  if (phase === "snapshot") lastHit.clear();
  for (const note of [...active, ...onsets]) {
    const previous = lastHit.get(note.pitch);
    if (!previous || note.startTime >= previous.startTime || previous.startTime > compTime) {
      lastHit.set(note.pitch, note);
    }
  }
});

function pulse(pitch, time, decay) {
  const note = lastHit.get(pitch);
  if (!note || time < note.startTime) return 0;
  return note.velocity / 127 * exp(-(time - note.startTime) / decay);
}

function ring(index, time, kick, snare, hat) {
  const points = [];
  const strike = min(1, max(kick * kick * 0.78, snare * snare * 1.55));
  const shimmer = hat * hat;
  const angle = -0.55 + sin(time * PI + index * 0.13) * (0.04 + strike * 0.32);
  const radius = 20 + index * (6.7 + kick * 1.4);
  const amplitude = radius * (0.012 + strike * 0.67);
  for (let j = 0; j <= 160; j++) {
    const theta = j / 160 * PI * 2;
    const lobe = sin(theta * 3 - time * PI * 2 + index * 0.28);
    const point = lobe * abs(lobe) * abs(lobe);
    const crease = sin(theta * 7 + time * PI * 3 - index * 0.43);
    const grain = sin(theta * 19 + index * 0.74);
    const r = radius + amplitude * (point * 0.72 + crease * 0.28) + grain * shimmer * 7;
    const twisted = theta + strike * 0.42 * sin(theta * 2 + time * PI + index * 0.18);
    const x = cos(twisted) * r;
    const y = sin(twisted) * r * 0.57;
    points.push(x * cos(angle) - y * sin(angle), (x * sin(angle) + y * cos(angle)) * (1 - strike * 0.16));
  }
  beginShape();
  lines(points);
  endShape();
}

function drawBeatGrid(time, levels) {
  const step = floor(time * 8) % 16;
  const labels = ["KICK", "SNARE", "HAT"];
  font("monospace", 10, true);
  for (let row = 0; row < pitches.length; row++) {
    const y = 315 + row * 17;
    col(ink);
    text(labels[row], 34, y + 8);
    for (let i = 0; i < 16; i++) {
      const x = 92 + i * 37;
      const level = i === step ? levels[row] : 0;
      col(i % 4 === 0 ? "#9789a0" : "#c4b6b0");
      rect(x, y + 3, 25, 1);
      if (i === step) {
        col(level > 0.12 ? orange : ink);
        rect(x, y + 2 - level * 4, 25, 2 + level * 8);
      }
    }
  }
}

onFrame(({ compTime }) => {
  const time = compTime;
  const kick = pulse(36, time, 0.11);
  const snare = pulse(38, time, 0.095);
  const hat = pulse(42, time, 0.065);
  bg(paper);
  fill();
  col(ink);
  rect(34, 36, 652, 1);
  rect(34, 300, 652, 1);
  rect(34, 370, 652, 1);
  font("monospace", 11, true);
  text("SAMPLE STUDY / DRUM KIT", 34, 27);
  text("120 BPM    /    4/4", 555, 27);

  for (let i = 0; i < 27; i++) {
    for (let j = 0; j < 14; j++) {
      const tint = 17 + 22 * (sin(i * 0.22 + j * 0.31 - time * PI) + 1);
      col(69, 47, 86, tint);
      oval(296 + i * 14, 68 + j * 15, 0.8);
    }
  }

  push();
  translate(490, 173 - kick * 7);
  stroke();
  for (let i = 0; i < 15; i++) {
    col(i % 4 === 0 ? orange : i % 2 === 0 ? "#272138" : "#796580");
    lineWidth(i % 4 === 0 ? 1.7 + snare : 0.8 + 0.9 * hat);
    ring(i, time, kick, snare, hat);
  }
  pop();

  fill();
  col(ink);
  font("sans-serif", 66, true);
  text("DRUM", 30, 142 - kick * 6);
  text("MATRIX", 30, 203 - snare * 5);
  col(orange);
  rect(34, 229, 36 + kick * 130, 6);
  col(ink);
  font("monospace", 11, true);
  text("16TH-NOTE GRID", 34, 257);
  drawBeatGrid(time, [kick, snare, hat]);
  col(ink);
  font("monospace", 10);
  text(time < 2 ? "BAR 01" : "BAR 02", 34, 389);
  for (let beat = 0; beat < 4; beat++) {
    text(String(beat + 1), 92 + beat * 148, 389);
  }
});`;

export const reverseVisual = `clip.use("centi");
setup(() => size(720, 406));

let voices = [];

onNote({ minPitch: 45, maxPitch: 49 }, ({ active, onsets }) => {
  voices = [...active, ...onsets];
});

let seed = 28137;
function particleRandom() {
  seed = (imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

const particles = Array.from({ length: 160 }, () => ({
  angle: particleRandom() * PI * 2,
  distance: 146 * sqrt(particleRandom()),
  arrival: 0.78 + particleRandom() * 0.22,
  inwardAcceleration: 0.12 + particleRandom() * 0.84,
  launchSpeed: 75 + particleRandom() * 210,
  outwardAcceleration: 45 + particleRandom() * 280,
  radius: 0.7 + pow(particleRandom(), 2.3) * 2.2
}));

function drawPad(time, strength) {
  stroke();
  lineWidth(1);
  for (let band = 0; band < 9; band++) {
    const points = [];
    for (let x = 0; x <= 720; x += 9) {
      const wobble = sin(x * 0.013 - time * PI + band * 0.27);
      const offset = wobble * (3 + 15 * strength) * sin(x / 720 * PI);
      points.push(x, 265 + band * (4 + band * 0.5) + offset);
    }
    col(82, 167, 202, 28 + strength * (71 - band * 6));
    beginShape();
    lines(points);
    endShape();
  }
}

function drawParticles(inward, progress) {
  const flash = inward ? progress : 1 - progress;
  fill();
  const discRadius = inward ? 15 + 47 * progress : 24 + 111 * sqrt(progress);
  if (inward) {
    col(119, 255, 222, progress * 38);
  } else {
    col(255, 112, 86, flash * 66);
  }
  oval(499, 174, discRadius);

  for (const dot of particles) {
    const gather = min(1, progress / dot.arrival);
    const approach = (1 - dot.inwardAcceleration) * gather + dot.inwardAcceleration * gather * gather;
    const burst = dot.launchSpeed * progress + 0.5 * dot.outwardAcceleration * progress * progress;
    const travel = inward ? dot.distance * (1 - approach) : burst;
    const x = 499 + cos(dot.angle) * travel;
    const y = 174 + sin(dot.angle) * travel;
    if (inward) {
      col(121, 255, 220, 106 + 148 * flash);
    } else {
      col(255, 125 + dot.radius * 28, 88, 248 * flash);
    }
    oval(x, y, dot.radius * (0.75 + 0.45 * flash));
  }

  col(inward ? "#b7ffe5" : "#fff0c0");
  const core = inward ? 2 + 5 * pow(progress, 4) : 8 * pow(flash, 5);
  oval(499, 174, core);
}

onFrame(({ compTime }) => {
  const time = compTime;
  const lead = voices.find(note => note.pitch === 48);
  const crash = voices.find(note => note.pitch === 49);
  const pad = voices.find(note => note.pitch === 45);
  const charge = lead ? max(0, min(1, (time - lead.startTime) / 1.5)) : 0;
  const impact = crash ? max(0, min(1, (time - crash.startTime) / 1.5)) : 1;
  const tone = pad ? pad.velocity / 127 : 0;
  const accent = crash ? "#ff9c81" : "#9affd9";

  bg("#101727");
  drawPad(time, tone);
  fill();
  col("#354b64");
  rect(34, 36, 652, 1);
  rect(34, 365, 652, 1);
  for (let i = 0; i < 9; i++) rect(34 + i * 81, 365, 1, 5);
  col(accent);
  rect(34 + min(1, time / 4) * 650, 362, 3, 10);

  if (crash || lead) {
    drawParticles(!crash, crash ? impact : charge);
  } else {
    col("#5b7c91");
    oval(499, 174, 4);
  }

  fill();
  col("#d2e2ed");
  font("monospace", 11, true);
  text("SAMPLE STUDY / DIRECTION", 34, 27);
  text("CRASH   /   1.5 S", 570, 27);
  font("sans-serif", 67, true);
  text("CRASH", 30, 155);
  text("RISER", 30, 218);
  col(accent);
  font("monospace", 12, true);
  text(crash ? "49   /   CRASH" : lead ? "48   /   RISER" : "45   /   PAD", 34, 248);
  col("#92a9bc");
  font("monospace", 10);
  text("0:00", 34, 388);
  text("0:02", 348, 388);
  text("0:04", 660, 388);
});`;
