import { glow, linear, rng, svg } from "./place-art.mjs";

const f = (value) => Number(value.toFixed(1));
const pt = (x, y) => f(x) + " " + f(y);
const poly = (points) => points.map(([x, y]) => f(x) + "," + f(y)).join(" ");
const lerp = (a, b, t) => a + (b - a) * t;

const HORIZON_Y = 342;
const EYE_H = 248;

// Perspective curve for the Arashiyama Sagano bamboo walking path.
// Sweeps monotonically rightward so both inner and outer fences trace smooth arcs into mist.
function pathPoint(s) {
  const bend = s < 1 ? Math.max(0, (1 - s) / 0.88) : 0;
  const cx = 468 + 144 * (bend ** 1.38);
  const gy = HORIZON_Y + EYE_H * s;
  const yawCos = Math.cos(0.38 * (bend ** 1.28));
  const hw = 238 * s * yawCos;
  const xL = cx - hw;
  const xR = cx + hw;
  const kerbW = 18 * s;
  const xLFence = xL - kerbW * 0.88;
  const xRFence = xR + kerbW * 0.88;
  // Waist-high (~1.05m) kurohogaki relative to eye level (~1.55m)
  const fenceH = 128 * s;
  return {
    s,
    bend,
    cx,
    gy,
    hw,
    xL,
    xR,
    kerbW,
    xLFence,
    xRFence,
    fenceH,
    yFenceTop: gy - fenceH
  };
}

// Tapered, gently bowed bamboo culm rendered in local upright coordinates
// so cylindrical horizontal gradients always stay perpendicular to the axis.
function renderBambooCulm(opts) {
  const {
    xBot,
    yBot,
    wBot,
    xTop,
    yTop,
    wTop,
    bow = 0,
    fill,
    nodeDark = "#16291a",
    nodeWax = "#c6da8e",
    nodeStart = 28,
    nodeStep = 66,
    nodeGrow = 0.08,
    nodeAlpha = 0.85,
    striations = false,
    opacity = 1,
    includeSpec = false,
    specAlpha = 0.72,
    curvedNodes = true,
    nodeDetail = true
  } = opts;

  const dx = xTop - xBot;
  const dy = yTop - yBot;
  const len = Math.hypot(dx, dy);
  const rad = Math.atan2(dx, -dy);
  const deg = (rad * 180) / Math.PI;
  const cosR = Math.cos(rad);
  const hwB = wBot * 0.5;
  const hwT = wTop * 0.5;
  const hwM = (hwB + hwT) * 0.5;

  const cxL = 2 * (bow - hwM) - 0.5 * (-hwB - hwT);
  const cxR = 2 * (bow + hwM) - 0.5 * (hwB + hwT);
  const midY = -len * 0.5;

  const culmPath =
    `M${pt(-hwB, 0)}Q${pt(cxL, midY)} ${pt(-hwT, -len)}` +
    `L${pt(hwT, -len)}Q${pt(cxR, midY)} ${pt(hwB, 0)}Z`;

  const xOnEdge = (ctrlX, p0, p2, t) => {
    const mt = 1 - t;
    return mt * mt * p0 + 2 * mt * t * ctrlX + t * t * p2;
  };

  let fibers = "";
  if (striations) {
    const edge = (u) => {
      const a = lerp(-hwB, hwB, u);
      const b = lerp(-hwT, hwT, u);
      const m = lerp(bow - hwM, bow + hwM, u);
      return `M${pt(a, 0)}Q${pt(2 * m - 0.5 * (a + b), midY)} ${pt(b, -len)}`;
    };
    fibers =
      `<path d="${edge(0.32)}" fill="none" stroke="#a6c462" stroke-width="${f(Math.max(0.7, wBot * 0.04))}" opacity=".2"/>` +
      `<path d="${edge(0.64)}" fill="none" stroke="#112214" stroke-width="${f(Math.max(0.8, wBot * 0.045))}" opacity=".24"/>`;
  }

  const nodesDark = [];
  const nodesWax = [];
  const nodeSpecs = [];
  let dist = nodeStart;
  let step = nodeStep;
  while (dist < len - 10) {
    const t = dist / len;
    const xl = xOnEdge(cxL, -hwB, -hwT, t);
    const xr = xOnEdge(cxR, hwB, hwT, t);
    const w = xr - xl;
    const y = -dist;
    const yWorld = yBot - dist * cosR;
    if (curvedNodes) {
      const arch = (yWorld < HORIZON_Y ? 1 : -1) * Math.min(3.2, w * 0.085);
      const xm = (xl + xr) * 0.5;
      nodesDark.push(`M${pt(xl - 0.5, y)}Q${pt(xm, y + arch)} ${pt(xr + 0.5, y)}`);
      if (nodeDetail) {
        nodesWax.push(`M${pt(xl + w * 0.04, y + 1.5)}Q${pt(xm, y + 1.5 + arch)} ${pt(xr - w * 0.16, y + 1.5)}`);
      }
      if (includeSpec) {
        nodeSpecs.push(`M${pt(xl + w * 0.04, y + 1.3)}Q${pt(lerp(xl, xr, 0.2), y + 1.3 + arch * 0.7)} ${pt(lerp(xl, xr, 0.36), y + 1.3 + arch * 0.9)}`);
      }
    } else {
      nodesDark.push(`M${pt(xl, y)}L${pt(xr, y)}`);
    }
    dist += step;
    step *= 1 + nodeGrow;
  }

  const darkStroke = f(Math.max(0.85, wBot * 0.075));
  const waxStroke = f(Math.max(0.75, wBot * 0.062));
  const xform = `translate(${f(xBot)} ${f(yBot)}) rotate(${f(deg)})`;
  const opAttr = opacity < 0.99 ? ` opacity="${f(opacity)}"` : "";

  const body =
    `<g transform="${xform}"${opAttr}>` +
    `<path d="${culmPath}" fill="${fill}"/>` +
    fibers +
    (nodesDark.length
      ? `<path d="${nodesDark.join("")}" fill="none" stroke="${nodeDark}" stroke-width="${darkStroke}" stroke-linecap="round" opacity="${f(nodeAlpha)}"/>`
      : "") +
    (nodesWax.length
      ? `<path d="${nodesWax.join("")}" fill="none" stroke="${nodeWax}" stroke-width="${waxStroke}" stroke-linecap="round" opacity="${f(nodeAlpha * 0.68)}"/>`
      : "") +
    `</g>`;

  let spec = "";
  if (includeSpec) {
    const stripEdge = (u) => {
      const a = lerp(-hwB, hwB, u);
      const b = lerp(-hwT, hwT, u);
      const m = lerp(bow - hwM, bow + hwM, u);
      return [a, 2 * m - 0.5 * (a + b), b];
    };
    const [s0a, cSa, s2a] = stripEdge(0.05);
    const [s0b, cSb, s2b] = stripEdge(0.24);
    const specPath =
      `M${pt(s0a, 0)}Q${pt(cSa, midY)} ${pt(s2a, -len)}` +
      `L${pt(s2b, -len)}Q${pt(cSb, midY)} ${pt(s0b, 0)}Z`;

    spec =
      `<g transform="${xform}" fill="white">` +
      `<path d="${specPath}" opacity="${f(specAlpha)}"/>` +
      (nodeSpecs.length
        ? `<path d="${nodeSpecs.join("")}" fill="none" stroke="white" stroke-width="${f(Math.max(1.1, wBot * 0.06))}" stroke-linecap="round" opacity="${f(Math.min(0.9, specAlpha + 0.14))}"/>`
        : "") +
      `</g>`;
  }

  return { body, spec };
}

