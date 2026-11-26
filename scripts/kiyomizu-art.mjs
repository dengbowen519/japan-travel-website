import { glow, linear, rng, svg } from "./place-art.mjs";

const f = (value) => Number(value.toFixed(1));
const pt = (x, y) => f(x) + " " + f(y);
const poly = (points) => points.map(([x, y]) => f(x) + "," + f(y)).join(" ");

// 2-point perspective camera looking NW-W from Okunoin across Mt. Otowa valley.
// u: East -> West along South front; v: South -> North along East flank; w: elevation above stage deck.
const CAM_CX = 480;
const CAM_CY = 278;
const CAM_F = 940;
const YAW = (38 * Math.PI) / 180;
const COS_Y = Math.cos(YAW);
const SIN_Y = Math.sin(YAW);
const ANCHOR_X = 1.6;
const ANCHOR_Y = -1.9;
const ANCHOR_Z = 50;

function worldPos(u, v, w) {
  return [
    ANCHOR_X - u * COS_Y + v * SIN_Y,
    ANCHOR_Y + w,
    ANCHOR_Z + u * SIN_Y + v * COS_Y
  ];
}

function persp(u, v, w) {
  const [X, Y, Z] = worldPos(u, v, w);
  const s = CAM_F / Z;
  return [CAM_CX + s * X, CAM_CY - s * Y];
}

function perspScale(u, v) {
  const [, , Z] = worldPos(u, v, 0);
  return CAM_F / Z;
}

function quadMid(p0, pm, p2) {
  return [2 * pm[0] - 0.5 * (p0[0] + p2[0]), 2 * pm[1] - 0.5 * (p0[1] + p2[1])];
}

function buildDistance() {
  const random = rng(48219);
  const defs =
    linear(
      "sunset-sky",
      [
        [0, "#1c2d3e"],
        [0.25, "#364b60"],
        [0.5, "#865f67"],
        [0.74, "#d6845b"],
        [0.9, "#f0b467"],
        [1, "#fad48a"]
      ],
      'x2=".18" y2="1"'
    ) +
    glow("sun-corona", "#ffefc4", 0.78) +
    glow("sunset-wash", "#ffba66", 0.68) +
    linear("ridge-far", [[0, "#645a6e"], [0.6, "#7c656d"], [1, "#97736a"]], 'x2=".8" y2="1"') +
    linear("ridge-mid", [[0, "#474156"], [0.6, "#5a4857"], [1, "#6d4f54"]], 'x2=".7" y2="1"') +
    linear("ridge-low", [[0, "#332c3d"], [1, "#483641"]], 'x2=".6" y2="1"') +
    linear("valley-haze", [
      [0, "#f5be79", 0],
      [0.48, "#f7c47d", 0.44],
      [1, "#cc8658", 0.14]
    ]) +
    linear("tower-body", [[0, "#ffd89c"], [0.36, "#785f6b"], [1, "#43384a"]], 'x2="1" y2="0"');

  // Wispy twilight cloud streaks catching warm sunset undersides
  const clouds = [
    "M12 118q86-10 174 2t146-6q-72 13-162 9T12 118Z",
    "M164 148q112-12 224 4t134-5q-88 12-186 7T164 148Z",
    "M32 184q92-7 195 2t112-3q-80 10-168 6T32 184Z",
    "M385 96q125-9 262 3t138-6q-105 11-225 6T385 96Z",
    "M590 132q120-8 255 4t115-3q-95 10-210 5T590 132Z"
  ]
    .map((d, i) => `<path d="${d}" fill="${i % 2 ? "#f4b97c" : "#d98f70"}" opacity="${i < 3 ? 0.34 : 0.22}"/>`)
    .join("");

  // Layered hazy Nishiyama mountain ridges
  const ridgePath = (yBase, amp, freqA, freqB, phase) => {
    const pts = [];
    for (let x = 0; x <= 960; x += 48) {
      const u = x / 960;
      const dip =
        Math.sin(u * Math.PI * freqA + phase) * amp +
        Math.cos(u * Math.PI * freqB + phase * 1.4) * (amp * 0.45);
      const slope = u < 0.35 ? 0 : (u - 0.35) * 18;
      pts.push([x, f(yBase + dip + slope + (random() - 0.5) * 5)]);
    }
    const curves = pts
      .slice(0, -1)
      .map(([x, y], i) => {
        const [nx, ny] = pts[i + 1];
        return `Q${x} ${y} ${f((x + nx) * 0.5)} ${f((y + ny) * 0.5)}`;
      })
      .join("");
    return `M0 ${pts[0][1]}${curves}L960 ${pts[pts.length - 1][1]}V600H0Z`;
  };

  // Delicate distant Kyoto Tower silhouette on the far left horizon, framed against golden sunset glow
  const tx = 104;
  const tyBase = 286;
  const kyotoTower =
    `<g opacity=".9">` +
    `<path d="M${tx - 15} ${tyBase}V${tyBase - 11}h30v11Z" fill="#4f4050"/>` +
    `<path d="M${tx - 8} ${tyBase - 11}Q${tx - 3.5} ${tyBase - 34} ${tx - 3} ${tyBase - 50}h6Q${tx + 3.5} ${tyBase - 34} ${tx + 8} ${tyBase - 11}Z" fill="url(#tower-body)"/>` +
    `<rect x="${tx - 6.8}" y="${tyBase - 55}" width="13.6" height="5" rx="1.4" fill="#4e3e50"/>` +
    `<rect x="${tx - 5.6}" y="${tyBase - 53.5}" width="11.2" height="2" fill="#ffe5ad" opacity=".82"/>` +
    `<path d="M${tx - 2.6} ${tyBase - 55}L${tx - 1.1} ${tyBase - 68}h2.2L${tx + 2.6} ${tyBase - 55}Z" fill="#634f5e"/>` +
    `<path d="M${tx} ${tyBase - 68}V${tyBase - 83}" stroke="#7b5e68" stroke-width="1.35" stroke-linecap="round"/>` +
    `<circle cx="${tx}" cy="${tyBase - 83}" r="1.4" fill="#ffa166"/>` +
    `</g>`;

  // Subtle Kyoto basin silhouette
  let basin = "";
  for (let x = 0; x < 380; x += 14) {
    const h = Math.round(4 + random() * 10);
    const w = Math.round(8 + random() * 8);
    basin += `<rect x="${x}" y="${288 - h}" width="${w}" height="${h + 12}" fill="#4d3b46" opacity=".44"/>`;
  }

  const body =
    `<rect width="960" height="600" fill="url(#sunset-sky)"/>` +
    `<ellipse cx="176" cy="228" rx="300" ry="192" fill="url(#sunset-wash)"/>` +
    `<ellipse cx="176" cy="228" rx="74" ry="60" fill="url(#sun-corona)"/>` +
    `<circle cx="176" cy="228" r="15" fill="#fff7dc" opacity=".76"/>` +
    clouds +
    `<path d="${ridgePath(246, 15, 2.2, 5.1, 0.5)}" fill="url(#ridge-far)" opacity=".72"/>` +
    `<path d="${ridgePath(264, 14, 1.9, 4.4, 2.1)}" fill="url(#ridge-mid)" opacity=".86"/>` +
    basin +
    kyotoTower +
    `<path d="${ridgePath(286, 11, 2.4, 5.6, 3.7)}" fill="url(#ridge-low)" opacity=".84"/>` +
    `<rect x="0" y="246" width="960" height="145" fill="url(#valley-haze)"/>`;

  return svg(defs, body);
}

