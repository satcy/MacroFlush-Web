import { translate as t } from "./locale.js";
import { editorProjects as examples } from "./examples.js";

import { updateProgress, timecode } from "./playback-ui.js";

function setSidebarContents(button, open) {
  button.setAttribute("aria-expanded", String(open));
  button.firstElementChild.textContent = t(open ? "目次を閉じる" : "目次を開く");
}

for (const button of document.querySelectorAll(".sidebar-contents-toggle")) {
  button.hidden = false;
  button.addEventListener("click", () => setSidebarContents(button, button.getAttribute("aria-expanded") !== "true"));
}

// Keep the current Reference anchor when switching language.
function updateLanguageLinks() {
  document.querySelectorAll(".language-switch a").forEach(link => {
    const url = new URL(link.href); url.hash = location.hash; link.href = url.href;
  });
}
updateLanguageLinks();
window.addEventListener("hashchange", updateLanguageLinks);

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let last = performance.now();
let runtime;
let disposed = false;
let heroTime = 0;
let heroPlaying = !reduceMotion.matches;
let heroEditor;
const getRuntime = () => runtime ??= import("./project-player.js");
const canvases = [...document.querySelectorAll("canvas[data-project]")].map(canvas => ({ canvas, card: canvas.closest(".demo-card"), hero: Boolean(canvas.closest(".hero-preview")), observationTarget: canvas.closest(".hero-preview") || canvas, example: examples.find(e => e.id === canvas.dataset.project), visible: false, time: 0, warmed: false, hovered: false, keyboardFocus: false, running: false }));
const observedItems = new Map(canvases.map(item => [item.observationTarget, item]));
const activeItems = new Set();
const cardInteractive = item => !reduceMotion.matches && (item.hovered || item.keyboardFocus);
const needsRender = preview => preview?.initialized && !preview.failed && (!preview.hasFrame || preview.dirty);

function pauseCard(item) {
  if (!item.card) return;
  item.running = false;
  item.card.dataset.previewState = "paused";
  item.preview?.pauseMedia();
}
for (const item of canvases.filter(item => item.card)) {
  item.card.addEventListener("pointerenter", event => {
    if (event.pointerType !== "touch") { item.hovered = true; requestFrame(); }
  });
  item.card.addEventListener("pointerleave", () => {
    if (item.hovered) item.warmed = true;
    item.hovered = false;
    if (!item.keyboardFocus) pauseCard(item);
  });
  item.card.addEventListener("focusin", event => {
    item.keyboardFocus = event.target.matches(":focus-visible");
    if (item.keyboardFocus) requestFrame();
  });
  item.card.addEventListener("focusout", event => {
    if (item.card.contains(event.relatedTarget)) return;
    if (item.keyboardFocus) item.warmed = true;
    item.keyboardFocus = false;
    if (!item.hovered) pauseCard(item);
  });
}

function tickCard(item, delta, now) {
  const preview = item.preview;
  if (!preview?.initialized || preview.failed) return;
  const posterTime = Math.min(15, preview.composition.durationFrames - 1) / preview.composition.fps;
  const interactive = cardInteractive(item);
  // Wait for an actual bitmap before advancing this card's independent clock.
  if (!preview.hasFrame) {
    if (reduceMotion.matches) { item.time = posterTime; item.warmed = true; }
    preview.tick(item.time, false, now);
    return;
  }
  if (interactive || (!item.warmed && !reduceMotion.matches)) {
    item.time = interactive ? item.time + delta : Math.min(posterTime, item.time + delta);
    const state = interactive ? "playing" : "warming";
    if (item.card.dataset.previewState !== state) item.card.dataset.previewState = state;
    item.running = true;
    preview.tick(item.time, true, now);
    if (item.time >= posterTime) item.warmed = true;
    if (!interactive && item.warmed) pauseCard(item);
  } else if (item.running) pauseCard(item);
  // Leave the last captured bitmap in place: idle cards receive no more ticks.
}

