import { code3DLesson } from "./code-3d-tutorial.js";
import { perlinMeshLesson } from "./perlin-mesh-tutorial.js";
import { musicBeatLesson } from "./music-beat-tutorial.js";
import { extraGroups, extraApi } from "./reference-extra.js";
import { featureGroups, featureApi } from "./reference-features.js";
import { threeDGroups, threeDApi, threeDLesson } from "./three-d-content.js";
import { musicGroups, musicApi } from "./music-content.js";
import { oscSequencerLesson } from "./osc-sequencer-content.js";
import { commandLineLesson } from "./command-line-tutorial.js";
import { tutorialCategories } from "./tutorial-categories.js";
import { p5TimelineLesson } from "./p5-tutorial-content.js";
import { workshopLessons } from "./tutorial-workshops.js";
import { advancedLessons, advancedReference } from "./advanced-tutorials.js";
import { foundationMaterials } from "./foundation-projects.js";
export const groups = [
  { id: "lifecycle", name: "Lifecycle & time", description: "Clipの初期化と、タイムラインが管理する時間。" },
  { id: "parameters", name: "Parameters", description: "コードの値をInspectorとキーフレームにつなぐ。" },
  { id: "canvas", name: "Canvas / Centi", description: "`clip.use(\"centi\")`で使える描画ヘルパー。" },
  ...extraGroups,
  ...threeDGroups,
  ...featureGroups,
  ...musicGroups,
  { id: "events", name: "Cues & audio", description: "コンポジションの進行、イベント、音声解析。" },
  { id: "player", name: "Player", description: "Webサイトのホスト側から再生を制御する。" }
];
export const api = [
  { id: "composition-identity", group: "lifecycle", name: "getCompositionName() / getCompositionId()", text: "実行中のClipを直接含むCompositionの、現在の名前と安定したアセットIDを文字列で返します。通常のJavaScript、Centi、p5 global mode・Isolated replayで使えるグローバルAPIで、`clip.use()`の宣言は不要です。\n\n参照されたComposition内では内側の値、`add()`の実行時の子では親ClipのCompositionの値になります。名前の変更は次のtickから反映されるので、現在名を使う処理は`onFrame()`内で読みます。\n\n同名のCompositionはIDで区別してください。情報がない場合（名前のない旧V1のルートなど）はどちらも空文字を返します。OSC教材では名前を送信アドレスの接頭辞に使いますが、UDP送信自体はアプリ版専用です。", code: "onFrame(() => {\n  const name = getCompositionName();\n  const id = getCompositionId();\n  console.log(name, id);\n});" },
  { id: "setup", group: "lifecycle", name: "setup(callback)", text: "Clipの初期化処理を登録します。Canvasの固定サイズや初期値の設定に使います。`setup()`直下に書いた数値リテラルの`size(720, 405)`は、Editorでソースを編集するとInspectorの`size`へ同期されます。動的なサイズは`onFrame()`で指定します。", code: "clip.use(\"centi\");\nsetup(() => size(720, 405));" },
  { id: "onframe", group: "lifecycle", name: "onFrame(callback)", text: "ホストからフレームが届くたびに呼ばれます。Clip内で独自のアニメーションループを作らず、渡された時間から描画します。", code: "onFrame(({ time, frame, progress }) => {\n  // time: ClipのInからの秒数\n  // frame: ClipのInからのフレーム番号\n  // progress: Clip内の進行度\n  bg(0);\n  col(255);\n  oval(360 + sin(time) * 120, 202, 24);\n});" },
  { id: "composition-time", group: "lifecycle", name: "compTime / compFrame", text: "コンポジションのPlayhead基準の秒数とフレーム番号です。ClipのIn基準の`time` / `frame`と区別して、複数Clipを同期させます。", code: "onFrame(({ time, compTime, compFrame }) => {\n  // time は Clip のローカル時間\n  // compTime は Composition の時間\n});" },
  { id: "html-js-files", group: "lifecycle", environments: ["browser-editor", "app"], name: "HTML Clip / JavaScript files", text: "コードエディタのJSタブにあるJavaScript fileセレクターで、1つのHTML Clipに複数のJavaScriptファイルを持たせられます（追加・名前変更・上へ・下へ・削除）。最初は1つのJavaScript欄で、2つ目を加えると一覧になり、1つまで減らすと元の欄へ戻ります。\n\nMacroFlushは並んだ順に、ファイルを1つのclassic scriptとして実行します。関数・変数・`setup`や`onFrame`などのライフサイクルコールバックは共有され、トップレベルの初期化は順に動きます。\n\n各ファイルは単独で構文が完結している必要があり、別々に解析されるため、構文エラーがあるとそのClipのJSは実行されません。strict modeが必要なら、全体を決める最初のファイルに`\"use strict\"`を書きます。\n\nESモジュールの`import` / `export`と動的`import()`は使えません。2つのファイルで同名のトップレベル`const` / `let`を宣言するとエラーです。\n\n構文エラーと実行時エラーは、元の行と列つきでファイル名を報告し、エディタはファイルごとに1つのモデル・Undo履歴・診断を持ちます。補完は、同じClipのほかのファイルのトップレベルの関数・クラス・変数を、由来のファイル名つきで提案します。\n\n2つ以上のファイルを持つClipは`clipFormatVersion`: 5で保存され、0.4.0以前は実行せず拒否します（PlayerとすべてのExportはV5を読みます）。\n\nEmbedded V2書き出しではファイルを1つの`source.js`にまとめ、確認ダイアログで伝えます。アプリ版のMCPでは、`get_clip_source`・`update_html_clip_source`・`update_html_clip_sources`・`patch_html_clip_source`は`fileId`を受け取ります。\n\nJavaScriptファイルの一覧取得と編集には、`list_html_clip_javascript_files`と`edit_html_clip_javascript_files`を使います。" },
  { id: "defineparams", group: "parameters", name: "clip.defineParams(schema)", text: "公開パラメータの型・初期値・範囲を宣言します。`number`、`string`、`boolean`、`color`、`vec2`、`vec3`、`select`に対応します。", code: "clip.defineParams({\n  speed: { type: \"number\", default: 1, min: 0,\n    max: 3, step: 0.1, interpolable: true },\n  tint: { type: \"color\", default: \"#5dd4ff\",\n    space: \"srgb\", interpolable: true }\n});" },
  { id: "clip-params", group: "parameters", name: "clip.<name>", text: "宣言したパラメータを直接読み書きできます。キーフレーム区間ではキーフレームの値が優先されます。`writable`: `false`でスクリプトからのホスト更新を無効にできます。", code: "onFrame(({ time }) => {\n  const phase = time * clip.speed;\n  col(clip.tint);\n  oval(360 + sin(phase) * 100, 202, 30);\n});" },
  { id: "clip-param-list", group: "parameters", name: "clip.paramNames / clip.listParams()", text: "Clip自身のカスタムパラメータを列挙します。`clip.paramNames`は登録順のキーの凍結配列、`clip.listParams()`は各パラメータの`schema`と現在値（`key`・`type`・`default`・`value`・`label`・`min`・`max`・`step`・`options`・`space`・`interpolable`・`writable`）を、深いコピーで凍結して返します。\n\n`clip.defineParams()`は宣言したキーの配列を返します。組み込みの変形キーと、まだ作成していない`clip`.<`name`>の値は含まれません。Inspectorやホスト側の宣言は、host値の適用後（`setup()`か`onFrame()`）に現れます。\n\n`paramNames`と`listParams`は`isNew`と同じ予約名で、すでにこの名前のカスタムパラメータを持つプロジェクトは、`schema`登録時にエラーになります。p5の呼び出し可能な`clip`でも使えます。", code: "clip.defineParams({\n  speed: { type: \"number\", default: 1 },\n  tint: { type: \"color\", default: \"#5dd4ff\" }\n});\nonFrame(() => {\n  console.log(clip.paramNames); // [\"speed\", \"tint\"]\n  for (const p of clip.listParams()) {\n    console.log(p.key, p.type, p.value);\n  }\n});" },
  { id: "clip-isnew", group: "parameters", name: "clip.isNew.<name>", text: "カスタムパラメータが前回処理した`tick`から変わったかを、読み取り専用の真偽値で返します。最初の`tick`とClipのINフレーム（ローカルフレーム1未満）では常に`true`で、同じ値の再`tick`は`false`です。\n\nInspector・OSC・`setParam`・キーフレームによる変化はそれぞれ1回だけ検知され、Clip自身の書き込みは検知されません。\n\n`seek`・`step`・`still`の`tick`も履歴を更新するため、結果は処理した`tick`の順序に依存し、Clipの途中から始めた書き出しは最初のフレームが`true`になります。\n\n未知のキーと組み込みのキーは`undefined`で、`isNew`はパラメータ名として宣言できません。p5でも使えます。アプリ側ではNodeテストで確認されており、実機では未実行です。", code: "clip.defineParams({\n  speed: { type: \"number\", default: 1 }\n});\nonFrame(() => {\n  if (clip.isNew.speed) {\n    console.log(\"speed changed\", clip.speed);\n  }\n});" },
  { id: "comp", group: "parameters", name: "comp.<name>", text: "コンポジションのパラメータは、同じコンポジション内のClipで共有されます。Clipを選択していないInspectorから作成します。", code: "onFrame(() => {\n  // Compositionにspeedを作成してから使用\n  clip.speed = comp.speed;\n});" },
  { id: "getparam", group: "parameters", name: "clip.getParam(placementId, key)", text: "同じコンポジション内の別Clip配置の、フレーム開始時点で補間されたパラメータを読みます。アセット名ではなく、Timeline上の配置IDを指定します。", code: "onFrame(() => {\n  const speed = clip.getParam(\"placement-id\", \"speed\");\n});" },
  { id: "centi", group: "canvas", name: "clip.use(\"centi\")", text: "CentiのCanvas2Dヘルパーを有効にします。既定ではグローバル関数として使用できます。", code: "clip.use(\"centi\");\nsetup(() => size(720, 405));\nonFrame(() => {\n  bg(0);\n  col(\"#5dd4ff\");\n  oval(360, 202, 60);\n});" },
  { id: "size", group: "canvas", name: "size(width, height)", text: "Canvasのピクセル寸法を設定します。固定サイズはInspectorの`size`で設定するか、`setup()`直下に`size(720, 405)`のように2つの正の数値リテラルで書きます（`sz`も同じ）。\n\nEditorでソースを編集してリテラルが変わると、編集した配置のInspectorの`size`とアセットテンプレートの初期値が同じUndo操作で更新されます。他の既存配置は変わらず、既存プロジェクトを開くだけでは同期しません。\n\n入力途中の有効な値が、300ms後に一時的にPreviewへ反映されることがあります。対象外は、p5・インスタンス、`c.size()`などのmember呼び出し、分岐・入れ子関数・動的引数です。\n\n実行時は`setup()`の後にホストのパラメータが再適用されるため、動的なサイズは`onFrame()`の描画前に呼びます。その変更はClipの`size`パラメータへ反映・保存され、未保存状態になることがあります。p5の`createCanvas()`とは別のAPIです。", code: "setup(() => size(720, 405));" },
  { id: "color", group: "canvas", name: "bg(...) / col(...)", text: "`bg()`は背景色でCanvasをクリアし、`col()`は以降の描画色を設定します。CSS色文字列またはRGB(A)値を指定できます。", code: "bg(0);\ncol(\"#ff6c9a\");\n// col(255, 108, 154); も使用できます" },
  { id: "shapes", group: "canvas", name: "oval(...) / rect(...) / line(...)", text: "基本図形を描画します。`oval`の第3引数は半径です。`fill()` / `stroke()`で塗りと線を切り替え、`lineWidth()`で線幅を指定します。", code: "fill();\noval(360, 202, 40);\nrect(100, 100, 80, 80);\nstroke();\nlineWidth(2);\nline(0, 0, 720, 405);" },
  { id: "getcontext", group: "canvas", name: "getContext()", text: "Centiの`CanvasRenderingContext2D`を取得します。描画にはCentiの関数を使い、対応ヘルパーのない文字幅の計測や文字揃えの設定などに使用します。", code: "font(\"sans-serif\", 48);\nconst textWidth = getContext().measureText(\"MacroFlush\").width;\ncol(255);\ntext(\"MacroFlush\", cx - textWidth / 2, cy);" },
  ...extraApi,
  ...advancedReference,
  ...threeDApi,
  ...featureApi,
  ...musicApi,
  { id: "cue", group: "events", environments: ["browser-editor", "app"], name: "cue(name, frame, options)", text: "CuesタブでコンポジションのCueを定義します。modeは`stop`、`loop`、`none`。通常のHTML ClipのJavaScriptでは使用しません。保存したCueはPlayerでも実行されます。", code: "// Cuesタブに記述\ncue(\"Intro\", 0, { mode: \"stop\" });\ncue(\"Loop\", 180, { mode: \"loop\" });" },
  { id: "go", group: "events", name: "go(name) / onCue(callback)", text: "`go()`は名前付きCueへPlayheadを移動します。`onCue()`はClipが作成済みCueに入ったときの処理を登録します。", code: "onCue(({ cueName }) => {\n  console.log(cueName);\n});\n// 明示的なジャンプ: go(\"Intro\");" },
  { id: "audio", group: "events", name: "audioBand(name, band)", text: "Projectに読み込んだ音声アセットの帯域エネルギーを0〜1で取得します。`low` / `mid` / `high`を指定でき、コンポジションのPlayheadに従います。対応する音声Clipがアクティブでない場合は0です。", code: "onFrame(() => {\n  const bass = audioBand(\"Music\", \"low\");\n  clip.scale = [1 + bass * 0.3, 1 + bass * 0.3];\n});" },
  { id: "createplayer", group: "player", name: "createClipPlayer(options)", text: "ビルドで生成されるmacroflush-player.jsからインポートします。`project`と`canvas`を渡してPlayerを作成し、`ready`を待ってから再生します。", code: "import { createClipPlayer } from \"./macroflush-player.js\";\nconst player = createClipPlayer({ project, canvas });\nawait player.ready;\nplayer.tickTime(0);" },
  { id: "player-load-events", group: "player", name: "player.addEventListener(\"progress\" / \"load\" / \"canplay\")", text: "`createClipPlayer()`が返す`player`は`EventTarget`で、`loadstart`・`progress`・`load`・`canplay`・`error`を受け取れます。\n\n### `progress`\n`progress`は標準の`ProgressEvent`で、`assetBaseUrl`から取得するリンクメディアと音声ステムの進み具合を約16 msに間引いて伝えます。\n\nすべてのファイルが有効なContent-Lengthを返すときだけ`lengthComputable`が`true`、そうでなければ`false`で`total`は0です。\n\n### `load`\n`load`は`player.ready`が解決したときに発火し、画像・動画・音声のデコードやHTML Clipの描画は待ちません。\n\n`event.target.result`と`player.result`は、`openComposition()`と同じ`{ compositionId, width, height, fps, bpm, durationFrames }`です。\n\n`setProject()`と`openComposition()`は新しい読み込みを始めて前の読み込みのイベントを破棄し、`destroy()`はすべてのリスナーを外します。\n\n最初の読み込みのイベントを受けるには`createClipPlayer()`の直後に同期的にリスナーを追加し、後からなら`player.ready`を`await`してください。\n\n### `canplay`\n`canplay`は`load`とは別で、最初のフレームの画像・動画・音声が使える状態になると、`load`の後に最大1回発火します。対象は`load`リスナーが戻った時点で有効な静的な配置（マスクと入れ子のCompositionを含む）で、後から現れるメディア・非表示レイヤー・HTML Clipは含みません。\n\n失敗したメディアは待たずに`event.failed`へ列挙されます。`load`後10秒（`canplayTimeoutMs`で変更、0なら1回だけ確認）で`event.timedOut`が`true`になります。\n\nシークした動画は提示された1フレームも待ち（上限100 ms）、Safariで直後に描画できるようにするため、シークした動画では最大約100 ms長くなります。ベストエフォートなので、描画が空のままのときは次のフレームでもう一度`tick`してください。`canplay`が`tick`や再生を始めることはありません。", code: "const player = createClipPlayer({ project, canvas });\nplayer.addEventListener(\"progress\", event => {\n  if (event.lengthComputable) console.log(event.loaded / event.total);\n});\nplayer.addEventListener(\"canplay\", () => player.tickTime(0));\nawait player.ready;", label: "JavaScript / Player events" },
  { id: "tick", group: "player", name: "player.tickTime(seconds) / tick(frame)", text: "ホスト側から描画する時刻またはフレームを渡します。Clip内の`onFrame()`とは別に、埋め込み先のWebページが時間を管理します。\n\nManual restoreの3D Scriptを使うプロジェクトでは、ホスト側のシークやクロックの折り返しで `player.tick(frame, { transport: { seek: true } })` のように伝えます（Player自身のCueの折り返しは自動で扱われます）。", code: "// ホスト側のWebページで実行\nconst start = performance.now();\nfunction render(now) {\n  player.tickTime((now - start) / 1000);\n  requestAnimationFrame(render);\n}\nrequestAnimationFrame(render);" },
  { id: "player-angle-unit", group: "player", name: "player.setClipParam() / getClipParam() / angleUnit", text: "管理された3D配置のXYZ `rotation`とLight `angle`は、Playerの数値制御（`setClipParam` / `getClipParam` / `set` / `get`）では既定でラジアンです。\n\n`createClipPlayer()`に`angleUnit`: \"`degrees`\"を渡すと、ネストしたCompositionのアドレスを含め、これらを度で読み書きできます。プロジェクトファイル、ScriptのThree.js、`fov`、2D transform、独自パラメータの単位は変わりません。", code: "const player = createClipPlayer({ project, canvas, angleUnit: \"degrees\" });\nawait player.ready;\nplayer.setClipParam(\"Layer 1\", \"Mesh1\", \"rotation\", 0, 90, 0);\nplayer.set(\"/Layer 1/Light1/angle\", 45);" },
  { id: "destroy", group: "player", name: "player.destroy()", text: "埋め込み先のビューを破棄するときにPlayerのリソースを解放します。ホスト側のアニメーションループも停止してください。", code: "player.destroy();" }
];
const sourceLessons = [
  { id: "first-clip", environments: ["browser-editor", "app"], number: "01", title: "最初のClipをつくる", level: "Getting started", summary: "Canvasに円を描いて、タイムラインで動かす。", steps: [
    { title: "HTML Clipを用意する", text: "上の開始用プロジェクトを開くと、720 × 405、60 fps、360フレームのCompositionと、静止した円を描くCircle Clipが用意されています。TimelineのCircleを選び、JavaScriptタブを開きます。\n\nゼロから始める場合はProjectでHTML Clipを作り、Timelineへ配置してください。HTMLとCSSは新しいClipの初期値（`<canvas id=\"stage\"></canvas>`とそれを全面に表示するCSS）のままで構いません。完成版では次のコードで円が左右に動きます。" },
    { title: "JavaScriptを書く", text: "JavaScriptタブの内容を以下のコードへ置き換えます。入力を止めると約300msでプレビューへ反映されます。CentiがCanvasを用意し、`setup()`がサイズを設定します。File > Save Asでプロジェクトを保存できます。", code: "clip.use(\"centi\");\n\nsetup(() => size(720, 405));\n\nonFrame(({ time }) => {\n  bg(0);\n  col(\"#5dd4ff\");\n  oval(360 + sin(time) * 120, 202, 30);\n});" },
    { title: "再生して、時間を動かす", text: "Timelineの再生ボタンで円が左右に動きます。Playheadをドラッグすると、指定した時刻の形を確認できます。描画は`time`から計算しているので、前のフレームの状態に依存しません。Clip内では`requestAnimationFrame()`ではなく`onFrame()`を使います。" },
    { title: "作例を変えてみる", text: "半径の30を60に、横移動の120を200に変えてみましょう。次のチュートリアルでは、こうした値をInspectorから操作できるパラメータにします。" }
  ] },
  { id: "parameters", environments: ["browser-editor", "app"], number: "02", title: "パラメータを公開する", level: "Parameters", summary: "コードの値をInspectorから操作できるようにする。", steps: [
    { title: "速度と色を宣言する", text: "開始用プロジェクトには01の完成版と同じCircle Clipがあります。JavaScriptを以下のコードに置き換えます。`clip.defineParams()`で型・初期値・編集範囲をまとめて宣言します。完成版には`speed`・`tint`と、次の手順のキーが設定済みです。", code: "clip.use(\"centi\");\nclip.defineParams({\n  speed: { type: \"number\", default: 1, min: 0,\n    max: 3, step: 0.1, interpolable: true },\n  tint: { type: \"color\", default: \"#5dd4ff\",\n    space: \"srgb\", interpolable: true }\n});\nsetup(() => size(720, 405));\nonFrame(({ time }) => {\n  bg(0);\n  col(clip.tint);\n  oval(360 + sin(time * clip.speed) * 120, 202, 30);\n});" },
    { title: "Inspectorで値を編集する", text: "コードの反映を待ち、Circleを選択したInspectorのCreate Parametersを押すと、Customに`speed`と`tint`が追加されます。キーを付ける前に、`speed`を0にすると静止し、2にすると移動が速くなることを確認します。`tint`で円の色も変えてみましょう。" },
    { title: "キーフレームを付ける", text: "Frames表示にしてPlayheadを0へ移動し、`speed`を1にしてKeyを押します。180で2、359で1のキーも追加します。完成版はこの3キーをLinearで補間しています。Curve表示で補間の形を調整できます。キーがある区間では手動の値よりキーが優先されるため、まずキーの時刻と値を確認してください。" }
  ] },
  { id: "composition", environments: ["browser-editor", "app"], number: "03", title: "Clipを重ねて合成する", level: "Composition", summary: "レイヤー、変形、Cueでひとつのシーンを組み立てる。", steps: [
    { title: "ふたつのClipを配置する", text: "開始用には01の動く青いCircleと、中央のピンクのOverlayが別レイヤーに配置されています。両方のIn / Outは0〜360です。上のOverlayが黒い背景を描いているため、最初は下のCircleが見えません。\n\n完成版では背景を透明にし、2つの円を合成して、IntroとLoopのCueを追加しています。各Clipは独立したWebドキュメントとして動作します。" },
    { title: "透明な背景にする", text: "TimelineのOverlayを選び、`setup()`内の`bg(0)`を`bg(0, 0)`へ変えます。これで背景色を透明に設定し、毎フレーム`clear()`で描き直します。背景を不透明に塗る`rect()`も外すと、下のレイヤーが見えるようになります。\n\nInspectorでposition、scale、rotation、opacityを調整して配置を整えます。", code: "// CentiのClipで透明にクリアする\nonFrame(({ time }) => {\n  clear();\n  col(\"#ff6c9a\");\n  oval(360, 202, 40 + sin(time) * 20);\n});" },
    { title: "Cueで区間を決める", text: "コードエディタのCuesタブにCueを記述します。通常のClipのJavaScriptではなく、コンポジション全体に属する定義です。Timelineへ反映されたCueの区間とmodeを確認してください。", code: "cue(\"Intro\", 0, { mode: \"none\", endFrame: 180 });\ncue(\"Loop\", 180, { mode: \"loop\", endFrame: 360 });" }
  ] },
  { id: "export", environments: ["browser-editor", "app"], number: "04", title: "映像を書き出す", level: "Export", summary: "ブラウザ版EditorとアプリでPNG連番・H.264を、アプリでProResを出力する。", steps: [
    { title: "出力するコンポジションを確認する", text: "ブラウザ版Editor（OnlineEditor）またはアプリ版MacroFlushでプロジェクトを開き、出力するコンポジションを選択します。ProResを使う場合はアプリ版が必要です。プレビューで先頭・中間・最後のフレームを確認します。このチュートリアルではCentiのCanvasを使ったHTML Clipを対象にします。" },
    { title: "Export Mediaを開く", text: "File > Export Mediaから形式を選びます。PNG Sequenceは連番画像、H.264 MP4は動画です。Apple ProRes MOVは編集向けの動画形式で、アプリ版だけで書き出せます。フレーム範囲と出力解像度を設定して書き出します。" },
    { title: "用途に合わせて設定する", text: "MP4は目標ビットレート（Mbps、既定8）で品質を調整します。H.264は幅と高さが2以上の偶数で、透明部分は黒に合成されます。透明背景が必要ならPNG、またはアルファを保持するProRes 4444 / 4444 XQ（アプリ版）を選びます。音声はTimelineに配置した音声Clipをミックスできます。" },
    { title: "ファイルを確認する", text: "出力したファイルの解像度、尺、音声、必要な場合はアルファを確認します。ブラウザ版では、ブラウザが許せばフォルダやファイルへ直接保存され、そうでなければMP4または連番PNGのZIPがダウンロードされます（直接保存できないときは128 MiBまで）。\n\n現行の書き出しには対象Clipの制約があります。ネストしたCompositionやWGSL、DOMのみのHTML Clipなどは対応状況をアプリのREADMEで確認してください。" }
  ] },
  code3DLesson,
  threeDLesson,
  perlinMeshLesson,
  musicBeatLesson,
  oscSequencerLesson,
  commandLineLesson,
  p5TimelineLesson,
  ...workshopLessons,
  ...advancedLessons
];

// Order lessons by category and number them from that order.
const categoryOf = new Map(tutorialCategories.flatMap(category => category.lessons.map(id => [id, category.id])));
const orderedIds = tutorialCategories.flatMap(category => category.lessons);
if (orderedIds.length !== sourceLessons.length || sourceLessons.some(lesson => !categoryOf.has(lesson.id))) throw new Error("Every tutorial must belong to exactly one category.");
export const lessons = orderedIds.map((id, index) => ({ ...sourceLessons.find(lesson => lesson.id === id), ...foundationMaterials[id], number: String(index + 1).padStart(2, "0"), category: categoryOf.get(id) }));
