# MacroFlush Web — エージェント向けガイド

## 目的と範囲

MacroFlushアプリの紹介・学習用の日本語・英語Webサイトです。メインコンテンツは Top / About / Reference / Examples / Tutorials / OnlineEditor。アプリのダークパネル、Playfair Displayのロゴ、シアン・ピンク・黄色の配色を継承してください。

このリポジトリはWebサイトを管理します。隣接する `../MacroFlush` はPlayer・サンプル・API仕様の参照元です。Webサイトの作業でアプリ本体を変更しないでください。

## 開発と検証

Node.js 20以上を使用します。外部パッケージのインストールは不要です。

```sh
npm run dev      # ビルドして http://127.0.0.1:4173 で配信
npm run build    # dist/ に静的サイトを生成
npm run check    # ビルド、ページ、リンク、作例、Timelineのデータ操作を検証
npm run preview  # 生成済み dist/ を配信
```

開発サーバーに自動リロードはありません。ソース変更後は再ビルドしてブラウザを再読み込みするか、開発サーバーを再起動してください。ポートは `PORT=4174 npm run dev` のように指定できます。

変更後は `npm run check` を実行してください。画面・再生・操作を変更した場合は、関連ページをブラウザでも確認してください。自動検証は実Playerの描画やレイアウトまでは確認しません。

## ファイルの役割

| ファイル | 役割 |
| --- | --- |
| `src/pages.js` | 共通レイアウト・ページ本文・ダイアログ |
| `src/content.js` | APIの共通項目・チュートリアル |
| `src/tutorial-categories.js` | Tutorialのカテゴリと学習順（記事は必ずいずれか1つに所属し、番号は順序から自動採番） |
| `src/release-notes.js` | Release Notes（`/release-notes/`）の日英本文。本体の `CHANGELOG.md` をエンドユーザー向けに書き直したもの。フッターからリンク（ヘッダーのナビには置かない）。本体の更新時は新しい版を先頭に追加 |
| `src/music-content.js` | Music（Instrument・Score・Music Layer・Patch・オートメーション・ミキサー・byNote・MIDI取り込み/入力/録音・V6）のReference本文（日英）。配布済みの版（現在0.4.20）の挙動だけを書き、アプリ側で作業中の機能は入れない |
| `src/music-beat-tutorial.js` / `src/music-beat-code.js` | Music Tutorial「Presetの音で8ビートを打ち込む」（日英8ステップ）と、Note Kitプリセットのパッチ・12ノート・タイトルClipの定義。`node scripts/generate-music-tutorial.mjs` で `projects/tutorials/music-beat/` の開始用（V2）・完成版（V6）を再生成 |
| `src/reference-extra.js` | Centi / p5.jsの詳細リファレンス |
| `src/reference-guides.js` | 導入手順・単位・比較表 |
| `src/examples.js` | 実プロジェクトの掲載カタログ |
| `src/project-player.js` | Playerのロード・再生・編集反映・破棄 |
| `src/client.js` | プレビュー・検索・コピー・絞り込み・ダイアログ操作 |
| `src/hero-markup.js` / `src/hero-editor.js` | TopのTimeline / Curve UIとライブ編集 |
| `src/timeline-model.js` | フレーム・キー・RGB成分・Undoのデータ操作 |
| `src/styles.css` | デザイン・レスポンシブ表示 |
| `projects/` | 公開するMacroFlush V2プロジェクトJSON |
| `vendor/player/` | アプリから取り込んだ実Playerと依存リソース |
| `vendor/provenance.json` | 取り込み元とSHA-256 |
| `scripts/` | ビルド・サーバー・同期・検証 |

本文はビルド時にHTML化します。主要な説明・ナビゲーションはJavaScriptが無効でも読める構造を保ってください。`dist/` は生成物なので直接編集・コミットしません。

日本語は `/`、英語は `/en/` 配下に生成します。ReferenceとTutorialsの英訳は同じIDで `src/content-en.js` に記載し、画面文言・コードコメント・動的メッセージは `src/ui-en.js` と `src/locale.js` で管理します。追加・変更時は両言語を更新してください。英語HTMLへの日本語の混入、言語切り替え先、英語のコード例も `npm run check` で検証します。実作例のClipソースとプロジェクトJSONは翻訳せず共有します。

GitHub Pagesは `.github/workflows/pages.yml` で `dist/` を公開します。Jekyllや `docs/` は使用しません。URLに関わる変更は、通常の検証に加えて `BASE_PATH=/MacroFlush-Web/ npm run check` でも確認してください。ビルド時のHTMLリンクは `scripts/site-path.mjs` で補正し、ブラウザの作例URL・モジュール・CSSリソースはファイルの位置を基準に解決します。

## GitHubリンクの公開設定

`https://github.com/satcy/MacroFlush` は現在プライベートのため、サイト上のリンクを非表示にしています。復元するときは `src/pages.js` の `showRepositoryLinks` を `true` にしてください。元のURLと配置は `repositoryLink()` の呼び出しとして保持しています。配置は共通ヘッダーのGitHub、共通フッターのGitHub、About末尾のSource on GitHub、Referenceサイドバーの「完全なドキュメント」（`/blob/main/docs/README.md`）の4か所です。日英に共通で適用されます。

