# Crash Riser & Loop

Regenerate both files with `node scripts/generate-sample-playback-tutorials.mjs` from the site root. The embedded mono PCM16 WAVs are original and deterministically synthesized at 24 kHz. Crash combines decaying noise and two metallic partials over 1.5 seconds. Pad combines integer-Hz partials over two seconds, with a phase-matched one-second Gate loop from 500000 to 1500000 µs.

Both projects play the same Scores at 120 BPM. Note 48 starts three beats before note 49, and each Zone plays the same crash WAV at its original pitch. The V8 starter plays both forward and uses the default seek behavior. The V10 completed project reverses note 48 and stores `sampleSeekMode: "resume-loop"` in the Composition. The Centi graphics follow Score events in both versions.
