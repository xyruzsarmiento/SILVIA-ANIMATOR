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
export function prop(parent, id, x, y, z, size = 1) {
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
const eyelid = new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
const barrel = new T.CylinderGeometry(1, 1, 1, 32);
const cylinder = (p, color, x, y, z, r, h) =>
  mesh(p, barrel, color, x, y, z, r, h, r);
const glass = new T.MeshStandardMaterial({
  color: "#b6edff",
  roughness: 0.12,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
});
const lit = new T.MeshBasicMaterial({ color: "#fff4cd" });
const gloss = new T.MeshStandardMaterial({ color: "#1a101b", roughness: 0.16 });
const glint = new T.MeshBasicMaterial({ color: "#ffffff" });
const rainPaint = new T.MeshBasicMaterial({
  transparent: true,
  color: "#bae5ff",
  opacity: 0.42,
  depthWrite: false,
});
const droplet = new T.Object3D();
export function rain(scene) {
  const drops = new T.InstancedMesh(cube, rainPaint, 620);
  drops.frustumCulled = false;
  scene.add(drops);
  const rings = Array.from({ length: 26 }, (_, i) => {
    const m = mesh(
      scene,
      ring,
      white,
      Math.sin(i * 13) * 2.3,
      0.012,
      Math.sin(i * 4) * 1.7,
      1,
      1,
      1,
    );
    m.material = rainPaint;
    m.rotation.x = Math.PI / 2;
    return m;
  });
  return (t) => {
    for (let i = 0; i < drops.count; i++) {
      const f = (i * 0.61803 + t * (1.45 + (i % 6) * 0.08)) % 1;
      droplet.position.set(
        ((i * 1.3387) % 6) - 3 - f * 0.32,
        5 * (1 - f),
        ((i * 2.3782) % 5) - 3.3,
      );
      droplet.rotation.z = -0.064;
      droplet.scale.set(0.004, 0.08 + (i % 7) * 0.018, 0.004);
      droplet.updateMatrix();
      drops.setMatrixAt(i, droplet.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
    rings.forEach((m, i) =>
      m.scale.setScalar(0.14 * ((t * 2.4 + i * 0.39) % 1)),
    );
  };
}
function shop(scene) {
  const packs = [
    "#e64d38",
    "#168e8a",
    "#f4b53a",
    "#6c95dc",
    "#f6dfa9",
    "#93475a",
  ];
  box(scene, "#238683", 0, 2, -2.45, 15, 7, 0.18);
  box(scene, "#512c24", 0, 1.95, -2.24, 5.6, 3.85, 0.15);
  for (let i = -3; i <= 3; i++)
    box(scene, wood, i * 0.93, 1.95, -2, 0.074, 3.85, 0.43);
  for (let row = 0; row < 6; row++) {
    const y = 0.49 + row * 0.55;
    box(scene, "#b6713d", 0, y, -2, 5.6, 0.076, 0.51);
    for (let j = 0; j < 18; j++) {
      const x = (j - 8.5) * 0.31,
        h = 0.23 + 0.04 * ((row * 7 + j * 3) % 5),
        c = packs[(row * 5 + j * 7 + Math.floor(j / 3)) % 6];
      if ((j + row) % 4 === 0) {
        cylinder(scene, c, x, y + 0.2, -1.97, 0.116, 0.32);
        cylinder(scene, goldColor, x, y + 0.37, -1.97, 0.12, 0.036);
      } else box(scene, c, x, y + 0.04 + h / 2, -1.98, 0.23, h, 0.22);
      box(scene, cream, x, y + 0.19, -1.859, 0.157, 0.064, 0.01);
    }
  }
  const clock = group(scene, 1.16, 2.98, -1.62);
  cylinder(clock, "#b2332c", 0, 0, 0, 0.39, 0.08).rotation.x = Math.PI / 2;
  cylinder(clock, cream, 0, 0, 0.05, 0.34, 0.04).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const r = (i * Math.PI) / 6;
    box(
      clock,
      ink,
      0.29 * Math.sin(r),
      0.29 * Math.cos(r),
      0.075,
      0.018,
      0.052,
      0.012,
    ).rotation.z = -r;
  }
  box(clock, ink, 0, 0.116, 0.085, 0.019, 0.23, 0.01);
  box(clock, ink, 0.089, 0, 0.09, 0.18, 0.025, 0.01);
  box(scene, "#0d797f", 0, 0.47, 0.89, 6, 0.94, 0.53);
  for (let i = -13; i <= 13; i++)
    box(scene, "#105d6a", i * 0.22, 0.47, 1.161, 0.016, 0.94, 0.016);
  box(scene, "#b47440", 0, 0.99, 0.87, 6, 0.114, 0.76);
  for (const side of [-1, 1]) {
    const jar = group(scene, side * 0.858, 1.06, 0.81);
    cylinder(jar, "#b03238", 0, 0.525, 0, 0.199, 0.075);
    cylinder(jar, white, 0, 0.24, 0, 0.21, 0.485).material = glass;
    for (let i = 0; i < 33; i++) {
      const a = i * 2.4;
      ball(
        jar,
        packs[i % 6],
        0.134 * Math.cos(a),
        0.048 + 0.05 * Math.floor(i / 5),
        0.134 * Math.sin(a),
        0.052,
        0.054,
        0.056,
      );
    }
    box(scene, ink, side * 1.61, 2.35, 1.08, 0.045, 2.67, 0.045);
  }
  box(scene, wood, 0, 3.71, 1.02, 6, 0.18, 0.32);
  cylinder(scene, ink, -0.83, 3.32, 0.2, 0.018, 0.58);
  ball(scene, white, -0.83, 3.02, 0.2, 0.091, 0.123, 0.091).material = lit;
  add(scene, new T.PointLight("#ffe9ae", 4.3, 4), -0.83, 2.91, 0.2);
}
const goldColor = "#ffb944";
function alley(scene) {
  for (const a of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = a * (1.83 + i * 0.3),
        z = -1.16 - i * 1.48;
      box(scene, i % 2 ? "#42688c" : "#25656e", x, 1.54, z, 1.21, 3.1, 1.44);
      box(scene, ink, x, 3.09, z, 1.44, 0.1, 1.64);
      box(scene, wood, x, 1.85, z + 0.749, 0.8, 1.12, 0.084);
      for (const dx of [-0.164, 0.164])
        box(scene, white, x + dx, 1.85, z + 0.81, 0.27, 0.93, 0.04).material =
          lit;
    }
    cylinder(scene, "#135288", a * 1.11, 0.39, -1.58, 0.28, 0.78);
    for (const y of [0.06, 0.39, 0.77])
      cylinder(scene, "#206499", a * 1.11, y, -1.58, 0.297, 0.046);
  }
  for (let i = -4; i <= 4; i++)
    box(
      scene,
      ["#dc767d", "#e9d380", "#588f99"][Math.abs(i) % 3],
      i * 0.42,
      2.54 + i * i * 0.022,
      -2.87,
      0.34,
      0.53,
      0.024,
    ).rotation.z = i * 0.05;
  for (let i = -12; i < 12; i++)
    limb(
      scene,
      ink,
      new V(i * 0.17, 2.85 + i * i * 0.003, -2.86),
      new V((i + 1) * 0.17, 2.85 + (i + 1) ** 2 * 0.003, -2.86),
      0.009,
    );
}

export function room(scene, s) {
  const night = s.light === "gabi",
    inside = ["bahay", "kusina"].includes(s.set);
  scene.background = new T.Color(
    night ? "#25345d" : s.light === "hapon" ? "#ffb76e" : "#96d9ff",
  );
  const store = s.set === "tindahan",
    wet = s.ulan === true && !inside && !store;
  const warm = inside || store || s.ilaw;
  const key = add(
    scene,
    new T.DirectionalLight(
      night && !warm ? "#bfd7ff" : "#ffead3",
      night && !warm ? 1.65 : 2.15,
    ),
    -3.4,
    5.3,
    4,
  );
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -3,
    right: 3,
    top: 3.6,
    bottom: -3,
    near: 0.5,
    far: 14,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.013;
  key.shadow.bias = -0.00028;
  key.shadow.radius = 2;
  scene.add(
    new T.HemisphereLight(
      night ? "#bad3ff" : "#fff7ed",
      night ? "#74638d" : "#ffd2be",
      night ? 1.04 : 1.46,
    ),
  );
  add(
    scene,
    new T.DirectionalLight(night ? "#79c3ff" : "#ffcd90", night ? 3.2 : 2.05),
    3,
    3,
    -4,
  );
  if (s.ilaw && !store) add(scene, new T.PointLight("#ffd593", 5), 1, 2.8, 1);
  if (night) {
    add(
      scene,
      new T.DirectionalLight(warm ? "#ffe1b6" : "#ffdaba", warm ? 0.94 : 1.53),
      0.85,
      1.2,
      4.5,
    );
    if (wet) {
      add(scene, new T.PointLight("#95dfff", 6, 5), -1.65, 2.74, -0.75);
      scene.background = new T.Color("#072343");
    }
  }
  if (night) scene.fog = new T.FogExp2("#0b1c38", 0.072);
  const ground = box(
    scene,
    inside ? "#d89256" : wet ? "#25446a" : "#817875",
    0,
    -0.1,
    0,
    40,
    0.19,
    40,
  );
  ground.receiveShadow = true;
  if (wet) {
    ground.material.roughness = 0.18;
    scene.userData.weather = rain(scene);
  }
  if (store) {
    shop(scene);
    for (let j = -8; j <= 8; j++)
      box(
        scene,
        j % 2 ? "#795245" : "#875948",
        j * 0.51,
        0,
        1.8,
        0.503,
        0.021,
        6,
      );
  } else if (inside) {
    box(scene, wood, -1.2, 3.74, -1.63, 2.92, 0.085, 0.1);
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
    if (s.set === "eskinita") alley(scene);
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
  const rider = def.base === "rider",
    vendor = def.base === "tindera";
  const sitting = ["upo", "luhod"].includes(p),
    sleep = p === "tulog",
    walk = ["walk", "takbo"].includes(p);
  const size = kid ? 0.74 : 1,
    x = place(c.at);
  const root = group(scene, x, 0, 0);
  root.scale.setScalar(size);
  const body = group(root, 0, sitting ? -0.46 : 0, 0);
  const head = group(body, 0, 1.94, 0);
  head.scale.setScalar(old ? 1 : 1.077);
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
  if (old) {
    ball(head, "#d9953a", 0, 0.56, -0.04, 0.59, 0.38, 0.55);
    ball(head, "#be3935", 0, 0.52, -0.03, 0.606, 0.159, 0.563);
    ball(head, "#f7c667", 0, 0.445, 0, 0.815, 0.064, 0.74);
  } else if (kid && !girl) {
    ball(head, "#437e68", 0, 0.4, -0.02, 0.613, 0.37, 0.57);
    ball(head, "#6caa79", 0, 0.36, 0.47, 0.49, 0.052, 0.34);
    ball(head, cream, 0, 0.56, 0.493, 0.089, 0.089, 0.04);
  }
  if (rider) {
    const shell = ball(head, "#dd5118", 0, 0.345, -0.052, 0.635, 0.44, 0.615);
    shell.material.roughness = 0.25;
    for (const a of [-1, 1])
      ball(
        head,
        cream,
        a * 0.072,
        0.565,
        0.403,
        0.019,
        0.152,
        0.034,
      ).rotation.x = -0.68;
    ball(head, "#303344", 0, 0.303, 0.098, 0.663, 0.083, 0.697);
    ball(head, "#ff7a2d", 0, 0.347, 0.1, 0.633, 0.077, 0.686);
    for (const side of [-1, 1]) {
      ball(head, ink, side * 0.539, 0.07, -0.095, 0.101, 0.274, 0.23);
      ball(head, "#ff7022", side * 0.579, 0.039, -0.066, 0.09, 0.114, 0.123);
      box(
        body,
        goldColor,
        side * 0.16,
        1.02,
        0.287,
        0.232,
        0.056,
        0.045,
      ).rotation.y = side * 0.29;
    }
    box(body, ink, 0, 1.017, 0.308, 0.028, 0.644, 0.024);
    box(body, "#242e45", 0, 1.05, -0.361, 0.82, 0.77, 0.34);
  } else if (!kid && !girl && !old) {
    box(body, "#b4363a", 0, 1.12, 0.32, 0.08, 0.39, 0.033);
    for (const a of [-1, 1])
      box(
        body,
        white,
        a * 0.087,
        1.296,
        0.281,
        0.153,
        0.102,
        0.046,
      ).rotation.z = a * 0.56;
  }
  if (vendor) {
    for (let i = -2; i <= 2; i++) {
      const curl = group(
        head,
        i * 0.231,
        0.579 - i * i * 0.052,
        0.324 - i * i * 0.061,
      );
      curl.rotation.z = Math.PI / 2 - i * 0.29;
      curl.rotation.x = 0.24;
      curl.rotation.y = i * 0.27;
      cylinder(curl, "#633132", 0, 0, 0, 0.124, 0.243);
      for (const a of [-1, 1])
        cylinder(curl, "#f56d99", 0, a * 0.113, 0, 0.136, 0.04);
      for (let j = 0; j < 5; j++)
        cylinder(
          curl,
          "#ff95b5",
          0.121 * Math.cos(j * 1.257),
          0,
          0.121 * Math.sin(j * 1.257),
          0.014,
          0.22,
        );
    }
  }
  if (girl)
    for (let i = 0; i < 4; i++)
      for (let j = -2; j <= 2; j++) {
        const x = j * 0.12,
          y = 0.858 + 0.128 * i;
        const z =
          0.307 * Math.sqrt(1 - (x / 0.405) ** 2 - ((y - 1.06) / 0.55) ** 2);
        if (vendor) {
          if ((i + j) % 2) continue;
          const flower = group(body, x, y, z);
          flower.rotation.y = x * 1.9;
          flower.rotation.x = -(y - 1.06) * 1.3;
          for (let k = 0; k < 5; k++)
            ball(
              flower,
              cream,
              0.039 * Math.cos(k * 1.257),
              0.039 * Math.sin(k * 1.257),
              0.006,
              0.025,
              0.025,
              0.015,
            );
          ball(flower, goldColor, 0, 0, 0.012, 0.022, 0.022, 0.021);
        } else ball(body, cream, x, y, z, 0.022, 0.022, 0.018);
      }
  if (girl) ball(head, hair, 0, 0.57, -0.3, 0.278, 0.282, 0.26);
  if (!rider && !vendor && !old && (!kid || girl))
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
  if (!old && !rider && !vendor)
    ball(head, hair, -0.18, 0.4, 0.323, 0.35, 0.135, 0.145).rotation.z = 0.27;
  ball(head, old ? "#d57c4a" : skin, 0, -0.075, 0.508, 0.079, 0.069, 0.08);
  const eyes = [],
    pupils = [],
    brows = [],
    lids = [],
    legs = [],
    arms = [];
  for (const a of [-1, 1]) {
    ball(head, skin, a * 0.54, -0.04, 0, 0.113, 0.146, 0.084);
    ball(head, "#cb6948", a * 0.556, -0.046, 0.064, 0.058, 0.077, 0.029);
    ball(head, hair, a * 0.48, 0.19, 0.11, 0.081, 0.204, 0.093);
    const eye = group(head, a * 0.215, 0.004, 0.459);
    eyes.push(eye);
    eye.rotation.y = a * 0.29;
    const r = old ? 0.136 : 0.174;
    ball(eye, ink, 0, 0.007, -0.002, r + 0.009, r + 0.017, 0.085);
    ball(eye, "#fffbf2", 0, 0, 0.008, r, r + 0.01, 0.089);
    const pupil = group(eye, -a * 0.017, 0, 0.08);
    pupils.push(pupil);
    ball(pupil, "#582c23", 0, 0, 0, r * 0.737, r * 0.835, 0.042);
    ball(pupil, ink, 0, 0.005, 0.022, r * 0.55, r * 0.69, 0.034).material =
      gloss;
    ball(pupil, white, -0.03, 0.054, 0.054, 0.026, 0.031, 0.009).material =
      glint;
    ball(pupil, white, 0.042, -0.037, 0.051, 0.011, 0.012, 0.006).material =
      glint;
    const lid = mesh(eye, eyelid, skin, 0, 0, 0, r + 0.018, r + 0.026, 0.175);
    lids.push(lid);
    if (girl)
      for (let j = 0; j < 3; j++)
        limb(
          eye,
          ink,
          new V(a * (0.09 + j * 0.028), 0.148 - j * 0.034, 0),
          new V(a * (0.134 + j * 0.029), 0.18 - j * 0.035, 0.021),
          0.009,
        );
    const brow = group(head, a * 0.224, old ? 0.213 : 0.246, 0.41);
    brows.push(brow);
    brow.rotation.y = a * 0.375;
    for (const half of [-1, 1])
      ball(brow, hair, 0.054 * half, 0, 0, 0.074, 0.027, 0.034).rotation.z =
        -half * 0.216;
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
      mesh(head, ring, "#56372c", a * 0.211, 0.008, 0.577, 0.184, 0.183, 0.17);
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
  if (old) box(head, "#56372c", 0, 0.022, 0.577, 0.085, 0.022, 0.027);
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
  const tongue = ball(head, "#ef797c", 0, 0, 0, 0.06, 0.02, 0.008);
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return {
    x,
    height: sleep ? 0.6 : size * (sitting ? 1.48 : 1.94),
    tick(t, u, level) {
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
      const speaking = s.talk === c.id;
      const energy = speaking ? (level ?? Math.abs(Math.sin(12 * t))) : 0;
      const blink = Math.max(
        0,
        1 - Math.abs(((t + Math.abs(x) * 0.61) % 3.3) - 2.35) / 0.105,
      );
      head.rotation.x += energy * 0.049;
      head.rotation.y =
        (x ? -Math.sign(x) * 0.116 : 0) + 0.065 * Math.sin(t * 2.17);
      eyes.forEach((eye, i) => {
        const side = i ? 1 : -1;
        const shut = f === "tulog" || sleep || (f === "kindat" && i === 1);
        const rest = f === "shock" ? 1.04 : 1;
        const droop =
          f === "pagod" ? -0.104 : f === "duda" && i === 0 ? -0.63 : -1.46;
        lids[i].rotation.x = droop + blink * (1.4 - droop);
        lids[i].visible = !shut && lids[i].rotation.x > -1.2;
        eye.scale.y = shut ? 0.04 : Math.max(0.04, rest * (1 - 0.47 * blink));
        pupils[i].visible = eye.scale.y > 0.2;
        pupils[i].position.x =
          -side * 0.014 -
          0.026 * Math.sign(x) +
          0.014 * Math.tanh(6 * Math.sin(2.4 * t));
        pupils[i].position.y = (sad ? -0.023 : 0.002) + 0.006 * Math.cos(t * 2);
        brows[i].rotation.z =
          side * (sad ? -0.36 : f === "duda" || f === "isip" ? 0.29 : 0);
        brows[i].position.y =
          (old ? 0.211 : 0.242) +
          (f === "duda" ? side * 0.042 : f === "shock" ? 0.042 : 0) +
          0.022 * energy +
          0.009 * Math.sin(t * 3) -
          0.027 * blink;
      });
      mouth.scale.y =
        (f === "shock" || f === "halakhak" ? 0.065 : 0.023) +
        (s.talk === c.id ? 0.084 * (level ?? Math.abs(Math.sin(12 * t))) : 0);
      tongue.visible = mouth.scale.y > 0.048;
      tongue.position.set(
        0,
        mouth.position.y - mouth.scale.y * 0.43,
        mouth.position.z + 0.022,
      );
      tongue.scale.set(mouth.scale.x * 0.63, mouth.scale.y * 0.26, 0.007);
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
        a.rotation.x =
          (i ? -gait : gait) -
          (speaking && p === "idle" && i === 1
            ? 0.45 + 0.22 * Math.sin(4 * t)
            : 0);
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
    mukha: 2.02,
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
    ? height - (s.cam === "kamay" ? 0.67 : s.cam === "mukha" ? 0.13 : 0.28)
    : s.cam === "tanawin"
      ? 2.4
      : Math.max(0.7, height * 0.69);
  let x = single ? target?.x || 0 : 0;
  if (s.cam === "kamay") x -= 0.27;
  w *=
    1 +
    ({ push: -0.09, zoom: -0.105, pull: 0.16, layo: 0.32 }[s.move] || 0) * u;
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
export function engine(thumbnail = false) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.shadowMap.enabled = !thumbnail;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const cam = new T.PerspectiveCamera(34, 1, 0.03, 70);
  let scene, actors, last, activeStyle;
  return (ctx, s, cast, t, u, level, preview = false, style = null) => {
    const { width: w, height: h } = ctx.canvas;
    const scale = preview ? 0.5 : 1;
    if (
      renderer.domElement.width !== w * scale ||
      renderer.domElement.height !== h * scale
    )
      renderer.setSize(w * scale, h * scale, false);
    if (last !== s || style !== activeStyle) {
      scene?.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.shadow) o.shadow.dispose();
      });
      scene = new T.Scene();
      (style?.world ?? room)(scene, s);
      scene.traverse((o) => {
        if (o.isMesh && !o.material.transparent) o.receiveShadow = true;
      });
      actors = s.chars.map((c) =>
        (style?.actor ?? actor)(scene, c, cast[c.id], s),
      );
      activeStyle = style;
      last = s;
    }
    scene.userData.weather?.(t);
    actors.forEach((a) => a.tick(t, u, level));
    if (style) style.frame(cam, s, actors, w / h, t, u);
    else {
      cam.fov = 34;
      const view = camera(s, u * u * (3 - 2 * u), actors, w / h);
      if (["close", "mukha", "tagilid"].includes(s.cam)) {
        const subject =
          s.chars.find((c) => c.id === (s.on || s.talk)) || s.chars[0];
        const scale = subject && traits(cast[subject.id]).kid ? 0.74 : 1;
        view.w *= scale * (s.cam === "mukha" ? 0.89 : 1);
        view.y += 0.013 * Math.sin(t * 1.8);
        if (s.move !== "still") view.angle += 0.105 * (u - 0.5);
      }
      if (s.set === "tindahan" && s.cam !== "kamay") view.y += 0.07;
      if (s.cam === "two" || s.cam === "grupo") view.w *= 1.055;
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
    }
    scene.userData.dome?.position.copy(cam.position);
    renderer.render(scene, cam);
    ctx.drawImage(renderer.domElement, 0, 0, w, h);
  };
}