function buildMidground() {
  const random = rng(61834);
  const defs =
    linear("otowa-back", [[0, "#37422a"], [0.55, "#223222"], [1, "#162118"]]) +
    linear("valley-far", [[0, "#862d20"], [0.48, "#60201a"], [1, "#351916"]]) +
    linear("valley-mid", [[0, "#5c1d19"], [0.52, "#391815"], [1, "#1f1312"]]) +
    linear("valley-deep", [[0, "#371514"], [1, "#18100f"]]) +
    linear("mist-ribbon", [
      [0, "#ffd48d", 0],
      [0.45, "#f5b86e", 0.42],
      [1, "#e59756", 0]
    ]) +
    // Organic tufted broadleaf autumn tree crown (no repetitive mushroom cap stroke)
    '<g id="maple-crown">' +
    '<path d="M-28 7q-7-8 2-14 3-11 14-12 6-10 17-7 11-7 20 3 11-3 15 8 9 7 1 13-10 6-24 4-15 6-27 1-14 4-18-2Z"/>' +
    '<path d="M-16-4q8-10 20-7 9-6 18 3-11-1-19 2-9 4-19 2Z" fill="#ffdca0" opacity=".18"/>' +
    "</g>" +
    // Finer textured maple leafy cluster
    '<g id="maple-tuft">' +
    '<path d="M-18 4l6-9-4-6 9 1 5-9 6 7 10-4-3 8 8 6-9 4 2 8-10-3-7 6-4-7-10 2Z"/>' +
    "</g>" +
    // Feathered cedar / hinoki evergreen spire
    '<g id="cedar-top">' +
    '<path d="M0-34 9-14 5-15 14 2 7 1 16 19H-16l9-18-7 1 9-17-4 1Z"/>' +
    "</g>";

  const autumnRich = ["#8c1c1a", "#aa2a1d", "#c84420", "#db6224", "#e58a2e", "#e7ae3e", "#6e1717"];
  const autumnWarm = ["#b5301f", "#d65122", "#e47c2a", "#ebb13d", "#96201c"];
  const cedarPalette = ["#182c1f", "#223926", "#2c462e"];

  const scatterCanopy = (x0, x1, yFn, spreadY, count, scMin, scMax, palette, cedarChance = 0.18, tuftChance = 0.35) => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const u = random();
      const x = f(x0 + (x1 - x0) * u);
      const y = f(yFn(u) + (random() - 0.5) * spreadY);
      const sc = f(scMin + random() * (scMax - scMin));
      const r = random();
      if (r < cedarChance) {
        const c = cedarPalette[i % cedarPalette.length];
        out.push(`<use href="#cedar-top" transform="translate(${x} ${y}) scale(${sc})" fill="${c}" opacity="${f(0.84 + random() * 0.16)}"/>`);
      } else if (r < cedarChance + tuftChance) {
        const c = palette[(i + Math.floor(random() * 3)) % palette.length];
        out.push(
          `<use href="#maple-tuft" transform="translate(${x} ${y}) rotate(${Math.round(random() * 60 - 30)}) scale(${f(sc * 0.85)})" fill="${c}" opacity="${f(0.82 + random() * 0.16)}"/>`
        );
      } else {
        const c = palette[(i + Math.floor(random() * 3)) % palette.length];
        out.push(
          `<use href="#maple-crown" transform="translate(${x} ${y}) rotate(${Math.round((random() - 0.5) * 24)}) scale(${sc})" fill="${c}" opacity="${f(0.84 + random() * 0.15)}"/>`
        );
      }
    }
    return out.join("");
  };

  // Sculpted continuous hillside woodland silhouette + crisp autumn crowns behind Main Hall East side
  const upperOtowa =
    `<path d="M480 256Q615 192 758 152Q865 130 960 124V395H480Z" fill="url(#otowa-back)"/>` +
    scatterCanopy(515, 955, (u) => 222 - u * 74, 34, 42, 0.56, 1.04, autumnWarm, 0.24, 0.38) +
    // Glowing sunlit saffron & crimson maple ridge directly behind East gable & East Wing for clean roof contrast
    scatterCanopy(640, 950, (u) => 246 - u * 60, 26, 30, 0.52, 0.92, autumnWarm, 0.08, 0.45);

  // Far descending Otowa slope (leaving left Kyoto horizon & Kyoto Tower cleanly open above y=360)
  const farValley =
    `<path d="M0 374Q115 390 245 362Q410 326 600 302Q785 274 960 256V600H0Z" fill="url(#valley-far)"/>` +
    scatterCanopy(0, 960, (u) => 388 - u * 96 + Math.sin(u * 4.5) * 16, 32, 74, 0.48, 0.95, autumnRich, 0.16, 0.42);

  // Valley mist ribbon separating far slope and foreground ravine
  const valleyMist =
    `<ellipse cx="220" cy="402" rx="280" ry="60" fill="url(#mist-ribbon)"/>` +
    `<ellipse cx="645" cy="364" rx="240" ry="50" fill="url(#mist-ribbon)" opacity=".7"/>`;

  // Mid-slope autumn woodland carpet descending under the cantilevered stage
  const midValley =
    `<path d="M0 426Q195 442 385 412Q605 370 960 342V600H0Z" fill="url(#valley-mid)"/>` +
    scatterCanopy(8, 955, (u) => 444 - u * 82 + Math.cos(u * 5) * 14, 38, 94, 0.62, 1.18, autumnRich, 0.18, 0.38);

  // Deep ravine foreground carpet filling the bottom valley sea cleanly
  const deepValley =
    `<path d="M0 492Q230 508 450 478Q710 436 960 420V600H0Z" fill="url(#valley-deep)"/>` +
    scatterCanopy(0, 960, (u) => 518 - u * 68 + Math.sin(u * 6) * 12, 42, 86, 0.72, 1.35, autumnRich, 0.2, 0.36) +
    scatterCanopy(0, 960, (u) => 578 - u * 52, 34, 72, 0.85, 1.48, autumnRich, 0.24, 0.32);

  return svg(defs, upperOtowa + farValley + valleyMist + midValley + deepValley);
}

