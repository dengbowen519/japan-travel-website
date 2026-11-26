import { glow, linear, rng, svg } from "./place-art.mjs";

const f = (value) => Number(value.toFixed(1));
const pt = (x, y) => f(x) + " " + f(y);
const poly = (points) => points.map(([x, y]) => f(x) + "," + f(y)).join(" ");

// Shared oblique 3/4 projection centered on Kinkaku-ji's main pavilion axis.
// Front-right corner (+u, +v) sits closest to the viewer; Sosei extends toward -u.
const CX = 552;
const proj = (u, v, y) => [CX + u * 0.95 - v * 0.36, y + u * 0.028 + v * 0.19];

// Sculpted Japanese black pine (Kuromatsu) pad & fine needle-fan defs (no flat ovals or spiky grass sticks).
const pineDefs =
  '<g id="pine-fan">' +
  '<path d="M0 0L-11-6M0 0L-8-10M0 0L-3-12M0 0L2-12M0 0L8-10M0 0L12-6M-4-2L-10-4M4-2L10-4" stroke-width="1.15" stroke-linecap="round"/>' +
  '<path d="M-1-1L-7-9M1-1L8-9M0-1L0-11" stroke="#6f9653" stroke-width=".75" stroke-linecap="round" opacity=".5"/>' +
  "</g>" +
  '<g id="pine-cluster">' +
  '<path d="M-34 3q-5-7 6-10 3-8 14-7 7-7 17-3 10-4 15 4 12-2 14 7 9 3 4 9-12 4-24 2-12 4-24 1-14 3-22-3Z"/>' +
  '<path d="M-24-2q12-8 24-4 12-5 24 2" fill="none" stroke="#6a8f4f" stroke-width="1.4" stroke-linecap="round" opacity=".42"/>' +
  '<use href="#pine-fan" transform="translate(-18 -3) scale(.85)"/>' +
  '<use href="#pine-fan" transform="translate(-4 -7) scale(.98)"/>' +
  '<use href="#pine-fan" transform="translate(12 -5) scale(.9)"/>' +
  '<use href="#pine-fan" transform="translate(24 -1) scale(.76)"/>' +
  "</g>";

// Delicate serrated Japanese momiji maple spray
const mapleDef =
  '<g id="maple-cluster">' +
  '<path d="M-22 3q-6-6 3-10-3-8 7-9 3-8 11-5 6-6 12 0 9-3 11 5 10 0 9 7 4 7-6 9-7 5-14 2-8 5-16 0-9 4-13-5Z"/>' +
  '<path d="M-14-3l5-5 5 3-2 4zm10 6 4-7 5 5 5-3-2 7zm15-8 4-4 3 4-2 4z" fill="#ffe19e" opacity=".34"/>' +
  '<path d="M-16 2q16-6 33-1" fill="none" stroke="#6d2213" stroke-width=".7" opacity=".35"/>' +
  "</g>";

function buildDistance() {
  const defs =
    linear("kyoto-sky", [
      [0, "#145785"],
      [0.24, "#2d7dab"],
      [0.48, "#6cb2c9"],
      [0.62, "#cbe0cd"],
      [0.72, "#f8e3b4"],
      [0.84, "#356356"],
      [1, "#173733"]
    ], 'x2=".08" y2="1"') +
    glow("sun-aura", "#fff6d1", 0.76) +
    glow("horizon-glow", "#ffe6a8", 0.54) +
    linear("hill-far", [[0, "#4b746f"], [0.65, "#3b615d"], [1, "#2a4947"]]) +
    linear("hill-mid", [[0, "#355a4a"], [0.65, "#26463b"], [1, "#1a332d"]]) +
    linear("hill-mist", [[0, "#f9e8bc", 0], [0.5, "#f7e1ad", 0.34], [1, "#2c4c43", 0.1]]);

  const clouds =
    '<path d="M210 74q68-15 152-4t164-8q56 3 112-9-44 19-120 21-84 2-158 8T210 74Z" fill="#fff9e8" opacity=".32"/>' +
    '<path d="M590 114q70-14 142-2t164-12q-64 20-156 20-76 0-150-6Z" fill="#fff7e2" opacity=".26"/>' +
    '<path d="M36 126q96-18 196-6t168-14q-70 22-172 23-98 2-192-3Z" fill="#fff6df" opacity=".24"/>';

  const farHill =
    '<path d="M0 156Q145 138 285 178Q415 210 548 205Q695 198 835 162Q905 148 960 156V375H0Z" fill="url(#hill-far)" opacity=".76"/>';
  const midHill =
    '<path d="M0 202Q125 182 260 218Q400 248 552 242Q715 236 845 194Q910 176 960 184V385H0Z" fill="url(#hill-mid)" opacity=".88"/>';

  const body =
    '<rect width="960" height="600" fill="url(#kyoto-sky)"/>' +
    '<ellipse cx="164" cy="62" rx="345" ry="205" fill="url(#sun-aura)"/>' +
    '<ellipse cx="520" cy="245" rx="460" ry="118" fill="url(#horizon-glow)"/>' +
    clouds +
    farHill +
    midHill +
    '<rect y="205" width="960" height="150" fill="url(#hill-mist)"/>';

  return svg(defs, body);
}

