import {
  createIcons,
  Download,
  Layers,
  Box,
  RectangleVertical,
  Captions,
  Maximize,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Clapperboard,
  AudioLines,
  ClipboardPaste,
  Sparkles,
} from "lucide";
import sample from "./example.js";
import { parse, timeline, prompt } from "./story.js";
import { engine, illustration } from "./scene.js";
import * as sound from "./sound.js";
const $ = (id) => document.getElementById(id);
const icons = () =>
  createIcons({
    icons: {
      Download,
      Layers,
      Box,
      RectangleVertical,
      Captions,
      Maximize,
      Volume2,
      VolumeX,
      SkipBack,
      SkipForward,
      Play,
      Pause,
      Clapperboard,
      AudioLines,
      ClipboardPaste,
      Sparkles,
    },
  });
function icon(id, name) {
  $(id).innerHTML = '<i data-lucide="' + name + '"></i>';
  icons();
}
const ctx = document.querySelector("canvas").getContext("2d", { alpha: false });
const flat = illustration(),
  thumbnail = illustration();
let solid,
  mode = "solid",
  story,
  shots,
  duration,
  index = -1,
  time = 0,
  playing = false,
  muted = false,
  cc = true,
  frame,
  recorder,
  exporting = false,
  restoreTime;
const pad = (n) => String(n).padStart(2, "0");
const clock = (t) => pad(Math.floor(t / 60)) + ":" + pad(Math.floor(t % 60));
function notify(message) {
  $("toast").hidden = false;
  $("toast").textContent = message;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => ($("toast").hidden = true), 3300);
}
function subtitles(text, u) {
  const { width: w, height: h } = ctx.canvas;
  const words = text.trim().split(/\s+/);
  const size = Math.round(Math.min(w * 0.069, h * 0.061));
  ctx.font = "800 " + size + "px Arial,sans-serif";
  const space = ctx.measureText(" ").width;
  const lines = [];
  let total = 0;
  words.forEach((word, i) => {
    const width = ctx.measureText(word).width;
    if (!i || total + width > w * 0.84) {
      lines.push([]);
      total = 0;
    }
    lines.at(-1).push({ word, width, i });
    total += width + space;
  });
  const current = Math.min(words.length - 1, Math.floor(u * words.length));
  const start =
    Math.floor(
      lines.findIndex((line) => line.some((token) => token.i === current)) / 2,
    ) * 2;
  const visible = lines.slice(start, start + 2);
  const y = h * 0.83 - (visible.length - 1) * size * 0.65;
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#130d16";
  ctx.shadowBlur = size * 0.13;
  ctx.shadowOffsetY = 3;
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.145;
  ctx.strokeStyle = "#211922";
  visible.forEach((line, j) => {
    let x = (w - line.reduce((n, a) => n + a.width + space, -space)) / 2;
    for (const a of line) {
      ctx.strokeText(a.word, x, y + j * size * 1.21, w * 0.88);
      ctx.fillStyle = a.i === current ? "#ffdf68" : "white";
      ctx.fillText(a.word, x, y + j * size * 1.21, w * 0.88);
      x += a.width + space;
    }
  });
}
function draw(t) {
  time = Math.min(duration, Math.max(0, t));
  const i = shots.findLastIndex((s) => time >= s.start);
  if (i !== index) {
    const cards = $("shots").children;
    cards[index]?.classList.remove("active");
    cards[i].classList.add("active");
    const list = $("shots"),
      item = cards[i];
    if (
      item.offsetTop - list.offsetTop < list.scrollTop ||
      item.offsetTop - list.offsetTop + item.offsetHeight >
        list.scrollTop + list.clientHeight
    )
      list.scrollTop = item.offsetTop - list.offsetTop - 8;
    index = i;
    $("position").textContent = "Shot " + pad(i + 1) + " of " + shots.length;
  }
  const s = shots[i],
    local = time - s.start,
    u = local / s.len,
    { width: w, height: h } = ctx.canvas;
  if (mode === "solid") {
    try {
      solid ??= engine();
      solid(ctx, s, story.cast, local, u);
    } catch (e) {
      console.warn(e);
      setMode("flat");
      notify("3D needs WebGL 2. Switched to 2D.");
      return;
    }
  } else flat(ctx, s, story.cast, local, u);
  ctx.save();
  if (s.alaala) {
    ctx.fillStyle = "#f4ad5b30";
    ctx.fillRect(0, 0, w, h);
  }
  if (s.light === "gabi") {
    ctx.fillStyle = "#17154b40";
    ctx.fillRect(0, 0, w, h);
  }
  const shade = ctx.createLinearGradient(0, h * 0.59, 0, h);
  shade.addColorStop(0, "transparent");
  shade.addColorStop(1, "#110b2080");
  if (cc) {
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  }
  if (s.chars.some((c) => c.emote === "tanong")) {
    ctx.font = "bold " + Math.round(w * 0.13) + "px Arial";
    ctx.fillStyle = "#ffe069";
    ctx.fillText("?", w * 0.71, h * 0.28 + Math.sin(local * 6) * 9);
  }
  if (cc) subtitles(s.cap ?? s.say, u);
  ctx.restore();
  $("elapsed").textContent = clock(time);
  $("seek").value = time;
  if (exporting) $("render").querySelector("progress").value = time / duration;
}
let observer;
function load(data, seconds) {
  pause();
  story = data;
  shots = timeline(data, seconds);
  index = -1;
  duration = shots.at(-1).start + shots.at(-1).len;
  $("seek").max = duration;
  $("end").textContent = clock(duration);
  $("project").textContent =
    typeof data.kuwento === "string" ? data.kuwento : "Untitled story";
  $("count").textContent = shots.length;
  const list = $("shots");
  list.replaceChildren();
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const canvas = entry.target;
        thumbnail(
          canvas.getContext("2d"),
          shots[canvas.dataset.i],
          data.cast,
          0.1,
          0.1,
        );
        observer.unobserve(canvas);
      }),
    { root: list, rootMargin: "120px" },
  );
  shots.forEach((s, i) => {
    const card = document.createElement("button");
    card.className = "shot";
    card.innerHTML =
      '<canvas width="144" height="156"></canvas><div><small></small><b></b><span></span></div>';
    card.querySelector("small").textContent = s.len.toFixed(1) + "s";
    card.querySelector("b").textContent =
      pad(i + 1) + "  ·  " + (s.set || "Scene");
    card.querySelector("span").textContent = s.say;
    card.onclick = () => jump(s.start);
    card.firstChild.dataset.i = i;
    list.append(card);
    observer.observe(card.firstChild);
  });
  draw(0);
}
function pause() {
  playing = false;
  cancelAnimationFrame(frame);
  sound.stop();
  icon("play", "play");
}
function play() {
  if (time >= duration) draw(0);
  playing = true;
  icon("play", "pause");
  const speed = exporting ? 1 : +$("speed").value;
  sound.schedule(shots, time, speed);
  const origin = performance.now(),
    from = time;
  function tick(now) {
    draw(from + ((now - origin) * speed) / 1000);
    if (time >= duration) {
      pause();
      if (exporting) recorder.stop();
    } else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function jump(t) {
  const resume = playing;
  pause();
  draw(t);
  if (resume && time < duration) play();
}
function setMode(id) {
  mode = id;
  for (const name of ["flat", "solid"])
    $(name).classList.toggle("active", name === id);
  draw(time);
}
for (const id of ["flat", "solid"]) $(id).onclick = () => setMode(id);
$("ratio").onchange = () => {
  const [w, h] = $("ratio").value.split(":").map(Number);
  ctx.canvas.width = w === h ? 1080 : w * 80;
  ctx.canvas.height = w === h ? 1080 : h * 80;
  ctx.canvas.style.setProperty("--ratio", w / h);
  draw(time);
};
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : $("studio")
        .requestFullscreen()
        .catch(() => notify("Fullscreen unavailable"));
$("cc").onclick = () => {
  $("cc").classList.toggle("selected", (cc = !cc));
  draw(time);
};
$("mute").onclick = () => {
  sound.init();
  sound.mute((muted = !muted));
  icon("mute", muted ? "volume-x" : "volume-2");
};
$("seek").oninput = (e) => jump(+e.target.value);
$("speed").onchange = () => jump(time);
$("prev").onclick = () => jump(shots[Math.max(0, index - 1)].start);
$("next").onclick = () =>
  jump(shots[Math.min(index + 1, shots.length - 1)].start);
ctx.canvas.onclick = $("play").onclick = () => (playing ? pause() : play());
document.onkeydown = (e) => {
  if (
    e.code === "Space" &&
    !document.querySelector("dialog[open]") &&
    !e.target.closest("input,select,button")
  ) {
    e.preventDefault();
    $("play").click();
  }
};
for (const id of ["storyTab", "audioTab"])
  $(id).onclick = () => {
    const board = id === "storyTab";
    $("storyTab").classList.toggle("selected", board);
    $("audioTab").classList.toggle("selected", !board);
    $("board").hidden = !board;
    $("audio").hidden = board;
  };
sound.tracks($("tracks"), pause, (n) => load(story, n), notify);
const editor = $("editor").querySelector("textarea"),
  guide = $("guide").querySelector("textarea");
guide.value = prompt;
$("paste").onclick = () => {
  pause();
  $("error").textContent = "";
  $("editor").showModal();
  editor.select();
};
$("restore").onclick = () => {
  editor.value = "const STORY = " + JSON.stringify(sample, null, 2) + ";";
};
$("apply").onclick = () => {
  try {
    const data = parse(editor.value, story);
    load(data);
    editor.value = "const STORY = " + JSON.stringify(data, null, 2) + ";";
    try {
      localStorage.setItem("silvia", editor.value);
    } catch {
      notify("Local saving unavailable");
    }
    $("editor").close();
  } catch (e) {
    $("error").textContent = e.message;
  }
};
$("copy").onclick = () => {
  pause();
  $("guide").showModal();
};
$("clip").onclick = async () => {
  guide.select();
  try {
    await navigator.clipboard.writeText(guide.value);
    $("guide").close();
    notify("Prompt copied");
  } catch {
    notify("Copy the selected prompt manually");
  }
};
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
const mime = [
  "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp8,opus",
  "video/webm",
].find((m) => window.MediaRecorder?.isTypeSupported(m));
const ext = mime?.includes("mp4") ? "mp4" : "webm";
$("export").onclick = () => {
  pause();
  document.exitFullscreen?.().catch(() => {});
  $("details").textContent = mime
    ? [
        ext.toUpperCase(),
        ctx.canvas.width + " × " + ctx.canvas.height,
        clock(duration),
      ].join("  ·  ") +
      " — Records in real time. Keep this tab active. Audio follows your mute setting."
    : "Video recording is unavailable in this browser.";
  $("start").disabled = !mime;
  $("render").querySelector("progress").value = 0;
  $("render").showModal();
};
function cancel() {
  if (exporting) {
    exporting = false;
    pause();
    if (recorder.state !== "inactive") recorder.stop();
    draw(restoreTime);
  }
  $("render").close();
}
$("cancel").onclick = $("render").oncancel = cancel;
$("start").onclick = () => {
  const chunks = [];
  try {
    const stream = ctx.canvas.captureStream(30);
    stream.addTrack(sound.init().getAudioTracks()[0]);
    recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 6000000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onerror = () => {
      cancel();
      notify("Recording failed. Try another browser.");
    };
    recorder.onstop = () => {
      stream.getVideoTracks().forEach((t) => t.stop());
      if (!exporting) return;
      exporting = false;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(chunks, { type: mime }));
      link.download = "Silvia-" + Date.now() + "." + ext;
      if (chunks.length) link.click();
      else notify("No video recorded");
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      $("render").close();
      draw(restoreTime);
    };
    $("start").disabled = true;
    restoreTime = time;
    draw(0);
    exporting = true;
    recorder.start(1000);
    play();
  } catch (e) {
    cancel();
    notify(e.message);
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && exporting) {
    cancel();
    notify("Recording canceled because the tab was hidden");
  }
});
let initial = sample;
try {
  initial = parse(localStorage.silvia);
  editor.value = localStorage.silvia;
} catch {}
load(parse(JSON.stringify(initial)));
