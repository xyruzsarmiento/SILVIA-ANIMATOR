import { town } from "./town.js";
import { townStory, townPrompt } from "./townStory.js";
import shop from "./shop.js";
import {
  createIcons,
  Download,
  Blocks,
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
import { parse, parseImport, timeline, prompt } from "./story.js";
import { illustration } from "./cartoon.js";
import { analyze, align, cueWords } from "./timing.js";
import { engine } from "./scene.js";
import * as sound from "./sound.js";
const $ = (id) => document.getElementById(id);
const icons = () =>
  createIcons({
    icons: {
      Download,
      Blocks,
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
  mode = "flat",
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
let voice = null,
  anchors = {};
function subtitles(s, time) {
  const { width: w, height: h } = ctx.canvas;
  const current = s.cues.findLastIndex((c) => c.time <= time + 0.045);
  if (current < 0) return;
  if (mode === "roblox") {
    const word = s.cues[current].word;
    const age = Math.max(0, time - s.cues[current].time);
    const size = Math.round(
      Math.min(w * 0.091, h * 0.099) *
        (1 + 0.1 * Math.sin(Math.min(1, age / 0.13) * Math.PI)),
    );
    ctx.font = "1000 " + size + "px Arial,sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    const y = h * (w < h ? 0.727 : 0.826);
    ctx.lineWidth = 0.2 * size;
    ctx.strokeStyle = "#100e16";
    ctx.strokeText(word, w / 2, y, w * 0.9);
    ctx.fillStyle = current % 3 === 2 ? "#ffdf46" : "#fff";
    ctx.fillText(word, w / 2, y, w * 0.9);
    return;
  }
  const size = Math.round(Math.min(w * 0.067, h * 0.071));
  ctx.font = "1000 " + size + "px Arial,sans-serif";
  ctx.lineJoin = "round";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let group = [],
    width = 0;
  const space = ctx.measureText(" ").width;
  for (const [i, c] of s.cues.entries()) {
    const measure = ctx.measureText(c.word).width;
    if (
      group.length &&
      (group.length === 4 ||
        width + space + measure > w * 0.88 ||
        /[.!?,]$/.test(group.at(-1).word))
    ) {
      if (i > current) break;
      group = [];
      width = 0;
    }
    if (group.length) width += space;
    group.push({ ...c, i, measure });
    width += measure;
  }
  let x = (w - width) / 2;
  const y = h * (w < h ? 0.714 : 0.84);
  ctx.strokeStyle = "#180f16";
  ctx.lineWidth = size * 0.21;
  for (const c of group) {
    const center = group.length === 1 ? w / 2 : x + c.measure / 2;
    ctx.strokeText(c.word, center, y, w * 0.9);
    ctx.fillStyle = c.i === current ? "#ffdf6b" : "white";
    ctx.fillText(c.word, center, y, w * 0.9);
    x += c.measure + space;
  }
}
function badge(part, w, h) {
  if (!Number.isInteger(part) || part < 1 || part > 999) return;
  const size = Math.min(w * 0.046, h * 0.047);
  ctx.font = "900 " + size + "px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const y = h * 0.117;
  ctx.fillStyle = "#c01332";
  ctx.beginPath();
  ctx.roundRect(
    w / 2 - size * 2.64,
    y - size * 0.76,
    size * 5.28,
    size * 1.52,
    size,
  );
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.fillText("PART " + part, w / 2, y + size * 0.04, size * 4.6);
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
  const level = voice?.level(time);
  ctx.save();

  if (mode !== "flat") {
    try {
      solid ??= engine();
      solid(
        ctx,
        s,
        story.cast,
        local,
        u,
        level,
        playing && !exporting,
        mode === "roblox" ? town : null,
      );
    } catch (e) {
      ctx.restore();
      console.warn(e);
      setMode("flat");
      notify("Could not render this scene in WebGL. Switched to 2D.");
      return;
    }
  } else flat(ctx, s, story.cast, local, u, level);
  if (s.alaala) {
    ctx.filter = "grayscale(82%) sepia(33%) contrast(91%)";
    ctx.drawImage(ctx.canvas, 0, 0);
  }
  ctx.restore();
  ctx.save();
  if (s.alaala) {
    ctx.fillStyle = "#fff5d913";
    ctx.fillRect(0, 0, w, h);
  }
  if (s.light === "gabi") {
    ctx.fillStyle = "#17154b22";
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
  if (s.alaala) {
    const haze = ctx.createRadialGradient(
      w / 2,
      h * 0.45,
      w * 0.28,
      w / 2,
      h * 0.45,
      Math.max(w, h) * 0.62,
    );
    haze.addColorStop(0, "transparent");
    haze.addColorStop(1, "#ffebc2c4");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);
  }
  if (mode !== "roblox") badge(story.part, w, h);
  if (cc) subtitles(s, time);
  if (voice)
    $("syncInfo").textContent =
      "Shot " +
      (index + 1) +
      " · " +
      time.toFixed(2) +
      "s of " +
      duration.toFixed(2) +
      "s";
  ctx.restore();
  $("elapsed").textContent = clock(time);
  $("seek").value = time;
  if (exporting) $("render").querySelector("progress").value = time / duration;
}
let observer, townThumb;
function refreshCards() {
  observer?.disconnect();
  const style = mode;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (
          !entry.isIntersecting ||
          style !== mode ||
          !entry.target.isConnected
        )
          continue;
        const canvas = entry.target,
          shot = shots[canvas.dataset.i],
          context = canvas.getContext("2d");
        if (style === "roblox") {
          try {
            townThumb ??= engine(true);
            townThumb(context, shot, story.cast, 0.24, 0.14, 0, false, town);
          } catch {
            thumbnail(context, shot, story.cast, 0.1, 0.1);
          }
        } else thumbnail(context, shot, story.cast, 0.1, 0.1);
        observer.unobserve(canvas);
      }
    },
    { root: $("shots"), rootMargin: "60px" },
  );
  for (const canvas of $("shots").querySelectorAll("canvas"))
    observer.observe(canvas);
}
function load(data, keepCuts = false) {
  pause();
  story = data;
  if (!keepCuts) anchors = {};
  shots = voice
    ? align(data.shots, voice, anchors)
    : timeline(data).map((s) => ({ ...s, cues: cueWords(s, s.start, s.len) }));
  $("timing").hidden = !voice;
  $("cut").replaceChildren();
  for (let i = 1; i < shots.length; i++)
    $("cut").add(
      new Option(
        (anchors[i] ? "✓ " : "") +
          pad(i + 1) +
          " · " +
          shots[i].start.toFixed(2) +
          "s — " +
          shots[i].say.slice(0, 30),
        i,
      ),
    );
  $("mark").disabled = shots.length < 2;
  index = -1;
  duration = shots.at(-1).start + shots.at(-1).len;
  $("seek").max = duration;
  $("end").textContent = clock(Math.round(duration));
  $("project").textContent =
    typeof data.kuwento === "string" ? data.kuwento : "Untitled story";
  $("count").textContent = shots.length;
  const list = $("shots");
  list.replaceChildren();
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
  });
  refreshCards();
  draw(0);
}
function pause() {
  const refresh = playing && !exporting && mode !== "flat";
  playing = false;
  cancelAnimationFrame(frame);
  sound.stop();
  icon("play", "play");
  if (refresh) draw(time);
}
function play() {
  if (time >= duration) draw(0);
  playing = true;
  icon("play", "pause");
  const speed = exporting ? 1 : +$("speed").value;
  const readTime = sound.schedule(shots, time, speed);
  function tick() {
    draw(readTime());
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
  const changing = (mode === "roblox") !== (id === "roblox");
  mode = id;
  if (changing) {
    guide.value = mode === "roblox" ? townPrompt : prompt;
    refreshCards();
  }
  $("tryTown").hidden = id !== "roblox";
  try {
    localStorage.setItem("silviaMode", id);
  } catch {}
  for (const name of ["flat", "solid", "roblox"])
    $(name).classList.toggle("active", name === id);
  draw(time);
}
for (const id of ["flat", "solid", "roblox"]) $(id).onclick = () => setMode(id);
$("ratio").onchange = () => {
  const [w, h] = $("ratio").value.split(":").map(Number);
  ctx.canvas.width = w === h ? 1080 : w * 120;
  ctx.canvas.height = w === h ? 1080 : h * 120;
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
const resetRecordings = sound.tracks(
  $("tracks"),
  pause,
  (buffer) => {
    voice = buffer ? analyze(buffer) : null;
    load(story);
  },
  notify,
);
$("cut").onchange = () => {
  pause();
  draw(shots[+$("cut").value].start);
};
$("mark").onclick = () => {
  const i = +$("cut").value,
    at = Math.round(time * 50) / 50;
  const locked = [0, ...Object.keys(anchors).map(Number), shots.length];
  const left = Math.max(...locked.filter((j) => j < i)),
    right = Math.min(...locked.filter((j) => j > i));
  if (
    at - (anchors[left] ?? 0) < 0.08 * (i - left) ||
    (anchors[right] ?? duration) - at < 0.08 * (right - i)
  )
    return notify("Choose a time between locked cuts.");
  anchors[i] = at;
  load(story, true);
  $("cut").value = i;
  draw(at);
  notify("Cut saved for this recording");
};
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
const townCode = "const STORY = " + JSON.stringify(townStory, null, 2) + ";";
$("townDemo").onclick = () => {
  editor.value = townCode;
};
$("tryTown").onclick = () => {
  $("paste").click();
  $("townDemo").click();
};
const shopCode = "const STORY = " + JSON.stringify(shop, null, 2) + ";";
$("shop").onclick = () => {
  editor.value = shopCode;
};
$("apply").onclick = () => {
  try {
    const { story: data, reset } = parseImport(editor.value, story);
    if (reset) {
      resetRecordings();
      voice = null;
      $("speed").value = "1";
    }
    if (editor.value === shopCode) setMode("solid");
    if (data.style === "roblox" && mode !== "roblox") setMode("roblox");
    $("storyTab").click();
    load(data);
    $("shots").scrollTop = 0;
    if (reset) notify("New story loaded · Shot 1 · 00:00");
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
  "video/mp4;codecs=avc1.42E028,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp8,opus",
  "video/webm",
].find((m) => window.MediaRecorder?.isTypeSupported(m));
let codec, job, encoder;
const ext = mime?.includes("mp4") ? "mp4" : "webm";
$("export").onclick = async () => {
  pause();
  document.exitFullscreen?.().catch(() => {});
  $("render").showModal();
  await checkFormat();
};
const fps = $("fps");
fps.onchange = checkFormat;
let check = 0;
async function checkFormat() {
  const version = ++check,
    rate = Number(fps.value);
  fps.disabled = false;
  $("start").disabled = true;
  $("details").textContent = "Checking export formats…";
  $("render").querySelector("progress").value = 0;
  let result = null;
  try {
    encoder = await import("./export.js");
    result = await encoder.codecs(ctx.canvas, rate);
  } catch (e) {
    console.warn(e);
  }
  if (version !== check) return;
  codec = result;
  $("details").textContent =
    codec || mime
      ? [
          codec
            ? "MP4 · " + rate + " FPS"
            : ext.toUpperCase() + " · up to " + rate + " FPS",
          ctx.canvas.width + " × " + ctx.canvas.height,
          clock(Math.round(duration)),
        ].join("  ·  ") +
        (codec
          ? rate === 60
            ? " · Smoother motion. Rendering takes longer and files are larger."
            : " · Frame-by-frame export with your current subtitle and audio settings."
          : " · Real-time recording may drop frames. Keep this tab active. Audio follows your mute setting.")
      : "Video recording is unavailable in this browser.";
  $("start").disabled = !(codec || mime);
}
function cancel() {
  if (exporting) {
    exporting = false;
    pause();
    if (job) {
      job.abort();
      job = null;
    } else if (recorder && recorder.state !== "inactive") recorder.stop();
    draw(restoreTime);
  }
  $("render").close();
}
$("cancel").onclick = $("render").oncancel = cancel;
$("start").onclick = async () => {
  fps.disabled = true;
  if (codec) {
    const controller = new AbortController();
    job = controller;
    restoreTime = time;
    exporting = true;
    $("start").disabled = true;
    try {
      const movie = await encoder.encode(
        ctx.canvas,
        codec,
        draw,
        shots,
        duration,
        muted,
        controller.signal,
      );
      controller.signal.throwIfAborted();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(movie);
      link.download = "Silvia-" + Date.now() + ".mp4";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      $("render").close();
    } catch (err) {
      if (controller.signal.aborted) return;
      console.warn(err);
      fps.disabled = false;
      codec = null;
      $("details").textContent = mime
        ? "Frame encoding failed. Start again to record in real time (" +
          ext.toUpperCase() +
          "). Keep this tab active."
        : "Encoding failed in this browser.";
      $("start").disabled = !mime;
    } finally {
      if (job === controller) {
        job = null;
        exporting = false;
        draw(restoreTime);
      }
    }
    return;
  }

  const chunks = [];
  try {
    const stream = ctx.canvas.captureStream(Number(fps.value));
    stream.addTrack(sound.init().getAudioTracks()[0]);
    recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: fps.value === "60" ? 18000000 : 12000000,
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
    exporting = true;
    draw(0);
    recorder.start(1000);
    play();
  } catch (e) {
    cancel();
    notify(e.message);
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && exporting && !job) {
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

try {
  const saved = localStorage.getItem("silviaMode");
  if (["roblox", "solid"].includes(saved)) setMode(saved);
} catch {}