## 実Playerと作例

OnlineEditorは `vendor/editor/` の実ブラウザ版エディタを配信し、日英の `/online-editor/` ページからiframeで表示します。このページはサイトヘッダーや追加の操作バーを置かず、実エディタだけで画面全体を使います。ビルド時に元のindex.htmlから `/editor/launcher.html` を追加生成し、`src/editor-example-loader.js` で `?example=<id>` の作例をエディタ本来のプロジェクトファイル読み込み処理へ渡します。カタログに登録された作例だけを取得してください。読み込みは実エディタのファイル入力・ステータスDOMに依存するため、同期後は作例の直接読み込みもブラウザで確認してください。配布ファイルを直接編集せず、更新は `npm run sync:editor` で行います。`vendor/editor-provenance.json` に全ファイルのSHA-256を記録し、コピー後の同一性を検証します。相対パスで読むJS・CSS・メディア・フォント・Playerをまとめて保持してください。エディタUIの言語は参照元ビルドに従います。

- TopとExamplesは `vendor/player/` の実MacroFlush Playerで実プロジェクトを再生します。サイト独自の代用描画に置き換えないでください。
- 可視のEffect layerがあるプロジェクトはCompositionの原寸で合成し、CSSでプレビューを縮小してください。Playerの出力Canvasだけを縮小すると、Effectの原寸入力バッファと座標がずれて描画が欠けます。
- Playerの配布ファイルは直接編集せず、サイト側のラッパーで対応してください。更新が必要な場合は `npm run sync:macroflush` を使い、続けて `npm run check` を実行します。0.4.9以降のPlayerは `music-compiler.html`・`music-raw-worklet.js`・`assets/`・共有チャンクを含むディレクトリ一式で動くため、`vendor/player/` は丸ごと保持し、`sync:macroflush` は取り込み前に `vendor/player/` を削除して新しいビルドの名前に変わったチャンクが残らないようにします（`dist/player/` のHTMLは配布ファイルで、`scripts/check.mjs` のページ数から除外しています）。
- 同期はPlayerスナップショット、掲載作例のJSON、provenanceを上書きします。作例を独自編集した後に同期する場合は差分を確認してください。
- 同期元の既定値は `../MacroFlush`。変更する場合は `MACROFLUSH_ROOT=/path/to/MacroFlush npm run sync:macroflush` を使用します。通常のビルドはこのアプリの存在に依存しません。
- 個別作例は原則Showcaseと同じオリジナルClipソースを保ちます。TriadとAutecはユーザーが意図的に編集したサイト版で、`src/examples.js` の `sourcePolicy: "site-edited"` により元ソースとの一致検証から除外し、編集後JSの構文とプロジェクト構造を検証します。元ソースへ戻さないでください。`sync:macroflush` は `sourcePolicy` を持つ作例のJSONを上書きしません。p5 Orbitsはサイト独自作例（`sourcePolicy: "site-authored"`）で、p5.js 1.11.1をGlobal scriptとして埋め込み、placementとtemplateのLibraries・p5 capabilityを設定済みです。ライセンスと出典は `projects/p5-orbits/` に保持します。同期時も独自作例を保持してください。新規作例は `projects/<name>/project.json` と `src/examples.js` の登録を追加し、実Playerで確認してください。現在の検証は埋め込みメディアを前提としているため、公開JSONはExport Embedded V2などで自己完結させます。
- Topの作例カードとExamplesのカードは、初回にCompositionの約15フレームまで進めて静止し、ホバーまたはキーボードフォーカスの間だけ再生します。カードごとに時刻を保持し、待機中はPlayerへtickを送りません。reduced-motion時は初期静止画だけを描き、TopのライブEditorと開いたプレビューは独立した操作を保ってください。
- 音声は初期状態でミュート。画面外の不要な再生を止め、ダイアログを閉じる・ページを離れる際はPlayer、イベント、メディア、Blob URLを解放してください。

## Topのライブ編集

Timeline / Curveは読み込んだCompositionのレイヤー・配置・パラメータ・キーフレームを表示します。アプリのデータに存在しないトラックや意味を追加しないでください。

キー選択とシークは別操作です。キー選択だけでは再生位置を変えず、再生バーとルーラーでシークします。再生位置・progress・表示フレームを一致させ、キー編集は整数フレームと有効範囲を守ってください。RGB編集では選択していない成分を保持します。

ライブ編集はブラウザ内の複製したプロジェクトに反映し、Save JSONでV2形式を保存します。Playerに渡した配置・レイヤーの参照を維持し、編集のたびにClip iframeを作り直さないでください。停止中の同一フレーム更新にはPlayerの転送制限への対応があります。変更する場合は実描画の更新とUndo / Resetも確認してください。

## Referenceと画面確認

