import { soundCues } from "./story.js";
const files = { voice: {}, music: {}, effects: {} };
let audio, mix, out;
const levels = { voice: 1, music: 0.22, effects: 0.48 };
const active = new Set();
export function init() {
  if (!audio) {
    audio = new AudioContext();
    mix = audio.createGain();
    out = audio.createMediaStreamDestination();
    mix.connect(audio.destination);
    mix.connect(out);
  }
  audio.resume();
  return out.stream;
}
export function mute(muted) {
  mix.gain.value = muted ? 0 : 1;
}
export function stop() {
  active.forEach((n) => n.stop());
  active.clear();
}
export function schedule(shots, time, speed) {
  init();
  stop();
  const start = audio.currentTime + 0.02;
  route(audio, mix, active, shots, time, speed, start);
  return () => time + Math.max(0, audio.currentTime - start) * speed;
}
export async function mixdown(shots, duration, muted) {
  const offline = new OfflineAudioContext(
    2,
    Math.ceil(duration * 48000),
    48000,
  );
  if (!muted) route(offline, offline.destination, new Set(), shots, 0, 1, 0);
  return offline.startRendering();
}
function route(audio, mix, active, shots, time, speed, start) {
  function source(node, track, at, level = 1, offset = 0) {
    const gain = audio.createGain();
    node.connect(gain).connect(mix);
    gain.gain.value = level * levels[track];
    node.start(start + at / speed, offset);
    active.add(node);
    node.onended = () => active.delete(node);
    return gain.gain;
  }
  function sample(buffer, track, at, loop = false, level = 1) {
    if (!buffer || (!loop && -at >= buffer.duration)) return;
    const n = audio.createBufferSource();
    n.buffer = buffer;
    n.loop = loop;
    n.playbackRate.value = speed;
    source(
      n,
      track,
      Math.max(0, at),
      level,
      Math.max(0, -at) % buffer.duration,
    );
  }
  sample(files.voice.main, "voice", -time);
  sample(files.music.main, "music", -time, true);
  for (const s of shots) {
    for (const { id, sa = 0, lakas = 1 } of soundCues(s.sfx)) {
      const at = s.start + sa - time;
      if (Object.hasOwn(files.effects, id)) {
        sample(files.effects[id], "effects", at, false, lakas);
        continue;
      }
      if (at < -0.01 || !lakas) continue;
      const [from, to, duration, count = 1] =
        Object.entries({
          ibon: [1850, 3250, 0.12, 2],
          boing: [140, 620, 0.29],
          barya: [1520, 1100, 0.16, 2],
          suspense: [135, 50, 1.6],
          pop: [330, 940, 0.13],
          whoosh: [780, 50, 0.37],
          makina: [65, 89, 1.3],
          hakbang: [130, 55, 0.1, 3],
          ding: [1200, 1190, 0.65],
          kampana: [510, 505, 1.8],
          tagumpay: [420, 1500, 0.54],
          tilaok: [510, 850, 0.45, 2],
          katok: [198, 80, 0.11, 3],
        }).find(([name]) => name === id)?.[1] || [];
      if (!from) continue;
      for (let i = 0; i < count; i++) {
        const delay = Math.max(0, at) + i * (duration + 0.12),
          when = start + delay / speed;
        const n = audio.createOscillator();
        n.type = ["makina", "whoosh", "tilaok"].includes(id)
          ? "sawtooth"
          : "sine";
        n.frequency.setValueAtTime(from, when);
        n.frequency.exponentialRampToValueAtTime(to, when + duration);
        const g = source(n, "effects", delay, 0.24 * lakas);
        g.setValueAtTime(g.value, when);
        g.exponentialRampToValueAtTime(0.0001, when + duration);
        n.stop(when + duration);
      }
    }
  }
}
export function tracks(container, pause, sync, notify) {
  const resets = [];
  for (const [id, title] of Object.entries({
    voice: "Voice recording",
    music: "Background music",
    effects: "Custom sound effects",
  })) {
    const article = document.createElement("article");
    article.innerHTML =
      "<b>" +
      title +
      '</b><br><input aria-label="' +
      title +
      '" type="file" accept="audio/*" ' +
      (id === "effects" ? "multiple" : "") +
      '><div class="row"><input aria-label="' +
      title +
      ' volume" type="range" min="0" max="100" value="' +
      levels[id] * 100 +
      '"><small>' +
      Math.round(levels[id] * 100) +
      "%</small></div><button>Remove</button>" +
      (id === "voice"
        ? '<button class="primary" disabled>Reset timing</button>'
        : "");
    const [input, volume] = article.querySelectorAll("input"),
      [remove, fit] = article.querySelectorAll("button");
    volume.oninput = () => {
      pause();
      levels[id] = volume.value / 100;
      article.querySelector("small").textContent = volume.value + "%";
    };
    let version = 0;
    input.onchange = async () => {
      const mine = ++version;
      pause();
      init();
      try {
        const entries = await Promise.all(
          [...input.files].map(async (file) => [
            id === "effects" ? file.name.replace(/\.[^.]+$/, "") : "main",
            await audio.decodeAudioData(await file.arrayBuffer()),
          ]),
        );
        if (mine !== version || !entries.length) return;
        files[id] = Object.fromEntries(entries);
        if (fit) {
          fit.disabled = false;
          sync(files.voice.main);
        }
        notify(fit ? "Voice synced to shots and subtitles" : title + " loaded");
      } catch {
        if (mine !== version) return;
        remove.click();
        notify("Could not decode audio. Try WAV or MP3.");
      }
    };
    // Invalidate pending decodes too, or a late upload can retime a new story.
    function clearTrack() {
      version++;
      input.value = "";
      files[id] = {};
      if (fit) fit.disabled = true;
    }
    if (id !== "effects") resets.push(clearTrack);
    remove.onclick = () => {
      pause();
      clearTrack();
      if (fit) sync(null);
    };
    if (fit)
      fit.onclick = () => {
        sync(files.voice.main);
        notify("Automatic timing restored");
      };
    container.append(article);
  }
  return () => resets.forEach((reset) => reset());
}
