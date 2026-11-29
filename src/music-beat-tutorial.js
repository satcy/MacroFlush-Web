import { noteKitPatch, beatVisualCode } from "./music-beat-code.js";

// Music tutorial: an 8-beat bar (2 s at 120 BPM) with the Note Kit preset. Source: ../MacroFlush/README.md
// "Instrument Clips and Scores" and the Piano Roll in src/components/PianoRoll.tsx (MacroFlush 0.4.7).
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
  referenceUrl: "/reference/#music-workflow",
  referenceLabel: "Music Reference",
  steps: [
    { title: "開始用プロジェクトを開く", text: "開始用プロジェクトをMacroFlush v0.4.5以降のEditorで開きます。720 × 406、60 fps、120フレーム（2秒）、BPM 120のCompositionがあり、音のClipはまだありません。BPM 120では4拍がちょうど2秒なので、この長さは4/4の1小節にあたります。8ビートは、この1小節を8分音符8つに分けて作ります。" },
    { title: "Music LayerにInstrument Clipを置く", text: "Timelineのレイヤー欄で右クリックし、Add Music Layerを選びます。作られたMusicLayer1を右クリックして、Add Instrument Clip…を選びます。プロジェクトにはまだInstrumentとScoreがないので、Instrument1とScore1が同時に作られ、MusicLayer1にInstrument Clipが置かれます（選択のダイアログが開いたときは、InstrumentとScoreのどちらも「(new)」の項目を選んでAdd Clipを押します）。Clipは既定で1小節ぶん、0〜120フレームの長さです。Timelineの高さが足りないときは、Timelineの右上にあるMaximize Timelineで広げます。Instrumentは音色、Scoreはノートの並び、Instrument Clipはその2つをTimelineの時間に置くものです。" },
    { title: "Presetで音色を選ぶ", text: "TimelineのInstrument Clipをクリックして選ぶと、EditorパネルにInstrument1のPatchが出ます。PresetメニューのDrumsからNote Kitを選び、Applyを押します。Presetを選んだだけではPatchは変わらず、Applyで保存されます（Undoで元の本文に戻せます）。Note Kitは、1つのInstrumentにドラムキットをまとめたPresetです。byNote()が鳴らすノートの番号で音源を切り替え、36（C2）がキック、38（D2）がスネア、42（F#2）がクローズドハイハットになります。このチュートリアルでは、下のPatchをそのまま使い、書き換えません。", code: noteKitPatch, label: patchLabel },
    { title: "Piano Rollを開き、ハイハットを置く", text: "Timeline上のInstrument Clipの左端にある ▸（Expand note lane）を押して、Piano Rollを開きます。Snapを½ beatにします。鍵盤は初期状態で高い音域が見えているので、縦にスクロールして、C2のラベルが付いた行を探します。D2はC2の2行上、F#2は6行上です。F#2の行で、小節の先頭（1拍目の縦線の上）をダブルクリックして、ノートを1つ置きます。長さはSnapと同じ½拍です。置いたノートが選ばれた状態で⌘D（WindowsではCtrl+D）を7回押すと、選択中のノートがSnapの幅ずつ右へ複製され、8分音符のハイハットが8つ並びます。" },
    { title: "キックとスネアを置く", text: "拍の線を基準に、ノートをダブルクリックで置きます。縦線は1拍ごとに引かれ、Snapが½拍なので、クリックは近い8分の位置へ吸着します。C2の行（キック）は、1拍目と3拍目の2つ。D2の行（スネア）は、2拍目と4拍目の2つです。これで、ハイハットが8分で刻み、キックが1・3拍目に、スネアが2・4拍目に入る基本の8ビートになります。位置を直すときは、ノートをドラッグします。選んで Delete で消せます。" },
    { title: "再生して整える", text: "Playを押して聴きます。最初のPlayは、クリックなどの操作で音が有効になります。Piano Rollの鍵盤をクリックしても、そのノートの音を試聴できます。ベロシティ（Velocityボタンで表示される棒）を上下にドラッグすると、ノートの強さが変わります。完成版では、ハイハットの裏拍を少し弱く（80）、表拍を100にしています。2・4・6・8番目の棒を少し下へドラッグして、刻みに強弱を付けてみましょう（これらの位置にはハイハットしかないので、棒が重なりません）。ノートの位置が拍からずれて聞こえる場合は、Snapを½ beatのまま、ノートの縦位置と拍の線を見比べてください。" },
    { title: "Visualレイヤーの文字をビートに合わせて動かす", text: "v0.4.7以降のEditorで、VisualレイヤーのHTML Clip「Title」を選び、JavaScriptを下のコードに置き換えます。onNote()はClipのトップレベルで登録します。キック（36）で文字が大きくなり、スネア（38）でピンクに変わって上へ跳ね、ハイハット（42）で小さく脈打ちます。強さはベロシティに比例し、発音時刻から0.18秒で元へ戻ります。そのフレームで始まるonsetsと、フレーム開始時に鳴っているactiveから毎回計算するため、シークしても直前の再生履歴に引きずられません。Playを押し、文字とビートの対応を確認してください。", code: beatVisualCode },
    { title: "保存して書き出す", text: "File > Save Asで保存します。音楽を含むプロジェクトはV6形式で保存され、0.4.2以前のEditorや公開Playerでは開けません。Embedded V2でも書き出せません。音を含む動画にするには、File > Export MediaでInclude audioを選び、H.264/AAC（ProResはアプリ版だけ）で書き出します。実際の書き出しの確認はアプリ版で行っていて、ブラウザ版Editorでの書き出しは確認していません。Safari 27のブラウザ版Editorでは、Include audioのH.264書き出しが「Unsupported AAC access-unit configuration.」で止まる報告があるため、アプリ版かChromeで書き出してください。BPMを変えると、Scoreの拍の時間が変わり、鳴るフレームも変わります。" }
  ]
};