教材・Referenceのコード例は、複数の文をセミコロンで同じ行へ詰めず、1行に1文ずつ記述します。ブロック内は改行し、2スペースでインデントしてください。

Centiを使う教材・コード例は、描画を `col()` / `rect()` / `oval()` / `text()` / `grad()` などのCenti関数で記述し、数学関数と定数は `sin()` / `min()` / `PI` のように `Math.` を省きます。`getContext()` は対応ヘルパーのない文字計測・揃えの設定に限り、直接描画には使いません。Playerのホストコード・Node生成処理・p5 instance modeにはCentiのグローバルがないため、それぞれのAPIを使用してください。

APIの説明・コード例・制約は参照元アプリの実装・型定義・ドキュメントで確認してください。一般的なライブラリの挙動をMacroFlush固有の挙動として記載しないでください。特にCentiの色・単位・補間、p5.jsのライブラリ読み込み、global mode、時間、入力、Isolated replayの条件に注意してください。

対応環境の案内・比較表は `src/edition-markup.js`、Shader / Feedback / アプリ専用機能は `src/reference-features.js` にあります。Referenceの `environments` は `browser-editor` / `app` / `player` で、指定なしのClip APIは3環境、PlayerグループはホストAPIとしてPlayerに対応します。作成・設定の操作はEditorの2環境、MCP・UDP OSC・LLMアシスタント・ステム分離・ProRes書き出しはアプリ版だけにしてください（分離済みWAVのAttach Stemsと `audioStem()` の解析はEditor・Playerでも使えます。H.264動画とPNG連番の書き出しはブラウザ版Editorとアプリ版で、Playerに書き出しはありません）。Feedbackは入力データの記録・再生で、Pointer記録とFeedback Editorは両Editor（ブラウザ版の編集はアプリ側で未検証）、OSC記録はアプリ版、記録済みデータの再生はPlayerにも対応します。Shader ClipはWebGL2を必要とし、Pipelineは同一フレーム内の処理です。OSCの受信アドレスは `/<layer>/<clip>/<param>`・`/comp/<param>`・`/cue/<name>` に加えて `/transport/*`・`/composition/open <name>`・`/layers/<name>/visible`（0.3.19）があり、いずれもアプリ版専用で、アプリ側ではNodeテストでの確認です。`clip.paramNames` / `clip.listParams()` / `clip.isNew.<name>` は3環境のClip APIです。`getCompositionName()` / `getCompositionId()` も3環境のClip APIです。0.3.20でTerminalからの起動オプション `--project <path>` / `--osc` / `--osc-in <port>` / `--osc-out <host:port>`（アプリ版専用、Referenceの `app-launch`）が加わり、OSC送信先はホスト名・IPv6も指定できます（アプリ側ではNodeテスト・開発版に加え、署名済み未公証のmacOSパッケージ版とインストール版のWindowsで確認済み。Windowsは空白を含むパス（junction経由）・.bat・PowerShellの=形式とIPv6リテラル・ホスト名解決失敗の表示も確認済みで、C:\Program Files\への実インストール・5秒のタイムアウトそのもの・不正形式の画面表示・Windowsの2つ目の起動と未保存フロー・公証済みmacOS版は未確認）。`localhost` が `::1` に解決される環境では、IPv4だけで待ち受ける受信側へ届かないため `127.0.0.1` を使います。OSCの `/transport/play` と `/transport/pause` は同じ状態への重複送信が無変化で、`/composition/open` で別のCompositionへ切り替えるとフレーム0で停止状態になります（MCPの `open_composition` は現在のフレームと再生状態を保ちます）。0.4.0で3DアセットのScriptに `manual-restore`（Reference `3d-script-state`）が加わりました。Camera・Light・Null・Meshが対象でModelは対象外、既定は `restore-each-frame`です。`state.restore()` / `set()` / `mix()` / `snapshot()` / `positions` / `original`、Jump（Reset / Keep state、`jumped`）、使用するプロジェクトだけが `clipFormatVersion: 4` で保存され、以前の0.3.x系Editor・公開Playerでは開けずExport Embedded V2もできません。設定はInspectorとアプリ版のMCP `set_3d_script_state` で、単独Playerは自前のシークを `player.tick(frame, { transport: { seek: true } })` で伝えます。アプリ側ではNodeテストとChrome（ヘッドレス）での確認で、Electron・ネイティブ・単独Playerページは未確認です。0.4.1でHTML Clipが複数のJavaScriptファイルを持てるようになり（Reference `html-js-files`、2ファイル以上でV5）、0.4.2でPlayerに `loadstart` / `progress` / `load` / `canplay` / `error` のイベントが加わりました（`player-load-events`）。0.4.3でMusicが加わり、0.4.4で配置ごとのパラメータ・オートメーション（gain・cutoff）・ミキサー（Pan・Solo）・Patchの `select` / `releaseFade` / `softClip` と `voice()` 内の `raw`、アプリ版の相対パスメディア（`app-relative-media`）が、0.4.5で `byNote()` とNote Kitプリセットが、0.4.6でStandard MIDI FileのImport MIDI（`music-midi-import`）、Piano RollのMIDI入力（`music-midi-input`）、TimelineのRec・Take・Quantize・Count-in・Metronome（`music-midi-record`）が加わりました0.4.7でHTML ClipのScore連動 `onNote()`（`music-onnote`）、ライブ発音 `instrument().trigger()` / Live sound（`music-live-sound`）、リテラル `scoreNotes()` / Create Score from JS（`music-score-from-js`）が加わりました（Reference `music` グループ、Release Notes 0.4.1〜0.4.20）。これら3つはブラウザEditorとアプリ版のClip内機能で保存形式は変わらず、0.4.6以前のEditorでは使えません（`onNote()` は0.4.9から公開Playerでも使えます）。確認はChrome 158とNodeが中心で、聴感・Safari・Windows・配布版のアプリは未確認です（Live soundは物理音・遅延・Electronも未確認）。`onNote()` の行の出どころは保存済みのScoreで、ライブMIDI・実際の発音・横取りされた声は反映されません。Live soundは「対応するローカルプロジェクト」でだけ使え、サイトの `/editor/launcher.html?example=` から開いた教材ではInspectorに「Live triggers require a supported local project.」と出ます。試験音は、既定では書き出しに入りません（アプリ版のH.264書き出しでInclude scripted notesをオンにしたときだけ入ります）。0.4.16でM4b-2のscoreRule（規則からScoreを作る。Reference `music-score-rule`）とM4c-2のInclude scripted notes（アプリ版のH.264書き出しでライブ発音をScoreと一緒にミックス。Reference `music-export`）が加わりました。ProRes・PNG連番・MCP・ブラウザEditorの書き出しはScoreだけで、スクリプトのノートの書き出しは重い映像・多声のミックス・ディスクの空きが足りない場合を確認していません。Instrument・Score・Music Layer・Instrument Clip・Piano Roll（1拍960 tick）は、ブラウザEditorとアプリ版で制作・再生でき、使うプロジェクトだけが `clipFormatVersion: 6` で保存され、0.4.2以前のEditorと0.4.8以前の公開Playerは開けず（Playerは `Music projects are not supported by this Player version.`）、Embedded V2もできません。0.4.8でSample Instrument（ProjectのWAVを右クリック → Create Sample Instrument、Prepare / Apply / Audition、`music-sample`）が加わり、Sampleを含むプロジェクトだけがV7で保存され、0.4.7以前のEditorが明示エラーで拒否します（Embedded V2も不可）。0.4.10でSample Zone（Edit Zones、最大32個、ノート・ベロシティ範囲、ZoneごとのADSR上書き）とGateのループ（クロスフェード、`music-sample` に追記）が加わり、複数Zone・範囲制限・ADSR上書き・ループのどれかがあるときだけV8で保存されます（全範囲の1つのZoneでループなしはV7のまま）。0.4.9以前のEditorと0.4.9の公開PlayerはV8を明示エラーで拒否し、0.4.10のPlayerはV8を再生します。0.4.11でSampleをPiano Rollの鍵盤・MIDI・録音モニター・`instrument().trigger()` から鳴らせるようになりました（Prepareボタン、ライブ8声共有、128サンプル先の予約）。0.4.12でZoneのグループ（Round-robin・Layer、V9）、0.4.13でMIDI録音の最初のノートの欠落修正（形式変更なし）、0.4.14でZoneのPlayback direction（Reverse）とComposition settingsの `Resume Sample loops on seek`（V10、MCP `get_sample_zones` / `set_sample_zone_direction`）、0.4.15でSampleのBandlimited v1補間（Inspectorの `Sample interpolation`、Nativeが既定、V11、MCP `get_sample_interpolation` / `set_sample_interpolation`。ループ・30秒超・12半音超・48 kHz以外は不可、準備にWorkerを使うためCSPがWorkerを禁じると通知）が加わり、いずれも使うときだけ該当する版で保存され、1つ前の版までのEditorと公開Playerが明示エラーで拒否します（詳細はReference `music-sample` / `music-format`）。公開Playerは各版を、V9は0.4.12、V10は0.4.14、V11は0.4.15、V12は0.4.17から再生します。聴感・物理的なMIDI機器と出力デバイス・SafariとWindowsは未確認で、Bandlimitedの人による試聴もまだです。0.4.16で音声アセットのTime Stretch（右クリック → Time Stretch…、0.75〜1.35倍、Sustain / Transients、Referenceの `music-time-stretch`。新しい音声アセットを作り元は変えず、形式は変わりません）、Instrumentのパッチ図（Code / Diagram / Split）が加わり、0.4.17でMusic Layerの音声エフェクト（Referenceの `music-effects` / `music-effect-language`。最大4つのインサート、V12、プリセット16個、`delay` / `tremolo` / `bitcrush`、0.4.18で `granular`・`modDelay`（コーラス・フランジャー）と図のソースマップ編集・電源ボタンのEnable/Disable表示、ライブは常駐して尾が続き、書き出しはコンパイルエラーで失敗、公開Playerも再生、MCPは5ツール）とパッチ図の操作が加わりました。V12は0.4.16以前のEditorと0.4.16の公開Playerが拒否し、Embedded V2もできません。エフェクトとプリセットの聴感・実際の出力デバイス・Intel Mac・SafariとWindowsは本体側でも未確認で、署名済みビルドは未起動（本番（dist）の公開Playerとad-hocのパッケージ版のElectronは隔離して確認済み）で、0.4.18より前のビルドと公開Playerは `granular` / `modDelay` を未知のメソッドと報告し（V12のまま、ライブはドライ、書き出しは失敗）、`music-raw-worklet.js` は約62 KB（0.4.19で約64 KB）です。granularのプリセットは作者が試聴済み（Octave Upは「まあまあ」）、modDelayも問題なしで、ピッチシフト・エフェクトのオートメーション・図からの `params({...})` の宣言の編集はこの版にありません。0.4.18のビルドは本体側でパッケージ化も起動もしていません。0.4.19でMixerビュー（Referenceの `music-mixer`。左右のメーターは表示専用、Music Outはlimiterのあと）、保存されるMusic Gain（0〜1倍、limiterの前、V14、MCP `set_music_gain`）、Inspectorの刷新（Insertsは初期展開、数値欄つき）、エフェクトのパラメータのオートメーションの配信（V13）が加わり、0.4.20でそのキーをInspectorのKeyコントロール・Music LayerのレーンとCurve・MCP（`get_effect_insert_automation` / `edit_effect_insert_automation`）で編集できるようになり（警告は名前の横のアイコンに）、公開Playerは0.4.19と同一です。V13とV14は0.4.18以前のEditorと公開Playerが拒否し、公開Playerは0.4.19から再生します。0.4.19のビルドも本体側でパッケージ化・起動しておらず、実際の出力デバイス・Electron・Windows・Intel Mac・Safari・公式のSDK以外のMCPクライアントは未確認です（0.4.20のビルドも同様にパッケージ化・起動していません）。Time Stretchは1人の試聴で実用と判断され、実Chromeのブラウザ版Editorで確認したもので、パッケージ版は未確認です。Zone・ループ・Prepare・AuditionはEditorだけで、MCPはInstrumentの配置と切り替えだけです。Piano RollのC行は `C4 · 60` とMIDI番号つきです。0.4.9で公開Playerが音楽（V6・V7）を再生できるようになり（Reference `player-music`、`activateAudio(event)`・`getMusicStatus()`・`musicstatechange`・`musicClock`・`setPlaybackLoopRange()`・`onNote()`）、`dist/player/` をディレクトリごと配置する必要があります。サイトの作例プレビューは、音楽を使うもの（`examples.js` の `music: true`）だけ音の有効化つきで再生し、音楽を使わないV2プロジェクトはこれまでどおり無音で `vendor/player/` のPlayerが再生します（0.4.17のPlayerで描画を確認済み）。音楽の検証はChrome 158とNodeが中心で、Safari・Windows・物理デバイス・聴感は未確認、入れ子Compositionの音楽とライブの `trigger()` はPlayerで鳴りません。Patchは小さな専用言語（`osc`・`lp`/`hp`/`bp`・`gain`・`mix`・`adsr`/`env`・`param`・`midiToHz`・`noise`・`sweep`・`oneShot`・制限つき `raw`）で、Drumsのプリセットがあります。MCPの音楽ツール（11個と、0.4.4のオートメーション用2個、0.4.17のエフェクト用5個 `create_effect` / `update_effect_source` / `get_effect_source` / `get_effect_diagnostics` / `set_layer_inserts`）はアプリ版専用です。Include audioの書き出し混合はH.264/AAC・ProRes（ProResはアプリ版専用）で、実書き出しの確認はアプリ版（macOS arm64）のみ、物理的なA/V同期・Safari・Windowsは未確認です。MIDIの取り込みはChromeと配布版のmacOSアプリで確認、MIDI入力・録音は疑似のMIDIAccessで確認したもので、実機のMIDI機器・IACバス・録音の実タイミング誤差（目標は95%が10 ms以内）・聴感・Safari・Windowsは未確認です（Release Notes・Referenceに明記済み）。ファイルのテンポ変化・プログラム・コントローラー・ピッチベンドは取り込まれず、録音はノートだけです。MIDIの機能はMCPツールにはなく、ブラウザEditorとアプリ版で使えます。アプリ側で配布版より新しい版が作業中でも、配布版（現在0.4.20）に含まれない機能は公開されるまでサイトには書かないでください。Music Tutorial（`music-beat`、カテゴリ `music`）の完成版 `projects/tutorials/music-beat/complete.json` はV6で、記事冒頭の `previewProject` を0.4.9以降の同梱Playerで再生します。音声は初期ミュートで、プレビューダイアログのSound offから有効にします（開始用 `start.json` はV2）。VisualレイヤーのHTML Clip「Title」は「MAKE SOME NOISE.」を描きます。開始用は静止、完成版はv0.4.7のonNote()で保存済みScoreのキック・スネア・ハイハットに反応します。手順（Add Music Layer・Add Instrument Clip…・Preset > Note Kit・Applyと、Piano Rollのダブルクリックと⌘D）はブラウザEditorで開始用から通しで確認済みで、再生と書き出しの聴感は未確認です。Presetの本文はアプリの `src/music/instrumentPresets.ts` のNote Kitと同一に保ってください。Safari 27のブラウザEditorではInclude audioのH.264書き出しが「Unsupported AAC access-unit configuration.」（アプリの `src/core/aacEncoder.ts` の `checkAacDecoderConfig`）で止まる報告があり、Reference `music-export` と記事の最終ステップに注記済みです（原因はブラウザが返すAAC設定とみられるがSafariでの確認は未実施。Chrome 158 macOSでは設定値 `11 90` で検査を通ることを確認）。サイトのExamplesと教材JSONは原則V2のままです。V4を使うのは、Manual restoreを教える `projects/tutorials/perlin-mesh/` の完成版 `complete.json`（`clipFormatVersion: 4`、開始用 `start.json` はV2）だけで、教材（`src/perlin-mesh-tutorial.js`）に旧0.3.x系Editor・公開Playerでは開けないことを明記してください。この完成版はScene1に数値パラメータ `pow`（`clip.pow = 1.0;`、キー0:1・120:7（Expo In Out）・239:1（Linear））を持ち、Project Scriptの `pow(1 + n * amount / radius, clip.pow ?? 1)` が読みます。開始用にはpowがないため、記事ではScriptより前にScene1へ追加する手順を置いています（コードは `perlinScenePowCode`・`perlinMeshCode` をJSONと一致させてください）。完成版JSONはEditorで編集して保存したものを `projects/` へ入れ、`dist/` を元にしないでください。参照元は `../MacroFlush/README.md` のEffect layers / Recorded data: Feedback / OSC reference / Local AI assistantと `src/core/feedbackContracts.ts` です。機能差を変更するときはアプリの実装とサイトに同梱した配布版の両方を確認してください。