// Authentic drooping lanceolate bamboo branch spray (3-5 slender hanging blades per node,
// fanning asymmetrically downward along a fine arching twig).
function leafSprayDef(id, includeTwig = true) {
  const blades =
    '<path d="' +
    'M-10 -4C-24 2-36 14-44 29C-30 19-18 8-10 -4Z' +
    'M-8 -4C-16 8-22 23-24 39C-14 25-9 11-8 -4Z' +
    'M-6 -3C-8 10-8 23-5 36C-1 22 0 10-6 -3Z' +
    'M8 1C-2 12-10 26-14 42C-3 28 5 14 8 1Z' +
    'M10 1C6 15 5 31 8 46C13 31 15 16 10 1Z' +
    'M12 1C18 14 24 27 28 41C25 25 20 12 12 1Z' +
    'M28 7C20 19 16 33 17 47C24 33 28 20 28 7Z' +
    'M30 8C31 20 35 34 42 46C40 31 36 18 30 8Z' +
    'M31 7C41 16 51 27 59 39C52 24 42 14 31 7Z' +
    'M24 2C36 6 49 12 60 20C48 9 36 3 24 2Z' +
    'M4 -6C18 -6 32 -3 44 3C31 -6 18 -9 4 -6Z' +
    '"/>';
  const twig = includeTwig
    ? '<path d="M-24 -8Q8 -4 34 9M6 0Q20 10 28 22" fill="none" stroke="#2c4926" stroke-width="1.4" stroke-linecap="round" opacity=".78"/>'
    : "";
  return `<g id="${id}">${blades}${twig}</g>`;
}

// Foreground shade-fern frond (シダ)
const fernDef =
  '<g id="near-fern">' +
  '<path d="M0 0Q18-28 52-46Q24-22 8-2Z' +
  'M8-10Q-2-22-14-26Q0-16 6-7Z' +
  'M16-18Q8-32-2-38Q12-26 14-14Z' +
  'M25-26Q20-40 12-47Q22-35 24-22Z' +
  'M35-34Q32-46 27-53Q35-42 35-31Z' +
  'M11-9Q25-13 38-11Q24-6 12-5Z' +
  'M19-17Q34-21 47-18Q32-13 20-13Z' +
  'M28-25Q43-29 54-25Q40-21 29-22Z' +
  'M37-33Q50-37 59-34Q47-29 38-30Z"/>' +
  '<path d="M0 0Q20-26 50-44" fill="none" stroke="#9ec060" stroke-width="1.2" opacity=".4"/>' +
  "</g>";

function buildDistance() {
  const random = rng(41029);
  const defs =
    linear("sky-canopy", [
      [0, "#355140"],
      [0.24, "#57795f"],
      [0.54, "#94b58f"],
      [0.78, "#d4e3b8"],
      [1, "#627a63"]
    ], 'x2=".22" y2="1"') +
    glow("sun-top-left", "#fbf6d4", 0.72) +
    glow("curve-clearing", "#f6f9da", 0.88) +
    glow("clearing-core", "#fffef0", 0.65) +
    linear("far-mist", [
      [0, "#dce7c3", 0],
      [0.32, "#dce7c3", 0.22],
      [0.58, "#d8e4bf", 0.44],
      [0.82, "#8aa282", 0.2],
      [1, "#627a63", 0]
    ], 'x2="0" y2="1"') +
    leafSprayDef("dist-leaf", false);

  const farCulms = [];
  for (let i = 0; i < 34; i++) {
    const u = i / 33;
    const x = f(lerp(18, 942, u) + (random() - 0.5) * 22);
    const inClearing = x > 565 && x < 655;
    const w = f(inClearing ? 3.4 + random() * 3.2 : 4.5 + random() * 6.5);
    const yBase = Math.round(inClearing ? 355 + random() * 22 : 350 + random() * 75);
    const lean = Math.round((random() - 0.5) * 18);
    const bow = Math.round((random() - 0.5) * 7);
    const tone = inClearing
      ? "#adc4a3"
      : (i % 3 === 0 ? "#85a284" : i % 3 === 1 ? "#96b292" : "#759477");
    const op = inClearing ? 0.26 + random() * 0.16 : 0.34 + random() * 0.25;
    farCulms.push(
      renderBambooCulm({
        xBot: x,
        yBot: yBase,
        wBot: w,
        xTop: x + lean,
        yTop: -20,
        wTop: w * 0.85,
        bow,
        fill: tone,
        nodeDark: "#537054",
        nodeStart: 28 + (i % 3) * 12,
        nodeStep: 42 + random() * 14,
        nodeGrow: 0.05,
        nodeAlpha: 0.34,
        curvedNodes: false,
        nodeDetail: false,
        opacity: op
      }).body
    );
  }

  const canopy = [];
  for (let i = 0; i < 30; i++) {
    const x = Math.round(random() * 960);
    const y = Math.round(-10 + random() * 145);
    if (x > 520 && x < 680 && y > 35) continue;
    const mirror = x > 480 ? -1 : 1;
    const sc = f(0.75 + random() * 1.1);
    const rot = Math.round((random() - 0.5) * 32);
    const fill = x < 340 ? "#8cb070" : (i % 2 ? "#6d8f62" : "#7fa070");
    canopy.push(
      `<use href="#dist-leaf" transform="translate(${x} ${y}) scale(${f(mirror * sc)} ${sc}) rotate(${rot})" fill="${fill}" opacity="${f(0.18 + random() * 0.22)}"/>`
    );
  }

  const body =
    `<rect width="960" height="600" fill="url(#sky-canopy)"/>` +
    `<ellipse cx="170" cy="48" rx="340" ry="205" fill="url(#sun-top-left)"/>` +
    `<path d="M0 315q230-32 480-8t480-12v305H0Z" fill="#6d8a6b" opacity=".72"/>` +
    `<path d="M0 342q255-20 515 10t445-16v264H0Z" fill="#567258" opacity=".84"/>` +
    farCulms.join("") +
    canopy.join("") +
    // Soft radial atmospheric blooms fading cleanly to 0 at edges (no sharp oval edges)
    `<ellipse cx="618" cy="322" rx="220" ry="145" fill="url(#curve-clearing)"/>` +
    `<ellipse cx="618" cy="328" rx="115" ry="82" fill="url(#clearing-core)"/>` +
    `<path d="M0 190h960v260H0Z" fill="url(#far-mist)"/>`;

  return svg(defs, body);
}

