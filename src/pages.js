import { availabilityBadges, entryEnvironments, editionNote, editionOverview } from "./edition-markup.js";
import { referenceGuide } from "./reference-guides.js";
import { heroWorkspace } from "./hero-markup.js";
import { api as originalApi, groups as originalGroups, lessons as originalLessons } from "./content.js";
import { apiDescriptions, groupDescriptions, lessonTranslations } from "./content-en.js";
import { decodeHtml, translate, translateHtml } from "./locale.js";
import { tutorialCategories, beginnerCategories } from "./tutorial-categories.js";
import { examples as projectExamples, editorProjects } from "./examples.js";
import { releases, kindLabels, scopeLabels, intro as releaseIntro, outro as releaseOutro } from "./release-notes.js";

// Private for now. Set true when the repository is ready to be linked publicly.
const showRepositoryLinks = false;
const repo = "https://github.com/satcy/MacroFlush";
export const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const arrow = '<span aria-hidden="true">↗</span>';
const link = (href, text, cls = "text-link") => `<a class="${cls}" href="${href}">${text} ${arrow}</a>`;
const repositoryLink = (path, text, cls = "text-link") => showRepositoryLinks ? link(`${repo}${path}`, text, cls) : "";
const codeBlock = (code, label = "JavaScript") => {
  const language = label.startsWith("GLSL") ? "glsl"
    : /^(JavaScript\b|Instrument patch\b|Cues\b|set_clip_p5_playback\b)/.test(label) ? "js" : "";
  const syntax = language ? ` data-highlight="${language}"` : "";
  return `<div class="code-block"><div class="panel-bar"><span>${label}</span><button class="copy-button" type="button">Copy</button></div><pre><code${syntax}>${escape(code)}</code></pre></div>`;
};

// Highlight localized snippets at build time. The spans preserve the code's text for Copy.
const codeTokens = /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<string>"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`)|(?<directive>^[ \t]*#[a-z]+[^\n]*)|(?<number>(?<![\w$.])(?:0[xX][\da-fA-F]+|0[bB][01]+|0[oO][0-7]+|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)(?![\w$]))|(?<word>[A-Za-z_$][\w$]*)/gm;
const codeKeywords = new Set("async await break case catch class const continue default do else export false for function if import in let new null return switch this throw true try typeof undefined var void while yield".split(" "));
const shaderKeywords = new Set("attribute bool discard float highp int lowp mat2 mat3 mat4 mediump out precision sampler2D struct uniform varying vec2 vec3 vec4".split(" "));

