import { glow, linear, rng, svg } from "./place-art.mjs";

const f = (value) => Number(value.toFixed(1));
const pt = (x, y) => f(x) + " " + f(y);
const poly = (points) => points.map(([x, y]) => f(x) + "," + f(y)).join(" ");

function quadMid(x0, y0, xm, ym, x2, y2) {
  return [2 * xm - 0.5 * (x0 + x2), 2 * ym - 0.5 * (y0 + y2)];
}

function bandPath(x0, y0t, y0b, xmt, ymt, xmb, ymb, x2, y2t, y2b) {
  const [qtX, qtY] = quadMid(x0, y0t, xmt, ymt, x2, y2t);
  const [qbX, qbY] = quadMid(x2, y2b, xmb, ymb, x0, y0b);
  return `M${pt(x0, y0t)}Q${pt(qtX, qtY)} ${pt(x2, y2t)}L${pt(x2, y2b)}Q${pt(qbX, qbY)} ${pt(x0, y0b)}Z`;
}

// Narrower, organically winding S-to-rightward Senbon Torii corridor.
// u in [0, 1]: u = 0 is closest inside-tunnel gate (s = 0.86), u = 1 is deepest turn (s = 0.16).
// Deep bend closes smoothly behind the right-hand pillar curtain (xL reaches ~614 > inner xR ~605).
function tunnelCurve(u) {
  const s = u >= 0 ? 0.86 - 0.70 * (u ** 0.88) : 0.86 - 0.58 * u;
  const cx = u >= 0 ? 452 + 190 * (u ** 1.45) : 452;
  const gy = u >= 0 ? 544 - 186 * (u ** 0.9) : 544 - 170 * u;
  const theta = u >= 0 ? 0.42 * (u ** 1.3) : 0;
  const yawCos = Math.cos(theta);
  const sL = s * (1 - 0.06 * Math.max(0, u));
  const sR = s * (1 + 0.04 * Math.max(0, u));
  const hw = 228 * s * yawCos;
  const xL = cx - hw;
  const xR = cx + hw;
  const gyL = gy - 7 * Math.max(0, u) * s;
  const gyR = gy + 4 * Math.max(0, u) * s;
  return { u, cx, gy, gyL, gyR, xL, xR, s, sL, sR, bend: Math.max(0, u) };
}

function heroGateSpec() {
  return {
    u: -0.15,
    cx: 480,
    gy: 576,
    gyL: 576,
    gyR: 576,
    xL: 140,
    xR: 820,
    s: 1.0,
    sL: 1.0,
    sR: 1.0,
    bend: 0
  };
}

