const path = "/projects/tutorials/music-effects";
const delayTable = {
  headers: ["Parameter", "Value"],
  rows: [["time", "0.417 s"], ["feedback", "0.28"], ["mix", "0.40"]]
};
const tremoloTable = {
  headers: ["Parameter", "Value"],
  rows: [["rate", "3.6 Hz"], ["depth", "0.55"]]
};

export const musicEffectsLesson = {
  id: "music-effects",
  title: "Music LayerにEffectを挿して音を加工する",
  summary: "108 BPMのデモでDelayとTremoloを重ね、バイパスと順番を聴き比べます。Granular、Chorus、Flangerで音の質感や広がりも変えてみます。",
  level: "Music / Effects",
  environments: ["browser-editor", "app"],
  startProject: "/online-editor/?example=music-effects-start",
  completedProject: "/online-editor/?example=music-effects-complete",
  startDownload: `${path}/start.json`,
  download: `${path}/complete.json`,
  previewProject: "music-effects-complete",
  referenceUrl: "/reference/#music-effects",
  referenceLabel: "Music Effects Reference",
  steps: [
    {
      title: "完成版のミックスを聴く",
      text: "冒頭のPlayerでプレビューを開き、音声をオンにします。108 BPMの曲に、Leadの反復、Padのざらつき、短い鍵盤フレーズが重なります。この教材で使うEffectは、Music Layer内のInstrument Clipの音を合算してから処理します。TimelineのVisualizerはHTML Clipで、ここで編集するのは音声です。\n\nEditorとPlayerはv0.4.18以降を使います。ファイル形式はV12です。0.4.17でもファイルは開けます。Editorで該当レイヤーのInsertsを開くと、「Unknown Effect method granular.」や「Unknown Effect method modDelay.」というエラーメッセージが表示されます。再生時は、それらのEffectの処理を飛ばして音が流れます。"
    },
    {
      title: "LeadにDelayを追加する",
      text: "開始用をEditorで開きます。Leadのインサートだけが空で、EffectアセットはProjectにあります。TimelineでLeadのレイヤー名を選び、Inspectorの **Inserts** を開きます（0.4.19以降は最初から開いています）。**Select Effect** で **Delay** を選んで **Add** を押します。\n\n表のDelayの値を入れ、各欄をEnterで確定します。108 BPMでは1拍が約0.556秒で、0.417秒はその4分の3にあたる付点8分音符です。`feedback` は反復の戻り量、`mix` は加工音の割合です。Leadの **S**（Solo）をオンにしてPlayし、Delayのオン/オフボタンで加工前後を聴き比べます。",
      table: delayTable
    },
    {
      title: "Tremoloを重ね、処理順を比べる",
      text: "同じInsertsで **Tremolo** を選び、**Add** でDelayの下へ置きます。表のTremoloの値を入れます。`rate` は1秒あたりの音量の揺れ、`depth` は揺れの深さです。インサートは上から下へ、LayerのGainとPanより前に処理されます。1レイヤーあたり最大4つです。\n\nTremoloの **Move up** で順番を入れ替えます。Delay → Tremoloでは反復を含む音に揺れがかかり、Tremolo → Delayでは揺らした音が反復します。再生中の順番変更は次の拍で切り替わります。比較したらDelay → Tremoloに戻し、LeadのSoloを解除します。",
      table: tremoloTable
    },
    {
      title: "PadとBassの音色を変える",
      text: "Padを選んでSoloにし、**Bit Crusher** の `bits` を10から12、`hold` を5から1へ変えて聴き比べます。`bits` は量子化の細かさ、`hold` は同じ値を保持するサンプル数です。次に、グレーのオン/オフボタンでバイパス中の **Warm Saturation** を有効にし、`drive` を下げながら歪みの量を試します。\n\nPadのSoloを解除してBassをSoloにします。**Low-pass Filter** の `cutoff` を420 Hzから1000 Hzへ動かし、高い成分の聞こえ方を比べます。"
    },
    {
      title: "Granularで打音と持続音を作り分ける",
      text: "BassのSoloを解除し、**Grain Drums** をSoloにします。最初のフィルは約2.6秒からです。**Granular Texture** のオン/オフボタンで、スネアやハイハットの原音と、短いグレインを重ねた音を比べます。Projectで同名のEffectを開くと、`protect: true` で打音の立ち上がりを保つ設定を確認できます。\n\n次に **Grain Texture** へSoloを切り替えます。**Granular Wide** の `spread` を0.7から0へ下げて左右の広がりを比べ、`density` で1秒あたりのグレインの数を変えてみます。"
    },
    {
      title: "コーラスとフランジャーの作りを比べる",
      text: "Grain TextureのSoloを解除します。**Chorus Keys**（約2.2秒）、**Flanger Keys**（約6.7秒）、**Wide Chorus Keys**（約11.1秒）を順にSoloにし、該当する位置の手前から再生します。3つとも `modDelay()` で短い遅延時間を揺らし、`mix()` で原音と加工音を混ぜています。\n\nChorusは短い遅延で厚みを加え、Flangerはさらに短い遅延と `feedback` で響きを変えます。Wide ChorusのInsertsで `stereo` を0と0.5に切り替えると、左右の揺れが同位相の場合と半周期ずらした場合を比べられます。"
    },
    {
      title: "Effectのコードを開いて保存する",
      text: "Projectパネルの音楽ボタンから **New Effect** を選ぶと、自分のEffectを作れます。**Preset** からDelayなどを選び、**Code / Diagram / Split** で信号の流れを確認して **Apply** します。Effectの `input` はレイヤーのステレオ信号です。`params()` がInspectorに表示される値の範囲と既定値を決めます。試す場合は、空きのあるMusic LayerのInsertsで作ったEffectを選び、Addします。\n\nSoloを解除して全体を再生し、**File > Save As** で保存します。動画にも加工した音を入れる場合は書き出しで **Include audio** を選びます。"
    }
  ]
};