function buildMidground() {
  const random = rng(42819);
  const defs =
    linear("pine-bark", [[0, "#755b45"], [0.35, "#3a2f29"], [1, "#1c1817"]], 'x2="1" y2="0"') +
    linear("bank-earth", [[0, "#46573b"], [0.55, "#2b3b2a"], [1, "#192620"]]) +
    linear("shore-stone", [[0, "#8f9182"], [0.55, "#596057"], [1, "#2f3834"]], 'x2=".8" y2="1"') +
    linear("shrub-green", [[0, "#4a713a"], [0.55, "#2d4c2d"], [1, "#1a3022"]]) +
    pineDefs +
    mapleDef;

  const pines = [];
  const evergreens = [];
  const maples = [];

  // Layered scalloped evergreen canopy silhouettes behind left/right banks & lower pavilion
  const backdropMasses = [
    "M-20 272q45-42 98-20 48-34 102-8 55-24 98 14 45-18 88 18v80H-20Z",
    "M650 278q52-40 105-12 58-38 118-8 52-24 108 10v88H650Z"
  ];
  evergreens.push(`<path d="${backdropMasses[0]}" fill="#1c382c"/>`);
  evergreens.push(`<path d="${backdropMasses[1]}" fill="#1b352a"/>`);
  // Soft inner crown masses flanking lower 2 floors while keeping y < 185 open behind 3rd floor & Phoenix
  for (const [x, y, rx, ry, fill] of [
    [136, 250, 96, 48, "#234333"],
    [262, 260, 88, 44, "#1e3a2d"],
    [418, 282, 74, 42, "#173026"],
    [668, 274, 78, 46, "#162e24"],
    [795, 246, 98, 52, "#224132"]
  ]) {
    evergreens.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity=".94"/>`);
  }

  // Sculpted Japanese black pine (Kuromatsu) trees on left & right shores
  const drawKuromatsu = (bx, by, trunkPath, pads, scale = 1) => {
    pines.push(`<path d="${trunkPath}" fill="none" stroke="url(#pine-bark)" stroke-width="${f(10.5 * scale)}" stroke-linecap="round"/>`);
    pines.push(`<path d="${trunkPath}" fill="none" stroke="#a68560" stroke-width="${f(2.1 * scale)}" stroke-linecap="round" opacity=".52"/>`);
    for (const [px, py, sc, tone] of pads) {
      pines.push(`<use href="#pine-cluster" transform="translate(${f(bx + px)} ${f(by + py)}) scale(${f(sc * scale)})" fill="${tone}" stroke="${tone}"/>`);
    }
  };

  // Left shore black pine sweeping gracefully toward the pond
  drawKuromatsu(
    112,
    336,
    "M82 344Q104 282 148 250Q188 220 245 224M124 276Q86 248 48 248",
    [
      [-66, -86, 1.32, "#142a1f"],
      [-18, -108, 1.48, "#1e3b2a"],
      [44, -118, 1.38, "#294b35"],
      [112, -112, 1.24, "#365c3e"],
      [154, -108, 1.04, "#466f47"],
      [25, -86, 1.22, "#193325"],
      [88, -88, 1.08, "#2a4c35"]
    ],
    1.04
  );

  // Mid-left smaller pine framing Sosei wing without touching its roof
  drawKuromatsu(
    284,
    340,
    "M284 344Q292 310 316 292Q334 280 354 284",
    [
      [-2, -46, 0.9, "#193325"],
      [32, -56, 0.94, "#2c4e36"],
      [62, -54, 0.8, "#416843"]
    ],
    0.9
  );

  // Right shore towering Kuromatsu framing east flank of Kinkaku-ji
  drawKuromatsu(
    836,
    342,
    "M856 344Q826 274 786 232Q754 202 712 204M815 268Q858 232 908 228",
    [
      [-124, -140, 1.12, "#234331"],
      [-76, -134, 1.36, "#183024"],
      [-24, -146, 1.44, "#294c36"],
      [48, -124, 1.38, "#1d382a"],
      [88, -110, 1.2, "#355a3d"],
      [-55, -102, 1.22, "#15291f"],
      [16, -98, 1.28, "#244331"]
    ],
    1.04
  );

  // Maple trunk accents + dense jewel-toned autumn momiji foliage
  const mapleTrunks =
    '<path d="M52 332Q46 306 28 286M52 320Q74 298 92 288M218 334Q214 312 198 296M222 322Q242 302 262 294M716 336Q722 312 738 294M878 334Q870 306 848 284M882 322Q906 298 930 286" fill="none" stroke="#3a2a23" stroke-width="5" stroke-linecap="round"/>';

  const mapleZones = [
    [48, 294, 72, 32, ["#a3231d", "#cf4223", "#e67f2b", "#f2b243"], 24],
    [224, 304, 60, 26, ["#b32c22", "#db5327", "#ec9032", "#f5be4e"], 22],
    [716, 298, 52, 24, ["#ae2820", "#d64a24", "#e7862e"], 18],
    [876, 290, 72, 32, ["#941f19", "#c23920", "#dd6728", "#eca138"], 24]
  ];
  for (const [cx, cy, rx, ry, colors, count] of mapleZones) {
    for (let i = 0; i < count; i++) {
      const ang = random() * Math.PI * 2;
      const rad = Math.sqrt(random());
      const mx = f(cx + Math.cos(ang) * rx * rad);
      const my = f(cy + Math.sin(ang) * ry * rad);
      const sc = f(0.5 + random() * 0.62);
      const rot = Math.round(random() * 70 - 35);
      maples.push(`<use href="#maple-cluster" transform="translate(${mx} ${my}) rotate(${rot}) scale(${sc})" fill="${colors[i % colors.length]}" opacity="${f(0.86 + random() * 0.14)}"/>`);
    }
  }

  // Natural Kyoto garden banks with manicured karikomi shrubs & organic mossy granite outcrops
  const leftBank =
    '<path d="M0 322Q125 314 248 326Q330 334 386 344L370 356Q215 352 0 364Z" fill="url(#bank-earth)"/>' +
    '<path d="M-8 338q46-22 96-6 48-16 94 2 44-14 88 4 40-10 72 8l-16 10H-8Z" fill="url(#shrub-green)"/>';
  const rightBank =
    '<path d="M652 340Q740 326 845 316Q915 312 960 320V362Q825 352 664 352Z" fill="url(#bank-earth)"/>' +
    '<path d="M664 344q42-18 88-4 46-18 96-4 52-16 116 4v18H664Z" fill="url(#shrub-green)"/>';

  const shoreOutcrops =
    // Left shoreline irregular mossy boulders
    '<path d="M6 358Q36 336 74 344Q96 350 104 358Q60 364 6 358Z" fill="url(#shore-stone)" stroke="#202925" stroke-width="1.2"/>' +
    '<path d="M132 354Q164 338 198 345Q224 348 232 355Q184 358 132 354Z" fill="url(#shore-stone)" stroke="#202925" stroke-width="1.1"/>' +
    '<path d="M262 353Q290 340 322 347Q342 350 350 355Q304 356 262 353Z" fill="url(#shore-stone)" stroke="#202925" stroke-width="1.1"/>' +
    // Right shoreline irregular mossy boulders
    '<path d="M668 350Q698 338 730 344Q748 347 756 353Q712 354 668 350Z" fill="url(#shore-stone)" stroke="#202925" stroke-width="1.1"/>' +
    '<path d="M776 353Q814 336 854 344Q880 348 888 355Q832 357 776 353Z" fill="url(#shore-stone)" stroke="#202925" stroke-width="1.2"/>' +
    '<path d="M894 355Q926 338 966 346V360Q928 361 894 355Z" fill="url(#shore-stone)" stroke="#202925" stroke-width="1.2"/>' +
    // Moss tops on outcrops
    '<path d="M18 348Q44 336 76 344M144 346Q174 336 204 344M274 347Q298 339 322 346M682 345Q706 337 732 343M790 346Q822 335 856 343M906 348Q934 338 962 345" fill="none" stroke="#5b8440" stroke-width="4.5" stroke-linecap="round" opacity=".84"/>';

  // Soft organic shoreline foliage reflections fading smoothly into the pond
  const bankReflectBands =
    '<path d="M0 354Q180 350 368 354Q340 382 288 386Q220 398 148 394Q68 408 0 396Z" fill="#173529" opacity=".34"/>' +
    '<path d="M666 350Q815 348 960 356V402Q895 410 832 396Q748 398 666 382Z" fill="#153125" opacity=".36"/>' +
    '<path d="M18 364q44 8 88 2t78 4q52 4 86-4-34 16-86 14-44 10-86 2t-80-18Z" fill="#a83b22" opacity=".18"/>' +
    '<path d="M708 362q48 8 92 2t88 6q38 4 64-2-28 14-72 14-44 8-88 0t-84-20Z" fill="#9f3722" opacity=".18"/>' +
    '<g stroke-linecap="round" opacity=".24">' +
    '<path d="M14 373h48m36 5h58m34-3h44m-170 9h62m78 2h54m430-12h56m48 4h66m-148 8h72m64-2h48" stroke="#112722" stroke-width="2.2"/>' +
    '</g>';

  const body =
    evergreens.join("") +
    leftBank +
    rightBank +
    pines.join("") +
    mapleTrunks +
    maples.join("") +
    shoreOutcrops +
    bankReflectBands;

  return svg(defs, body);
}

function buildPavilionModel() {
  const defs =
    linear("gold-sun", [
      [0, "#fff6be"],
      [0.24, "#f9cf4c"],
      [0.66, "#dc9922"],
      [1, "#a66710"]
    ], 'x2=".82" y2="1"') +
    linear("gold-shade", [
      [0, "#be8323"],
      [0.5, "#8c5711"],
      [1, "#573208"]
    ], 'x2=".3" y2="1"') +
    linear("gold-rail", [
      [0, "#fff6c0"],
      [0.45, "#f2bc3a"],
      [1, "#b47416"]
    ], 'x2="0" y2="1"') +
    linear("plaster-sun", [
      [0, "#dad3c4"],
      [0.24, "#f5efe3"],
      [0.82, "#ebe3d3"],
      [1, "#cfc6b5"]
    ], 'x2="0" y2="1"') +
    linear("plaster-shade", [
      [0, "#a8a194"],
      [0.35, "#c4bdb0"],
      [1, "#9a9387"]
    ], 'x2="0" y2="1"') +
    linear("roof-sun", [
      [0, "#5c4638"],
      [0.52, "#3a2b22"],
      [0.88, "#241b16"],
      [1, "#17110e"]
    ], 'x2=".2" y2="1"') +
    linear("roof-shade", [
      [0, "#332620"],
      [0.55, "#211916"],
      [1, "#14100f"]
    ], 'x2=".2" y2="1"') +
    linear("stone-base", [
      [0, "#8f9288"],
      [0.55, "#5e635d"],
      [1, "#333a37"]
    ], 'x2=".7" y2="1"') +
    linear("phoenix-gold", [
      [0, "#fffbe0"],
      [0.35, "#ffd44f"],
      [0.78, "#d48b19"],
      [1, "#8d5109"]
    ], 'x2=".8" y2="1"') +
    // Subtle gold-foil square leaf pattern (kinpaku seams)
    '<pattern id="kinpaku" width="12" height="12" patternUnits="userSpaceOnUse">' +
    '<path d="M0 0h12M0 0v12" stroke="#ffeaa0" stroke-width=".6" opacity=".24"/>' +
    '<rect x="1" y="1" width="5" height="5" fill="#fff7cc" opacity=".08"/>' +
    "</pattern>" +
    // Traditional Zen katomado (flared cusped bell-arched window) centered at (0,0)
    '<g id="katomado">' +
    '<path d="M0-15C4.5-15 6.8-10 6.5-5C6.2-.5 10 3.5 10 11.5H-10C-10 3.5-6.2-.5-6.5-5C-6.8-10-4.5-15 0-15Z" fill="#21140e" stroke="#fae082" stroke-width="1.6"/>' +
    '<path d="M0-12V11M-6-2H6M-7.5 4.5H7.5" stroke="#c88d2c" stroke-width=".9" opacity=".82"/>' +
    "</g>";

  const buildRoof = (hwEave, hdEave, yEave, yPeak, hwTop = 0, hdTop = 0, isApex = false) => {
    const fl = proj(-hwEave, hdEave, yEave);
    const fr = proj(hwEave, hdEave, yEave);
    const br = proj(hwEave, -hdEave, yEave);
    const tl = isApex ? [CX, yPeak] : proj(-hwTop, hdTop, yPeak);
    const tr = isApex ? [CX, yPeak] : proj(hwTop, hdTop, yPeak);
    const tbr = isApex ? [CX, yPeak] : proj(hwTop, -hdTop, yPeak);

    const flTip = [fl[0] - 4.5, fl[1] - 4.5];
    const frTip = [fr[0] + 1, fr[1] - 2];
    const brTip = [br[0] + 4.5, br[1] - 4.5];

    const frontMid = [(flTip[0] + frTip[0]) * 0.5, (flTip[1] + frTip[1]) * 0.5 + 3.5];
    const sideMid = [(frTip[0] + brTip[0]) * 0.5, (frTip[1] + brTip[1]) * 0.5 + 2];

    const lHipCtrl = [(flTip[0] + tl[0]) * 0.5 + 10, (flTip[1] + tl[1]) * 0.5 + 8];
    const rHipCtrl = [(frTip[0] + tr[0]) * 0.5 - 6, (frTip[1] + tr[1]) * 0.5 + 8];
    const bHipCtrl = [(brTip[0] + tbr[0]) * 0.5 - 8, (brTip[1] + tbr[1]) * 0.5 + 7];

    const soffit =
      `<path d="M${pt(...flTip)}Q${pt(...frontMid)} ${pt(...frTip)}L${pt(frTip[0], frTip[1] + 5.5)}Q${pt(frontMid[0], frontMid[1] + 5.5)} ${pt(flTip[0], flTip[1] + 4.5)}Z" fill="#16100d"/>` +
      `<path d="M${pt(...frTip)}Q${pt(...sideMid)} ${pt(...brTip)}L${pt(brTip[0], brTip[1] + 4.5)}Q${pt(sideMid[0], sideMid[1] + 4.5)} ${pt(frTip[0], frTip[1] + 5.5)}Z" fill="#110c0a"/>`;

    // Crisp architectural rafter tail ticks (taruki) under the sunlit eave
    const rafterTicks = [];
    const rCount = Math.round(hwEave / 7);
    for (let i = 1; i < rCount; i++) {
      const t = i / rCount;
      const rx = flTip[0] + (frTip[0] - flTip[0]) * t;
      const ry = flTip[1] + (frTip[1] - flTip[1]) * t + 3.5 * Math.sin(Math.PI * t) + 1;
      rafterTicks.push(`M${pt(rx, ry)}v3`);
    }

    const frontSlope =
      `M${pt(...flTip)}Q${pt(...lHipCtrl)} ${pt(...tl)}` +
      (isApex ? "" : `L${pt(...tr)}`) +
      `Q${pt(...rHipCtrl)} ${pt(...frTip)}Q${pt(...frontMid)} ${pt(...flTip)}Z`;

    const rightSlope =
      `M${pt(...frTip)}Q${pt(...rHipCtrl)} ${pt(...tr)}` +
      (isApex ? "" : `L${pt(...tbr)}`) +
      `Q${pt(...bHipCtrl)} ${pt(...brTip)}Q${pt(...sideMid)} ${pt(...frTip)}Z`;

    const shingleLines = [0.34, 0.64].map((t) => {
      const a = [flTip[0] + (tl[0] - flTip[0]) * t + 4, flTip[1] + (tl[1] - flTip[1]) * t + 4];
      const b = [frTip[0] + (tr[0] - frTip[0]) * t - 3, frTip[1] + (tr[1] - frTip[1]) * t + 4];
      return `M${pt(...a)}Q${pt((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 + 2.5)} ${pt(...b)}`;
    }).join("");

    const hipCaps =
      `<path d="M${pt(...flTip)}Q${pt(...lHipCtrl)} ${pt(...tl)}" fill="none" stroke="#cf9c48" stroke-width="2" stroke-linecap="round" opacity=".9"/>` +
      `<path d="M${pt(...frTip)}Q${pt(...rHipCtrl)} ${pt(...tr)}" fill="none" stroke="#ecc05e" stroke-width="2.2" stroke-linecap="round" opacity=".94"/>` +
      `<path d="M${pt(...brTip)}Q${pt(...bHipCtrl)} ${pt(...tbr)}" fill="none" stroke="#856337" stroke-width="1.5" stroke-linecap="round" opacity=".78"/>` +
      (isApex ? "" : `<path d="M${pt(...tl)}L${pt(...tr)}" stroke="#d9a64c" stroke-width="2" opacity=".85"/>`) +
      `<path d="M${pt(...flTip)}Q${pt(...frontMid)} ${pt(...frTip)}" fill="none" stroke="#c3924c" stroke-width="1.4" opacity=".72"/>`;

    return {
      body:
        soffit +
        `<path d="${rafterTicks.join("")}" stroke="#a87c45" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>` +
        `<path d="${rightSlope}" fill="url(#roof-shade)" stroke="#171210" stroke-width="1.2"/>` +
        `<path d="${frontSlope}" fill="url(#roof-sun)" stroke="#241b16" stroke-width="1.2"/>` +
        `<path d="${shingleLines}" fill="none" stroke="#755a47" stroke-width=".9" opacity=".46"/>` +
        hipCaps,
      mask:
        `<path d="M${pt(...flTip)}Q${pt(...lHipCtrl)} ${pt(...tl)}M${pt(...frTip)}Q${pt(...rHipCtrl)} ${pt(...tr)}${isApex ? "" : `M${pt(...tl)}L${pt(...tr)}`}" fill="none" stroke="white" stroke-width="2.6" opacity=".74"/>` +
        `<path d="M${pt(...flTip)}Q${pt(...frontMid)} ${pt(...frTip)}" fill="none" stroke="white" stroke-width="1.8" opacity=".45"/>`
    };
  };

  const buildVeranda = (hw, hd, yDeck, gold = true) => {
    const fl = proj(-hw, hd, yDeck);
    const fr = proj(hw, hd, yDeck);
    const br = proj(hw, -hd, yDeck);
    const hRail = 9;
    const fRailColor = gold ? "url(#gold-rail)" : "#5c4332";
    const sRailColor = gold ? "#8e5912" : "#3a291f";
    const postColor = gold ? "#f7ce5e" : "#443024";
    const railTop = gold ? "#fff5be" : "#9c7858";

    const frontSkirt = [
      [fl[0], fl[1] + 2],
      [fr[0], fr[1] + 2],
      [fr[0], fr[1] + 6],
      [fl[0], fl[1] + 6]
    ];
    const sideSkirt = [
      [fr[0], fr[1] + 2],
      [br[0], br[1] + 2],
      [br[0], br[1] + 6],
      [fr[0], fr[1] + 6]
    ];

    const balusters = [];
    const nFront = Math.max(5, Math.round(hw / 14));
    for (let i = 0; i <= nFront; i++) {
      const t = i / nFront;
      const bx = fl[0] + (fr[0] - fl[0]) * t;
      const by = fl[1] + (fr[1] - fl[1]) * t;
      balusters.push(`<path d="M${pt(bx, by + 2)}V${f(by - hRail)}" stroke="${postColor}" stroke-width="1.8"/>`);
    }
    const nSide = Math.max(3, Math.round(hd / 18));
    for (let i = 1; i <= nSide; i++) {
      const t = i / nSide;
      const bx = fr[0] + (br[0] - fr[0]) * t;
      const by = fr[1] + (br[1] - fr[1]) * t;
      balusters.push(`<path d="M${pt(bx, by + 2)}V${f(by - hRail)}" stroke="${sRailColor}" stroke-width="1.6"/>`);
    }

    const body =
      `<polygon points="${poly(frontSkirt)}" fill="${fRailColor}" stroke="#3e270c" stroke-width=".9"/>` +
      `<polygon points="${poly(sideSkirt)}" fill="${sRailColor}" stroke="#2b1b09" stroke-width=".9"/>` +
      balusters.join("") +
      `<path d="M${pt(fl[0], fl[1] - hRail)}L${pt(fr[0], fr[1] - hRail)}" stroke="${railTop}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${pt(fl[0], fl[1] - hRail * 0.45)}L${pt(fr[0], fr[1] - hRail * 0.45)}" stroke="${postColor}" stroke-width="1.4"/>` +
      `<path d="M${pt(fr[0], fr[1] - hRail)}L${pt(br[0], br[1] - hRail)}" stroke="${sRailColor}" stroke-width="2.1" stroke-linecap="round"/>` +
      `<path d="M${pt(fr[0], fr[1] - hRail * 0.45)}L${pt(br[0], br[1] - hRail * 0.45)}" stroke="${sRailColor}" stroke-width="1.2"/>`;

    const mask = gold
      ? `<path d="M${pt(fl[0], fl[1] - hRail)}L${pt(fr[0], fr[1] - hRail)}M${pt(fl[0], fl[1] + 4)}L${pt(fr[0], fr[1] + 4)}" stroke="white" stroke-width="3.6" opacity=".9"/>`
      : `<path d="M${pt(fl[0], fl[1] - hRail)}L${pt(fr[0], fr[1] - hRail)}" stroke="white" stroke-width="2.2" opacity=".4"/>`;

    return { body, mask };
  };

  // --- 1. STONE FOUNDATION (ISHIGAKI) + SOSEI LEFT WING OVER WATER ---
  const flStone = proj(-94, 62, 336);
  const frStone = proj(94, 62, 336);
  const brStone = proj(94, -62, 336);
  const stonePoly = [
    flStone,
    frStone,
    brStone,
    [brStone[0] + 6, 353],
    [frStone[0] + 2, 356],
    [flStone[0] - 8, 353]
  ];
  const stoneFoundation =
    `<polygon points="${poly(stonePoly)}" fill="url(#stone-base)" stroke="#232926" stroke-width="1.3"/>` +
    `<path d="M${pt(flStone[0] - 2, 344)}L${pt(frStone[0], 348)}L${pt(brStone[0] + 2, 338)}" fill="none" stroke="#2c3330" stroke-width="1.3" opacity=".68"/>` +
    `<path d="M${pt(flStone[0] - 6, 351)}H${f(frStone[0] + 2)}" stroke="#162822" stroke-width="3.5" opacity=".72"/>` +
    `<ellipse cx="478" cy="349" rx="22" ry="4" fill="#466b34" opacity=".74"/>` +
    `<ellipse cx="595" cy="352" rx="18" ry="3.5" fill="#466b34" opacity=".68"/>`;

  const soseiL = 362;
  const soseiR = 452;
  const soseiTopY = 296;
  const soseiBotY = 335;
  const soseiWing =
    `<rect x="372" y="332" width="5" height="22" fill="#2c201a"/>` +
    `<rect x="406" y="333" width="5" height="21" fill="#2c201a"/>` +
    `<rect x="438" y="332" width="5" height="20" fill="#2c201a"/>` +
    `<rect x="${soseiL - 4}" y="328" width="${soseiR - soseiL + 8}" height="7" fill="#3b2920" stroke="#1e1510" stroke-width="1"/>` +
    `<path d="M${soseiL - 4} 324H${soseiR + 4}" stroke="#876649" stroke-width="2"/>` +
    `<path d="M${soseiL} 324v6m18-6v6m18-6v6m18-6v6m18-6v6" stroke="#422f24" stroke-width="1.6"/>` +
    `<rect x="${soseiL}" y="${soseiTopY}" width="${soseiR - soseiL}" height="${soseiBotY - soseiTopY - 7}" fill="url(#plaster-sun)" stroke="#3a2a21" stroke-width="1.2"/>` +
    `<rect x="380" y="302" width="24" height="24" fill="#2b201b"/>` +
    `<rect x="414" y="302" width="22" height="24" fill="#2b201b"/>` +
    `<path d="M364 296v34m16-34v34m24-34v34m10-34v34m22-34v34" stroke="#36261d" stroke-width="2.4"/>` +
    `<path d="M342 301Q372 288 394 275H456V298Q395 299 342 301Z" fill="url(#roof-sun)" stroke="#1b1411" stroke-width="1.2"/>` +
    `<path d="M342 301Q372 288 394 275" fill="none" stroke="#b98a49" stroke-width="1.6"/>` +
    `<path d="M342 301Q395 299 456 298" fill="none" stroke="#17110e" stroke-width="3.2"/>`;

  // --- 2. 1ST FLOOR: HOSSUI-IN ---
  const hw1 = 84, hd1 = 56, y1Top = 282, y1Bot = 330;
  const f1FL_t = proj(-hw1, hd1, y1Top), f1FR_t = proj(hw1, hd1, y1Top), f1BR_t = proj(hw1, -hd1, y1Top);
  const f1FL_b = proj(-hw1, hd1, y1Bot), f1FR_b = proj(hw1, hd1, y1Bot), f1BR_b = proj(hw1, -hd1, y1Bot);

  const f1Wall =
    `<polygon points="${poly([f1FL_t, f1FR_t, f1FR_b, f1FL_b])}" fill="url(#plaster-sun)" stroke="#382820" stroke-width="1.2"/>` +
    `<polygon points="${poly([f1FR_t, f1BR_t, f1BR_b, f1FR_b])}" fill="url(#plaster-shade)" stroke="#2b1f19" stroke-width="1.2"/>`;

  const f1Bays = [];
  for (let i = 0; i < 5; i++) {
    const t0 = i / 5, t1 = (i + 1) / 5;
    const mixTop = (t) => [f1FL_t[0] + (f1FR_t[0] - f1FL_t[0]) * t, f1FL_t[1] + (f1FR_t[1] - f1FL_t[1]) * t];
    const mixBot = (t) => [f1FL_b[0] + (f1FR_b[0] - f1FL_b[0]) * t, f1FL_b[1] + (f1FR_b[1] - f1FL_b[1]) * t];
    const p0 = mixTop(t0), p3 = mixBot(t0);
    if (i >= 1 && i <= 3) {
      const insetA = mixTop(t0 + 0.025), insetB = mixTop(t1 - 0.025);
      const insetC = mixBot(t1 - 0.025), insetD = mixBot(t0 + 0.025);
      f1Bays.push(
        `<polygon points="${poly([[insetA[0], insetA[1] + 9], [insetB[0], insetB[1] + 9], insetC, insetD])}" fill="#221915"/>` +
        `<polygon points="${poly([[insetA[0], insetA[1] + 9], [insetB[0], insetB[1] + 9], [insetB[0], insetB[1] + 19], [insetA[0], insetA[1] + 19]])}" fill="#4d392b" stroke="#1e1510" stroke-width=".8"/>`
      );
      if (i === 2) {
        f1Bays.push(`<ellipse cx="${f((insetA[0] + insetB[0]) * 0.5)}" cy="${f(insetD[1] - 11)}" rx="7" ry="9" fill="#8b6533" opacity=".36"/>`);
      }
    }
    f1Bays.push(`<path d="M${pt(...p0)}L${pt(...p3)}" stroke="#35251d" stroke-width="2.8"/>`);
  }
  f1Bays.push(`<path d="M${pt(...f1FR_t)}L${pt(...f1FR_b)}" stroke="#2b1e17" stroke-width="3.2"/>`);
  for (let i = 1; i <= 3; i++) {
    const t = i / 3;
    const tx = f1FR_t[0] + (f1BR_t[0] - f1FR_t[0]) * t, ty = f1FR_t[1] + (f1BR_t[1] - f1FR_t[1]) * t;
    const bx = f1FR_b[0] + (f1BR_b[0] - f1FR_b[0]) * t, by = f1FR_b[1] + (f1BR_b[1] - f1FR_b[1]) * t;
    if (i === 2) {
      f1Bays.push(`<polygon points="${poly([
        [f1FR_t[0] + (f1BR_t[0] - f1FR_t[0]) * 0.36, f1FR_t[1] + (f1BR_t[1] - f1FR_t[1]) * 0.36 + 10],
        [f1FR_t[0] + (f1BR_t[0] - f1FR_t[0]) * 0.64, f1FR_t[1] + (f1BR_t[1] - f1FR_t[1]) * 0.64 + 10],
        [f1FR_b[0] + (f1BR_b[0] - f1FR_b[0]) * 0.64, f1FR_b[1] + (f1BR_b[1] - f1FR_b[1]) * 0.64],
        [f1FR_b[0] + (f1BR_b[0] - f1FR_b[0]) * 0.36, f1FR_b[1] + (f1BR_b[1] - f1FR_b[1]) * 0.36]
      ])}" fill="#1b1411"/>`);
    }
    f1Bays.push(`<path d="M${pt(tx, ty)}L${pt(bx, by)}" stroke="#291d17" stroke-width="2.4"/>`);
  }
  const f1Shadow =
    `<polygon points="${poly([f1FL_t, f1FR_t, [f1FR_t[0], f1FR_t[1] + 9], [f1FL_t[0], f1FL_t[1] + 9]])}" fill="#261b15" opacity=".48"/>` +
    `<path d="M${pt(f1FL_t[0], f1FL_t[1] + 9)}L${pt(f1FR_t[0], f1FR_t[1] + 9)}L${pt(f1BR_t[0], f1BR_t[1] + 8)}" fill="none" stroke="#36261d" stroke-width="2.4"/>`;
  const v1 = buildVeranda(hw1 + 8, hd1 + 8, y1Bot + 1, false);

  // --- 3. 1ST FLOOR ROOF ---
  const r1 = buildRoof(hw1 + 36, hd1 + 34, 276, 244, hw1 - 4, hd1 - 4, false);

  // --- 4. 2ND FLOOR: CHOONDO ---
  const hw2 = 79, hd2 = 52, y2Top = 198, y2Bot = 242;
  const f2FL_t = proj(-hw2, hd2, y2Top), f2FR_t = proj(hw2, hd2, y2Top), f2BR_t = proj(hw2, -hd2, y2Top);
  const f2FL_b = proj(-hw2, hd2, y2Bot), f2FR_b = proj(hw2, hd2, y2Bot), f2BR_b = proj(hw2, -hd2, y2Bot);

  const f2FrontPoly = poly([f2FL_t, f2FR_t, f2FR_b, f2FL_b]);
  const f2Wall =
    `<polygon points="${f2FrontPoly}" fill="url(#gold-sun)" stroke="#6e440c" stroke-width="1.2"/>` +
    `<polygon points="${f2FrontPoly}" fill="url(#kinpaku)"/>` +
    `<polygon points="${poly([f2FR_t, f2BR_t, f2BR_b, f2FR_b])}" fill="url(#gold-shade)" stroke="#4c2d08" stroke-width="1.2"/>`;

  const f2Bays = [];
  for (let i = 0; i < 5; i++) {
    const t0 = i / 5, t1 = (i + 1) / 5;
    const mixT = (t) => [f2FL_t[0] + (f2FR_t[0] - f2FL_t[0]) * t, f2FL_t[1] + (f2FR_t[1] - f2FL_t[1]) * t];
    const mixB = (t) => [f2FL_b[0] + (f2FR_b[0] - f2FL_b[0]) * t, f2FL_b[1] + (f2FR_b[1] - f2FL_b[1]) * t];
    const p0 = mixT(t0), p3 = mixB(t0);
    if (i >= 1 && i <= 3) {
      const a = mixT(t0 + 0.03), b = mixT(t1 - 0.03);
      const c = mixB(t1 - 0.03), d = mixB(t0 + 0.03);
      f2Bays.push(
        `<polygon points="${poly([[a[0], a[1] + 9], [b[0], b[1] + 9], [c[0], c[1] - 2], [d[0], d[1] - 2]])}" fill="#261811" stroke="#e5b343" stroke-width="1.1"/>` +
        `<path d="M${pt((a[0] + b[0]) * 0.5, a[1] + 10)}V${f(d[1] - 2)}M${pt(a[0], a[1] + 18)}L${pt(b[0], b[1] + 18)}" stroke="#b87e22" stroke-width=".95" opacity=".84"/>`
      );
    } else {
      const a = mixT(t0 + 0.025), b = mixT(t1 - 0.025);
      f2Bays.push(`<path d="M${pt(a[0], a[1] + 12)}L${pt(b[0], b[1] + 12)}" stroke="#8c5412" stroke-width="1.2" opacity=".6"/>`);
    }
    f2Bays.push(`<path d="M${pt(...p0)}L${pt(...p3)}" stroke="#c9891d" stroke-width="2.8"/>`);
    f2Bays.push(`<path d="M${pt(p0[0] - 0.8, p0[1])}L${pt(p3[0] - 0.8, p3[1])}" stroke="#fff1a6" stroke-width="1" opacity=".78"/>`);
  }
  f2Bays.push(`<path d="M${pt(...f2FR_t)}L${pt(...f2FR_b)}" stroke="#ffe282" stroke-width="2.4"/>`);
  for (let i = 1; i <= 3; i++) {
    const t = i / 3;
    const tx = f2FR_t[0] + (f2BR_t[0] - f2FR_t[0]) * t, ty = f2FR_t[1] + (f2BR_t[1] - f2FR_t[1]) * t;
    const bx = f2FR_b[0] + (f2BR_b[0] - f2FR_b[0]) * t, by = f2FR_b[1] + (f2BR_b[1] - f2FR_b[1]) * t;
    if (i === 2) {
      f2Bays.push(`<polygon points="${poly([
        [f2FR_t[0] + (f2BR_t[0] - f2FR_t[0]) * 0.36, f2FR_t[1] + (f2BR_t[1] - f2FR_t[1]) * 0.36 + 10],
        [f2FR_t[0] + (f2BR_t[0] - f2FR_t[0]) * 0.64, f2FR_t[1] + (f2BR_t[1] - f2FR_t[1]) * 0.64 + 10],
        [f2FR_b[0] + (f2BR_b[0] - f2FR_b[0]) * 0.64, f2FR_b[1] + (f2BR_b[1] - f2FR_b[1]) * 0.64 - 2],
        [f2FR_b[0] + (f2BR_b[0] - f2FR_b[0]) * 0.36, f2FR_b[1] + (f2BR_b[1] - f2FR_b[1]) * 0.36 - 2]
      ])}" fill="#21150f"/>`);
    }
    f2Bays.push(`<path d="M${pt(tx, ty)}L${pt(bx, by)}" stroke="#6e430c" stroke-width="2"/>`);
  }
  const f2Shadow =
    `<polygon points="${poly([f2FL_t, f2FR_t, [f2FR_t[0], f2FR_t[1] + 9], [f2FL_t[0], f2FL_t[1] + 9]])}" fill="#4a2b07" opacity=".46"/>` +
    `<polygon points="${poly([f2FR_t, f2BR_t, [f2BR_t[0], f2BR_t[1] + 8], [f2FR_t[0], f2FR_t[1] + 9]])}" fill="#2b1704" opacity=".52"/>`;
  const v2 = buildVeranda(hw2 + 8, hd2 + 8, y2Bot, true);

  // --- 5. 2ND FLOOR ROOF ---
  const r2 = buildRoof(hw2 + 34, hd2 + 32, 194, 162, 54, 42, false);

  // --- 6. 3RD FLOOR: KUKKYOCHO ---
  const hw3 = 50, hd3 = 40, y3Top = 123, y3Bot = 160;
  const f3FL_t = proj(-hw3, hd3, y3Top), f3FR_t = proj(hw3, hd3, y3Top), f3BR_t = proj(hw3, -hd3, y3Top);
  const f3FL_b = proj(-hw3, hd3, y3Bot), f3FR_b = proj(hw3, hd3, y3Bot), f3BR_b = proj(hw3, -hd3, y3Bot);

  const f3FrontPoly = poly([f3FL_t, f3FR_t, f3FR_b, f3FL_b]);
  const f3Wall =
    `<polygon points="${f3FrontPoly}" fill="url(#gold-sun)" stroke="#70460b" stroke-width="1.2"/>` +
    `<polygon points="${f3FrontPoly}" fill="url(#kinpaku)"/>` +
    `<polygon points="${poly([f3FR_t, f3BR_t, f3BR_b, f3FR_b])}" fill="url(#gold-shade)" stroke="#4e2e07" stroke-width="1.2"/>`;

  const f3FrontWindows = [0.22, 0.5, 0.78].map((t, idx) => {
    const wx = f3FL_t[0] + (f3FR_t[0] - f3FL_t[0]) * t;
    const wy = f3FL_t[1] + (f3FR_t[1] - f3FL_t[1]) * t + 21;
    if (idx === 1) {
      return `<rect x="${f(wx - 9.5)}" y="${f(wy - 12.5)}" width="19" height="25.5" rx="1" fill="#21140e" stroke="#fae082" stroke-width="1.5"/>` +
        `<path d="M${f(wx)} ${f(wy - 11.5)}V${f(wy + 12.5)}M${f(wx - 8.5)} ${f(wy - 2)}H${f(wx + 8.5)}" stroke="#c2852a" stroke-width=".9"/>`;
    }
    return `<use href="#katomado" transform="translate(${f(wx)} ${f(wy)}) scale(1.02)"/>`;
  }).join("");

  const f3SideWindows = [0.35, 0.72].map((t) => {
    const wx = f3FR_t[0] + (f3BR_t[0] - f3FR_t[0]) * t;
    const wy = f3FR_t[1] + (f3BR_t[1] - f3FR_t[1]) * t + 20;
    return `<use href="#katomado" transform="translate(${f(wx)} ${f(wy)}) skewY(-22) scale(.56 .88)" opacity=".9"/>`;
  }).join("");

  const f3Posts = [0, 0.36, 0.64, 1].map((t) => {
    const px = f3FL_t[0] + (f3FR_t[0] - f3FL_t[0]) * t, py = f3FL_t[1] + (f3FR_t[1] - f3FL_t[1]) * t;
    const bx = f3FL_b[0] + (f3FR_b[0] - f3FL_b[0]) * t, by = f3FL_b[1] + (f3FR_b[1] - f3FL_b[1]) * t;
    return `<path d="M${pt(px, py)}L${pt(bx, by)}" stroke="#c5851d" stroke-width="2.2"/>`;
  }).join("") + `<path d="M${pt(...f3FR_t)}L${pt(...f3FR_b)}" stroke="#ffe78e" stroke-width="2.2"/>`;

  const f3Shadow =
    `<polygon points="${poly([f3FL_t, f3FR_t, [f3FR_t[0], f3FR_t[1] + 8], [f3FL_t[0], f3FL_t[1] + 8]])}" fill="#4a2b07" opacity=".44"/>`;
  const v3 = buildVeranda(hw3 + 8, hd3 + 8, y3Bot, true);

  // --- 7. 3RD FLOOR HOGYO-ZUKURI PYRAMID ROOF + GOLDEN PHOENIX ---
  const yApex = 84;
  const r3 = buildRoof(hw3 + 38, hd3 + 34, 121, yApex, 0, 0, true);

  const phoenix =
    `<g transform="translate(${CX} ${yApex})">` +
    `<rect x="-8" y="-3" width="16" height="5" rx="1" fill="url(#phoenix-gold)" stroke="#6e4109" stroke-width=".9"/>` +
    `<path d="M-5-3Q0-10 5-3Z" fill="#ffd963" stroke="#75470a" stroke-width=".8"/>` +
    `<rect x="-2" y="-13" width="4" height="7" fill="#f6c43e"/>` +
    `<path d="M-1-12Q-7-17-10-25Q-12-30-8-32Q-5-32-4-27Q-1-20 1-16` +
    `Q-5-24-13-29Q-6-34 2-25Q7-33 15-31Q11-23 5-18` +
    `Q14-21 20-16Q13-13 6-13Q13-9 17-3Q8-7 2-10Z" fill="url(#phoenix-gold)" stroke="#6a3e08" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M-9-31Q-6-23-2-17M1-24Q7-31 14-30M4-17Q12-19 18-16" fill="none" stroke="#fffce0" stroke-width="1.2" stroke-linecap="round"/>` +
    `</g>`;

  const pavilionArt =
    `<g id="pavilion-art">` +
    stoneFoundation +
    soseiWing +
    f1Wall +
    f1Bays.join("") +
    f1Shadow +
    v1.body +
    r1.body +
    f2Wall +
    f2Bays.join("") +
    f2Shadow +
    v2.body +
    r2.body +
    f3Wall +
    f3FrontWindows +
    f3SideWindows +
    f3Posts +
    f3Shadow +
    v3.body +
    r3.body +
    phoenix +
    `</g>`;

  const pavilionMask =
    `<g fill="white">` +
    v1.mask +
    `<polygon points="${poly([f2FL_t, f2FR_t, f2FR_b, f2FL_b])}" opacity=".88"/>` +
    `<polygon points="${poly([f2FR_t, f2BR_t, f2BR_b, f2FR_b])}" opacity=".34"/>` +
    v2.mask +
    r2.mask +
    `<polygon points="${poly([f3FL_t, f3FR_t, f3FR_b, f3FL_b])}" opacity=".92"/>` +
    `<polygon points="${poly([f3FR_t, f3BR_t, f3BR_b, f3FR_b])}" opacity=".36"/>` +
    v3.mask +
    r3.mask +
    `<path d="M${CX - 15} ${yApex - 14}Q${CX - 12} ${yApex - 35} ${CX} ${yApex - 30}Q${CX + 12} ${yApex - 36} ${CX + 19} ${yApex - 16}Q${CX + 8} ${yApex - 4} ${CX - 8} ${yApex - 2}Z" opacity=".98"/>` +
    `</g>`;

  return { defs, pavilionArt, pavilionMask };
}