add()・3Dアセットと画像付きTutorialは `src/three-d-content.js` で日英を管理します。Tutorialの画像は `assets/tutorials/timeline-3d/` にある実Editorのキャプチャです。架空のUI画像へ置き換えないでください。手順と `projects/tutorials/timeline-3d/` の開始用・完成JSONを一致させ、更新時は実Editorで描画・Target・Parent・キー・シークを確認してください。Editorで直接開く教材は `src/examples.js` の `editorProjects` に登録し、通常のExamples作例と区別します。管理された3D配置のrotationとSpot Lightのangle・Camera FOV・2Dのrotationは、Editor表示・本文ともに度です。プロジェクトファイル（V1/V2/V3）の3D角度とScriptのThree.js `object.rotation` はラジアンのままで、MCPとPlayerの数値制御は既定がラジアン（`angleUnit: "degrees"` で度）です。チュートリアルJSONはファイル形式のラジアンで保存します。Geometry / Materialの共有編集と配置ごとの上書き、アセットIDと配置IDを区別してください。

OSCシーケンサーTutorial（`src/osc-sequencer-content.js`）はアプリ版専用です。`projects/tutorials/osc-sequencer/` の完成JSONとMaxパッチはユーザー提供のファイルで、改変せずそのまま配布します（ダウンロードリンクは `downloads` で指定）。2026-11-16更新元は `../MacroFlush_Projects/osc_sequencer_sample.json` と同名の `.maxpat` です。Clipは `getCompositionName()` を使い `/MainComposition/val0`・`/Composition2/val0` のように送信します。Maxは `udpreceive 9001` → `p osc_split_MainComposition_Composition2` → 2つの `route /val0 /val1 /color /pos` で振り分けます。第1出口がMainComposition、第2出口がComposition2、未知名はgate 0で遮断します。名前の変更時はMaxのrouteと切替messageも更新してください。画像は実Editor（ブラウザ版）のキャプチャで、Max・アプリでの実OSC送受信はこのリポジトリでは確認していません。送信値の型は `electron/osc/controller.cjs` の `toOscArgument`（整数はint・小数はfloat・配列は `String()` で「x,y」の文字列）で確認しています。`getCompositionName()` / `getCompositionId()` はv0.3.19から追加された機能です（OSC記事の必要バージョンもv0.3.19以降）。API自体は3環境のClip APIで、直接の配置先を返し、リネームは次tickから反映します。参照元は `src/core/clipCompositionIdentity.ts` と `src/runtime/centiGlobals.d.ts`。教材のapp専用バッヂと、APIの3環境対応を混同しないでください。

