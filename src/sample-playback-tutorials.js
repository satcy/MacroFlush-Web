function sampleLesson(id, title, summary, level, steps) {
  const path = `/projects/tutorials/${id}`;
  return {
    id, title, summary, level, steps,
    environments: ["browser-editor", "app"],
    startProject: `/online-editor/?example=${id}-start`,
    completedProject: `/online-editor/?example=${id}-complete`,
    startDownload: `${path}/start.json`,
    download: `${path}/complete.json`,
    previewProject: `${id}-complete`,
    referenceUrl: "/reference/#music-sample",
    referenceLabel: "Sample Instrument Reference"
  };
}

export const sampleRoundRobinLesson = sampleLesson(
  "sample-round-robin", "ドラムキットをRound-robinとLayerで作る",
  "同じScoreを鳴らしながら、ハイハットの3つの音を順番に切り替え、スネアの胴鳴りとアタックを重ねます。",
  "Music / Zone Groups", [
    {
      title: "同じ音を繰り返すハイハットを聴く",
      text: "v0.4.12以降のEditorで開始用を開き、Playを押します。120 BPMの2小節で、キック（36）、スネア（38）、16分音符のハイハット（42）が鳴ります。開始用のDrum Kitはそれぞれ1つのZoneを使い、ハイハットはすべて同じベロシティでHat A.wavを鳴らします。Hat B.wav、Hat C.wav、Snare Snap.wavも埋め込み済みです。"
    },
    {
      title: "ハイハットを3つのZoneで交互に鳴らす",
      text: "ProjectでDrum Kitを選びます。SampleパネルにZoneの一覧が出ていない場合はEdit Zonesを押します。Addで新しいZoneを2つ作り、Audio sourceをHat B.wavとHat C.wavにします。どちらもRoot noteを42、Gainを0.32に設定します。\n\nHat A.wavのZoneに戻り、Zone groupsを展開します。Group modeでRound robinを選び、Zone to addでHat B.wavのZoneを指定してCreate groupを押します。Hat C.wavのZoneはAdd to groupで追加します。追加時にノートとベロシティの範囲が選択中のZoneに揃います。Group member orderでA、B、Cの順を確認し、必要ならMove earlierやMove laterで並べ直してApplyします。"
    },
    {
      title: "スネアの胴鳴りとアタックを重ねる",
      text: "AddでZoneを作り、Audio sourceをSnare Snap.wav、Root noteを38、Gainを0.32にします。Snare Body.wavのZoneを選び、Zone groupsでGroup modeをLayerに設定。Zone to addでSnare Snap.wavのZoneを指定してCreate groupを押し、Applyします。\n\nLayerでは1ノートで両方のZoneを鳴らします。同時に全メンバーの発音枠を確保するため、このスネアは1打につき2声を使います。Round-robinは2〜8 Zone、Layerは2〜4 Zoneで、各グループ内ではノートとベロシティの範囲を共有します。"
    },
    {
      title: "Scoreを変えずに聴き比べる",
      text: "ドラムキットの設定を変えたあと、同じScoreを先頭から再生し、16分ハットの音色の繰り返し方とスネアのアタックを比べます。ScoreのRound-robinは、そのグループに該当する保存済みノートの順番で音を選びます。BPMやClipの範囲を変えたり途中へシークしたりしても、同じノートには同じZoneが割り当てられます。鍵盤・MIDIでのライブ演奏では、実際に鳴ったときにカウンターが進みます。\n\nグループの編集はZone groupsから行えます。Remove from groupは選択中のZoneを外し、Dissolve groupはグループ全体を解除します。解除して範囲が重なったZoneは、範囲を調整するか不要なZoneを削除してからApplyします。"
    },
    {
      title: "完成版を再生して保存する",
      text: "冒頭のPlayerで完成版を開き、音をオンにします。キックで輪郭の束が広がり、スネアで形が波打ち、ハイハットで線の細かい揺れが走ります。Editorで編集したプロジェクトはFile > Save Asで保存します。開始用はV8、Zone groupsのある完成版はV9です。v0.4.12より前のEditorと公開PlayerはV9をバージョンエラーで拒否します。"
    }
  ]
);