function buildSubjectAndReflection() {
  const random = rng(13917);
  const model = buildPavilionModel();

  const defs =
    model.defs +
    linear("pond-water", [
      [0, "#3d7264"],
      [0.24, "#28564c"],
      [0.58, "#1a3c38"],
      [1, "#0f2728"]
    ], 'x2=".08" y2="1"') +
    linear("pond-sky-mirror", [
      [0, "#75a692", 0.36],
      [0.45, "#abc09a", 0.22],
      [1, "#183834", 0]
    ]) +
    linear("pond-depth-fade", [
      [0, "#1c4039", 0.08],
      [0.55, "#15322e", 0.28],
      [1, "#0e2223", 0.56]
    ]) +
    linear("gold-ripple", [
      [0, "#ffe48f", 0],
      [0.35, "#ffd466", 0.65],
      [0.65, "#fff2b5", 0.78],
      [1, "#ffcb57", 0]
    ], 'x2="1" y2="0"') +
    '<clipPath id="pond-clip">' +
    '<path d="M0 356Q185 348 370 352L462 350L616 355L668 349Q810 347 960 356V600H0Z"/>' +
    "</clipPath>" +
    model.pavilionArt;

  // Build 20 horizontal liquid-ripple strips of the vertically mirrored pavilion
  const yWater = 352;
  const vScale = 0.72;
  const strips = 20;
  const stripDefs = [];
  const stripUses = [];
  const yStart = 353;
  const yEnd = 574;

  for (let i = 0; i < strips; i++) {
    const t0 = i / strips;
    const t1 = (i + 1) / strips;
    const y0 = f(yStart + (yEnd - yStart) * (t0 ** 1.1));
    const y1 = f(yStart + (yEnd - yStart) * (t1 ** 1.1) + 0.5);
    const dx = f(Math.sin(i * 1.45 + 0.5) * (1.8 + i * 0.38));
    const op = f(0.92 - t0 * 0.34);
    stripDefs.push(`<clipPath id="rip-${i}"><rect x="310" y="${y0}" width="440" height="${f(y1 - y0)}"/></clipPath>`);
    stripUses.push(
      `<g clip-path="url(#rip-${i})" opacity="${op}">` +
      `<use href="#pavilion-art" transform="translate(${dx} ${f(yWater * (1 + vScale))}) scale(1 -${vScale})"/>` +
      `</g>`
    );
  }

  // Horizontal pond ripples & golden reflection shimmer strokes
  const waterGlints = [];
  const specRipples = [];
  for (let i = 0; i < 42; i++) {
    const t = i / 41;
    const ry = f(358 + t * 228);
    const inGoldZone = ry > 420 && ry < 564;
    const rx = inGoldZone ? f(454 + (random() - 0.5) * 140 + (ry - 420) * 0.14) : f(60 + random() * 820);
    const rw = inGoldZone ? f(34 + random() * 86) : f(26 + random() * 98);
    const strokeW = f(1 + t * 1.6);
    if (i % 3 === 0 || inGoldZone) {
      const col = inGoldZone ? "url(#gold-ripple)" : "#b2dbcb";
      const op = inGoldZone ? f(0.38 + random() * 0.36) : f(0.14 + random() * 0.16);
      waterGlints.push(`<path d="M${rx} ${ry}h${rw}" stroke="${col}" stroke-width="${strokeW}" stroke-linecap="round" opacity="${op}"/>`);
      if (inGoldZone && i % 2 === 0) {
        specRipples.push(`<path d="M${rx} ${ry}h${rw}" stroke="white" stroke-width="${f(strokeW + 1.4)}" stroke-linecap="round" opacity="${f(0.5 + random() * 0.38)}"/>`);
      }
    } else {
      waterGlints.push(`<path d="M${rx} ${ry}h${rw}" stroke="#0c2020" stroke-width="${strokeW}" stroke-linecap="round" opacity="${f(0.26 + random() * 0.24)}"/>`);
    }
  }

  // Reflected horizontal gold bars matching 2nd & 3rd floor water mirror bands (no rectangular box silhouette)
  const mirrorBars = [
    [458, 434, 152, 6, 0.42],
    [464, 444, 140, 6, 0.48],
    [456, 454, 148, 6, 0.44],
    [468, 464, 134, 5, 0.38],
    [492, 496, 98, 5.5, 0.44],
    [486, 506, 106, 5.5, 0.48],
    [496, 516, 92, 5, 0.4],
    [536, 554, 34, 4, 0.38],
    [542, 562, 24, 3.5, 0.34]
  ].map(([bx, by, bw, bh, op]) =>
    `<path d="M${bx} ${by}h${bw}" stroke="white" stroke-width="${bh}" stroke-linecap="round" opacity="${op}"/>`
  ).join("");

  const contactRipples =
    '<path d="M366 353q18 3 44 1t46-2M462 353q76 5 156 3t52-5" fill="none" stroke="#c8e7d9" stroke-width="1.3" opacity=".48"/>' +
    '<ellipse cx="374" cy="354" rx="8" ry="1.8" fill="none" stroke="#ffe7a6" stroke-width=".9" opacity=".55"/>' +
    '<ellipse cx="408" cy="354" rx="8" ry="1.8" fill="none" stroke="#ffe7a6" stroke-width=".9" opacity=".55"/>';

  const body =
    '<g clip-path="url(#pond-clip)">' +
    '<rect y="346" width="960" height="254" fill="url(#pond-water)"/>' +
    '<ellipse cx="290" cy="400" rx="220" ry="64" fill="url(#pond-sky-mirror)"/>' +
    '<ellipse cx="780" cy="410" rx="180" ry="58" fill="#17382e" opacity=".46"/>' +
    // Subtle soft shoreline tree reflection bands
    '<path d="M0 364h260M20 374h230M10 385h250M680 364h260M710 375h235M740 386h210" stroke="#163126" stroke-width="5" stroke-linecap="round" opacity=".46"/>' +
    '<path d="M12 372h92m64 2h82m442-2h76m68 2h96" stroke="#9f3722" stroke-width="4" stroke-linecap="round" opacity=".26"/>' +
    stripUses.join("") +
    '<rect y="352" width="960" height="248" fill="url(#pond-depth-fade)"/>' +
    waterGlints.join("") +
    contactRipples +
    "</g>" +
    '<use href="#pavilion-art"/>';

  const subject = svg(defs + stripDefs.join(""), body);
  const subjectReflection = svg("", model.pavilionMask + `<g fill="none">${mirrorBars}${specRipples.join("")}</g>`);
  return { subject, subjectReflection };
}

