// Keep phrases stable between cue changes, including during frame-by-frame export.
const layouts = new WeakMap();
export function phrases(words, mode, measure, limit, cues = []) {
  const pages = [];
  let i = 0;
  while (i < words.length) {
    const start = i;
    const lines = [[]];
    const maxWords = mode === "solid" ? 8 : mode === "flat" ? 3 : 1;
    while (i < words.length && i - start < maxWords) {
      if (i > start && cues[i]?.breakBefore) break;
      const line = lines.at(-1);
      if (line.length && measure([...line, words[i]].join(" ")) > limit) {
        if (mode !== "solid" || lines.length === 2) break;
        lines.push([]);
      }
      lines.at(-1).push(words[i++]);
      if (/[.!?,;:…]["'”’]*$/u.test(words[i - 1])) break;
    }
    if (lines.length === 2) {
      const [top, bottom] = lines;
      while (
        top.length > 1 &&
        measure([top.at(-1), ...bottom].join(" ")) <= measure(top.join(" "))
      ) {
        bottom.unshift(top.pop());
      }
    }
    // A single emphasis per page, held for the entire phrase.
    const accent =
      mode === "solid"
        ? lines[0].reduce(
            (best, w, j, a) =>
              w.replace(/[^\p{L}\d]/gu, "").length >=
              a[best].replace(/[^\p{L}\d]/gu, "").length
                ? j
                : best,
            0,
          )
        : -1;
    const page = { lines, accent };
    for (let j = start; j < i; j++) pages.push(page);
  }
  return pages;
}

export function subtitles(ctx, cues, time, mode) {
  const current = cues.findLastIndex((c) => c.time <= time + 0.045);
  if (current < 0) return;
  const { width: w, height: h } = ctx.canvas;
  const town = mode === "roblox",
    solid = mode === "solid";
  const size = Math.min(w, h) * (town ? 0.087 : solid ? 0.072 : 0.07);
  const limit = w * (solid ? 0.89 : 0.91);
  ctx.font = town
    ? "800 " + size + "px Poppins, sans-serif"
    : size + 'px "Archivo Black", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineWidth = size * (town ? 0.19 : solid ? 0.22 : 0.26);
  ctx.strokeStyle = "#000";
  const measure = (text) => ctx.measureText(text).width;
  const key = [w, h, mode].join("/");
  let layout = layouts.get(cues);
  if (layout?.key !== key) {
    layout = {
      key,
      pages: phrases(
        cues.map((c) => c.word),
        mode,
        measure,
        limit,
        cues,
      ),
    };
    layouts.set(cues, layout);
  }
  const { lines, accent } = layout.pages[current];
  const age = Math.max(0, time - cues[current].time);
  const pulse = town
    ? 1 + 0.32 * Math.sin(Math.PI * Math.min(1, age / 0.15))
    : 1;
  const baseline = h * (w < h ? (town ? 0.745 : solid ? 0.76 : 0.715) : 0.82);
  lines.forEach((line, row) => {
    const text = line.join(" ");
    const width = measure(text);
    const scale = Math.min(pulse, limit / width);
    ctx.save();
    ctx.translate(
      w / 2,
      baseline + (row - (lines.length - 1) / 2) * size * 1.4,
    );
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, 0);
    ctx.shadowColor = "rgba(0,0,0,.6)";
    ctx.shadowBlur = size * (town ? 0.14 : 0.06);
    ctx.shadowOffsetY = size * (town ? 0.09 : 0.035);
    ctx.strokeText(text, 0, 0);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = town ? "#efff00" : "#fff";
    ctx.fillText(text, 0, 0);
    if (row === 0 && accent >= 0) {
      ctx.fillStyle = "#ffdf00";
      const prefix = accent ? line.slice(0, accent).join(" ") + " " : "";
      ctx.fillText(line[accent], measure(prefix), 0);
    }
    ctx.restore();
  });
}