export const musicBeatLessonEnglish = {
  title: "Program an 8-beat with a preset sound",
  summary: "Use the Note Kit preset drums in MacroFlush v0.4.5 or later and program a two-second, one-bar 8-beat in the Piano Roll. In v0.4.7 or later, animate the title to the beat with onNote().",
  steps: [
    { title: "Open the starter project", text: "Open the starter project in the MacroFlush v0.4.5 or later Editor. It has a 720 × 406, 60 fps, 120-frame (two-second) Composition at 120 BPM, and no sound Clips yet. At 120 BPM, four beats take exactly two seconds, so this length is one bar of 4/4. You will build the 8-beat by dividing that bar into eight eighth notes. " },
    { title: "Place an Instrument Clip on a Music Layer", text: "Right-click in the Timeline's layer area and choose Add Music Layer. Right-click the new MusicLayer1 and choose Add Instrument Clip…. The project has no Instrument or Score yet, so Instrument1 and Score1 are created together and an Instrument Clip is placed on MusicLayer1 (if a selection dialog opens, choose the items marked “(new)” for both Instrument and Score and press Add Clip). By default the Clip is one bar long, frames 0 to 120. If the Timeline is too short, enlarge it with Maximize Timeline at its top right. The Instrument is the sound, the Score is the sequence of notes, and the Instrument Clip places the two on the Timeline." },
    { title: "Choose a sound from Preset", text: "Click the Instrument Clip on the Timeline to select it, and the Editor panel shows the patch of Instrument1. Choose Note Kit under Drums in the Preset menu and press Apply. Choosing a Preset does not change the patch until you press Apply (Undo restores your previous text). Note Kit puts a drum kit in a single Instrument. byNote() switches the sound source by the number of the note being played: 36 (C2) is a kick, 38 (D2) is a snare and 42 (F#2) is a closed hi-hat. This tutorial uses the patch below as it is and does not edit it.", code: noteKitPatch, label: patchLabel },
    { title: "Open the Piano Roll and place the hi-hat", text: "Press ▸ (Expand note lane) at the left edge of the Instrument Clip on the Timeline to open the Piano Roll. Set Snap to ½ beat. The keyboard initially shows high notes, so scroll vertically until you find the row labelled C2. D2 is two rows above C2 and F#2 is six rows above. In the F#2 row, double-click at the start of the bar (on the line for beat 1) to place one note. Its length equals the Snap, a half beat. With that note selected, press ⌘D (Ctrl+D on Windows) seven times. Each press duplicates the selected note to the right by the Snap width, giving eight eighth-note hi-hats." },
    { title: "Place the kick and the snare", text: "Place notes by double-clicking, using the beat lines as your guide. A vertical line is drawn at every beat, and with Snap at ½ beat your clicks snap to the nearest eighth-note position. In the C2 row (kick), place two notes: beat 1 and beat 3. In the D2 row (snare), place two: beat 2 and beat 4. That makes the basic 8-beat: eighth-note hi-hats, kick on beats 1 and 3, and snare on beats 2 and 4. To correct a position, drag the note. Select it and press Delete to remove it." },
    { title: "Play and refine", text: "Press Play to listen. The first Play turns audio on through a gesture such as a click. Clicking a key on the Piano Roll keyboard also auditions that note. Drag a velocity bar (shown with the Velocity button) up or down to change the strength of a note. In the finished project the hi-hat upbeats are softer (80) and the downbeats are 100. Drag the 2nd, 4th, 6th and 8th bars down slightly to give the pattern a lilt (only hi-hats sit at those positions, so the bars do not overlap). If notes sound off the beat, keep Snap at ½ beat and compare each note's position with the beat lines." },
    { title: "Animate the text on the Visual layer", text: "In the v0.4.7 or later Editor, select the Title HTML Clip on the Visual layer and replace its JavaScript with the code below. Register onNote() at the top level of the Clip. The kick (36) enlarges the title, the snare (38) makes it jump up and turn pink, and the hi-hat (42) adds a small pulse. Velocity sets the strength and the effect fades over 0.18 seconds from the note start. Each frame uses onsets for notes starting in that frame and active for notes already sounding at the frame start, so seeking does not carry over the previous playback history. Press Play and watch how the text follows the beat.", code: beatVisualCode },
    { title: "Save and export", text: "Choose File > Save As. A project that uses music is saved as V6 and cannot be opened by MacroFlush 0.4.2 or earlier Editors or by the public Player. Embedded V2 export is also unavailable. To make a video with sound, choose Include audio in File > Export Media and export H.264/AAC (ProRes is desktop app only). The real export has been checked in the desktop app, and exporting from the browser Editor has not been checked. In Safari 27's browser Editor, an H.264 export with Include audio has been reported to stop with “Unsupported AAC access-unit configuration.”, so export from the desktop app or Chrome. If you change the BPM, the time each beat of the Score takes changes, and so do the frames where notes sound." }
  ]
};