p5 Timeline Tutorial（`src/p5-tutorial-content.js`）は日英の9ステップで、`projects/tutorials/p5-timeline/` の開始用・完成JSONを使います。Examplesのユーザー編集済みp5 Orbitsとは別の教材です。記事の`p5StarterCode` / `p5OrbitCode`をJSONのplacement・templateのJSと一致させてください。開始用は静止円・キーなし、完成版はspreadのLinearキー0 / 240 / 479（0.65 / 1 / 0.65）、speed 1です。画像は開始用を実Editorで編集したキャプチャで、来歴は画像フォルダのREADMEにあります。記事内の完成プレビューは`editorProjects`の教材を実Playerで再生します。コードは約300msの入力停止で自動反映され、専用のApplyボタンはありません。

Workshop教材は `src/tutorial-workshops.js`（日英本文）、`src/workshop-code.js`（描画・GLSL）、`src/workshop-projects.js`（教材カタログ）で管理します。FeedbackはonMouseによる記録再生・sample()/at()のAlternate・Editor編集の3記事です。20個の開始用・完成V2は `projects/tutorials/` の各記事フォルダにあり、`node scripts/generate-tutorial-workshops.mjs` でこの教材だけを再生成します。元作例や隣接アプリは変更しません。生成Pointerは実際に手で録ったデータと表記せず、WAVはオリジナルの合成音源です。来歴・教材差分は `projects/tutorials/WORKSHOPS.md` に記載。`npm run check` は `scripts/check-tutorial-workshops.mjs` も実行します。GLSLコンパイルや実描画はブラウザで別に確認してください。Camera Workshopは2つのCameraアセットを8つの静止した配置で交互に使い、開始用はCut、完成版は先頭以外Transform / Duration 60です。CameraのキーやRig回転へ置き換えず、低空・バンクを含むコースと補間を維持します。`cameraFlightShots`の度を生成時にラジアンへ変換し、Aim Mode Rotationで姿勢を保ちます。特定教材だけの再生成は`node scripts/generate-tutorial-workshops.mjs camera-work`です。Feedback EditorのAdd / Replace・局所UndoとプロジェクトUndo・メモリ上だけの未適用下書きの違いを維持します。