function buildMidground() {
  const random = rng(63719);
  const defs =
    linear("mid-culm-a", [
      [0, "#b6cf71"],
      [0.2, "#7c9e53"],
      [0.56, "#496c40"],
      [0.88, "#29442c"],
      [1, "#395738"]
    ], 'x2="1" y2="0"') +
    linear("mid-culm-b", [
      [0, "#9ab661"],
      [0.24, "#618549"],
      [0.64, "#365535"],
      [0.9, "#223925"],
      [1, "#304a31"]
    ], 'x2="1" y2="0"') +
    linear("mid-culm-far", [
      [0, "#b8ce89"],
      [0.35, "#7c9b69"],
      [0.82, "#4b694c"],
      [1, "#5c7a5c"]
    ], 'x2="1" y2="0"') +
    linear("mid-floor-haze", [
      [0, "#cfe0b6", 0],
      [0.45, "#b7cca0", 0.28],
      [1, "#2f4a31", 0.56]
    ], 'x2="0" y2="1"') +
    leafSprayDef("mid-leaf", true);

  // 30 mid-distance bamboo culms wrapping smoothly around the rightward bend
  const specs = [
    // Deep behind-bend culms softly framing the glowing mist opening around x=595..635
    [572, 378, 5.4, -4, 2, "far", 0.42],
    [592, 374, 4.6, -2, -2, "far", 0.30],
    [638, 374, 4.6, 3, 2, "far", 0.30],
    [656, 377, 5.4, 4, -2, "far", 0.42],
    [674, 380, 6.4, 5, 3, "far", 0.52],
    // Left flank mid-forest ranks
    [562, 382, 6.8, -6, 3, "b", 0.64],
    [536, 388, 7.8, 5, -4, "a", 0.74],
    [508, 396, 8.8, -9, 4, "b", 0.80],
    [478, 404, 9.8, 6, -4, "a", 0.86],
    [444, 412, 10.8, -10, 5, "b", 0.90],
    [406, 422, 11.8, 7, -5, "a", 0.92],
    [364, 434, 12.6, -9, 6, "b", 0.94],
    [320, 446, 13.6, 8, -5, "a", 0.95],
    [274, 456, 14.4, -11, 5, "b", 0.96],
    [224, 466, 15.2, 8, -5, "a", 0.96],
    [172, 478, 16.0, -8, 6, "b", 0.96],
    [120, 488, 16.5, 6, -5, "a", 0.97],
    [70, 496, 17.0, -9, 5, "b", 0.97],
    [28, 504, 15.5, 7, -4, "a", 0.96],
    // Right flank mid-forest ranks
    [688, 384, 7.8, 7, -4, "b", 0.72],
    [714, 392, 9.2, -5, 4, "a", 0.82],
    [742, 404, 10.6, 9, -5, "b", 0.88],
    [774, 416, 12.0, -7, 5, "a", 0.91],
    [806, 430, 13.4, 8, -5, "b", 0.94],
    [840, 446, 14.6, -8, 5, "a", 0.95],
    [874, 462, 15.4, 9, -5, "b", 0.96],
    [910, 476, 16.0, -7, 5, "a", 0.97],
    [944, 488, 16.2, 6, -4, "b", 0.97],
    // Secondary back-row mid stalks
    [302, 414, 9.0, -4, 3, "far", 0.62],
    [788, 398, 9.2, 5, -3, "far", 0.64]
  ];

  const culms = [];
  const twigs = [];
  for (let i = 0; i < specs.length; i++) {
    const [x, yb, w, lean, bow, kind, op] = specs[i];
    const fill =
      kind === "far" ? "url(#mid-culm-far)" : kind === "a" ? "url(#mid-culm-a)" : "url(#mid-culm-b)";
    culms.push(
      renderBambooCulm({
        xBot: x,
        yBot: yb,
        wBot: w,
        xTop: x + lean,
        yTop: -24,
        wTop: w * 0.82,
        bow,
        fill,
        nodeDark: kind === "far" ? "#3b563c" : "#1c321f",
        nodeWax: "#c2d88f",
        nodeStart: 24 + (i % 4) * 8,
        nodeStep: Math.max(30, w * 3.1),
        nodeGrow: 0.06,
        nodeAlpha: kind === "far" ? 0.48 : 0.72,
        curvedNodes: w >= 11,
        nodeDetail: w >= 10,
        opacity: op
      }).body
    );

    if (w >= 9.5 && i % 3 === 0) {
      const dir = x < 500 ? 1 : -1;
      const by = Math.round(58 + random() * 110);
      const bx = f(lerp(x, x + lean, (yb - by) / (yb + 24)));
      const sc = f(0.45 + random() * 0.24);
      twigs.push(
        `<use href="#mid-leaf" transform="translate(${bx} ${by}) scale(${f(dir * sc)} ${sc}) rotate(${Math.round((random() - 0.5) * 20)})" fill="${x < 480 ? "#7da150" : "#517541"}" opacity=".76"/>`
      );
    }
  }

  const canopy = [];
  const leafPalette = ["#33512f", "#45683a", "#5f8545", "#7aa04e"];
  for (let i = 0; i < 36; i++) {
    const x = Math.round(random() * 960);
    const y = Math.round(-14 + random() * 145);
    if (x > 525 && x < 685 && y > 28) continue;
    const dir = x > 480 ? -1 : 1;
    const sc = f(0.55 + random() * 0.68);
    const rot = Math.round((random() - 0.5) * 34);
    const color = x < 340 && y < 110 ? "#85aa52" : leafPalette[i % leafPalette.length];
    canopy.push(
      `<use href="#mid-leaf" transform="translate(${x} ${y}) scale(${f(dir * sc)} ${sc}) rotate(${rot})" fill="${color}" opacity="${f(0.36 + random() * 0.34)}"/>`
    );
  }

  const body =
    `<path d="M0 330h960v165H0Z" fill="url(#mid-floor-haze)" opacity=".72"/>` +
    culms.join("") +
    twigs.join("") +
    canopy.join("");

  return svg(defs, body);
}