function buildGlow() {
  const defs =
    glow("pavilion-bloom", "#ffe382", 0.44) +
    glow("phoenix-bloom", "#fff3b8", 0.48) +
    glow("pond-caustic", "#ffd464", 0.36) +
    glow("maple-warmth", "#ff9d42", 0.24) +
    linear("sun-shaft", [[0, "#fff2c2", 0.22], [0.55, "#ffd578", 0.08], [1, "#ffbe4d", 0]], 'x2=".78" y2="1"') +
    '<filter id="soft-glow" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1040" height="680"><feGaussianBlur stdDeviation="18"/></filter>';

  const body =
    '<g filter="url(#soft-glow)">' +
    '<polygon points="40,0 185,0 595,335 415,365" fill="url(#sun-shaft)"/>' +
    '<polygon points="195,0 320,0 675,270 555,295" fill="url(#sun-shaft)" opacity=".75"/>' +
    "</g>" +
    '<ellipse cx="546" cy="186" rx="164" ry="102" fill="url(#pavilion-bloom)"/>' +
    '<ellipse cx="552" cy="68" rx="44" ry="34" fill="url(#phoenix-bloom)"/>' +
    '<ellipse cx="222" cy="300" rx="76" ry="38" fill="url(#maple-warmth)"/>' +
    '<ellipse cx="870" cy="288" rx="74" ry="38" fill="url(#maple-warmth)" opacity=".75"/>' +
    '<ellipse cx="544" cy="468" rx="126" ry="72" fill="url(#pond-caustic)"/>' +
    '<path d="M475 442h132m-118 22h110m-95 28h88m-76 28h72m-52 34h46" stroke="#ffdf82" stroke-width="5" stroke-linecap="round" opacity=".26" filter="url(#soft-glow)"/>';

  return svg(defs, body);
}

