# Drum Kit Groups

Regenerate both files with `node scripts/generate-sample-playback-tutorials.mjs` from the site root. The six embedded WAVs are original, deterministically synthesized mono PCM16 at 24 kHz. The kick uses a falling sinusoid, the snare uses a tonal body and a separate noise transient, and the three hats use distinct noise seeds and decay times.

Both projects use the same Score (two bars at 120 BPM) and Centi `onNote()` graphics. The V8 starter uses Kick, Snare Body and Hat A. The V9 completed project cycles Hat A, B and C on note 42, layers Snare Body with Snare Snap on note 38, and keeps the kick unchanged.
