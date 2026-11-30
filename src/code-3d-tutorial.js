export const code3DStarter = `const { scene, camera, T } = clip.use("centi3d");

setup(() => {
  size(1280, 720);
});`;

const sceneCode = `const { scene, camera, T } = clip.use("centi3d");
const rig = new T.Group();

setup(() => {
  size(1280, 720);

  camera.position.set(0, 160, 650);
  camera.fov = 60;
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  scene.add(new T.AmbientLight(0xffffff, 0.7));
  const light = new T.DirectionalLight(0xffffff, 1.5);
  light.position.set(-200, 300, 400);
  scene.add(light);

  const box = new T.Mesh(
    new T.BoxGeometry(140, 140, 140),
    new T.MeshPhongMaterial({ color: "#5dd4ff" })
  );
  box.position.set(-150, 0, 0);
  box.rotation.set(d2r(20), d2r(25), 0);

  const sphere = new T.Mesh(
    new T.SphereGeometry(85, 32, 24),
    new T.MeshPhongMaterial({ color: "#ff6c9a" })
  );
  sphere.position.set(150, 0, 0);

  rig.add(box, sphere);
  scene.add(rig);
});`;

const rotationCode = `onFrame(({ frame }) => {
  const progress = min(1, max(0, frame / 239));
  rig.rotation.y = progress * PI * 2;
});`;

export const code3DComplete = `${sceneCode}\n\n${rotationCode}`;

export const code3DLesson = {
  id: "code-3d",
  title: "コードで3Dシーンをつくる",
  summary: "1つのHTML Clipに立方体・球体・カメラ・ライトを書き、2つの形を一緒に回します。",
  level: "3D / Code",
  environments: ["browser-editor", "app"],
  startProject: "/online-editor/?example=code-3d-start",
  completedProject: "/online-editor/?example=code-3d-complete",
  startDownload: "/projects/tutorials/code-3d/start.json",
  download: "/projects/tutorials/code-3d/complete.json",
  previewProject: "code-3d-complete",
  referenceUrl: "/reference/#centi3d",
  referenceLabel: "Centi3D Reference",
  steps: [
    {
      title: "Scene1のJavaScriptを開く",
      text: "開始用プロジェクトを開き、TimelineにあるHTML ClipのScene1を選びます。Compositionは1280 × 720、60 fps、240フレームです。InspectorでCenti3Dが有効になっています。\n\n`clip.use(\"centi3d\")`からThree.jsの`T`、描画先の`scene`、既定の`camera`を受け取ります。今回のシーンは、このClipのJavaScriptだけで組み立てます。"
    },
    {
      title: "カメラ・照明・2つのMeshをつくる",
      text: "Scene1のJavaScriptを下のコードに置き換えます。`setup()`でカメラを原点へ向け、全体を照らすAmbient Lightと斜め上から当てるDirectional Lightを置きます。\n\n左に一辺140の立方体、右に半径85の球体を置き、どちらにもPhong Materialを使います。Three.jsの回転はラジアンなので、立方体の20°と25°を`d2r()`で変換します。2つのMeshを原点にある`rig`の子にすると、`rig`の回転が両方に伝わります。",
      code: sceneCode
    },
    {
      title: "フレーム番号から回転を計算する",
      text: "同じJavaScriptの末尾に下のコードを追加します。フレーム0で0ラジアン、最後に表示される239で2πラジアン（360°）になり、親グループがY軸で1回転します。カメラとライトはSceneの直下にあるので回転しません。\n\nPlayで再生し、フレーム30と120へシークしてください。毎回`frame`から角度を計算するので、同じフレームには同じ向きが出ます。次の <a href=\"/tutorials/timeline-3d/\">Timelineで3Dシーンをつくる</a> では、同じシーンを3Dアセットとキーフレームで組み立てます。",
      code: rotationCode
    }
  ]
};

export const code3DLessonEnglish = {
  title: "Build a 3D scene with code",
  summary: "Build a box, sphere, camera and lights in a single HTML Clip, then rotate both shapes as a group.",
  steps: [
    {
      title: "Open the JavaScript for Scene1",
      text: "Open the starter project and select the Scene1 HTML Clip on the Timeline. The Composition is 1280 × 720 at 60 fps and runs for 240 frames. Centi3D is enabled in the Inspector.\n\n`clip.use(\"centi3d\")` gives you Three.js as `T`, the `scene` you draw into and the default `camera`. You will build the whole scene in this Clip’s JavaScript."
    },
    {
      title: "Create the camera, lights and two Meshes",
      text: "Replace Scene1’s JavaScript with the code below. In `setup()`, aim the camera at the origin and add an Ambient Light and a Directional Light from above.\n\nPlace a box with 140-unit sides on the left and a sphere with a radius of 85 on the right. Both use Phong Material. Three.js expects radians, so use `d2r()` to convert the box’s 20° and 25° rotations. Make both Meshes children of the `rig` group at the origin so they rotate together.",
      code: sceneCode
    },
    {
      title: "Calculate rotation from the frame number",
      text: "Add the code below at the end of the same JavaScript. The rig rotates about Y from 0 radians at frame 0 to 2π radians (360°) at frame 239, the last visible frame. The camera and lights stay fixed outside the rotating group.\n\nPress Play, then seek to frames 30 and 120. Each frame produces the same angle whenever you return to it. Next, <a href=\"/tutorials/timeline-3d/\">Build a 3D scene on the Timeline</a> assembles the same scene with 3D assets and keyframes.",
      code: rotationCode
    }
  ]
};
