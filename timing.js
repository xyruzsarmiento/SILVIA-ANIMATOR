// A 20 ms speech envelope keeps memory use independent of the source sample rate.
const fps = 50;
const clamp = (x) => Math.min(1, Math.max(0, x));
export function analyze(buffer) {
  const samples = buffer.getChannelData(0),
    hop = buffer.sampleRate / fps;
  const db = new Float32Array(Math.ceil(buffer.duration * fps));
  for (let i = 0; i < db.length; i++) {
    let power = 0;
    for (
      let j = Math.floor(i * hop);
      j < Math.min(samples.length, (i + 1) * hop);
      j++
    )
      power += samples[j] ** 2;
    db[i] = 10 * Math.log10(power / hop + 1e-10);
  }
  const sorted = db.slice().sort();
  const peak = sorted[Math.floor(db.length * 0.94)],
    floor = sorted[Math.floor(db.length * 0.12)];
  const threshold = Math.min(peak - 8, Math.max(peak - 19, floor + 5));
  const activity = db.map((v) =>
    peak < -68 ? 0 : clamp((v - threshold + 3) / 7),
  );
  const mouth = db.map(
    (v, i) => activity[i] * clamp((v - threshold + 4) / (peak - threshold + 3)),
  );
  const mass = new Float64Array(db.length + 1),
    gap = new Float32Array(db.length + 1);
  for (let i = 0; i < db.length; i++)
    mass[i + 1] = mass[i] + 0.035 + 0.965 * activity[i];
  for (let a = 0; a < db.length;) {
    if (activity[a] > 0.4) {
      a++;
      continue;
    }
    let b = a + 1;
    while (b < db.length && activity[b] <= 0.4) b++;
    if (b - a >= 4 && a > 0 && b < db.length) {
      const mid = Math.round((a + b) / 2 + Math.min(9, (b - a) * 0.32));
      gap[mid] = Math.min(1.3, (b - a) / 31);
    }
    a = b;
  }
  return {
    duration: buffer.duration,
    activity,
    mass,
    gap,
    level(t) {
      const i = Math.floor(t * fps);
      return (
        ((mouth[i - 1] || 0) + 2 * (mouth[i] || 0) + (mouth[i + 1] || 0)) / 4
      );
    },
  };
}
function weight(word) {
  const letters = word.replace(/[^\p{L}\d]/gu, "");
  return Math.max(
    1,
    (letters.match(/[aeiouáéíóú]/gi)?.length || 0) * 0.8 +
      letters.length * 0.115,
  );
}
const words = (s) => s.trim().split(/\s+/);
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
// Find the lowest-cost sequence of cuts across the entire script. A long pause
// is preferred only if neighboring lines still have plausible speech rates.
export function align(shots, voice, anchors = {}) {
  const { mass, gap, duration } = voice;
  const n = mass.length - 1;
  const weights = shots.map((s) => sum(words(s.say).map(weight)));
  const starts = [0];
  const fixed = [
    0,
    ...Object.keys(anchors)
      .map(Number)
      .sort((a, b) => a - b),
    shots.length,
  ];
  for (let part = 1; part < fixed.length; part++) {
    const lo = fixed[part - 1],
      hi = fixed[part];
    const first = lo === 0 ? 0 : Math.round(anchors[lo] * fps),
      last = hi === shots.length ? n : Math.round(anchors[hi] * fps);
    const total = sum(weights.slice(lo, hi));
    const unit = (mass[last] - mass[first]) / total;
    if (last - first < (hi - lo) * 4 || unit < 0.2) {
      for (let i = lo; i < hi; i++)
        starts.push(starts.at(-1) + ((last - first) * weights[i]) / total);
      continue;
    }
    let prev = [{ at: first, cost: 0 }],
      ideal = mass[first],
      cursor = first;
    for (let i = lo; i < hi; i++) {
      const expected = unit * weights[i];
      ideal += expected;
      while (cursor < last && mass[cursor] < ideal) cursor++;
      const options = [];
      if (i === hi - 1) options.push(last);
      else {
        const radius = Math.min(650, Math.round((last - first) * 0.28));
        for (
          let j = Math.max(first + 1, cursor - radius);
          j < Math.min(last, cursor + radius + 1);
          j++
        ) {
          if (gap[j] || j === cursor || j % 10 === 0) options.push(j);
        }
      }
      const next = [];
      for (const j of options) {
        let best = Infinity,
          parent;
        for (const node of prev) {
          if (j <= node.at) continue;
          const ratio = (mass[j] - mass[node.at]) / expected;
          const cost = node.cost + Math.log(ratio) ** 2 * 12;
          if (cost < best) {
            best = cost;
            parent = node;
          }
        }
        if (parent)
          next.push({
            at: j,
            cost:
              best -
              2.8 * gap[j] +
              0.033 * ((mass[j] - ideal) / Math.max(unit * 7, 1)) ** 2,
            parent,
          });
      }
      prev = next;
    }
    const path = [];
    for (let node = prev[0]; node?.parent; node = node.parent)
      path.unshift(node.at);
    if (path.length === hi - lo) starts.push(...path);
    else
      for (let i = lo; i < hi; i++)
        starts.push(first + ((last - first) * (i - lo + 1)) / (hi - lo));
  }
  const times = starts.map((x) => (x / n) * duration);
  for (const [key, value] of Object.entries(anchors)) times[key] = value;
  return shots.map((s, i) => {
    const start = times[i],
      len = times[i + 1] - start;
    return timeShot({ ...s, start, len }, voice);
  });
}
export function cueWords(s, start, len, voice) {
  const tokens = words(s.cap ?? s.say),
    weights = tokens.map(weight),
    total = sum(weights);
  let used = 0;
  const a = Math.round(start * fps),
    b = Math.min(voice?.activity.length ?? 0, Math.round((start + len) * fps));
  let cursor = a;
  return tokens.map((word, i) => {
    let time = start + (len * used) / total;
    if (voice && b > a && voice.mass[b] - voice.mass[a] > 0.08 * (b - a)) {
      const target =
        voice.mass[a] + ((voice.mass[b] - voice.mass[a]) * used) / total;
      while (
        cursor < b - 1 &&
        (voice.mass[cursor] < target || voice.activity[cursor] < 0.3)
      )
        cursor++;
      time = Math.max(start, Math.min(start + len, cursor / fps));
    }
    used += weights[i];
    return { word, time };
  });
}