function highlightCodeBlocks(html) {
  return html.replace(/<code data-highlight="(js|glsl)">([\s\S]*?)<\/code>/g, (_, language, encoded) => {
    const source = decodeHtml(encoded);
    let offset = 0;
    let result = "";
    for (const { 0: value, index, groups } of source.matchAll(codeTokens)) {
      let type = Object.keys(groups).find(name => groups[name] !== undefined);
      if (type === "word") {
        const keyword = codeKeywords.has(value) || (language === "glsl" && shaderKeywords.has(value));
        type = keyword ? "keyword" : /^\s*\(/.test(source.slice(index + value.length)) ? "function" : "";
      }
      result += escape(source.slice(offset, index));
      result += type ? `<span class="syntax-${type}">${escape(value)}</span>` : escape(value);
      offset = index + value.length;
    }
    return `<code>${result}${escape(source.slice(offset))}</code>`;
  });
}
const heading = (num, title, subtitle) => `<header class="page-heading"><p class="eyebrow"><span class="tiny-square"></span> ${num} / ${title.toUpperCase()}</p><h1>${title}</h1><p class="page-intro">${subtitle}</p></header>`;
const sectionTitle = (num, title, href, label) => `<div class="section-heading"><h2><span class="section-index">${num}</span>${title}</h2>${href ? link(href, label) : ""}</div>`;
const demoCard = (demo) => `<article class="demo-card" data-category="${demo.category}"><button class="demo-open" data-demo="${demo.id}" aria-label="${demo.title}のプレビューとコードを開く"><div class="demo-visual" data-player-surface><canvas width="720" height="405" data-project="${demo.id}" aria-label="${demo.title}のアニメーション"></canvas><span class="player-status" role="status">Projectを読み込み中…</span><span class="preview-badge">PREVIEW ${arrow}</span></div><div class="demo-caption"><span class="demo-number">${demo.number}</span><h3>${demo.title}</h3><span class="tag">${demo.category}</span></div></button><div class="demo-card-actions"><a class="text-link" href="/online-editor/?example=${demo.id}" aria-label="${demo.title}のプロジェクトをEditorで開く">Editorで開く ${arrow}</a></div></article>`;

function top({ lessons }) {
  return `<section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> PROGRAMMABLE MOTION GRAPHICS ENVIRONMENT</p><h1>Code becomes<br><em>motion.</em></h1><p class="hero-ja">コードを、動きにする。</p><p class="hero-description">HTML、CSS、JavaScriptをライブなClipに。<br>タイムラインで重ね、動かし、ひとつの映像をつくる。</p><div class="hero-actions">${link("/online-editor/", "はじめる", "button primary")}${link("/examples/", "作例を見る", "button")}</div><div class="hero-meta"><span>HTML / CSS / JavaScript</span><span>Timeline-driven</span></div></div><div class="hero-preview"><div class="panel-bar"><span><span class="status-dot"></span> Composition / Autec</span><span class="muted">1920 × 1080</span></div><div class="hero-canvas" data-player-surface><canvas width="720" height="405" data-project="autec" aria-label="MacroFlushプロジェクトAutecのプレビュー"></canvas><span class="player-status" role="status">Projectを読み込み中…</span><span class="canvas-corner">LIVE PROJECT<br><span>MacroFlush Player</span></span></div>${heroWorkspace()}</div></section>
  ${editionNote()}<div class="capability-strip"><span>LIVE HTML CLIPS</span><span>KEYFRAME ANIMATION</span><span>CANVAS / SHADERS / 3D</span><span>COMPOSITION & CUES</span></div>
  <section class="section">${sectionTitle("01", "A workspace for moving ideas.", "/about/", "MacroFlushについて")}<div class="intro-grid"><p class="large-copy">描くコードと、<br>動かすタイムライン。<br><span>その間を、シームレスに。</span></p><div class="intro-detail"><p>MacroFlushのClipは、実行中のWebページです。コードでつくったビジュアルを、レイヤーとして合成。パラメータを公開すれば、Inspectorとキーフレームからその動きを制御できます。</p><p>生成的な表現も、緻密なアニメーションも。使い慣れたWebの技術を、映像をつくるための環境へ。</p><div class="small-tags"><span>Write</span><span>Compose</span><span>Animate</span><span>Export</span></div></div></div><figure class="editor-figure"><div class="panel-bar"><span>MacroFlush / Editor</span><span class="muted">Project · Composition · Code · Inspector · Timeline</span></div><img src="/assets/editor.png" width="2016" height="1232" alt="MacroFlushアプリ。Project、Composition、JavaScriptエディタ、Inspector、Timelineが並ぶ画面" loading="lazy"><figcaption>ひとつのワークスペースで、コードからコンポジションまで。</figcaption></figure></section>
  <section class="section">${sectionTitle("02", "Real projects, in motion.", "/examples/", "すべての作例")}<p class="section-description">MacroFlushのプロジェクトを、そのままWebで再生する。</p><div class="demo-grid">${projectExamples.slice(0, 3).map(demoCard).join("")}</div></section>
  <section class="section start-section"><div><p class="eyebrow">YOUR FIRST FRAME</p><h2>ひとつの円から、<br>はじめよう。</h2><p>最初のClipを描いて、時間を動かす。<br>小さなステップで、MacroFlushの基本を学べます。</p>${link("/tutorials/first-clip/", "最初のチュートリアル", "button primary")}</div>${codeBlock(lessons[0].steps[1].code)}</section>`;
}
function about() {
  return `${heading("01", "About", "Webの表現力を、映像制作のワークスペースへ。")}
  <section class="about-intro"><h2>Pages as clips.<br><em>Time as a canvas.</em></h2><div><p>MacroFlushは、HTML / CSS / JavaScriptで書かれたページをライブな「Clip」として扱う、プログラマブルなモーショングラフィックス環境です。</p><p>HTML Clipは独立したWebドキュメント。マスタータイムラインの上で合成、アニメーション、制御することで、コードからひとつの映像を組み立てます。</p></div></section>
  <figure class="editor-figure"><div class="panel-bar">The MacroFlush workspace</div><img src="/assets/editor.png" width="2016" height="1232" alt="MacroFlushエディタのワークスペース"><figcaption>コードとビジュアルを見ながら、TimelineとInspectorで動きを調整。</figcaption></figure>
  <section class="section">${sectionTitle("01", "How it works")}<div class="feature-rows">
    <article><span class="section-index">01 / WRITE</span><h3>ライブなClipを書く</h3><p>HTML、CSS、JavaScriptで表現をつくります。Canvas2DのCentiヘルパーや、ライブラリを使った表現にも対応します。</p></article>
    <article><span class="section-index">02 / COMPOSE</span><h3>レイヤーで組み立てる</h3><p>ClipやメディアをTimelineへ配置。変形、透明度、ブレンド、マスク、Shader Effectで映像を重ねます。カメラ、ライト、モデルをTimelineに配置して3Dシーンを組み立て、3DアセットのScriptで動きを加えられます。</p></article>
    <article><span class="section-index">03 / ANIMATE</span><h3>時間から動きをつくる</h3><p>onFrame()が受け取る時間で描画し、公開パラメータをキーフレームでアニメーション。CurveとCueで進行を調整します。Feedbackに記録したポインター操作を再生して、描画に使うこともできます。</p></article>
    <article><span class="section-index">04 / MUSIC</span><h3>音楽を組み立てる</h3><p>Music LayerにInstrument Clipを置き、Piano RollでScoreのノートを打ち込みます。合成音源やWAVのSample Instrumentを使い、Zoneで音程とベロシティに応じてサンプルを切り替えられます。HTML ClipのonNote()で、Scoreに合わせて映像も動かせます。</p></article>
    <article><span class="section-index">05 / OUTPUT</span><h3>映像やWebへ出力する</h3><p>ブラウザ版Editorとアプリ版からPNG連番とH.264動画を、アプリ版からはProResも書き出し。動画にはInclude audioで音楽を含められます。Webページに組み込んだPlayerでも音楽を再生できます（0.4.9以降。Zoneとループは0.4.10以降）。</p></article>
  </div></section>
  ${editionOverview()}<section class="section about-bottom"><div><p class="eyebrow">THE HOST OWNS TIME</p><h2>時間は、ひとつ。</h2><p>HTML Clipはホストからフレームを受け取ります。時間から状態を計算するコードなら、再生だけでなく、シークやフレーム単位の制作にも扱いやすくなります。</p></div>${codeBlock('onFrame(({ time, frame, compTime }) => {\n  // Clipの時間から、今のかたちを計算\n  mesh.rotation.y = time * clip.speed;\n});')}</section><div class="page-callout"><span>使い方とAPIを、もう少し詳しく。</span>${link("/reference/", "Referenceを開く")}${repositoryLink("", "Source on GitHub")}</div>`;
}
const referenceNavGroups = [
  ["Clipの基本", ["lifecycle", "parameters", "runtime-objects", "events"]],
  ["描画API", ["canvas", "centi-shapes", "centi-color", "centi-transform", "centi-math", "centi-text", "p5", "three-d-assets", "shaders"]],
  ["入力・音楽", ["feedback", "music"]],
  ["書き出し・連携", ["export", "desktop", "player"]],
];

const sidebarContentsToggle = id => `<button class="button sidebar-contents-toggle" type="button" aria-expanded="false" aria-controls="${id}" hidden><span>目次を開く</span><span aria-hidden="true">▾</span></button>`;

function referenceNavigation(groups, api) {
  const groupById = new Map(groups.map(group => [group.id, group]));
  const assignedIds = referenceNavGroups.flatMap(([, ids]) => ids);
  if (assignedIds.length !== groups.length || new Set(assignedIds).size !== groups.length || assignedIds.some(id => !groupById.has(id))) {
    throw new Error("Every Reference category must belong to a navigation group.");
  }
  const navigation = referenceNavGroups.map(([label, ids]) => {
    const categories = ids.map(id => {
      const entries = api.filter(entry => entry.group === id);
      const name = escape(groupById.get(id).name);
      return `<details class="reference-nav-category"><summary><span class="reference-nav-category-title"><span>${name}</span><span class="reference-nav-count" aria-hidden="true">${entries.length}</span></span></summary><a class="reference-nav-overview" href="#${id}">カテゴリの概要</a><ul>${entries.map(entry => `<li><a href="#${entry.id}">${escape(entry.name)}</a></li>`).join("")}</ul></details>`;
    }).join("");
    return `<details class="reference-nav-group"><summary>${label}</summary>${categories}</details>`;
  }).join("");
  return `<a class="reference-environments-link" href="#reference-environments">対応環境</a>${sidebarContentsToggle("reference-nav")}<nav id="reference-nav" class="sidebar-contents reference-nav" aria-label="リファレンスのカテゴリ">${navigation}</nav>`;
}
function referenceProse(text) {
  const paragraphs = text.split("\n\n");
  return paragraphs.map((paragraph, index) => {
    if (paragraph.startsWith("### ")) {
      const [heading, body] = paragraph.slice(4).split("\n");
      return `<h4>${inlineText(heading)}</h4><p>${inlineText(body)}</p>`;
    }
    return `<p${index === 0 && paragraphs.length > 1 ? ' class="api-lead"' : ""}>${inlineText(paragraph)}</p>`;
  }).join("");
}
function reference({ api, groups, language }) {
  return `${heading("02", "Reference", "Clipを書くためのAPIと、時間・パラメータの基本。")}
  <div class="docs-layout"><aside class="docs-sidebar"><label class="search-box"><span aria-hidden="true">⌕</span><input id="reference-search" type="search" placeholder="APIを検索…" aria-label="APIを検索"><kbd>/</kbd></label>${referenceNavigation(groups, api)}<p class="sidebar-note">MacroFlush 0.4.15の<br>アプリドキュメントに基づく<br>入門リファレンス。</p>${repositoryLink("/blob/main/docs/README.md", "完全なドキュメント")}</aside><div class="docs-content">${editionOverview({ compact: true })}<p class="notice"><span class="status-dot"></span> Centiの例は <code>clip.use("centi")</code> と <code>setup(() =&gt; size(720, 405))</code> の設定後に使用。p5.jsはLibrariesの追加とInspectorの <code>p5.js global mode</code> 有効化が必要です。</p><p class="search-result" id="search-result" role="status"></p>${groups.map(g => `<section class="api-group" id="${g.id}"><div class="api-group-heading"><h2>${g.name}</h2><p>${inlineText(g.description)}</p></div>${referenceGuide(g.id, language)}${api.filter(a => a.group === g.id).map(a => `<article class="api-entry" id="${a.id}" data-search="${escape(`${a.name} ${a.text.replace(/(^|\n)### [^\n]+\n/g, "$1").replace(/\*\*|`/g, "").replace(/\s+/g, " ")} ${g.name} ${entryEnvironments(a).join(" ")} ${entryEnvironments(a).map(id => translate(({"browser-editor": "ブラウザEditor", app: "アプリ版", player: "Player"})[id], language)).join(" ")}`.toLowerCase())}"><h3><a href="#${a.id}">${escape(a.name)}<span aria-hidden="true">#</span></a></h3>${availabilityBadges(a)}<div class="api-prose">${referenceProse(a.text)}</div>${a.code ? codeBlock(a.code, a.label || (g.id === "player" ? "JavaScript / Host page" : a.id === "cue" ? "Cues" : "JavaScript")) : ""}</article>`).join("")}</section>`).join("")}</div></div>`;
}
function examples() {
  return `${heading("03", "Examples", "実際のプロジェクトを再生して、制作の中身を見る。")}
  <div class="filter-bar"><div class="filters" role="group" aria-label="作例のカテゴリ">${["All", ...new Set(projectExamples.map(example => example.category))].map((c, i) => `<button type="button" data-filter="${c}" aria-pressed="${i === 0}">${c}</button>`).join("")}</div><span class="muted" id="example-count">${projectExamples.length} EXAMPLES</span></div><div class="demo-grid examples-grid">${projectExamples.map(demoCard).join("")}</div><div class="page-callout"><p>実際のMacroFlushプロジェクトをPlayerで再生しています。JSONをダウンロードするか、Editorで開いてコードやキーフレームを編集できます。</p>${link("/tutorials/first-clip/", "Clipのつくり方")}</div>`;
}
const categoryText = (category, language) => language === "en" ? { name: category.english, description: category.englishDescription } : { name: category.name, description: category.description };
const lessonTags = (lesson, language) => {
  const en = language === "en";
  return `<span class="lesson-tags"><span class="lesson-tag">${beginnerCategories.has(lesson.category) ? (en ? "Beginner" : "入門") : (en ? "Intermediate" : "応用")}</span>${availabilityBadges(lesson, { inline: true })}</span>`;
};
function tutorials({ lessons, language }) {
  const sections = tutorialCategories.map((category, index) => {
    const items = lessons.filter(l => l.category === category.id);
    const text = categoryText(category, language);
    const range = items.length > 1 ? `${items[0].number}–${items.at(-1).number}` : items[0].number;
    return `<section class="lesson-category" id="${category.id}" aria-labelledby="${category.id}-title"><header class="lesson-category-head"><p class="eyebrow">CATEGORY ${String(index + 1).padStart(2, "0")} / LESSONS ${range}</p><h2 id="${category.id}-title">${text.name}</h2><p>${text.description}</p></header><div class="lesson-list">${items.map(l => `<a class="lesson-row" href="/tutorials/${l.id}/"><span class="lesson-number">${l.number}</span><div><span class="eyebrow">${l.level}</span><h3>${l.title}</h3><p>${l.summary}</p>${lessonTags(l, language)}</div><span class="lesson-arrow" aria-hidden="true">↗</span></a>`).join("")}</div></section>`;
  }).join("");
  return `${heading("04", "Tutorials", "最初のフレームから、ひとつの映像まで。")}
  <div class="learning-intro"><p class="eyebrow">LEARNING PATH</p><h2>つくりながら、覚える。</h2><p>コードを書く。値を動かす。Clipを重ねる。<br>基礎から音・Shader・Feedback・3Dまで、制作の流れをたどります。</p></div><nav class="lesson-category-nav" aria-label="${language === "en" ? "Tutorial categories" : "カテゴリ"}">${tutorialCategories.map(category => `<a href="#${category.id}">${categoryText(category, language).name}<span>${lessons.filter(l => l.category === category.id).length}</span></a>`).join("")}</nav>${sections}<div class="page-callout"><span>関数やパラメータを調べたいときは。</span>${link("/reference/", "API Reference")}</div>`;
}
function tutorial(id, lessons, language) {
  const lesson = lessons.find(l => l.id === id);
  const index = lessons.indexOf(lesson);
  const category = tutorialCategories.find(item => item.id === lesson.category);
  const categoryName = categoryText(category, language).name;
  const preview = lesson.previewProject && editorProjects.find(project => project.id === lesson.previewProject);
  const resources = (lesson.downloads || []).map(item => `<a class="text-link" href="${item.href}" download>${item.label} ↓</a>`).join("");
  const lessonPreview = preview ? `<section class="tutorial-preview" aria-label="完成プレビュー"><p class="eyebrow">COMPLETED PROJECT / LIVE PLAYER</p>${demoCard({ ...preview, number: lesson.number })}</section>` : "";
  return `<div class="lesson-breadcrumb"><a href="/tutorials/">Tutorials</a><span>/</span><a href="/tutorials/#${category.id}">${categoryName}</a><span>/</span><span>${lesson.title}</span></div><div class="tutorial-layout"><aside class="docs-sidebar"><p class="eyebrow">LEARNING PATH</p>${sidebarContentsToggle("tutorial-navigation")}<nav id="tutorial-navigation" class="sidebar-contents tutorial-navigation" aria-label="チュートリアル">${tutorialCategories.map(item => `<details${item.id === lesson.category ? " open" : ""}><summary>${categoryText(item, language).name}</summary>${lessons.filter(l => l.category === item.id).map(l => `<a href="/tutorials/${l.id}/"${l.id === id ? ' aria-current="page"' : ""}><span aria-hidden="true">${l.number}</span>${escape(l.title)}</a>`).join("")}</details>`).join("")}</nav></aside><article class="tutorial-content"><header class="page-heading"><p class="eyebrow">${lesson.number} / ${lesson.level.toUpperCase()}</p><h1>${lesson.title}</h1><p class="page-intro">${lesson.summary}</p></header>${availabilityBadges(lesson)}${preview?.music ? lessonPreview : ""}${lesson.startProject ? `<div class="tutorial-project-actions">${link(lesson.startProject, "開始用プロジェクト", "button")}${link(lesson.completedProject, "完成版をEditorで開く", "button primary")}<a class="text-link" href="${lesson.download}" download>完成プロジェクトJSON ↓</a>${lesson.startDownload ? `<a class="text-link" href="${lesson.startDownload}" download>開始プロジェクトJSON ↓</a>` : ""}${resources}${lesson.referenceUrl ? link(lesson.referenceUrl, lesson.referenceLabel || "3D Reference") : ""}</div>` : lesson.downloads ? `<div class="tutorial-project-actions">${lesson.downloads.map(item => `<a class="text-link" href="${item.href}" download>${item.label} ↓</a>`).join("")}${lesson.referenceUrl ? link(lesson.referenceUrl, lesson.referenceLabel) : ""}</div>` : ""}${preview?.music ? "" : lessonPreview}${lesson.steps.map((s, i) => `<section class="tutorial-step"><p class="eyebrow">STEP ${String(i + 1).padStart(2, "0")}</p><h2>${inlineText(s.title)}</h2>${s.environments ? availabilityBadges(s) : ""}${s.text.split("\n\n").map(paragraph => `<p>${tutorialInlineText(paragraph)}</p>`).join("")}${s.checks ? `<ul class="tutorial-checks">${s.checks.map(check => `<li>${inlineText(check)}</li>`).join("")}</ul>` : ""}${s.table ? `<div class="tutorial-table"><table><thead><tr>${s.table.headers.map(cell => `<th scope="col">${inlineText(cell)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map(row => `<tr>${row.map(cell => `<td>${inlineText(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}${s.code ? codeBlock(s.code, s.codeLabel || (s.code.startsWith("cue(") ? "Cues" : "JavaScript")) : ""}${s.image ? `<figure class="tutorial-figure"><a href="${s.image.src}" target="_blank" rel="noopener" aria-label="${escape(s.image.alt)} — 画像を拡大"><img src="${s.image.src}" width="${s.image.width}" height="${s.image.height}" alt="${escape(s.image.alt)}" loading="lazy" decoding="async"></a><figcaption>${escape(s.image.caption)}</figcaption></figure>` : ""}</section>`).join("")}<div class="lesson-pagination">${link(index ? `/tutorials/${lessons[index - 1].id}/` : "/tutorials/", index ? "前のチュートリアル" : "一覧に戻る")}${link(index < lessons.length - 1 ? `/tutorials/${lessons[index + 1].id}/` : "/examples/", index < lessons.length - 1 ? "次のチュートリアル" : "作例を試す", "button primary")}</div></article></div>`;
}
const inlineText = (value) => escape(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
// Tutorial prose includes authored links. Escape the surrounding text and inline code.
const tutorialInlineText = value => value
  .split(/(<a href="\/[^"]*"(?: target="_blank" rel="noopener")?>|<\/a>)/)
  .map((part, index) => index % 2 ? part : inlineText(part))
  .join("");
const versionId = (version) => `v${version.replaceAll(".", "-")}`;
function releaseNotes({ language }) {
  const en = language === "en";
  const t = (value) => value[en ? "en" : "ja"];
  const entries = releases.map((release, index) => `<section class="release" id="${versionId(release.version)}" aria-labelledby="${versionId(release.version)}-title"><header class="release-head"><h2 id="${versionId(release.version)}-title">${release.version}${index === 0 ? `<span class="release-latest">${en ? "Latest" : "最新"}</span>` : ""}</h2><p>${inlineText(t(release.headline))}</p></header><div class="release-body"><ul class="release-items">${release.items.map(entry => `<li><span class="release-kind release-kind-${entry.kind}">${t(kindLabels[entry.kind])}</span>${entry.scope ? `<span class="release-scope">${t(scopeLabels[entry.scope])}</span>` : ""}<p>${inlineText(entry[en ? "en" : "ja"])}</p></li>`).join("")}</ul>${release.notes ? `<p class="release-note">${inlineText(t(release.notes))}</p>` : ""}</div></section>`).join("");
  return `${heading("05", "Release Notes", t(releaseIntro))}
  <nav class="release-nav" aria-label="${en ? "Versions" : "バージョン"}">${releases.map(release => `<a href="#${versionId(release.version)}">${release.version}</a>`).join("")}</nav>
  <div class="release-list">${entries}</div><p class="release-outro">${t(releaseOutro)}</p>`;
}
function onlineEditor(language) {
  const title = language === "en" ? "MacroFlush OnlineEditor" : "MacroFlushオンラインエディタ";
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>OnlineEditor — MacroFlush</title><link rel="icon" href="/assets/macroflush.png"><link rel="stylesheet" href="/assets/styles.css"><link rel="alternate" hreflang="ja" href="/online-editor/"><link rel="alternate" hreflang="en" href="/en/online-editor/"></head><body data-page="online-editor"><main id="main"><iframe id="online-editor-frame" src="/editor/launcher.html" title="${title}" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe></main></body></html>`;
}
const titles = { top: "Code becomes motion.", about: "About", reference: "Reference", examples: "Examples", tutorials: "Tutorials", "release-notes": "Release Notes", "online-editor": "OnlineEditor" };
export function render(page, lessonId, language = "ja") {
  if (page === "online-editor") return onlineEditor(language);
  const api = language === "en" ? originalApi.map(entry => ({ ...entry, text: apiDescriptions[entry.id], name: translate(entry.name, language) })) : originalApi;
  const groups = language === "en" ? originalGroups.map(group => ({ ...group, description: groupDescriptions[group.id] })) : originalGroups;
  const lessons = language === "en" ? originalLessons.map(lesson => ({ ...lesson, ...lessonTranslations[lesson.id], steps: lesson.steps.map((step, index) => ({ ...step, ...lessonTranslations[lesson.id].steps[index] })) })) : originalLessons;
  const nav = [["top", "/", "Top"], ["about", "/about/", "About"], ["reference", "/reference/", "Reference"], ["examples", "/examples/", "Examples"], ["tutorials", "/tutorials/", "Tutorials"], ["online-editor", "/online-editor/", "OnlineEditor"]];
  const title = lessonId ? lessons.find(l => l.id === lessonId).title : titles[page];
  const body = lessonId ? tutorial(lessonId, lessons, language) : ({ top, about, reference, examples, tutorials, "release-notes": releaseNotes })[page]({ api, groups, lessons, language });
  const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="theme-color" content="#101114"><title>${title} — MacroFlush</title><meta name="description" content="MacroFlush — HTML、CSS、JavaScriptをライブなClipに。タイムラインで重ね、動かすモーショングラフィックス環境。"><meta property="og:title" content="${title} — MacroFlush"><meta property="og:description" content="コードを、動きにする。Programmable Motion Graphics Environment."><meta property="og:type" content="website"><link rel="icon" href="/assets/macroflush.png"><link rel="stylesheet" href="/assets/styles.css"><script type="module" src="/assets/client.js"></script></head><body data-page="${page}"><a class="skip-link" href="#main">コンテンツへ移動</a><header class="site-header"><a class="wordmark" href="/" aria-label="MacroFlush Top">(macroflush)</a><nav class="main-nav" aria-label="メインナビゲーション">${nav.map(([key, href, label]) => `<a href="${href}" ${key === page ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>${repositoryLink("", "GitHub", "github-link")}</header><main id="main" class="container">${body}</main><footer class="site-footer"><div><a class="wordmark" href="/">(macroflush)</a><p>Programmable Motion Graphics Environment.</p></div><div class="footer-links">${link("/reference/", "Reference")}${link("/tutorials/", "Tutorials")}<a class="text-link" href="/release-notes/"${page === "release-notes" ? ' aria-current="page"' : ""}>Release Notes ${arrow}</a>${repositoryLink("", "GitHub")}</div><span class="footer-credit">Made by <a href="https://satcy.net" target="_blank" rel="noopener noreferrer">satcy</a></span></footer><dialog id="demo-dialog" aria-labelledby="demo-title"><div class="dialog-header"><div><p class="eyebrow">EXAMPLE / MACROFLUSH PROJECT</p><h2 id="demo-title"></h2></div><button id="dialog-close" type="button" class="icon-button" aria-label="プレビューを閉じる"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></div><div class="dialog-grid"><div class="dialog-preview"><div class="project-stage" data-player-surface><canvas width="720" height="405" id="dialog-canvas" aria-label="選択したMacroFlushプロジェクトのプレビュー"></canvas><span class="player-status" role="status">Projectを読み込み中…</span></div><div class="demo-controls"><button id="demo-play" class="button compact" aria-label="作例を停止">Ⅱ Pause</button><button id="demo-reset" class="button compact">Reset</button><label>Speed <input type="range" id="demo-speed" aria-label="Speed" min="0" max="3" step="0.1" value="1"><output id="speed-output">1.0×</output></label><button type="button" id="demo-audio" class="button compact" aria-label="プレビュー音声" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="audio-waves" d="M16 9a4.5 4.5 0 0 1 0 6m3-9a8.5 8.5 0 0 1 0 12"/><path class="audio-slash" d="m3 3 18 18"/></svg></button></div><div class="dialog-transport"><output id="demo-timecode" class="timecode">00:00:00</output><input id="demo-seek" class="playback-progress" type="range" min="0" max="719" value="0" step="1" aria-label="作例の再生位置" disabled></div><p id="demo-description"></p><p class="muted" id="project-info"></p><a id="demo-editor" class="button compact">Editorで開く ↗</a><a id="demo-download" class="text-link" download>プロジェクトJSONをダウンロード ↓</a></div><div class="code-block"><div class="panel-bar"><div class="source-controls"><select id="source-clip" aria-label="Clipのソースを選択"></select><select id="source-tab" aria-label="ソースの種類"><option value="js">JavaScript</option><option value="html">HTML</option><option value="css">CSS</option></select></div><button class="copy-button">Copy</button></div><pre><code id="demo-code"></code></pre></div></div></dialog><div class="toast" role="status" aria-live="polite"></div></body></html>`;
  const path = lessonId ? `/tutorials/${lessonId}/` : page === "top" ? "/" : `/${page}/`;
  const switcher = `<nav class="language-switch" aria-label="${language === "en" ? "Language" : "言語"}"><a href="${path}" lang="ja" hreflang="ja" ${language === "ja" ? 'aria-current="true"' : ""}>JA</a><span aria-hidden="true">/</span><a href="/en${path}" lang="en" hreflang="en" ${language === "en" ? 'aria-current="true"' : ""}>EN</a></nav>`;
  const localized = translateHtml(html, language).replace('<html lang="ja">', `<html lang="${language}">`);
  const routed = language === "en" ? localized.replace(/href="\/(?!assets\/|projects\/|editor\/|en\/)([^"]*)"/g, 'href="/en/$1"') : localized;
  const alternates = `<link rel="alternate" hreflang="ja" href="${path}"><link rel="alternate" hreflang="en" href="/en${path}">`;
  return highlightCodeBlocks(routed.replace('</nav>', `</nav>${switcher}`).replace('</head>', `${alternates}</head>`));
}

export function render404() {
  return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found — MacroFlush</title><link rel="stylesheet" href="/assets/styles.css"></head><body><main class="container page-heading"><p class="eyebrow">404</p><h1 lang="en">Page not found.</h1><p>ページが見つかりません。</p><p lang="en">The page could not be found.</p><nav class="error-language-links" aria-label="言語 / Language"><a class="button" href="/" lang="ja">日本語のTopへ</a><a class="button" href="/en/" lang="en">English home</a></nav></main></body></html>';
}