function renderToriiGate(g, opts = {}) {
  const { cx, gy, gyL, gyR, xL, xR, s, sL, sR } = g;
  const isNear = Boolean(opts.isNear);
  const isMid = Boolean(opts.isMid);
  const detail = !isMid && (s >= 0.42 || isNear);

  // Taller, intimate Senbon Torii proportions; hero gate slightly wider to frame stone lantern & tunnel mouth.
  const heightFactor = isNear ? 506 : 522;
  const pH_L = heightFactor * sL;
  const pH_R = heightFactor * sR;
  const batterL = (isNear ? 24 : 21) * sL;
  const batterR = (isNear ? 24 : 21) * sR;
  const xLb = xL;
  const xLt = xL + batterL;
  const xRb = xR;
  const xRt = xR - batterR;
  const yLt = gyL - pH_L;
  const yRt = gyR - pH_R;

  const rBase = isNear ? 38 : 28;
  const rTopBase = isNear ? 32 : 24;
  const rBotL = rBase * sL;
  const rTopL = rTopBase * sL;
  const rBotR = rBase * sR;
  const rTopR = rTopBase * sR;

  const nemH_L = 80 * sL;
  const nemH_R = 80 * sR;
  const nemBotL = rBotL * 1.12;
  const nemTopL = rBotL * 1.04;
  const nemBotR = rBotR * 1.12;
  const nemTopR = rBotR * 1.04;

  // Nuki horizontal tie-beam
  const fracNuki = 0.81;
  const nukiYL = gyL - pH_L * fracNuki;
  const nukiYR = gyR - pH_R * fracNuki;
  const nukiHL = 24 * sL;
  const nukiHR = 24 * sR;
  const xL_nuki = xLb + batterL * fracNuki;
  const xR_nuki = xRb - batterR * fracNuki;
  const rL_nuki = rBotL + (rTopL - rBotL) * fracNuki;
  const rR_nuki = rBotR + (rTopR - rBotR) * fracNuki;
  const nukiOutL = xL_nuki - rL_nuki - (isNear ? 44 : 34) * sL;
  const nukiOutR = xR_nuki + rR_nuki + (isNear ? 44 : 34) * sR;

  // Shimaki + Kasagi curved lintel with authentic upturned sori tips
  const yMidShimBot = (yLt + yRt) * 0.5 + 4 * s;
  const shimOverL = (isNear ? 102 : 82) * sL;
  const shimOverR = (isNear ? 102 : 82) * sR;
  const xShimL = xLt - shimOverL;
  const xShimR = xRt + shimOverR;
  const yShimL_bot = yLt - 21 * sL;
  const yShimR_bot = yRt - 21 * sR;
  const yShimL_top = yShimL_bot - 16 * sL;
  const yShimR_top = yShimR_bot - 16 * sR;
  const yMidShimTop = yMidShimBot - 18 * s;

  const kasOverL = 15 * sL;
  const kasOverR = 15 * sR;
  const xKasL = xShimL - kasOverL;
  const xKasR = xShimR + kasOverR;
  const yKasL_bot = yShimL_top + 1 * sL;
  const yKasR_bot = yShimR_top + 1 * sR;
  const yKasL_top = yKasL_bot - 17 * sL;
  const yKasR_top = yKasR_bot - 17 * sR;
  const yMidKasTop = yMidShimTop - 18 * s;

  // Extend pillar tops slightly behind shimaki so curved joints never gap
  const extL = 16 * sL;
  const extR = 16 * sR;
  const dxL = batterL * (extL / pH_L);
  const dxR = batterR * (extR / pH_R);
  const leftPillarPoly = [
    [xLt + dxL - rTopL * 0.98, yLt - extL],
    [xLt + dxL + rTopL * 0.98, yLt - extL],
    [xLb + rBotL, gyL],
    [xLb - rBotL, gyL]
  ];
  const rightPillarPoly = [
    [xRt - dxR - rTopR * 0.98, yRt - extR],
    [xRt - dxR + rTopR * 0.98, yRt - extR],
    [xRb + rBotR, gyR],
    [xRb - rBotR, gyR]
  ];

  const nemLeftPoly = [
    [xLb - nemTopL, gyL - nemH_L],
    [xLb + nemTopL, gyL - nemH_L],
    [xLb + nemBotL, gyL + 4 * sL],
    [xLb - nemBotL, gyL + 4 * sL]
  ];
  const nemRightPoly = [
    [xRb - nemTopR, gyR - nemH_R],
    [xRb + nemTopR, gyR - nemH_R],
    [xRb + nemBotR, gyR + 4 * sR],
    [xRb - nemBotR, gyR + 4 * sR]
  ];

  const nukiPoly = [
    [nukiOutL + 4 * sL, nukiYL - nukiHL * 0.5],
    [nukiOutR - 4 * sR, nukiYR - nukiHR * 0.5],
    [nukiOutR, nukiYR + nukiHR * 0.5],
    [nukiOutL, nukiYL + nukiHL * 0.5]
  ];

  const shimakiPath = bandPath(
    xShimL, yShimL_top, yShimL_bot,
    cx, yMidShimTop, cx, yMidShimBot,
    xShimR, yShimR_top, yShimR_bot
  );
  const kasagiPath = bandPath(
    xKasL, yKasL_top, yKasL_bot,
    cx, yMidKasTop, cx, yMidShimTop + 1 * s,
    xKasR, yKasR_top, yKasR_bot
  );

  const [eaveQX, eaveQY] = quadMid(xShimL, yShimL_bot, cx, yMidShimBot, xShimR, yShimR_bot);
  const kasagiRim = (() => {
    const [qX, qY] = quadMid(xKasL + 2 * sL, yKasL_top + 1.5 * s, cx, yMidKasTop + 1.5 * s, xKasR - 2 * sR, yKasR_top + 1.5 * s);
    return `M${pt(xKasL + 2 * sL, yKasL_top + 1.5 * s)}Q${pt(qX, qY)} ${pt(xKasR - 2 * sR, yKasR_top + 1.5 * s)}`;
  })();

  // Sleek vermilion gakuzuka central strut (no oversized black slab on front approach)
  const gakW = (isNear ? 16 : 14) * s;
  const yMidNuki = (nukiYL + nukiYR) * 0.5;
  const gakPoly = [
    [cx - gakW, yMidShimBot - 3 * s],
    [cx + gakW, yMidShimBot - 3 * s],
    [cx + gakW * 1.04, yMidNuki - nukiHR * 0.44],
    [cx - gakW * 1.04, yMidNuki - nukiHR * 0.44]
  ];

  const wedge = (xEdge, yTop, dir, sc) => {
    const w = 11 * sc, h = 9.5 * sc;
    return `<polygon points="${poly([[xEdge, yTop], [xEdge, yTop - h], [xEdge + dir * w, yTop]])}" fill="#1b171b"/>`;
  };

  // Subtle woodgrain & cylindrical lacquer highlights on pure vermilion pillars (no front 奉納 text)
  let grain = "";
  if (isNear) {
    grain =
      `<path d="M${pt(xLt - rTopL * 0.14, yLt + 24)}L${pt(xLb - rBotL * 0.14, gyL - nemH_L - 8)}M${pt(xLt + rTopL * 0.34, yLt + 30)}L${pt(xLb + rBotL * 0.34, gyL - nemH_L - 8)}M${pt(xRt - rTopR * 0.16, yRt + 24)}L${pt(xRb - rBotR * 0.16, gyR - nemH_R - 8)}M${pt(xRt + rTopR * 0.32, yRt + 30)}L${pt(xRb + rBotR * 0.32, gyR - nemH_R - 8)}" stroke="#2d0c0c" stroke-width="1.2" opacity=".24"/>` +
      `<path d="M${pt(xLt - rTopL * 0.58, yLt + 18)}L${pt(xLb - rBotL * 0.58, gyL - nemH_L - 8)}M${pt(xRt - rTopR * 0.58, yRt + 18)}L${pt(xRb - rBotR * 0.58, gyR - nemH_R - 8)}" stroke="#ffb682" stroke-width="3.4" stroke-linecap="round" opacity=".52"/>`;
  } else if (s >= 0.48) {
    grain = `<path d="M${pt(xRt - rTopR * 0.56, yRt + 12 * sR)}L${pt(xRb - rBotR * 0.56, gyR - nemH_R - 4 * sR)}" stroke="#ffaa72" stroke-width="${f(2.2 * sR)}" stroke-linecap="round" opacity=".35"/>`;
  }

  const underNukiShadow = (xC, r, yTop, h, sc) =>
    `<path d="M${pt(xC - r * 0.98, yTop + h * 0.48)}L${pt(xC + r * 0.98, yTop + h * 0.48)}L${pt(xC + r * 0.98, yTop + h * 0.48 + 13 * sc)}L${pt(xC - r * 0.98, yTop + h * 0.48 + 6 * sc)}Z" fill="#2d0a0b" opacity=".54"/>`;

  const underEaveShadow = (xTop, yTop, rTop, sc) =>
    `<path d="M${pt(xTop - rTop * 1.02, yTop - 13 * sc)}L${pt(xTop + rTop * 1.02, yTop - 13 * sc)}L${pt(xTop + rTop * 1.02, yTop + 25 * sc)}L${pt(xTop - rTop * 1.02, yTop + 10 * sc)}Z" fill="#29090a" opacity=".64"/>`;

  const plinth = (xb, gyBase, rb, sc) =>
    `<polygon points="${poly([[xb - rb * 1.24, gyBase + 1 * sc], [xb + rb * 1.24, gyBase + 1 * sc], [xb + rb * 1.32, gyBase + 13 * sc], [xb - rb * 1.32, gyBase + 13 * sc]])}" fill="#4c524d" stroke="#2c312e" stroke-width="${f(Math.max(0.8, 1.4 * sc))}"/>`;

  const bayShade = opts.shadowed ? `<polygon points="${poly(leftPillarPoly)}" fill="#261322" opacity=".24"/>` : "";

  const body =
    `<g>` +
    (detail ? plinth(xLb, gyL, rBotL, sL) + plinth(xRb, gyR, rBotR, sR) : "") +
    `<polygon points="${poly(leftPillarPoly)}" fill="url(#pillar-vermilion)"/>` +
    `<polygon points="${poly(rightPillarPoly)}" fill="url(#pillar-vermilion)"/>` +
    bayShade +
    grain +
    (isMid ? "" : underEaveShadow(xLt, yLt, rTopL, sL) + underEaveShadow(xRt, yRt, rTopR, sR)) +
    (detail ? underNukiShadow(xL_nuki, rL_nuki, nukiYL, nukiHL, sL) + underNukiShadow(xR_nuki, rR_nuki, nukiYR, nukiHR, sR) : "") +
    `<polygon points="${poly(nemLeftPoly)}" fill="url(#nemaki-lacquer)"/>` +
    `<polygon points="${poly(nemRightPoly)}" fill="url(#nemaki-lacquer)"/>` +
    (detail
      ? `<path d="M${pt(xLb - nemTopL * 1.03, gyL - nemH_L)}h${f(nemTopL * 2.06)}M${pt(xRb - nemTopR * 1.03, gyR - nemH_R)}h${f(nemTopR * 2.06)}" stroke="#4a4d58" stroke-width="${f(2.2 * s)}" stroke-linecap="round"/>`
      : "") +
    `<polygon points="${poly(nukiPoly)}" fill="url(#lintel-vermilion)"/>` +
    (isMid
      ? ""
      : `<path d="M${pt(nukiOutL + 4 * sL, nukiYL - nukiHL * 0.45)}L${pt(nukiOutR - 4 * sR, nukiYR - nukiHR * 0.45)}" stroke="#f88450" stroke-width="${f(Math.max(1, 2.3 * s))}" opacity=".72"/>` +
        `<path d="M${pt(nukiOutL, nukiYL + nukiHL * 0.5)}L${pt(nukiOutR, nukiYR + nukiHR * 0.5)}" stroke="#3d0f11" stroke-width="${f(Math.max(1, 2.6 * s))}"/>`) +
    (detail
      ? wedge(xL_nuki - rL_nuki, nukiYL - nukiHL * 0.48, -1, sL) +
        wedge(xL_nuki + rL_nuki, nukiYL - nukiHL * 0.48, 1, sL) +
        wedge(xR_nuki - rR_nuki, nukiYR - nukiHR * 0.48, -1, sR) +
        wedge(xR_nuki + rR_nuki, nukiYR - nukiHR * 0.48, 1, sR)
      : "") +
    `<polygon points="${poly(gakPoly)}" fill="url(#pillar-vermilion)" stroke="#3b1011" stroke-width="${f(Math.max(0.7, 1.3 * s))}"/>` +
    (isNear
      ? `<polygon points="${poly([
          [cx - gakW * 0.55, yMidShimBot + 5],
          [cx + gakW * 0.55, yMidShimBot + 5],
          [cx + gakW * 0.55, yMidNuki - nukiHR * 0.52 - 5],
          [cx - gakW * 0.55, yMidNuki - nukiHR * 0.52 - 5]
        ])}" fill="#221719" stroke="#c59449" stroke-width="1.2"/>`
      : "") +
    `<path d="${shimakiPath}" fill="url(#lintel-vermilion)"/>` +
    `<path d="M${pt(xShimL, yShimL_bot)}Q${pt(eaveQX, eaveQY)} ${pt(xShimR, yShimR_bot)}" fill="none" stroke="#300a0b" stroke-width="${f(Math.max(1.1, 3.4 * s))}"/>` +
    `<path d="${kasagiPath}" fill="url(#kasagi-cap)"/>` +
    `<path d="${kasagiRim}" fill="none" stroke="#857a74" stroke-width="${f(Math.max(0.9, 2.1 * s))}" opacity=".76"/>` +
    `</g>`;

  // White-on-transparent specular mask strictly matching sunlit pillar lacquer rims, nemaki & lintel highlights
  let spec = "";
  if (!isMid && (isNear || s >= 0.36)) {
    const rimAlpha = isNear ? 0.88 : f(Math.min(0.76, 0.24 + s * 0.58));
    const nemAlpha = isNear ? 0.92 : f(Math.min(0.72, s * 0.65));
    const specStrip = (xTop, yTop, rTop, xBot, yBot, rBot, a, b) => [
      [xTop + rTop * a, yTop + 4 * s],
      [xTop + rTop * b, yTop + 4 * s],
      [xBot + rBot * b, yBot - (yBot - yTop) * 0.16],
      [xBot + rBot * a, yBot - (yBot - yTop) * 0.16]
    ];
    const leftSpec = specStrip(xLt, yLt, rTopL, xLb, gyL, rBotL, -0.82, -0.44);
    const rightSpec = specStrip(xRt, yRt, rTopR, xRb, gyR, rBotR, -0.86, -0.42);
    const nemSpecL = [
      [xLb - nemTopL * 0.72, gyL - nemH_L + 3 * sL],
      [xLb - nemTopL * 0.34, gyL - nemH_L + 3 * sL],
      [xLb - nemBotL * 0.34, gyL],
      [xLb - nemBotL * 0.72, gyL]
    ];
    const nemSpecR = [
      [xRb - nemTopR * 0.72, gyR - nemH_R + 3 * sR],
      [xRb - nemTopR * 0.34, gyR - nemH_R + 3 * sR],
      [xRb - nemBotR * 0.34, gyR],
      [xRb - nemBotR * 0.72, gyR]
    ];
    spec =
      `<g fill="white">` +
      `<polygon points="${poly(leftSpec)}" opacity="${f(rimAlpha * 0.72)}"/>` +
      `<polygon points="${poly(rightSpec)}" opacity="${rimAlpha}"/>` +
      `<polygon points="${poly(nemSpecL)}" opacity="${f(nemAlpha * 0.78)}"/>` +
      `<polygon points="${poly(nemSpecR)}" opacity="${nemAlpha}"/>` +
      `<path d="M${pt(nukiOutL + 8 * sL, nukiYL - nukiHL * 0.42)}L${pt(nukiOutR - 8 * sR, nukiYR - nukiHR * 0.42)}" stroke="white" stroke-width="${f(Math.max(1.2, 4 * s))}" opacity="${f(rimAlpha * 0.62)}"/>` +
      `<path d="${kasagiRim}" fill="none" stroke="white" stroke-width="${f(Math.max(1, 3 * s))}" opacity="${f(rimAlpha * 0.52)}"/>` +
      `</g>`;
  }

  return { body, spec };
}