Pointer Tutorialは `../MacroFlush_Projects/onMouse-test.json` のA saved Pointerを参考に、Inspector > FeedbackのSource・Pointer・SpaceとApply、`onMouseDown` / `onMouseMove` / `onMouseUp` を教えます。`pointerMouseCode` はCentiで描画し、開始用はPointer None、完成版は `pointerChannelId: "pointer"`。既存のHand Take（212 records / 8秒）と `practice-feedback.json` は保持し、参考ファイルのFeedbackへ差し替えません。生成時も既存のpracticeファイルを読みます。Feedback Editor教材は `feedbackEditorCode` で同じonMouse入力とInspector割り当て方式を使い、描画だけ `strk2fill(points, 30)` の輪郭をfillで塗ります。連続同一点を除去し、点数が変わったストロークだけ輪郭を再計算します。開始用・完成版ともPointerを適用済みです。Add後はSource・Pointerを付け替えてApply、Replace後も0から前進再生して線を描き直します。onMouseの登録はトップレベルかsetup内、前進再生時に配信し、シーク・ステップ・停止で状態を再構築しません。`ProjectPreview` の前進再生は明示的な `inputDelivery: "playback"`、シーク・停止中の描き直しは `sample-only` を維持してください。フレーム0のdownが初期サンプルに含まれたときは、押されたMoveのpx/pyから線を開始します。時刻が戻る際のリセットは、新しく届くコールバックをonFrameが消さない順序にします。