// Traditional Kyoto Kurohogaki (黒穂垣): dark bundled bamboo-twig fence with
// horizontal split-bamboo rails, vertical posts, and black palm-fiber cross-lashings.
function renderKurohogaki(side, stepPts) {
  const isLeft = side === "left";
  const fencePts = stepPts.map((p) => {
    const xIn = isLeft ? p.xLFence : p.xRFence;
    const xOut = isLeft ? xIn - 8 * p.s : xIn + 8 * p.s;
    return {
      s: p.s,
      xIn,
      xOut,
      yBot: p.gy + 2 * p.s,
      yTop: p.yFenceTop
    };
  });

  const rib = (pts, pickA, pickB) => {
    const a = pts.map((p) => pickA(p));
    const b = [...pts].reverse().map((p) => pickB(p));
    return [...a, ...b];
  };

  const wallPoly = rib(fencePts, (p) => [p.xIn, p.yTop], (p) => [p.xIn, p.yBot]);
  const capTopPoly = rib(
    fencePts,
    (p) => [p.xOut, p.yTop - 4.2 * p.s],
    (p) => [p.xIn, p.yTop + 2.5 * p.s]
  );

  // Batch vertical bamboo-twig lines into 3 color/depth paths per fence (saves ~12 KB!)
  const twigNear = { dark: [], mid: [], warm: [] };
  const twigFar = { dark: [], mid: [], warm: [] };
  const twigCount = 72;
  for (let i = 1; i < twigCount; i++) {
    const t = (i / twigCount) ** 1.48;
    const s = 0.15 + 0.95 * t;
    const p = pathPoint(s);
    const x = isLeft ? p.xLFence : p.xRFence;
    const jx = (((i * 17) % 5) - 2) * p.s * 0.42;
    const seg = `M${pt(x + jx, p.gy + 2 * p.s)}L${pt(x + jx * 0.85, p.yFenceTop)}`;
    const bucket = s > 0.48 ? twigNear : twigFar;
    if (i % 4 === 0) bucket.warm.push(seg);
    else if (i % 3 === 0) bucket.dark.push(seg);
    else bucket.mid.push(seg);
  }

  const twigsSvg =
    `<g fill="none">` +
    `<path d="${twigFar.mid.join("")}" stroke="#3a2e25" stroke-width="1.1" opacity=".82"/>` +
    `<path d="${twigFar.dark.join("")}" stroke="#16110e" stroke-width="1.1" opacity=".86"/>` +
    `<path d="${twigFar.warm.join("")}" stroke="#59473a" stroke-width="1.0" opacity=".78"/>` +
    `<path d="${twigNear.mid.join("")}" stroke="#3a2e25" stroke-width="2.1" opacity=".84"/>` +
    `<path d="${twigNear.dark.join("")}" stroke="#16110e" stroke-width="2.2" opacity=".88"/>` +
    `<path d="${twigNear.warm.join("")}" stroke="#5e4b3d" stroke-width="1.8" opacity=".8"/>` +
    `</g>`;

  // Horizontal split-bamboo rails (押さえ竹)
  const railFracs = [0.80, 0.44];
  const railFill = isLeft ? "url(#rail-shadow)" : "url(#rail-sunlit)";
  const railTopStroke = isLeft ? "#857a58" : "#d8ca8c";
  const rails = [];
  const railSpecs = [];

  for (let r = 0; r < railFracs.length; r++) {
    const fr = railFracs[r];
    const halfH = r === 0 ? 4.8 : 4.2;
    const railPoly = rib(
      fencePts,
      (p) => [p.xIn, lerp(p.yBot, p.yTop, fr) - halfH * p.s],
      (p) => [p.xIn, lerp(p.yBot, p.yTop, fr) + halfH * p.s]
    );
    const hiLine = fencePts
      .map((p, idx) => (idx === 0 ? "M" : "L") + pt(p.xIn, lerp(p.yBot, p.yTop, fr) - halfH * p.s * 0.7))
      .join("");
    const shLine = fencePts
      .map((p, idx) => (idx === 0 ? "M" : "L") + pt(p.xIn, lerp(p.yBot, p.yTop, fr) + halfH * p.s * 0.9))
      .join("");
    rails.push(
      `<polygon points="${poly(railPoly)}" fill="${railFill}"/>` +
        `<path d="${hiLine}" fill="none" stroke="${railTopStroke}" stroke-width="${f(isLeft ? 1.2 : 1.9)}" opacity="${isLeft ? ".52" : ".85"}"/>` +
        `<path d="${shLine}" fill="none" stroke="#181310" stroke-width="1.3" opacity=".68"/>`
    );
    const specLine = fencePts
      .filter((p) => p.s >= 0.24)
      .map((p, idx) => (idx === 0 ? "M" : "L") + pt(p.xIn, lerp(p.yBot, p.yTop, fr) - halfH * p.s * 0.55))
      .join("");
    railSpecs.push(
      `<path d="${specLine}" fill="none" stroke="white" stroke-width="${f(r === 0 ? 3.2 : 2.3)}" stroke-linecap="round" opacity="${isLeft ? (r === 0 ? ".34" : ".18") : (r === 0 ? ".76" : ".52")}"/>`
    );
  }

  const capEdgeLine = fencePts
    .map((p, idx) => (idx === 0 ? "M" : "L") + pt((p.xIn + p.xOut) * 0.5, p.yTop - 2.2 * p.s))
    .join("");
  const capSpecLine = fencePts
    .filter((p) => p.s >= 0.24)
    .map((p, idx) => (idx === 0 ? "M" : "L") + pt((p.xIn + p.xOut) * 0.5, p.yTop - 2.2 * p.s))
    .join("");

  // Vertical bamboo posts & batched black hemp cross-lashings (男結び)
  const posts = [];
  const lashPaths = [];
  const postCount = 10;
  for (let i = 0; i < postCount; i++) {
    const t = (i / (postCount - 1)) ** 1.55;
    const s = 0.17 + 0.89 * t;
    const p = pathPoint(s);
    const x = isLeft ? p.xLFence : p.xRFence;
    const pw = 8.4 * p.s;
    const yB = p.gy + 3 * p.s;
    const yT = p.yFenceTop - 5 * p.s;
    const postCol = isLeft ? "#2e2720" : "#5a4d3d";
    const postHi = isLeft ? "#72654e" : "#a7986c";

    posts.push(
      `<rect x="${f(x - pw * 0.5)}" y="${f(yT)}" width="${f(pw)}" height="${f(yB - yT)}" rx="${f(1.4 * p.s)}" fill="${postCol}" stroke="#14100d" stroke-width="${f(Math.max(0.6, 1.2 * p.s))}"/>` +
        `<path d="M${pt(x - pw * 0.25, yT + 2 * p.s)}V${f(yB - 2 * p.s)}" stroke="${postHi}" stroke-width="${f(Math.max(0.7, 1.6 * p.s))}" opacity=".6"/>`
    );

    if (s >= 0.24) {
      for (const fr of railFracs) {
        const ly = lerp(yB, yT + 5 * p.s, fr);
        const kx = pw * 0.72;
        const ky = 4.8 * p.s;
        lashPaths.push(
          `M${pt(x - kx, ly - ky)}L${pt(x + kx, ly + ky)}M${pt(x + kx, ly - ky)}L${pt(x - kx, ly + ky)}`
        );
      }
    }
  }

  const clipId = isLeft ? "fence-clip-l" : "fence-clip-r";
  const body =
    `<polygon points="${poly(wallPoly)}" fill="${isLeft ? "url(#twig-shadow)" : "url(#twig-sunlit)"}"/>` +
    `<g clip-path="url(#${clipId})">${twigsSvg}</g>` +
    `<polygon points="${poly(capTopPoly)}" fill="${isLeft ? "#362b23" : "#574738"}" stroke="#18130f" stroke-width="1"/>` +
    `<path d="${capEdgeLine}" fill="none" stroke="${isLeft ? "#6e604b" : "#a39166"}" stroke-width="1.8" opacity="${isLeft ? ".44" : ".7"}"/>` +
    rails.join("") +
    posts.join("") +
    `<path d="${lashPaths.join("")}" fill="none" stroke="#13100e" stroke-width="2.1" stroke-linecap="round"/>`;

  const spec =
    railSpecs.join("") +
    `<path d="${capSpecLine}" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" opacity="${isLeft ? ".32" : ".54"}"/>`;

  return {
    clipDef: `<clipPath id="${clipId}"><polygon points="${poly(wallPoly)}"/></clipPath>`,
    body,
    spec
  };
}