function sharedToriiDefs() {
  return (
    linear("pillar-vermilion", [
      [0, "#ff9c59"],
      [0.14, "#f46a3e"],
      [0.44, "#c83622"],
      [0.78, "#7b1d18"],
      [0.95, "#4d1414"],
      [1, "#621d1b"]
    ], 'x2="1" y2="0"') +
    linear("lintel-vermilion", [
      [0, "#f46a3e"],
      [0.42, "#c83622"],
      [1, "#5c1717"]
    ], 'x2="0" y2="1"') +
    linear("kasagi-cap", [
      [0, "#464048"],
      [0.32, "#29262c"],
      [1, "#151317"]
    ], 'x2="0" y2="1"') +
    linear("nemaki-lacquer", [
      [0, "#383b46"],
      [0.22, "#1f2027"],
      [0.68, "#0f1014"],
      [1, "#181920"]
    ], 'x2="1" y2="0"')
  );
}

function buildDistance() {
  const random = rng(90421);
  const defs =
    linear("forest-sky", [
      [0, "#1c3029"],
      [0.28, "#2e4938"],
      [0.58, "#6a8361"],
      [0.84, "#c8aa6e"],
      [1, "#e7c47d"]
    ], 'x2=".25" y2="1"') +
    glow("canopy-sun", "#fff2c2", 0.78) +
    glow("bend-mist", "#ffe39d", 0.86) +
    linear("ridge-far", [[0, "#3c5445"], [1, "#22332a"]]) +
    linear("ridge-mid", [[0, "#2a3e33"], [1, "#18241d"]]) +
    linear("cedar-bark", [[0, "#6d5b44"], [0.35, "#364035"], [1, "#18211c"]], 'x2="1" y2="0"') +
    linear("mist-veil", [[0, "#f2cf8c", 0], [0.55, "#f3cc84", 0.48], [1, "#5c6d54", 0.14]]);

  const trunks = [];
  for (let i = 0; i < 28; i++) {
    const x = Math.round(18 + random() * 924);
    const far = i < 15;
    const base = far ? Math.round(345 + random() * 80) : Math.round(380 + random() * 145);
    const lean = Math.round((random() - 0.5) * 18);
    const w = far ? f(5 + random() * 9) : f(10 + random() * 20);
    const alpha = far ? f(0.28 + random() * 0.22) : f(0.45 + random() * 0.34);
    trunks.push(
      `<path d="M${x} ${base}L${x + lean} -10" stroke="url(#cedar-bark)" stroke-width="${w}" opacity="${alpha}"/>` +
      `<path d="M${f(x - w * 0.42)} ${base}L${f(x + lean - w * 0.42)} -10" stroke="#e4c283" stroke-width="${f(Math.max(1, w * 0.14))}" opacity="${f(alpha * 0.55)}"/>`
    );
  }

  const canopy = [];
  for (let i = 0; i < 46; i++) {
    const x = Math.round(random() * 960);
    const y = Math.round(-10 + random() * 215);
    const rx = Math.round(30 + random() * 64);
    const ry = Math.round(14 + random() * 26);
    const sunlit = x < 440 && y < 145;
    const fill = sunlit ? (i % 2 ? "#7f9660" : "#5a764c") : (i % 3 === 0 ? "#24392e" : "#2f4739");
    canopy.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${f(0.28 + random() * 0.36)}"/>`);
  }

  const body =
    `<rect width="960" height="600" fill="url(#forest-sky)"/>` +
    `<ellipse cx="165" cy="36" rx="340" ry="210" fill="url(#canopy-sun)"/>` +
    `<path d="M0 245q210-48 450-10t510-25v390H0Z" fill="url(#ridge-far)" opacity=".78"/>` +
    `<path d="M0 292q240-34 520 8t440-18v318H0Z" fill="url(#ridge-mid)" opacity=".88"/>` +
    trunks.join("") +
    canopy.join("") +
    `<ellipse cx="615" cy="336" rx="230" ry="130" fill="url(#bend-mist)"/>` +
    `<path d="M0 265h960v175H0Z" fill="url(#mist-veil)"/>`;

  return svg(defs, body);
}

