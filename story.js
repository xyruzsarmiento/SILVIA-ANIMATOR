import JSON5 from "json5";
export function parse(source, current) {
  return parseImport(source, current).story;
}
export function parseImport(source, current) {
  let fullStory = false;
  let input = source
    .trim()
    .replace(/^```(?:js|javascript|json)?\s*|\s*```$/gi, "")
    .trim();
  let result;
  while (input) {
    const header = input.match(
      /^(?:(?:const|let|var)\s+)?(STORY|TULOY|PALIT)\s*=\s*/,
    );
    const kind = header?.[1] || "STORY";
    input = input.slice(header?.[0].length || 0);
    if (!/^[{\[]/.test(input))
      throw Error(
        "Paste a STORY object. Remove any explanation outside the code.",
      );
    let depth = 0,
      quote = "",
      i = 0;
    for (; i < input.length; i++) {
      const c = input[i];
      if (quote) {
        if (c === "\\") i++;
        else if (c === quote) quote = "";
        continue;
      }
      if (c === '"' || c === "'") quote = c;
      else if (input.startsWith("//", i)) {
        i = input.indexOf("\n", i);
        if (i < 0) throw Error("Unfinished story");
      } else if (input.startsWith("/*", i)) {
        i = input.indexOf("*/", i + 2) + 1;
        if (!i) throw Error("Unfinished comment");
      } else if ("[{".includes(c)) depth++;
      else if ("]}".includes(c) && !--depth) {
        i++;
        break;
      }
    }
    const data = JSON5.parse(input.slice(0, i));
    input = input.slice(i).replace(/^\s*;?\s*/, "");
    if (kind === "STORY") {
      fullStory = true;
      if (result) throw Error("Use TULOY for a second block.");
      result = data;
    } else {
      const prev = result || current;
      if (!prev) throw Error("Load a story first.");
      const shots = prev.shots.slice(),
        add = Array.isArray(data) ? data : data.shots;
      if (kind === "TULOY") shots.push(...add);
      else {
        const at = data.shot - 1;
        if (!Number.isInteger(at) || at < 0 || at >= shots.length)
          throw Error("Use PALIT = {shot: 1, changes: {...}}");
        shots[at] = { ...shots[at], ...data.changes };
      }
      result = { ...prev, cast: { ...prev.cast, ...data.cast }, shots };
    }
  }
  if (
    !Array.isArray(result?.shots) ||
    !result.shots.length ||
    result.shots.length > 500
  )
    throw Error("Include between 1 and 500 shots.");
  result.cast ??= {};
  for (const [i, s] of result.shots.entries()) {
    const fail = () => {
      throw Error(
        "Check shot " +
          (i + 1) +
          " for invalid narration, duration, props or cast.",
      );
    };
    if (
      !s ||
      typeof s.say !== "string" ||
      (s.cap != null && typeof s.cap !== "string") ||
      [s.set, s.cam, s.move, s.talk, s.light].some(
        (x) => x != null && typeof x !== "string",
      )
    )
      fail();
    s.chars ??= [];
    s.gamit ??= [];
    for (const list of [s.chars, s.gamit]) {
      if (!Array.isArray(list) || list.length > 30) fail();
      for (const c of list) {
        if (
          typeof c?.id !== "string" ||
          (Array.isArray(c.at) && !c.at.every(Number.isFinite)) ||
          (c.laki != null && !Number.isFinite(c.laki))
        )
          fail();
      }
    }
    for (const c of s.chars) {
      const def = result.cast[c.id];
      if (!Object.hasOwn(result.cast, c.id) || typeof def?.base !== "string")
        throw Error(
          "Shot " + (i + 1) + " needs a cast entry with a base for " + c.id,
        );
    }
    for (const cue of soundCues(s.sfx)) {
      if (
        typeof cue.id !== "string" ||
        !cue.id.trim() ||
        (cue.sa != null && !Number.isFinite(cue.sa)) ||
        (cue.lakas != null && (!Number.isFinite(cue.lakas) || cue.lakas < 0))
      )
        throw Error(
          "Check shot " +
            (i + 1) +
            ": each sound effect needs a name or {id, sa, lakas}.",
        );
    }
    if (s.duration != null && (!Number.isFinite(s.duration) || s.duration <= 0))
      fail();
  }
  // Edits and continuations belong to the open project. A full script can
  // reuse recordings only when the same episode and narration are retained.
  const reset =
    fullStory &&
    (!current ||
      result.kuwento !== current.kuwento ||
      result.part !== current.part ||
      result.shots.length !== current.shots.length ||
      result.shots.some((s, i) => s.say !== current.shots[i].say));
  return { story: result, reset };
}
export function soundCues(sfx) {
  if (sfx == null) return [];
  const list = Array.isArray(sfx) ? sfx : [sfx];
  return list.map((c) => (typeof c === "string" ? { id: c } : (c ?? {})));
}
export function timeline(story, seconds) {
  const lengths = story.shots.map(
    (s) =>
      s.duration ?? Math.max(2, s.say.trim().split(/\s+/).length / 2.65 + 0.55),
  );
  const scale = seconds ? seconds / lengths.reduce((a, b) => a + b, 0) : 1;
  let start = 0;
  return lengths.map((l, i) => {
    const shot = { ...story.shots[i], start, len: l * scale };
    start += shot.len;
    return shot;
  });
}
export const prompt = `Write a Filipino animated short about [YOUR IDEA]. Reply only with a single data block in this exact format (no functions):
const STORY = {part:1, kuwento:'Title', cast:{jose:{base:'lolo',balat:'kayumanggi',shirt:'#4f7a5a'}}, shots:[
{say:'Kumusta ka?',set:'bahay',cam:'close',move:'push',talk:'jose',chars:[{id:'jose',at:'center',face:'ngiti',pose:'wave'}]}
]};
Use one short spoken line per shot. Reuse cast IDs. Omit talk for narration. Put character dialogue in double quotes inside say, with narration outside the quotes. Use separate shots for different speakers. Optional cap overrides subtitles, duration in seconds, talk identifies speaker, on identifies camera subject. Options:
base: lolo, batang_babae, tindera, empleyado, rider (3D helmet), batang_lalaki. balat: kayumanggi, mestiza, morena.
set: bahay, kusina, terminal, eskinita, palengke, simbahan, tindahan (3D sari-sari store). Use ulan:true for 3D outdoor rain. light: araw, gabi, hapon. Optional alaala:true for memories or ilaw:true for warm light.
cam: mukha, close, medium, two, balikat, tagilid, malayo, mataas, wide, kamay, low, gilid, tanawin, grupo. move: zoom, push, pull, right, left, taas, baba, still, layo.
at: left, center, right or number. face: duda, shock, neutral, ngiti, halakhak, happy, isip, sad, tulog, pagod, gutom, iyak, nahihiya, kilig, kindat. pose: idle, point, hold, telepono, think, tawa, kamot, upo, tulog, kain, yuko, iyak, walk, hip, halukipkip, luhod, palakpak, cheer, takbo, wave. Optional labas:'kanan' or 'kaliwa', emote:'tanong', hold: martilyo, cellphone, pagkain, isda, bayong.
Optional shot props gamit:[{id:'cake',at:[0,0,.5],laki:.7}] IDs pinto, cake, bus, tindahan, sako, kaldero.
Optional sfx: suspense, pop, whoosh, makina, hakbang, ding, kampana, tagumpay, tilaok, katok or {id:'ding',sa:0.5} where sa is seconds into shot. For multiple effects use sfx:['hakbang',{id:'ding',sa:0.5}].`;