function buildNearAndReflection() {
  const defs =
    linear("islet-rock", [[0, "#8f9285"], [0.48, "#565d55"], [0.85, "#2b3430"], [1, "#192220"]], 'x2=".4" y2="1"') +
    linear("islet-rock-dark", [[0, "#6c7268"], [0.55, "#3b433f"], [1, "#182120"]], 'x2=".3" y2="1"') +
    linear("near-bark", [[0, "#755a44"], [0.35, "#352922"], [1, "#161312"]], 'x2="1" y2="0"') +
    pineDefs;

  // Lower-left Ashihara-jima mossy granite islet
  const isletBoulders =
    '<path d="M-12 522Q36 492 94 494Q138 480 184 500Q226 514 258 552Q218 574 148 584Q66 594 -12 586Z" fill="url(#islet-rock)" stroke="#1b2320" stroke-width="1.6"/>' +
    '<path d="M126 516Q165 496 205 516Q238 532 252 552Q206 566 154 560Q128 544 126 516Z" fill="url(#islet-rock-dark)" stroke="#1a2220" stroke-width="1.3"/>' +
    '<path d="M-12 554Q82 562 170 554Q222 550 256 544L258 556Q188 578 88 586Q32 590 -12 584Z" fill="#13221f" opacity=".82"/>' +
    '<path d="M10 510Q52 486 108 492Q150 478 182 500Q154 516 106 514Q54 522 10 510Z" fill="#446c33" opacity=".92"/>' +
    '<path d="M36 502Q78 486 116 496Q86 508 48 506Z" fill="#638e42" opacity=".82"/>' +
    '<path d="M148 518Q176 504 206 520Q180 530 152 526Z" fill="#4f793a" opacity=".88"/>' +
    '<path d="M-8 576Q85 592 178 578Q234 568 266 552" fill="none" stroke="#9cd1bf" stroke-width="1.6" opacity=".56"/>' +
    '<path d="M44 589Q126 596 218 574" fill="none" stroke="#ffe49e" stroke-width="1.2" opacity=".46"/>';

  const dwarfPine =
    '<path d="M84 504Q74 468 94 446Q114 426 146 426M92 460Q64 444 38 448" fill="none" stroke="url(#near-bark)" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M82 500Q74 468 94 446Q114 428 144 426" fill="none" stroke="#a4815b" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
    '<use href="#pine-cluster" transform="translate(36 444) scale(.98)" fill="#172e21" stroke="#172e21"/>' +
    '<use href="#pine-cluster" transform="translate(88 424) scale(1.16)" fill="#22402d" stroke="#22402d"/>' +
    '<use href="#pine-cluster" transform="translate(148 422) scale(1.02)" fill="#355b3c" stroke="#355b3c"/>' +
    '<use href="#pine-cluster" transform="translate(114 410) scale(.88)" fill="#497244" stroke="#497244"/>';

  const rightRockAndReeds =
    '<path d="M790 568Q844 532 904 536Q942 540 972 560V608H772Q774 584 790 568Z" fill="url(#islet-rock-dark)" stroke="#17201e" stroke-width="1.5"/>' +
    '<path d="M822 546Q866 530 912 542Q874 556 832 552Z" fill="#426a32" opacity=".88"/>' +
    '<path d="M764 588Q836 574 918 594" fill="none" stroke="#8fc4b3" stroke-width="1.5" opacity=".48"/>' +
    '<path d="M902 586Q892 536 876 502M912 588Q910 530 902 490M922 590Q932 536 942 504M886 588Q868 548 852 524" fill="none" stroke="#182b22" stroke-width="2.6" stroke-linecap="round"/>';

  const topLeftBough =
    '<path d="M-16 32Q48 34 114 54Q162 68 202 82M36 42Q68 18 118 12" fill="none" stroke="url(#near-bark)" stroke-width="9" stroke-linecap="round"/>' +
    '<use href="#pine-cluster" transform="translate(18 22) scale(1.38)" fill="#101e17" stroke="#101e17"/>' +
    '<use href="#pine-cluster" transform="translate(96 14) scale(1.22)" fill="#182f22" stroke="#182f22"/>' +
    '<use href="#pine-cluster" transform="translate(158 58) scale(1.12)" fill="#23422e" stroke="#23422e"/>' +
    '<use href="#pine-cluster" transform="translate(76 62) scale(1.16)" fill="#1c3525" stroke="#1c3525"/>' +
    '<use href="#pine-cluster" transform="translate(204 78) scale(.88)" fill="#3b613e" stroke="#3b613e"/>';

  const topRightBough =
    '<path d="M978 24Q912 36 846 58Q796 74 756 84M922 36Q884 14 832 10" fill="none" stroke="url(#near-bark)" stroke-width="9" stroke-linecap="round"/>' +
    '<use href="#pine-cluster" transform="translate(938 18) scale(1.4)" fill="#0e1b15" stroke="#0e1b15"/>' +
    '<use href="#pine-cluster" transform="translate(856 16) scale(1.2)" fill="#172c20" stroke="#172c20"/>' +
    '<use href="#pine-cluster" transform="translate(806 58) scale(1.12)" fill="#1e3828" stroke="#1e3828"/>' +
    '<use href="#pine-cluster" transform="translate(894 64) scale(1.2)" fill="#14261c" stroke="#14261c"/>' +
    '<use href="#pine-cluster" transform="translate(754 80) scale(.84)" fill="#2e4f34" stroke="#2e4f34"/>';

  const near = svg(defs, isletBoulders + dwarfPine + rightRockAndReeds + topLeftBough + topRightBough +
    '<ellipse cx="294" cy="544" rx="4.5" ry="2" fill="#d95328" opacity=".78" transform="rotate(-12 294 544)"/>' +
    '<ellipse cx="732" cy="576" rx="4" ry="1.8" fill="#e5862e" opacity=".72" transform="rotate(9 732 576)"/>');

  // Near reflection mask: wet shoreline granite stone rims, water ripples, and sunlit pine crown rim arcs + needle tips
  const nearMaskDefs =
    '<g id="fan-tip">' +
    '<path d="M-24-2q12-8 24-4 12-5 24 2" fill="none" stroke="white" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M-4-7L-13-14M-4-7L-6-16M-4-7L3-16M12-5L8-14M12-5L18-13" stroke="white" stroke-width="1.6" stroke-linecap="round"/>' +
    "</g>";

  const nearMask =
    '<g fill="none" stroke="white" stroke-linecap="round">' +
    '<path d="M-8 576Q85 592 178 578Q234 568 266 552" stroke-width="4.2" opacity=".78"/>' +
    '<path d="M8 504Q64 484 128 492Q182 496 226 526" stroke-width="5.2" opacity=".62"/>' +
    '<path d="M788 570Q844 532 918 544M764 588Q836 574 918 594" stroke-width="4.6" opacity=".68"/>' +
    "</g>" +
    '<g opacity=".54">' +
    '<use href="#fan-tip" transform="translate(114 410) scale(.88)"/>' +
    '<use href="#fan-tip" transform="translate(148 422) scale(1.02)"/>' +
    '<use href="#fan-tip" transform="translate(88 424) scale(1.16)"/>' +
    '<use href="#fan-tip" transform="translate(204 78) scale(.88)"/>' +
    '<use href="#fan-tip" transform="translate(158 58) scale(1.12)"/>' +
    '<use href="#fan-tip" transform="translate(754 80) scale(.84)"/>' +
    "</g>";

  const nearReflection = svg(nearMaskDefs, nearMask);
  return { near, nearReflection };
}

export function kinkaku() {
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