function buildMidground() {
  const random = rng(44109);
  const defs =
    sharedToriiDefs() +
    linear("mid-hill", [[0, "#2b3e2e"], [0.5, "#1f2e24"], [1, "#131c18"]]) +
    linear("mid-bark", [[0, "#756045"], [0.35, "#363c32"], [1, "#181e1a"]], 'x2="1" y2="0"') +
    linear("mid-path", [[0, "#a79d86"], [0.55, "#7e786b"], [1, "#595751"]]) +
    linear("turn-haze", [[0, "#ffe4a1", 0.72], [0.42, "#f0c27a", 0.32], [1, "#f0c27a", 0]], 'x2="0" y2="1"');

  // Deep receding tunnel gates (u from 1.00 back-to-front to 0.54), 18 tightly-packed gates curving around the bend
  const deepCount = 18;
  const deepGates = [];
  const pathLeft = [];
  const pathRight = [];
  for (let i = 0; i < deepCount; i++) {
    const u = 1.0 - (i / (deepCount - 1)) * 0.46; // 1.00 -> 0.54
    const g = tunnelCurve(u);
    deepGates.push(g);
    pathLeft.push([g.xL - 22 * g.sL, g.gyL + 3 * g.sL]);
    pathRight.push([g.xR + 22 * g.sR, g.gyR + 3 * g.sR]);
  }
  const deepPathPoly = [...pathLeft, ...[...pathRight].reverse()];

  // Misty cedar woodland framing the outer bend behind the deep curve
  const deepTrees = [
    [340, 415, 11, 2, 0.56],
    [388, 405, 12, -3, 0.62],
    [438, 392, 10, 3, 0.54],
    [712, 392, 11, -3, 0.56],
    [764, 418, 14, 4, 0.66],
    [820, 438, 16, 5, 0.7]
  ].map(([tx, by, w, lean, op]) =>
    `<path d="M${tx} ${by}L${tx + lean} 20" stroke="url(#mid-bark)" stroke-width="${w}" opacity="${op}"/>` +
    `<path d="M${f(tx - w * 0.42)} ${by}L${f(tx + lean - w * 0.42)} 20" stroke="#e4c283" stroke-width="${f(Math.max(1, w * 0.14))}" opacity="${f(op * 0.5)}"/>`
  ).join("");

  // Soft forest undergrowth mounds around the far hillside bend
  const mounds = Array.from({ length: 14 }, (_, i) => {
    const mx = f(300 + random() * 540);
    const my = f(342 + random() * 65);
    const rx = f(38 + random() * 55);
    const ry = f(14 + random() * 18);
    return `<ellipse cx="${mx}" cy="${my}" rx="${rx}" ry="${ry}" fill="${i % 2 ? "#283b2a" : "#344b33"}" opacity=".72"/>`;
  }).join("");

  const gateBodies = [];
  for (let i = 0; i < deepGates.length; i++) {
    const g = deepGates[i];
    const { body } = renderToriiGate(g, { isMid: true, shadowed: i % 3 === 1 });
    gateBodies.push(body);
    if (i < 8) {
      const mistA = f(0.52 * (1 - i / 8));
      gateBodies.push(
        `<rect x="${f(g.xL - 65 * g.s)}" y="${f(g.gy - 545 * g.s)}" width="${f((g.xR - g.xL) + 130 * g.s)}" height="${f(565 * g.s)}" fill="url(#turn-haze)" opacity="${mistA}"/>`
      );
    }
  }

  const body =
    `<path d="M0 328q240 24 490 22t470-18V600H0Z" fill="url(#mid-hill)"/>` +
    deepTrees +
    mounds +
    `<polygon points="${poly(deepPathPoly)}" fill="url(#mid-path)"/>` +
    // Warm sunlit patches across the deep bend path
    `<ellipse cx="595" cy="392" rx="68" ry="18" fill="#ffe096" opacity=".46"/>` +
    gateBodies.join("") +
    // Soft golden mist around the disappearing curve
    `<ellipse cx="642" cy="342" rx="115" ry="64" fill="url(#turn-haze)" opacity=".45"/>`;

  return svg(defs, body);
}