function buildSubjectAndReflection() {
  const random = rng(88205);
  const defs =
    linear("roof-south", [[0, "#9b6641"], [0.22, "#744930"], [0.56, "#492c20"], [0.88, "#2b1a15"], [1, "#211411"]], 'x2=".95" y2=".3"') +
    linear("roof-kouhai", [[0, "#8f5d3b"], [0.34, "#5c3927"], [0.85, "#2c1b15"], [1, "#201311"]], 'x2=".95" y2=".25"') +
    linear("roof-east", [[0, "#3b261e"], [0.55, "#261814"], [1, "#18100f"]], 'x2="1" y2=".3"') +
    linear("stage-deck", [[0, "#e2a262"], [0.42, "#b57642"], [1, "#7b4b2b"]], 'x2="1" y2=".2"') +
    linear("pillar-front", [[0, "#eeae66"], [0.28, "#aa6b3b"], [0.58, "#4c2d21"], [1, "#241613"]], 'x2="1" y2="0"') +
    linear("pillar-shadow", [[0, "#513124"], [0.55, "#2d1b16"], [1, "#19100f"]], 'x2="1" y2="0"') +
    linear("beam-lit", [[0, "#d49051"], [0.5, "#875130"], [1, "#41261c"]], 'x2="0" y2="1"') +
    linear("beam-dark", [[0, "#4c2e22"], [0.6, "#2c1a16"], [1, "#1c110f"]], 'x2="0" y2="1"') +
    linear("plaster-lit", [[0, "#e4cda5"], [0.55, "#bc9c7b"], [1, "#7a6050"]], 'x2="1" y2="0"') +
    linear("roof-spec", [[0, "#ffffff", 0.78], [0.28, "#ffffff", 0.48], [0.58, "#ffffff", 0.14], [0.82, "#ffffff", 0]], 'x2=".92" y2=".28"') +
    glow("lantern-warm", "#ffd675", 0.92) +
    '<g id="cliff-bush">' +
    '<path d="M-24 6q-8-9 4-14 4-10 15-10 12-5 20 4 13-2 15 9 8 7-3 13-11 5-25 3-15 4-26-5Z"/>' +
    "</g>";

  const bodies = [];
  const specs = [];
  const pushBody = (str) => bodies.push(str);
  const pushSpec = (str) => specs.push(str);

  // Helper to draw a perspective 3D timber pillar from wTop down to wBot
  const drawPillar = (u, v, wTop, wBot, halfW, mode = "lit") => {
    const [xt, yt] = persp(u, v, wTop);
    const [xb, yb] = persp(u, v, wBot);
    const scT = perspScale(u, v);
    const rw = halfW * scT;
    const fill = mode === "lit" ? "url(#pillar-front)" : "url(#pillar-shadow)";
    pushBody(
      `<polygon points="${poly([
        [xt - rw, yt],
        [xt + rw, yt],
        [xb + rw * 1.04, yb],
        [xb - rw * 1.04, yb]
      ])}" fill="${fill}"/>`
    );
    if (mode !== "deep") {
      pushBody(
        `<polygon points="${poly([
          [xt - rw, yt],
          [xt + rw, yt],
          [xt + rw, yt + 14],
          [xt - rw, yt + 8]
        ])}" fill="#1a0e0c" opacity=".64"/>`
      );
    }
    if (mode === "lit") {
      pushSpec(
        `<polygon points="${poly([
          [xt - rw * 0.92, yt + 3],
          [xt - rw * 0.16, yt + 3],
          [xb - rw * 0.14, yb - 4],
          [xb - rw * 0.94, yb - 4]
        ])}" fill="white" opacity=".78"/>`
      );
    }
  };

  // Helper to draw horizontal tie-beam (貫) between two 3D points
  const drawBeam = (u0, v0, u1, v1, w, halfH, lit = true, withSpec = false) => {
    const p0 = persp(u0, v0, w);
    const p1 = persp(u1, v1, w);
    const h0 = halfH * perspScale(u0, v0);
    const h1 = halfH * perspScale(u1, v1);
    pushBody(
      `<polygon points="${poly([
        [p0[0], p0[1] - h0],
        [p1[0], p1[1] - h1],
        [p1[0], p1[1] + h1],
        [p0[0], p0[1] + h0]
      ])}" fill="${lit ? "url(#beam-lit)" : "url(#beam-dark)"}" stroke="#1a0e0c" stroke-width=".65"/>`
    );
    if (lit) {
      pushBody(
        `<path d="M${pt(p0[0], p0[1] - h0)}L${pt(p1[0], p1[1] - h1)}" stroke="#f2b26b" stroke-width="${f(Math.max(0.8, h0 * 0.42))}" opacity=".7"/>`
      );
      if (withSpec) {
        pushSpec(
          `<path d="M${pt(p0[0], p0[1] - h0 * 0.7)}L${pt(p1[0], p1[1] - h1 * 0.7)}" stroke="white" stroke-width="${f(Math.max(1.2, h0 * 0.75))}" opacity=".52"/>`
        );
      }
    }
  };

  // 1. INTERIOR & REAR KAKEZUKURI PILLARS + CROSS-BRACES (deep warm shadow relief)
  const uBays = [0.2, 3.5, 6.8, 10.1, 13.4, 16.7, 19.8];
  const vBays = [0.2, 3.4, 6.6, 9.8];
  const beamTiers = [-1.7, -4.1, -6.6, -9.1];

  for (const v of [6.6, 3.4]) {
    for (const w of beamTiers) {
      drawBeam(-0.2, v, 20.1, v, w, 0.24, false, false);
    }
    for (let i = 0; i < uBays.length; i++) {
      const u = uBays[i];
      drawPillar(u, v, 0, -11.4, 0.34, "deep");
      if (i < uBays.length - 1 && i % 2 === (v > 5 ? 0 : 1)) {
        const pA = persp(u, v, -1.7);
        const pB = persp(uBays[i + 1], v, -6.6);
        const pC = persp(u, v, -6.6);
        const pD = persp(uBays[i + 1], v, -1.7);
        pushBody(
          `<path d="M${pt(...pA)}L${pt(...pB)}M${pt(...pC)}L${pt(...pD)}" stroke="#261613" stroke-width="3.6" opacity=".88"/>`
        );
      }
    }
  }

  for (const u of [3.5, 10.1]) {
    for (const w of beamTiers) {
      drawBeam(u, 0.2, u, 9.8, w, 0.22, false, false);
    }
  }

  // 2. EAST PERIMETER KAKEZUKURI PILLARS & EAST TIE-BEAMS (u = 0.2)
  for (const v of vBays.slice(1)) {
    drawPillar(0.2, v, 0, -10.8, 0.38, "shadow");
  }
  for (let i = 0; i < vBays.length - 1; i++) {
    const pA = persp(0.2, vBays[i], -1.7);
    const pB = persp(0.2, vBays[i + 1], -6.6);
    const pC = persp(0.2, vBays[i], -6.6);
    const pD = persp(0.2, vBays[i + 1], -1.7);
    pushBody(
      `<path d="M${pt(...pA)}L${pt(...pB)}M${pt(...pC)}L${pt(...pD)}" stroke="#2c1a16" stroke-width="3.8" opacity=".92"/>`
    );
  }
  for (const w of beamTiers) {
    drawBeam(0.2, -0.4, 0.2, 10.2, w, 0.27, false, false);
  }

  // 3. FRONT SOUTH PERIMETER KAKEZUKURI PILLARS, CROSS-BRACES & NUKI TIE-BEAMS
  for (let i = 0; i < uBays.length - 1; i++) {
    const uA = uBays[i];
    const uB = uBays[i + 1];
    const pA = persp(uA, 0.2, -1.7);
    const pB = persp(uB, 0.2, -6.6);
    const pC = persp(uA, 0.2, -6.6);
    const pD = persp(uB, 0.2, -1.7);
    pushBody(
      `<path d="M${pt(...pA)}L${pt(...pB)}M${pt(...pC)}L${pt(...pD)}" stroke="#42261c" stroke-width="4.2" opacity=".92"/>` +
        `<path d="M${pt(...pA)}L${pt(...pB)}" stroke="#a96939" stroke-width="1.2" opacity=".46"/>`
    );
  }
  for (const u of uBays) {
    drawPillar(u, 0.2, 0, -11.6, 0.44, "lit");
  }
  for (const w of beamTiers) {
    drawBeam(-0.55, 0.2, 20.55, 0.2, w, 0.3, true, w > -7.5);
  }
  for (const u of uBays) {
    for (const w of beamTiers) {
      const [px, py] = persp(u, 0.05, w);
      pushBody(`<rect x="${f(px - 2.2)}" y="${f(py - 2.2)}" width="4.4" height="4.4" fill="#1b0f0d"/>`);
    }
  }

  // 4. LOWER CLIFFSIDE AUTUMN FOLIAGE CLUSTERS OVERLAPPING BASE OF PILLARS
  const cliffColors = ["#8f1d1a", "#b4321f", "#d65a24", "#e48c30", "#1c3322", "#28422b"];
  for (let i = 0; i < 26; i++) {
    const cx = f(244 + i * 16 + (random() - 0.5) * 14);
    const slopeOffset = i < 6 ? -16 : i > 18 ? -20 : 12;
    const cy = f(478 + slopeOffset + Math.sin(i * 0.7) * 18);
    const sc = f(0.68 + random() * 0.64);
    const col = cliffColors[i % cliffColors.length];
    pushBody(
      `<use href="#cliff-bush" transform="translate(${cx} ${cy}) rotate(${Math.round((random() - 0.5) * 26)}) scale(${sc})" fill="${col}" opacity=".94"/>`
    );
  }

  // 5. CANTILEVERED WOODEN STAGE DECK (清水の舞台) & HEAVY UNDER-DECK JOISTS (腕木)
  const deckCorners = [
    persp(-0.2, -0.2, 0),
    persp(20.2, -0.2, 0),
    persp(20.2, 10.2, 0),
    persp(-0.2, 10.2, 0)
  ];
  const deckLowerFront = [
    persp(-0.2, -0.2, 0),
    persp(20.2, -0.2, 0),
    persp(20.2, -0.2, -0.78),
    persp(-0.2, -0.2, -0.78)
  ];
  const deckLowerEast = [
    persp(-0.2, -0.2, 0),
    persp(-0.2, 10.2, 0),
    persp(-0.2, 10.2, -0.78),
    persp(-0.2, -0.2, -0.78)
  ];
  for (let u = 0.6; u <= 19.6; u += 1.6) {
    const pA = persp(u, -0.56, -0.44);
    const pB = persp(u, 0.3, -0.44);
    pushBody(`<path d="M${pt(...pA)}L${pt(...pB)}" stroke="#291611" stroke-width="5.2" stroke-linecap="square"/>`);
  }
  pushBody(`<polygon points="${poly(deckLowerFront)}" fill="#5a3423" stroke="#1e110e" stroke-width="1"/>`);
  pushBody(`<polygon points="${poly(deckLowerEast)}" fill="#2b1915" stroke="#160d0b" stroke-width="1"/>`);
  pushBody(`<polygon points="${poly(deckCorners)}" fill="url(#stage-deck)" stroke="#5c3621" stroke-width="1.1"/>`);

  const plankLines = [];
  for (let i = 1; i < 8; i++) {
    const v = i * 1.25;
    plankLines.push(`M${pt(...persp(0, v, 0))}L${pt(...persp(20, v, 0))}`);
  }
  for (let i = 1; i < 12; i++) {
    const u = i * 1.65;
    plankLines.push(`M${pt(...persp(u, 0, 0))}L${pt(...persp(u, 10, 0))}`);
  }
  pushBody(`<path d="${plankLines.join("")}" stroke="#59331f" stroke-width=".8" opacity=".36"/>`);

  pushSpec(
    `<polygon points="${poly([
      persp(0.6, 0.1, 0),
      persp(19.8, 0.1, 0),
      persp(19.8, 7.5, 0),
      persp(0.6, 7.5, 0)
    ])}" fill="white" opacity=".68"/>`
  );

  // 6. MAIN HALL GALLERY FACADE (本堂) & ARCHITECTURALLY DETAILED EAST WING (東翼廊)
  // East Wing body (steps east along u = -4.2..-12.8, v = 6.8..18)
  pushBody(
    `<polygon points="${poly([
      persp(-4.2, 6.8, 0.2),
      persp(-12.6, 6.8, 0.2),
      persp(-12.6, 6.8, 4.4),
      persp(-4.2, 6.8, 4.4)
    ])}" fill="#2b1914"/>` +
      `<polygon points="${poly([
        persp(-12.6, 6.8, 0.2),
        persp(-12.6, 17.5, 0.2),
        persp(-12.6, 17.5, 4.4),
        persp(-12.6, 6.8, 4.4)
      ])}" fill="#1f120f"/>`
  );
  // East Wing lattice shutters, plaster frieze & gallery colonnade
  for (let u = -4.6; u >= -11.4; u -= 2.6) {
    const uNext = u - 2.1;
    pushBody(
      `<polygon points="${poly([
        persp(u, 6.75, 0.9),
        persp(uNext, 6.75, 0.9),
        persp(uNext, 6.75, 2.9),
        persp(u, 6.75, 2.9)
      ])}" fill="#41271e" stroke="#180d0b" stroke-width=".8"/>` +
        `<polygon points="${poly([
          persp(u, 6.75, 3.05),
          persp(uNext, 6.75, 3.05),
          persp(uNext, 6.75, 3.85),
          persp(u, 6.75, 3.85)
        ])}" fill="#9e826a" opacity=".76"/>`
    );
  }
  for (let u = -4.5; u >= -12.4; u -= 2.55) {
    const pT = persp(u, 6.5, 4.2);
    const pB = persp(u, 6.5, 0.1);
    pushBody(`<path d="M${pt(...pT)}L${pt(...pB)}" stroke="#5c3726" stroke-width="4.2"/>`);
  }
  pushBody(
    `<path d="M${pt(...persp(-4.0, 6.4, 1.1))}L${pt(...persp(-12.7, 6.4, 1.1))}" stroke="#a66a3c" stroke-width="2.6"/>`
  );

  // East Wing cypress roof with ridge highlight
  const ewRidgeA = persp(-3.8, 12.2, 8.8);
  const ewRidgeB = persp(-11.2, 12.2, 8.8);
  const ewEaveFL = persp(-3.5, 5.2, 4.1);
  const ewEaveFR = persp(-13.8, 5.2, 4.1);
  const ewEaveBR = persp(-13.8, 19.2, 4.1);
  pushBody(
    `<polygon points="${poly([ewRidgeA, ewRidgeB, ewEaveFR, ewEaveFL])}" fill="url(#roof-south)" stroke="#1e1310" stroke-width="1"/>` +
      `<polygon points="${poly([ewRidgeB, ewEaveBR, ewEaveFR])}" fill="url(#roof-east)" stroke="#1a100e" stroke-width="1"/>` +
      `<path d="M${pt(...ewRidgeA)}L${pt(...ewRidgeB)}L${pt(...ewEaveFR)}" fill="none" stroke="#c88d50" stroke-width="1.8" opacity=".78"/>`
  );

  // Main Hall Body (u = -4.2..22.8, v = 9.8..27.5, w = 0..5.6)
  pushBody(
    `<polygon points="${poly([
      persp(-4.2, 10.2, 0),
      persp(22.5, 10.2, 0),
      persp(22.5, 10.2, 5.6),
      persp(-4.2, 10.2, 5.6)
    ])}" fill="#231411"/>` +
      `<polygon points="${poly([
        persp(-4.2, 10.2, 0),
        persp(-4.2, 27.2, 0),
        persp(-4.2, 27.2, 5.6),
        persp(-4.2, 10.2, 5.6)
      ])}" fill="#1b100e"/>`
  );
  // East face gallery bays (shitomido shutters + plaster frieze + veranda columns + handrail)
  for (let v = 11.0; v <= 24.5; v += 3.4) {
    const vNext = v + 2.7;
    pushBody(
      `<polygon points="${poly([
        persp(-4.2, v, 0.9),
        persp(-4.2, vNext, 0.9),
        persp(-4.2, vNext, 3.6),
        persp(-4.2, v, 3.6)
      ])}" fill="#362018" stroke="#160c0a" stroke-width=".85"/>` +
        `<polygon points="${poly([
          persp(-4.2, v, 3.85),
          persp(-4.2, vNext, 3.85),
          persp(-4.2, vNext, 4.85),
          persp(-4.2, v, 4.85)
        ])}" fill="#8c725e" opacity=".7"/>`
    );
  }
  for (let v = 10.5; v <= 26.8; v += 3.4) {
    const pT = persp(-4.4, v, 5.1);
    const pB = persp(-4.4, v, 0);
    pushBody(`<path d="M${pt(...pT)}L${pt(...pB)}" stroke="#4a2b1f" stroke-width="4.4"/>`);
  }
  pushBody(
    `<path d="M${pt(...persp(-4.5, 10.2, 1.1))}L${pt(...persp(-4.5, 26.8, 1.1))}" stroke="#7b4c2e" stroke-width="2.4"/>`
  );

  // South gallery weathered shitomido lattice panels & pale plaster upper frieze
  for (let u = -3.4; u <= 20.2; u += 3.1) {
    const uNext = u + 2.6;
    pushBody(
      `<polygon points="${poly([
        persp(u, 10.1, 0.8),
        persp(uNext, 10.1, 0.8),
        persp(uNext, 10.1, 3.7),
        persp(u, 10.1, 3.7)
      ])}" fill="#4d2e22" stroke="#180d0b" stroke-width=".9"/>` +
        `<path d="M${pt(...persp(u, 10.1, 2.2))}L${pt(...persp(uNext, 10.1, 2.2))}M${pt(...persp((u + uNext) * 0.5, 10.1, 0.8))}L${pt(...persp((u + uNext) * 0.5, 10.1, 3.7))}" stroke="#784d37" stroke-width=".95" opacity=".76"/>` +
        `<polygon points="${poly([
          persp(u, 10.1, 3.9),
          persp(uNext, 10.1, 3.9),
          persp(uNext, 10.1, 4.95),
          persp(u, 10.1, 4.95)
        ])}" fill="url(#plaster-lit)" opacity=".9"/>`
    );
  }
  // Raised South gallery floor sill (縁側) giving subtle light base behind stage visitors
  pushBody(
    `<polygon points="${poly([
      persp(-4.0, 9.7, 0),
      persp(22.2, 9.7, 0),
      persp(22.2, 9.7, 0.65),
      persp(-4.0, 9.7, 0.65)
    ])}" fill="#7f5235" opacity=".9"/>`
  );
  // Main Hall veranda pillars + warm lantern specks
  for (let u = -4.0; u <= 22.4; u += 3.1) {
    const pT = persp(u, 9.75, 5.2);
    const pB = persp(u, 9.75, 0);
    pushBody(`<path d="M${pt(...pT)}L${pt(...pB)}" stroke="#5e3726" stroke-width="5.2"/>`);
    pushBody(`<path d="M${pt(pT[0] - 1.4, pT[1])}L${pt(pB[0] - 1.4, pB[1])}" stroke="#c98950" stroke-width="1.35" opacity=".74"/>`);
  }
  for (const [lu, lv] of [[1.8, 9.5], [8.2, 9.5], [14.4, 9.5], [-4.5, 14.2], [-4.5, 21.0]]) {
    const [lx, ly] = persp(lu, lv, 3.95);
    pushBody(
      `<circle cx="${f(lx)}" cy="${f(ly)}" r="9" fill="url(#lantern-warm)" opacity=".42"/>` +
        `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="2.5" ry="4" fill="#ffe69c" stroke="#744225" stroke-width=".7"/>`
    );
  }

  // 7. STAGE PERIMETER HIGH RAILING (高欄) + TINY SILHOUETTED VISITORS
  const visitors = [
    [16.8, 0.45, "#d8af7b", "#2d1d18"],
    [15.6, 0.5, "#879ba6", "#231917"],
    [11.3, 0.42, "#dc8c62", "#2b1c17"],
    [10.2, 0.5, "#9bb0b6", "#241918"],
    [6.1, 0.45, "#e0be8e", "#2b1c18"],
    [5.1, 0.45, "#947b6e", "#221716"],
    [1.8, 0.55, "#c98b63", "#281a17"]
  ];
  for (const [vu, vv, coat, pants] of visitors) {
    const [vx, vy] = persp(vu, vv, 0);
    const sc = perspScale(vu, vv) / 16.2;
    const h = 13.8 * sc;
    pushBody(
      `<g transform="translate(${f(vx)} ${f(vy)})">` +
        `<path d="M${f(-1.9 * sc)} 0L${f(-1.5 * sc)} ${f(-h * 0.42)}h${f(3.0 * sc)}L${f(1.9 * sc)} 0Z" fill="${pants}"/>` +
        `<path d="M${f(-2.3 * sc)} ${f(-h * 0.38)}L${f(-1.9 * sc)} ${f(-h * 0.72)}Q0 ${f(-h * 0.78)} ${f(2.0 * sc)} ${f(-h * 0.72)}L${f(2.3 * sc)} ${f(-h * 0.38)}Z" fill="${coat}"/>` +
        `<circle cx="0" cy="${f(-h * 0.87)}" r="${f(1.9 * sc)}" fill="#261816"/>` +
        `<path d="M${f(-1.9 * sc)} ${f(-h * 0.38)}L${f(-1.7 * sc)} ${f(-h * 0.8)}" stroke="#ffe2aa" stroke-width="1" opacity=".76"/>` +
        `</g>`
    );
  }

  const drawRail = (u0, v0, u1, v1, steps, lit) => {
    const col = lit ? "#d89758" : "#6b432b";
    const postCol = lit ? "#bd7c42" : "#4e2f20";
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = u0 + (u1 - u0) * t;
      const v = v0 + (v1 - v0) * t;
      const pB = persp(u, v, 0);
      const pT = persp(u, v, 1.15);
      pushBody(`<path d="M${pt(...pB)}L${pt(...pT)}" stroke="${postCol}" stroke-width="${lit ? 3.1 : 2.5}"/>`);
      if (lit) {
        pushSpec(`<path d="M${pt(pB[0] - 0.8, pB[1])}L${pt(pT[0] - 0.8, pT[1])}" stroke="white" stroke-width="1.6" opacity=".65"/>`);
      }
      if (i % 2 === 0) {
        pushBody(`<circle cx="${f(pT[0])}" cy="${f(pT[1] - 1.5)}" r="${lit ? 2.2 : 1.8}" fill="#d0a45e"/>`);
      }
    }
    for (const w of [0.55, 1.02]) {
      const p0 = persp(u0, v0, w);
      const p1 = persp(u1, v1, w);
      pushBody(`<path d="M${pt(...p0)}L${pt(...p1)}" stroke="#291712" stroke-width="3.4"/>`);
      pushBody(`<path d="M${pt(...p0)}L${pt(...p1)}" stroke="${col}" stroke-width="1.9"/>`);
      if (lit && w > 0.9) {
        pushSpec(`<path d="M${pt(...p0)}L${pt(...p1)}" stroke="white" stroke-width="2.6" opacity=".82"/>`);
      }
    }
  };
  drawRail(20.0, 0.0, 20.0, 10.0, 4, true);
  drawRail(0.0, 0.0, 20.0, 0.0, 8, true);
  drawRail(0.0, 0.0, 0.0, 10.0, 4, false);

  // 8. MONUMENTAL CYPRESS-BARK ROOF (桧皮葺 - CLEAN IRIMOYA + SEAMLESS KOUHAI APRON)
  const eaveSE = persp(-7.2, 6.8, 5.1);
  const eaveSW = persp(24.6, 6.8, 5.1);
  const eaveNE = persp(-7.2, 30.2, 5.1);

  const eaveMidS = persp(8.7, 6.3, 4.95);
  const eaveMidE = persp(-7.4, 18.5, 4.95);

  const ridgeE = persp(-1.2, 18.5, 15.2);
  const ridgeW = persp(18.6, 18.5, 15.2);
  const ridgeMid = persp(8.7, 18.5, 14.95);

  // Triangular East gable (妻)
  const gableApexE = persp(-1.2, 18.5, 14.8);
  const gableFootES = persp(-3.2, 11.4, 8.7);
  const gableFootEN = persp(-3.2, 25.6, 8.7);

  // Under-eave deep shadow & exposed cedar rafters (垂木)
  pushBody(
    `<polygon points="${poly([
      persp(-6.8, 7.2, 4.7),
      persp(24.2, 7.2, 4.7),
      persp(24.2, 7.2, 5.25),
      persp(-6.8, 7.2, 5.25)
    ])}" fill="#170e0c"/>`
  );
  for (let u = -6.2; u <= 23.8; u += 1.45) {
    const pIn = persp(u, 7.5, 4.78);
    const pOut = persp(u, 6.85, 5.05);
    pushBody(`<path d="M${pt(...pIn)}L${pt(...pOut)}" stroke="#9c6842" stroke-width="1.5" opacity=".72"/>`);
  }

  // Broad sweeping South main cypress-bark roof slope
  const qRidge = quadMid(ridgeW, ridgeMid, ridgeE);
  const qS_eave = quadMid(eaveSW, eaveMidS, eaveSE);
  const qW_hipFront = quadMid(ridgeW, persp(21.7, 12.6, 9.6), eaveSW);
  const qE_hipFront = quadMid(gableFootES, persp(-5.2, 9.1, 6.7), eaveSE);
  const southRoofD =
    `M${pt(...ridgeW)}` +
    `Q${pt(...qRidge)} ${pt(...ridgeE)}` +
    `L${pt(...gableFootES)}` +
    `Q${pt(...qE_hipFront)} ${pt(...eaveSE)}` +
    `Q${pt(...qS_eave)} ${pt(...eaveSW)}` +
    `Q${pt(...qW_hipFront)} ${pt(...ridgeW)}Z`;
  pushBody(`<path d="${southRoofD}" fill="url(#roof-south)" stroke="#1d110e" stroke-width="1.1"/>`);

  // Subtle curved cypress-bark shingle strata across the sweeping South slope
  const shingleArcs = [];
  for (const t of [0.22, 0.42, 0.62, 0.8]) {
    const uL = 18.6 + (24.6 - 18.6) * t;
    const uR = -1.2 + (-7.2 - -1.2) * t;
    const v = 18.5 + (6.8 - 18.5) * t;
    const w = 15.2 + (5.1 - 15.2) * t - 0.55 * Math.sin(t * Math.PI);
    const pL = persp(uL, v, w);
    const pM = persp((uL + uR) * 0.5, v - 0.25, w - 0.2);
    const pR = persp(uR, v, w);
    shingleArcs.push(`M${pt(...pL)}Q${pt(...quadMid(pL, pM, pR))} ${pt(...pR)}`);
  }
  pushBody(`<path d="${shingleArcs.join("")}" fill="none" stroke="#c88d55" stroke-width="1" opacity=".28"/>`);

  // Seamless Kouhai front eave apron sweeping gracefully outward from under the main roof over the rear of Stage
  const kRidgeL = persp(17.8, 7.6, 5.55);
  const kRidgeR = persp(2.2, 7.6, 5.55);
  const kEaveL = persp(19.2, 3.6, 4.05);
  const kEaveR = persp(0.8, 3.6, 4.05);
  const kEaveMid = persp(10.0, 3.4, 3.92);
  const qKE = quadMid(kEaveL, kEaveMid, kEaveR);
  const qKL = quadMid(kRidgeL, persp(18.5, 5.6, 4.55), kEaveL);
  const qKR = quadMid(kRidgeR, persp(1.5, 5.6, 4.55), kEaveR);
  const kouhaiD =
    `M${pt(...kRidgeL)}L${pt(...kRidgeR)}Q${pt(...qKR)} ${pt(...kEaveR)}Q${pt(...qKE)} ${pt(...kEaveL)}Q${pt(...qKL)} ${pt(...kRidgeL)}Z`;
  pushBody(
    `<path d="${kouhaiD}" fill="url(#roof-kouhai)" stroke="#1b100d" stroke-width="1"/>` +
      `<path d="M${pt(...kRidgeL)}Q${pt(...qKL)} ${pt(...kEaveL)}Q${pt(...qKE)} ${pt(...kEaveR)}" fill="none" stroke="#e4a45e" stroke-width="1.9" opacity=".76"/>`
  );

  // East Triangular Irimoya Gable (妻) & East Lower Hipped Skirt
  const qE_eave = quadMid(eaveSE, eaveMidE, eaveNE);
  const qE_hipBack = quadMid(gableFootEN, persp(-5.2, 27.9, 6.7), eaveNE);
  pushBody(
    `<path d="M${pt(...gableFootES)}L${pt(...gableFootEN)}Q${pt(...qE_hipBack)} ${pt(...eaveNE)}Q${pt(...qE_eave)} ${pt(...eaveSE)}Q${pt(...qE_hipFront)} ${pt(...gableFootES)}Z" fill="url(#roof-east)" stroke="#170e0c" stroke-width="1"/>` +
      `<polygon points="${poly([gableApexE, gableFootEN, gableFootES])}" fill="#221512" stroke="#7d583d" stroke-width="1.4"/>`
  );
  for (let t = 0.2; t <= 0.8; t += 0.15) {
    const v = 11.4 + (25.6 - 11.4) * t;
    const pBot = persp(-3.1, v, 8.7);
    const wTop = 8.7 + (14.6 - 8.7) * (1 - Math.abs(t - 0.5) * 2);
    const pTop = persp(-1.9, v, wTop);
    pushBody(`<path d="M${pt(...pBot)}L${pt(...pTop)}" stroke="#5c3d2d" stroke-width="1.3" opacity=".78"/>`);
  }
  const pGegyo = persp(-2.2, 18.5, 13.0);
  pushBody(
    `<path d="M${pt(...gableFootES)}Q${pt(...persp(-2.0, 14.5, 12.1))} ${pt(...ridgeE)}Q${pt(...persp(-2.0, 22.5, 12.1))} ${pt(...gableFootEN)}" fill="none" stroke="#a67950" stroke-width="2.4"/>` +
      `<path d="M${pt(...ridgeE)}L${pt(...pGegyo)}" stroke="#c99558" stroke-width="2.8" stroke-linecap="round"/>`
  );

  // Main Roof Ridge (大棟), Hip Ridges & Golden Sunset Rim Highlights
  const ridgeTopW = persp(18.6, 18.5, 15.65);
  const ridgeTopE = persp(-1.2, 18.5, 15.65);
  const ridgeTopMid = persp(8.7, 18.5, 15.38);
  const qRTop = quadMid(ridgeTopW, ridgeTopMid, ridgeTopE);
  pushBody(
    `<path d="M${pt(...ridgeW)}Q${pt(...qRidge)} ${pt(...ridgeE)}L${pt(...ridgeTopE)}Q${pt(...qRTop)} ${pt(...ridgeTopW)}Z" fill="#2c201c" stroke="#18100e" stroke-width=".9"/>` +
      `<path d="M${pt(...ridgeTopW)}Q${pt(...qRTop)} ${pt(...ridgeTopE)}" fill="none" stroke="#f2bd71" stroke-width="2.2" opacity=".88"/>` +
      `<path d="M${pt(...ridgeW)}Q${pt(...qW_hipFront)} ${pt(...eaveSW)}" fill="none" stroke="#ebb267" stroke-width="2.4" opacity=".86"/>` +
      `<path d="M${pt(...eaveSW)}Q${pt(...qS_eave)} ${pt(...eaveSE)}" fill="none" stroke="#d5944e" stroke-width="2.1" opacity=".76"/>` +
      `<circle cx="${f(ridgeTopW[0])}" cy="${f(ridgeTopW[1])}" r="3.4" fill="#3a2923" stroke="#f0ba6d" stroke-width="1"/>` +
      `<circle cx="${f(ridgeTopE[0])}" cy="${f(ridgeTopE[1])}" r="3.6" fill="#3a2923" stroke="#f0ba6d" stroke-width="1"/>`
  );

  // Subject-reflection mask: smooth gradient sunlit cypress roof slope + crisp ridge & hip rims
  pushSpec(
    `<path d="${southRoofD}" fill="url(#roof-spec)"/>` +
      `<path d="${kouhaiD}" fill="url(#roof-spec)" opacity=".6"/>` +
      `<path d="M${pt(...ridgeTopW)}Q${pt(...qRTop)} ${pt(...ridgeTopE)}" fill="none" stroke="white" stroke-width="4" opacity=".9"/>` +
      `<path d="M${pt(...ridgeW)}Q${pt(...qW_hipFront)} ${pt(...eaveSW)}" fill="none" stroke="white" stroke-width="4" opacity=".88"/>` +
      `<path d="M${pt(...eaveSW)}Q${pt(...qS_eave)} ${pt(...eaveSE)}" fill="none" stroke="white" stroke-width="3" opacity=".6"/>` +
      `<path d="M${pt(...kEaveL)}Q${pt(...qKE)} ${pt(...kEaveR)}" fill="none" stroke="white" stroke-width="2.8" opacity=".68"/>`
  );

  const subject = svg(defs, bodies.join(""));
  const subjectReflection = svg(
    linear("roof-spec", [[0, "#ffffff", 0.78], [0.28, "#ffffff", 0.48], [0.58, "#ffffff", 0.14], [0.82, "#ffffff", 0]], 'x2=".92" y2=".28"'),
    specs.join("")
  );
  return { subject, subjectReflection };
}