Alternate記事 `feedback-sampling` は、`feedbackCode`（名前指定の `feedback()`・`sample()`・`at()`、直近1.5秒の軌跡）を完成版に使います。Feedback参照はtakeNameが変わったときだけ作り直し、spaceのoptionsを共有、先頭の0秒の重複読み取りと現在点のat()を省きます。参照を再利用してもsample()/at()は現在の時刻・寸法・同じアセットの更新を読みます。開始用は `feedbackSampleCode` で光点のみ。`projects/tutorials/feedback-sampling/` を `node scripts/generate-tutorial-workshops.mjs feedback-sampling` で再生成し、元のPointer教材のpracticeデータを共有します。両JSONともPointer None、CustomのtakeNameで対象を選びます。Inspector方式の記事と相互リンクし、時刻による再描画とイベント蓄積の違いを維持してください。

Tutorialを追加するときは、記事を `src/content.js` に定義したうえで `src/tutorial-categories.js` のいずれかのカテゴリへ `id` を追加してください（未登録だとビルドが失敗します）。日英のカテゴリ名・説明も同じファイルにあります。全記事に `environments` を明示してください。制作手順は原則 `["browser-editor", "app"]`、OSC教材は `["app"]` です。一覧と記事本文は共通の対応環境バッヂを表示し、`npm run check` は日英の両方で表示漏れ・余計な環境表示を検証します。入門ラベルは基礎・動きをつくるのカテゴリ、アプリ版専用バッヂは `environments` が `["app"]` の項目に付きます。

