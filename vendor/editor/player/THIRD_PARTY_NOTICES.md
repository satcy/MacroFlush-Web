# Third-party notices

This notice accompanies the Web Editor and Electron application distributions.
It covers the bundled export and Instrument compiler libraries listed below.

## Mediabunny 1.62.0

Copyright (c) 2026-present, Vanilagy and contributors.
Licensed under the Mozilla Public License 2.0 (MPL-2.0).
The library is bundled without modifications. Its covered source is available at
[the pinned npm release](https://registry.npmjs.org/mediabunny/-/mediabunny-1.62.0.tgz)
and [the upstream repository](https://github.com/Vanilagy/mediabunny).
The original license text is in [licenses/mediabunny.LICENSE.txt](licenses/mediabunny.LICENSE.txt).
MPL-2.0 applies to the covered library files; this notice does not change the
license of unrelated MacroFlush files. Recipients may obtain and use the covered
source under MPL-2.0. No ProRes extension or separately licensed codec extension
is included by this dependency.

## fflate 0.8.3

Copyright (c) 2026 Arjun Barrett.
Licensed under the MIT License; bundled without modifications.
Source: [the pinned npm release](https://registry.npmjs.org/fflate/-/fflate-0.8.3.tgz)
and [the upstream repository](https://github.com/101arrowz/fflate).
The original copyright and license text is in
[licenses/fflate.LICENSE.txt](licenses/fflate.LICENSE.txt).

## Instrument compiler

The Editor's generated `music-compiler.html` contains the dedicated compiler
Worker, including the following unmodified MIT-licensed libraries.

- Acorn 8.16.0 parses Instrument patch source. [License](licenses/acorn.LICENSE.txt)
- @noble/hashes 2.4.0 provides SHA-256 when SubtleCrypto is unavailable in the compiler sandbox. [License](licenses/noble-hashes.LICENSE.txt)

## Codecs and FFmpeg

WebCodecs uses the browser/operating system's available codecs. API availability
is not a patent license or assurance that every use of H.264/AAC is licensed.
ProRes continues to use the separately bundled FFmpeg executable. Its existing
LICENSE, README and NOTICE accompany that executable; replacing H.264 encoding
does not remove or change the license obligations for the bundled FFmpeg build.

## MIDI file import

The Editor MIDI import worker bundles [midi-file 1.2.4](https://github.com/carter-thaxton/midi-file)
without modifications. The original MIT license and copyright notice are in
[licenses/midi-file.LICENSE.txt](licenses/midi-file.LICENSE.txt).