function buildSubjectAndReflection() {
  const random = rng(314159);
  const defs =
    sharedToriiDefs() +
    linear("forest-floor", [[0, "#273828"], [0.5, "#1b2720"], [1, "#111815"]]) +
    linear("path-base", [[0, "#8d877a"], [0.52, "#747168"], [1, "#555755"]]) +
    linear("wall-left", [[0, "#666b64"], [0.5, "#454b48"], [1, "#2c3231"]]) +
    linear("wall-right", [[0, "#83857b"], [0.45, "#5a5f59"], [1, "#353a39"]]) +
    linear("mid-bark", [[0, "#705b42"], [0.32, "#353930"], [1, "#181d19"]], 'x2="1" y2="0"') +
    linear("dappled-sun", [[0, "#ffe59e", 0.58], [0.6, "#f5bf6b", 0.34], [1, "#e8a852", 0]], 'x2="1" y2=".45"') +
    linear("dappled-shade", [[0, "#1c1b2e", 0.56], [0.65, "#252337", 0.36], [1, "#1c1d2e", 0]], 'x2="1" y2=".35"') +
    // Subtle organic granite texture clipped strictly to stone flagstones and walls
    '<filter id="granite-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.38 0.68" numOctaves="3" seed="23"/>' +
    '<feColorMatrix type="matrix" values="0 0 0 0 .22 0 0 0 0 .21 0 0 0 0 .19 0 .35 .38 .27 0"/>' +
    '<feComponentTransfer><feFuncA type="linear" slope="0.22"/></feComponentTransfer>' +
    "</filter>";

  // Main sweeping corridor gates (u from 0.54 down to 0.00): 24 tightly packed gates with slight breathing gaps near entrance
  const mainCount = 24;
  const mainGates = [];
  for (let i = 0; i < mainCount; i++) {
    const t = i / (mainCount - 1); // 0 = deepest (u=0.54), 1 = front (u=0.00)
    const u = 0.54 * (1 - (t ** 1.15));
    mainGates.push(tunnelCurve(u));
  }

  // Natural curved walkway sampling from u = 0.56 down past foreground hero gate to bottom edge (u = -0.36)
  const pathN = 22;
  const pathPts = [];
  for (let i = 0; i <= pathN; i++) {
    const u = 0.56 - (i / pathN) * 0.92; // 0.56 -> -0.36 (gy ~ 605)
    pathPts.push(tunnelCurve(u));
  }

  const pathLeft = [];
  const pathRight = [];
  const wallLeftTop = [];
  const wallRightTop = [];
  for (const p of pathPts) {
    const rL = 32 * p.sL;
    const rR = 32 * p.sR;
    // Widen outer gravel/terrace slightly near front so foreground lantern & hero pillars stand on solid stone ground
    const flare = p.u < 0 ? 1 + Math.abs(p.u) * 3.4 : 1;
    pathLeft.push([p.xL - rL * 0.9 * flare, p.gyL + 5 * p.sL]);
    pathRight.push([p.xR + rR * 0.9 * flare, p.gyR + 5 * p.sR]);
    wallLeftTop.push([p.xL - rL * 2.5 * flare, p.gyL - 52 * p.sL]);
    wallRightTop.push([p.xR + rR * 2.5 * flare, p.gyR - 52 * p.sR]);
  }

  const leftBankPoly = [...wallLeftTop, ...[...pathLeft].reverse()];
  const rightBankPoly = [...wallRightTop, ...[...pathRight].reverse()];
  const fullPathPoly = [...pathLeft, ...[...pathRight].reverse()];

  // Stacked irregular Kyoto stone retaining walls (ishigaki) + mossy edges
  const wallStones = [];
  const mossTufts = [];
  for (let i = 0; i < pathN; i++) {
    const a = pathPts[i];
    const b = pathPts[i + 1];
    if (i % 2 === 0 && a.u < 0.52) {
      const tintL = i % 4 === 0 ? "#535851" : "#434845";
      const tintR = i % 4 === 0 ? "#7a7c70" : "#61665e";
      wallStones.push(
        `<polygon points="${poly([wallLeftTop[i], wallLeftTop[i + 1], pathLeft[i + 1], pathLeft[i]])}" fill="${tintL}" stroke="#262b2a" stroke-width="${f(Math.max(0.7, 1.3 * a.s))}"/>` +
        `<polygon points="${poly([pathRight[i], pathRight[i + 1], wallRightTop[i + 1], wallRightTop[i]])}" fill="${tintR}" stroke="#2a2f2d" stroke-width="${f(Math.max(0.7, 1.3 * a.s))}"/>`
      );
    }
    if (random() > 0.25) {
      const mxL = pathLeft[i][0] - (4 + random() * 14) * a.sL;
      const myL = pathLeft[i][1] - random() * 8 * a.sL;
      const mxR = pathRight[i][0] + (4 + random() * 14) * a.sR;
      const myR = pathRight[i][1] - random() * 8 * a.sR;
      mossTufts.push(
        `<ellipse cx="${f(mxL)}" cy="${f(myL)}" rx="${f(10 * a.s + random() * 12 * a.s)}" ry="${f(4 * a.s + random() * 4 * a.s)}" fill="${i % 2 ? "#4a6c38" : "#5d7e43"}" opacity=".78"/>` +
        `<ellipse cx="${f(mxR)}" cy="${f(myR)}" rx="${f(10 * a.s + random() * 12 * a.s)}" ry="${f(4 * a.s + random() * 4 * a.s)}" fill="${i % 2 ? "#5d7e43" : "#446233"}" opacity=".78"/>`
      );
    }
  }

  // Organic large uneven Kyoto granite flagstones (NO uniform horizontal stair stripes!)
  const stonePalette = ["#969083", "#878277", "#a19a8c", "#7c7970", "#8e897d", "#74726b"];
  const flagstonePolys = [];
  const flagstoneCracks = [];
  const mixPt = (p0, p1, t) => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];

  for (let i = 0; i < pathN; i++) {
    const aL = pathLeft[i], aR = pathRight[i];
    const bL = pathLeft[i + 1], bR = pathRight[i + 1];
    const sc = pathPts[i].s;
    // Irregular staggered stone columns (2 to 4 large natural granite slabs across width)
    const cols = sc > 0.55 ? 3 : 2;
    const splits = [0];
    for (let c = 1; c < cols; c++) {
      splits.push(Math.min(0.92, Math.max(0.08, c / cols + (random() - 0.5) * 0.16)));
    }
    splits.push(1);

    for (let c = 0; c < cols; c++) {
      const u0 = splits[c];
      const u1 = splits[c + 1];
      // Slight natural slope/skew per slab edge so it reads as hand-laid Kyoto flagstone, not a grid
      const skewA = (random() - 0.5) * 0.04;
      const skewB = (random() - 0.5) * 0.04;
      const q0 = mixPt(aL, aR, Math.max(0, Math.min(1, u0 + skewA)));
      const q1 = mixPt(aL, aR, Math.max(0, Math.min(1, u1 + skewA)));
      const q2 = mixPt(bL, bR, Math.max(0, Math.min(1, u1 + skewB)));
      const q3 = mixPt(bL, bR, Math.max(0, Math.min(1, u0 + skewB)));
      const fill = stonePalette[(i * 5 + c * 7 + Math.floor(random() * 3)) % stonePalette.length];
      flagstonePolys.push(`<polygon points="${poly([q0, q1, q2, q3])}" fill="${fill}" opacity=".94"/>`);
      if (c > 0) {
        flagstoneCracks.push(`M${pt(q0[0], q0[1])}Q${pt((q0[0] + q3[0]) * 0.5 + (random() - 0.5) * 3, (q0[1] + q3[1]) * 0.5)} ${pt(q3[0], q3[1])}`);
      }
      // Irregular cross-seams only on alternating slabs (staggered masonry, no full-width horizontal lines!)
      if ((i + c) % 2 === 0) {
        const xm = (q0[0] + q1[0]) * 0.5;
        const ym = (q0[1] + q1[1]) * 0.5 + (random() - 0.5) * 2.5 * sc;
        flagstoneCracks.push(`M${pt(q0[0], q0[1])}Q${pt(xm, ym)} ${pt(q1[0], q1[1])}`);
      }
    }
  }

  // Irregular diagonal dappled sunlight pools & cool indigo-umber pillar shadows across the curved path
  const dappleZones = [
    [0.56, 0.49, 0.22, 0.92, "sun"],
    [0.48, 0.39, 0.14, 0.94, "sun"],
    [0.39, 0.30, 0.02, 0.78, "shade"],
    [0.29, 0.19, 0.12, 0.96, "sun"],
    [0.18, 0.09, 0.04, 0.76, "shade"],
    [0.08, -0.06, 0.14, 0.92, "sun"],
    [-0.07, -0.20, 0.0, 0.72, "shade"],
    [-0.20, -0.34, 0.18, 0.88, "sun"]
  ];
  const dappledLights = [];
  const specWalkway = [];
  for (const [uTop, uBot, fLeft, fRight, kind] of dappleZones) {
    const pT = tunnelCurve(uTop);
    const pB = tunnelCurve(uBot);
    const lT = [pT.xL + (pT.xR - pT.xL) * fLeft, pT.gyL + (pT.gyR - pT.gyL) * fLeft];
    const rT = [pT.xL + (pT.xR - pT.xL) * fRight, pT.gyL + (pT.gyR - pT.gyL) * fRight];
    // Diagonal slant down-right from upper-left sun
    const lB = [pB.xL + (pB.xR - pB.xL) * Math.min(0.95, fLeft + 0.12), pB.gyL + (pB.gyR - pB.gyL) * Math.min(0.95, fLeft + 0.12)];
    const rB = [pB.xL + (pB.xR - pB.xL) * Math.min(1.0, fRight + 0.08), pB.gyL + (pB.gyR - pB.gyL) * Math.min(1.0, fRight + 0.08)];
    dappledLights.push(
      `<polygon points="${poly([lT, rT, rB, lB])}" fill="url(#${kind === "sun" ? "dappled-sun" : "dappled-shade"})"/>`
    );
    if (kind === "sun") {
      // Soft elliptical wet-stone specular highlight patch for subject-reflection
      const cx = (lT[0] + rT[0] + rB[0] + lB[0]) * 0.25;
      const cy = (lT[1] + rT[1] + rB[1] + lB[1]) * 0.25;
      const rx = Math.abs(rB[0] - lT[0]) * 0.42;
      const ry = Math.abs(rB[1] - lT[1]) * 0.44;
      specWalkway.push(
        `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="white" opacity="${f(Math.min(0.46, 0.2 + pB.s * 0.24))}"/>`
      );
    }
  }

  // Mid-ground outer woodland flanking left & right edges strictly outside the tunnel mouth
  const outerTrunks = [
    [26, 520, 32, -8, 0.92],
    [78, 498, 22, -4, 0.88],
    [138, 488, 16, 4, 0.82],
    [872, 496, 22, 6, 0.86],
    [926, 520, 28, 8, 0.9]
  ].map(([tx, by, w, lean, op]) =>
    `<path d="M${tx} ${by}L${tx + lean} -10" stroke="url(#mid-bark)" stroke-width="${w}" opacity="${op}"/>` +
    `<path d="M${f(tx - w * 0.42)} ${by}L${f(tx + lean - w * 0.42)} -10" stroke="#e4bf7c" stroke-width="${f(Math.max(1.2, w * 0.12))}" opacity="${f(op * 0.5)}"/>`
  ).join("");

  // Render 22 tightly packed curving Senbon Torii gates
  const gateBodies = [];
  const gateSpecs = [];
  for (let i = 0; i < mainGates.length; i++) {
    const g = mainGates[i];
    const shadowed = i % 3 === 1 && i < mainGates.length - 1;
    const { body, spec } = renderToriiGate(g, { shadowed });
    gateBodies.push(body);
    if (spec) gateSpecs.push(spec);
  }

  const stoneClip =
    `<clipPath id="stone-clip">` +
    `<polygon points="${poly(fullPathPoly)}"/>` +
    `<polygon points="${poly(leftBankPoly)}"/>` +
    `<polygon points="${poly(rightBankPoly)}"/>` +
    `</clipPath>`;

  const subjectBody =
    // Flanking hillside ground & trunks strictly outside tunnel mouth (keeps upper tunnel transparent to midground/distance)
    `<path d="M0 442q150 6 285 28v130H0Zm960-10q-150 10-300 38v130h300Z" fill="url(#forest-floor)"/>` +
    outerTrunks +
    `<ellipse cx="105" cy="505" rx="92" ry="26" fill="#2b422c" opacity=".82"/>` +
    `<ellipse cx="875" cy="505" rx="88" ry="24" fill="#283d2a" opacity=".82"/>` +
    `<polygon points="${poly(leftBankPoly)}" fill="url(#wall-left)"/>` +
    `<polygon points="${poly(rightBankPoly)}" fill="url(#wall-right)"/>` +
    wallStones.join("") +
    `<polygon points="${poly(fullPathPoly)}" fill="url(#path-base)"/>` +
    flagstonePolys.join("") +
    `<path d="${flagstoneCracks.join("")}" fill="none" stroke="#2c312f" stroke-width="1.2" opacity=".42"/>` +
    dappledLights.join("") +
    `<rect width="960" height="600" filter="url(#granite-grain)" clip-path="url(#stone-clip)"/>` +
    mossTufts.join("") +
    gateBodies.join("");

  const subject = svg(defs + stoneClip, subjectBody);
  const subjectReflection = svg("", specWalkway.join("") + gateSpecs.join(""));

  return { subject, subjectReflection };
}

