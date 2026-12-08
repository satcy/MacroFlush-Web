import { noteKitPatch, beatVisualCode } from "./music-beat-code.js";

// Music tutorial: an 8-beat bar (2 s at 120 BPM) with the Note Kit preset. Source: ../MacroFlush/README.md
// "Instrument Clips and Scores" and the Piano Roll in src/components/PianoRoll.tsx (MacroFlush 0.4.17).
const id = "music-beat";
const projectPath = `/projects/tutorials/${id}`;
const patchLabel = "JavaScript / Instrument patch (Note Kit preset)";

export const musicBeatLesson = {
  id,
  title: "Presetの音で8ビートを打ち込む",
  summary: "MacroFlush v0.4.5以降のMusic機能で、Note Kitプリセットのドラムを使い、2秒（1小節）の8ビートをPiano Rollで作ります。v0.4.7以降では、onNote()でタイトルもビートに合わせて動かします。",
  level: "Music / Piano Roll",
  environments: ["browser-editor", "app"],
  startProject: "/online-editor/?example=music-beat-start",
  completedProject: "/online-editor/?example=music-beat-complete",
  startDownload: `${projectPath}/start.json`,
  download: `${projectPath}/complete.json`,
  previewProject: "music-beat-complete",
  referenceUrl: "/reference/#music-workflow",
  referenceLabel: "Music Reference",
  steps: [
    { title: "開始用プロジェクトを開く", text: "「開始用プロジェクト」から、4/4の1小節を作ります。Compositionは720 × 406、60 fps、120フレーム、BPM 120に設定済みです。1拍は0.5秒、1小節は2秒です。\n\nドラムの打ち込みにはv0.4.5以降、完成版を開いて文字の動きまで試すにはv0.4.7以降のEditorを使います。" },
    { title: "Music LayerにInstrument Clipを置く", text: "Timelineのレイヤー欄を右クリックして、Add Music Layerを選びます。追加されたMusicLayer1を右クリックし、Add Instrument Clip…を選びます。選択ダイアログが表示されたら、InstrumentとScoreの両方で「(new)」を選び、Add Clipを押します。\n\nInstrument1が音色、Score1がノートの並びです。Instrument Clipはこの2つをTimelineに配置し、今回はフレーム0から1小節を受け持ちます。Timelineが狭ければ、右上のMaximize Timelineで広げます。" },
    { title: "Presetで音色を選ぶ", text: "TimelineでInstrument Clipを選ぶと、EditorパネルにInstrument1のPatchが表示されます。Preset > Drums > Note Kitを選び、Applyを押して反映します。\n\nNote Kitは、入力されたMIDIノート番号に応じて `byNote()` で音色を切り替えます。36（C2）はキック、38（D2）はスネア、42（F#2）はクローズドハイハットです。下のコードはプリセットの内容です。", code: noteKitPatch, codeLabel: patchLabel },
    { title: "Piano Rollを開き、ハイハットを置く", text: "Timeline上のInstrument Clipの左端にある ▸（Expand note lane）を押し、Piano RollのSnapを½ beatに設定します。鍵盤を縦にスクロールしてC2を探します。F#2はC2の6行上です。\n\nF#2の行と1拍目の縦線が交わる位置をダブルクリックし、長さ½拍のノートを置きます。選択したまま⌘D（WindowsではCtrl+D）を7回押すと、右へ½拍ずつ複製され、ハイハットが8つ並びます。" },
    { title: "キックとスネアを置く", text: "C2の行では1・3拍目、D2の行では2・4拍目の縦線をダブルクリックします。ハイハットが8分音符を刻み、キックとスネアが交互に鳴るパターンになります。\n\n置いたノートはドラッグで移動できます。削除するときは選択してDeleteを押します。" },
    { title: "再生して整える", text: "Playを押してパターンを聴きます。Piano Rollの鍵盤をクリックすると、個々の音も試聴できます。Velocityを押すと、ノートの強さを調整する棒が表示されます。\n\n完成版ではハイハットの表拍を100、裏拍を80にしています。裏拍にあたる2・4・6・8個目のハイハットの棒を下げ、表拍との差を聴き比べてください。裏拍にはハイハットだけがあるので、ほかの音の棒と重なりません。" },
    { title: "Visualレイヤーの文字をビートに合わせて動かす", text: "v0.4.7以降のEditorで、VisualレイヤーのHTML Clip「Title」を選び、JavaScriptを下のコードに置き換えます。`onNote()` はJavaScriptのトップレベル（`setup()` や `onFrame()` の外側）で登録します。\n\nキックで「MAKE SOME NOISE.」が大きくなり、スネアでピンクに変わって跳ね上がり、ハイハットで小さく脈打ちます。ベロシティが高いほど動きが大きくなり、動きは各ノートの開始時刻から0.18秒で収まります。\n\nコードは、フレーム内で始まるノート（`onsets`）と、フレーム開始時点で有効なノート（`active`）から反応を計算します。元データはScoreです。Playで動きを見たあと、Timelineをシークして途中のフレームも確認してください。", code: beatVisualCode },
    { title: "保存して書き出す", text: "File > Save Asで保存します。Musicを含むプロジェクトはV6形式です。開くにはv0.4.3以降、文字をビートに連動させるにはv0.4.7以降のEditorが必要です。Embedded V2書き出しはMusicに非対応です。公開PlayerでMusicを再生するにはv0.4.9以降のPlayerが必要で、再生にはホストの操作（クリックなど）が要ります。\n\n音付き動画にするには、File > Export MediaでInclude audioをオンにします。この設定でScoreに連動した文字の動きも書き出されます。H.264/AACを選べます。ProResはアプリ版で使えます。\n\nSafari 27でH.264の音付き書き出しが「Unsupported AAC access-unit configuration.」で止まる場合は、アプリ版かChromeを使ってください。" }
  ]
};