export const musicEffectsLessonEnglish = {
  title: "Shape the sound of a Music Layer with Effects",
  summary: "Stack Delay and Tremolo in a 108 BPM demo, compare their order and bypass settings, then try Granular, Chorus and Flanger for texture and stereo width.",
  steps: [
    {
      title: "Listen to the completed mix",
      text: "Open the Player preview above and turn on sound. The 108 BPM track layers a repeating lead, a gritty pad and short keyboard phrases. Each Effect processes the summed audio of the Instrument Clips on its Music Layer. The Visualizer on the Timeline is an HTML Clip. This lesson edits the audio.\n\nUse Editor and Player v0.4.18 or later. The project uses format V12. Version 0.4.17 can open the project. In the Editor, the affected layers show messages such as “Unknown Effect method granular.” and “Unknown Effect method modDelay.” under Inserts. Playback skips those effects and passes the audio through."
    },
    {
      title: "Add Delay to the Lead",
      text: "Open the starter in the Editor. The Lead starts with an empty insert chain, and the Effect assets are in Project. On the Timeline, select the Lead layer by its name and expand **Inserts** in the Inspector (since 0.4.19 it is open by default). Choose **Delay** under **Select Effect**, then press **Add**.\n\nEnter the Delay values from the table and press Enter to commit each field. At 108 BPM, one beat is about 0.556 s. The 0.417 s delay is three quarters of a beat, or a dotted eighth note. `feedback` controls how much of the signal repeats, and `mix` sets the processed share. Turn on the Lead layer’s **S** (Solo) button, press Play and toggle the Delay on/off button to compare the dry and processed sounds.",
      table: delayTable
    },
    {
      title: "Stack Tremolo and compare the order",
      text: "Choose **Tremolo** under Inserts and press **Add** to place it after Delay. Enter the Tremolo values below. `rate` sets how many times per second the volume pulses and `depth` sets how strongly it pulses. The signal travels through the inserts from top to bottom, then through the Layer’s Gain and Pan. Each layer supports up to four inserts.\n\nUse Tremolo’s **Move up** button to swap the order. Delay → Tremolo pulses the sound including its repeats. Tremolo → Delay echoes the sound after it has been pulsed. During playback, the new order takes effect on the next beat. Restore Delay → Tremolo and turn off Solo on Lead.",
      table: tremoloTable
    },
    {
      title: "Change the tone of Pad and Bass",
      text: "Select Pad and turn on Solo. Set **Bit Crusher** from 10 to 12 `bits` and from 5 to 1 `hold`, and compare the sound. `bits` controls quantization resolution, and `hold` controls how many samples share a value. Use the gray on/off button to enable the bypassed **Warm Saturation** and try lowering `drive` to change the amount of distortion.\n\nTurn off Solo on Pad and turn it on for Bass. Move the **Low-pass Filter** `cutoff` from 420 Hz to 1000 Hz and listen for the change in high frequencies."
    },
    {
      title: "Use Granular on hits and sustained sounds",
      text: "Turn off Solo on Bass and solo **Grain Drums**. The first fill starts around 2.6 s. Toggle the **Granular Texture** on/off button to compare the dry snare and hi-hat with the sound made by overlapping short grains. Open that Effect in Project to see how `protect: true` preserves the attack of a hit.\n\nSwitch Solo to **Grain Texture**. Lower **Granular Wide**’s `spread` from 0.7 to 0 to compare stereo width, then change `density` to hear how the number of grains per second affects the texture."
    },
    {
      title: "Compare chorus and flanger",
      text: "Turn off Solo on Grain Texture. Solo **Chorus Keys** (around 2.2 s), **Flanger Keys** (around 6.7 s) and **Wide Chorus Keys** (around 11.1 s) one at a time. Start playback just before each phrase. All three use `modDelay()` to vary a short delay and `mix()` to blend the dry and processed signals.\n\nChorus thickens the sound with a short delay. Flanger uses an even shorter delay and `feedback` to shape its sweep. Switch Wide Chorus’s `stereo` between 0 and 0.5 in Inserts to compare synchronized channels with a half-cycle offset."
    },
    {
      title: "Open the Effect source and save",
      text: "Use the Project panel’s music menu and choose **New Effect** to make your own asset. Pick a **Preset** such as Delay, inspect the signal flow in **Code / Diagram / Split** and press **Apply**. The Effect’s `input` is the layer’s stereo signal. `params()` sets the ranges and defaults for the Inspector controls. To try your new Effect, select it in Inserts on a Music Layer with a free slot and press Add.\n\nTurn off Solo and play the full mix, then save with **File > Save As**. To include the processed sound in a movie, select **Include audio** when exporting."
    }
  ]
};