function buildGlow() {
  const defs =
    linear("beam-a", [[0, "#fff2c2", 0.32], [0.55, "#ffd06b", 0.15], [1, "#ffae3d", 0]], 'x2=".72" y2="1"') +
    linear("beam-b", [[0, "#ffe89e", 0.25], [0.6, "#ffbe55", 0.11], [1, "#ff9d2e", 0]], 'x2=".72" y2="1"') +
    glow("bend-bloom", "#ffe08f", 0.44) +
    glow("lantern-bloom", "#ffd170", 0.36) +
    '<filter id="beam-soft" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1040" height="680"><feGaussianBlur stdDeviation="14"/></filter>' +
    '<filter id="beam-crisp" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1040" height="680"><feGaussianBlur stdDeviation="6"/></filter>';

  // Warm late-morning Tyndall sunbeams slanting from upper-left between curved lintels onto flagstones & inner right pillars
  const beams =
    `<g filter="url(#beam-soft)">` +
    `<polygon points="24,0 142,0 582,455 440,502" fill="url(#beam-a)"/>` +
    `<polygon points="168,0 278,0 648,425 538,465" fill="url(#beam-b)"/>` +
    `<polygon points="308,0 398,0 715,392 632,422" fill="url(#beam-a)"/>` +
    `<polygon points="0,84 82,46 472,545 312,592" fill="url(#beam-b)"/>` +
    `</g>` +
    `<g filter="url(#beam-crisp)">` +
    `<polygon points="92,0 132,0 538,462 482,482" fill="url(#beam-a)" opacity=".74"/>` +
    `<polygon points="222,0 260,0 622,428 576,446" fill="url(#beam-b)" opacity=".7"/>` +
    `</g>` +
    `<ellipse cx="595" cy="346" rx="158" ry="88" fill="url(#bend-bloom)"/>` +
    `<ellipse cx="742" cy="428" rx="108" ry="88" fill="url(#lantern-bloom)"/>`;

  return svg(defs, beams);
}

