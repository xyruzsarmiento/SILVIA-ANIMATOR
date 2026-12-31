import * as T from "three";
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 24, 16),
  ring = new T.TorusGeometry(1, 0.065, 8, 32);
const palette = new Map();
function paint(color) {
  if (!palette.has(color))
    palette.set(color, new T.MeshStandardMaterial({ color, roughness: 0.8 }));
  return palette.get(color);
}
const ink = "#301f24",
  wood = "#955538",
  cream = "#ffdfab",
  white = "#fff8e8";
const V = T.Vector3;
function add(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
const group = (p, ...xyz) => add(p, new T.Group(), ...xyz);
function mesh(p, geo, color, x, y, z, w, h, d) {
  const m = add(p, new T.Mesh(geo, paint(color)), x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const box = (p, ...a) => mesh(p, cube, ...a),
  ball = (p, ...a) => mesh(p, sphere, ...a);
function limb(p, color, a, b, r) {
  const delta = b.clone().sub(a);
  const mid = a.clone().lerp(b, 0.5);
  const m = ball(
    p,
    color,
    ...mid.toArray(),
    r,
    delta.length() / 2 + r * 0.55,
    r,
  );
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize());
}
function prop(parent, id, x, y, z, size = 1) {
  const p = group(parent, x, y, z);
  p.scale.setScalar(size);
  switch (id) {
    case "martilyo":
      box(p, wood, 0, 0.13, 0, 0.063, 0.55, 0.065);
      box(p, "#536179", 0, 0.39, 0, 0.35, 0.14, 0.14);
      box(p, "#bbbaca", -0.17, 0.39, 0, 0.08, 0.17, 0.17);
      p.rotation.z = 0.25;
      break;
    case "cellphone":
      box(p, ink, 0, 0.05, 0, 0.18, 0.34, 0.05);
      box(p, "#9bdcf6", 0, 0.05, 0.03, 0.15, 0.28, 0.01);
      break;
    case "pinto":
      box(p, "#62392b", 0, 1.55, 0, 1.64, 3.1, 0.18);
      box(p, wood, 0, 1.5, 0.1, 1.4, 3, 0.1);
      for (const h of [0.8, 2.2])
        box(p, "#b07045", 0, h, 0.165, 1.12, 1.15, 0.05);
      ball(p, "gold", 0.54, 1.5, 0.21, 0.08, 0.08, 0.08);
      break;
    case "bus":
      box(p, "#c84434", 0, 1.36, 0, 6, 2.32, 1.45);
      box(p, cream, 0, 1, 0, 6.02, 0.28, 1.5);
      for (let i = -2; i <= 2; i++)
        box(p, "#27435e", i, 1.83, 0.75, 0.91, 0.84, 0.05);
      for (const s of [-2, 2]) ball(p, ink, s, 0.4, 0.7, 0.42, 0.42, 0.2);
      break;
    case "tindahan":
      box(p, wood, 0, 0.48, 0, 4, 0.96, 1);
      for (let i = -4; i <= 4; i++) {
        box(
          p,
          i % 2 ? white : "#e95344",
          i * 0.5,
          2.55,
          0,
          0.5,
          0.38,
          1.7,
        ).rotation.x = 0.22;
        ball(p, i % 2 ? "orange" : "#9fb64b", i * 0.41, 1, 0, 0.22, 0.22, 0.22);
      }
      for (const s of [-1.8, 1.8]) box(p, wood, s, 1.6, 0, 0.1, 2, 0.1);
      break;
    case "isda":
      ball(p, "#91cbd2", 0, 0.12, 0, 0.29, 0.13, 0.085);
      ball(p, ink, 0.17, 0.15, 0.08, 0.025, 0.025, 0.025);
      ball(p, "#4d96a3", -0.27, 0.12, 0, 0.08, 0.14, 0.05);
      break;
    case "cake":
    case "kaldero":
    case "sako": {
      const cake = id === "cake";
      box(p, wood, 0, 0.56, 0, 1.6, 1.12, 0.9);
      ball(
        p,
        cake ? "pink" : id === "sako" ? cream : "#555669",
        0,
        1.34,
        0,
        0.54,
        0.32,
        0.49,
      );
      ball(p, white, 0, 1.5, 0, 0.52, 0.19, 0.48);
      if (cake)
        for (let i = -1; i < 2; i++) {
          box(p, "#f54c67", i * 0.2, 1.78, 0, 0.05, 0.3, 0.05);
          ball(p, "orange", i * 0.2, 1.96, 0, 0.044, 0.08, 0.044);
        }
      break;
    }
    case "bayong":
      mesh(p, ring, wood, 0, 0, 0, 0.16, 0.18, 0.16);
      for (let i = 0; i < 6; i++)
        box(
          p,
          i % 2 ? wood : "#db984e",
          0,
          -0.12 - i * 0.055,
          0,
          0.51 - i * 0.018,
          0.06,
          0.22,
        );
      break;
    default:
      ball(p, white, 0, 0.02, 0, 0.29, 0.05, 0.24);
      ball(p, "#e9a549", 0, 0.09, 0, 0.2, 0.1, 0.14);
  }
}
function room(scene, s) {
  const night = s.light === "gabi",
    inside = ["bahay", "kusina"].includes(s.set);
  scene.background = new T.Color(
    night ? "#25345d" : s.light === "hapon" ? "#ffb76e" : "#96d9ff",
  );
  add(
    scene,
    new T.DirectionalLight(night && !s.ilaw ? "#a5baff" : "#ffe2be", 2.3),
    -4,
    6,
    4,
  );
  scene.add(new T.HemisphereLight("#fff4ef", "#ffbd99", night ? 1.05 : 1.72));
  add(scene, new T.DirectionalLight("#ffd490", 2.4), 2, 3, -4);
  if (s.ilaw) add(scene, new T.PointLight("#ffb449", 7), 1, 2.7, 1);
  box(scene, inside ? "#d89256" : "#817875", 0, -0.1, 0, 40, 0.19, 40);
  if (inside) {
    box(
      scene,
      s.set === "kusina" ? "#83b4a3" : "#f4b97d",
      0,
      3,
      -2.25,
      20,
      6,
      0.15,
    );
    for (let i = -9; i < 10; i++)
      box(scene, "#bd7342", i * 0.52, 0.47, -2.1, 0.506, 0.94, 0.1);
    box(scene, wood, 0, 1, -2, 16, 0.1, 0.17);
    box(scene, wood, -1.28, 2.38, -2, 1.96, 2.46, 0.2);
    box(
      scene,
      "#ffe7a5",
      -1.28,
      2.38,
      -1.87,
      1.8,
      2.29,
      0.09,
    ).material.emissive.set("#ffc46a");
    for (const x of [-2.08, -1.28, -0.48])
      box(scene, white, x, 2.38, -1.79, 0.066, 2.3, 0.06);
    box(scene, white, -1.28, 2.42, -1.77, 1.82, 0.08, 0.08);
    for (const x of [-2.32, -0.24])
      for (let i = 0; i < 3; i++)
        ball(
          scene,
          i % 2 ? "#cc6040" : "#ed8152",
          x + i * 0.095,
          2.33,
          -1.71,
          0.115,
          1.46,
          0.13,
        );
    for (const x of [0.88, 1.68]) {
      box(scene, wood, x, 2.68, -2, 0.7, 0.9, 0.16);
      box(scene, cream, x, 2.68, -1.9, 0.59, 0.79, 0.05);
      ball(scene, "#d97043", x, 2.79, -1.85, 0.17, 0.17, 0.02);
      ball(scene, "#547f67", x, 2.48, -1.83, 0.28, 0.14, 0.02);
    }
    box(scene, wood, 1.38, 0.62, -1.6, 1.9, 1.24, 0.74);
    if (s.set === "kusina") {
      box(scene, white, -1.85, 1.3, -1.3, 1.13, 2.6, 0.9);
      box(scene, ink, -1.85, 1.8, -0.83, 1.13, 0.04, 0.04);
    }
    for (const x of [1.12, -1.9]) {
      const y = x > 0 ? 1.36 : 0.42;
      ball(scene, "#b55232", x, y, -1.32, 0.25, 0.3, 0.25);
      for (let i = -3; i <= 3; i++)
        ball(
          scene,
          i % 2 ? "#42805b" : "#76a246",
          x + i * 0.094,
          y + 0.47 - Math.abs(i) * 0.045,
          -1.3 + i * 0.043,
          0.1,
          0.38,
          0.12,
        ).rotation.z = -i * 0.36;
    }
  } else if (s.set === "simbahan") {
    box(scene, cream, 0, 1.8, -3, 6, 3.6, 1);
    box(scene, wood, 0, 3.6, -3, 6.4, 0.3, 1.3);
    box(scene, wood, 0, 4.35, -3, 0.16, 1.5, 0.16);
    box(scene, wood, 0, 4.55, -3, 1, 0.16, 0.16);
    prop(scene, "pinto", 0, 0, -2.4);
  } else {
    for (let i = -5; i <= 5; i++) {
      const h = 2.7 + Math.sin(i * 4);
      box(
        scene,
        ["#d97a53", "#59908e", "#e0ab65"][Math.abs(i) % 3],
        i * 2,
        h / 2,
        -5,
        1.99,
        h,
        1.9,
      );
      box(scene, wood, i * 2, h, -5, 2.14, 0.18, 2.3);
      box(
        scene,
        night ? "#ffe687" : "#416675",
        i * 2,
        h - 0.68,
        -4,
        0.78,
        0.72,
        0.1,
      );
    }
    if (s.set === "terminal" && !s.gamit.some((g) => g.id === "bus"))
      prop(scene, "bus", -1, 0, -2.85);
  }
  for (const g of s.gamit) {
    const [x, y, z] = Array.isArray(g.at) ? g.at : [0, 0, 0];
    prop(scene, g.id, x, y, g.id === "pinto" ? Math.min(z, -1) : z, g.laki);
  }
}
export function traits(def) {
  return {
    kid: def.base.startsWith("batang"),
    old: def.base === "lolo",
    girl: ["batang_babae", "tindera"].includes(def.base),
    skin:
      def.balat === "mestiza"
        ? "#ffbf92"
        : def.balat === "morena"
          ? "#bd7047"
          : "#df905b",
    shirt: /^#[0-9a-f]{6}$/i.test(def.shirt) ? def.shirt : "#de6c41",
  };
}
export function place(at) {
  return typeof at === "number"
    ? at
    : at === "left"
      ? -0.68
      : at === "right"
        ? 0.68
        : 0;
}
function actor(scene, c, def, s) {
  const { kid, old, girl, skin, shirt } = traits(def),
    hair = old ? "#e1d9cf" : ink;
  const { face: f, pose: p, hold } = c;
  const sitting = ["upo", "luhod"].includes(p),
    sleep = p === "tulog",
    walk = ["walk", "takbo"].includes(p);
  const size = kid ? 0.74 : 1,
    x = place(c.at);
  const root = group(scene, x, 0, 0);
  root.scale.setScalar(size);
  const body = group(root, 0, sitting ? -0.46 : 0, 0);
  const head = group(body, 0, 1.94, 0);
  const sad = ["sad", "iyak", "pagod", "gutom", "nahihiya"].includes(f),
    happy = ["ngiti", "happy", "kilig", "halakhak", "kindat"].includes(f);
  const shadow = ball(
    scene,
    "#442233",
    x,
    0.006,
    0,
    0.5 * size,
    0.009,
    0.29 * size,
  );
  shadow.material.transparent = true;
  shadow.material.opacity = 0.22;
  ball(body, shirt, 0, 1.06, 0, 0.405, 0.55, 0.307);
  for (let i = 0; i < 3; i++)
    ball(body, cream, 0, 1.23 - i * 0.14, 0.307, 0.027, 0.027, 0.016);
  ball(head, skin, 0, 0, 0, 0.565, 0.574, 0.512);
  ball(head, hair, 0, 0.205, -0.115, 0.586, 0.469, 0.492);
  if (girl) ball(head, hair, 0, 0.57, -0.3, 0.278, 0.282, 0.26);
  for (let i = -3; i <= 3; i++)
    ball(
      head,
      hair,
      i * 0.14,
      0.513 - i * i * 0.022,
      0.167,
      0.169,
      0.142,
      0.201,
    );
  if (!old)
    ball(head, hair, -0.18, 0.4, 0.323, 0.35, 0.135, 0.145).rotation.z = 0.27;
  ball(head, old ? "#d57c4a" : skin, 0, -0.075, 0.508, 0.079, 0.069, 0.08);
  const eyes = [],
    legs = [],
    arms = [];
  for (const a of [-1, 1]) {
    ball(head, skin, a * 0.54, -0.04, 0, 0.113, 0.146, 0.084);
    ball(head, "#cb6948", a * 0.556, -0.046, 0.064, 0.058, 0.077, 0.029);
    ball(head, hair, a * 0.48, 0.19, 0.11, 0.081, 0.204, 0.093);
    const eye = group(head, a * 0.201, 0.022, 0.477);
    eyes.push(eye);
    ball(eye, ink, 0, 0, 0, 0.051, 0.078, 0.035);
    ball(eye, white, -0.015, 0.033, 0.031, 0.015, 0.016, 0.009);
    ball(
      head,
      hair,
      a * 0.219,
      0.189 + (f === "duda" ? a * 0.044 : 0),
      0.45,
      0.111,
      old ? 0.033 : 0.025,
      0.022,
    ).rotation.z =
      a * (sad ? -0.35 : f === "duda" || f === "isip" ? 0.28 : 0.04);
    ball(
      head,
      "#df765e",
      a * 0.316,
      -0.117,
      0.407,
      0.075,
      0.039,
      0.017,
    ).rotation.y = a * 0.6;
    if (old) {
      mesh(head, ring, "#56372c", a * 0.207, 0.011, 0.533, 0.168, 0.163, 0.17);
      box(
        head,
        "#56372c",
        a * 0.429,
        0.011,
        0.31,
        0.025,
        0.026,
        0.46,
      ).rotation.y = -a * 0.48;
      ball(
        head,
        hair,
        a * 0.078,
        -0.161,
        0.478,
        0.104,
        0.047,
        0.047,
      ).rotation.z = -a * 0.22;
    }
    if (f === "iyak")
      ball(head, "#6acfff", a * 0.24, -0.123, 0.466, 0.025, 0.114, 0.023);
    const leg = group(root, a * 0.16, sitting ? 0.34 : 0.8, 0);
    ball(leg, "#34415a", 0, -0.34, 0, 0.132, 0.4, 0.137);
    ball(leg, ink, 0, -0.691, 0.063, 0.147, 0.106, 0.216);
    legs.push(leg);
    const arm = group(body, a * 0.325, 1.29, 0);
    arms.push(arm);
    let target = new V(0.12 * a, -0.65, 0.09);
    if (a === -1 && (hold || p === "hold")) target.set(0.012, -0.19, 0.58);
    if (a === -1 && p === "point") target.set(-0.45, 0.04, 0.51);
    if (a === -1 && ["think", "kain"].includes(p)) target.set(0.23, 0.27, 0.55);
    if (a === -1 && ["telepono", "kamot"].includes(p))
      target.set(-0.29, 0.61, 0.17);
    if (p === "hip") target.set(a * 0.046, -0.38, 0.19);
    if (p === "cheer" || (a === 1 && p === "wave"))
      target.set(0.39 * a, 0.57, 0.13);
    if (p === "halukipkip") target.set(-a * 0.54, -0.21, 0.34);
    if (p === "palakpak") target.set(-a * 0.245, 0.026, 0.46);
    if (p === "iyak") target.set(-a * 0.086, 0.48, 0.47);
    const elbow = target.clone().multiplyScalar(0.51);
    elbow.x += a * 0.135;
    elbow.y -= 0.096;
    limb(arm, shirt, new V(), elbow, 0.125);
    limb(arm, skin, elbow, target, 0.085);
    ball(arm, skin, ...target.toArray(), 0.105, 0.115, 0.1);
    if (hold && a === -1) prop(arm, hold, target.x, target.y, target.z + 0.075);
  }
  if (old) box(head, "#56372c", 0, 0.022, 0.539, 0.085, 0.022, 0.027);
  const mouth = ball(
    head,
    ink,
    0,
    old ? -0.228 : -0.19,
    old ? 0.471 : 0.484,
    f === "shock" ? 0.054 : 0.09,
    0.023,
    0.022,
  );
  if (happy || sad)
    for (const a of [-1, 1])
      ball(
        head,
        ink,
        a * 0.078,
        mouth.position.y + (happy ? 0.015 : -0.015),
        mouth.position.z - 0.004,
        0.04,
        0.014,
        0.016,
      ).rotation.z = a * (happy ? 0.56 : -0.56);
  return {
    x,
    height: sleep ? 0.6 : size * (sitting ? 1.48 : 1.94),
    tick(t, u) {
      const beat = Math.sin(t * (p === "takbo" ? 14 : 7)),
        gait = walk ? beat * 0.53 : 0;
      root.position.x =
        x +
        (c.labas
          ? (c.labas === "kanan" ? 1 : -1) * u * u * 3
          : walk
            ? 0.45 * (u - 0.5)
            : 0);
      shadow.position.x = root.position.x;
      root.rotation.y =
        s.chars.length > 1 ? -x * 0.39 : 0.065 * Math.sin(t * 1.7);
      root.rotation.z = sleep ? 1.57 : 0;
      root.position.y = sleep
        ? 0.57
        : walk
          ? 0.08 * Math.abs(beat)
          : p === "tawa"
            ? 0.04 * Math.abs(beat)
            : 0.012 * Math.sin(t * 3);
      if (sleep) root.position.x = 1.25 * size;
      head.rotation.x =
        (p === "yuko" ? 0.32 : sad ? 0.12 : 0) + 0.034 * Math.sin(4 * t);
      head.rotation.z = (f === "duda" ? -0.105 : 0) + 0.03 * Math.sin(2.1 * t);
      eyes.forEach(
        (e, i) =>
          (e.scale.y =
            f === "tulog" || (f === "kindat" && i) || t % 3.4 > 3.24 ? 0.1 : 1),
      );
      mouth.scale.y =
        (f === "shock" || f === "halakhak" ? 0.065 : 0.023) +
        (s.talk === c.id ? 0.062 * Math.abs(Math.sin(12 * t)) : 0);
      legs.forEach(
        (l, i) =>
          (l.rotation.x = sitting
            ? p === "upo"
              ? -1.12
              : 1.12
            : i
              ? gait
              : -gait),
      );
      arms.forEach((a, i) => {
        a.rotation.x = i ? -gait : gait;
        a.rotation.z =
          p === "wave" && i
            ? 0.36 * beat
            : p === "palakpak"
              ? (i ? 1 : -1) * 0.25 * beat
              : 0.034 * beat;
      });
    },
  };
}
export function camera(s, u, actors, ratio) {
  const id = s.on || s.talk,
    single = ["mukha", "close", "balikat", "kamay", "tagilid"].includes(s.cam);
  const target = actors.find((_, i) => s.chars[i].id === id) || actors[0];
  const height = target?.height ?? 2;
  const span = Math.max(0, ...actors.map((a) => Math.abs(a.x)));
  const widths = {
    mukha: 1.65,
    close: 1.99,
    balikat: 2.3,
    kamay: 1.72,
    medium: 2.48,
    wide: 4.1,
    malayo: 5,
    mataas: 3.7,
    tanawin: 7,
    grupo: 3.94,
    two: 3.22,
    tagilid: 2.16,
    gilid: 3.68,
    low: 2.47,
  };
  let w = widths[s.cam] || 2.75;
  if (!single) w = Math.max(w, span * 2 + 1.61);
  if (s.cam === "balikat") w = 2.16;
  let y = single
    ? height - (s.cam === "kamay" ? 0.67 : s.cam === "mukha" ? 0.15 : 0.28)
    : s.cam === "tanawin"
      ? 2.4
      : Math.max(0.7, height * 0.69);
  let x = single ? target?.x || 0 : 0;
  if (s.cam === "kamay") x -= 0.27;
  w *=
    1 + ({ push: -0.09, zoom: -0.14, pull: 0.16, layo: 0.32 }[s.move] || 0) * u;
  x += ({ right: 1, left: -1 }[s.move] || 0) * (u - 0.5) * 0.44;
  y += ({ taas: 1, baba: -1 }[s.move] || 0) * (u - 0.5) * 0.52;
  if (s.cam === "balikat") x *= 0.8;
  const angle =
    { tagilid: 0.56, gilid: 0.32, balikat: x > 0 ? -0.66 : 0.66 }[s.cam] || 0;
  return {
    x,
    y,
    w: Math.max(w, ratio * w * (single ? 0.97 : 0.93)),
    angle,
    tilt: s.cam === "mataas" ? 0.52 : s.cam === "low" ? -0.23 : 0.055,
  };
}
export function engine() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  const cam = new T.PerspectiveCamera(34, 1, 0.03, 70);
  let scene, actors, last;
  return (ctx, s, cast, t, u) => {
    const { width: w, height: h } = ctx.canvas;
    if (renderer.domElement.width !== w || renderer.domElement.height !== h)
      renderer.setSize(w, h);
    if (last !== s) {
      scene = new T.Scene();
      room(scene, s);
      actors = s.chars.map((c) => actor(scene, c, cast[c.id], s));
      last = s;
    }
    actors.forEach((a) => a.tick(t, u));
    const view = camera(s, u, actors, w / h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const distance =
      view.w / (2 * cam.aspect * Math.tan((cam.fov * Math.PI) / 360));
    const z = s.cam === "kamay" ? 0.6 : 0;
    cam.position.set(
      view.x + distance * Math.sin(view.angle) * Math.cos(view.tilt),
      view.y + distance * Math.sin(view.tilt),
      z + distance * Math.cos(view.angle) * Math.cos(view.tilt),
    );
    cam.lookAt(view.x, view.y, z);
    renderer.render(scene, cam);
    ctx.drawImage(renderer.domElement, 0, 0);
  };
}
// Orthographic illustration using the same articulated models as the 3D view.
export function illustration() {
  let last, scene, actors;
  const projection = new T.Matrix4(),
    matrix = new T.Matrix4();
  const corners = [];
  for (const x of [-0.5, 0.5])
    for (const y of [-0.5, 0.5])
      for (const z of [-0.5, 0.5]) corners.push(new V(x, y, z));
  return (ctx, s, cast, t, u) => {
    if (last !== s) {
      scene = new T.Scene();
      room(scene, s);
      actors = s.chars.map((c) => actor(scene, c, cast[c.id], s));
      last = s;
    }
    actors.forEach((a) => a.tick(t, u));
    const { width, height } = ctx.canvas;
    const view = camera(s, u, actors, width / height),
      scale = width / view.w;
    ctx.fillStyle = scene.background.getStyle();
    ctx.fillRect(0, 0, width, height);
    const horizon =
      height / 2 +
      (view.y * Math.cos(view.tilt) - 2 * Math.sin(view.tilt)) * scale;
    ctx.fillStyle = ["bahay", "kusina"].includes(s.set) ? "#d89256" : "#817875";
    ctx.fillRect(0, horizon, width, Math.max(0, height - horizon));
    view.tilt = Math.max(0.045, view.tilt * 0.44);
    view.angle *= 0.32;
    scene.updateMatrixWorld();
    projection
      .makeRotationX(view.tilt)
      .multiply(new T.Matrix4().makeRotationY(-view.angle));
    const layers = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.scale.x === 40) return;
      matrix.multiplyMatrices(projection, o.matrixWorld);
      const e = matrix.elements,
        [x, y, z] = e.slice(12, 15);
      const depth = Math.hypot(e[2], e[6], e[10]);
      const color = o.material.color.getStyle();
      if (o.geometry === cube) {
        const pts = corners.map((v) => v.clone().applyMatrix4(matrix));
        for (const face of [
          [0, 1, 3, 2],
          [4, 5, 7, 6],
          [0, 1, 5, 4],
          [2, 3, 7, 6],
          [0, 2, 6, 4],
          [1, 3, 7, 5],
        ]) {
          const polygon = face.map((i) => pts[i]);
          layers.push({
            z: polygon.reduce((n, p) => n + p.z / 4, 0),
            color,
            polygon,
          });
        }
      } else {
        const a = e[0] ** 2 + e[4] ** 2 + e[8] ** 2,
          b = e[1] ** 2 + e[5] ** 2 + e[9] ** 2,
          d = e[0] * e[1] + e[4] * e[5] + e[8] * e[9];
        const diff = Math.hypot(a - b, 2 * d);
        layers.push({
          x,
          y,
          z: z + depth * (o.geometry === ring ? 0 : 0.79),
          color,
          rx: Math.sqrt((a + b + diff) / 2),
          ry: Math.sqrt(Math.max(0, (a + b - diff) / 2)),
          angle: Math.atan2(2 * d, a - b) / 2,
          outline: o.geometry === ring,
        });
      }
    });
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, -scale);
    const center = new V(view.x, view.y, 0).applyMatrix4(projection);
    ctx.translate(-center.x, -center.y);
    for (const l of layers.sort((a, b) => a.z - b.z)) {
      ctx.beginPath();
      if (l.polygon) {
        for (const p of l.polygon) ctx.lineTo(p.x, p.y);
        ctx.closePath();
      } else ctx.ellipse(l.x, l.y, l.rx, l.ry, l.angle, 0, Math.PI * 2);
      if (l.outline) {
        ctx.lineWidth = 0.022;
        ctx.strokeStyle = l.color;
        ctx.stroke();
      } else {
        ctx.fillStyle = l.color;
        ctx.fill();
      }
    }
    ctx.restore();
  };
}