function buildSubjectAndReflection() {
  const random = rng(88531);
  const defs =
    linear("hero-culm-lit", [
      [0, "#d7e87a"],
      [0.16, "#98b850"],
      [0.46, "#557d3b"],
      [0.78, "#223b24"],
      [0.93, "#192d1b"],
      [1, "#2f4d32"]
    ], 'x2="1" y2="0"') +
    linear("hero-culm-deep", [
      [0, "#b8d06b"],
      [0.18, "#7c9e4b"],
      [0.52, "#416834"],
      [0.84, "#1a301d"],
      [1, "#274129"]
    ], 'x2="1" y2="0"') +
    linear("forest-bank", [
      [0, "#2f492d"],
      [0.45, "#213621"],
      [1, "#131f15"]
    ]) +
    linear("gravel-path", [
      [0, "#c8ccb7"],
      [0.24, "#dbd5c0"],
      [0.64, "#c5c0ad"],
      [1, "#9a9c91"]
    ]) +
    linear("kerb-left", [
      [0, "#6d7674"],
      [0.55, "#4c5453"],
      [1, "#333938"]
    ]) +
    linear("kerb-right", [
      [0, "#979c92"],
      [0.5, "#6b726f"],
      [1, "#444b49"]
    ]) +
    linear("twig-shadow", [
      [0, "#312720"],
      [0.55, "#231c17"],
      [1, "#17120f"]
    ]) +
    linear("twig-sunlit", [
      [0, "#514235"],
      [0.52, "#392e25"],
      [1, "#241c17"]
    ]) +
    linear("rail-shadow", [
      [0, "#756a4b"],
      [0.5, "#4b4330"],
      [1, "#2a241b"]
    ], 'x2="0" y2="1"') +
    linear("rail-sunlit", [
      [0, "#bcad74"],
      [0.45, "#83764c"],
      [1, "#453c27"]
    ], 'x2="0" y2="1"') +
    linear("sun-pool-grad", [
      [0, "#f5efcf", 0],
      [0.24, "#f5efcf", 0.34],
      [0.5, "#f2ebd0", 0.56],
      [0.76, "#ebe3ba", 0.32],
      [1, "#d8d1ab", 0]
    ], 'x2=".26" y2="1"') +
    linear("shade-band-grad", [
      [0, "#3b4f47", 0],
      [0.26, "#3b4f47", 0.22],
      [0.5, "#42554d", 0.36],
      [0.74, "#4b5e55", 0.2],
      [1, "#55685d", 0]
    ], 'x2=".24" y2="1"') +
    glow("bend-mist-fade", "#e7efd0", 0.88) +
    glow("dapple-soft-glow", "#f7f2d6", 0.52) +
    '<filter id="gravel-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.52 0.85" numOctaves="3" seed="29"/>' +
    '<feColorMatrix type="matrix" values="0 0 0 0 .25 0 0 0 0 .24 0 0 0 0 .20 0 .35 .38 .27 0"/>' +
    '<feComponentTransfer><feFuncA type="linear" slope="0.16"/></feComponentTransfer>' +
    "</filter>" +
    leafSprayDef("subj-leaf", true);

  const stepN = 30;
  const stepPts = [];
  for (let i = 0; i <= stepN; i++) {
    const k = (i / stepN) ** 1.65;
    stepPts.push(pathPoint(0.11 + 1.01 * k));
  }

  const pathLeft = stepPts.map((p) => [p.xL, p.gy]);
  const pathRight = [...stepPts].reverse().map((p) => [p.xR, p.gy]);
  const fullPathPoly = [...pathLeft, ...pathRight];

  const kerbLPoly = [
    ...stepPts.map((p) => [p.xL - p.kerbW, p.gy - 3 * p.s]),
    ...[...stepPts].reverse().map((p) => [p.xL + 2 * p.s, p.gy + 2 * p.s])
  ];
  const kerbRPoly = [
    ...stepPts.map((p) => [p.xR - 2 * p.s, p.gy + 2 * p.s]),
    ...[...stepPts].reverse().map((p) => [p.xR + p.kerbW, p.gy - 3 * p.s])
  ];

  // Organic dappled morning sunlight pools & soft tree-shadow sweeps across the gravel path
  const dappleBands =
    `<polygon points="480,378 680,384 645,428 410,410" fill="url(#sun-pool-grad)"/>` +
    `<polygon points="405,398 690,418 680,468 345,436" fill="url(#shade-band-grad)"/>` +
    `<polygon points="325,424 720,452 738,514 265,474" fill="url(#sun-pool-grad)"/>` +
    `<polygon points="250,462 752,498 776,558 198,512" fill="url(#shade-band-grad)"/>` +
    `<polygon points="180,500 784,544 806,616 140,574" fill="url(#sun-pool-grad)"/>` +
    `<ellipse cx="525" cy="462" rx="140" ry="26" transform="rotate(10 525 462)" fill="url(#dapple-soft-glow)"/>` +
    `<ellipse cx="475" cy="548" rx="185" ry="34" transform="rotate(9 475 548)" fill="url(#dapple-soft-glow)"/>` +
    `<path d="${stepPts.map((p, i) => (i === 0 ? "M" : "L") + pt(p.cx, p.gy)).join("")}" fill="none" stroke="#eee8d2" stroke-width="58" opacity=".16" stroke-linecap="round"/>`;

  const pathSpecs = [
    `<ellipse cx="556" cy="396" rx="88" ry="13" transform="rotate(9 556 396)" fill="white" opacity=".11"/>` +
      `<ellipse cx="556" cy="396" rx="56" ry="8" transform="rotate(9 556 396)" fill="white" opacity=".15"/>`,
    `<ellipse cx="515" cy="466" rx="146" ry="23" transform="rotate(10 515 466)" fill="white" opacity=".13"/>` +
      `<ellipse cx="515" cy="466" rx="96" ry="14" transform="rotate(10 515 466)" fill="white" opacity=".18"/>`,
    `<ellipse cx="472" cy="552" rx="194" ry="32" transform="rotate(9 472 552)" fill="white" opacity=".14"/>` +
      `<ellipse cx="472" cy="552" rx="132" ry="20" transform="rotate(9 472 552)" fill="white" opacity=".2"/>`
  ];

  const kerbJoints = [];
  const mossCushions = [];
  const fallenLeaves = [];
  for (let i = 0; i < stepN; i++) {
    const a = stepPts[i];
    const b = stepPts[i + 1];
    if (a.s > 0.24) {
      kerbJoints.push(
        `M${pt(a.xL - a.kerbW, a.gy - 2 * a.s)}L${pt(a.xL + 1.5 * a.s, a.gy + 1.5 * a.s)}` +
          `M${pt(a.xR - 1.5 * a.s, a.gy + 1.5 * a.s)}L${pt(a.xR + a.kerbW, a.gy - 2 * a.s)}`
      );
      if (i % 2 === 0) {
        const yMid = (a.gy + b.gy) * 0.5;
        const sMid = (a.s + b.s) * 0.5;
        const xLm = (a.xL + b.xL) * 0.5 - a.kerbW * 0.65;
        const xRm = (a.xR + b.xR) * 0.5 + a.kerbW * 0.65;
        mossCushions.push(
          `<ellipse cx="${f(xLm)}" cy="${f(yMid)}" rx="${f(11 * sMid)}" ry="${f(3.8 * sMid)}" fill="${i % 4 === 0 ? "#4c7235" : "#3a5c2c"}" opacity=".8"/>` +
            `<ellipse cx="${f(xRm)}" cy="${f(yMid)}" rx="${f(11 * sMid)}" ry="${f(3.8 * sMid)}" fill="${i % 4 === 0 ? "#5a803c" : "#446732"}" opacity=".8"/>`
        );
      }
    }
    if (a.s > 0.34 && i % 4 === 2) {
      const lx = lerp(a.xL, a.xR, 0.14 + random() * 0.72);
      const ly = lerp(a.gy, b.gy, random());
      fallenLeaves.push(
        `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="${f(4.2 * a.s)}" ry="${f(1.2 * a.s)}" transform="rotate(${Math.round(random() * 50 - 25)} ${f(lx)} ${f(ly)})" fill="#b8ad7e" opacity=".55"/>`
      );
    }
  }

  // Hero-mid bamboo culms immediately behind both kurohogaki fences
  const heroCulms = [
    // Left flank curving gracefully rightward toward the misty bend (far -> near)
    [544, 388, 9.8, -4, 3, "deep", 0.84],
    [514, 400, 11.8, 5, -3, "lit", 0.90],
    [478, 418, 13.8, -6, 4, "deep", 0.94],
    [434, 440, 16.0, 5, -5, "lit", 0.96],
    [384, 466, 18.4, -7, 5, "lit", 0.98],
    [328, 492, 21.0, 7, -6, "deep", 0.99],
    [266, 522, 23.6, -6, 5, "lit", 1.0],
    [206, 552, 25.8, 8, -6, "deep", 1.0],
    [162, 578, 27.6, -7, 5, "lit", 1.0],
    // Right flank behind kurohogaki (far -> near)
    [664, 386, 10.2, 5, -3, "lit", 0.86],
    [688, 404, 12.4, -4, 4, "deep", 0.92],
    [714, 428, 14.8, 7, -4, "lit", 0.95],
    [740, 456, 17.6, -6, 5, "lit", 0.97],
    [768, 488, 20.4, 7, -5, "deep", 0.99],
    [796, 526, 23.2, -7, 5, "lit", 1.0],
    [822, 562, 25.8, 6, -5, "deep", 1.0]
  ];

  const culmBodies = [];
  const culmSpecs = [];
  const culmBranches = [];

  for (let i = 0; i < heroCulms.length; i++) {
    const [x, yb, w, lean, bow, kind, op] = heroCulms[i];
    const { body, spec } = renderBambooCulm({
      xBot: x,
      yBot: yb,
      wBot: w,
      xTop: x + lean,
      yTop: -26,
      wTop: w * 0.81,
      bow,
      fill: kind === "lit" ? "url(#hero-culm-lit)" : "url(#hero-culm-deep)",
      nodeDark: "#112214",
      nodeWax: "#d4e398",
      nodeStart: 28 + (i % 3) * 12,
      nodeStep: Math.max(32, w * 2.75),
      nodeGrow: 0.075,
      nodeAlpha: 0.88,
      striations: w >= 18,
      opacity: op,
      includeSpec: true,
      specAlpha: kind === "lit" ? 0.72 : 0.48
    });
    culmBodies.push(body);
    culmSpecs.push(spec);

    if (w >= 15 && i % 3 === 1) {
      const dir = x < 500 ? 1 : -1;
      const by = Math.round(52 + (i % 4) * 28);
      const bx = f(lerp(x, x + lean, (yb - by) / (yb + 26)));
      const sc = f(0.48 + (i % 3) * 0.08);
      culmBranches.push(
        `<use href="#subj-leaf" transform="translate(${bx} ${by}) scale(${f(dir * sc)} ${sc}) rotate(${dir * 8})" fill="${kind === "lit" ? "#6d9843" : "#3a5f31"}" opacity=".84"/>`
      );
    }
  }

  const leftFence = renderKurohogaki("left", stepPts);
  const rightFence = renderKurohogaki("right", stepPts);

  const kerbRightSpec = stepPts
    .filter((p) => p.s >= 0.25)
    .map((p, idx) => (idx === 0 ? "M" : "L") + pt(p.xR + 3 * p.s, p.gy))
    .join("");

  // Soft mossy undergrowth cushions behind fences so hero stalks root organically into forest earth
  const bankMoss =
    `<path d="M0 374q160 12 315 58l120 45v123H0Z" fill="#213821" opacity=".86"/>` +
    `<path d="M960 368q-120 14-215 62l-65 48v122H960Z" fill="#1e341f" opacity=".86"/>` +
    `<ellipse cx="145" cy="542" rx="125" ry="38" fill="#2d4c29" opacity=".68"/>` +
    `<ellipse cx="285" cy="495" rx="95" ry="26" fill="#284326" opacity=".64"/>` +
    `<ellipse cx="835" cy="532" rx="115" ry="36" fill="#2b4827" opacity=".68"/>`;

  const pathClip =
    `<clipPath id="path-clip"><polygon points="${poly(fullPathPoly)}"/></clipPath>` +
    leftFence.clipDef +
    rightFence.clipDef;

  const subjectBody =
    `<path d="M0 348Q240 356 485 368L700 368Q840 354 960 344V600H0Z" fill="url(#forest-bank)"/>` +
    bankMoss +
    culmBodies.join("") +
    culmBranches.join("") +
    `<polygon points="${poly(fullPathPoly)}" fill="url(#gravel-path)"/>` +
    dappleBands +
    `<rect width="960" height="600" filter="url(#gravel-grain)" clip-path="url(#path-clip)"/>` +
    fallenLeaves.join("") +
    `<polygon points="${poly(kerbLPoly)}" fill="url(#kerb-left)"/>` +
    `<polygon points="${poly(kerbRPoly)}" fill="url(#kerb-right)"/>` +
    `<path d="${kerbJoints.join("")}" fill="none" stroke="#282f2d" stroke-width="1.2" opacity=".68"/>` +
    mossCushions.join("") +
    leftFence.body +
    rightFence.body +
    // Soft radial mist pool smoothly melting the far curve exit into distance haze
    `<ellipse cx="614" cy="368" rx="115" ry="52" fill="url(#bend-mist-fade)"/>`;

  const subject = svg(defs + pathClip, subjectBody);
  const subjectReflection = svg(
    "",
    culmSpecs.join("") +
      leftFence.spec +
      rightFence.spec +
      pathSpecs.join("") +
      `<path d="${kerbRightSpec}" fill="none" stroke="white" stroke-width="2.4" opacity=".42"/>`
  );

  return { subject, subjectReflection };
}