export const sampleRoundRobinEnglish = {
  title: "Build a drum kit with Round-robin and Layer",
  summary: "Play the same Score while cycling through three hi-hat takes and layering a snare body with a sharp attack.",
  steps: [
    {
      title: "Listen to a single hi-hat take repeat",
      text: "Open the starter in Editor v0.4.12 or later and press Play. Two bars at 120 BPM contain kick (36), snare (38) and sixteenth-note hi-hats (42). The starter Drum Kit uses one Zone per sound. Every hi-hat plays Hat A.wav at the same velocity. Hat B.wav, Hat C.wav and Snare Snap.wav are also embedded."
    },
    {
      title: "Cycle through three hi-hat Zones",
      text: "Select Drum Kit in Project. If the Sample panel does not show the Zone list, press Edit Zones. Press Add twice to create two Zones. Set their Audio source to Hat B.wav and Hat C.wav, respectively. Set Root note to 42 and Gain to 0.32 on both.\n\nReturn to the Hat A.wav Zone and expand Zone groups. Set Group mode to Round robin, pick the Hat B.wav Zone under Zone to add and press Create group. Use Add to group for Hat C.wav. The added Zones take on the selected Zone’s note and velocity ranges. Verify the A, B, C order under Group member order, use Move earlier or Move later if needed, and press Apply."
    },
    {
      title: "Layer the snare body and attack",
      text: "Press Add for a new Zone. Set Audio source to Snare Snap.wav, Root note to 38 and Gain to 0.32. Select the Snare Body.wav Zone, set Group mode to Layer under Zone groups, choose the Snare Snap.wav Zone under Zone to add, then press Create group and Apply.\n\nIn Layer mode, one note plays both Zones. The engine reserves a voice for each group member at the same time, so this snare uses two voices per hit. Round-robin takes 2–8 Zones and Layer takes 2–4. Group members share note and velocity ranges."
    },
    {
      title: "Compare the sounds with the same Score",
      text: "Play the same Score from the beginning after editing the kit, and compare the repeating hi-hat pattern and the snare attack. For Round-robin, matching saved notes are assigned a Zone in Score order. The same note keeps its Zone when you change BPM, change the Clip range or seek. Live playing from the keyboard or MIDI advances a counter each time a note actually sounds.\n\nUse Zone groups to edit a group. Remove from group takes out the selected Zone, and Dissolve group removes the entire group. If this leaves overlapping Zones, adjust their ranges or delete any you no longer need before applying."
    },
    {
      title: "Play the completed project and save your edits",
      text: "Open the completed project in the Player preview at the top and turn on sound. The kick expands a stack of contours, the snare bends them, and the hi-hat adds a fine ripple along the lines. Save your work in the Editor with File > Save As. The starter uses V8 and the completed project uses V9 for its Zone groups. Editors and public Players older than v0.4.12 reject V9 with a version error."
    }
  ]
};

