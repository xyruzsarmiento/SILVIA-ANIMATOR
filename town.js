import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { room, rain, prop, place, camera } from "./scene.js";

const cube = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.065),
  orb = new T.SphereGeometry(0.5, 18, 12),
  cone = new T.ConeGeometry(0.5, 1, 8),
  disk = new T.CylinderGeometry(0.5, 0.5, 1, 32),
  rock = new T.DodecahedronGeometry(0.5),
  pyramid = new T.ConeGeometry(0.71, 1, 4),
  headGeo = new RoundedBoxGeometry(1, 1, 1, 4, 0.245);
const white = "#fff6db",
  ink = "#211929",
  wood = "#934a2e",
  gold = "#ffb52b",
  ice = "#f1faff",
  steel = "#293249";
const swatches = [
  "#e45747",
  "#369c9b",
  "#ffbb46",
  "#7062bb",
  "#f58775",
  "#41a9d4",
];
const skySphere = new T.SphereGeometry(60, 28, 18);
const skies = new Map();
const opaque = new T.MeshStandardMaterial({ roughness: 0.77 });
const glow = new T.MeshBasicMaterial({ fog: false });
const color = (input, fallback) =>
  typeof input === "string" && /^#[a-f0-9]{6}$/i.test(input) ? input : fallback;
