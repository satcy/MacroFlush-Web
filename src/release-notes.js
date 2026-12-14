// End-user release notes. Source: ../MacroFlush/CHANGELOG.md (developer history),
// rewritten for people who use the app, the browser Editor and the Player.
// Keep entries short and in terms of what changes for the user. Omit QA records,
// packaging internals and test coverage notes. Scope: "app" = desktop app only,
// "editor" = browser Editor, "editors" = browser Editor and desktop app,
// "player" = Player host API, "" = shared playback or Clip API behavior.

export const kindLabels = {
  new: { ja: "新機能", en: "New" },
  improved: { ja: "改善", en: "Improved" },
  changed: { ja: "変更", en: "Changed" },
  fixed: { ja: "修正", en: "Fixed" }
};

export const scopeLabels = {
  player: { ja: "Player", en: "Player" },
  app: { ja: "アプリ版", en: "Desktop app" },
  editor: { ja: "ブラウザEditor", en: "Browser Editor" },
  editors: { ja: "ブラウザEditor・アプリ版", en: "Browser Editor / Desktop app" }
};

const item = (kind, scope, ja, en) => ({ kind, scope, ja, en });

export const releases = [
  {
    version: "0.4.20",
    headline: {
      ja: "エフェクトのパラメータのオートメーションを、画面とMCPで編集できるようになりました。",
      en: "Effect-parameter automation can now be edited on screen and over MCP."
    },
    items: [
      item("new", "editors",
        "エフェクトのパラメータのオートメーションのキーを、画面で作れるようになりました。音楽のInspectorで、自動化できるパラメータ（`gain` のlevel、`softClip` のdrive、`tremolo` のdepth、外側の乾湿のgain）の横の **Key** の白抜きの菱形が、現在のフレームにキーを追加し、塗りつぶしの菱形がそのキーを開きます（フレーム・値・Step/Linearの更新、削除）。エフェクトを差し替えるときは、消えるキーの数を先に確認でき、Cancelが初期選択です。",
        "You can now create effect-parameter automation keys on screen. In the Music Inspector, the hollow diamond of **Key** beside an automatable parameter (the level of `gain`, the drive of `softClip`, the depth of `tremolo` and the outer dry/wet gain) adds a key at the current frame, and the filled diamond opens it (update or delete its frame, value and Step/Linear). Replacing an effect first shows how many keys will disappear, with Cancel as the default."),
      item("new", "editors",
        "キーのあるパラメータは、Music Layerの行のレーンになり、Curveでも編集できます。キーのドラッグと補間の変更は再生を続けたまま音に届きます（Stepは12 msの遷移を保つので、大きな変化を速くドラッグするとクリックが出ることがあります）。選択やウィンドウ幅の変更では、すべてのキーが収まるように自動で合わせます。",
        "A keyed parameter becomes a lane on the Music Layer's row and can also be edited in Curve. Dragging a key and changing an interpolation reach the sound while playback continues (a Step keeps its 12 ms transition, so dragging a large change quickly can click). Selecting a target or resizing the window fits every key automatically."),
      item("new", "app",
        "MCPに `get_effect_insert_automation`（キーを範囲で読む）と `edit_effect_insert_automation`（キーの追加・移動・削除・補間の変更・トラックの消去を、1回のUndoの原子的なバッチで適用）が加わりました。`set_layer_inserts` は、同じIDと同じエフェクトのインサートのキーを保持し、キーが消える場合は `confirmRemoveTracks: true` が必要です。",
        "The MCP gains `get_effect_insert_automation` (read keys over a range) and `edit_effect_insert_automation` (add, move or delete keys, change an interpolation or clear a track as one atomic batch in a single Undo step). `set_layer_inserts` keeps the keys of an insert with the same ID and the same effect, and needs `confirmRemoveTracks: true` when keys would disappear."),
      item("improved", "editors",
        "エフェクトのインサートの警告が、常に見えていた行から、エフェクト名の横の三角のアイコンになりました。クリックすると詳細のダイアログが開き、未使用の値はそこから消せます（1回のUndo）。",
        "An effect insert's warning moved from an always-visible row to a triangle icon beside the effect name. It opens a details dialog, where unused values can be cleared (one Undo step)."),
      item("fixed", "editors",
        "同じエフェクトのプレビューを続けて要求すると「Effect compilation was cancelled」が残る問題と、書き出し中もEffectを選べるように見える問題、Curveの値のドラッグが宣言の範囲に収まらない問題を直しました。",
        "Fixed a leftover “Effect compilation was cancelled” after repeated preview requests for the same effect, the Effect select looking usable during an export, and a Curve value drag that was not clamped to the declared range."),
      item("changed", "editors",
        "プロジェクト形式は変わりません。キーつきで保存したプロジェクトはV13で、すべてのキーを消すとV12に戻ります。0.4.19より前のビルドはV13を拒否します。公開Playerは0.4.19と同一です。",
        "The project format does not change. A project saved with keys is V13, and deleting every key returns it to V12. Builds before 0.4.19 refuse V13. The public Player is identical to 0.4.19.")
    ],
    notes: {
      ja: "実際の出力デバイス、Electron、Windows、Intel Mac、Safari、公式のSDK以外のMCPクライアントは確認しておらず、0.4.20のビルドはパッケージ化も起動もしていません。select欄にフォーカスがあるあいだはCmd+Zが無視されます（フォーカスをKeyのコントロールへ移してください）。フィルターの周波数・delayとmodDelayのfeedback・granularのmixのオートメーション、Bezierなどの補間、Music Gainのオートメーションは、この版にはありません。",
      en: "A physical output device, Electron, Windows, an Intel Mac, Safari and MCP clients other than the official SDK were not exercised, and the 0.4.20 build was neither packaged nor launched. While a select has focus, Cmd+Z is ignored (move focus to the Key control). Automation of filter frequency, of the delay and modDelay feedback and of the granular mix, Bezier and other interpolations, and automation of Music Gain are not in this version."
    }
  },
  {
    version: "0.4.19",
    headline: {
      ja: "Mixerビューとレベルメーター、保存できるMusic Gain、エフェクトのオートメーションの再生が加わりました。",
      en: "A Mixer view with level meters, a saved Music Gain, and playback of effect-parameter automation were added."
    },
    items: [
      item("new", "editors",
        "下部ドックの **Mixer** タブが加わりました。表示中のMusic Layer（最大8）と **Music Out** のストリップに、左右のレベルメーター（サンプルピークとRMS、−60〜0 dBFS。0 dBFSは解除するまで保持）、M/S、縦のGainフェーダー、Panノブ、エフェクトのインサートの有効数が並びます。メーターは表示専用で、音もプロジェクトも変えません。Music Outはlimiterのあとで測り、Audio Clipと動画は別の経路なので載りません。スライダー・フェーダー・ノブの見た目も新しくなりました（操作は同じです）。",
        "A **Mixer** tab was added to the bottom dock. The strips for the visible Music Layers (up to eight) and for **Music Out** show left/right level meters (sample peak and RMS, −60 to 0 dBFS, with 0 dBFS held until cleared), M/S, a vertical Gain fader, a Pan knob and the number of enabled effect inserts. The meters are display-only and change neither the sound nor the project. Music Out is measured after the limiter, and Audio Clips and video play through a separate path, so they are not metered. Sliders, faders and knobs also look new (they work the same)."),
      item("new", "editors",
        "Music Outのフェーダーで、Compositionの **Music Gain**（0〜1倍）を保存できます。Musicの合算を、limiterの**前**で小さくするので、大きなプロジェクトをlimiterの天井より下へ引き下げられます（増幅はありません）。Audio Clipと動画には効きません。Editor・公開Player・動画の書き出しで同じように鳴ります。1以外の値があるあいだだけV14で保存します。",
        "The Music Out fader saves the Composition's **Music Gain** (0 to 1 times). It lowers the sum of the Music **before** the limiter, so a loud project can be pulled below the limiter ceiling (there is no boost). Audio Clips and video are not affected. The Editor, the public Player and a movie export sound the same. The project is saved as V14 only while a value other than 1 exists."),
      item("new", "app",
        "MCPに `set_music_gain({ gain, compositionId? })` が加わり、`get_project_state` の `music.composition.musicMasterGain` で値を読めます。",
        "The MCP gains `set_music_gain({ gain, compositionId? })`, and `get_project_state` reports the value as `music.composition.musicMasterGain`."),
      item("improved", "editors",
        "Music LayerのInspectorで、**Inserts** が最初から開くようになり（インサートが0件でも）、余白が詰まりました。GainとPanのスライダーとエフェクトのノブは残り、それぞれの横に、VisualのInspectorと同じ動きの数値欄（クリックで入力、ドラッグでscrub）が並びます。1回のドラッグは1回のUndo、Escで復元できます。",
        "In the Music Layer Inspector, **Inserts** now opens by default (even with no inserts) and the spacing is tighter. The Gain and Pan sliders and the effect knobs stay, and each has a number field beside it that behaves like the Visual Inspector's (click to type, drag to scrub). One drag is one Undo step, and Esc restores."),
      item("new", "editors",
        "エフェクトのパラメータが、`gain` のlevel・`softClip` のdrive・`tremolo` のdepth・外側の乾湿のgainに、オートメーションのキー（StepまたはLinear）を持てるようになりました。ライブのWorklet・公開Player・書き出しが、同じDSPでサンプルごとに評価します。キーがあるときだけV13で保存します。ただし、キーを作るUIとMCPはまだなく、手で編集したプロジェクトファイルでしか使えません。",
        "Effect parameters can now carry automation keys (Step or Linear) for the level of `gain`, the drive of `softClip`, the depth of `tremolo` and the outer dry/wet gain. The live Worklet, the public Player and an export evaluate them per sample with the same DSP. The project is saved as V13 only while keys exist. There is no UI or MCP for creating the keys yet, so they work only in a hand-edited project file."),
      item("changed", "editors",
        "**0.4.18以前のEditorと公開Playerは、V13とV14を拒否します**（使うときだけその版で保存し、使わないプロジェクトは0.4.18と同じです）。公開Playerは0.4.19でV13とV14を再生します。",
        "**Editors and public Players of 0.4.18 or earlier refuse V13 and V14** (a project is saved in that version only while it uses them, and one that does not is written as in 0.4.18). The public Player of 0.4.19 plays V13 and V14.")
    ],
    notes: {
      ja: "実際の出力デバイス、Electron、Windows、Intel Mac、Safariは確認しておらず、0.4.19のビルドはパッケージ化も起動もしていません（開発版のEditorと隔離したChromeで確認）。メーターのバスが昇格するときや文書を切り替えるときの実時間の連続性、MIDI入力とMixerの組み合わせも未確認です。エフェクトのオートメーションの編集UIとMCP、フィルターの周波数とfeedbackのオートメーション、Music Gainの1を超える増幅とオートメーション、Audio Clipと動画のメーター、true peakとLUFSは、この版にはありません。",
      en: "A physical output device, Electron, Windows, an Intel Mac and Safari were not exercised, and the 0.4.19 build was neither packaged nor launched (the development Editor and isolated Chrome were used). Real-time continuity when the meter bus is promoted or the document switches, and MIDI input combined with the Mixer, were not checked either. An editing UI and MCP for effect automation, automation of filter frequency and feedback, Music Gain above 1 or automated, meters for Audio Clips and video, and true peak and LUFS are not in this version."
    }
  },
  {
    version: "0.4.18",
    headline: {
      ja: "エフェクトに granular と modDelay（コーラス・フランジャー）が加わり、エフェクトの図から数値を編集できるようになりました。",
      en: "Effects gained granular and modDelay (chorus and flanger), and the effect diagram can edit numeric values."
    },
    items: [
      item("new", "editors",
        "エフェクトの部品 **`granular`** が加わりました。`input.granular({ size, density, pitch, spread, protect, seed })` は、Layerの音をHann窓のグレインで重ねて、質感を変えます（音の長さは変わりません）。`size` は0.02〜0.2秒、`density` は1秒に5〜120、`pitch` は0.5〜2、`spread` は0〜1（広げても音圧が保たれます）、`protect: true` は打音の立ち上がりをドライのまま保ち、`seed` が同じなら同じグレインの並びになるので、ライブと書き出しは一致します。プリセットは、**Granular Texture**・**Shimmer**・**Low**・**Octave Up**・**Fine**・**Wide** です。",
        "The effect part **`granular`** was added. `input.granular({ size, density, pitch, spread, protect, seed })` overlaps the Layer's sound as Hann-windowed grains to change its texture (the length of the sound never changes). `size` is 0.02 to 0.2 s, `density` 5 to 120 per second, `pitch` 0.5 to 2 and `spread` 0 to 1 (widening keeps the level); `protect: true` keeps the attack of a hit dry, and the same `seed` gives the same grain pattern, so live playback and export match. The presets are **Granular Texture**, **Shimmer**, **Low**, **Octave Up**, **Fine** and **Wide**."),
      item("new", "editors",
        "エフェクトの部品 **`modDelay`**（コーラスとフランジャー）が加わりました。`input.modDelay({ time, depth, rate, feedback, stereo })` は、サイン波のLFOで変調する短いステレオのディレイで、ウェット信号を返します。ドライとの比率は外側の `mix` で決めます。`time` は0.001〜0.05秒、`rate` は0.05〜10 Hz、`feedback` は−0.9〜0.9（負でフランジャー向き）、`stereo` は右チャンネルのLFOの位相の進みです。プリセットは、**Chorus**・**Flanger**・**Wide Chorus** です。",
        "The effect part **`modDelay`** (chorus and flanger) was added. `input.modDelay({ time, depth, rate, feedback, stereo })` is a short stereo delay modulated by a sine LFO and returns the wet signal; an outer `mix` sets the ratio with the dry signal. `time` is 0.001 to 0.05 s, `rate` 0.05 to 10 Hz, `feedback` −0.9 to 0.9 (negative suits a flanger) and `stereo` is the right LFO's phase lead. The presets are **Chorus**, **Flanger** and **Wide Chorus**."),
      item("improved", "editors",
        "エフェクトのエディターの図が、0.4.17のInstrumentの図と同じように操作できます。ノードを選ぶとコードの該当範囲が選択され、カーソルに対応するノードが強調され、`delay`・`tremolo`・`bitcrush`・`granular`・`modDelay`・フィルター・`gain`・`softClip` の、直接書かれた数値の引数をノードから編集できます（確定ごとに1回のUndo、Escで戻します）。共有された信号・式・`param()`・`protect`・`params({...})` の宣言は、読み取り専用です。音はApplyのときだけ変わります。",
        "The effect editor's diagram can now be operated like the 0.4.17 Instrument diagram. Selecting a node selects its range in the code, the cursor highlights the matching node, and a direct numeric argument of `delay`, `tremolo`, `bitcrush`, `granular`, `modDelay`, the filters, `gain` and `softClip` can be edited from the node (one Undo per commit, Esc reverts). Shared signals, expressions, `param()`, `protect` and the `params({...})` declaration stay read-only. The sound changes only on Apply."),
      item("changed", "editors",
        "エフェクトのインサートの電源ボタンは、有効のとき青、オフのときグレーで、ツールチップは Disable effect / Enable effect になりました。保存される値は従来どおりバイパスのフラグで、Undoも変わりません。",
        "An effect insert's power button is now blue when enabled and gray when off, with the tooltip Disable effect / Enable effect. The stored value is still the bypass flag, and Undo is unchanged."),
      item("changed", "editors",
        "プロジェクト形式はV12のままです。**0.4.18より前のビルドは、`granular` と `modDelay` を「未知のメソッド」と報告します**。プロジェクトは開けますが、そのインサートのライブ再生は診断つきでドライになり、それを含む動画書き出しは失敗します。既存の部品とそのプリセットの音は変わりません。公開Playerも同様で、`music-raw-worklet.js` は約62 KBになります。",
        "The project format stays V12. **Builds before 0.4.18 report `granular` and `modDelay` as unknown methods.** The project still opens, but live playback of that insert goes dry with a diagnostic and a movie export that includes it fails. The sound of the existing parts and their presets is unchanged. The public Player behaves the same way, and `music-raw-worklet.js` grows to about 62 KB.")
    ],
    notes: {
      ja: "本体の作者が granular のプリセットを4つの素材で聴き、Texture・Shimmer・Low・Fine・Wide を採用しました（Octave Up は「まあまあ」で残しています）。modDelay のプリセットも問題ありませんでした。1人の試聴で、測定ではありません。実際の出力デバイス、Intel Mac、SafariとWindowsは確認しておらず、0.4.18のビルドはパッケージ化も起動もしていません。ピッチシフト、エフェクトのパラメータのオートメーション、図からの params({...}) の宣言の編集は、この版にはありません。192 kHzでは作業量の予算が固定なので、バイトの予算が許す構成（例: 16 msの modDelay を64段）が、128サンプルの量子を超えることがあります。",
      en: "The app’s author listened to the granular presets on four materials and adopted Texture, Shimmer, Low, Fine and Wide (Octave Up was kept as “so-so”); the modDelay presets were fine as well. That is one person’s listening, not a measurement. A physical output device, an Intel Mac, Safari and Windows were not exercised, and the 0.4.18 build was neither packaged nor launched. A pitch-shift effect, automation of effect parameters and editing the params({...}) declaration from the diagram are not in this version. At 192 kHz the work budget is fixed, so a configuration the byte budget allows (for example, 64 stages of a 16 ms modDelay) can exceed the 128-sample quantum."
    }
  },
  {
    version: "0.4.17",
    headline: {
      ja: "Music Layerに音声エフェクトを載せられるようになり、パッチ図が操作できるようになりました。",
      en: "Music Layers can now carry audio effects, and the patch diagram became interactive."
    },
    items: [
      item("new", "editors",
        "Music Layerに、Layerの音を処理する**エフェクトのインサート**を最大4つ載せられます。処理はLayerのgainとpanより前です。Projectパネルの **New Effect** で、小さな専用言語で書くEffectアセットを作り、Patchと同じようにCode / Diagram / Splitで編集します。プリセットは、Delay・Tremolo・Bit Crusher・Low-pass Filter・High-pass Filter・Warm Saturation、ディレイからトレモロへ通す例の7つです。Music LayerのInspectorの **Inserts** で、エフェクトの選択・バイパス・並べ替え・削除・パラメータの編集ができ、どの操作も1回のUndoです。",
        "A Music Layer can carry up to four **effect inserts** that process the Layer's sound before its gain and pan. **New Effect** in the Project panel creates an Effect asset written in a small dedicated language, edited like a patch with Code / Diagram / Split. Seven presets are included: Delay, Tremolo, Bit Crusher, Low-pass Filter, High-pass Filter, Warm Saturation and a delay-to-tremolo example. In the Music Layer Inspector's **Inserts**, you pick the effect, bypass it, reorder it, remove it and edit its parameters, and every operation is one Undo step."),
      item("new", "editors",
        "エフェクトの言語は、`params({...})` と `return effect(({ input }) => ...)` で書き、`lp`・`hp`・`bp`（ピーキングとシェルフも）・`gain`・`mix`・`softClip`と、状態を持つ **`delay`**（1.5秒まで）・**`tremolo`**・**`bitcrush`** が使えます。状態を持つ部品は1エフェクトに4個まで、直列だけです。Instrumentと同じ隔離したコンパイラで評価され、何も実行されません。",
        "Effects are written with `params({...})` and `return effect(({ input }) => ...)`, using `lp`, `hp`, `bp` (plus peaking and shelf), `gain`, `mix`, `softClip` and the stateful **`delay`** (up to 1.5 s), **`tremolo`** and **`bitcrush`**. An effect can have up to four stateful parts, in series only. They are evaluated by the same isolated compiler as Instruments, and nothing is executed."),
      item("new", "editors",
        "インサートのあるLayerは再生中は常駐するので、最後のノートが終わったあともディレイの尾が鳴り続けます（シーク・ループの折り返し・停止でリセット）。インサートの追加・削除・並べ替えとエフェクトの変更は次の拍の境界で、30 msのクロスフェードで入れ替わります。値とバイパスの変更はすぐに（12 msのランプで）反映されます。編集でコンパイルに失敗したときは、最後に通ったチェーンが鳴り続けます。",
        "A Layer with inserts stays resident while playing, so a delay tail keeps ringing after the last note (reset on a seek, a loop wrap and a stop). Adding, removing or reordering inserts and changing an effect apply at the next beat boundary with a 30 ms crossfade, while value and bypass changes apply at once with a 12 ms ramp. When an edit fails to compile, the last chain that compiled keeps playing."),
      item("improved", "editors",
        "動画書き出し（H.264・ProRes）のInclude audioは、インサートのあるLayerの音をオフラインの48 kHzで描画して混ぜます。範囲の途中から書き出しても、尾を含めて先頭から描画した音の切り出しと一致します。ライブの再生と違い、書き出しはコンパイルエラー・未知のエフェクト・参照切れ・予算超過で、ドライにせず、Layer・インサート・エフェクトの名前を示して失敗します。",
        "Include audio in a movie export (H.264 and ProRes) renders the sound of Layers with inserts offline at 48 kHz. A range that starts mid-Composition equals the slice of a render from the start, tails included. Unlike live playback, an export fails instead of going dry on a compile error, an unknown effect, a dangling reference or a budget excess, naming the Layer, the insert and the effect."),
      item("improved", "editors",
        "Instrumentのパッチ図が、ソースに追従するようになりました。ノードを選ぶとコードの該当範囲が選択され、コードのカーソルに対応するノードが強調され、数値リテラルはノードから編集できます（確定は1回のUndo、Escで戻します）。共有された信号・複合した式・`param()`・`raw` は読み取り専用です。音はApplyするまで変わりません。",
        "The Instrument patch diagram now follows the source. Selecting a node selects its range in the code, the code cursor highlights the matching node, and a numeric literal can be edited from the node (one Undo per commit, Esc reverts). Shared signals, composite expressions, `param()` and `raw` stay read-only. The sound changes only on Apply."),
      item("new", "player",
        "公開Playerは、インサートのあるV12のプロジェクトを再生します。エフェクトのコンパイルの失敗・予算超過・プロセッサのエラーは、`getMusicStatus()` と `musicstatechange` に `detailCode` つきで出ます。0.4.16と比べて、遅延読み込みのmusicランタイムは約34 KB（gzipで11 KB）、`music-raw-worklet.js` は約14 KBから約41 KBになります。",
        "The public Player plays V12 projects with inserts. Effect compile failures, budget excess and processor errors are reported through `getMusicStatus()` and `musicstatechange` with a `detailCode`. compared with 0.4.16, the lazily loaded music runtime grows by about 34 KB (11 KB gzipped) and `music-raw-worklet.js` from about 14 KB to about 41 KB."),
      item("new", "app",
        "MCPに、`create_effect`・`update_effect_source`・`get_effect_source`・`get_effect_diagnostics`・`set_layer_inserts` が加わりました。`set_layer_inserts` は各エフェクトのコンパイルと上限4・参照・値の範囲を検証してから、チェーン全体を1回のUndoで置き換えます。",
        "The MCP gains `create_effect`, `update_effect_source`, `get_effect_source`, `get_effect_diagnostics` and `set_layer_inserts`. `set_layer_inserts` compiles each effect and checks the limit of four, the references and the value ranges, then replaces the whole chain in one Undo step."),
      item("changed", "editors",
        "LayerにインサートがあるときかEffectアセットがあるときだけ、プロジェクトはV12で保存されます。外すと次の保存はV11以下に戻り、使わないプロジェクトは0.4.16と同じバイト列です。**0.4.16以前のEditorと0.4.16の公開Playerは、V12を拒否します。** Embedded V2書き出しもできません。",
        "A project is saved as V12 only while a Layer has inserts or an Effect asset exists. Removing them returns the next save to V11 or older, and a project that does not use them is written exactly as in 0.4.16. **Editors up to 0.4.16 and the public Player of 0.4.16 refuse V12.** Embedded V2 export is not available either.")
    ],
    notes: {
      ja: "新しいエフェクトとプリセットは、人による試聴がまだです。実際の出力デバイス、Intel Mac、SafariとWindowsは確認していません。署名済みのビルドは起動しておらず、本番（dist）の公開Playerとad-hocのパッケージ版のElectronは、隔離した実行で確認されています。granular・コーラス・フランジャー・ピッチシフト、エフェクトのパラメータのオートメーション、ボイス単位のエフェクト、センドとサイドチェイン、外部プラグインは、この版にはありません。",
      en: "Nobody has listened to the new effects and presets yet. A physical output device, an Intel Mac, Safari and Windows were not exercised, and the signed build was not launched; the production (dist) public Player and an ad-hoc packaged Electron app were checked in isolated runs. Granular, chorus, flanger and pitch-shift effects, effect-parameter automation, per-voice effects, sends and sidechain, and external plugins are not in this version."
    }
  },
  {
    version: "0.4.16",
    headline: {
      ja: "音声アセットのTime Stretchと、規則からScoreを作るscoreRule、スクリプトのノートの動画書き出しが加わりました。",
      en: "Time Stretch for audio assets, scoreRule, and scripted notes in a movie export were added."
    },
    items: [
      item("new", "editors",
        "Projectパネルで音声アセットを右クリックして **Time Stretch…** を選ぶと、音程を変えずに長さを0.75〜1.35倍にした**新しい**音声アセットを作れます。方式は、持続音やボーカル向けの **Sustain** と、打音の立ち上がりを保つ **Transients** です。**Prepare** は専用のWorkerで進捗を出しながら実行し、**Play** で原音と処理後をA/Bで聴けます。**Create audio asset** で1回のUndoで追加し、元のアセットは変わりません。対象は48 kHzの16または24-bit PCMのWAV、30秒以内です。",
        "Right-click an audio asset in the Project panel and choose **Time Stretch…** to make a **new** audio asset whose length is 0.75× to 1.35× without changing its pitch. The methods are **Sustain**, for tones and vocals, and **Transients**, which keeps the attack of a hit. **Prepare** runs in a Worker with a progress readout, **Play** compares the original and the result (A/B), and **Create audio asset** adds the result in one Undo step. The original asset is not changed. The input is a 48 kHz, 16- or 24-bit PCM WAV of up to 30 seconds."),
      item("new", "editors",
        "HTML ClipのJavaScriptに、リテラルの `scoreRule({ name, seed, lengthTicks, params, rules })` を1件書き、**Create Score from JS** で規則から通常のScoreを作れます。`seed` は必須で、同じseed・BPM・宣言からは同じノートが得られます。確認画面で内容を見てから確定し、確定後は手編集できる通常のScoreで、再生のたびの再評価はしません。",
        "A JavaScript file of an HTML Clip can hold one literal `scoreRule({ name, seed, lengthTicks, params, rules })`, and **Create Score from JS** turns the rule into a regular Score. `seed` is required, and the same seed, BPM and declaration give the same notes. You review the result in a confirmation dialog first, and after the commit it is an ordinary, hand-editable Score that is not evaluated again on playback."),
      item("new", "app",
        "H.264書き出しのInclude audioに、**Include scripted notes** が加わりました（既定はオフで、書き出しのたびに確認します）。HTML Clipが `instrument().trigger()` で鳴らしたノートを、Scoreと一緒に動画へミックスします。映像は一度だけキャプチャして再エンコードせずに結合し、欠落・遅延・予算超過はノートを黙って捨てずに書き出しを失敗にします。ProRes・PNG連番・MCP・ブラウザEditorの書き出しは、これまでどおりScoreだけです。",
        "Include audio in an H.264 export gained **Include scripted notes** (off by default and asked for every export). It mixes the notes an HTML Clip plays with `instrument().trigger()` into the movie together with the Score. The video is captured once and joined without re-encoding, and a missing, late or over-budget answer fails the export instead of silently dropping notes. ProRes, PNG sequence, MCP and browser Editor exports keep the Score-only audio."),
      item("new", "editors",
        "Instrumentのパッチエディターに、**Code / Diagram / Split** が加わりました。図は、コンパイルした信号グラフを左から右へ層に分けて描き、ノードの詳細・ズーム・キーボード操作を備えます（0.4.16の図は読み取り専用で、ソースが唯一の真実です）。Sample Instrumentにはグラフがありません。",
        "The Instrument patch editor gained **Code / Diagram / Split**. The diagram draws the compiled signal graph left to right in layers, with node details, zoom and keyboard navigation (the 0.4.16 diagram is read-only, and the source stays the only truth). A Sample Instrument has no graph."),
      item("improved", "editors",
        "エラー・警告・通知は、レイアウトを押し下げずに、ウィンドウの上端からタブとして現れます（フォーカス中はEscで閉じ、情報は4.5秒で消えます）。",
        "Errors, warnings and notices now slide in as a tab from the top edge of the window instead of pushing the layout down (Esc dismisses the tab while it has focus, and info notices disappear after 4.5 seconds)."),
      item("fixed", "editors",
        "キーボードとフォーカスの修正です。ボタンにフォーカスがあるときやダイアログの中では、Spaceで再生が切り替わらなくなりました。アセットのコンテキストメニューは、Shift+F10とメニューキーで開き、ウィンドウの内に収まります。JavaScriptファイルの削除ダイアログはCancelから始まり、フォーカスを戻します。",
        "Keyboard and focus fixes. Space no longer toggles playback from a focused button or inside a dialog, the asset context menu opens with Shift+F10 and the menu key and stays inside the window, and the JavaScript file delete dialog starts on Cancel and returns focus."),
      item("changed", "editors",
        "プロジェクト形式は変わりません（V11が最新のままです）。Time Stretchの結果は通常の音声アセットで、`scoreRule` は通常のV6のScoreを作り、動画書き出しとパッチ図は何も保存しません。",
        "The project format does not change (V11 stays the newest). A Time Stretch result is an ordinary audio asset, `scoreRule` creates an ordinary V6 Score, and the movie export and the diagram store nothing.")
    ],
    notes: {
      ja: "Time Stretchは、本体側で実素材（ドラム・ボーカル・ベース）を1人が聴き、SustainとTransientsは実用と判断されています。1人の試聴で、測定ではありません。実際の出力デバイスとデバイスの切り替え、Intel Mac、SafariとWindowsは確認していません。スクリプトのノートの書き出しは、軽い1080pの素材で確認したもので、重い映像・多声のミックス・ディスクの空きが足りない場合は確認していません。Time Stretchは実Chromeのブラウザ版Editorで確認し、パッケージ版では確認していません。ZoneごとのTime Stretch、ループや逆再生とのTime Stretch、リアルタイムの伸縮は、この版にはありません。",
      en: "In the app's own checks, one person listened to real material (drums, vocals and bass) and judged Sustain and Transients usable. That is one person's listening, not a measurement. A physical output device and a real device switch, an Intel Mac, Safari and Windows were not exercised. Scripted-note export was checked on a light 1080p fixture, not on heavy video, a many-voice mix or a full disk. Time Stretch was exercised in a real Chrome browser Editor, not in the packaged app. Zone-level Time Stretch, Time Stretch of looped or reversed audio and real-time stretching are not in this version."
    }
  },
  {
    version: "0.4.15",
    headline: {
      ja: "Sample Instrumentに、帯域制限つきの補間（Bandlimited v1）が加わりました。",
      en: "Sample Instruments can now use band-limited interpolation (Bandlimited v1)."
    },
    items: [
      item("new", "editors",
        "InspectorでSample Instrument（単独のSampleでも、Zone付きでも）を選ぶと、**Sample interpolation** で **Native**（既定。0.4.14までと同じ）か **Bandlimited v1** を選べます。Bandlimited v1は、ピッチ変更をブラウザの線形補間に任せず、必要なSampleごとにPrepareのときに、32タップのBlackman窓つきsincでピッチ変換したコピーを作り、レート1で鳴らします。実際のステムを最大12半音ずらした測定では、ブラウザの線形補間に対するSNRの中央値が+12.6 dB良くなりました（下げるときは約+25 dB、上げるときは約+10 dBで、大きく上げる音源によっては小さい、または負になります）。",
        "In the Inspector, a Sample Instrument (a Single Sample or one with Zones) offers **Sample interpolation**: **Native** (the default, exactly as in 0.4.14) or **Bandlimited v1**. Instead of leaving the pitch change to the browser's linear resampling, Bandlimited v1 derives a pitched copy of each needed Sample at Prepare time with a 32-tap Blackman-windowed sinc and plays it at rate 1. On real stems pitched by up to 12 semitones, the signal-to-noise ratio against the browser's linear resampling improved by a median of +12.6 dB (about +25 dB when pitching down, about +10 dB when pitching up, and small or negative for large upward pitches on some material)."),
      item("new", "editors",
        "対象は、ピッチが固定でループしないSampleだけです。ループは理由つきで拒否され、デコードしたソースは30秒以下、実効ピッチ（ノート・ルート・cents）は12半音以内、AudioContextは48 kHzである必要があります。Bandlimitedを使うScoreは、コピーがそろうまで再生を始めません（500 ms後に **Preparing** が出て、2秒からPauseで取り消せます）。コピーの準備ができていないライブのノートは、通知つきでスキップされ、遅れて鳴らすことも、Nativeの音に差し替えることもしません。Nativeへ戻す操作・Undo・Instrumentの削除は、ソースが欠けていても効きます。",
        "It applies to fixed-pitch, non-looping Samples only: a loop is refused with the reason, the decoded source must be 30 seconds or shorter, the effective pitch (note, root and cents) must stay within 12 semitones, and the AudioContext must run at 48 kHz. A Score that uses it waits for the derived copies before playback starts (**Preparing** shows after 500 ms, and Pause cancels the wait from 2 seconds). A live note whose copy is not ready is skipped with a notice, never played late and never replaced by the Native sound. Choosing Native, Undo, or removing the Instrument works even when the source is missing."),
      item("new", "editors",
        "Inspectorには状態欄が出て、単独のSampleは使えるMIDI範囲、Zoneは最初に合わないZoneやループ、30秒の上限を示します。有効にするとき、保存済みのScoreに範囲外のノートがある、またはZoneにループや12半音を超える端点がある場合は、理由つきで拒否されます。再生中に設定を変えると現在のフレームで止まり（Undo 1回）、次の **Play** から新しい音になります。MCPには `get_sample_interpolation` と `set_sample_interpolation` が加わりました。",
        "The Inspector shows a status area: the allowed MIDI range for a Single Sample, the first incompatible Zone or loop for Zones, and the 30-second limit. Enabling is refused, with the reason, when the saved Scores already contain a note outside the range or a Zone has a loop or an endpoint beyond 12 semitones. Changing the setting while playing stops at the current frame (one Undo step), and the next **Play** starts the new audio. MCP adds `get_sample_interpolation` and `set_sample_interpolation`."),
      item("improved", "editors",
        "動画書き出しは、範囲（プリロールとキャリーインを含む）のコピーをすべて準備してから描画します。範囲外のノート・ループ・解決できないソース（これは保存ダイアログの前に）・Workerを起動できない・描画レートが48 kHzでない、のどれかなら、Clip・Score・ノートを名指しして描画の前に失敗します。書き出しの音は、EditorとPlayerが予約するPCMと同じです。",
        "A movie export prepares every derived copy for its range (pre-roll and carry-in included) before rendering. It fails before rendering, naming the Clip, Score and note, for an out-of-range note, a loop, an unresolved source (this one even before the save dialog), a Worker that cannot start, or a render rate that is not 48 kHz. The exported audio equals what the Editor and the Player reserve."),
      item("new", "player",
        "公開Playerも、Bandlimited v1のSampleを同じように準備して鳴らします。準備にはWorkerを使うため、ホストのCSPがWorkerを禁じていると、名前つきの通知を出して何も予約しません（同じオリジンと別オリジンのWorkerは確認済みです）。",
        "The public Player prepares and plays Bandlimited v1 Samples the same way. Preparation uses Workers, so a host CSP that denies Workers shows a named notice and reserves nothing (Workers from the same origin and from another origin were checked)."),
      item("changed", "editors",
        "Bandlimited v1を選んだInstrumentを含むプロジェクトは、新しいV11形式で保存されます。Nativeは保存されないので、外すと次の保存はV10以前に戻り、使わないプロジェクトは0.4.14と同じバイト列で保存されます。**0.4.14以前のEditorと0.4.14の公開Playerは、V11を拒否します。** Embedded V2書き出しもできません。",
        "A project that contains an Instrument which selects Bandlimited v1 is saved in the new V11 format. Native is never stored, so removing it returns the next save to V10 or older, and a project that does not use it is written exactly as in 0.4.14. **Editors up to 0.4.14 and the public Player of 0.4.14 refuse V11.** Export Embedded V2 is not available either.")
    ],
    notes: {
      ja: "聴感での確認は、人による試聴をまだしていません。大きく上げる音に長いカーネルが要るかは未確定です。物理的なMIDI機器と出力デバイス、実際の出力デバイスの切り替え、配布版のアプリ、SafariとWindowsは確認していません。ループするSample・Zone単位の補間・ノート中のピッチ変更・64タップのカーネル・タイムストレッチは、この版にはありません。",
      en: "Nobody has listened to the derived audio yet, and whether large upward pitches need a longer kernel is open. A physical MIDI device, a physical output device and a real output-device switch, the packaged app, Safari and Windows were not exercised. Looped Samples, Zone-level interpolation, pitch changes during a note, a 64-tap kernel and time-stretch are not part of this version."
    }
  },
  {
    version: "0.4.14",
    headline: {
      ja: "Zoneを逆向きに鳴らせるようになり、シーク時にループを再開できるようになりました。",
      en: "Zones can now play in reverse, and looping Samples can resume on a seek."
    },
    items: [
      item("new", "editors",
        "**Edit Zones** で、各Zoneの **Playback direction**（Forward または Reverse）を選べます。Reverseのゾーンはトリムした範囲を逆向きに鳴らし、Gateのループとクロスフェードも逆向きになります。順方向と逆方向のZoneは、同じRound-robinやLayerのグループに入れられます。逆向きの音声はPrepareのときに1回だけ作られ（ループのクロスフェードがないZoneは、ソースの逆向きコピーを1つ共有します）、メモリ予算に数えられます。Editor・公開Player・動画書き出しは同じ音を出し、順方向のZoneは0.4.13とビット単位で同じです。MCPには `get_sample_zones` と `set_sample_zone_direction` が加わりました。",
        "In **Edit Zones**, every Zone has a **Playback direction** (Forward or Reverse). A reversed Zone plays its trimmed range backwards, including its Gate loop and crossfade, and reversed and forward Zones can share one round-robin or layer group. The reversed audio is derived once at Prepare (a Zone without a loop crossfade shares one reversed copy of its source) and counts against the memory budget. The Editor, the public Player and movie export play the same audio, and forward Zones are bit-identical to 0.4.13. MCP adds `get_sample_zones` and `set_sample_zone_direction`."),
      item("new", "editors",
        "Composition settingsの **Resume Sample loops on seek**（既定はオフ）をオンにすると、すでに1×で再生しているときの明示的なシーク（ルーラーの操作、矢印キー、公開Playerの `seek: true` のtick）で、新しい位置で鳴っているはずだった準備済みのGateループのSampleを、ループの位相から5 msのフェードインで復元します。Cueジャンプ・ループの折り返し・一時停止からの再開・速度変更・停止中のスクラブには効きません。準備できていない・履歴が大きすぎる・声の予算が埋まっているときは、そのノートだけ無音のまま通知され、通常のノートが優先されます。動画書き出しには影響しません。",
        "In the Composition settings, **Resume Sample loops on seek** (off by default), when on, makes an explicit seek (ruler release or click, arrow keys, the public Player's `seek: true` tick) while already playing at 1x restore the prepared Gate-loop Samples that were sounding at the new position, at their loop phase with a 5 ms fade-in. It does not apply to Cue jumps, loop wraps, resuming from pause, speed changes or scrubbing while stopped. If a note is not prepared, the history is too large or the voice budget is full, only that note stays silent with a notice, and normal notes keep priority. Movie export is not affected."),
      item("changed", "editors",
        "Reverseの Zone、または **Resume Sample loops on seek** をオンにしたプロジェクトは、新しいV10形式で保存されます。外すと次の保存はV9以前に戻り、使わないプロジェクトは0.4.13と同じバイト列で保存されます。**0.4.13以前のEditorと0.4.13の公開Playerは、V10を拒否します。** Embedded V2書き出しもできません。公開Player（0.4.14）はV10を再生します。",
        "A project with a reversed Zone, or with **Resume Sample loops on seek** on, is saved in the new V10 format. Removing them returns the next save to V9 or older, and a project without them is written exactly as in 0.4.13. **Editors up to 0.4.13 and the public Player of 0.4.13 refuse V10.** Export Embedded V2 is not available either. The public Player of 0.4.14 plays V10.")
    ],
    notes: {
      ja: "聴感・物理的なMIDI機器と出力デバイス・SafariとWindows・Developer IDの署名と公証・Intel Macは確認していません。パッケージ版のEditorで、Cueを編集した後の1回の実行で、ループの折り返しの直後に古い声のPCMが残っていたことがありました（最終の実行では期待どおりの位置で無音で、原因は分離していません）。逆向きZoneの `eof` トリムは、デコーダーが切り上げた長さを返すとき最後の1フレームを落とすことがあります（1フレーム未満）。",
      en: "Listening, physical MIDI and output devices, Safari and Windows, Developer ID signing, notarization and an Intel Mac were not exercised. In one intermediate packaged-Editor run after editing a Cue, the old voice's PCM was still present just after the expected loop wrap (the final run was silent at the expected position, and the cause was not isolated). A reversed Zone's `eof` trim can drop the last decoded frame when a decoder returns a ceiling length (under one frame)."
    }
  },
  {
    version: "0.4.13",
    headline: {
      ja: "MIDI録音の最初のノートが欠けないようになりました。",
      en: "The first notes of a MIDI recording are no longer dropped."
    },
    items: [
      item("fixed", "editors",
        "Rec（停止中から）が「recording」を表示したあと、出力クロックに対応づけた録音の開始より少し前だったため、その間に弾いたノートが「早すぎる」として捨てられ、テイクが空になることがありました（シミュレーションの80テイクのうち57で、ノートが0件）。録音は、出力クロックの境界まで開始を待ってからテイクを作りMIDIの購読を始めるので、ボタンの表示と録音されるものが一致します。待っている間のMIDIポートやチャンネルの変更は取り消しとして扱われ、AudioContextが待機中に止まると取り消されます。**Reduced timing**（出力タイムスタンプなし）では、丸められた `currentTime` が録音の開始サンプルより小さく読み直されてノートを落としていたので（20回のうち17回）、256サンプルまでの補正を受け付けます。修正後のシミュレーションでは、空のテイクは80回中0回（Patch・Sample・Zone・グループのInstrument、2声同時の20回も）、Reduced timingでも20回中0回でした。",
        "After a stopped **Rec** showed \"recording\", the Take could start slightly before the output-clock-mapped start, so notes played in that window were rejected as early and the Take could come out empty (57 of 80 simulated takes had zero notes). Recording now holds its start until the output clock boundary and only then creates the Take and subscribes to MIDI, so what the button shows and what is recorded agree. Changing the MIDI port or channel while waiting cancels the wait, and an AudioContext suspend during the wait cancels it. With **Reduced timing** (no output timestamp), the quantized `currentTime` could re-read below the start sample of a recording and drop notes (17 of 20 runs), so a back-correction of up to 256 samples is now accepted. After the fix, 0 of 80 simulated takes were empty (Patch, Sample, Zone and group Instruments, and two voices at once 20 of 20), and 0 of 20 with Reduced timing."),
      item("fixed", "editors",
        "ライブで鳴らすレイヤーのZone（V9）は、アタックの時刻を読んだあとでメンバーのグラフを作っていたため、作っている間に少し止まるとアタックのサンプルに間に合わず、レイヤーごと落ちることがありました。メンバーのグラフ・ソースの確保・出力レーンを先に用意し、時刻の読み取りを最後にして、メンバーは1つの整数サンプルで切り離したまま始め、最後につなぎます。遅れてつなぐことになった場合は、これまでどおり、一部だけが鳴ることはなく全体が見送られます。",
        "A live layered Zone (V9) built its member graphs after reading the attack-time clock, so a short stall while building could make the layer miss its attack sample and be dropped. The member graphs, source leases and output lane are now prepared first, the clock is read last, members start detached at one integer sample and are connected at the end. A late connect still fails closed with no partial layer.")
    ],
    notes: {
      ja: "保存形式は変わりません（最新はV9のままです）。ライブのノートは128サンプル（約2.7 ms）先に予約されるので、メインスレッドがそれ以上止まるとスキップされます。Scoreは遅れて鳴らさずに見送り、非表示のタブは約1秒に1回しか起きません。先読みを伸ばすことはしていません。物理的なMIDI機器・実機の出力遅延・聴感・SafariとWindowsは確認していません。",
      en: "The project format is unchanged (V9 is still the newest). A live note is reserved 128 samples (about 2.7 ms) ahead, so a main-thread stall longer than that skips it; a Score skips such notes rather than playing them late, and a hidden tab wakes about once a second. The lookahead was not extended. A physical MIDI device, real device output latency, listening, Safari and Windows were not exercised."
    }
  },
  {
    version: "0.4.12",
    headline: {
      ja: "Zoneのグループ（Round-robinとLayer）が使えるようになりました。",
      en: "Zones can now be grouped as round-robin or layers."
    },
    items: [
      item("new", "editors",
        "**Edit Zones** で、同じノート範囲・ベロシティ範囲を持つZoneを**グループ**にできます。**Round-robin**（2〜8個）はノートごとに次のメンバーを鳴らすので、同じ録音の繰り返しになりません。**Layer**（2〜4個）は全メンバーを同じ整数のアタックサンプルで同時に鳴らします（たとえば1つのドラムの弱い録音と強い録音）。Zoneは最大1つのグループに属し、グループは入れ子にできず、メンバーが1つになったグループは解消され、Zoneの合計は32個のままです。パネルには、グループ・モード・作成・追加・削除・並べ替え、グループ全体の範囲、Auditionで次に鳴るZoneと声の数が出ます。",
        "In **Edit Zones**, Zones that share the same note and velocity range can be put in a **group**. **Round-robin** (2-8 members) plays the next member on each note, so a repeated note does not repeat one recording. **Layer** (2-4 members) plays every member together at the same integer attack sample (for example a soft and a hard recording of one drum). A Zone belongs to at most one group, groups do not nest, a group left with one member dissolves, and the total stays at 32 Zones. The panel shows the group, its mode, create/add/remove/reorder, one range for the whole group, and the next Zone and voice count of an audition."),
      item("new", "editors",
        "Scoreでは、保存済みのScoreのノートの中でのグループ内の順位（開始tick、次に既存のノートID順）でZoneが選ばれるので、BPM・Clipの範囲・ほかの配置・ループ・再生や書き出しの範囲・シークの順序に依存しません。Editor・公開Player・動画書き出しは同じZoneを選びます。ライブのノート（鍵盤・MIDI・録音モニター・`instrument().trigger()`・Auditionのキー）は、実際に鳴ったときだけ進むカウンターを使います。Layerは全メンバーを一度に予約するか、1つも予約せず、声は1メンバーにつき1声と数えます。",
        "In a Score, the Zone is chosen by the note's rank inside its group among the saved Score notes (start tick, then the existing note ID order), so the choice does not depend on BPM, the Clip's in/out, other placements, loops, the playback or export range, or the order of seeks. The Editor, the public Player and movie export choose the same Zones. Live notes (Piano Roll keyboard, MIDI, the recording monitor, `instrument().trigger()`, Inspector audition) use a counter that advances only after a successful reservation. A layer reserves every member at once or none, and each member counts as one voice."),
      item("changed", "editors",
        "Zoneのグループを持つSampleを含むプロジェクトは、新しいV9形式で保存されます。グループをすべて外すと、次の保存はV8・V7以前に戻り、グループのないプロジェクトは0.4.11と同じバイト列で保存されます。**0.4.11以前のEditorと0.4.11の公開Playerは、V9を拒否します。** Embedded V2書き出しもできません。",
        "A project whose Sample Instrument has a Zone group is saved in the new V9 format. Removing every group returns the next save to V8, V7 or older, and a project without groups is written exactly as in 0.4.11. **Editors up to 0.4.11 and the public Player of 0.4.11 refuse V9.** Export Embedded V2 is not available."),
      item("new", "player",
        "0.4.12の公開PlayerはV9を開き、Round-robinとLayerのZoneをEditorと同じように鳴らします。Sampleの上限・取得の保護・診断は変わりません。",
        "The public Player of 0.4.12 opens V9 and plays round-robin and layered Zones the way the Editor does. The Sample limits, fetch guards and diagnostics are unchanged.")
    ],
    notes: {
      ja: "物理的なMIDI機器・実機の出力遅延・聴感・SafariとWindowsは確認していません。まれに起きる説明のつかないPCMの差が残っています（直接の声で1サンプルブロック早く始まった例が1回、ループの折り返しの厳密な比較で3回に1回、V8のPlayerでの途切れが1回で、いずれも原因は未確認です）。",
      en: "A physical MIDI device, real device output latency, listening, Safari and Windows were not exercised. Unpredicted intermittent PCM differences remain without a known cause (a one-block early onset once in a direct voice, 3 of 1,500 strict loop-wrap comparisons once differing in the Editor, and a V8 Player dropout once)."
    }
  },
  {
    version: "0.4.11",
    headline: {
      ja: "Sample Instrumentを、鍵盤・MIDI・コードから鳴らせるようになりました。",
      en: "You can now play Sample Instruments from the keyboard, MIDI and code."
    },
    items: [
      item("new", "editors",
        "Sample Instrument（V7、またはZoneとGateのループを持つV8）は、Scoreだけでなく、Piano Rollの鍵盤・ライブのMIDI入力・MIDI録音のモニター・HTML Clipの `instrument().trigger()` からも鳴ります。ダウンロードもデコードもオーディオエンジンの起動も、勝手には始まりません。選んだInstrumentのZoneは、信頼できる操作（Piano Rollの鍵盤の隣の **Prepare** ボタン。`ready/total` の個数が出ます。MIDIの **Connect**、**Rec**、Clipのライブ発音の許可）から準備されます。Zoneが準備できていない・割り当てがない・間に合わないノートは、数えてスキップし、遅れて鳴らしたり別のZoneに移したりしません。",
        "A Sample Instrument (V7, or V8 with Zones and Gate loops) now sounds from the Piano Roll keyboard, live MIDI input, the MIDI-recording monitor and an HTML Clip's `instrument().trigger()`, not only from a Score. Nothing starts a download, a decode or the audio engine by itself. The Zones of the chosen Instrument are prepared from a trusted action: the **Prepare** button next to the Piano Roll keyboard (it shows the `ready/total` count), MIDI **Connect**, **Rec**, or allowing the Clip's live sound. A note whose Zone is not prepared, covered or in time is counted and skipped, never played late or moved to another Zone."),
      item("new", "editors",
        "ライブのノートは128サンプル（約2.7 ms）先に予約されます（Patchは約5.3 msのままです）。**One-shot** はノートオフを無視し、**Gate** は鍵を押している間ループを保ち、ノートオフでリリースします（ノートオフが来ないループ中のGateは、警告を出して60秒で止まります）。再生速度が1/16〜16の外のノートは、Instrument・Zone・ノート・速度を名指しして報告されます。ライブの8声はPatchのノートと共有で、Scoreが優先されます（Scoreの32声は奪われません）。",
        "A live note is scheduled 128 samples (about 2.7 ms) ahead (Patch Instruments keep about 5.3 ms). **One-shot** ignores Note Off; **Gate** keeps its loop while the key is held and releases on Note Off (a looping Gate that never gets a Note Off stops after 60 seconds with a warning). A rate outside 1/16-16 names the Instrument, Zone, note and rate. The eight live voices are shared with Patch notes, and a Score keeps priority (the Score's 32 voices are never taken)."),
      item("improved", "editors",
        "`instrument().trigger()` の権限と制約（セッションだけの許可、同期の1× `onFrame()`、Clipに音のURL・PCM・デバイスを渡さない）は0.4.7のままです。SampleのClipごとの失敗は、固定の行（Invalid route、No matching Zone、Sample unprepared、Sample error、直近の理由）で表示され、取り消された許可で鳴っているノートは5 msでフェードアウトします。動画書き出しはScoreだけを書き、警告を出します。MCPは権限を与えることも、ノートを鳴らすこともできません。",
        "The rules of `instrument().trigger()` (a per-placement, session-only permission, a synchronous 1x `onFrame`, and no sound URL, PCM or device reaching the Clip) are unchanged from 0.4.7. A Clip's Sample failures are shown in fixed rows (Invalid route, No matching Zone, Sample unprepared, Sample error, latest reason), and a note sounding under a revoked permission fades out over 5 ms. A movie export still writes the Score only, with the warning. MCP cannot grant a trigger or play a note.")
    ],
    notes: {
      ja: "物理的なMIDI機器・実機の出力遅延・聴感は確認していません（遅延などの数字は、ヘッドレスChromeでの疑似入力によるものです）。Scoreの8つのリリース中の声が埋まっているときにループするライブSampleがどうなるか、長い名前の32個のZoneが新しい通知でどう表示されるかは、試していません。SafariとWindows、Developer IDの署名と公証、Intel Macも確認していません。Zoneのグループ（V9）は後の版です。",
      en: "A physical MIDI device, real device output latency and listening were not measured (the numbers come from simulated inputs in headless Chrome). How a looping live Sample behaves while the Score's 8 retiring voices are busy was not tested, and 32 Zones with long names were not rendered in the new notices. Safari, Windows, Developer ID signing, notarization and an Intel Mac were not exercised. Round-robin and layered Zones (V9) come in a later version."
    }
  },
  {
    version: "0.4.10",
    headline: {
      ja: "Sample Instrumentに、複数のZoneとGateのループが加わりました。",
      en: "A Sample Instrument can now hold several Zones and loop in Gate mode."
    },
    items: [
      item("new", "editors",
        "Sample panelの **Edit Zones** で、1つのInstrumentに最大32個のZoneを持たせられます。Zoneはそれぞれ、自分のオーディオ・ルートノート・cents・トリム・gain、ノート範囲とベロシティ範囲（整数、両端を含む）、省略できるADSRの上書きを持ちます。ノートはそれが入る1つのZoneで鳴り、**範囲が重なるZoneはApplyで拒否**され、どのZoneにも入らないノートは無音です（声も確保せず、ファイルも取得しません）。鍵盤や、複数の録音から作るドラムキットに使えます。",
        "In the Sample panel, **Edit Zones** gives one Instrument up to 32 Zones. Each Zone has its own audio, root note, cents, trim and gain, a note range and a velocity range (integers, both ends included) and an optional ADSR override. A note plays the one Zone it falls in, **overlapping ranges are refused** when you Apply, and a note no Zone covers is silent (it reserves no voice and fetches no file). Use it for a keyboard or a drum kit built from several recordings."),
      item("new", "editors",
        "**Gate** モードのZoneは**ループ**できます。ループの開始と終了（ソースの整数マイクロ秒）を決め、継ぎ目に最大20 msまたはループの4分の1の短いほうまでの直線的な**クロスフェード**を付けられます。ループはリリースの間も続き、リリースの終わりで止まるので、短いサンプルから持続音を作れます。2出力サンプルより短いループや、実際のデコード長を超えて終わるループは、Instrument・Zone・Score・ノートを名指しして拒否されます。",
        "A Zone in **Gate** mode can **loop**: set the loop start and end (integer microseconds of the source) and, optionally, a linear **crossfade** of up to 20 ms or a quarter of the loop, whichever is smaller, against the seam. The loop keeps going through the release and stops with it, so a short sample can make a sustained note. A loop shorter than two output samples, or one that ends past the real decoded length, is refused with the Instrument, Zone, Score and note named."),
      item("new", "editors",
        "Edit Zonesでは、Zoneの追加・複製・削除ができ、すべての変更が1回のUndoでApplyされます。トリムとループのマーカーは、波形上でドラッグするか、矢印キー（1 us、Shiftで1,000 us、HomeとEnd、Escapeでドラッグを取り消し）で動かせ、数値欄と連動します。Zoneのノート範囲はMIDIキーボードからも設定できます。**Audition**はボタンまたはキーを押している間、Scoreが選ぶはずの適用済みZoneを鳴らし、離すとリリースします。Zone Instrumentは、Prepareする前でもMusic Layerへ置けます。",
        "Edit Zones adds, duplicates and removes Zones and applies all changes in one Undo step. Trim and loop markers drag on the waveform and move with the arrow keys (1 us, Shift 1,000 us, Home and End, Escape cancels a drag) in step with the numeric fields, and a Zone's note range can be set from a MIDI keyboard. **Audition** plays the applied Zone that the Score would choose while you hold the button or key, and releases when you let go. A Zone Instrument can be placed on a Music Layer before it is prepared."),
      item("changed", "editors",
        "Zoneが複数ある・ノートやベロシティの範囲を絞っている・ZoneにADSRの上書きがある・ループがある、のどれかのSampleを含むプロジェクトは、新しいV8形式で保存されます。全範囲の1つのZoneでループも上書きもないSampleは、これまでどおりV7で保存されます（0.4.9で保存したV7とバイト単位で同じです）。V8のInstrumentをその形に戻すと、次の保存はV7に戻ります。**0.4.9以前のEditorと、0.4.9の公開Playerは、V8を明示的なバージョンエラーで拒否します。** Sampleがある間はEmbedded V2書き出しも使えません。MCPはInstrumentの配置と切り替えだけで、Zone・ループ・Prepare・AuditionはEditorだけです。",
        "A project whose Sample Instrument has several Zones, a restricted note or velocity range, a Zone ADSR override or a loop is saved in the new V8 format. A Sample that is one full-range Zone without a loop or an override is still written exactly as V7 (V7 files saved by 0.4.9 are byte-identical), and changing a V8 Instrument back to that shape returns the next save to V7. **Editors up to 0.4.9 and the public Player of 0.4.9 refuse V8 with an explicit version error.** Export Embedded V2 is not available while a Sample exists. MCP still only places or switches Instruments; Zones, loops, Prepare and Audition are Editor-only."),
      item("new", "player",
        "0.4.10のPlayerはV8を開き、Zoneとループ（と、そのZoneの `onNote()`）をEditorと同じように鳴らします。Sampleの上限・取得の保護・診断は変わりません。",
        "The Player of 0.4.10 opens V8 and plays Zones and loops the way the Editor does (and delivers `onNote()` for them). The Sample limits, fetch guards and diagnostics are unchanged."),
      item("improved", "editors",
        "Zoneは再生位置の5秒先まで準備され、Playは最初の5秒のZoneがそろうまで最大5秒待ちます。デコード済みのZoneは132 MiBのデコード予算の中でキャッシュされ（元のWAVとクロスフェード用のバッファを合算し、鳴っている声とリリース中の声は保持）、圧迫されたときだけ古いものから解放されるので、繰り返すキックを毎回デコードし直しません。準備が間に合わないZoneのノートは、遅れて鳴らさず、報告してスキップします。Zoneのノートが鳴っている間にScoreを編集しても、そのノートはもう再アンカーされません。",
        "A Zone is prepared five seconds ahead of the playhead, and Play waits up to five seconds for the Zones of its first five seconds. Decoded Zones stay in a cache inside the 132 MiB decode budget (original WAVs and derived crossfade buffers are counted together, and playing and releasing voices are pinned) and are released oldest first only under pressure, so a repeating kick is not decoded again. A note whose Zone is not ready is reported and skipped, never played late. Editing the Score while a Zone note sounds no longer re-anchors it."),
      item("improved", "editors",
        "Sampleが必要な動画書き出しは、保存ダイアログを開く前に、そのオーディオが解決済みかを確かめます（欠けている・拒否された・解決中のソースは書き出しを止め、ミュートされたClipは警告だけです）。WAVの取得・ヘッダー・デコードの検査は、出力を開く前に終わります。再生できないSampleのノート（再生速度が1/16〜16の外）が、プリロールを480秒まで引き延ばすことはなくなり、書き出し範囲か実際のプリロールに重なるものだけが、Instrument・Score・Clip・ノートつきで報告されます。SampleのWAVは2つずつデコードされ、30秒のモノラルWAV5本で中央値が46〜47 msから26〜31 msになりました。PCMはデコードの順序に依存しません。",
        "Before the save dialog opens, a movie export that needs a Sample checks that its audio asset is resolved (a missing, denied or still-resolving source stops it, while a muted Clip only warns). The WAV fetch, header and decode checks still finish before the output is opened. An unplayable Sample note (a rate outside 1/16-16) no longer stretches the pre-roll to 480 s: one that overlaps the export range or the real pre-roll is reported with its Instrument, Score, Clip and note. Sample WAVs decode two at a time (a median of 46-47 ms became 26-31 ms for five 30-second mono WAVs), and the PCM does not depend on the order. Score-only and Patch exports are unchanged."),
      item("fixed", "",
        "2回目に切られたSampleの声（たとえばClipの終わりで終わりかけの声が奪われたとき）が、リリースの途中で元のレベルに跳ね戻ることがありました。最初に切られたときのランプから続けるようにしました。Editor・Player・書き出しで同じ修正を共有します。",
        "A Sample voice that was cut a second time (for example stolen while it was already ending at the end of the Clip) could jump back to its original level during the release. It now continues from the first cut's ramp. The Editor, the Player and export share the fix.")
    ],
    notes: {
      ja: "聴感での確認は行っていません。SafariとWindowsでのZoneとループ、物理的なデバイス、Developer IDの署名と公証、Intel Macは確認していません。ループは再生するピッチで2出力サンプル以上が必要なので、短いループの非常に高いノートは拒否されます。ライブのシークや範囲ループの折り返しは、ループ中のノートを途中から再開せず切ります。波形のマーカーにゼロクロスへのスナップはありません。0.4.9のPlayerの検査で、1,500回の厳密なPCM比較のうち3回、Editorがループの折り返しで異なった件は、再現せず原因は未確認です。",
      en: "Not listened to. Zones and loops were not exercised in Safari or Windows, nor were physical devices, Developer ID signing, notarization or an Intel Mac. A loop must have at least two output samples at the played pitch, so a very high note of a short loop is refused. Live seeks and range-loop wraps cut a sounding looped note instead of resuming it mid-loop. Waveform markers have no snapping to zero crossings. In the 1,500 strict PCM comparisons of the 0.4.9 Player checks, 3 differed in the Editor at a loop wrap; it did not reproduce again and its cause is not found."
    }
  },
  {
    version: "0.4.9",
    headline: {
      ja: "公開Playerで、音楽（V6・V7）を再生できるようになりました。",
      en: "The public Player can now play music (V6 and V7)."
    },
    items: [
      item("new", "player",
        "0.4.9以降のPlayerは、V6・V7プロジェクトの開いているルートCompositionの音楽を再生します。標準ノードのInstrument、`raw` と `softClip` を使う声（AudioWorklet）、Sample Instrumentが対象です。時間を持つのはホストのページで、`tick` / `tickTime` が音楽を進め、何も自動では始まりません。音を出すには、準備済みのInstrument、信頼できる操作の中で同期的に呼ぶ `activateAudio(event)`、`setMediaPlaying(true)`、ホストの継続的なtick、表示されたドキュメントがそろっている必要があります。tickが約500 ms途切れる・タブが非表示・`transport.rate` が0以下・CueのStopでは無音になります。",
        "The Player of 0.4.9 or later plays the music of the open root Composition of a V6 or V7 project: standard-node Instruments, voices that use `raw` and `softClip` (an AudioWorklet) and Sample Instruments. The host's page owns time: `tick` / `tickTime` drive the music, and nothing starts by itself. Sound needs a prepared Instrument, `activateAudio(event)` called synchronously inside a trusted gesture, `setMediaPlaying(true)`, ongoing ticks from the host and a visible document. A gap of about 500 ms in ticks, a hidden tab, a `transport.rate` of 0 or below and a Cue Stop silence it."),
      item("new", "player",
        "新しいAPIは、`activateAudio()`、`getMusicStatus()` と `musicstatechange` イベント、`getMusicTime()`、`setMusicVolume()`、`setMusicMuted()`、`setPlaybackLoopRange()`、`getPlaybackState()`、`transport.rate`、オプションの `music`・`musicCompilerUrl`・`musicClock` です。`musicClock` の既定 `\"follower\"` はホストのtickに追従し、`\"audio\"` は時計を音声デバイスに任せます。`music: false` や Web Audio がない環境では、絵だけを読み込んで音は出ません。音楽を使わないプロジェクト、V5以前、新機能を使わないClipの動作は変わりません。",
        "The new API is `activateAudio()`, `getMusicStatus()` with the `musicstatechange` event, `getMusicTime()`, `setMusicVolume()`, `setMusicMuted()`, `setPlaybackLoopRange()`, `getPlaybackState()`, `transport.rate`, and the options `music`, `musicCompilerUrl` and `musicClock`. The default `musicClock: \"follower\"` follows the host's ticks, while `\"audio\"` lets the audio device run the clock. With `music: false`, or where Web Audio is unavailable, only the picture loads and there is no sound. Projects without music, V5 and earlier, and Clips that do not use the new features behave as before."),
      item("changed", "player",
        "Playerを配置するときは、`dist/player/` をディレクトリごとコピーしてください。`music-compiler.html`、`music-raw-worklet.js`、`assets/` と共有チャンクを、`macroflush-player.js` が自分のディレクトリから読みます（以前は1ファイルのコピーで足りました）。音楽のコード・コンパイラ・Workletは、音楽が有効なプロジェクトを開くときだけ取得します。音楽にはCSPの `script-src 'self'`・コンパイラ用の `frame-src`・SampleのWAV用の `connect-src` が必要で、別オリジンならCORSヘッダーも必要です。`file://` や1枚のHTMLへの埋め込みは未対応です。",
        "When you deploy the Player, copy the whole `dist/player/` directory: `macroflush-player.js` loads `music-compiler.html`, `music-raw-worklet.js`, `assets/` and shared chunks from its own directory (copying the one file used to be enough). The music code, the compiler and the Worklet are fetched only when you open a project with enabled music. Music needs `script-src 'self'` in the page's CSP, `frame-src` for the compiler and `connect-src` for Sample WAVs, plus CORS headers from another origin. Running the files from `file://` or as one inlined HTML file is not supported yet."),
      item("new", "player",
        "`setPlaybackLoopRange({ startFrame, endFrame })` で、Editorと同じように半開区間のフレーム範囲をCueより優先してループできます。音楽のあるプロジェクトや範囲を設定したときは、CueのStopがフレームを保って、明示的なシークか `go()` まで所有メディアを一時停止します。それ以外のPlayerのCueの動作は変わりません。",
        "`setPlaybackLoopRange({ startFrame, endFrame })` loops a half-open frame range the way the Editor does, ahead of Cues. For a project with music, or when a range is set, a Cue Stop now holds the frame and pauses owned media until an explicit seek or `go()`; every other Player keeps its previous Cue behaviour."),
      item("new", "player",
        "Sample InstrumentのWAVは、`activateAudio` の後にEditorと同じ検査（16・24ビットPCM、モノラルまたはステレオ、8〜96 kHz、30秒、1ファイル32 MiB、Playerあたり132 MiB）でデコードされます。Sampleだけが使うWAVはジェスチャーの前には取得せず、リダイレクトは拒否します。失敗は `sample-source-unavailable`・`sample-fetch-failed`・`sample-format`・`sample-limit`・`sample-decode-failed` で報告され、取得できないSampleだけのWAVが絵の読み込みを止めることはありません。",
        "Sample WAVs decode after `activateAudio` with the Editor's checks (16/24-bit PCM, mono or stereo, 8-96 kHz, 30 seconds, 32 MiB each, 132 MiB per Player). A WAV used only by a Sample is not fetched before the gesture, and redirects are refused. Failures are reported as `sample-source-unavailable`, `sample-fetch-failed`, `sample-format`, `sample-limit` or `sample-decode-failed`, and a Sample-only WAV that cannot be fetched no longer blocks the picture."),
      item("new", "player",
        "`onNote()` を登録したHTML Clipは、Playerでも、音の有無にかかわらずEditorと同じ順序と上限でScoreのノート行を受け取ります。再生中は `advance`（ホストがフレームを飛ばした場合を含む）、明示的なシーク・後ろへの移動・rateが0以下・`setMediaPlaying(false)` 中の移動・Cueの `go()` は `snapshot` です。一時停止中は `setMediaPlaying(false)` を呼んでください。",
        "HTML Clips that register `onNote()` receive the Score's note rows in the Player too, with or without audio, in the Editor's order and limits. A step while playing is `advance` (including a gap when the host skips frames); an explicit seek, a backward move, a rate of 0 or below, a move while `setMediaPlaying(false)` and a Cue `go()` are `snapshot`. Call `setMediaPlaying(false)` while paused."),
      item("improved", "editors",
        "準備済みのInstrumentが再生位置の近くにあるとき、Editorのライブ再生は先読みを25 msにします。シークやPlayの直後に始まるWorkletやSampleの声、メインスレッドが止まったときの標準ノートが、128〜256サンプル遅れることがあったためです。そのぶん、Playとシークはおよそ20 ms遅れて始まります。カウントイン、Piano Rollの鍵盤、Sample Audition、書き出しは変わりません。",
        "When a prepared Instrument is near the playhead, the Editor's live playback now uses a 25 ms lead. A Worklet or Sample voice that started within a few milliseconds of a seek or Play, and standard notes when the main thread stalled, could begin 128-256 samples late. Play and seek now start about 20 ms later; count-in, the Piano Roll keyboard, Sample Audition and export are unchanged."),
      item("fixed", "",
        "プロジェクトのメディアのパスが、制御文字で絶対URLを隠したまま相対パスの検査を通り抜け、別のホストへ取得に行ける問題を修正しました。EditorとPlayerは、パスに含まれるASCII制御文字を拒否し、解決後のURLがアセットの基準と同じオリジンにとどまることを確かめます。通常のスペースや日本語の名前、`../` はこれまでどおり使えます。",
        "Fixed a path check that let a media source hide an absolute URL behind control characters and make the Editor or Player fetch from another host. Both now reject ASCII control characters in such a path and check that the resolved URL keeps the asset base origin. Ordinary spaces, Japanese names and `../` still work.")
    ],
    notes: {
      ja: "聴感での確認は行っていません。SafariとWindows、物理的なデバイス、Developer IDの署名と公証、Intel Macは確認していません。バックグラウンドタブのタイマーはChromeだけで確認しています。入れ子のCompositionの中の音楽と、ライブの `trigger()` はPlayerでは鳴りません。隔離したChromeでEditorとPlayerはサンプル単位で一致しましたが、1,500回の厳密なPCM比較のうち3回、Editorがループの折り返しで異なりました（原因は未確認で、聴感への影響も測っていません）。`setProject` はAudioContextを閉じるため、別のプロジェクトを読み込んだら再度 `activateAudio` を呼んでください。",
      en: "Not listened to. Safari, Windows, physical devices, Developer ID signing, notarization and an Intel Mac were not exercised, and background-tab timers were checked in Chrome only. Music inside nested Compositions and live `trigger()` do not play in the Player. In isolated Chrome runs the Editor and the Player matched to the sample, but in 3 of 1,500 strict PCM comparisons the Editor differed at a loop wrap (cause not found, and what it sounds like was not measured). `setProject` closes the AudioContext, so call `activateAudio` again after loading another project."
    }
  },
  {
    version: "0.4.8",
    headline: {
      ja: "WAVを鳴らすSample Instrumentが使えるようになりました。",
      en: "You can now play a WAV with a Sample Instrument."
    },
    items: [
      item("new", "editors",
        "ProjectパネルでWAVを右クリックして **Create Sample Instrument** を選ぶと、そのオーディオをScoreから鳴らすInstrumentができます。**Prepare** でデコードして波形を表示し、ルートノート（0〜127、既定60）・cents（−1200〜+1200）・トリムの開始と終了・gain（0〜4）・モードとADSRを設定して **Apply** で保存します。**One-shot** はノートオフを無視してトリムの終わりまで鳴らし、**Gate** はADSRを適用してノートオフでリリースします。ピッチは `2 ** ((note - root + cents / 100) / 12)`（1/16〜16倍）に従い、タイムストレッチはしません。",
        "Right-click a WAV in the Project panel and choose **Create Sample Instrument** to make an Instrument that plays that audio from a Score. **Prepare** decodes the file and draws its waveform; set the root note (0-127, default 60), cents (-1200 to +1200), trim start and end, gain (0-4), a mode and an ADSR, then **Apply** to save. **One-shot** ignores a note-off and plays to the trim end, while **Gate** applies the ADSR and releases at the note-off. The pitch follows `2 ** ((note - root + cents / 100) / 12)` (between 1/16 and 16), and nothing is time-stretched."),
      item("new", "editors",
        "SampleはほかのInstrumentと同じように、Music Layerへ置き、ミュート・Pan・録音でき、Scoreの再生・シーク・ループ・MIDIの取り込みと録音・`onNote()` で使えます。同時発音はPatchと共通の32声（リリース中8声）です。**Audition**（フォーカス中のボタンでEnter）は、適用済みのSampleをルートノートで1回だけ鳴らします。Scoreには何も予約せず、選択やファイルの変更・書き出しの開始で止まります。",
        "A Sample is placed on a Music Layer, muted, panned and recorded like any other Instrument, and Score playback, seeking, loops, MIDI import and recording and `onNote()` all use it. Sample notes share the 32 active and 8 releasing voices with Patch notes. **Audition** (press Enter on the focused button) plays the applied Sample once at its root note; it schedules nothing in the Score and stops when you change the selection or the file, or when an export starts."),
      item("new", "editors",
        "入力は16または24ビット整数PCMのWAV（モノラルまたはステレオ、8〜96 kHz、30秒以内、1ファイル32 MiB以内）です。デコードは合計132 MiBの作業予算を共有するため、上限未満でも断られるファイルがあります。デコードできないファイルは参照を保ち、理由が表示されます。",
        "Inputs are 16- or 24-bit integer PCM WAV, mono or stereo, 8-96 kHz, up to 30 seconds and 32 MiB. The decoder keeps a shared 132 MiB working budget, so some files below those limits can still be refused. A file that cannot be decoded keeps its reference and shows the reason."),
      item("new", "editors",
        "**Include audio** の動画書き出し（H.264・ProRes）にも、SampleがPatchと一緒に混ぜられます。書き出しは固定したスナップショットに対してSampleを48 kHzで別にデコードするため、実行中に編集しても結果は変わりません。必要なSampleを解決・デコードできないときは、出力ファイルを開く前に書き出しが失敗します（ミュートされたClipの欠けたSampleは警告だけです）。",
        "An **Include audio** movie export (H.264 and ProRes) mixes Samples together with the patches. The export prepares its own 48 kHz decode of each Sample against a fixed snapshot, so editing while it runs changes nothing. A needed Sample that cannot be resolved or decoded fails the export before the output file is opened (a muted Clip's missing Sample only warns)."),
      item("changed", "editors",
        "Sample Instrumentを含むプロジェクトは、新しいV7形式で保存されます。Sampleをすべて取り除くと、次の保存は音楽を含むプロジェクトのV6に戻ります。**0.4.7以前のEditorはV7を明示的なバージョンエラーで拒否し、この時点の公開Playerも音楽を含むプロジェクトとして拒否します**（公開Playerは0.4.9から音楽を再生します）。Sampleがある間はEmbedded V2書き出しも使えません。MCPの `create_instrument_clip` と `set_instrument_clip` は、Editorで準備と適用が済んだSampleを配置・切り替えられます。Sampleの作成・設定・Prepare・AuditionをするMCPツールはありません。",
        "A project that contains a Sample Instrument is saved in the new V7 format. Removing every Sample makes the next save return to V6 for a music project. **Editors up to 0.4.7 refuse V7 with an explicit version error, and the public Player of this version refuses it as it refuses every music project** (the public Player plays music from 0.4.9). Export Embedded V2 is not available while a Sample exists. MCP's `create_instrument_clip` and `set_instrument_clip` can place or switch to a Sample that has been prepared and applied in the Editor; no MCP tool creates a Sample, changes its settings, prepares it or auditions it."),
      item("improved", "editors",
        "Piano RollのC行が `C4 · 60` のようにMIDIノート番号つきで表示されます。鍵盤・ノート・ベロシティのバー・鍵盤選択のメッセージにも番号が出ます（`C♯4 (61)`）。レイアウトと行の高さは変わりません。",
        "The Piano Roll's C rows now read like `C4 · 60`, and the keyboard keys, notes, velocity bars and the keyboard-selection message carry the number too (`C♯4 (61)`). The layout and row height are unchanged.")
    ],
    notes: {
      ja: "聴感での確認は行っていません。SafariとWindows、物理的な出力、長いSampleや密なScore、差し替えたソースファイルは確認していません。リサンプルにはブラウザの補間を使うため、明るい音を大きく上げると折り返しノイズが出ます。フォーカス中のAuditionボタンでSpaceを押すと、Timelineの再生が始まります（操作はEnter）。",
      en: "Not listened to. Safari, Windows, a physical output, long Samples, dense Scores and a replaced source file were not exercised. Resampling uses the browser's interpolation, so bright material pitched far up aliases. Pressing Space on the focused Audition button starts Timeline playback instead (Enter operates it)."
    }
  },
  {
    version: "0.4.7",
    headline: {
      ja: "HTML ClipがScoreのノートに反応でき、コードからInstrumentを鳴らし、ノートからScoreを作れるようになりました。",
      en: "An HTML Clip can now react to Score notes, sound an Instrument from code and create a Score from a note list."
    },
    items: [
      item("new", "editors",
        "HTML Clipで `onNote(callback)` または `onNote(filter, callback)` を使うと、Scoreのノートに合わせて絵を動かせます。ClipのJavaScriptのトップレベルに最大8件まで登録でき、EditorのプレビューとInclude audioの書き出しで、`onFrame()` より先に呼ばれます。コールバックは、そのフレームのノートオンとオフ（`onsets` / `releases`）、鳴っているノート（`active`）、`phase`（`advance` か `snapshot`）、取りこぼした行の数（`dropped`）を受け取ります。シークや逆再生の後は `active` から描き直し、一度だけの演出は `phase === \"advance\"` のときの `onsets` で行います。Score・Instrument・Layer・音域（`minPitch` / `maxPitch`）で絞り込め、既定では聴こえる配置だけが対象です。",
        "In an HTML Clip, `onNote(callback)` or `onNote(filter, callback)` lets the picture follow the Score's notes. Register up to eight at the top level of the Clip's JavaScript; in the Editor preview and in an Include audio export they run before `onFrame()`. The callback receives the frame's note-ons and note-offs (`onsets` / `releases`), the notes being held (`active`), `phase` (`advance` or `snapshot`) and the number of rows it could not deliver (`dropped`). After a seek or reverse playback, redraw from `active`; run a one-shot effect from `onsets` when `phase === \"advance\"`. Filter by Score, Instrument, Layer or pitch range (`minPitch` / `maxPitch`); by default only audible placements count."),
      item("new", "editors",
        "`onNote()` の受け取る行は、保存済みのScoreが元です。ライブのMIDI入力や、音声エンジンが実際に鳴らした声は反映されません。入れ子のComposition、インスタンス、3Dオブジェクトの子、p5のisolated replay、リモートリソースを持つClipは対象外で、警告が出ます。古いEditorと公開Playerでは使えません。保存形式は変わりません。",
        "The rows `onNote()` delivers come from the saved Score, so live MIDI input and the voices the audio engine actually sounds are not reflected. Clips in a nested Composition, an instance, a child of a 3D object, isolated p5 replay or with remote resources are not supported and get a warning. Older Editors and the public Player cannot use it. The project format does not change."),
      item("new", "editors",
        "ルートのHTML Clipを選んだInspectorの **Live sound** で、別名（alias）とInstrument・Music Layerを結び、そのセッションの許可を与えると、コードから `instrument(\"bass\").trigger({ note: 48, vel: 96, durationTicks: 240 })` で試しに鳴らせます。同期の `onFrame()` の中で、通常速度の前向き再生中だけ使えます。同時に鳴るのは最大8声で、Scoreのノートが優先されます。許可はセッション内だけで、コードの編集では維持され、プロジェクトを開き直すと再設定が必要です。試験音は書き出しには入らず、対象の配置があると書き出しの前に確認と警告が出ます。",
        "In the Inspector's **Live sound** for a root HTML Clip, map an alias to an Instrument and a Music Layer and grant permission for the session, and the code can sound it as a trial with `instrument(\"bass\").trigger({ note: 48, vel: 96, durationTicks: 240 })`. It works from a synchronous `onFrame()`, only during forward playback at normal speed. Up to eight voices sound at once, and Score notes have priority. The permission lasts for the session and survives code edits; reopening the project requires setting it again. The trial sound is not part of an export, and an export asks and warns first when affected placements exist."),
      item("new", "editors",
        "HTML ClipのJavaScriptに、リテラルの `scoreNotes({ name, lengthTicks, notes })` を1件書き、編集を適用してから **Create Score from JS** を選ぶと、コードを実行せずに宣言を読み、確認の後でScoreとInstrument Clipを作ります。ノートの位置は1拍960 tickで、診断にはファイル名・行・列が付きます。生成は1回のUndoで、もう一度作ると別のScoreができます。",
        "Write one literal `scoreNotes({ name, lengthTicks, notes })` in an HTML Clip's JavaScript, apply your edits and choose **Create Score from JS**: the Editor reads the declaration without running the code and, after you confirm, creates a Score and an Instrument Clip. Notes sit on a 960-tick quarter note, and diagnostics carry the file name, line and column. Generation is one Undo step, and running it again creates a separate Score."),
      item("fixed", "editors",
        "Inspectorでパラメータの行を選ぶと、選択行の背景のせいでスクロールの幅が親より5pxほど広がっていました。見た目は変えずに、レイアウトの幅が広がらないようにしました。",
        "Selecting a parameter row in the Inspector could widen its scroll area by about 5 px because of the selected row's background. It looks the same now, and the layout width no longer grows.")
    ],
    notes: {
      ja: "聴感での確認は行っていません。Chromeでの操作確認が中心で、SafariとWindows、配布版のアプリは確認していません。ライブ発音は、物理的な音と遅延を確認していません。逆再生での `onNote()` はNodeでの確認です。",
      en: "Not listened to. Checks were mostly in Chrome; Safari, Windows and the packaged app were not exercised. For live sound, physical sound and latency were not verified. `onNote()` during reverse playback was checked in Node only."
    }
  },
  {
    version: "0.4.6",
    headline: {
      ja: "MIDIファイルの取り込みと、MIDIキーボードの演奏・録音ができるようになりました。",
      en: "You can now import MIDI files and play and record a MIDI keyboard."
    },
    items: [
      item("new", "editors",
        "**File > Import MIDI...**（Projectパネルの音楽ボタンにも同じ項目）で、Standard MIDI File（`.mid` / `.midi`、フォーマット0・1）を読み込めます。何かを変える前に、最初のテンポと拍子、Scoreごとのノート数、無視されるイベント、ノートの警告を確認ウィンドウで見られます。ノートがあるトラックとチャンネルごとに1つのScoreができ（最大64）、ノートは960 tick / 拍の位置のまま入ります。Instrument Clipへの配置は手で行います。取り込みは1回のUndoです。",
        "**File > Import MIDI...** (also in the Project panel's music button) reads a Standard MIDI File (`.mid` / `.midi`, format 0 or 1). Before anything changes, a confirmation window shows the first tempo and time signature, the note count of each Score, the events that are ignored and the note warnings. Each track and channel that holds notes becomes one Score (up to 64), with notes kept at their positions at 960 ticks per beat. Placing them on Instrument Clips is still done by hand. The import is one Undo step."),
      item("new", "editors",
        "取り込みでは、CompositionのBPMと拍子は変わりません。**Apply the file's first tempo to the Composition BPM** をOnにすると、ファイルの最初のテンポをBPMに反映できます（明示のテンポがあるときだけ。既存のInstrument Clipの鳴るフレームが変わると警告します）。8 MiB・128トラック・100,000ノートなどの上限を超えるファイルや、フォーマット2・SMPTE分解能のファイルは、理由つきで断られ、プロジェクトは変わりません。",
        "The import leaves the Composition's BPM and time signature alone. Turn on **Apply the file's first tempo to the Composition BPM** to use the file's first tempo (only when the file has an explicit tempo; it warns that existing Instrument Clips will sound at different frames). A file over limits such as 8 MiB, 128 tracks or 100,000 notes, or a format 2 or SMPTE-division file, is refused with a reason and the project does not change."),
      item("new", "editors",
        "Piano Rollの **MIDI** ボタンで、MIDIキーボードをつないで演奏できます。**Connect** を押したときだけブラウザにMIDIアクセスを求め（SysExは使いません）、入力ポートとチャンネルを選ぶと、弾いた音がPiano Rollが試聴しているInstrumentで鳴ります。接続はPiano Rollを閉じる、別のClipのロールを開く、別のドキュメントを開くと切れます。デバイス名はプロジェクトにも保存領域にも残りません。",
        "The Piano Roll's **MIDI** button lets you connect a MIDI keyboard and play. Only when you press **Connect** does it ask the browser for MIDI access (never with SysEx); pick an input port and a channel, and what you play sounds the Instrument the Piano Roll is auditioning. The connection drops when you close the Piano Roll, open another Clip's roll or open another document. Device names are not saved in the project or in storage."),
      item("new", "editors",
        "Timelineの再生ボタンの隣の **Rec** で、弾いた演奏をScoreに録音できます。Instrument Clipを選び、MIDI入力をつないで再生すると、再生ヘッドの位置から録音が始まります。Stopでテイクが閉じ、再生は続きます。ノートの時刻はオーディオクロックから決まります。一時停止・シーク・ループ・速度やテンポの変更・Clipの外に出たときなどは、そこまでの録音を残して自動で止まります。",
        "**Rec**, next to Play on the Timeline, records what you play into a Score. Select an Instrument Clip, connect a MIDI input and play, and recording starts at the playhead. Stop closes the take and playback goes on. A note's time comes from the audio clock. Recording stops by itself, keeping what was captured, on a pause, seek, loop, speed or tempo change, or when the playhead leaves the Clip."),
      item("new", "editors",
        "Timelineの **Take** ボタンで **Review MIDI Take** を開き、録音されたノートと、範囲外・長さ0・停止で閉じたノートの数を確認してから **Apply** で既存のScoreに追加します（1回のUndo。Scoreは置き換えません）。**Quantize**（Off・1/4・1/8・1/16）はApplyのときに一度だけかかり、テイク自体は変わりません。**MIDI Recording Settings** には、4拍の **Count-in** と **Metronome**（どちらも既定でOff）があり、クリックはScore・プロジェクト・書き出しに入りません。",
        "The Timeline's **Take** button opens **Review MIDI Take**: check the recorded notes and the counts of notes outside the range, rounded to zero length or closed at stop, then **Apply** adds them to the existing Score (one Undo step; the Score is not replaced). **Quantize** (Off, 1/4, 1/8, 1/16) is applied once at Apply and never changes the take itself. **MIDI Recording Settings** has a 4-beat **Count-in** and a **Metronome** (both Off by default); the clicks never become part of a Score, the project or an export."),
      item("fixed", "app",
        "ウィンドウが低いとき、Fileメニューの下の項目がTimelineの行の下に隠れてクリックできないことがありました。Fileメニューが前面に出て、見える高さに収まります。",
        "On a short window, the File menu's lower items could sit under the Timeline's rows and could not be clicked. The File menu now stays on top and fits the visible height.")
    ],
    notes: {
      ja: "聴感での確認は行っていません。MIDIの取り込みはChromeと配布版のmacOSアプリで確認し、MIDI入力・録音は、実際のMIDI機器やIACバスを使わず、Chromeを疑似のMIDIAccessで操作して確認しました。録音の実際のタイミング誤差は測っておらず（目標は95%のノートが10 ms以内）、Safari・Windowsは確認していません。ファイルのテンポの変化・プログラム・コントローラー・ピッチベンドは取り込まれず、録音されるのはノートだけです。",
      en: "Not listened to. The import was driven in Chrome and the packaged macOS app; MIDI input and recording were driven in Chrome with a simulated MIDIAccess, with no physical MIDI device or IAC bus. The real timing error of a recording is not measured (the goal is 95% of notes within 10 ms), and Safari and Windows were not exercised. The file's tempo changes, programs, controllers and pitch bend are not imported, and only notes are recorded."
    }
  },
  {
    version: "0.4.5",
    headline: {
      ja: "Patchで、ノート番号ごとに音源を選べるようになりました。",
      en: "A patch can now choose its sound by note number."
    },
    items: [
      item("new", "editors",
        "Patchで `byNote()` が使えます。たとえば `byNote([[36, kick], [[48, 59], bass]], fallback)` のように書くと、鳴らすノートの番号に応じて音源が切り替わります。キーは0〜127の整数か、その範囲です。重なり、入れ子、指定のない番号に既定がない場合はエラーになります。1つの音色の中に、キック・スネア・ハイハットのようなドラムキットをまとめられます。",
        "Patches can use `byNote()`. Write something like `byNote([[36, kick], [[48, 59], bass]], fallback)` and the sound switches with the number of the note being played. Keys are integers from 0 to 127, or ranges of them. Overlaps, nesting, and uncovered notes without a fallback are errors. One Instrument can now hold a whole drum kit of kick, snare and hi-hat."),
      item("new", "editors",
        "Patchエディタの **Preset** に **Note Kit** を追加。ノート36でキック、38でスネア、42でハイハットが鳴ります。エディタは `byNote()` の補完と説明を表示します。",
        "The Patch editor's **Preset** menu gains **Note Kit**: note 36 plays a kick, 38 a snare and 42 a hi-hat. The editor completes `byNote()` and shows its documentation."),
      item("improved", "app",
        "MCPの `get_instrument_diagnostics` が、`byNote()` のキーの重なり、指定のない範囲、上限の超過を、ソースの位置つきで知らせます。",
        "MCP `get_instrument_diagnostics` reports overlapping `byNote()` keys, uncovered ranges and exceeded limits with source positions."),
      item("changed", "editors",
        "`byNote()` を使わないPatchは、これまでと同じ結果になります。Patchのコンパイラが新しくなるため、コンパイル済みの内部キャッシュだけが最初に1回作り直されます。保存したPatchは変わりません。",
        "A patch that does not use `byNote()` gives the same result as before. Because the patch compiler is new, only the internal compiled cache is rebuilt once; saved patches do not change.")
    ],
    notes: {
      ja: "聴感での確認は行っていません。Safari、Windows、配布版のアプリでの `byNote()` は確認していません。",
      en: "Listening checks were not done, and `byNote()` was not tried in Safari, on Windows or in packaged builds."
    }
  },
  {
    version: "0.4.4",
    headline: {
      ja: "音楽に、配置ごとのパラメータとオートメーション、ミキサー（Pan・Solo）が加わりました。",
      en: "Music gains per-placement parameters and automation, plus a mixer with Pan and Solo."
    },
    items: [
      item("new", "editors",
        "Instrument Clipが、InstrumentのPatchで宣言した数値（`params()`）を、配置ごとに上書きできます。同じInstrumentを、Patchを複製せずに別の音で使えます。Inspectorでパラメータごとに値を入力し、Resetで既定に戻せます。Patchを編集して残った値は **Undeclared values** に並び、1つずつ消せます。",
        "An Instrument Clip can override the numbers an Instrument's patch declares with `params()`, so one Instrument sounds different in each placement without copying the patch. Enter a value per parameter in the Inspector and Reset to return to the default. Values left over after the patch changes are listed under **Undeclared values** and can be cleared one by one."),
      item("new", "editors",
        "配置の `gain` とフィルターの `cutoff` を、キーフレームでオートメーションできます。Timelineにパラメータごとの細いレーンが出て、**Open in Curve** で全面のCurveビューで編集できます。キーは整数フレームで、Step・Linear・イージング・Bezierを使えます。再生・試聴・動画書き出しは同じ計画で動くので、シークやループのあとも正しい値から始まります。自動化できない項目は、理由つきで拒否されます。",
        "A placement's `gain` and filter `cutoff` can be automated with keyframes. The Timeline shows a compact lane per parameter, and **Open in Curve** edits it in the full Curve view. Keys sit on whole frames and use Step, Linear, easings or Bezier. Playback, auditioning and the movie export share one plan, so values are right after a seek or a loop. Controls that cannot be automated are refused with a reason."),
      item("new", "editors",
        "Patchに、数値の比較と `select(条件, a, b)`、`.gain(level).env(adsr(...))` の短い書き方、ノートオフで短くフェードする `releaseFade`、`voice()` の中で `raw()` を混ぜる書き方、`.softClip(drive)` が加わりました。使わないPatchは、これまでと同じ結果です。",
        "Patches gain numeric comparisons and `select(cond, a, b)`, the short form `.gain(level).env(adsr(...))`, `releaseFade` for a short fade at note-off, a way to mix a `raw()` branch inside `voice()`, and `.softClip(drive)`. A patch that uses none of them gives the same result as before."),
      item("new", "editors",
        "ミキサーを追加。Music Layerに **Pan**（−1〜1）と **Solo**、Instrument Clipに **Pan** が加わりました。Timelineの行にM・S・Pan、InspectorにLayer mixとClip mixが出ます。Soloを使うと、Soloのレイヤーだけが鳴ります（Muteが優先）。動画書き出しは、除かれたレイヤーを一覧します。Panを使わないプロジェクトは、これまでと同じ音で書き出されます。",
        "A mixer is added. A Music Layer gains **Pan** (-1 to 1) and **Solo**, and an Instrument Clip gains **Pan**. The Timeline row shows M, S and Pan, and the Inspector shows Layer mix and Clip mix. With Solo, only soloed layers sound (Mute wins), and a movie export lists the layers that were left out. A project that does not use Pan exports with the same sound as before."),
      item("new", "app",
        "MCPに `get_instrument_clip_automation` と `edit_instrument_clip_automation` を追加。AIクライアントが、配置のキーを読み、まとめて編集できます。`set_music_layer` と `set_instrument_clip` は `pan` を、`set_music_layer` は `solo` も受け取ります。",
        "MCP gains `get_instrument_clip_automation` and `edit_instrument_clip_automation`, so an AI client can read and batch-edit a placement's keys. `set_music_layer` and `set_instrument_clip` take `pan`, and `set_music_layer` also takes `solo`."),
      item("new", "app",
        "相対パスのメディアが、プロジェクトのフォルダから読み込まれるようになりました。画像・動画・フォント・音声ステムのURLが `media/icon.png` のような相対パスでも、**File > Open** や `--project` で開けば解決されます。以前は、そうしたアセットがすべて読み込めませんでした。フォルダの外を指すパスは拒否されます。別のフォルダへのSave Asは、メディアが付いてこないため、書き込む前に拒否されます。",
        "Relative media paths now load from the project's folder. A project whose image, video, font or audio-stem URLs are relative, such as `media/icon.png`, resolves them when opened with **File > Open** or `--project`. Before, every such asset failed to load. Paths that point outside the folder are rejected, and Save As to a different folder is refused before anything is written because the media would not follow."),
      item("fixed", "",
        "読み込めない画像や動画があると、再生ヘッドがループしたあとにプレビューが止まり、音だけが続くことがありました。確定した失敗はそのClipの問題として知らされ、プレビューは最後の正常なフレームを保ち、そのClipの範囲を離れると描画が戻ります。0.4.3以前にもあった問題です。",
        "When an image or video could not be loaded, the preview could freeze after the playhead looped while the audio kept playing. A confirmed failure is now reported for the Clip that needs it, the preview keeps the last good frame, and drawing resumes once the playhead leaves that Clip. The problem also existed in 0.4.3 and earlier."),
      item("changed", "",
        "0.4.4より前のEditorは、中立でないPanやSoloを持つプロジェクトを、無視せずに拒否します。配置のパラメータ・オートメーション・Pan・Soloを使わないプロジェクトは、これまでと同じに保存されます。",
        "Editors from before 0.4.4 reject a project with a non-neutral Pan or Solo instead of ignoring it. A project that uses none of placement parameters, automation, Pan or Solo is saved as before.")
    ],
    notes: {
      ja: "聴感での確認と物理的な音と映像の同期は測っていません。SafariとWindowsでの音楽と相対パスのメディアは確認していません。音楽の公開Player対応、MIDI、サンプルのInstrument、AudioクリップのPan・Soloは、このバージョンには含まれません。",
      en: "Listening checks and physical audio/video sync were not measured, and music and relative media were not tried in Safari or on Windows. Music in the public Player, MIDI, sample Instruments and Pan / Solo for Audio Clips are not part of this release."
    }
  },
  {
    version: "0.4.3",
    headline: {
      ja: "音楽機能が加わりました。Instrument・Score・Piano Rollで、MacroFlushが自分で合成する音を鳴らせます。",
      en: "Music arrives: play sound that MacroFlush synthesizes itself with Instruments, Scores and a Piano Roll."
    },
    items: [
      item("new", "editors",
        "音楽機能を追加。**Instrument**（音色のPatch）と**Score**（ノート）を作り、Timelineの **Music Layer** に置く **Instrument Clip** で参照します。Projectパネルの音楽ボタンまたはCompositionメニューから作成し、レイヤーを右クリックして **Add Instrument Clip...** を選ぶか、ProjectのInstrumentやScoreをMusic Layerへドラッグします。Music LayerにはInstrument Clipだけを置け、muteとgainがあり、マスクやエフェクトなど映像の処理には関わりません。",
        "Music is here. Create an **Instrument** (a patch) and a **Score** (notes), then reference them from an **Instrument Clip** on a **Music Layer** in the Timeline. Create them from the Project panel's music button or the Composition menu, then right-click a layer and choose **Add Instrument Clip...**, or drag an Instrument or Score from Project onto a Music Layer. A Music Layer holds Instrument Clips only, has mute and gain, and is kept apart from visual processing such as masks and effects."),
      item("new", "editors",
        "Timelineに **Piano Roll** を追加。表示は All・Visual・Music で切り替えます。ノートの追加・移動・リサイズ・削除、スナップ、ベロシティ、矢印キーでの編集ができ、ドラッグは1回のUndoです。1つのScoreには最大100,000ノートを置けます。InstrumentとScoreは使うすべての配置で共有されるので、1つだけ変えたいときはScoreを複製して付け替えます。",
        "The Timeline gains a **Piano Roll**; switch the view between All, Visual and Music. Add, move, resize and delete notes, snap, set velocity and edit with the arrow keys; one drag is one Undo step. A Score holds up to 100,000 notes. An Instrument or Score is shared by every placement that uses it, so duplicate the Score and reassign it when you want to change just one."),
      item("new", "editors",
        "Instrumentの音色は、小さな専用言語のPatchで書きます。サイン波・三角波・ノコギリ波・矩形波、フィルター（lp・hp・bp）、gain、mix、ADSRに加えて、ノイズ（`noise()`）、周波数のスイープ（`sweep()`）、余韻まで鳴り切るワンショット（`oneShot`）が使えます。作れない音色のための制限つきの `raw()` もあります。JavaScriptとしては実行されず、隔離された環境で検証されます。Applyで保存し、再生中は次の拍で切り替わります。新しい版が失敗しても、前の正常な版が鳴り続けます。",
        "An Instrument's sound is written as a patch in a small dedicated language. It offers sine, triangle, saw and square waves, filters (lp, hp, bp), gain, mix and ADSR, plus noise (`noise()`), frequency sweeps (`sweep()`) and one-shots that ring out in full (`oneShot`), and a restricted `raw()` for voices the graph cannot express. It is not run as JavaScript and is validated in an isolated environment. Apply saves it, and playback switches to it on the next beat. If the new version fails, the previous good one keeps playing."),
      item("new", "editors",
        "Patchエディタに **Preset** メニューを追加。**Drums**（Kick・Snare・Hand Clap・Cowbell・Closed / Open Hi-Hat・Crash Cymbal・Tom Low / Mid / High・Rim Shot）は、サンプルを使わないオリジナルのPatchです。選んでもApplyを押すまで反映されず、Undoで元の本文に戻せます。どのドラムも短いノートで余韻まで鳴ります。",
        "The Patch editor gains a **Preset** menu. **Drums** (Kick, Snare, Hand Clap, Cowbell, Closed / Open Hi-Hat, Crash Cymbal, Tom Low / Mid / High and Rim Shot) are original patches that use no samples. Choosing one takes effect only when you press Apply, and Undo restores your text. Every drum rings out in full even from a short note."),
      item("new", "editors",
        "Instrument ClipがTimelineと一緒に鳴ります。再生・一時停止・シーク・Cueジャンプ・ループ・速度変更・編集に追従し、同時に鳴る声数には上限があり（32声＋リリース8声）、共通のリミッターを通ります。最初のPlayはクリックなどの操作で始まり、先頭のノートが欠けないよう、最大約0.4秒待ってから鳴り始めます。Piano Rollのキーボードで音色を試聴することもできます。",
        "Instrument Clips play along with the Timeline. They follow play, pause, seek, Cue jumps, loops, speed changes and edits, with a cap on simultaneous voices (32 plus 8 releasing) and a shared limiter. The first Play starts from a click or similar gesture and waits up to about 0.4 seconds so the first notes are not dropped. You can also audition an Instrument on the Piano Roll keyboard."),
      item("new", "editors",
        "動画の書き出しで **Include audio** を選ぶと、Instrument Clipがコンポジションのオーディオクリップと一緒に混ぜられます（H.264/AAC・ProRes。ProResはアプリ版専用）。入れ子のCompositionの中のInstrument Clipは混ぜられず、警告が出ます。音声オフの書き出しとPNG連番は、音楽に触れません。",
        "With **Include audio** on, a movie export mixes Instrument Clips with the composition's audio clips (H.264/AAC and ProRes; ProRes is desktop app only). Instrument Clips inside nested Compositions are not mixed and a warning says so. Audio-off exports and PNG sequences never touch music."),
      item("changed", "",
        "音楽を使うプロジェクトだけ、新しいV6形式で保存されます。音楽を取り除けば、次の保存はこれまでの形式に戻ります。V6のファイルは、0.4.2以前のEditorと公開Playerでは開けません（Playerは \"Music projects are not supported by this Player version.\" を返します）。つまり、音楽はPlayerでは再生できません。Export Embedded V2 も、音楽があるプロジェクトではできません。",
        "Only projects that use music are saved in the new V6 format; remove the music and the next save returns to the usual format. A V6 file cannot be opened by 0.4.2 and earlier Editors or the public Player (the Player reports \"Music projects are not supported by this Player version.\"), so music cannot play in the Player. Export Embedded V2 is also unavailable for a project with music."),
      item("new", "app",
        "MCPに音楽のツールを11個追加。Instrumentの作成・Patchの取得と保存・診断の確認、Scoreの作成とノートの取得・一括編集、Music LayerとInstrument Clipの作成と設定を、AIクライアントから行えます。ノートの編集は、1つでも不正があると全体を取り消し、問題のノートを示します。音はMCPからは鳴り始めず、最初のPlayは画面での操作が必要です。",
        "MCP gains 11 music tools. An AI client can create Instruments, read and save patches and check diagnostics, create Scores and read and batch-edit notes, and create and set Music Layers and Instrument Clips. A note edit is rejected as a whole, naming the offending note, if anything is invalid. MCP cannot start audio, so the first Play needs a gesture in the app window."),
      item("improved", "editors",
        "Projectパネルが、幅の決まっていない場所に置かれても、アセットの操作ボタンに手が届く幅を保つようになりました。",
        "The Project panel keeps its full width even when placed without a sized parent, so its asset actions stay reachable.")
    ],
    notes: {
      ja: "実際の書き出しの確認はアプリ版で行いました。物理的な音と映像の同期、出力デバイスの遅延、聴感での確認は測っていません。SafariとWindowsでの音楽の再生も確認していません。音楽の公開Playerへの対応と、オーディオクリップの同じクロックでの再生、パラメータのオートメーション、MIDIの読み書き、サンプルのInstrumentは、このバージョンには含まれません。",
      en: "Real exports were checked in the desktop app. Physical audio/video sync, output-device latency and listening checks were not measured, and music was not tried in Safari or on Windows. Music in the public Player, audio clips on the same clock, parameter automation, MIDI import/export and sample Instruments are not part of this release."
    }
  },
  {
    version: "0.4.2",
    headline: {
      ja: "Playerが、読み込みの進み具合をイベントで知らせるようになりました。",
      en: "The Player now reports loading progress through events."
    },
    items: [
      item("new", "player",
        "`createClipPlayer()` が返すplayerが `loadstart`・`progress`・`load`・`canplay`・`error` のイベントを受け取れます。`progress` は、リンクされたメディアと音声ステムの取得の進み具合を、標準の `ProgressEvent` で伝えます。すべてのファイルが `Content-Length` を返すときだけ、全体の大きさ（`total`）が分かります。",
        "The player that `createClipPlayer()` returns now receives `loadstart`, `progress`, `load`, `canplay` and `error` events. `progress` reports how far linked media and audio stems have been fetched, as a standard `ProgressEvent`. The total (`total`) is known only when every file reports a `Content-Length`."),
      item("new", "player",
        "`load` は `player.ready` が解決したときに発火します。`canplay` は、最初のフレームの画像・動画・音声が使える状態になると、その後に最大1回発火します。失敗したメディアは待たずに `event.failed` に並び、時間切れの場合は `event.timedOut` が `true` になります。`canplay` は再生や描画を始めません。必要なら、そのあとで `tick` してください。",
        "`load` fires when `player.ready` resolves. `canplay` fires at most once afterwards, when the images, videos and audio of the first frame are usable. Failed media do not block it and are listed in `event.failed`, and `event.timedOut` is `true` after a timeout. `canplay` never starts playback or drawing, so call `tick` afterwards if you need to."),
      item("changed", "player",
        "`setProject()` や `openComposition()` は新しい読み込みを始め、前の読み込みのイベントは破棄されます。最初の読み込みのイベントを受けるには、`createClipPlayer()` の直後にリスナーを追加してください。",
        "`setProject()` and `openComposition()` start a new load and discard the previous one's events. To see the first load's events, add your listeners right after `createClipPlayer()`.")
    ]
  },
  {
    version: "0.4.1",
    headline: {
      ja: "1つのHTML Clipに、複数のJavaScriptファイルを持たせられるようになりました。",
      en: "One HTML Clip can now hold several JavaScript files."
    },
    items: [
      item("new", "editors",
        "コードエディタのJSタブに **JavaScript file** セレクターを追加。ファイルの追加・名前変更・上下の移動・削除ができます。MacroFlushは、並んだ順に、ファイルを1つのスクリプトとして実行するので、関数や変数、`setup` や `onFrame` は共有され、トップレベルの初期化は順に動きます。",
        "The JS tab of the code editor gains a **JavaScript file** selector to add, rename, move and remove files. MacroFlush runs them in the listed order as one script, so functions, variables, `setup` and `onFrame` are shared and top-level initialization runs in order."),
      item("improved", "editors",
        "ファイルごとに、エディタ・Undo履歴・診断が分かれます。エラーはファイル名と元の行・列つきで表示され、補完は同じClipのほかのファイルの関数・クラス・変数も、由来のファイル名つきで提案します。",
        "Each file has its own editor, Undo history and diagnostics. Errors show the file name with the original line and column, and completion also suggests functions, classes and variables from the Clip's other files, labelled with their file."),
      item("changed", "",
        "2つ以上のファイルを持つClipを含むプロジェクトだけ、V5形式で保存されます。0.4.0以前は、V5を1つに結合して実行せず、拒否します。PlayerとすべてのExportはV5を読めます。",
        "Only a project with a Clip that has two or more files is saved as V5. 0.4.0 and earlier reject V5 instead of running it as one merged script. The Player and every export read V5."),
      item("changed", "editors",
        "**File > Export Embedded V2...** は、ファイルを1つの `source.js` に結合します。ダウンロードの前に確認のダイアログで伝え、キャンセルすると何も保存されません。編集中のClipの順序と名前は、そのままです。",
        "**File > Export Embedded V2...** combines the files into one `source.js`. A confirmation dialog says so before the download, and Cancel saves nothing. The Clip you are editing keeps its order and names."),
      item("new", "app",
        "MCPで、複数ファイルのClipを扱えるようになりました。`get_clip_source`・`update_html_clip_source`・`update_html_clip_sources`・`patch_html_clip_source` が `fileId` を受け取り、`list_html_clip_javascript_files` と `edit_html_clip_javascript_files` が加わりました。",
        "MCP can now work with multi-file Clips. `get_clip_source`, `update_html_clip_source`, `update_html_clip_sources` and `patch_html_clip_source` accept `fileId`, and `list_html_clip_javascript_files` and `edit_html_clip_javascript_files` are new.")
    ]
  },
  {
    version: "0.4.0",
    headline: {
      ja: "3DのScriptが、書いた変更を保ったまま動かせるようになりました。",
      en: "3D Scripts can now keep their changes between frames."
    },
    items: [
      item("new", "",
        "3DアセットのScriptに Manual restore を追加。Camera・Light・Null・Mesh（Modelは対象外）で、InspectorのScript stateから選びます。選ぶと `onFrame` が `state` と `jumped` を受け取り、Scriptが書いた値は、戻すまで残ります。従来の動作（restore-each-frame）は既定のままです。",
        "Manual restore for 3D asset Scripts. For a Camera, Light, Null or Mesh (not a Model), choose it under Script state in the Inspector. `onFrame` then receives `state` and `jumped`, and what the Script writes stays until it restores it. The existing behavior (restore-each-frame) is still the default."),
      item("new", "",
        "`state.restore()`・`state.set()`・`state.mix()`・`state.snapshot()` で値を戻す・書く・補間する・保存できます。Meshでは `state.positions` で頂点を直接動かせます。キーフレームのあるキーと、Aim中のCameraの回転はTimelineが管理するため、書き換えられません。",
        "`state.restore()`, `state.set()`, `state.mix()` and `state.snapshot()` put values back, write them, interpolate them and save them. On a Mesh, `state.positions` moves vertices directly. Keys with keyframes, and a Camera's rotation under Aim, stay with the Timeline and cannot be overwritten."),
      item("new", "",
        "Jump の設定で、シーク・コマ送り・Cueジャンプ・ループの折り返し・逆再生・書き出しの開始のときに状態を戻すか（Reset、既定）、持ち越すか（Keep state）を選べます。通常の再生、一時停止、速度の変更では戻りません。",
        "The Jump setting chooses whether the state is restored (Reset, the default) or carried over (Keep state) on a seek, frame step, Cue jump, loop wrap, reversal or export start. Normal playback, pausing and speed changes never reset it."),
      item("new", "app",
        "MCPに `set_3d_script_state` を追加。AIクライアントから、3DアセットのScript stateとJumpを設定できます。",
        "MCP gains `set_3d_script_state`, which lets an AI client set a 3D asset's Script state and Jump."),
      item("improved", "",
        "Inspectorに、Script stateとJumpの行を追加しました。Scriptが操作するキーと、Timelineなどが管理するキーの数を示す Key ownership の表示もあります。設定は、そのアセットを使うすべての配置で共通で、Undo 1回分です。",
        "The Inspector gains Script state and Jump rows, plus a Key ownership summary showing which keys the Script controls and which belong to the Timeline. The settings are shared by every placement of the asset and are one Undo step."),
      item("changed", "",
        "Manual restore を使うプロジェクトだけ、新しいV4形式で保存されます。それ以外のプロジェクトは、これまでと同じ形式で保存されます。V4のファイルは、以前の0.3.x系のEditorと公開Playerでは開けません（エラーを表示します）。また、Export Embedded V2 はできません。",
        "Only projects that use Manual restore are saved in the new V4 format; every other project is saved exactly as before. A V4 file cannot be opened by earlier 0.3.x Editors or the public Player (they show an error), and Export Embedded V2 is refused."),
      item("changed", "player",
        "単独のPlayerでManual restoreのプロジェクトを再生するときは、ホスト側のシークやクロックの折り返しで `player.tick(frame, { transport: { seek: true } })` と伝えます。Player自身のCueの折り返しは自動で扱われます。",
        "To play a Manual restore project in a standalone Player, pass `player.tick(frame, { transport: { seek: true } })` on the host's own seeks and clock wraps. The Player's own Cue wraps are handled automatically."),
      item("fixed", "",
        "3DアセットのInspectorで、Asset・Target・Parent・Aim target・Transition・Durationなどの行の右端がそろっていなかったのを修正しました。",
        "Fixed the right edges of rows such as Asset, Target, Parent, Aim target, Transition and Duration not lining up in the 3D asset Inspector."),
      item("fixed", "",
        "Safariで、Feedback Editorの背景が元のフレームの外に描かれる問題を修正しました。",
        "Fixed the Feedback Editor background being drawn outside the source frame in Safari.")
    ]
  },
  {
    version: "0.3.20",
    headline: {
      ja: "ターミナルからOSCを有効にして起動できるようになりました。",
      en: "Launch the app with OSC already running from the terminal."
    },
    items: [
      item("new", "app",
        "起動オプション `--osc` / `--osc-in <port>` / `--osc-out <host:port>` を追加。ターミナルからOSCを開始し、受信ポート（既定9000）と送信先（既定127.0.0.1:9001）を指定できます。`--osc` なしのポート・送信先指定は、OSCタブの初期値だけを変更します。起動済みのアプリのOSC設定は、再度起動しても変わりません。",
        "New launch options `--osc`, `--osc-in <port>` and `--osc-out <host:port>` start OSC from the terminal and set the receive port (default 9000) and destination (default 127.0.0.1:9001). Without `--osc`, port and destination options only prefill the OSC tab. Launching a second instance does not change the running app's OSC settings."),
      item("improved", "app",
        "OSCの送信先にホスト名とIPv6（例 `[::1]:9001`）を指定できます。OSCタブの送信先でも使えます。オプションが不正な場合やポートが使用中の場合は、OSCを停止したままエラーを表示し、アプリは通常どおり起動します。",
        "OSC destinations now accept hostnames and IPv6 addresses such as `[::1]:9001`, in the OSC tab too. If an option is invalid or the port is in use, the app still starts, leaves OSC off and shows an error."),
      item("fixed", "app",
        "再生中に `/transport/play` を受信すると、Timelineが止まってしまう問題を修正しました。再生中の `play`、停止中の `pause` は何も変えません。",
        "Fixed the Timeline freezing when `/transport/play` arrived while it was already playing. Sending `play` while playing, or `pause` while paused, now does nothing."),
      item("changed", "app",
        "OSCの `/composition/open` で別のCompositionへ切り替えると、フレーム0で停止した状態で開きます。",
        "Switching compositions with OSC `/composition/open` now opens the new composition paused at frame 0.")
    ],
    notes: {
      ja: "受信側がIPv4のみの場合、`localhost` が `::1` に解決されると届かないことがあります。その場合は `127.0.0.1` を指定してください。",
      en: "If the receiving program listens on IPv4 only, `localhost` may resolve to `::1` and nothing arrives. Use `127.0.0.1` instead."
    }
  },
  {
    version: "0.3.19",
    headline: {
      ja: "OSCでTimelineやレイヤーを操作でき、ターミナルからプロジェクトを開けます。",
      en: "Control the Timeline and layers over OSC, and open projects from the terminal."
    },
    items: [
      item("new", "app",
        "OSCで再生を操作できます。`/transport/play`・`/transport/pause`・`/transport/stop`・`/transport/frame <n>`・`/transport/step [n]`、そして `/composition/open <name>` でCompositionを切り替えます。",
        "OSC can now drive playback: `/transport/play`, `/transport/pause`, `/transport/stop`, `/transport/frame <n>`, `/transport/step [n]`, plus `/composition/open <name>` to switch compositions."),
      item("new", "app",
        "OSCでレイヤーの表示を切り替えられます。`/layers/<name>/visible` に真偽値または 0 / 1 を送ります（Effect layerも対象）。",
        "OSC can show or hide a layer: send a boolean or 0 / 1 to `/layers/<name>/visible` (Effect layers included)."),
      item("new", "app",
        "ターミナルからプロジェクトを開けます。`--project <path>` を付けて起動するか、macOSの `open -a` でMacroFlushを指定してJSONファイルを開きます。起動中のアプリがあれば、そのウィンドウで開きます。",
        "Open a project from the terminal with `--project <path>`, or use macOS `open -a` to open a JSON file with MacroFlush. If the app is already running, the project opens in its existing window."),
      item("new", "",
        "HTML Clipから、直接の配置先Compositionの名前とIDを `getCompositionName()` / `getCompositionId()` で取得できます。名前の変更は次のtickで反映され、IDは変わりません。",
        "HTML Clips can read their directly containing composition's name and ID with `getCompositionName()` and `getCompositionId()`. A rename is reflected on the next tick; the ID stays the same."),
      item("new", "",
        "Clipからカスタムパラメータを一覧できます。`clip.paramNames` と `clip.listParams()` を追加しました。",
        "A Clip can now list its custom parameters with `clip.paramNames` and `clip.listParams()`."),
      item("new", "",
        "`clip.isNew.<name>` で、カスタムパラメータが前回処理したtickから変わったかを判定できます。初回とClipのINフレームではtrueになり、シークやステップでも履歴を更新します。Inspector・OSC・キーフレームなどから届く変化が対象で、Clip自身による書き込みは対象外です。",
        "`clip.isNew.<name>` reports whether a custom parameter changed since the previous processed tick. It is true on the first tick and at the Clip's IN frame; seeks and steps also update its history. It detects incoming changes from sources such as the Inspector, OSC and keyframes, excluding the Clip's own writes."),
      item("fixed", "app",
        "Compositionパネルを最小化すると、`sendOsc()` が送信を止めてしまう問題を修正しました。OSCが有効な間は、パネルを隠してもClipが動き続けます。",
        "Fixed `sendOsc()` stopping when the Composition panel was minimized. While OSC is on, Clips keep running with the panel hidden."),
      item("fixed", "editor",
        "Safariで、ループの2周目以降に音声の位置補正を繰り返して途切れる問題を軽減しました。ループ先頭の短い無音や再生の遅れは残ります。",
        "Reduced repeated audio stalls after the first loop in Safari by avoiding repeated position corrections. A short gap at the loop head and playback latency remain."),
      item("changed", "app",
        "未保存のFeedback記録や未適用のFeedback編集がある間は、MCPの `open_composition` で別のCompositionへ切り替えられません。OSCの `/composition/open` も同じです。",
        "While Feedback work is unresolved (a fresh take or unapplied edits), MCP `open_composition` and OSC `/composition/open` refuse to switch to another composition.")
    ]
  },
  {
    version: "0.3.18",
    headline: {
      ja: "マルチタッチのFeedbackと、Feedbackをその場で直せるエディタが加わりました。",
      en: "Multi-touch Feedback, and an editor for fixing Feedback in place."
    },
    items: [
      item("new", "editors",
        "マルチタッチのFeedbackに対応しました。Record FeedbackでPointer modeにMulti-touchを選び、同時に記録する接点数の上限を指定します。保存したマルチタッチ割り当ての再生には、対応版のEditor・Playerが必要です。",
        "Multi-touch Feedback is now supported. Choose Multi-touch as the Pointer mode in Record Feedback and set the maximum number of simultaneous contacts to record. Saved touch bindings require a compatible Editor or Player for playback."),
      item("new", "editors",
        "Feedback Editorを追加。ProjectのEdit…、またはInspectorのEdit source…から開き、ストロークの移動・伸縮、点の編集、リサンプル、描き足しができます。**Add as new Feedback…** か確認付きの **Replace original…** で反映すると、プロジェクトのUndo 1回分になります。下書きはメモリ上だけに保持され、プロジェクトのSaveでは未適用の編集を保存できません。",
        "A new Feedback Editor opens from Project Edit… or Inspector Edit source…. Move or stretch strokes, edit points, resample or draw new strokes. **Add as new Feedback…** or the confirmed **Replace original…** applies the result as a single project Undo step. Drafts exist only in memory; saving the project does not save unapplied edits."),
      item("new", "",
        "Clipのコードで、記録したポインタを `onMouseDown` / `onMouseMove` / `onMouseUp` で受け取れます。Inspectorで割り当てず、Feedbackアセット名を指定して読むこともできます。コールバックは前進再生と連続フレームの書き出し時に届き、シークや一時停止では実行されません。",
        "Clip code can receive a recorded pointer through `onMouseDown`, `onMouseMove` and `onMouseUp`. A named Feedback asset can also be read without an Inspector assignment. Callbacks run during forward playback and sequential export, not during seeks or pauses."),
      item("new", "editors",
        "Project内のComposition・HTML Clip・Feedbackを右クリックで複製できます（`名前_copy`）。FeedbackはJSONとして書き出せます。",
        "Right-click a Composition, HTML Clip or Feedback in Project to duplicate it (`name_copy`). Feedback can also be exported as JSON."),
      item("new", "",
        "Centiの `rect()` が、5番目の引数で角丸の四角形を描けます。`strk2fill(points, wid?, sub?)` で、線の輪郭をポリゴンとして取得できます。",
        "Centi `rect()` draws rounded rectangles with a fifth argument, and `strk2fill(points, wid?, sub?)` returns the outline polygon of a polyline."),
      item("fixed", "editors",
        "ボタンを押したまま記録が終わったFeedbackが、編集画面でストロークなしに見える問題を修正しました。修正前に保存された、ボタンを離すイベントのない記録は、引き続き読み取り専用です。",
        "Fixed Feedback recordings ending with the button held appearing to have no strokes in the editor. Earlier recordings missing a button-release event remain read-only."),
      item("fixed", "editors",
        "Inspectorでキーフレームの値を変えると、イージングがリセットされる問題を修正しました。",
        "Fixed editing a keyframe value in the Inspector resetting its easing."),
      item("fixed", "editors",
        "非表示のマスターのインスタンスを含む入れ子のCompositionを書き出すと失敗する問題を修正しました。",
        "Fixed export failing for a composition that nests an instance of a hidden master."),
      item("fixed", "app",
        "ProRes書き出しで、音声の最後が少し早く終わる問題を修正しました。",
        "Fixed ProRes exports whose audio ended slightly before the video.")
    ]
  },
  {
    version: "0.3.17",
    headline: {
      ja: "ブラウザEditorでもH.264とPNG連番を書き出せるようになりました。",
      en: "H.264 and PNG sequence export in the browser Editor."
    },
    items: [
      item("new", "editor",
        "PNG連番をブラウザEditorから書き出せます。ブラウザが許可すればフォルダへ直接、そうでなければ1つのZIPとして保存します。透明は保持されます。",
        "Export PNG sequences from the browser Editor, straight into a folder when the browser allows it or as a single ZIP otherwise. Transparency is kept."),
      item("changed", "editors",
        "H.264の書き出しは、ブラウザ・システムのエンコーダー（WebCodecs）を使い、品質はビットレート（Mbps、既定8）で指定します。サイズは2px以上の偶数が必要で、透明部分は黒になります。",
        "H.264 export now uses the browser or system encoder (WebCodecs) and is set by bitrate in Mbps (default 8). Dimensions must be even and at least 2 px, and transparency is flattened onto black."),
      item("improved", "editors",
        "Export Mediaの設定を専用ダイアログで編集できます。範囲・サイズ・縦横比・音声・ビットレートを、ブラウザEditorとアプリ版で同じ手順で設定できます。ProResプロファイルの選択はアプリ版専用です。",
        "Export Media has a dedicated settings dialog. Set the range, size, aspect lock, audio and bitrate through the same workflow in the browser Editor and desktop app. ProRes profiles are available only in the desktop app."),
      item("improved", "editors",
        "H.264に音声を含めて書き出したとき、映像と音声の開始位置がずれないよう調整しました。",
        "H.264 exports with audio now keep sound and picture aligned from the first frame."),
      item("improved", "app",
        "ProRes書き出しは、完了するまで既存のファイルを置き換えません。失敗やキャンセルでも、以前のファイルが残ります。",
        "ProRes export no longer replaces an existing file until it finishes, so a failed or cancelled export keeps the earlier file.")
    ]
  },
  {
    version: "0.3.16",
    headline: {
      ja: "サイズのキーフレーム補間と、色の変化カーブの編集に対応しました。",
      en: "Size keyframe interpolation and color easing in Curve."
    },
    items: [
      item("new", "editors",
        "配置ごとにサイズのキーフレームを補間できます（InspectorのInterpolate size）。p5以外のHTML Clip・画像・動画・Composition参照が対象で、既定はこれまでどおり値を保持します。CurveではWidth / Heightをpxで表示します。",
        "Interpolate size keyframes per placement through Inspector > Interpolate size, for non-p5 HTML Clips, images, videos and composition references. The default still holds values as before; Curve shows Width and Height in px."),
      item("improved", "editors",
        "Curveで色の変化カーブを編集できます。キーにスウォッチと色の帯を表示し、イージングとBezierを調整できます。",
        "Curve can now edit color transitions. Keys show swatches and a color band, with Easing and Bezier controls.")
    ]
  },
  {
    version: "0.3.15",
    headline: {
      ja: "コードのサイズ指定とInspectorが連動するようになりました。",
      en: "Code size settings and the Inspector now stay in sync."
    },
    items: [
      item("improved", "editors",
        "トップレベルのインラインsetupコールバックに直接書いた `size(720, 360)` / `sz(720, 360)` の数値を書き換えると、編集中のHTML Clip配置のInspectorのサイズも更新されます（Undo 1回分）。動的な値や名前空間経由の呼び出しは対象外です。",
        "Editing numeric literals in a direct `size(720, 360)` or `sz(720, 360)` call inside a top-level inline setup callback also updates the edited HTML Clip placement's Inspector size, as one Undo step. Dynamic values and namespaced calls are excluded."),
      item("fixed", "app",
        "Windowsで、深いフォルダのメディアやフォントを読み込むと、アセット名が短縮名（`LONG-I~1.PNG` など）になる問題を修正しました。",
        "Fixed Windows showing shortened 8.3 names such as `LONG-I~1.PNG` for media and fonts loaded from very deep folders.")
    ]
  },
  {
    version: "0.3.14",
    headline: {
      ja: "ファイル選択が前回のフォルダから始まり、Outputで既存の描画を再利用します。",
      en: "File pickers remember their folders, and Output reuses existing rendered content."
    },
    items: [
      item("improved", "app",
        "プロジェクト・メディア・書き出しなどのファイル選択ダイアログが、用途ごとに前回のフォルダから開きます。",
        "File dialogs for projects, media and exports now open in the folder you last used for that purpose."),
      item("improved", "app",
        "Load Media / Load Font がOS標準のファイル選択になり、複数のファイルをまとめて読み込めます（16ファイル、合計256 MiBまで）。",
        "Load Media and Load Font use the native file picker and can import several files at once (up to 16 files and 256 MiB)."),
      item("improved", "app",
        "条件を満たすHTML ClipやCompositionでは、Outputのために別のPlayerを起動せず、既存の描画結果を再利用します。メディア・マスク・Effect layerなどを使う場合は従来の経路を使います。",
        "For eligible HTML Clips and compositions, Output reuses existing rendered content instead of starting a separate capture Player. Projects with media, masks or Effect layers retain the previous capture path."),
      item("improved", "",
        "setup内で呼んだ `size()` / `sz()` はホストの設定で上書きされることを、ドキュメントとエディタのヒントに明記しました。描画前に `onFrame()` で呼ぶか、Inspectorで指定してください。",
        "Documentation and editor hints now say that `size()` / `sz()` called in `setup()` are overwritten by the host. Call them in `onFrame()` before drawing, or set the size in the Inspector.")
    ]
  },
  {
    version: "0.3.13",
    headline: {
      ja: "ウィンドウが小さいときのPreviewと、Outputの安定性を改善しました。",
      en: "A steadier Preview in small windows and a more reliable Output."
    },
    items: [
      item("improved", "editors",
        "初期レイアウトとView > Reset Layoutで、Previewが広くなりました。以前に保存したレイアウトは変わりません。",
        "The default layout and View > Reset Layout give the Preview more room. Layouts you saved earlier are unchanged."),
      item("fixed", "editors",
        "小さなウィンドウでPreviewが消えたり、極端に小さくなったりする問題を修正しました。",
        "Fixed the Preview shrinking to nothing, or to a tiny area, in small windows."),
      item("fixed", "app",
        "Windowsで、Editorを最小化するとOutput Windowの更新が毎秒1回ほどに落ちる問題を修正しました。",
        "Fixed the Output Window dropping to about one update per second on Windows when the Editor was minimized."),
      item("fixed", "app",
        "Output Windowで、実行時に `add()` したHTML / Compositionの子の位置がずれる問題を修正しました。",
        "Fixed children added at runtime with `add()` appearing in the wrong place in the Output Window.")
    ]
  },
  {
    version: "0.3.12",
    headline: {
      ja: "3Dの角度が度表示になり、Output WindowでEffect layerが使えます。",
      en: "3D angles in degrees, and Effect layers in the Output Window."
    },
    items: [
      item("changed", "editors",
        "Camera / Light / Null / Mesh / ModelのXYZ回転とSpot Lightのangleが、InspectorとCurveで度表示になりました。Spotのangleは 0 より大きく 90 以下です。保存されるファイルはこれまでどおりラジアンで、以前のファイルもそのまま開けます。",
        "XYZ rotation for Camera, Light, Null, Mesh and Model, and the Spot Light angle, now show in degrees in the Inspector and Curve. Spot angles must be above 0 and at most 90. Files still store radians, so earlier files open unchanged."),
      item("new", "app",
        "Effect layer・マスク・Layers Belowを使ったCompositionを、Output Windowに原寸で表示できます。",
        "Compositions that use Effect layers, masks or Layers Below can now be shown in the Output Window at native resolution."),
      item("improved", "app",
        "Effect layerのないCompositionでは、一時停止中にEditorからOutput Windowへ送るデータを大きく減らし、CPU使用率を下げました。",
        "For compositions without Effect layers, the Editor sends far less data to the Output Window while paused, reducing CPU use."),
      item("fixed", "app",
        "一時停止したOutput Windowを開き直すと、フレームを送るまで透明や黒になる問題を修正しました。また、まだ再生していない区間でOutputを開くと黒いままになる問題も修正しました。",
        "Fixed a reopened, paused Output Window showing a transparent or black frame until you stepped, and Output staying black when opened on a section that had never played."),
      item("fixed", "app",
        "Output Windowを開くたびに、実行時に追加したCompositionの `setup` が繰り返し実行される問題を修正しました。",
        "Fixed runtime-added compositions re-running `setup` again and again when the Output Window was open."),
      item("fixed", "",
        "マスクされたComposition内の動画や音声が、一時停止中も再生され続ける問題を修正しました。",
        "Fixed video and audio inside masked compositions continuing to play while paused.")
    ]
  },
  {
    version: "0.3.11",
    headline: {
      ja: "`add()` の子の再生がPreviewと書き出しで一致し、`interp()` の引数順が標準になりました。",
      en: "`add()` children match export in Preview, and `interp()` uses the standard order."
    },
    items: [
      item("changed", "",
        "`interp(a, b, rate)` が標準の補間になりました。`rate` が0で `a`、1で `b` を返します。以前の動作（0で `b`）に頼ったコードは、最初の2つの引数を入れ替えてください。CentiScriptからの変換では自動で入れ替えます。",
        "`interp(a, b, rate)` is now a standard lerp: it returns `a` at rate 0 and `b` at 1. Code that relied on the old order must swap the first two arguments. The CentiScript converter does this for you."),
      item("improved", "",
        "実行時に `add()` した子の時計と座標変換を、Preview・Player・書き出しで統一しました。親Clipがフレーム0より後から始まる場合の時間や位置のずれを修正しています。親の不透明度や一部のマスク合成の差は、この修正の対象外です。",
        "Unified clocks and coordinate transforms for runtime `add()` children in Preview, the Player and export, fixing time and position offsets when the parent Clip starts after frame 0. Differences in parent opacity and some mask compositing remain outside this fix."),
      item("fixed", "editors",
        "レイヤーを動かしてUndoすると、一部のClipがPreviewに描かれなくなる問題を修正しました。",
        "Fixed some Clips disappearing from the Preview after moving a layer and undoing it.")
    ]
  },
  {
    version: "0.3.10",
    headline: {
      ja: "Feedback：入力を記録して、プロジェクトのデータとして再生できます。",
      en: "Feedback: record input and replay it as project data."
    },
    items: [
      item("new", "editors",
        "Feedbackアセットを追加。CompositionツールバーのRecordでプレビュー上のポインタを記録し、プロジェクトに保存できます。File > Load Feedback JSON...からの読み込みにも対応します。OSCアドレスの記録はアプリ版専用で、保存済みデータの参照・再生はPlayerでも使えます。",
        "New Feedback assets store pointer input captured with Record in the Composition toolbar. Save a take in the project or import one through File > Load Feedback JSON.... Recording OSC addresses is desktop-only; stored data can also be read and played back in the Player."),
      item("new", "",
        "記録したポインタを、HTML Clip（およびp5.js）への標準入力として再生できます。InspectorのFeedbackでPointerチャンネルを選ぶと、mouseやpointerのイベント、p5の `mouseX` / `mouseIsPressed` などとして届きます。",
        "A recorded pointer can drive HTML Clips and p5.js as normal input. Pick a Pointer channel in the Inspector's Feedback section and it arrives as mouse and pointer events, or as p5's `mouseX`, `mouseIsPressed` and friends."),
      item("improved", "editors",
        "Recordボタンは前回の設定ですぐ記録を始め、設定ボタンからダイアログを開き直せます。0〜30秒のカウントダウンも設定できます。",
        "Record now starts straight away with your last settings, and the settings button reopens the dialog. A 0 to 30 second countdown is available."),
      item("fixed", "editors",
        "記録中にモードが `none` のCue（マーカー）を通過しても、記録が止まらなくなりました。",
        "Crossing a Cue whose mode is `none` (a marker) no longer stops an ongoing recording.")
    ]
  },
  {
    version: "0.3.9",
    headline: {
      ja: "p5.jsを、OpenProcessingと同じグローバルモードで書けるようになりました。",
      en: "Write p5.js sketches in global mode, the way OpenProcessing does."
    },
    items: [
      item("new", "",
        "p5.jsのグローバルモードに対応。`p.` を付けずに書けます。ClipのJavaScriptに `clip.use(\"p5\")` を加え、Inspectorでp5のLibraryを選び、p5.js global modeを有効にします。`setup()` は初期化時に1回、`draw()` はTimelineのtickごとに実行されます。p5.jsは1.11.1と1.11.11に対応します。",
        "p5.js global mode: write sketches without the `p.` prefix. Add `clip.use(\"p5\")`, select the p5 Library in the Inspector and enable p5.js global mode. `setup()` runs once on initialization; `draw()` runs on each Timeline tick. p5.js 1.11.1 and 1.11.11 are supported."),
      item("new", "",
        "実験的機能としてIsolated replay (2D only)を追加。非連続シーク時にp5 Clipを先頭から再実行し、状態を積み重ねるスケッチを描き直します。同期2Dスケッチが対象で、描画回数・時間の上限があり、WEBGLやFeedbackの履歴再生には対応しません。",
        "Experimental Isolated replay (2D only) replays a p5 Clip from the start after a non-adjacent seek to redraw stateful sketches. It supports synchronous 2D sketches within draw-count and time limits; WEBGL and Feedback history replay are unsupported."),
      item("fixed", "editors",
        "静止画や動画の書き出しで、HTML Clipと動画Clipが重なるフレームがタイムアウトすることがある問題を修正しました。",
        "Fixed still and video export timing out on frames where an HTML Clip overlaps a video clip."),
      item("fixed", "editors",
        "レイヤーを並べ替えたとき、Effectのプレビューが黒くなったり止まったりする問題を修正しました。",
        "Fixed Effect previews going black or stalling after layers were rearranged.")
    ]
  },
  {
    version: "0.3.8",
    headline: {
      ja: "URLからp5.jsなどの外部ライブラリを追加できます。",
      en: "Add libraries such as p5.js from a URL."
    },
    items: [
      item("new", "app",
        "Add Library from URL... でJavaScriptライブラリを1回ダウンロードし、Scriptアセットとしてプロジェクトに保存できます。",
        "Add Library from URL... downloads a JavaScript library once and stores it in the project as a Script asset."),
      item("new", "app",
        "InspectorのExternal resources > Add resource...で、HTTPSのスクリプトやスタイルシートを登録できます。承認時に取得してハッシュを固定し、実行時にはブラウザが同じURLから読み込みます。埋め込みとは異なり、再生時にもネットワーク接続と配信元のCORS対応が必要です。登録済みリソースを使うプロジェクトは、ブラウザEditor・Playerでも再生できます。",
        "Register HTTPS scripts or stylesheets through Inspector > External resources > Add resource.... Approval fetches the file and pins its hash; at runtime, the browser loads it from the URL. Unlike embedded libraries, playback requires network access and CORS support from the server. Projects with approved resources can also play in the browser Editor and Player."),
      item("improved", "app",
        "他のサイトのページから、ローカルのMCPサーバーを呼び出せないようにしました。",
        "Web pages from other sites can no longer call the local MCP server."),
      item("fixed", "app",
        "MCPでHTML Clipを作るとき、Effect layerを避けて適切なレイヤーに作るようにしました。",
        "MCP now creates HTML Clips on a compatible layer instead of an Effect layer.")
    ]
  },
  {
    version: "0.3.7",
    headline: {
      ja: "大きなScriptを読み込めます。",
      en: "Large shared Scripts."
    },
    items: [
      item("improved", "editors",
        "Scriptアセット固有の1 MiBの読み込み上限をなくしました。大きなライブラリも取り込めますが、通常の読み込み上限は引き続き適用されます。アプリ版のMCPも大きなリクエストを受け付けます。",
        "Removed the Script-specific 1 MiB import limit so larger libraries can be imported, while general import limits still apply. The desktop app's MCP server also accepts larger requests.")
    ]
  },
  {
    version: "0.3.6",
    headline: {
      ja: "macOSの終了処理を修正しました。",
      en: "A fix for quitting on macOS."
    },
    items: [
      item("fixed", "app",
        "macOSで、Cmd+Qやメニューから終了したとき、ウィンドウが閉じてもDockに残ることがある問題を修正しました。",
        "Fixed the app sometimes staying in the Dock without a window after Cmd+Q or Quit on macOS."),
      item("improved", "app",
        "MCP経由で接続したエージェントが、HTML ClipのAPIを調べられるようになりました。",
        "An agent connected through MCP can now look up the HTML Clip API.")
    ]
  },
  {
    version: "0.3.5",
    headline: {
      ja: "Curveのツールバーを修正しました。",
      en: "A Curve toolbar fix."
    },
    items: [
      item("fixed", "editors",
        "ウィンドウ幅が最小のとき、Curveのツールバーが横にはみ出してボタンが欠ける問題を修正しました。",
        "Fixed the Curve toolbar overflowing sideways at the minimum window width and cutting off its buttons.")
    ]
  },
  {
    version: "0.3.4",
    headline: {
      ja: "イージングが大きく増えました。",
      en: "Many more easing curves."
    },
    items: [
      item("new", "",
        "Quart・Quint・Circ・Back・Elastic・Bounceに、それぞれIn / Out / InOutを追加しました。Smoothstep・Smootherstepも加わり、新しいカーブは合計20です。",
        "Added In, Out and InOut versions of Quart, Quint, Circ, Back, Elastic and Bounce, plus Smoothstep and Smootherstep: 20 new curves in all."),
      item("fixed", "app",
        "Windowsで表示倍率が125%や150%のとき、起動のたびにメインウィンドウが少しずつ大きくなる問題を修正しました。",
        "Fixed the main window growing slightly at every launch on Windows at 125% and 150% display scaling.")
    ]
  },
  {
    version: "0.3.3",
    headline: {
      ja: "一時停止中のUndoを修正しました。",
      en: "An Undo fix while paused."
    },
    items: [
      item("fixed", "editors",
        "一時停止中にUndoすると（または最後のEffect layerを削除すると）、ステージが空白のままになる問題を修正しました。",
        "Fixed the stage staying blank after an Undo, or after deleting the last Effect layer, while paused.")
    ]
  },
  {
    version: "0.3.2",
    headline: {
      ja: "コードから名前で使うアセットを、誤って削除しにくくなりました。",
      en: "Assets used by name in code are protected from removal."
    },
    items: [
      item("improved", "editors",
        "`assetImage(\"Logo\")` のようにコード中の文字列リテラルで参照されているアセットは、削除できなくなりました。名前の変更時は、古い名前を使うClipを通知します。実行時に組み立てる名前は検出対象外です。",
        "Assets referenced by a literal name in code, such as `assetImage(\"Logo\")`, can no longer be removed. Renaming warns about Clips that still use the old name. Names constructed at runtime cannot be detected."),
      item("fixed", "app",
        "Windowsで、コードエディタの選択範囲が空として扱われる問題を修正しました。ダウンロードしたAIモデルのファイルをウイルス対策ソフトなどが使用中の場合も、エラーの内容が分かりやすくなりました。",
        "Fixed code editor selections being treated as empty on Windows. Errors are also clearer when another program, such as an antivirus scanner, holds a downloaded AI model file.")
    ]
  },
  {
    version: "0.3.1",
    headline: {
      ja: "アプリ内でローカルAIモデルを実行できます。",
      en: "Run a local AI model inside the app."
    },
    items: [
      item("new", "app",
        "OllamaやLM Studioがなくても、MacroFlush内の実行エンジンでモデルを動かせます。2種類のモデルから選んでダウンロードし、アシスタントに使えます。モデル自体はアプリに同梱されません。このバージョンではmacOS（Apple Silicon）に対応します。",
        "The assistant no longer needs Ollama or LM Studio. Choose and download one of two models to run with MacroFlush's built-in engine. Model files are not bundled with the app. This version supports macOS on Apple Silicon."),
      item("improved", "app",
        "ウィンドウのサイズ・位置・最大化、パネルの大きさと配置が、次回の起動でも保たれます。",
        "Window size, position and maximized state, plus panel sizes and arrangement, are remembered between launches."),
      item("improved", "editors",
        "コードエディタの補完が、`assetImage`・`assetTexture`・`clip.getParam` / `clip.setParam`・`clip.use(\"centi3d\")` などに対応しました。",
        "Editor completion now covers `assetImage`, `assetTexture`, `clip.getParam` / `clip.setParam`, `clip.use(\"centi3d\")` and more.")
    ]
  },
  {
    version: "0.3.0",
    headline: {
      ja: "ローカルAIアシスタント（実験的）が加わりました。",
      en: "A local AI assistant (experimental)."
    },
    items: [
      item("new", "app",
        "コードエディタにAssistantペインを追加。HTML Clip APIの書き方などを質問できます。",
        "The code editor gains an Assistant pane for quick questions such as how to write something with the HTML Clip API.")
    ]
  },
  {
    version: "0.2.x",
    headline: {
      ja: "3D・Effect layer・Shaderが加わった時期のまとめです。",
      en: "A summary of the releases that brought 3D, Effect layers and Shaders."
    },
    items: [
      item("new", "editors",
        "Camera・Light・Null・Mesh・ModelをTimelineに配置し、Centi3D対応のHTML ClipをTargetに指定して3Dシーンを構成できます。Geometry・MaterialはMeshが参照する共有アセットです。CameraはOrthographic投影と別オブジェクトへのAimにも対応しました。",
        "Build 3D scenes by placing Cameras, Lights, Nulls, Meshes and Models on the Timeline and targeting a Centi3D-enabled HTML Clip. Geometry and Material are shared assets referenced by Meshes. Cameras also gained Orthographic projection and Aim at another object."),
      item("new", "editors",
        "Materialを、Basic・Lambert・Phong・Standard・Physical・Toon・Normal・Matcapの8種類から選んで編集できます。",
        "Materials can be edited as one of eight types: Basic, Lambert, Phong, Standard, Physical, Toon, Normal and Matcap."),
      item("new", "",
        "Effect layerを追加。ほかのレイヤーにGLSLのShaderをかけます。Blur、Glow / Bloom、Twist、Mirror / Kaleidoscope、Chroma Keyなど28種類のプリセットがあり、Layers Belowで下のレイヤー全体にもかけられます。",
        "Effect layers apply a GLSL Shader to other layers. There are 28 presets, including Blur, Glow / Bloom, Twist, Mirror / Kaleidoscope and Chroma Key, and Layers Below applies an effect to everything underneath."),
      item("new", "",
        "画像・動画・音声・フォントを、プロジェクトに埋め込まず、ファイルを参照して扱えます（アプリ版ではEmbedded / Copy / Link、Relink...）。Export Embedded V2... で、埋め込み済みの1ファイルに書き出せます。",
        "Image, video, audio and font assets can reference files instead of being embedded (Embedded, Copy or Link and Relink... in the app). Export Embedded V2... saves a self-contained single file."),
      item("new", "",
        "HTML Clipから、Projectの画像を `assetImage(name)` で画像として、`assetTexture(name)` でThree.jsのテクスチャとして読み込めます。",
        "HTML Clips can read a Project image with `assetImage(name)` or as a Three.js texture with `assetTexture(name)`.")
    ]
  },
  {
    version: "0.1.9",
    headline: {
      ja: "Playerで、ファイルを読み込み直さずにCompositionを切り替えられます。",
      en: "Switch compositions in the Player without reloading the file."
    },
    items: [
      item("new", "player",
        "Playerに `player.openComposition(compositionId)` を追加。V2プロジェクト内の別のCompositionへ、ファイルを読み込み直さずに切り替えられます。存在しないIDを渡すと、何も変えずにエラーになります。",
        "The Player gains `player.openComposition(compositionId)`, which switches to another composition in a V2 project without reloading the file. An unknown ID raises an error and changes nothing."),
      item("improved", "editors",
        "編集時のプロジェクト比較処理を効率化し、コード入力を含む編集操作の負荷を減らしました。",
        "Made project comparisons more efficient, reducing work during editing, including code entry.")
    ]
  },
  {
    version: "0.1.8",
    headline: {
      ja: "再利用できる共有Scriptと、補完・名前の整理。",
      en: "Reusable shared Scripts, plus better completion and naming."
    },
    items: [
      item("new", "",
        "共有Scriptアセットを追加。再利用するJavaScriptをProjectに置き、`useScript(nameOrId)` で名前またはIDから読み込めます。循環した依存も検出します。",
        "Shared Script assets keep reusable JavaScript in the Project. `useScript(nameOrId)` loads one by name or ID, and circular dependencies are detected."),
      item("new", "app",
        "MCPに `create_script`・`get_script_source`・`update_script_source` を追加しました。",
        "MCP gains `create_script`, `get_script_source` and `update_script_source`."),
      item("improved", "editors",
        "コードエディタの補完が、`audioBand` / `audioSpectrum` / `audioPeaks` / `audioSpectrogram` / `audioStem` / `audioStemPeaks` / `audioStemSpectrogram` に対応しました。",
        "Editor completion now covers `audioBand`, `audioSpectrum`, `audioPeaks`, `audioSpectrogram`, `audioStem`, `audioStemPeaks` and `audioStemSpectrogram`."),
      item("fixed", "editors",
        "`Composition N`・`HTML Clip N`・`Cue N`・`Script N.js` などの初期名で、スペースの有無がそろっていなかったのを統一しました。",
        "Made default names such as `Composition N`, `HTML Clip N`, `Cue N` and `Script N.js` consistent in spacing, in the UI and in MCP.")
    ]
  },
  {
    version: "0.1.7",
    headline: {
      ja: "ステム分離が加わり、AIクライアントから音声を扱えるようになりました。",
      en: "Stem separation arrives, and AI clients can work with audio."
    },
    items: [
      item("new", "app",
        "ステム分離（HT-Demucs）を追加。音声を vocals / drums / bass / other に分けます。Projectパネルの **Separate & Attach Stems...** と **Select Stem Model...** から使います。モデルは同梱せず、別途選びます。",
        "Stem separation (HT-Demucs) splits audio into vocals, drums, bass and other. Use **Separate & Attach Stems...** and **Select Stem Model...** in the Project panel. The model is not bundled; you choose it yourself."),
      item("new", "",
        "分離済みWAVは、ブラウザEditor・アプリ版の **Attach Stems...** で追加できます。結果はClipから `audioStem()` / `audioStemPeaks()` / `audioStemSpectrogram()` で読め、Playerでも解析できます。",
        "Attach separated WAVs with **Attach Stems...** in the browser Editor or desktop app. Clips read the results with `audioStem()`, `audioStemPeaks()` and `audioStemSpectrogram()`; analysis also works in the Player."),
      item("new", "app",
        "音声用のMCPツールを7つ追加。AIクライアントが、任意のフレームの帯域・スペクトルの値を調べ、ステム分離の実行・管理とモデルパスの設定を、ファイル選択なしで行えます。",
        "Seven audio MCP tools let an AI client read band and spectrum values at any frame, run and manage stem separation, and set the model path without a file picker."),
      item("fixed", "",
        "Clipが自分の変形（`clip.scale = ...` など）をコードから設定していると、コードエディタのカーソルが先頭に戻ったり、入力が消えたりすることがある問題を修正しました。",
        "Fixed the code editor cursor jumping back, or typing being lost, when a Clip set its own transform from code (for example `clip.scale = ...`).")
    ]
  },
  {
    version: "0.1.6",
    headline: {
      ja: "音声解析とOSCが加わりました。",
      en: "Audio analysis and OSC."
    },
    items: [
      item("new", "app",
        "UDPのOSCコントローラを追加（既定はオフ）。受信したアドレスでClipやCompositionのパラメータを変え、Cueへジャンプできます。送信は、Clipが `sendOsc(address, ...values)` を呼んで行います。",
        "A UDP OSC controller (off by default). Incoming addresses change Clip and Composition parameters and jump to Cues. Sending is explicit: a Clip calls `sendOsc(address, ...values)`."),
      item("new", "",
        "HTML Clipの音声解析を追加。`audioBand()`（低・中・高域のエネルギー）、`audioSpectrum()`（32バンドのFFT）、`audioPeaks()` / `audioSpectrogram()`（生データ）が使えます。Editor・Player・入れ子のCompositionで同じように動きます。",
        "Audio analysis for HTML Clips: `audioBand()` (low, mid and high energy), `audioSpectrum()` (32-bin FFT), and `audioPeaks()` / `audioSpectrogram()` for raw data. It works the same in the Editor, the Player and nested compositions."),
      item("new", "editors",
        "Timelineの音声Clipに、切り替え可能な波形表示を追加しました。",
        "Audio Clips on the Timeline can show a toggleable waveform."),
      item("fixed", "editors",
        "アプリを再起動した後、Fitズームのプレビューが領域からはみ出す問題を修正しました。",
        "Fixed the Fit-zoom preview overflowing its area after a full restart.")
    ]
  },
  {
    version: "0.1.5",
    headline: {
      ja: "Export Mediaが加わり、動画や連番を書き出せるようになりました。",
      en: "Export Media arrives: write out video and image sequences."
    },
    items: [
      item("new", "app",
        "Export Mediaを追加。PNG連番、H.264のMP4（CRFまたはビットレート）、Apple ProResのMOV（4444 / 4444 XQは透明を保持）に対応します。",
        "Export Media: PNG sequence, H.264 MP4 (CRF or bitrate) and Apple ProRes MOV (4444 and 4444 XQ keep transparency)."),
      item("new", "app",
        "範囲・解像度・縦横比を指定でき、表示中のTimelineの音声Clipをミックスして書き出せます。HTML・画像・動画を、1フレームずつ原寸で描画し、最後に出力サイズへ縮小します。",
        "Set the frame range, resolution and aspect ratio, and mix the visible Timeline audio Clips. HTML, image and video are rendered one frame at a time at native resolution and resized only at the end."),
      item("new", "app",
        "入れ子のCompositionも書き出せます。フレームごとに乱数のシードを固定し、書き出し結果の再現性を改善しました。",
        "Nested compositions can also be exported. Per-frame randomness is seeded to improve export reproducibility.")
    ]
  },
  {
    version: "0.1.4",
    headline: {
      ja: "3D（centi3d）で使うThree.jsを新しくしました。",
      en: "The Three.js behind 3D (centi3d) was updated."
    },
    items: [
      item("improved", "",
        "`clip.use(\"centi3d\")` が使うThree.jsをr186に更新しました。既存のスクリプトが以前と同じ見た目になるよう、互換の設定を入れています。",
        "The Three.js used by `clip.use(\"centi3d\")` is now r186, with compatibility settings so existing scripts look the same as before.")
    ]
  },
  {
    version: "0.1.3",
    headline: {
      ja: "実験的なGPU出力の修正です。",
      en: "A fix for the experimental GPU output."
    },
    items: [
      item("fixed", "app",
        "実験的なネイティブのProgram Output（GPU）で、画像・動画のClipが合成されない問題を修正しました。",
        "Fixed image and video Clips not being composited in the experimental native Program Output (GPU).")
    ]
  },
  {
    version: "0.1.2",
    headline: {
      ja: "MCPの状態表示が見やすくなりました。",
      en: "The MCP status is easier to read."
    },
    items: [
      item("improved", "app",
        "MCPサーバーが動いているとき、トップバーのステータスにエンドポイントのURLを表示するようにしました。",
        "The topbar status pill now shows the MCP endpoint URL once the server is running.")
    ]
  },
  {
    version: "0.1.1",
    headline: {
      ja: "MCPサーバーとGPUのAdjustment Clipが加わりました。",
      en: "The MCP server and a GPU adjustment Clip."
    },
    items: [
      item("new", "app",
        "MCPサーバー（任意で有効化）を追加。AIクライアントからClipの作成やTimelineの操作ができます。のちのMCPツール群の出発点です。",
        "An opt-in MCP server lets an AI client create Clips and control the Timeline. It is the seed of the later MCP tools."),
      item("new", "app",
        "WGSL Clipを追加。独自のパラメータを持つ、GPUで動くAdjustment Layerです。実験的なProgram Outputで合成します。",
        "The WGSL Clip: a native GPU adjustment layer with its own parameters, composited through the experimental Program Output.")
    ]
  },
  {
    version: "0.1.0",
    headline: {
      ja: "実験的なGPU出力（Program Output）が加わりました。",
      en: "An experimental GPU Program Output."
    },
    items: [
      item("new", "app",
        "実験的なwgpuベースのProgram Outputを追加。既定のCPUによる表示に代わるもので、macOS（Metal）で動き、Windows（D3D11 / D3D12）では明示的に有効にしたときだけ使えます。既定の経路にはなっていません。",
        "An experimental wgpu-based Program Output as an alternative to the default CPU display. It runs on macOS (Metal) and, only when explicitly enabled, on Windows (D3D11 / D3D12). It is not the default path.")
    ]
  },
  {
    version: "0.0.x",
    headline: {
      ja: "HTML ClipとTimelineという、MacroFlushの出発点です。",
      en: "Where MacroFlush started: HTML Clips on a Timeline."
    },
    items: [
      item("new", "",
        "最初のバージョン（0.0.1）。マスターTimelineの上でHTML Clipをつくる環境と、再生用のPlayerを備えていました。",
        "The first version (0.0.1): authoring HTML Clips on a master Timeline, with a standalone Player for playback."),
      item("new", "",
        "`add()` で、Clipのコードから表示オブジェクトを実行時に追加できます（2Dのランタイムシーングラフ）。描画順・親子関係・アルファマスク・描画のキャッシュに対応します。",
        "`add()` lets a Clip's code create display objects at runtime (the 2D runtime scene graph), with draw order, parent and child hierarchy, alpha masks and render caching."),
      item("new", "",
        "CompositionにCueを追加。`cue(name, frame, options)` で、停止・ループ・通過のTimelineの区間をつくります。",
        "Compositions gain Cues: `cue(name, frame, options)` defines stop, loop and pass-through ranges on the Timeline."),
      item("new", "player",
        "Playerの公開APIに `player.go()`・`player.set()`・`player.emit()` を追加。ホストのページから、Cueへのジャンプ、アドレス指定によるパラメータの設定、独自イベントの送信ができます。",
        "The Player's public API gains `player.go()`, `player.set()` and `player.emit()`, so a host page can jump to a Cue, set a parameter by address and emit a custom event."),
      item("new", "",
        "`clip.use(\"centi3d\")` でThree.jsの `scene` / `camera` / `renderer` をClipで使えます。",
        "`clip.use(\"centi3d\")` hands a Clip a Three.js `scene`, `camera` and `renderer`."),
      item("new", "",
        "JSONのDataアセットを追加。Clipのコードから `data(name)` で読み込めます。",
        "JSON Data assets let a Clip read structured data with `data(name)`."),
      item("new", "",
        "Clipのコードから書き換えられるパラメータ、Timelineとカーブのズーム、Cueへの移動を追加しました。",
        "Parameters that Clip code can write, Timeline and Curve zoom, and Cue navigation."),
      item("new", "",
        "Clipのインスタンスを追加。1つのClipの描画結果を、描き直さずに複数の配置で再利用できます。",
        "Clip instancing reuses one Clip's rendered output across many placements without rendering it again."),
      item("new", "app",
        "枠のないOutput Windowを追加。原寸で表示でき、フルスクリーンに切り替えられます。Editorのプレビューのズームやパネルの状態とは独立しています。",
        "A frameless Output Window shows the composition at native resolution and toggles fullscreen, independent of the Editor's preview zoom and panels.")
    ]
  }
];

export const intro = {
  ja: "MacroFlushの各バージョンでの主な変更をまとめています。バッヂは、その変更の対象環境（アプリ版・ブラウザEditor・Player）を示します。",
  en: "Highlights from each MacroFlush version. Badges identify the environment affected by a change: the desktop app, browser Editor or Player."
};

export const outro = {
  ja: "0.0.1が最初のバージョンです。",
  en: "0.0.1 was the first version."
};