function statusFor(canvas) {
  const surface = canvas.closest("[data-player-surface]");
  const label = surface.querySelector(".player-status");
  return (state, text) => { surface.dataset.state = state; label.textContent = text; label.hidden = state === "ready"; requestFrame(); };
}
async function mount(item) {
  if (item.preview || item.loading) return;
  item.loading = true;
  try {
    const { ProjectPreview } = await getRuntime();
    if (disposed || document.hidden || dialog.open || !activeItems.has(item)) return;
    item.preview = new ProjectPreview(item.canvas, item.example, { fps: item.hero ? 30 : 15, editable: item.hero, onStatus: statusFor(item.canvas), onInvalidate: requestFrame });
    if (item.hero) {
      const [{ HeroEditor }] = await Promise.all([import("./hero-editor.js"), item.preview.loading]);
      if (!disposed && !item.preview.failed) heroEditor = new HeroEditor({ preview: item.preview, root: document.querySelector("#hero-editor"), getTime: () => heroTime, seek: value => { heroTime = value; item.preview.requestRender(); }, pause: pauseHero });
    }
  } catch (error) { statusFor(item.canvas)("error", error.message); }
  finally { item.loading = false; }
}
function updateActive(item) {
  if (item.visible && !item.card?.hidden) {
    activeItems.add(item);
    if (!document.hidden && !dialog.open) void mount(item);
  } else {
    activeItems.delete(item);
    if (item.card) pauseCard(item); else item.preview?.pauseMedia();
  }
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const item = observedItems.get(entry.target);
    if (!item) continue;
    item.visible = entry.isIntersecting;
    updateActive(item);
  }
  requestFrame();
}, { rootMargin: "80px" });
for (const item of canvases) observer.observe(item.observationTarget);

reduceMotion.addEventListener("change", e => {
  if (e.matches) { canvases.forEach(pauseCard); demoPlaying = false; pauseHero(); updateDemoPlay(); }
  requestFrame();
});
function updateHeroPlay() {
  const button = document.querySelector("#hero-play");
  if (button) { button.textContent = heroPlaying ? "Ⅱ" : "▷"; button.setAttribute("aria-label", heroPlaying ? t("デモを停止") : t("デモを再生")); }
}
function pauseHero() { heroPlaying = false; updateHeroPlay(); }
updateHeroPlay();
document.querySelector("#hero-play")?.addEventListener("click", () => { heroPlaying = !heroPlaying; updateHeroPlay(); requestFrame(); });
document.querySelector("#hero-rewind")?.addEventListener("click", () => { pauseHero(); heroTime = 0; heroEditor?.preview.requestRender(); });
document.querySelector("#hero-seek")?.addEventListener("input", event => {
  pauseHero(); heroTime = Number(event.target.value) / (heroEditor?.composition.fps || 60); heroEditor?.preview.requestRender();
});

const dialog = document.querySelector("#demo-dialog");
const dialogCanvas = document.querySelector("#dialog-canvas");
const demoPlay = document.querySelector("#demo-play");
const speed = document.querySelector("#demo-speed");
const sourceClip = document.querySelector("#source-clip");
const sourceTab = document.querySelector("#source-tab");
const audioButton = document.querySelector("#demo-audio");
const demoSeek = document.querySelector("#demo-seek");
const demoTimecode = document.querySelector("#demo-timecode");
let selected = null;
let dialogPreview;
let generation = 0;
let demoTime = 0;
let demoPlaying = false;
let sources = [];

function updateDemoPlay() {
  demoPlay.textContent = demoPlaying ? "Ⅱ Pause" : "▷ Play";
  demoPlay.setAttribute("aria-label", demoPlaying ? t("作例を停止") : t("作例を再生"));
}
function showSource() {
  const asset = sources.find(a => a.id === sourceClip.value);
  document.querySelector("#demo-code").textContent = asset?.htmlTemplate?.source?.[sourceTab.value] || "";
}
sourceClip.addEventListener("change", showSource);
sourceTab.addEventListener("change", showSource);