function buildGlow() {
  const defs =
    glow("valley-bloom", "#ffd580", 0.46) +
    glow("ridge-bloom", "#ffbe63", 0.32) +
    glow("stage-bloom", "#ffe09a", 0.34) +
    linear("sun-shaft", [[0, "#ffe4a1", 0.25], [0.55, "#ffba5e", 0.11], [1, "#ff9c3d", 0]], 'x2=".85" y2=".85"') +
    '<filter id="mist-blur" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1080" height="720"><feGaussianBlur stdDeviation="16"/></filter>';

  const body =
    `<g filter="url(#mist-blur)">` +
    `<polygon points="0,108 190,72 575,260 285,340" fill="url(#sun-shaft)"/>` +
    `<polygon points="0,205 140,185 520,390 190,485" fill="url(#sun-shaft)"/>` +
    `<ellipse cx="220" cy="408" rx="255" ry="125" fill="url(#valley-bloom)"/>` +
    `<ellipse cx="445" cy="148" rx="215" ry="86" fill="url(#ridge-bloom)"/>` +
    `<ellipse cx="385" cy="306" rx="168" ry="64" fill="url(#stage-bloom)"/>` +
    `</g>` +
    `<ellipse cx="176" cy="228" rx="190" ry="118" fill="url(#valley-bloom)" opacity=".6"/>`;

  return svg(defs, body);
}