const add = (p, o, x = 0, y = 0, z = 0) => {
  p.add(o);
  o.position.set(x, y, z);
  return o;
};
const group = (p, ...a) => add(p, new T.Group(), ...a);
function shape(p, geo, c, x, y, z, w, h, d, bright = false) {
  const m = add(p, new T.Mesh(geo, bright ? glow : opaque), x, y, z);
  m.userData.tint = c;
  m.scale.set(w, h, d);
  return m;
}
const block = (p, ...a) => shape(p, cube, ...a);
const soft = (p, ...a) => shape(p, round, ...a);
const ball = (p, ...a) => shape(p, orb, ...a);
// Batch the static village and its colored details by geometry, keeping moving rigs separate.
function batch(scene, root) {
  root.updateMatrixWorld(true);
  const batches = new Map();
  root.traverse((m) => {
    if (!m.isMesh) return;
    const key = m.geometry.id + ":" + m.material.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(m);
  });
  for (const list of batches.values()) {
    const first = list[0],
      mesh = new T.InstancedMesh(first.geometry, first.material, list.length);
    list.forEach((o, i) => {
      mesh.setMatrixAt(i, o.matrixWorld);
      mesh.setColorAt(i, new T.Color(o.userData.tint));
    });
    mesh.receiveShadow = mesh.castShadow = first.material === opaque;
    scene.add(mesh);
  }
}
function tower(root, night, snow) {
  const g = group(root, 0, 0, -14);
  block(g, "#b6533d", 0, 2.45, 0, 9.6, 4.9, 4);
  block(g, white, 0, 4.94, 0, 10, 0.28, 4.4);
  for (const x of [-4, -3, 3, 4])
    for (let j = 0; j < 2; j++) windowPane(g, x, 1.48 + j * 2, 2.05, night);
  block(g, "#d27946", 0, 4.43, 0.28, 3.7, 8.86, 4);
  for (const side of [-1, 1])
    block(g, white, side * 1.71, 4.38, 2.31, 0.25, 8.76, 0.26);
  for (const h of [3.15, 5.2, 8.9])
    block(g, white, 0, h, 0.28, 4.21, 0.26, 4.42);
  block(g, wood, 0, 1.39, 2.32, 2.1, 2.78, 0.15);
  for (const side of [-1, 1])
    block(g, gold, side * 0.15, 1.35, 2.43, 0.07, 0.47, 0.09);
  shape(
    g,
    pyramid,
    snow ? ice : steel,
    0,
    10.59,
    0.28,
    4.35,
    3.33,
    4.35,
  ).rotation.y = Math.PI / 4;
  ball(g, gold, 0, 12.28, 0.28, 0.38, 0.38, 0.38);
  for (let j = 0; j < 4; j++) {
    const clock = group(g, 0, 7.02, 0.28);
    clock.rotation.y = (j * Math.PI) / 2;
    for (const [c, z, r] of [
      [steel, 2.04, 3.1],
      [gold, 2.13, 2.86],
      [white, 2.2, 2.64],
    ])
      shape(clock, disk, c, 0, 0, z, r, 0.12, r, c === white).rotation.x =
        Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      block(
        clock,
        ink,
        1.11 * Math.sin(a),
        1.11 * Math.cos(a),
        2.29,
        0.069,
        0.21,
        0.04,
      ).rotation.z = -a;
    }
    block(clock, ink, 0, 0.46, 2.32, 0.107, 0.96, 0.053);
    block(clock, ink, 0.32, -0.18, 2.32, 0.81, 0.11, 0.05).rotation.z = -0.51;
  }
}
function windowPane(g, x, y, z, night) {
  block(g, white, x, y, z, 0.88, 1.25, 0.12);
  block(
    g,
    night ? "#ffd683" : "#476583",
    x,
    y,
    z + 0.075,
    0.72,
    1.09,
    0.06,
    night,
  );
  block(g, white, x, y, z + 0.12, 0.065, 1.1, 0.055);
  block(g, white, x, y + 0.08, z + 0.12, 0.74, 0.07, 0.055);
}
function cottage(p, x, z, angle, i, night, snow) {
  const g = group(p, x, 0, z);
  g.rotation.y = angle;
  const wall = swatches[i % 6],
    roof = snow ? ice : ["#30395b", "#b73733", "#137683"][i % 3];
  const h = 3.3 + (i % 3) * 0.65;
  block(g, wall, 0, h / 2, 0, 4.5, h, 3.65);
  block(g, white, 0, 0.19, 0, 4.6, 0.38, 3.77);
  block(g, white, 0, h, 0, 4.75, 0.16, 3.95);
  for (const a of [-1, 1]) {
    block(g, white, a * 2.14, h / 2, 1.86, 0.16, h, 0.18);
    block(g, roof, 0, h + 0.68, a * 1.07, 4.91, 0.25, 2.61).rotation.x =
      a * 0.545;
    windowPane(g, a * 1.43, 1.42, 1.875, night);
  }
  if (h > 3.75)
    for (const x of [-1.43, 0, 1.43]) windowPane(g, x, 3.12, 1.875, night);
  block(g, wood, 1.34, h + 1.34, -0.5, 0.51, 1.8, 0.57);
  block(g, ink, 1.34, h + 2.2, -0.5, 0.66, 0.16, 0.72);
  block(g, white, 0, 1.18, 1.91, 1.32, 2.36, 0.13);
  block(g, "#433545", 0, 1.12, 2, 1.09, 2.25, 0.1);
  block(
    g,
    night ? "#ffb854" : "#8ac9de",
    0,
    1.52,
    2.065,
    0.78,
    0.85,
    0.05,
    night,
  );
  ball(g, gold, 0.38, 0.88, 2.1, 0.13, 0.13, 0.13);
  for (let j = -4; j <= 4; j++)
    block(
      g,
      j % 2 ? white : wall,
      j * 0.47,
      2.53,
      2.23,
      0.47,
      0.15,
      1.03,
    ).rotation.x = 0.32;
}
function tree(p, x, z, size, snow) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(size);
  block(g, wood, 0, 0.67, 0, 0.37, 1.34, 0.37);
  for (let k = 0; k < 3; k++) {
    const d = 2.41 - k * 0.55;
    shape(
      g,
      cone,
      k % 2 ? "#157457" : "#24865a",
      0,
      1.41 + k * 0.82,
      0,
      d,
      1.98,
      d,
    );
    if (snow)
      shape(g, cone, ice, 0, 1.76 + k * 0.82, 0, d * 0.79, 1.45, d * 0.79);
  }
}
function lamp(p, x, z) {
  shape(p, disk, steel, x, 1.7, z, 0.105, 3.4, 0.105);
  shape(p, disk, steel, x, 0.27, z, 0.31, 0.54, 0.31);
  block(p, steel, x, 3.38, z, 0.53, 0.12, 0.53);
  block(p, "#fff0a2", x, 3.71, z, 0.39, 0.59, 0.39, true);
  shape(p, pyramid, steel, x, 4.13, z, 0.67, 0.35, 0.67).rotation.y = 0.785;
}
function island(p, x, z, r) {
  shape(p, disk, "#7cc649", x, -0.17, z, 2 * r, 0.34, 2 * r);
  shape(
    p,
    cone,
    "#985e42",
    x,
    -r * 0.55 - 0.26,
    z,
    r * 2,
    r * 1.1,
    r * 2,
  ).rotation.z = Math.PI;
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9;
    shape(
      p,
      rock,
      i % 2 ? "#9e634b" : "#c48450",
      x + Math.sin(a) * r * 0.88,
      -0.63,
      z + Math.cos(a) * r * 0.88,
      r * 0.34,
      1.21,
      r * 0.34,
    );
  }
}
function bridge(p, x, z, length, angle) {
  const g = group(p, x, 0, z);
  g.rotation.y = angle;
  for (let i = 0; i < length * 3; i++) {
    const t = i / (length * 3),
      y = -Math.sin(t * Math.PI) * 0.44;
    block(
      g,
      i % 2 ? "#db9142" : "#c97b37",
      0,
      y - 0.08,
      -i / 3,
      3.8,
      0.16,
      0.318,
    );
    for (const a of [-1, 1]) {
      if (!(i % 6))
        block(g, wood, a * 1.82, y + 0.46, -i / 3, 0.11, 1.22, 0.11);
      for (const h of [0.53, 1])
        block(g, "#b46a32", a * 1.82, y + h, -i / 3, 0.065, 0.064, 0.36);
    }
  }
}
function flakes(scene) {
  const flake = new T.InstancedMesh(
    rock,
    new T.MeshBasicMaterial({ color: "#f5fcff" }),
    380,
  );
  flake.frustumCulled = false;
  scene.add(flake);
  const dummy = new T.Object3D();
  return (t) => {
    for (let i = 0; i < flake.count; i++) {
      const d = 0.021 + (i % 5) * 0.008;
      dummy.scale.setScalar(d);
      dummy.position.set(
        ((i * 2.835) % 14) - 7 + 0.42 * Math.sin(t + i),
        8 - ((i * 0.937 + t * (1.04 + 0.17 * (i % 4))) % 8),
        2.36 - ((i * 3.931) % 17),
      );
      dummy.updateMatrix();
      flake.setMatrixAt(i, dummy.matrix);
    }
    flake.instanceMatrix.needsUpdate = true;
  };
}
function world(scene, s) {
  if (!["town", "sky", "snow", "plaza", undefined].includes(s.set)) {
    room(scene, s);
    return;
  }
  const sky = s.set === "sky",
    snow = s.set === "snow",
    night = s.light === "gabi",
    sunset = s.light === "hapon";
  const horizon = night ? "#122343" : sunset ? "#ffbaa0" : "#81d5ff";
  scene.background = new T.Color(horizon);
  scene.fog = new T.Fog(horizon, night ? 9 : 19, night ? 42 : 67);
  const g = new T.Group();
  if (!skies.has(horizon)) {
    const material = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        zenith: {
          value: new T.Color(
            night ? "#090e30" : sunset ? "#737ae9" : "#2584ef",
          ),
        },
        horizon: {
          value: new T.Color(
            night ? "#454572" : sunset ? "#ffd39d" : "#b8eeff",
          ),
        },
      },
      vertexShader:
        "varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 direction;uniform vec3 zenith,horizon;
 void main(){gl_FragColor=vec4(mix(horizon,zenith,smoothstep(-.25,.75,normalize(direction).y)),1.);
 #include <colorspace_fragment>
 }`,
    });
    skies.set(horizon, material);
  }
  const skyDome = add(scene, new T.Mesh(skySphere, skies.get(horizon)));
  scene.userData.dome = skyDome;
  const key = add(
    scene,
    new T.DirectionalLight(
      night ? "#9ec4ff" : sunset ? "#ffb878" : "#fff2d7",
      night ? 1.25 : 2.15,
    ),
    6,
    10,
    5,
  );
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -8,
    right: 8,
    bottom: -8,
    top: 8,
    near: 0.5,
    far: 32,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.024;
  key.shadow.bias = -0.00025;
  scene.add(
    new T.HemisphereLight(
      night ? "#8aa8ff" : "#fffaff",
      night ? "#887190" : "#ffe2cd",
      night ? 1.24 : 1.59,
    ),
  );
  add(
    scene,
    new T.DirectionalLight(night ? "#77aaff" : "#ffdaaa", 2.3),
    -4,
    4,
    -6,
  );
  if (night || sunset)
    add(scene, new T.PointLight("#ffac51", 18, 12), -2.25, 3.6, 1.89);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 4.1,
      h = 10 + 6 * Math.sin(i * 13.24);
    if (!sky) {
      shape(
        g,
        cone,
        night ? "#25335e" : "#8796ae",
        x,
        h * 0.43,
        -32,
        13,
        h * 1.25,
        13,
      );
      shape(g, cone, ice, x, h * 0.87, -32, 4.56, h * 0.44, 4.56);
    }
    for (let j = 0; j < 4; j++)
      shape(
        g,
        rock,
        night ? "#344771" : "#fffaf8",
        x + j * 1.35,
        sky ? -6 + (i % 5) * 0.61 : 13 + (i % 4) * 2,
        -26 + (i % 3) * 5,
        5,
        j === 2 ? 3.7 : 2.4,
        4,
      );
  }
  if (night) {
    for (let j = 0; j < 64; j++)
      shape(
        g,
        rock,
        white,
        Math.sin(j * 32) * 26,
        5 + Math.cos(j * 54) * 12,
        -25,
        0.084,
        0.084,
        0.084,
        true,
      );
    for (const a of [-1, 1])
      add(scene, new T.PointLight("#ffb339", 6, 7), a * 3.18, 3.68, -0.18);
  }
  if (sky) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const z = -20 - j * 4,
          x = side * (7 + Math.sin(j * 7) * 3);
        island(g, x, z, 3);
        cottage(g, x, z, -side * 0.48, 2 + j, night, false);
      }
      for (let k = 0; k < 20; k++) {
        const x = side * (3.5 + (k % 5) * 3),
          y = -4.5 - (k % 3) * 1.4,
          z = 4 - Math.floor(k / 5) * 5;
        shape(g, rock, "#fffefa", x, y, z, 6.4, 5.1, 6);
      }
    }
    island(g, 0, 0, 3.6);
    island(g, 0, -15, 6.7);
    for (let j = -10; j <= 10; j++)
      block(
        g,
        j % 2 ? "#d79751" : "#efb663",
        0,
        0.025,
        j * 0.274,
        4.56,
        0.056,
        0.262,
      );
    bridge(g, 0, -2.82, 7, 0);
    for (const a of [-1, 1]) {
      island(g, a * 11, -7, 4.2);
      bridge(g, a * 2.48, -1.55, 7, -a * 1.01);
      cottage(g, a * 11, -7, -a * 0.46, a + 2, false, false);
      tree(g, a * 8.7, -8.85, 1.17, false);
      tree(g, a * 3.8, -12.47, 1.3, false);
      for (let i = 0; i < 12; i++)
        shape(
          g,
          rock,
          "#fff9f4",
          a * (2 + i * 1.37),
          -5 + (i % 3) * 0.37,
          3 - i * 0.92,
          6,
          3.45,
          5,
        );
      for (let i = 0; i < 6; i++) {
        const x = a * (2.45 + Math.sin(i * 6) * 0.24),
          z = i * 0.5 - 1.2;
        ball(g, "#399449", x, 0.24, z, 0.56, 0.58, 0.65);
        ball(g, i % 2 ? "#ff5386" : "#ffdc48", x, 0.56, z, 0.27, 0.29, 0.27);
      }
    }
    for (const z of [-1.81, -10]) {
      const bell = group(g, 0.99, 3.03, z);
      shape(bell, disk, gold, 0, 0.035, 0, 0.248, 0.295, 0.248);
      ball(bell, gold, 0, 0.152, 0, 0.252, 0.222, 0.252);
      shape(bell, disk, gold, 0, -0.094, 0, 0.352, 0.067, 0.352);
      ball(bell, wood, 0, -0.166, 0, 0.11, 0.11, 0.11);
      block(bell, wood, 0, 0.272, 0, 0.027, 0.16, 0.027);
      for (const a of [-1, 1])
        block(g, wood, a * 2.31, 1.93, z, 0.123, 3.86, 0.123);
      for (let i = -7; i <= 7; i++) {
        const y = 3.33 + 0.009 * i * i;
        block(g, wood, 0.305 * i, y, z, 0.325, 0.026, 0.022);
        shape(
          g,
          pyramid,
          swatches[(i + 8) % 6],
          0.305 * i,
          y - 0.185,
          z,
          0.27,
          0.38,
          0.052,
        ).rotation.z = Math.PI;
      }
    }
  } else {
    block(g, snow ? "#dcefff" : "#73ae53", 0, -0.27, 0, 110, 0.5, 105);
    block(g, snow ? "#9fd2ef" : "#4a5061", 0, -0.042, 0, 6.4, 0.084, 60);
    for (const a of [-1, 1]) {
      block(g, snow ? ice : "#d9d6c8", a * 4.22, 0.041, 0, 2.3, 0.13, 55);
      if (!snow) block(g, "#ffc453", a * 0.102, 0.008, 0, 0.064, 0.012, 50);
      for (let i = -2; i <= 3; i++) {
        const z = i * 5.16;
        cottage(
          g,
          a * 7.26,
          z,
          (-a * Math.PI) / 2,
          i + 4 + (a === 1 ? 2 : 0),
          night,
          snow,
        );
        tree(g, a * 4.24, z + 2.65, 0.88 + (i % 2) * 0.12, snow);
        if (i % 2 === 0) lamp(g, a * 3.27, z - 0.38);
      }
      for (let i = 0; i < 15; i++)
        tree(
          g,
          a * (3.5 + i * 0.97),
          -16 - (i % 4) * 2,
          1.2 + (i % 3) * 0.37,
          snow,
        );
    }
    if (snow) scene.userData.weather = flakes(scene);
    else if (s.ulan) scene.userData.weather = rain(scene);
  }
  tower(g, night, snow);
  batch(scene, g);
  for (const item of s.gamit) {
    const [x = 0, y = 0, z = 0] = Array.isArray(item.at) ? item.at : [];
    prop(scene, item.id, x, y, z, item.laki);
  }
}
const shades = new Map();
function tint(c) {
  if (!shades.has(c))
    shades.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.67 }));
  return shades.get(c);
}
function actor(scene, c, def, s) {
  const kid = def.base.startsWith("batang"),
    girl = ["batang_babae", "tindera"].includes(def.base),
    old = def.base === "lolo";
  const skin = color(
    def.skin,
    def.balat === "morena"
      ? "#ab5c39"
      : def.balat === "kayumanggi"
        ? "#e79a59"
        : "#ffbd83",
  );
  const hair = color(def.hair, old ? "#e4dfcd" : girl ? "#91371e" : "#4d281d");
  const shirt = color(def.shirt, girl ? "#fc597e" : "#1787e8"),
    pants = color(def.pants, "#253455");
  const f = c.face,
    p = c.pose,
    walking = ["walk", "takbo"].includes(p),
    seated = ["upo", "luhod"].includes(p),
    sleep = p === "tulog";
  const size = kid ? 0.74 : 1,
    x = place(c.at) * 1.28;
  const root = group(scene, x, 0, 0);
  root.scale.setScalar(size);
  const body = group(root, 0, seated ? -0.64 : 0, 0);
  const head = group(body, 0, 2.14, 0);
  shape(head, headGeo, skin, 0, 0, 0, 0.934, 0.86, 0.88);
  const eyes = [],
    brows = [],
    arms = [],
    legs = [];
  const sad = ["sad", "iyak", "pagod", "gutom", "nahihiya"].includes(f),
    happy = ["happy", "ngiti", "halakhak", "kilig", "kindat"].includes(f);
  const glasses = old || def.glasses;
  for (const a of [-1, 1]) {
    const eye = group(head, a * 0.183, -0.015, 0.444);
    eyes.push(eye);
    ball(eye, ink, 0, 0, 0, 0.066, 0.112, 0.025);
    ball(eye, white, -0.009, 0.025, 0.012, 0.023, 0.023, 0.01);
    if (girl)
      soft(eye, ink, a * 0.032, 0.041, 0.006, 0.05, 0.014, 0.012).rotation.z =
        a * 0.45;
    if (f === "iyak")
      ball(head, "#69c7ff", a * 0.186, -0.133, 0.447, 0.046, 0.115, 0.028);
    if (glasses) {
      for (const j of [-1, 1]) {
        soft(
          head,
          ink,
          a * 0.183,
          j * 0.114 - 0.019,
          0.469,
          0.297,
          0.024,
          0.026,
        );
        soft(
          head,
          ink,
          a * 0.183 + j * 0.14,
          -0.019,
          0.469,
          0.024,
          0.228,
          0.025,
        );
      }
    }
    const brow = soft(head, hair, a * 0.185, 0.119, 0.445, 0.165, 0.032, 0.028);
    brows.push(brow);
    if (sad || happy)
      soft(
        head,
        ink,
        a * 0.081,
        -0.196,
        0.441,
        0.075,
        0.019,
        0.017,
      ).rotation.z = a * (happy ? 0.49 : -0.49);
    if (old)
      ball(head, hair, a * 0.065, -0.14, 0.45, 0.176, 0.061, 0.045).rotation.z =
        -a * 0.21;
  }
  if (glasses) soft(head, ink, 0, -0.01, 0.47, 0.092, 0.025, 0.022);
  const mouth = ball(
    head,
    ink,
    0,
    -0.195 - (happy ? 0.019 : sad ? -0.016 : 0),
    0.444,
    f === "shock" ? 0.115 : 0.14,
    0.024,
    0.024,
  );
  const tongue = ball(head, "#ed6c75", 0, 0, 0.458, 0.075, 0.03, 0.012);
  soft(head, hair, 0, 0.249, -0.145, 1.008, 0.51, 0.69);
  for (const a of [-1, 1]) {
    soft(head, hair, a * 0.448, 0.208, 0.075, 0.126, 0.372, 0.498);
    if (girl)
      soft(
        head,
        hair,
        a * 0.413,
        -0.17,
        -0.228,
        0.224,
        0.876,
        0.376,
      ).rotation.z = a * 0.074;
  }
  for (let j = -2; j <= 2; j++) {
    const lock = soft(
      head,
      hair,
      j * 0.192,
      0.383 - 0.019 * j * j,
      0.266,
      0.31,
      0.34,
      0.425,
    );
    if (def.hat === "beanie" || def.base === "rider") {
      lock.position.y -= 0.073;
      lock.scale.y = 0.15;
      lock.scale.z = 0.295;
    }
    lock.rotation.z = 0.35 + j * 0.11;
    lock.rotation.y = j * 0.16;
  }
  if (def.hat === "beanie" || def.base === "rider") {
    const cap = def.base === "rider" ? "#ed5929" : shirt;
    shape(head, disk, cap, 0, 0.457, 0, 1.135, 0.35, 1.135);
    shape(head, disk, white, 0, 0.327, 0, 1.176, 0.143, 1.176);
    if (def.base === "rider") soft(head, ink, 0, 0.26, 0.46, 1.08, 0.064, 0.48);
    else ball(head, white, 0, 0.709, 0, 0.246, 0.246, 0.246);
  } else if (old) {
    shape(head, disk, "#df9e38", 0, 0.528, 0, 1.05, 0.324, 1.05);
    shape(head, disk, "#b23b28", 0, 0.451, 0, 1.08, 0.116, 1.08);
    shape(head, disk, "#ffd277", 0, 0.366, 0, 1.55, 0.08, 1.55);
  }
  soft(body, shirt, 0, 1.272, 0, 0.864, 0.908, 0.52);
  const suit = def.base === "mayor" || def.base === "empleyado";
  if (suit) {
    soft(body, white, 0, 1.42, 0.26, 0.23, 0.55, 0.038);
    soft(body, "#b32742", 0, 1.406, 0.288, 0.108, 0.53, 0.05);
    soft(body, ink, 0, 0.89, 0.025, 0.87, 0.106, 0.502);
    soft(body, gold, 0, 0.894, 0.294, 0.176, 0.106, 0.034);
  } else {
    soft(body, shirt, 0, 1.649, -0.177, 1, 0.252, 0.653);
    soft(body, shirt, 0, 1.051, 0.266, 0.553, 0.228, 0.047);
    for (const a of [-1, 1])
      soft(body, white, a * 0.087, 1.52, 0.294, 0.021, 0.26, 0.025);
  }
  if (def.backpack) {
    soft(body, "#894122", 0, 1.285, -0.372, 0.788, 0.765, 0.374);
    soft(body, "#bb6433", 0, 1.174, -0.597, 0.686, 0.359, 0.143);
    soft(body, gold, 0, 1.261, -0.687, 0.127, 0.122, 0.04);
    for (const a of [-1, 1])
      soft(body, wood, a * 0.322, 1.36, 0, 0.095, 0.716, 0.569);
  }
  for (const a of [-1, 1]) {
    const leg = group(root, a * 0.218, seated ? 0.24 : 0.867, 0);
    legs.push(leg);
    soft(leg, pants, 0, -0.397, 0, 0.421, 0.826, 0.502);
    soft(leg, shirt, 0, -0.737, 0.051, 0.432, 0.177, 0.605);
    soft(leg, white, 0, -0.827, 0.051, 0.44, 0.078, 0.62);
    const arm = group(body, a * 0.636, 1.508, 0);
    arms.push(arm);
    soft(arm, shirt, 0, -0.158, 0, 0.399, 0.71, 0.501);
    soft(arm, skin, 0, -0.535, 0, 0.393, 0.245, 0.481);
    soft(arm, shirt, 0, -0.387, 0, 0.407, 0.095, 0.516);
    if (c.hold && a === -1) {
      const item = group(arm, 0, -0.748, 0.046);
      item.rotation.x = 1.35;
      prop(item, c.hold, 0, 0, 0, 1.12);
    }
  }
  const scarf = c.scarf ? group(body, 0, 1.768, 0) : null;
  if (scarf) {
    const fabric = color(c.scarf, "#ffd233");
    soft(scarf, fabric, 0, 0, 0, 0.962, 0.16, 0.666);
    soft(scarf, fabric, 0.23, -0.248, 0.343, 0.188, 0.474, 0.062).rotation.z =
      0.15;
    soft(scarf, white, 0.262, -0.414, 0.38, 0.191, 0.049, 0.018).rotation.z =
      0.15;
  }
  root.traverse((o) => {
    if (o.isMesh && o.userData.tint) {
      o.material = tint(o.userData.tint);
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  const behind = c.back === true || s.cam === "follow";
  return {
    x,
    height: sleep ? 0.59 : size * (seated ? 1.5 : 2.14),
    tick(t, u, level) {
      if (scarf && c.drop) {
        const v = T.MathUtils.smoothstep(u, 0.14, 0.92);
        scarf.position.set(v * 0.67, 1.768 + v * 0.18 - v * v * 1.774, v * 0.9);
        scarf.rotation.set(v * Math.PI * 0.5, v * 3, v * 0.64);
      }
      const speed = p === "takbo" ? 13 : 7;
      const step = Math.sin(t * speed),
        talk = s.talk === c.id && level !== 0,
        voice = talk ? (level ?? Math.abs(Math.sin(t * 11))) : 0;
      const bounce = walking
        ? 0.097 * Math.abs(step)
        : p === "jump"
          ? 0.62 * Math.abs(Math.sin(t * 3.45))
          : 0.016 * Math.sin(t * 3.7 + x);
      const yaw = behind
        ? Math.PI
        : s.chars.length > 1
          ? -Math.sign(x) * 0.39
          : 0;
      root.rotation.y = yaw;
      root.rotation.z = sleep ? -Math.PI / 2 : 0;
      root.position.set(
        sleep
          ? -1.27 * size
          : x + (c.labas ? (c.labas === "kanan" ? 1 : -1) * u * u * 4 : 0),
        sleep ? 0.52 : bounce,
        walking ? (behind ? -1 : 1) * (u - 0.5) * 1.54 : 0,
      );
      body.rotation.z = walking ? step * 0.048 : 0.01 * Math.sin(t * 3);
      head.rotation.y =
        0.076 * Math.sin(t * 2.34 + x) +
        (s.chars.length > 1 ? -Math.sign(x) * 0.19 : 0);
      head.rotation.x =
        (p === "lookUp" ? -0.46 : p === "yuko" ? 0.57 : sad ? 0.155 : 0) +
        0.046 * Math.sin(t * 3.6) +
        voice * 0.065;
      head.rotation.z = (f === "duda" ? -0.18 : 0) + 0.035 * Math.sin(t * 2.35);
      const blink = Math.max(
        0,
        1 - Math.abs(((t + 0.31 * x) % 3.14) - 2.24) / 0.11,
      );
      eyes.forEach((eye, i) => {
        const a = i ? 1 : -1;
        eye.scale.y =
          sleep || f === "tulog" || (i && f === "kindat")
            ? 0.1
            : 1 - 0.93 * blink;
        brows[i].rotation.z =
          a *
          (sad ? -0.35 : f === "angry" ? 0.42 : f === "duda" ? 0.23 : 0.026);
        brows[i].position.y =
          0.136 +
          (f === "shock" ? 0.062 : f === "duda" ? a * 0.039 : 0) +
          voice * 0.026;
      });
      mouth.scale.y = (f === "shock" ? 0.118 : 0.029) + voice * 0.103;
      tongue.visible = mouth.scale.y > 0.071;
      tongue.position.y = mouth.position.y - 0.025;
      for (let i = 0; i < 2; i++) {
        const a = i ? 1 : -1,
          arm = arms[i];
        legs[i].rotation.x = seated
          ? p === "upo"
            ? -Math.PI / 2
            : Math.PI / 2
          : walking
            ? step * a * 0.69
            : 0;
        let forward = walking ? -step * a * 0.66 : 0,
          out = 0.045;
        if (p === "cheer" || p === "jump" || (p === "wave" && i)) {
          out = 2.41 + step * 0.4;
          forward = -0.12;
        }
        if (!i && (p === "point" || p === "hold" || c.hold))
          forward = p === "point" ? -1.61 : -1.27;
        if (
          (!i && ["think", "kamot", "telepono", "kain"].includes(p)) ||
          p === "gasp" ||
          p === "iyak"
        ) {
          forward = -2.26 + 0.09 * step;
          out = -0.38;
        }
        if (p === "hip") out = 0.43;
        if (["palakpak", "halukipkip"].includes(p)) {
          forward = -1.35;
          out = -0.81 + (p === "palakpak" ? 0.26 * step : 0);
        }
        if (talk && i && (!p || p === "idle")) forward = -0.4 - 0.53 * voice;
        arm.rotation.order = "XZY";
        arm.rotation.x = forward;
        arm.rotation.z = a * out;
      }
    },
  };
}
function frame(cam, s, actors, ratio, t, u) {
  const k = u * u * (3 - 2 * u);
  cam.aspect = ratio;
  cam.fov = 44;
  cam.updateProjectionMatrix();
  if (
    ["aerial", "tanawin"].includes(s.cam) &&
    ["sky", "snow", "town", "plaza"].includes(s.set)
  ) {
    const orbit = s.move === "orbit",
      a = orbit ? (k - 0.5) * 0.96 : 0.19 - 0.34 * k;
    const d = orbit ? 26 : 32 - 16 * k;
    cam.fov = ratio < 1 ? 64 : 48;
    cam.updateProjectionMatrix();
    const height = s.set === "sky" ? 15 : 19;
    cam.position.set(
      Math.sin(a) * d,
      height - (orbit ? 3 : height * 0.6 * k),
      -9 + Math.cos(a) * d,
    );
    cam.lookAt(0, 1.1, -8);
    return;
  }
  const v = camera(s, k, actors, ratio);
  const target =
    actors.find((_, i) => s.chars[i].id === (s.on || s.talk)) || actors[0];
  const close = ["close", "mukha", "tagilid", "balikat"].includes(s.cam);
  if (close && target) {
    v.w *= target.height < 1.8 ? 0.82 : 1;
    v.y = target.height - 0.23;
  } else if (s.cam === "follow") {
    v.w = Math.max(2.49, ratio * 3.6);
    v.y = 1.66;
  } else if (s.cam !== "kamay") {
    v.w = Math.max(
      v.w,
      Math.max(...actors.map((a) => Math.abs(a.x)), 0) * 2 + 1.98,
      ratio * 3.72,
    );
    v.y = actors.length
      ? Math.max(...actors.map((a) => a.height)) * 0.675
      : 1.65;
    if (s.move === "taas" || s.move === "baba")
      v.y += (k - 0.5) * (s.move === "taas" ? 0.44 : -0.44);
  }
  if (["town", "sky", "snow"].includes(s.set) && s.cam !== "follow") {
    if (s.cam === "two" || s.cam === "grupo") v.angle += 0.18;
    if (s.cam === "medium" || s.cam === "low") v.angle += 0.31;
    if (close && s.cam !== "balikat") {
      v.angle -= 0.2;
      v.w *= 0.9;
    }
  }
  if (s.cam === "overhead") {
    v.tilt = 1.09;
    v.w = Math.max(v.w, 4.4);
  }
  if (s.move === "orbit") v.angle += (k - 0.5) * 1.34;
  const distance = v.w / (2 * ratio * Math.tan((cam.fov * Math.PI) / 360));
  const z =
    s.cam === "follow" ? -1.54 * (u - 0.5) : s.cam === "kamay" ? 0.64 : 0;
  cam.position.set(
    v.x + distance * Math.sin(v.angle) * Math.cos(v.tilt),
    v.y + distance * Math.sin(v.tilt),
    z + distance * Math.cos(v.angle) * Math.cos(v.tilt),
  );
  cam.lookAt(v.x, v.y, z);
}
export const town = { world, actor, frame };