async function mountDialog(token, example) {
  try {
    const { ProjectPreview, loadProject, getComposition } = await getRuntime();
    if (disposed || token !== generation || !dialog.open) return;
    const preview = new ProjectPreview(dialogCanvas, example, { fps: 30, onStatus: statusFor(dialogCanvas), onInvalidate: requestFrame });
    dialogPreview = preview;
    preview.setMuted(audioButton.getAttribute("aria-pressed") !== "true");
    const project = await loadProject(example.projectUrl);
    if (token !== generation || !dialog.open) return;
    const composition = getComposition(project);
    demoSeek.max = composition.durationFrames - 1; demoSeek.disabled = false;
    document.querySelector("#project-info").textContent = `${composition.width} × ${composition.height} · ${composition.fps} fps · ${(composition.durationFrames / composition.fps).toFixed(1)} sec`;
    sources = project.assets.filter(a => a.kind === "html-clip");
    sourceClip.replaceChildren(...sources.map(asset => {
      const option = document.createElement("option"); option.value = asset.id; option.textContent = asset.name; return option;
    }));
    showSource();
  } catch (error) { if (token === generation) statusFor(dialogCanvas)("error", error.message); }
}
function openDemo(id) {
  const example = examples.find(e => e.id === id);
  if (!example) return;
  dialogPreview?.destroy(); dialogPreview = null;
  selected = example; demoTime = 0; demoPlaying = !reduceMotion.matches; speed.value = "1";
  sources = []; sourceClip.replaceChildren(); sourceTab.value = "js";
  audioButton.setAttribute("aria-pressed", "false"); audioButton.textContent = "Sound off";
  document.querySelector("#demo-code").textContent = "";
  document.querySelector("#speed-output").textContent = "1.0×";
  document.querySelector("#demo-title").textContent = selected.title;
  document.querySelector("#demo-description").textContent = t(selected.description);
  document.querySelector("#project-info").textContent = "";
  demoSeek.value = "0"; demoSeek.disabled = true; demoSeek.style.setProperty("--progress", "0%");
  document.querySelector("#demo-download").href = selected.projectUrl;
  const editorUrl = new URL(document.documentElement.lang === "en" ? "../en/online-editor/" : "../online-editor/", import.meta.url);
  editorUrl.searchParams.set("example", selected.id);
  document.querySelector("#demo-editor").href = editorUrl.href;
  dialogCanvas.width = 720;
  statusFor(dialogCanvas)("loading", t("Projectを読み込み中…"));
  updateDemoPlay(); dialog.showModal();
  canvases.forEach(item => { pauseCard(item); item.preview?.pauseMedia(); });
  void mountDialog(++generation, example);
  requestFrame();
}
document.querySelectorAll("[data-demo]").forEach(button => button.addEventListener("click", () => openDemo(button.dataset.demo)));
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", e => {
  if (e.target === dialog) { const rect = dialog.getBoundingClientRect(); if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close(); }
});
dialog.addEventListener("close", () => {
  generation++; dialogPreview?.destroy(); dialogPreview = null; selected = null; demoPlaying = false;
  activeItems.forEach(item => void mount(item)); requestFrame();
});
demoPlay.addEventListener("click", () => { demoPlaying = !demoPlaying; updateDemoPlay(); if (!demoPlaying) dialogPreview?.pauseMedia(); requestFrame(); });
document.querySelector("#demo-reset").addEventListener("click", () => {
  demoTime = 0;
  if (selected?.music && dialogPreview?.initialized && !dialogPreview.failed) {
    dialogPreview.requestRender();
    requestFrame();
    return;
  }
  dialogPreview?.destroy(); dialogPreview = null;
  statusFor(dialogCanvas)("loading", t("Projectを読み込み中…"));
  if (selected) void mountDialog(++generation, selected);
});
speed.addEventListener("input", () => { document.querySelector("#speed-output").textContent = `${Number(speed.value).toFixed(1)}×`; requestFrame(); });
demoSeek.addEventListener("input", () => {
  demoPlaying = false; demoTime = Number(demoSeek.value) / (dialogPreview?.composition?.fps || 60);
  updateDemoPlay(); dialogPreview?.requestRender(); dialogPreview?.pauseMedia();
});
audioButton.addEventListener("click", event => {
  const enabled = audioButton.getAttribute("aria-pressed") !== "true";
  if (enabled && selected?.music) {
    const activation = dialogPreview?.activateAudio(event);
    if (!activation?.ok) {
      toast(t(!activation || activation.reason === "not-ready" ? "音声を準備中です。少し待ってからもう一度押してください。" : "音声を開始できませんでした。"));
      return;
    }
    demoPlaying = true;
    if (Number(speed.value) === 0) {
      speed.value = "1";
      document.querySelector("#speed-output").textContent = "1.0×";
    }
    updateDemoPlay();
    requestFrame();
  }
  audioButton.setAttribute("aria-pressed", String(enabled)); audioButton.textContent = enabled ? "Sound on" : "Sound off";
  dialogPreview?.setMuted(!enabled);
});

