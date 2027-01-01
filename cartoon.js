import { camera, place, traits } from "./scene.js";
const ink = "#351d24",
  paper = "#fff8e5",
  brown = "#925039",
  gold = "#ffc659";
const tau = Math.PI * 2;
export function illustration() {
  let g;
  function paint(color, edge = ink, width = 3) {
    if (color) {
      g.fillStyle = color;
      g.fill();
    }
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = width;
      g.stroke();
    }
  }
  function oval(x, y, w, h, ...style) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, tau);
    paint(...style);
  }
  function rect(x, y, w, h, color, r = 0, edge = null, width = 2) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    paint(color, edge, width);
  }
  function path(d, ...style) {
    const p = new Path2D(d);
    const [color, edge = ink, width = 3] = style;
    if (color) {
      g.fillStyle = color;
      g.fill(p);
    }
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = width;
      g.stroke(p);
    }
  }
  function line(points, color, width = 2) {
    g.beginPath();
    for (let i = 0; i < points.length; i += 2)
      g.lineTo(points[i], points[i + 1]);
    paint(null, color, width);
  }
  function gradient(y, h, a, b) {
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    return grad;
  }
  function label(text, x, y, size, color) {
    g.fillStyle = color;
    g.font = "900 " + size + "px Arial";
    g.textAlign = "center";
    g.fillText(text, x, y);
  }
  function room(s, t) {
    const night = s.light === "gabi",
      home = s.set === "bahay" || s.set === "kusina",
      kitchen = s.set === "kusina";
    rect(
      -1500,
      -1400,
      3000,
      2400,
      gradient(
        -440,
        440,
        night ? "#092653" : s.light === "hapon" ? "#ff9564" : "#4ebff7",
        night ? "#68558c" : "#ffefb1",
      ),
    );
    if (night) {
      for (let i = 0; i < 90; i++)
        oval(
          ((i * 47) % 830) - 415,
          -465 + ((i * 83) % 300),
          1,
          1,
          paper,
          null,
        );
      oval(74, -324, 28, 28, "#ffffdd", null);
    }
    rect(
      -1500,
      -68,
      3000,
      1200,
      gradient(
        -68,
        340,
        home
          ? kitchen
            ? "#d9e8d0"
            : "#d88d47"
          : night
            ? "#505378"
            : "#9b8d78",
        home
          ? kitchen
            ? "#8eb3af"
            : "#8d422a"
          : night
            ? "#212642"
            : "#645966",
      ),
    );
    for (let i = -16; i <= 16; i++)
      line([i * 52, -68, i * 470, 880], "#28152d29", 1.2);
    for (let j = -37; j < 900; j += 47 + Math.abs(j) * 0.6)
      line([-1200, j, 1200, j], "#28152d22");
    if (home) {
      rect(
        -1300,
        -1300,
        2600,
        1232,
        gradient(
          -380,
          320,
          kitchen ? "#ffefa5" : "#e8ec9e",
          kitchen ? "#efd180" : "#f7ce80",
        ),
      );
      for (let i = -24; i <= 24; i++)
        line([i * 26, -700, i * 26, -68], "#9a532424", 1);
      rect(-1200, -128, 2400, 60, kitchen ? "#62ac83" : "#a35a2d");
      for (let i = -24; i <= 24; i++)
        rect(i * 35, -123, 32, 52, kitchen ? "#78c99e" : "#bd713d", 2);
      rect(-1200, -134, 2400, 10, brown);
      rect(-1200, -75, 2400, 7, "#753724");
      rect(-1200, -355, 2400, 10, brown);
      g.save();
      g.translate(-81, -309);
      rect(-78, -6, 156, 157, "#ae5b2a", 3);
      rect(
        -71,
        0,
        142,
        144,
        gradient(
          0,
          144,
          night ? "#143058" : "#4ac7fc",
          night ? "#605487" : "#fff7c5",
        ),
      );
      if (!night) {
        oval(23, 71, 51, 9, paper, null);
        oval(27, 62, 23, 13, paper, null);
      }
      for (let j = 0; j < 8; j++)
        oval(
          j * 19 - 65,
          142,
          16,
          18 + (j % 3) * 6,
          night ? "#184452" : "#86b956",
          null,
        );
      rect(-2, 0, 5, 144, paper);
      rect(-71, 77, 142, 5, paper);
      rect(-93, -12, 186, 6, brown, 3);
      for (const side of [-1, 1]) {
        g.save();
        g.scale(side, 1);
        path(
          "M48 -7 H84 L91 155 Q72 149 51 155 L64 91 Z",
          "#ee6040",
          "#9d3627",
          1.5,
        );
        line([61, -6, 70, 93, 64, 150], "#bb402e", 5);
        rect(61, 86, 26, 8, gold, 3);
        g.restore();
      }
      g.restore();
      if (kitchen) {
        for (let j = 0; j < 2; j++) {
          rect(49, -252 + j * 61, 231, 6, brown);
          for (let i = 0; i < 5; i++) {
            const x = 62 + i * 37,
              y = -279 + 61 * j;
            rect(
              x,
              y,
              24,
              27,
              [paper, "#ce4835", "#58a596", gold, "#e78a41"][(i + j) % 5],
              5,
            );
            rect(x, y - 4, 24, 6, brown, 2);
            rect(x + 3, y + 8, 18, 9, "#ffefda99", 2);
          }
        }
        rect(45, -146, 267, 13, "#905038", 4);
      } else {
        for (let j = 0; j < 2; j++) {
          const x = 42 + 82 * j;
          rect(x, -296, 69, 87, brown, 3);
          rect(x + 5, -291, 59, 77, paper);
          rect(x + 10, -286, 49, 67, j ? "#ffb187" : "#81c8ce");
          oval(x + 38, -266, 11, 11, "#ffe399", null);
          path(
            "M" + (x + 10) + " -219 l19 -29 7 9 9 -11 14 31Z",
            "#42866b",
            null,
          );
        }
        for (let j = 0; j < 7; j++) {
          g.save();
          g.translate(117, -133);
          g.rotate((j - 3) * 0.36);
          oval(0, -26, 8, 36, j % 2 ? "#29775b" : "#5aa545", null);
          g.restore();
        }
        rect(95, -140, 45, 52, "#cd5936", 9, brown);
        rect(90, -142, 55, 11, "#ec844a", 4, brown);
      }
    } else if (s.set === "terminal") {
      rect(-660, -282, 1320, 210, "#68758b");
      rect(-600, -246, 1200, 178, "#313a57");
      for (let i = -6; i <= 6; i++) {
        rect(i * 132 - 10, -260, 20, 192, "#b3b7be");
        rect(i * 132 + 13, -233, 85, 13, "#fff8bd", 4);
      }
      rect(-220, -314, 440, 62, "#313549", 4, "#c3a67e", 5);
      label("TERMINAL NG BUS", 0, -271, 38, "#fff5c3");
      if (!s.gamit.some((p) => p.id === "bus")) prop("bus", -58, -54, 0.9);
    } else if (s.set === "simbahan") {
      rect(-210, -302, 420, 238, "#f2c381");
      path("M-238 -300 L0 -411 L238 -300Z", "#b24e33", brown, 6);
      rect(-8, -482, 16, 85, brown);
      rect(-37, -455, 74, 15, brown);
      oval(0, -265, 28, 28, "#70a1be", paper, 6);
      prop("pinto", 0, -68, 0.87);
    } else {
      for (let j = 0; j < 5; j++)
        for (const side of [-1, 1]) {
          g.save();
          g.scale(side, 1);
          const x = 54 + 56 * j,
            y = -180 - 54 * j;
          rect(
            x,
            y,
            125,
            -y - 65 + 22 * j,
            ["#798b89", "#cf754c", "#3c8082", "#ab9446", "#6d7588"][j],
          );
          rect(x - 7, y, 148, 14, "#393143");
          rect(
            x + 16,
            y + 39,
            64,
            76,
            night ? "#fff3ab" : "#447398",
            1,
            "#6f4543",
            6,
          );
          rect(x + 46, y + 39, 4, 76, brown);
          rect(x + 16, y + 73, 64, 4, brown);
          g.restore();
        }
      path("M-370 -415 Q-80 -236 350 -391", null, ink, 2);
      for (let j = -6; j <= 6; j++) {
        g.save();
        g.translate(j * 44, -320 - j * j * 1.7);
        g.rotate(0.08 * Math.sin(t * 2 + j));
        path(
          "M-11 0 H10 L22 8 L15 18 L11 15 V42 H-11 V15 L-16 18 L-22 8Z",
          [gold, paper, "#f58b9c", "#7ac7be"][Math.abs(j) % 4],
          null,
        );
        g.restore();
      }
      if (s.set === "palengke" && !s.gamit.some((p) => p.id === "tindahan"))
        prop("tindahan", 0, -30, 1);
    }
    if (night) rect(-1400, -1400, 2800, 2400, "#20184944");
  }
  function prop(id, x, y, size = 1) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    if (id === "pinto") {
      rect(-68, -230, 136, 230, "#6a3525", 1, ink);
      rect(-57, -218, 114, 218, "#b76232", 2, brown);
      for (let i = 0; i < 2; i++)
        rect(-45, -208 + 103 * i, 90, 91, "#9e5029", 1, "#d99355", 4);
      oval(44, -104, 7, 7, gold);
    } else if (id === "bus") {
      for (const x of [-115, 115]) rect(x - 22, -58, 44, 58, ink, 10);
      rect(-156, -229, 312, 208, "#dc6245", 19, ink, 5);
      rect(-142, -221, 284, 121, "#283550", 11, ink);
      rect(-91, -217, 182, 39, "#171e2d", 3);
      label("LUCENA", 0, -187, 32, "#fff6af");
      rect(-131, -171, 262, 61, "#547086", 2);
      for (const x of [-108, 108]) oval(x, -59, 18, 18, "#fffad8", gold, 5);
      rect(-63, -78, 126, 44, ink, 5);
      for (let i = 0; i < 4; i++) rect(-59, -73 + 10 * i, 118, 4, "#94959c");
    } else if (id === "tindahan") {
      for (const x of [-172, 172]) rect(x, -254, 9, 254, brown);
      rect(-188, -92, 376, 92, "#bc743f", 2, brown);
      for (let i = -5; i <= 5; i++) {
        rect(i * 36 - 18, -271, 36, 53, i % 2 ? "#df5641" : paper, 7);
        oval(i * 34, -99, 16, 15, i % 2 ? "orange" : "#9db931", brown, 1);
      }
    } else if (["cake", "sako", "kaldero"].includes(id)) {
      oval(0, 0, 76, 12, brown);
      rect(-14, -102, 28, 98, brown);
      oval(0, -105, 96, 18, "#c27739", brown);
      if (id === "cake") {
        rect(-59, -150, 118, 48, "#fd92aa", 12, brown);
        oval(0, -148, 60, 13, paper, brown);
        for (let i = -1; i < 2; i++) {
          rect(i * 29 - 3, -171, 6, 23, "#d94761");
          oval(i * 29, -178, 4, 8, "#ffac18", null);
        }
      } else {
        rect(
          -52,
          -163,
          104,
          64,
          id === "sako" ? "#d19b57" : "#666677",
          21,
          ink,
        );
        oval(0, -162, 52, 10, paper);
      }
    } else if (id === "cellphone") {
      rect(-10, -30, 21, 42, ink, 4, ink);
      rect(-8, -26, 17, 29, "#55d7fa", 2);
    } else if (id === "martilyo") {
      g.rotate(-0.32);
      rect(-4, -49, 9, 64, "#c27537", 3, ink);
      rect(-19, -54, 39, 14, "#9ca2ac", 2, ink);
      label("J", 0, -27, 8, ink);
    } else if (id === "bayong") {
      oval(0, -2, 18, 19, null, brown, 5);
      path("M-33 0 H33 L26 44 H-26 Z", "#e2a249");
      for (let j = 1; j < 6; j++) line([-26, j * 7, 26, j * 7], brown, 2);
    } else if (id === "isda") {
      path("M-19 -9 L-37 -23 V3Z", "#6cabb1");
      oval(0, -10, 25, 14, "#a0d3d8");
      oval(14, -13, 3, 3, ink, null);
    } else {
      oval(0, -6, 29, 7, paper);
      oval(0, -13, 20, 9, gold, brown);
    }
    g.restore();
  }
  function person(c, def, s, t, u, level) {
    const { kid, old, girl, skin, shirt } = traits(def),
      f = c.face,
      p = c.pose;
    const laugh = f === "halakhak" || p === "tawa",
      happy = ["happy", "ngiti", "kilig", "kindat"].includes(f) || laugh;
    const sad = ["sad", "gutom", "iyak", "pagod", "nahihiya"].includes(f),
      shocked = f === "shock";
    const seated = p === "upo" || p === "luhod",
      sleep = p === "tulog",
      walking = p === "walk" || p === "takbo";
    const speed = p === "takbo" ? 13 : 7,
      beat = Math.sin(t * speed),
      step = walking ? beat : 0;
    const facing = place(c.at) > 0 ? -1 : 1,
      turn = place(c.at) === 0 ? 1 : facing * 5;
    const x =
      place(c.at) * 100 +
      (c.labas
        ? (c.labas === "kanan" ? 1 : -1) * u * u * 310
        : walking
          ? facing * 45 * (u - 0.5)
          : 0);
    const size = kid ? 0.77 : 1;
    const speaking = s.talk === c.id && level !== 0;
    const open = speaking ? (level ?? Math.abs(Math.sin(13 * t))) : 0;
    g.save();
    g.translate(x, 0);
    g.scale(size, size);
    oval(6, 0, sleep ? 145 : 61, 9, "#30172e44", null);
    if (sleep) {
      g.translate(128, -58);
      g.rotate(-Math.PI / 2);
    }
    const lift =
      (seated ? 43 : 0) -
      Math.abs(step) * 6 -
      (laugh ? Math.abs(beat) * 4 : 0) -
      2 * Math.sin(t * 2.7);
    for (const a of [-1, 1]) {
      const foot = a * 18 + step * a * 25 + (p === "upo" ? 28 : 0);
      const y = -6 - (walking ? Math.max(0, step * a * 22) : 0);
      const points = [
        a * 15,
        -59 + lift,
        a * 16 + 9 * Math.abs(step) + (seated ? 28 : 0),
        -32,
        foot,
        y,
      ];
      line(points, ink, 11);
      line(points, skin, 6);
      oval(foot + a * 3, y, 11, 5, "#b73534", ink, 2.5);
    }
    g.translate(0, lift);
    g.translate(0, -70);
    g.rotate(
      step * 0.085 + Math.sin(t * 2) * 0.022 + (p === "yuko" ? 0.13 : 0),
    );
    g.translate(0, 70);
    path(
      girl
        ? "M-26 -83 L-37 -36 H37 L26 -83 Z"
        : "M-30 -83 L-31 -44 H-4 L0 -56 L4 -44 H31 L30 -83 Z",
      girl ? "#814e93" : "#39628a",
    );
    line([-27, -48, -8, -48], "#92b9c5", 1.3);
    line([8, -48, 27, -48], "#92b9c5", 1.3);
    path("M-26 -142 Q0 -155 26 -142 L34 -72 Q0 -63 -34 -72 Z", shirt);
    if (girl) {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 5; j++)
          oval(
            -22 + j * 11 + (i % 2) * 3,
            -120 + i * 13,
            2.5,
            2.5,
            "#ffebac",
            null,
          );
    } else if (old) {
      line([-31, -76, 0, -72, 31, -76], gold, 2.4);
    } else if (!kid) {
      rect(-32, -77, 64, 9, brown, 1, ink);
      rect(-6, -78, 12, 10, gold, 1, ink);
      path(
        "M-23 -140 L0 -131 L-10 -113Z M23 -140 L0 -131 L10 -113Z",
        "#9db8d2",
        ink,
        2,
      );
      path("M-5 -124 H5 L8 -91 L0 -84 L-8 -91 Z", "#cd3b38", ink, 2);
      rect(11, -107, 15, 13, "#5880ad", 2, ink, 2);
    } else for (let j = 0; j < 4; j++) rect(-26, -117 + j * 12, 52, 5, gold);
    path("M-25 -135 Q-7 -113 27 -121 L25 -141Z", "#29121b44", null);
    g.save();
    g.translate(0, -192);
    g.rotate(
      (f === "duda" ? -0.12 : f === "isip" ? 0.12 : 0) +
        Math.sin(t * 2.3) * 0.044 +
        (speaking ? 0.04 * beat : 0),
    );
    if (girl) {
      if (kid) oval(-55, -14, 21, 33, ink);
      else rect(-66, -53, 132, 90, ink, 30);
    }
    for (const a of [-1, 1]) oval(a * 51, 6, 9, 12, skin);
    oval(0, 0, 55, 56, gradient(-40, 96, skin, "#ffad73"), ink, 4);
    if (old) {
      path("M-55 6 Q0 24 55 6 Q50 57 0 57 Q-48 56 -55 6Z", "#fff4dc", ink, 3);
      for (const a of [-1, 1])
        path(
          a === 1
            ? "M44 -29 L53 -31 L51 10 L43 8Z"
            : "M-44 -29 L-53 -31 L-51 10 L-43 8Z",
          paper,
          ink,
          2,
        );
      path(
        "M-51 -33 Q-37 -94 0 -92 Q39 -91 51 -33 Z",
        gradient(-91, 50, "#ffe28b", "#d18431"),
      );
      for (let i = -3; i <= 3; i++)
        line([i * 11, -65, i * 11 + 10, -50], "#b67537", 1);
      rect(-50, -52, 100, 12, "#cb3c36", 5, ink);
      oval(0, -36, 79, 10, "#f0ae45", ink, 4);
      oval(0, -39, 64, 4, "#ffdc79", null);
    } else if (kid && !girl) {
      path("M-56 -18 Q-53 -64 0 -61 Q48 -61 52 -20Z", "#488463");
      rect(-47, -28, 116, 12, "#87ae68", 6, ink);
      oval(0, -41, 9, 9, paper);
    } else {
      path(
        "M-52 9 Q-77 -65 0 -61 Q65 -62 53 1 L40 -26 Q24 -17 15 -29 Q6 -18 -4 -26 Q-19 -15 -42 -21 L-48 10Z",
        ink,
      );
      path("M-45 -30 Q-15 -63 28 -45 Q-13 -53 -45 -30Z", "#724246", null);
      if (girl)
        path("M-50 -30 Q-7 -79 45 -32", null, kid ? "#ff9080" : "#edc18d", 3);
    }
    g.translate(turn + Math.sin(t * 1.5) * 1.4, 0);
    for (const a of [-1, 1]) {
      g.save();
      g.translate(a * 21, -5);
      const closed =
        sleep ||
        f === "tulog" ||
        laugh ||
        (f === "kindat" && a === 1) ||
        (t + (a === 1 ? 0 : 0.01)) % 3.14 > 3;
      if (closed) path("M-10 1 Q0 -8 10 1", null, ink, 3.4);
      else {
        const r = shocked ? 13 : 10;
        oval(0, 0, r, r + 1, paper, ink, 2.7);
        oval(turn * 0.48, 1, shocked ? 3.5 : 5, shocked ? 4 : 6, ink, null);
        oval(turn * 0.48 + 1, -1, 1.7, 1.7, "white", null);
        if (girl)
          for (let j = 0; j < 3; j++)
            line(
              [a * (4 + j * 3), -8 + j * 2, a * (7 + j * 3), -13 + j * 2],
              ink,
              1.8,
            );
      }
      if (f === "iyak")
        oval(1, 13 + ((t * 34) % 23), 3.8, 7, "#80dfff", "#295875", 1);
      g.translate(0, -16 + (f === "duda" ? a * 4 : 0));
      g.rotate(a * (sad ? 0.32 : f === "duda" ? -0.22 : 0));
      path("M-9 0 Q0 -5 9 0", null, old ? paper : ink, old ? 5 : 3);
      g.restore();
      if (!old) oval(34 * a, 12, 7, 3, "#df634b88", null);
    }
    path("M-5 7 Q0 13 5 7", null, ink, 2);
    g.translate(0, old ? 27 : 23);
    if (open > 0.11 || shocked || laugh) {
      const h = shocked ? 10 : 5 + open * 8 + (laugh ? 5 : 0);
      oval(0, 0, shocked ? 7 : 11, h, "#651e29", ink, 2.7);
      oval(0, h * 0.46, shocked ? 4 : 7, h * 0.33, "#ff7779", null);
      if (happy) rect(-7, -h * 0.68, 14, 4, paper, 2);
    } else
      path(
        happy
          ? "M-12 -3 Q0 11 12 -3"
          : sad || f === "duda"
            ? "M-12 3 Q0 -7 12 3"
            : "M-8 0 H8",
        null,
        ink,
        3.2,
      );
    g.restore();
    for (const a of [-1, 1]) {
      const holding = !!c.hold && a === facing;
      let hand = [a * (42 + step * 18), -76 + beat * 3],
        elbow = [a * 42, -107];
      if (holding || (p === "hold" && a === facing)) {
        hand = [a * 55, -109 - 7 * beat];
        elbow = [a * 41, -92];
      }
      if (p === "point" && a === facing) hand = [a * 81, -137 - 5 * beat];
      if (p === "hip" || (!holding && p === "telepono"))
        ((hand = [a * 27, -94]), (elbow = [a * 54, -108]));
      if (p === "halukipkip")
        ((hand = [-a * 23, -103 + a * 5]), (elbow = [a * 38, -91]));
      if (["think", "kain", "kamot", "telepono"].includes(p) && a === facing) {
        hand =
          p === "kamot"
            ? [a * 50, -216 + beat * 5]
            : p === "telepono"
              ? [a * 55, -176]
              : [a * 10, -154 + (p === "kain" ? beat * 13 : 0)];
        elbow = [a * 55, -123];
      }
      if (p === "cheer" || (p === "wave" && a === 1))
        ((hand = [a * (68 + beat * 11), -193]), (elbow = [a * 66, -143]));
      if (p === "palakpak")
        ((hand = [a * (6 + Math.abs(beat) * 15), -119]),
          (elbow = [a * 43, -92]));
      if (p === "iyak")
        ((hand = [a * 23, -185 + beat * 4]), (elbow = [a * 50, -135]));
      if (speaking && p === "idle" && a === facing) {
        hand = [a * 64, -116 + beat * 8];
        elbow = [a * 43, -99];
      }
      const points = [a * 25, -131, ...elbow, ...hand];
      line(points, ink, 12);
      line(points, skin, 7);
      if (!old) {
        line(
          [a * 25, -131, (a * 25 + elbow[0]) / 2, (-131 + elbow[1]) / 2],
          ink,
          20,
        );
        line(
          [a * 25, -131, (a * 25 + elbow[0]) / 2, (-131 + elbow[1]) / 2],
          shirt,
          15,
        );
      }
      if (holding)
        prop(c.hold, hand[0], hand[1] - (c.hold === "isda" ? 6 : 0), 0.87);
      oval(...hand, 7, 6, skin, ink, 2.5);
      if (p === "point" && a === facing) {
        line([...hand, hand[0] + a * 13, hand[1] - 3], ink, 7);
        line([...hand, hand[0] + a * 13, hand[1] - 3], skin, 3);
      }
    }
    g.restore();
  }
  return (ctx, s, cast, t, u, level) => {
    g = ctx;
    const { width: w, height: h } = g.canvas;
    const actors = s.chars.map((c) => ({
      x: place(c.at),
      height:
        (traits(cast[c.id]).kid ? 0.77 : 1) *
        (["upo", "luhod"].includes(c.pose)
          ? 1.49
          : c.pose === "tulog"
            ? 0.6
            : 1.92),
    }));
    const v = camera(s, u * u * (3 - 2 * u), actors, w / h);
    if (s.cam === "kamay") {
      v.x = place(s.chars[0]?.at) + (place(s.chars[0]?.at) > 0 ? -0.27 : 0.27);
      v.y = 1.47;
      v.w = Math.max(2.06, v.w);
    }
    if (s.cam === "malayo" && actors.length === 1) v.w *= 0.8;
    if ((s.cam === "close" || s.cam === "mukha") && actors.length === 1)
      v.y += 0.095;
    const zoom = w / (100 * v.w);
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.translate(w / 2, h / 2);
    g.scale(zoom, zoom);
    g.rotate(s.cam === "tagilid" ? 0.12 : s.cam === "gilid" ? -0.065 : 0);
    g.save();
    g.translate(-v.x * 55, v.y * 95);
    room(s, t);
    g.restore();
    g.translate(-v.x * 100, v.y * 100);
    const props = (front) =>
      s.gamit.forEach((o) => {
        const [x = 0, y = 0, z = 0] = Array.isArray(o.at) ? o.at : [];
        if ((z > 0 && s.cam !== "kamay") === front)
          prop(o.id, x * 100, -y * 100 + z * 22, o.laki ?? 1);
      });
    props(false);
    s.chars.forEach((c) => person(c, cast[c.id], s, t, u, level));
    props(true);
    g.restore();
  };
}