function renderStoneLantern() {
  const cx = 742;
  // Carved mossy granite stone lantern (Ishi-doro) positioned in lower-right foreground terrace
  const defs =
    linear("stone-lit", [[0, "#9a9d90"], [0.55, "#6b6f68"], [1, "#444947"]], 'x2="1" y2=".15"') +
    linear("stone-shaft", [[0, "#a2a496"], [0.42, "#73766e"], [1, "#424745"]], 'x2="1" y2="0"') +
    linear("stone-roof", [[0, "#a4a697"], [0.52, "#6a6e66"], [1, "#3c4140"]], 'x2=".9" y2=".3"') +
    glow("washi-fire", "#fff5d2", 0.96) +
    glow("lantern-spill", "#ffb74d", 0.58);

  const spill = `<ellipse cx="${cx}" cy="462" rx="104" ry="86" fill="url(#lantern-spill)" opacity=".55"/>`;

  const body =
    spill +
    `<g>` +
    `<polygon points="682,573 804,573 816,596 674,596" fill="#525752" stroke="#292e2d" stroke-width="1.4"/>` +
    `<ellipse cx="${cx}" cy="576" rx="52" ry="8" fill="#141917" opacity=".68"/>` +
    // Kiso base
    `<polygon points="700,575 784,575 775,544 709,544" fill="url(#stone-lit)" stroke="#2b302e" stroke-width="1.5"/>` +
    `<polygon points="707,545 777,545 770,535 714,535" fill="#7d8075" stroke="#2c312f" stroke-width="1.2"/>` +
    // Sao shaft + fushi ring
    `<polygon points="728,535 756,535 753,468 731,468" fill="url(#stone-shaft)" stroke="#2d3230" stroke-width="1.3"/>` +
    `<rect x="725" y="498" width="34" height="8" rx="3" fill="url(#stone-shaft)" stroke="#2d3230" stroke-width="1.1"/>` +
    // Chudai platform
    `<polygon points="729,469 755,469 776,452 708,452" fill="#4f5450" stroke="#2a2e2d" stroke-width="1.2"/>` +
    `<rect x="706" y="444" width="72" height="9" rx="2" fill="url(#stone-lit)" stroke="#2c302e" stroke-width="1.3"/>` +
    `<path d="M713 446h58" stroke="#f7c873" stroke-width="2.2" opacity=".64"/>` +
    // Hibukuro firebox with candlelit washi paper (#ffd78a)
    `<rect x="716" y="398" width="52" height="46" fill="url(#stone-lit)" stroke="#2b302e" stroke-width="1.3"/>` +
    `<rect x="728" y="405" width="28" height="33" rx="3" fill="#ffd78a" stroke="#533d27" stroke-width="1.4"/>` +
    `<ellipse cx="${cx}" cy="422" rx="14" ry="16" fill="url(#washi-fire)"/>` +
    `<path d="M728 405v33m28-33v33" stroke="#eb9f48" stroke-width="1.8" opacity=".72"/>` +
    `<path d="M742 406v31M729 417h26M729 428h26" stroke="#3c2f25" stroke-width="1.7" opacity=".82"/>` +
    // Kasa umbrella roof with warabite corner scrolls
    `<path d="M681 398q32-12 61-36 29 24 61 36l-8 7q-53-5-106 0Z" fill="url(#stone-roof)" stroke="#292e2c" stroke-width="1.5"/>` +
    `<path d="M682 398c-3-4 0-9 5-8m115 8c3-4 0-9-5-8" fill="none" stroke="#8b8e80" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M691 397q51-5 102 0" stroke="#252928" stroke-width="3.2" opacity=".72"/>` +
    // Hoju finial
    `<ellipse cx="${cx}" cy="362" rx="13" ry="4" fill="#6f736b" stroke="#2a2e2d" stroke-width="1.1"/>` +
    `<path d="M734 361q-2-10 8-20 10 10 8 20Z" fill="url(#stone-shaft)" stroke="#2a2e2d" stroke-width="1.3"/>` +
    // Moss patches on kasa slopes & kiso base
    `<path d="M699 391q15-10 31-17-6 11-22 18Zm-1 169q14-12 24 0 8 8-6 15h-22Z" fill="#527639" opacity=".84"/>` +
    `<path d="M710 384q10-7 21-10-5 7-16 11Zm58 178q10-9 18 2v11h-20Z" fill="#6b8f48" opacity=".76"/>` +
    `</g>`;

  const spec =
    `<g fill="white">` +
    `<ellipse cx="${cx}" cy="422" rx="22" ry="26" opacity=".92"/>` +
    `<path d="M690 394q26-10 50-30l-8 16q-16 10-38 16Z" opacity=".48"/>` +
    `<path d="M710 446h62" stroke="white" stroke-width="3" opacity=".55"/>` +
    `</g>`;

  return { defs, body, spec };
}