function buildGlow() {
  const defs =
    linear("morning-beam-a", [
      [0, "#fff9d6", 0.34],
      [0.54, "#e7f1b0", 0.16],
      [1, "#c8df95", 0]
    ], 'x2=".72" y2="1"') +
    linear("morning-beam-b", [
      [0, "#f9f4c4", 0.25],
      [0.58, "#d9ea9d", 0.11],
      [1, "#bcd78c", 0]
    ], 'x2=".72" y2="1"') +
    glow("clearing-bloom", "#f6fad5", 0.44) +
    glow("canopy-flare", "#fff9d8", 0.36) +
    '<filter id="beam-soft" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1040" height="680"><feGaussianBlur stdDeviation="14"/></filter>' +
    '<filter id="beam-crisp" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1040" height="680"><feGaussianBlur stdDeviation="6"/></filter>';

  const body =
    `<g filter="url(#beam-soft)">` +
    `<polygon points="24,0 132,0 598,462 462,506" fill="url(#morning-beam-a)"/>` +
    `<polygon points="154,0 264,0 682,434 574,472" fill="url(#morning-beam-b)"/>` +
    `<polygon points="292,0 384,0 748,398 662,426" fill="url(#morning-beam-a)"/>` +
    `<polygon points="0,84 74,46 472,562 324,598" fill="url(#morning-beam-b)"/>` +
    `<polygon points="416,0 492,0 792,356 724,378" fill="url(#morning-beam-b)"/>` +
    `</g>` +
    `<g filter="url(#beam-crisp)">` +
    `<polygon points="86,0 124,0 548,472 494,492" fill="url(#morning-beam-a)" opacity=".72"/>` +
    `<polygon points="214,0 250,0 648,440 602,458" fill="url(#morning-beam-b)" opacity=".68"/>` +
    `<polygon points="20,96 54,72 414,562 356,584" fill="url(#morning-beam-a)" opacity=".58"/>` +
    `</g>` +
    `<ellipse cx="618" cy="326" rx="164" ry="98" fill="url(#clearing-bloom)"/>` +
    `<ellipse cx="168" cy="36" rx="220" ry="125" fill="url(#canopy-flare)"/>`;

  return svg(defs, body);
}