// Dialogue belongs to the script, even when cap uses different words or numbers.
function speechParts(text) {
  const parts = [];
  let end = 0;
  const quotes = /"[^"]+"|“[^”]+”|‘[^’]+’/gu;
  for (const match of text.matchAll(quotes)) {
    const before = text.slice(end, match.index).trim();
    if (before) parts.push({ say: before, dialogue: false });
    parts.push({ say: match[0], dialogue: true });
    end = match.index + match[0].length;
  }
  if (!parts.length) return [{ say: text, dialogue: true }];
  if (text.slice(end).trim())
    parts.push({ say: text.slice(end), dialogue: false });
  return parts;
}

// Prefer a real pause near the predicted change of speaker. Bound each search
// by the neighboring segments so a pause can never swallow a short reply.
function speechCuts(parts, start, len, voice) {
  const weights = parts.map((p) => sum(words(p.say).map(weight)));
  const total = sum(weights);
  const a = Math.round(start * fps),
    b = Math.round((start + len) * fps);
  const mass = voice?.mass;
  const active = mass && mass[b] - mass[a] > 0.08 * (b - a);
  const cuts = [start];
  let used = 0,
    cursor = a;
  for (let i = 1; i < parts.length; i++) {
    used += weights[i - 1];
    if (!active) {
      cuts.push(start + (len * used) / total);
      continue;
    }
    const unit = (mass[b] - mass[a]) / total;
    const target = mass[a] + unit * used;
    while (cursor < b && mass[cursor] < target) cursor++;
    let best = cursor,
      score = 0;
    const tolerance = Math.min(
      0.85 * fps,
      unit * Math.min(weights[i - 1], weights[i]) * 0.49,
    );
    for (
      let j = Math.max(a + 1, cursor - 2 * fps);
      j < Math.min(b, cursor + 2 * fps);
      j++
    ) {
      if (!voice.gap[j]) continue;
      const distance = Math.abs(mass[j] - target) / tolerance;
      const value = voice.gap[j] - 0.85 * distance ** 2;
      if (distance < 1 && value > score) {
        best = j;
        score = value;
      }
    }
    cuts.push(Math.min(start + len, Math.max(cuts.at(-1), best / fps)));
  }
  return [...cuts, start + len];
}

export function timeShot(shot, voice) {
  const { say, cap, talk, start, len } = shot;
  const parts = talk && say.trim() ? speechParts(say) : [];
  if (parts.length < 2) {
    return {
      ...shot,
      cues: cueWords(shot, start, len, voice),
      dialogue: parts.length ? [[start, start + len]] : [],
    };
  }
  const cuts = speechCuts(parts, start, len, voice);
  const dialogue = parts.flatMap((part, i) =>
    part.dialogue ? [[cuts[i], cuts[i + 1]]] : [],
  );
  const captions = cap == null ? parts : speechParts(cap);
  const sameStructure =
    captions.length === parts.length &&
    captions.every((p, i) => p.dialogue === parts[i].dialogue);
  const cues = sameStructure
    ? captions.flatMap((part, i) => {
        const group = cueWords(part, cuts[i], cuts[i + 1] - cuts[i], voice);
        group[0].breakBefore = i > 0;
        return group;
      })
    : cueWords(shot, start, len, voice);
  return { ...shot, cues, dialogue };
}

export function speechLevel(shot, time, voice) {
  if (!shot.dialogue.some(([from, to]) => time >= from && time < to)) return 0;
  // Undefined requests the renderer's simulated speech when no audio is loaded.
  return voice?.level(time);
}