export const musicBeatLessonEnglish = {
  title: "Program an 8-beat drum pattern with a preset",
  summary: "Use the Note Kit preset drums in MacroFlush v0.4.5 or later and program a two-second, one-bar 8-beat in the Piano Roll. In v0.4.7 or later, animate the title to the beat with onNote().",
  steps: [
    { title: "Open the starter project", text: "Open the starter project to build one bar in 4/4. The Composition is set to 720 × 406 at 60 fps, with 120 frames at 120 BPM. Each beat lasts half a second, so the bar lasts two seconds.\n\nUse Editor v0.4.5 or later to program the drums, and v0.4.7 or later to open the finished project and try the animated title." },
    { title: "Place an Instrument Clip on a Music Layer", text: "Right-click the Timeline’s layer area and choose Add Music Layer. Right-click MusicLayer1 and choose Add Instrument Clip…. If a selection dialog opens, choose “(new)” for both Instrument and Score, then press Add Clip.\n\nInstrument1 defines the sound and Score1 holds the notes. The Instrument Clip places both on the Timeline for one bar starting at frame 0. If the Timeline is cramped, use Maximize Timeline in its upper-right corner." },
    { title: "Apply the Note Kit preset", text: "Select the Instrument Clip on the Timeline to show Instrument1’s patch in the Editor panel. Choose Preset > Drums > Note Kit, then press Apply.\n\nNote Kit uses `byNote()` to select a sound by MIDI note number. Note 36 (C2) is the kick, 38 (D2) is the snare, and 42 (F#2) is the closed hi-hat. The code below is the preset patch.", code: noteKitPatch, codeLabel: patchLabel },
    { title: "Open the Piano Roll and place the hi-hat", text: "Press ▸ (Expand note lane) at the left edge of the Instrument Clip and set Snap to ½ beat in the Piano Roll. Scroll the keyboard vertically to find C2. F#2 is six rows above it.\n\nDouble-click where the F#2 row meets the line for beat 1 to place a half-beat note. With that note selected, press ⌘D (Ctrl+D on Windows) seven times. Each duplicate is half a beat to the right, giving eight eighth-note hi-hats." },
    { title: "Place the kick and the snare", text: "Double-click the lines for beats 1 and 3 on the C2 row, then beats 2 and 4 on the D2 row. The hi-hat now plays eighth notes while the kick and snare alternate.\n\nDrag a note to move it. To remove it, select it and press Delete." },
    { title: "Play and refine", text: "Press Play to hear the pattern. You can also click a key on the Piano Roll keyboard to hear the individual sound. Click Velocity to show the bars that control how hard each note hits.\n\nIn the finished project, the hi-hats on the beat have a velocity of 100 and the offbeats have a velocity of 80. Lower the bars for hats 2, 4, 6 and 8 and listen to the difference. Only hi-hats fall on those offbeats, so the bars are easy to select." },
    { title: "Animate the text on the Visual layer", text: "In Editor v0.4.7 or later, select the Title HTML Clip on the Visual layer and replace its JavaScript with the code below. Register `onNote()` at the top level of the JavaScript, outside `setup()` and `onFrame()`.\n\nThe kick enlarges “MAKE SOME NOISE.”, the snare makes it jump and turn pink, and the hi-hat adds a small pulse. Higher velocity produces more movement, and the motion settles within 0.18 seconds of each note’s start.\n\nThe code reads notes beginning in the frame (`onsets`) and notes active at its start (`active`). Both come from the Score. Press Play to see the movement, then seek on the Timeline to inspect individual frames.", code: beatVisualCode },
    { title: "Save and export", text: "Choose File > Save As. Projects with Music save as V6. Opening them requires Editor v0.4.3 or later, and the title animation requires v0.4.7 or later. Embedded V2 export does not support Music. Playing Music in the public Player needs a Player of v0.4.9 or later and a gesture such as a click from the host.\n\nFor a video with sound, enable Include audio in File > Export Media. This setting also exports the title’s reaction to the Score. Choose H.264/AAC, or use the desktop app for ProRes.\n\nIf H.264 export with audio stops with “Unsupported AAC access-unit configuration.” in Safari 27, use the desktop app or Chrome." }
  ]
};