function buildNearAndReflection() {
  const random = rng(95173);
  const defs =
    linear("near-culm-a", [
      [0, "#cde474"],
      [0.14, "#85aa48"],
      [0.44, "#406732"],
      [0.78, "#162919"],
      [0.93, "#102013"],
      [1, "#253e27"]
    ], 'x2="1" y2="0"') +
    linear("near-culm-b", [
      [0, "#b8d465"],
      [0.16, "#6d9240"],
      [0.48, "#34592a"],
      [0.82, "#132416"],
      [1, "#213823"]
    ], 'x2="1" y2="0"') +
    leafSprayDef("near-leaf", true) +
    fernDef;

  const nearSpecs = [
    [16, 626, 46, 26, -6, "a", 0.85],
    [68, 626, 35, 58, 5, "b", 0.68],
    [118, 626, 28, 129, -5, "a", 0.78],
    [156, 626, 21, 146, 4, "b", 0.56],
    [806, 626, 22, 818, -4, "a", 0.62],
    [850, 626, 31, 838, 6, "b", 0.66],
    [900, 626, 40, 912, -5, "a", 0.82],
    [948, 626, 48, 936, 6, "b", 0.74]
  ];

  const nearCulms = [];
  const nearCulmSpecs = [];
  for (let i = 0; i < nearSpecs.length; i++) {
    const [x, yb, w, xt, bow, kind, specA] = nearSpecs[i];
    const { body, spec } = renderBambooCulm({
      xBot: x,
      yBot: yb,
      wBot: w,
      xTop: xt,
      yTop: -30,
      wTop: w * 0.84,
      bow,
      fill: kind === "a" ? "url(#near-culm-a)" : "url(#near-culm-b)",
      nodeDark: "#0b180d",
      nodeWax: "#d4e696",
      nodeStart: 36 + (i % 4) * 14,
      nodeStep: Math.max(46, w * 1.68),
      nodeGrow: 0.08,
      nodeAlpha: 0.94,
      striations: true,
      includeSpec: true,
      specAlpha: specA
    });
    nearCulms.push(body);
    nearCulmSpecs.push(spec);
  }

  // Feathery drooping bamboo branch sprays draping gracefully from upper corners
  const foliage = [];
  const foliageSpecs = [];
  const leafDark = ["#122316", "#1c3520", "#294a29", "#396131"];
  const leafSun = ["#5a833b", "#7da648", "#a1c456"];

  const addCornerSprays = (xMin, xMax, yMin, yMax, count, isLeft) => {
    for (let i = 0; i < count; i++) {
      const u = random();
      const v = random();
      const x = f(xMin + (xMax - xMin) * (isLeft ? u ** 1.3 : 1 - u ** 1.3));
      const y = f(yMin + (yMax - yMin) * (v ** 1.25));
      const sc = f(0.8 + random() * 0.95);
      const sx = f(isLeft ? sc : -sc);
      const rot = Math.round((random() - 0.5) * 30 + (isLeft ? 8 : -8));
      const sunlit = (isLeft && u > 0.45) || (!isLeft && u > 0.52 && v < 0.72);
      const color = sunlit
        ? leafSun[i % leafSun.length]
        : leafDark[i % leafDark.length];
      const op = f(0.76 + random() * 0.24);
      const xform = `translate(${x} ${y}) scale(${sx} ${sc}) rotate(${rot})`;
      foliage.push(`<use href="#near-leaf" transform="${xform}" fill="${color}" opacity="${op}"/>`);
      if (sunlit && i % 2 === 0) {
        foliageSpecs.push(
          `<use href="#near-leaf-spec" transform="${xform}" fill="white" opacity="${f(0.45 + random() * 0.35)}"/>`
        );
      }
    }
  };

  addCornerSprays(-18, 265, -14, 170, 20, true);
  addCornerSprays(695, 978, -14, 165, 20, false);

  const lowerFoliage =
    `<path d="M-20 538q92 8 176 48l34 34H-20ZM980 536q-88 10-168 48l-36 36H980Z" fill="#152418"/>` +
    `<ellipse cx="52" cy="578" rx="68" ry="22" fill="#2c4b27" opacity=".88"/>` +
    `<ellipse cx="908" cy="576" rx="68" ry="22" fill="#32552b" opacity=".88"/>` +
    `<use href="#near-fern" transform="translate(8 598) rotate(-14) scale(1.25)" fill="#1d361e"/>` +
    `<use href="#near-fern" transform="translate(36 604) rotate(8) scale(1.1)" fill="#31572a"/>` +
    `<use href="#near-fern" transform="translate(76 594) rotate(22) scale(.92)" fill="#4c7434"/>` +
    `<use href="#near-fern" transform="translate(18 576) rotate(-28) scale(.86)" fill="#628a3d"/>` +
    `<use href="#near-fern" transform="translate(950 598) scale(-1.25 1.25) rotate(-12)" fill="#1c351e"/>` +
    `<use href="#near-fern" transform="translate(918 604) scale(-1.12 1.12) rotate(10)" fill="#355d2c"/>` +
    `<use href="#near-fern" transform="translate(874 592) scale(-.94 .94) rotate(24)" fill="#59833a"/>` +
    `<use href="#near-fern" transform="translate(936 574) scale(-.85 .85) rotate(-26)" fill="#759b44"/>`;

  const nearBody =
    nearCulms.join("") +
    lowerFoliage +
    foliage.join("");

  const near = svg(defs, nearBody);
  const nearReflection = svg(
    leafSprayDef("near-leaf-spec", false),
    nearCulmSpecs.join("") + foliageSpecs.join("")
  );

  return { near, nearReflection };
}

export function bamboo() {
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