function buildNearAndReflection() {
  // Slender-lobed Japanese momiji maple leaf branchlet (3 overlapping natural palmate leaves)
  const momijiShape =
    '<path d="M0 0q-2-10-10-14 7 1 11 5-4-12-1-22 3 9 3 18 5-10 14-14-7 8-8 16 10-5 19-2-10 4-17 7 8 4 11 11-8-4-13-7-4 5-9 2Z"/>' +
    '<path d="M16 4q-6-7-12-8 6-1 10 3-1-10 3-17 1 8 0 15 6-7 13-9-6 6-8 12 8-2 14 2-8 2-13 3 5 4 6 9-6-3-9-6-2 3-4-4Z" opacity=".9"/>' +
    '<path d="M-12 6q-5-6-11-6 6-2 10 1-3-8 1-14 2 6 2 12 4-7 11-9-5 5-6 10 7-3 12 1-7 2-11 4 4 3 5 8-5-3-8-5-2 2-5-2Z" opacity=".86"/>';

  const defs =
    linear("okunoin-post", [[0, "#99613b"], [0.22, "#462d24"], [0.68, "#221614"], [1, "#140d0c"]], 'x2="1" y2="0"') +
    linear("okunoin-rail", [[0, "#b87946"], [0.28, "#4b3025"], [1, "#18100f"]], 'x2=".1" y2="1"') +
    linear("giboshi", [[0, "#f5be75"], [0.35, "#785334"], [0.85, "#2b1d17"]], 'x2="1" y2=".15"') +
    `<g id="maple-sprig">${momijiShape}<path d="M-12 6Q0 3 16 4" fill="none" stroke="#ffd89c" stroke-width=".9" opacity=".38"/></g>` +
    '<g id="cedar-bough">' +
    '<path d="M0 0q24-18 52-11-16 9-25 14 21-3 42 9-22 6-36 5 16 11 26 26-21-6-36-14 8 16 7 32-15-15-21-28-9 16-24 23 6-16 5-28-21 7-35 2 18-11 29-16-18-7-26-17 22 4 43 5Z"/>' +
    "</g>";

  const body = [];
  const specs = [];

  // 1. OKUNOIN FOREGROUND TIMBER RAILING & CORNER POST (lower right, safe even in 1.78 crop)
  const postX = 856;
  const postTop = 446;
  const railPoly = [
    [608, 600],
    [860, 485],
    [960, 465],
    [960, 487],
    [866, 505],
    [662, 600]
  ];
  const lowRailPoly = [
    [716, 600],
    [860, 533],
    [960, 515],
    [960, 535],
    [866, 551],
    [768, 600]
  ];
  for (const [bx, byTop] of [[685, 566], [768, 528], [924, 472]]) {
    body.push(`<rect x="${bx - 7}" y="${byTop}" width="14" height="${600 - byTop}" fill="url(#okunoin-post)"/>`);
    specs.push(`<rect x="${bx - 7}" y="${byTop + 4}" width="4.5" height="${600 - byTop}" fill="white" opacity=".55"/>`);
  }
  body.push(
    `<polygon points="${poly(lowRailPoly)}" fill="url(#okunoin-rail)" stroke="#120b0a" stroke-width="1.2"/>` +
      `<polygon points="${poly(railPoly)}" fill="url(#okunoin-rail)" stroke="#120b0a" stroke-width="1.3"/>` +
      `<path d="M610 600 860 486 960 466" fill="none" stroke="#eab06a" stroke-width="2.6" opacity=".82"/>` +
      `<rect x="${postX}" y="${postTop}" width="36" height="${600 - postTop}" fill="url(#okunoin-post)" stroke="#120b0a" stroke-width="1.3"/>` +
      `<rect x="${postX - 3}" y="${postTop - 4}" width="42" height="8" rx="2" fill="#2c1d18" stroke="#130b09" stroke-width="1"/>` +
      `<path d="M${postX + 4} ${postTop - 4}Q${postX + 2} ${postTop - 22} ${postX + 18} ${postTop - 32}Q${postX + 34} ${postTop - 22} ${postX + 32} ${postTop - 4}Z" fill="url(#giboshi)" stroke="#140c0a" stroke-width="1.2"/>` +
      `<circle cx="${postX + 18}" cy="${postTop - 33}" r="3.4" fill="#e9ad65"/>`
  );
  specs.push(
    `<path d="M610 600 860 486 960 466" fill="none" stroke="white" stroke-width="5" opacity=".78"/>` +
      `<rect x="${postX + 1}" y="${postTop + 4}" width="9" height="${596 - postTop}" fill="white" opacity=".76"/>` +
      `<path d="M${postX + 5} ${postTop - 5}Q${postX + 4} ${postTop - 21} ${postX + 18} ${postTop - 31}" fill="none" stroke="white" stroke-width="4.5" opacity=".88"/>`
  );

  // 2. FINE JAPANESE MOMIJI MAPLE SPRAYS & DARK CEDAR BOUGHS FRAMING CORNERS
  const cedarColors = ["#142119", "#1c2e21", "#253b28"];
  const mapleColors = ["#8f1719", "#b8241d", "#d84421", "#ea732a", "#f2a43c"];

  const addFoliageFrame = (points, isMapleHeavy = true) => {
    for (let i = 0; i < points.length; i++) {
      const [x, y, sc, rot, kind] = points[i];
      if (kind === "cedar") {
        body.push(
          `<use href="#cedar-bough" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" fill="${cedarColors[i % cedarColors.length]}" opacity=".94"/>`
        );
      } else {
        const mc = mapleColors[(i + (isMapleHeavy ? 0 : 2)) % mapleColors.length];
        body.push(
          `<use href="#maple-sprig" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" fill="${mc}" opacity=".94"/>`
        );
        if (i % 2 === 0) {
          specs.push(
            `<use href="#maple-sprig" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" fill="white" opacity=".48"/>`
          );
        }
      }
    }
  };

  const upperRight = [
    [914, 16, 1.32, -24, "cedar"],
    [840, 26, 1.12, -36, "cedar"],
    [942, 90, 1.24, -18, "cedar"],
    [884, 142, 1.04, -28, "cedar"],
    [774, 24, 1.38, 152, "maple"],
    [838, 44, 1.48, 174, "maple"],
    [734, 58, 1.16, 142, "maple"],
    [898, 72, 1.56, 192, "maple"],
    [814, 96, 1.34, 158, "maple"],
    [934, 142, 1.42, 206, "maple"],
    [868, 168, 1.18, 165, "maple"],
    [918, 204, 1.08, 188, "maple"]
  ];

  const upperLeft = [
    [22, 14, 1.02, 18, "cedar"],
    [80, 10, 0.84, 26, "cedar"],
    [24, 56, 1.15, 134, "maple"],
    [72, 34, 1.22, 152, "maple"],
    [126, 22, 0.98, 168, "maple"],
    [96, 68, 0.92, 128, "maple"]
  ];

  const lowerLeft = [
    [18, 568, 1.24, -18, "cedar"],
    [84, 588, 1.1, -8, "cedar"],
    [28, 504, 1.42, 22, "maple"],
    [82, 534, 1.48, 8, "maple"],
    [144, 564, 1.26, -14, "maple"],
    [198, 582, 1.08, 18, "maple"],
    [52, 566, 1.18, -26, "maple"]
  ];

  addFoliageFrame(upperRight, true);
  addFoliageFrame(upperLeft, false);
  addFoliageFrame(lowerLeft, true);

  body.push(
    `<path d="M960 0Q865 44 736 60M960 66Q890 120 818 102M0 32Q66 44 128 24M0 536Q96 544 198 584" fill="none" stroke="#241311" stroke-width="2.4" stroke-linecap="round" opacity=".88"/>`
  );

  const near = svg(defs, body.join(""));
  const nearReflection = svg(`<g id="maple-sprig">${momijiShape}</g>`, specs.join(""));
  return { near, nearReflection };
}

export function kiyomizu() {
  const distance = buildDistance();
  const midground = buildMidground();
  const { subject, subjectReflection } = buildSubjectAndReflection();
  const glowLayer = buildGlow();
  const { near, nearReflection } = buildNearAndReflection();

  return {
    distance,
    midground,
    subject,
    glow: glowLayer,
    near,
    "subject-reflection": subjectReflection,
    "near-reflection": nearReflection
  };
}