function buildNearAndReflection() {
  const random = rng(77412);
  const hero = heroGateSpec();
  const { body: heroGateBody, spec: heroGateSpecSvg } = renderToriiGate(hero, { isNear: true });
  const lantern = renderStoneLantern();

  const defs =
    sharedToriiDefs() +
    lantern.defs +
    '<g id="sugi-bough">' +
    '<path d="M0 0q18-16 44-10-14 8-22 13 18-3 36 8-19 5-31 4 14 10 22 22-18-5-31-12 7 14 6 28-13-13-18-24-8 14-20 20 5-14 4-25-18 6-30 2 16-10 25-14-16-6-22-15 19 3 37 4Z"/>' +
    '<path d="M-24 -2q16 2 24 2m0 0q18-4 34-4M0 0q14 10 20 22" fill="none" stroke="#6c8b52" stroke-width="1.2" opacity=".45"/>' +
    "</g>" +
    '<g id="maple-spray">' +
    '<path d="M0-18l4 10 11-5-6 9 12 4-11 4 6 10-11-4-5 10-5-10-11 4 6-10-11-4 12-4-6-9 11 5Z"/>' +
    '<path d="M0-14V8M0-2l9-4M0-2l-9-4" fill="none" stroke="#ffd89c" stroke-width=".9" opacity=".36"/>' +
    "</g>";

  const foliage = [];
  const cedarColors = ["#15241b", "#1f3325", "#2b4530", "#3a5738", "#4e6d40"];
  const mapleColors = ["#b33c26", "#cf5329", "#e07a34", "#e39c44"];

  const addCorner = (xMin, xMax, yMin, yMax, count, isLeft) => {
    for (let i = 0; i < count; i++) {
      const u = random();
      const v = random();
      const x = f(xMin + (xMax - xMin) * (isLeft ? u ** 1.3 : 1 - (u ** 1.3)));
      const y = f(yMin + (yMax - yMin) * (v ** 1.25));
      const sc = f(0.75 + random() * 0.92);
      const rot = Math.round((random() - 0.5) * 65 + (isLeft ? 16 : -16));
      const color = cedarColors[i % cedarColors.length];
      foliage.push(
        `<use href="#sugi-bough" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" fill="${color}" opacity="${f(0.78 + random() * 0.22)}"/>`
      );
      if (i % 4 === 1) {
        const mx = f(x + (isLeft ? 18 : -18) + (random() - 0.5) * 20);
        const my = f(y + 8 + (random() - 0.5) * 16);
        const msc = f(0.54 + random() * 0.62);
        const mc = mapleColors[(i + (isLeft ? 0 : 2)) % mapleColors.length];
        foliage.push(
          `<use href="#maple-spray" transform="translate(${mx} ${my}) rotate(${Math.round(random() * 90 - 45)}) scale(${msc})" fill="${mc}" opacity=".88"/>`
        );
      }
    }
  };

  addCorner(-15, 255, -15, 190, 22, true);
  addCorner(705, 975, -15, 185, 22, false);

  const lowerLeftMoss =
    `<path d="M0 536q65 14 128 48l18 16H0Z" fill="#212d22"/>` +
    `<ellipse cx="62" cy="568" rx="54" ry="18" fill="#446433" opacity=".84"/>` +
    `<use href="#sugi-bough" transform="translate(26 554) rotate(-18) scale(.74)" fill="#2d482e" opacity=".9"/>` +
    `<use href="#maple-spray" transform="translate(82 574) rotate(24) scale(.62)" fill="#cf5329" opacity=".82"/>`;

  const nearBody =
    heroGateBody +
    lantern.body +
    lowerLeftMoss +
    foliage.join("");

  const near = svg(defs, nearBody);
  const nearReflection = svg("", heroGateSpecSvg + lantern.spec);

  return { near, nearReflection };
}

export function fushimi() {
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