コマンドライン起動Tutorial（`src/command-line-tutorial.js`、`command-line-launch`）はアプリ版v0.3.20以降を対象に日英9ステップで管理します。OSCシーケンサーの配布JSON・Maxパッチを練習用に共有し、CLI専用の開始／完成JSONやPlayerプレビューは追加しません。macOSの `open` / `--args`、`--project`、`--osc`、ポート指定、設定のみの起動、既存インスタンスへの転送を区別してください。OSC引数を試し直す前に保存・終了する手順を保ちます。参照元は `../MacroFlush/electron/project-launch.cjs`、`electron/osc/launch.cjs`、`docs/project-launch-notes.md` です。Webサイトの作業でアプリやUDPを実際に起動したと表記せず、Windowsの例はCommand Prompt向けの書式にし、本文に未検証の注記は付けません（ユーザー指定）。

UI変更の確認では、デスクトップと狭い画面、キーボード操作、フォーカス、reduced-motion、ダイアログのCloseボタンを対象にします。Player関連では実プロジェクトの初期描画、再生・停止・シーク、progress、Timeline / Curve切替、キー編集、JSON保存、閉じた後の破棄を変更箇所に応じて確認してください。

基礎Tutorial 01〜03の教材は `projects/tutorials/first-clip/`・`parameters/`・`composition/` にある開始用・完成V2です。リンクとEditor登録は `src/foundation-projects.js`、再生成は `node scripts/generate-foundation-projects.mjs`（この6ファイルだけ）。本文のコードを生成元にし、01は静止円→時間で動く円、02はパラメータなし→speed / tintとspeedキー0:1・180:2・359:1、03は不透明Overlay→透明合成とIntro / LoopのCueです。来歴は `projects/tutorials/FOUNDATIONS.md`。

追加10教材は `src/advanced-tutorials.js`（日英本文・関連Reference）、`src/advanced-code.js`（共有コード）、`src/advanced-projects.js`（カタログ）で管理します。生成は `node scripts/generate-advanced-tutorials.mjs`、slug指定でそのペアだけ再生成できます。`projects/tutorials/ADVANCED.md` に来歴と開始／完成差分があります。ステムのvocalsは合成音、WAVはモデル分離結果ではありません。GLBもオリジナル生成物です。本文のステップに `environments` を指定すると、その操作専用のバッヂが出ます。ステム分離とProResのみの手順はアプリ版専用を保ってください。

GLB商品紹介教材のScene1は `productSceneCode` / `productSceneStarterCode` です。BottleのGLBは変更せず、独立したOrbit Ring Groupに球体12個をXZ半径165で並べ、Yを `30 + sin(offset * 4 + orbitAngle) * 45` にします。円周上で4周期、各球はグループ1回転につき上下1周期です。色は `#070ed8` / `#ca186e` / `#86d624`。setupの初期Yも `sin(offset * 4)` に揃えます。BottleのNullキー0〜359でY 0〜360°に対し、球体は `orbitAngle = frame / 359 * 2π * 2` で720°。Nullの子にして回転を加算しないでください。開始用は両方静止、完成版は両方動きます。Geometry 1個・Material 3個はsetupで共有します。終点を変更する場合はNullキーとコードの359を揃え、日英の手順と同梱Three.jsによる `check-tutorial-code.mjs` の検証も更新してください。

Web埋め込み教材の実ホストは `src/tutorial-player-host.js`、ビルドは `scripts/build-tutorial-kit.mjs` です。`dist/projects/tutorials/embed-player/` に開始／完成HTMLとPlayer一式・ZIPを生成し、生成物はコミットしません。ZIPのPlayerを単独JSに減らさず、依存リソースとライセンスを保持します。時計・progress・Pause/Seek/Reset・非表示タブでの停止・破棄は実ブラウザで確認してください。`npm run check` は `scripts/check-tutorial-kit.mjs` も実行します。

教材コードの性能確認は `scripts/check-tutorial-code.mjs` で、Feedback参照の再利用・名前変更・シーク・軌跡の読み取り回数、文字幅の再計測を検証します。文字幅は固定のsans-serifフォントでtitle変更時だけ計算し、revealのアニメーションは毎フレーム反映します。外部フォントやフォント設定を追加する際は、その変更・読み込み完了時にもレイアウトキャッシュを無効化してください。

MusicのSample Zone応用教材は `src/sample-playback-tutorials.js`（日英本文）と `src/sample-playback-visual.js`（Centi / onNote描画）で管理します。`node scripts/generate-sample-playback-tutorials.mjs` で `projects/tutorials/sample-round-robin/`・`sample-reverse/` の開始用と完成版を再生成します。WAVは自作の合成音で、来歴は各READMEに記載します。Round-robin / Layer教材は同一ScoreでV8とV9を比較し、ハイハット3種を順に、スネア2種を同時に鳴らします。逆再生教材は120 BPMの3拍（1.5秒）でライザーを次の小節頭に合わせ、別のGate Instrumentでシーク時のループ再開を試します。V8の開始用は両ZoneをForward、シーク再開オフ、V10の完成版はノート48だけReverse、Compositionの `sampleSeekMode` は `resume-loop` です。