let animation = null;
function requestFrame() {
  if (disposed || document.hidden || animation !== null) return;
  last = performance.now();
  animation = requestAnimationFrame(frame);
}
function needsFrames() {
  if (dialog.open) return dialogPreview?.initialized && !dialogPreview.failed && (needsRender(dialogPreview) || demoPlaying && Number(speed.value) > 0);
  for (const item of activeItems) {
    const preview = item.preview;
    if (needsRender(preview) || preview?.initialized && !preview.failed && (item.hero ? heroPlaying : cardInteractive(item) || !item.warmed && !reduceMotion.matches)) return true;
  }
  return false;
}
function frame(now) {
  animation = null;
  const delta = Math.min((now - last) / 1000, 0.1); last = now;
  if (!document.hidden) {
    if (dialog.open && selected) {
      const playing = demoPlaying && Number(speed.value) > 0;
      if (playing) demoTime += delta * Number(speed.value);
      dialogPreview?.tick(demoTime, playing, now, Number(speed.value));
      if (dialogPreview?.composition) {
        const composition = dialogPreview.composition;
        const frame = updateProgress(demoSeek, demoTime, composition.fps, composition.durationFrames);
        const label = timecode(frame, composition.fps);
        if (demoTimecode.textContent !== label) demoTimecode.textContent = label;
      }
    } else {
      for (const item of activeItems) {
        if (item.hero) {
          if (heroPlaying && item.preview?.hasFrame) heroTime += delta;
          item.preview?.tick(heroTime, heroPlaying, now); heroEditor?.tick(heroTime);
        } else tickCard(item, delta, now);
      }
    }
  }
  if (!disposed && !document.hidden && animation === null && needsFrames()) animation = requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(animation); animation = null;
    canvases.forEach(item => { pauseCard(item); item.preview?.pauseMedia(); }); dialogPreview?.pauseMedia();
  } else { activeItems.forEach(item => void mount(item)); requestFrame(); }
});
window.addEventListener("pagehide", () => {
  disposed = true; cancelAnimationFrame(animation); observer.disconnect(); generation++;
  canvases.forEach(item => item.preview?.destroy()); dialogPreview?.destroy();
});
window.addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
let toastTimer;
function toast(message) { const el = document.querySelector(".toast"); el.textContent = message; el.classList.add("visible"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("visible"), 2500); }
document.querySelectorAll(".copy-button").forEach(button => button.addEventListener("click", async () => {
  const code = button.closest(".code-block").querySelector("code").textContent;
  try { await navigator.clipboard.writeText(code); button.textContent = "Copied ✓"; toast(t("コードをコピーしました")); }
  catch { const selection = getSelection(); const range = document.createRange(); range.selectNodeContents(button.closest(".code-block").querySelector("code")); selection.removeAllRanges(); selection.addRange(range); button.textContent = "⌘ / Ctrl + C"; toast(t("コードを選択しました。⌘ / Ctrl + Cでコピーしてください")); }
  setTimeout(() => { button.textContent = "Copy"; }, 2500);
}));
document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === button)));
  let count = 0;
  document.querySelectorAll(".examples-grid .demo-card").forEach(card => { card.hidden = button.dataset.filter !== "All" && card.dataset.category !== button.dataset.filter; if (!card.hidden) count++; });
  for (const item of canvases) updateActive(item);
  document.querySelector("#example-count").textContent = `${count} EXAMPLES`;
  requestFrame();
}));
const search = document.querySelector("#reference-search");
if (search) {
  const sidebar = search.closest(".docs-sidebar");
  const contents = sidebar.querySelector(".sidebar-contents-toggle");
  const mobile = matchMedia("(max-width: 760px)");
  const links = new Map([...sidebar.querySelectorAll(".reference-nav a, .reference-environments-link")]
    .map(link => [link.hash.slice(1), link]));
  const sections = [...document.querySelectorAll("#reference-environments, .api-group")];
  const navGroups = [...sidebar.querySelectorAll(".reference-nav-group")];
  const navCategories = [...sidebar.querySelectorAll(".reference-nav-category")];
  let currentLink;
  let currentCategory;
  let pendingScroll = false;

  function setCurrent(target, reveal = false) {
    const link = links.get(target?.id);
    if (link !== currentLink) {
      currentLink?.removeAttribute("aria-current");
      link?.setAttribute("aria-current", "location");
      currentLink = link;
    }
    const category = link?.closest(".reference-nav-category");
    const group = link?.closest(".reference-nav-group");
    if (category !== currentCategory) {
      for (const item of navGroups) {
        if (item === group || !item.contains(document.activeElement)) item.open = item === group;
      }
      for (const item of navCategories) {
        if (item === category || !item.contains(document.activeElement)) item.open = item === category;
      }
      currentCategory = category;
    }
    if (reveal && group) group.open = category.open = true;
  }

  function updateFromScroll() {
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 24;
    const visible = sections.filter(section => !section.hidden);
    const section = visible.findLast(item => item.getBoundingClientRect().top <= top) ?? visible[0];
    const entry = [...section?.querySelectorAll(".api-entry:not([hidden])") ?? []].findLast(item =>
      item.getBoundingClientRect().top <= top + parseFloat(getComputedStyle(item).scrollMarginTop));
    setCurrent(entry ?? section);
  }

  function updateFromHash() {
    const target = document.getElementById(location.hash.slice(1));
    const section = target?.closest("#reference-environments, .api-group");
    if (!section) {
      updateFromScroll();
      return;
    }
    if (target.hidden || section.hidden) {
      search.value = "";
      search.dispatchEvent(new Event("input"));
      target.scrollIntoView();
    }
    setCurrent(links.has(target.id) ? target : section, true);
  }

  for (const [id, link] of links) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (search.value) {
        search.value = "";
        search.dispatchEvent(new Event("input"));
      }
      const target = document.getElementById(id);
      setCurrent(target, true);
      if (mobile.matches && link.closest(".reference-nav")) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        setSidebarContents(contents, false);
      }
    });
  }
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll(".api-entry").forEach(entry => { entry.hidden = !entry.dataset.search.includes(query); if (!entry.hidden) count++; });
    document.querySelectorAll(".api-group").forEach(group => { group.hidden = ![...group.querySelectorAll(".api-entry")].some(entry => !entry.hidden); });
    document.querySelector("#search-result").textContent = query ? (count ? t("{count}件のAPIが見つかりました", undefined, { count }) : t("該当するAPIが見つかりません。別のキーワードをお試しください。")) : "";
    updateFromScroll();
  });
  window.addEventListener("hashchange", updateFromHash);
  window.addEventListener("scroll", () => {
    if (pendingScroll) return;
    pendingScroll = true;
    requestAnimationFrame(() => {
      pendingScroll = false;
      updateFromScroll();
    });
  }, { passive: true });
  updateFromHash();
  document.addEventListener("keydown", e => { if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) { e.preventDefault(); search.focus(); } });
}
