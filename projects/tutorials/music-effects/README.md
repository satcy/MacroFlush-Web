# Music Effects Demo

`complete.json` is the supplied `../MacroFlush_Projects/effects_demo.json`, with its full-length Cue set to Loop. The demo uses 108 BPM, embedded Instrument patches and Scores, and the original HTML visualizer. The Music Layer inserts include stereo Delay, Tremolo, Bit Crusher, Warm Saturation (bypassed), Low-pass Filter, Dotted Echo, two granular assets, and three modulated delays.

`start.json` is derived from the completed version by removing the `inserts` field only from the Lead layer. All Effect assets remain in Project, so the Delay and Tremolo inserts can be rebuilt in the Inspector. Both documents are V12 and use `granular` and `modDelay`, which require MacroFlush 0.4.18 or later for playback with those effects.