export const sampleReverseLesson = sampleLesson(
  "sample-reverse", "逆再生Zoneでライザーを作り、シーク時のループ再開を試す",
  "1つのクラッシュ音を順方向と逆方向に鳴らし、逆再生の盛り上がりを次の小節の頭に合わせます。Gateループを鳴らしたままシークする設定も試します。",
  "Music / Reverse & Seek", [
    {
      title: "クラッシュと持続音の役割を確認する",
      text: "v0.4.14以降のEditorで開始用を開きます。CrashはOne-shot、PadはGateのSample Instrumentです。ModeはInstrument単位なので、トリム範囲を鳴らし切るクラッシュと、ノートを伸ばす間ループするパッドを別々に作ってあります。開始用ではCrash.wavを使うノート48、49の両方がForwardです。Playを押して、2回のクラッシュと背後で続くパッドを聴きます。"
    },
    {
      title: "ノート48のZoneだけをReverseにする",
      text: "ProjectでCrashを選びます。SampleパネルにZoneの一覧が出ていない場合はEdit Zonesを押します。ノート範囲が48〜48のZoneを選び、Playback directionをReverseにします。Root noteは48、Trim startは0、Trim endはファイル終端です。ノート49のZoneはRoot note 49のForwardのままにします。Applyすると、ノート48は同じWAVのトリム範囲を終端から先頭へ鳴らします。"
    },
    {
      title: "ライザーの終点を2小節目の頭に合わせる",
      text: "CrashのPiano Rollを開くと、ノート48は1小節目の2拍目（960 tick）、ノート49は2小節目の頭（3840 tick）に置いてあります。120 BPMでは1拍が0.5秒なので、元の高さで1.5秒鳴るCrash.wavは3拍分（2880 tick）です。逆再生を3拍前から鳴らすと、音が膨らんだところで順再生のクラッシュに切り替わります。Playを押して聴き、青緑のドットが重心に集まり、橙色のドットが外へ弾ける位置を確かめます。"
    },
    {
      title: "パッドのループをシーク先で再開する",
      text: "PadのZoneは、2秒のPad.wavのうち500000〜1500000 µsをループします。このWAVは整数Hzの倍音で作ってあり、1秒離れた箇所の位相が揃います。Padの長いノートが鳴っている間に、1×で再生したままTimelineのルーラーをクリックし、たとえば1.2秒から2.8秒へ移動して、音が切れることを確認します。\n\nTimelineのComposition settingsを開き、Resume Sample loops on seekをオンにしてApplyします。最初から再生し直し、同じようにルーラーで移動します。準備済みのGateループがシーク先の位置で再開します。この機能は1×で前進再生中の明示的なシークに効きます。Cueジャンプや一時停止、停止中のスクラブは対象外です。"
    },
    {
      title: "完成版を再生して保存する",
      text: "冒頭のPlayerで完成版の音をオンにすると、逆再生と順再生、持続するパッドを聴けます。シーク時の比較はEditorで行います。編集結果はFile > Save Asで保存します。開始用はV8です。ReverseのZoneかResume Sample loops on seekの設定を含むとV10で保存され、v0.4.14より前のEditorと公開PlayerはV10をバージョンエラーで拒否します。"
    }
  ]
);

export const sampleReverseEnglish = {
  title: "Build a riser with a reverse Zone and resume a loop on seek",
  summary: "Play a crash sample both ways, time the reverse swell to a downbeat, and try resuming a Gate loop when you seek during playback.",
  steps: [
    {
      title: "Hear the crash and the sustained pad",
      text: "Open the starter in Editor v0.4.14 or later. Crash is a One-shot Sample Instrument and Pad is a Gate Sample Instrument. Mode applies to the whole Instrument, so the crash plays its trim range and the pad loops while its note is held, each in its own Instrument. In the starter, notes 48 and 49 both play Crash.wav Forward. Press Play to hear the two crashes and the pad behind them."
    },
    {
      title: "Set just the note 48 Zone to Reverse",
      text: "Select Crash in Project. If the Sample panel does not show the Zone list, press Edit Zones. Choose the Zone with note range 48–48, and set Playback direction to Reverse. Keep Root note at 48, Trim start at 0 and Trim end at the end of the file. Keep the note 49 Zone Forward with Root note 49. After you press Apply, note 48 plays the same WAV’s trim range from end to start."
    },
    {
      title: "Land the riser on the next downbeat",
      text: "Open the Crash Piano Roll. Note 48 starts on beat 2 of bar 1 (tick 960), and note 49 starts at the top of bar 2 (tick 3840). At 120 BPM, a beat lasts 0.5 seconds, so Crash.wav lasts three beats (2880 ticks) at its original pitch. Starting the reverse hit three beats early lets the swell lead into the forward crash. Press Play and find the point where the mint dots gather at the center and the coral dots burst outward."
    },
    {
      title: "Resume the pad at the seek position",
      text: "The Pad Zone loops from 500000 to 1500000 µs of its two-second Pad.wav. Its harmonics have whole-number frequencies in Hz, so their phases match at both ends of the one-second loop. While the long Pad note is playing at 1×, click the Timeline ruler to seek, for example from 1.2 s to 2.8 s, and listen for the pad cutting out.\n\nOpen Composition settings on the Timeline, enable Resume Sample loops on seek and press Apply. Play again from the beginning and repeat the seek. The prepared Gate loop resumes at the new position. This applies to explicit seeks during 1× forward playback. Cue jumps, pausing and scrubbing while stopped are outside its scope."
    },
    {
      title: "Play the completed project and save your edits",
      text: "Turn on sound in the completed Player preview to hear the reverse and forward crashes and the sustained pad. Use the Editor for the seek comparison. Save your edits with File > Save As. The starter uses V8. A project with a Reverse Zone or Resume Sample loops on seek enabled saves as V10. Editors and public Players older than v0.4.14 reject V10 with a version error."
    }
  ]
};
