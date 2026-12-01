const path = "/projects/tutorials/sample-zones";
const zoneTable = {
  headers: ["Zone", "Audio source", "Root note", "Lowest / Highest note", "Gain"],
  rows: [["1", "Low Triangle.wav", "48", "0–59", "0.70"], ["2", "High Reed.wav", "72", "60–127", "0.56"]]
};
const loopTable = {
  headers: ["Zone", "Loop start (µs)", "Loop end (µs)", "Crossfade (µs)"],
  rows: [["1 · Low Triangle", "200000", "720000", "8000"], ["2 · High Reed", "240000", "630000", "8000"]]
};

export const sampleZonesLesson = {
  id: "sample-zones",
  title: "WAVからSample Instrumentを作り、Zoneで音を分ける",
  summary: "WAVをScoreから鳴らし、1つのInstrumentで低音と高音を切り替えます。Gateループで長い音を伸ばし、Piano Rollでキックのリズムを重ねます。",
  level: "Music / Sample Zones",
  environments: ["browser-editor", "app"],
  startProject: "/online-editor/?example=sample-zones-start",
  completedProject: "/online-editor/?example=sample-zones-complete",
  startDownload: `${path}/start.json`,
  download: `${path}/complete.json`,
  previewProject: "sample-zones-complete",
  referenceUrl: "/reference/#music-sample",
  referenceLabel: "Sample Instrument Reference",
  steps: [
    {
      title: "単一サンプルの音を聴く",
      text: "v0.4.10以降のEditorで開始用を開きます。WAVはプロジェクトに埋め込み済みです。ProjectでAfterglow Kickを選び、EditorのPrepareを押します。波形が表示されたらAuditionでキックを聴きます。このキックはOne-shotに設定されています。元の高さで鳴るMIDIノートは36です。One-shotは鍵盤を離しても、トリムの終端まで鳴ります。\n\n自分のWAVから作る場合は、ProjectでWAVを右クリックし、Create Sample Instrumentを選びます。Root noteはサンプルを元の高さで鳴らすMIDIノート番号です。設定を変えたらApplyで反映します。"
    },
    {
      title: "同じScoreを2つの音色で弾けるようにする",
      text: "ProjectでTriangle & Reedを選びます。開始用はLow Triangle.wavだけを使うGateのInstrumentです。Playを押すと、170 BPM、4/4で4小節のフレーズを聴けます。Fマイナーの低音リフに高音の和音が応え、後半で2つが重なります。この段階では、全ノートを同じWAVのピッチを変えて鳴らします。\n\nここからTriangle & Reedの設定だけを変えます。TimelineのInstrument ClipとScoreはそのまま使えます。"
    },
    {
      title: "Zoneで低音と高音を分ける",
      text: "Triangle & ReedのEditorでEdit Zonesを開きます。Zone 1のHighest noteを59にします。Addを押してZone 2を作り、Audio sourceにHigh Reed.wavを選び、表のように設定します。ModeはGate、Trim startは0、Trim endはファイル終端のままです。\n\nApplyで保存し、Prepareを押します。Audition noteを59と60に切り替えると、境界の両側で選ばれるZoneを確認できます。元の高さを比べるなら48と72を使います。",
      table: zoneTable
    },
    {
      title: "長い音が続くようにGateループを設定する",
      text: "Zoneを1つずつ選び、Loopを開いてEnable Gate loopをオンにします。表の数値はWAVの先頭からのマイクロ秒です。8000 µsは8 msで、折り返しの音を短く重ねて継ぎ目を和らげます。ループ範囲はトリム範囲内に置きます。\n\nInstrument envelopeはAttack 0.015秒、Decay 0.12秒、Sustain 0.72、Release 0.16秒です。Apply、Prepareの順に押したあと、Hold to auditionを長押ししてください。押している間はループし、離すとReleaseに入ります。完成版ではScoreの長いノートでも同じ違いが聴けます。",
      table: loopTable
    },
    {
      title: "強さで鳴らし分ける",
      text: "応用として、Zone 2（高音側）をDuplicateし、元のZone 2のHighest velocityを79、複製したZoneのLowest velocityを80にします。複製のGainを0.40にするか、別のWAVに替えてみてください。元の完成版では両Zoneともベロシティ1〜127が対象です。\n\nApplyして、同じAudition note 72をベロシティ79と80で試します。音高とベロシティの両方が範囲内に入るZoneが選ばれます。両方の範囲が重なる設定はApplyできず、該当するZoneがないノートは無音です。"
    },
    {
      title: "Piano Rollでキックのリズムを重ねる",
      text: "TimelineのKickレイヤーにあるAfterglow Kick Rhythmの左端の ▸（Expand note lane）を押して、Piano Rollを開きます。開始用のClipは、Afterglow Kickと空のScoreを使います。Snapを¼ beat（16分音符）にし、MIDIノート36（C2）の行を探します。KickのClipはコンポジション全体（0〜169フレーム）に配置済みです。\n\n各小節の1・2・3拍目、3拍目の最後の16分、4拍目の裏に1つずつ、計5つ置きます。4小節で計20打です。完成版では小節内の各ノートのベロシティを110・92・103・84・100にしています。\n\nPlayを押して、3拍目以降の間隔が詰まるキックと、低音・高音の掛け合いを聴きます。ノートは16分音符で置き、One-shotのキックはノートの長さにかかわらずWAVのトリム終端まで鳴ります。"
    },
    {
      title: "完成版を比較して保存する",
      text: "完成版をEditorで開き、Playで低音、高音、両方が重なる箇所を順に確認します。Visualでは低音が左右対称の縦線、キックがずれながら広がる円、高音が点をつないだ渦になり、ベロシティに応じて動きの強さが変わります。変更した作品はFile > Save Asで保存します。開始用は単一サンプルを使うV7、複数Zoneとループを含む完成版はV8です。完成版を開くにはv0.4.10以降のEditorかPlayerが必要です。"
    }
  ]
};

export const sampleZonesLessonEnglish = {
  title: "Build a WAV Sample Instrument with Zones",
  summary: "Play WAVs from a Score, switch between low and high samples in one Instrument, sustain long notes with Gate loops, and add a kick rhythm in the Piano Roll.",
  steps: [
    {
      title: "Listen to a single sample",
      text: "Open the starter in Editor v0.4.10 or later. The WAVs are embedded in the project. Select Afterglow Kick in Project and press Prepare in the Editor. When the waveform appears, press Audition to hear the kick. This kick uses One-shot mode and plays at its original pitch on MIDI note 36. A One-shot plays to the end of its trim range even after the key is released.\n\nTo use your own WAV, right-click it in Project and choose Create Sample Instrument. The root note is the MIDI note that plays the sample at its original pitch. Press Apply after editing the settings."
    },
    {
      title: "Play the same Score with two sounds",
      text: "Select Triangle & Reed in Project. In the starter it is a Gate Instrument using only Low Triangle.wav. Press Play to hear the four-bar phrase in 4/4 at 170 BPM. High chords answer the low F-minor riff, then the two parts overlap. At this point all notes use pitch-shifted versions of the same WAV.\n\nYou will edit Triangle & Reed while keeping the existing Instrument Clip and Score."
    },
    {
      title: "Split the keyboard into low and high Zones",
      text: "Open Edit Zones for Triangle & Reed. Set Zone 1’s Highest note to 59. Press Add to create Zone 2, choose High Reed.wav as its Audio source, and enter the values below. Keep the Mode on Gate, Trim start at 0, and Trim end at the end of the file.\n\nPress Apply, then Prepare. Set Audition note to 59 and then 60 to see which Zone plays on each side of the split. Use 48 and 72 to hear the samples at their original pitches.",
      table: zoneTable
    },
    {
      title: "Sustain long notes with Gate loops",
      text: "Select each Zone, expand Loop and turn on Enable Gate loop. The values in the table are microseconds from the start of the WAV. A crossfade of 8000 µs (8 ms) blends the audio across the loop seam. Keep the loop inside the trim range.\n\nThe Instrument envelope uses an attack of 0.015 s, decay of 0.12 s, sustain of 0.72 and release of 0.16 s. Press Apply, then Prepare. Press and hold Hold to audition to hear the loop, then let go to hear the release. The longer notes in the completed Score demonstrate the same behavior.",
      table: loopTable
    },
    {
      title: "Switch sounds by velocity",
      text: "For a variation, Duplicate Zone 2 (the high register). Set the original Zone 2’s Highest velocity to 79 and the duplicate’s Lowest velocity to 80. Try setting the duplicate’s Gain to 0.40 or assigning it a different WAV. In the supplied completed project, both Zones respond to velocities 1–127.\n\nPress Apply and try Audition note 72 at velocities 79 and 80. Playback selects the Zone whose note and velocity ranges both match. Apply rejects Zones that overlap in both ranges. A note with no matching Zone is silent."
    },
    {
      title: "Program a kick rhythm in the Piano Roll",
      text: "Press ▸ (Expand note lane) at the left edge of Afterglow Kick Rhythm on the Kick layer to open the Piano Roll. The starter Clip uses Afterglow Kick and an empty Score. Set Snap to ¼ beat (a sixteenth note) and find MIDI note 36 (C2). The Kick Clip spans the whole Composition, covering frames 0–169.\n\nIn each full bar, place five hits: on beats 1, 2 and 3, on the last sixteenth of beat 3, and on the offbeat after beat 4. Repeat for all four bars for 20 hits in total. The completed project uses velocities of 110, 92, 103, 84 and 100 for the five hits.\n\nPress Play and listen for the kick bunching up after beat 3 while the low and high parts answer each other. The notes are sixteenths, and the One-shot kick plays to the end of its WAV trim range."
    },
    {
      title: "Compare and save the completed project",
      text: "Open the completed project in the Editor and press Play to hear the low notes, high notes and both together. The Visual layer shows mirrored vertical lines for low notes, drifting rings for kicks and a spiral of connected dots for high notes. Velocity controls how strongly each graphic reacts. Save your changes with File > Save As. The starter uses a single-sample Instrument and saves as V7. The completed project uses multiple Zones and loops and saves as V8. To open it, use Editor or Player v0.4.10 or later."
    }
  ]
};
