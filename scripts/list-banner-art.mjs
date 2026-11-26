import { glow, linear, rng, svg as cardSvg } from "./place-art.mjs";

const f = (value) => Number(value.toFixed(1));
const pt = (x, y) => f(x) + " " + f(y);

function bannerSvg(defs, body) {
  return cardSvg(defs, body).replace(
    'viewBox="0 0 960 600"',
    'viewBox="0 0 1440 260"'
  );
}

// Compute exact circle-circle intersection points for a clean twilight crescent moon.
function crescentPath(cx, cy, rOuter, dx, dy, rInner) {
  const d = Math.hypot(dx, dy);
  const a = (rOuter * rOuter - rInner * rInner + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, rOuter * rOuter - a * a));
  const mx = cx + (a * dx) / d;
  const my = cy + (a * dy) / d;
  const rx = (-dy * h) / d;
  const ry = (dx * h) / d;
  const x1 = mx + rx;
  const y1 = my + ry;
  const x2 = mx - rx;
  const y2 = my - ry;
  const large1 = a >= 0 ? 1 : 0;
  const large2 = a >= d ? 1 : 0;
  return `M${pt(x1, y1)}A${f(rOuter)} ${f(rOuter)} 0 ${large1} 1 ${pt(x2, y2)}A${f(rInner)} ${f(rInner)} 0 ${large2} 0 ${pt(x1, y1)}Z`;
}

function skyLayer() {
  const random = rng(202611);
  const stars = Array.from({ length: 28 }, (_, i) => {
    const x = 68 + random() * 570;
    const y = 18 + random() * 94;
    // Keep the immediate text title center (x 90..380, y 75..185) extra tranquil.
    if (x < 395 && y > 68) return "";
    const r = 0.65 + random() * 1.15;
    const op = 0.24 + random() * 0.44;
    if (i % 7 === 0) {
      const s = r * 2.3;
      return `<path d="M${pt(x, y - s)}L${pt(x + s * 0.28, y - s * 0.28)}L${pt(x + s, y)}L${pt(x + s * 0.28, y + s * 0.28)}L${pt(x, y + s)}L${pt(x - s * 0.28, y + s * 0.28)}L${pt(x - s, y)}L${pt(x - s * 0.28, y - s * 0.28)}Z" fill="#fff2d6" opacity="${f(op)}"/>`;
    }
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#f8ecd2" opacity="${f(op)}"/>`;
  }).join("");

  // Ukiyo-e kasumi horizontal cloud bands across upper/mid-right twilight sky.
  const kasumiBands = [
    [612, 38, 175, 7, "cloud-cool", 0.42],
    [824, 52, 240, 8, "cloud-cool", 0.36],
    [1086, 36, 290, 9, "cloud-warm", 0.34],
    [710, 86, 220, 7, "cloud-warm", 0.38],
    [985, 96, 310, 9, "cloud-warm", 0.48],
    [548, 128, 195, 6, "cloud-cool", 0.28],
    [795, 134, 285, 8, "cloud-warm", 0.52],
    [1135, 122, 265, 9, "cloud-warm", 0.46],
    [355, 48, 155, 5, "cloud-cool", 0.22]
  ].map(([x, y, w, h, grad, op]) => {
    const r = h / 2;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${grad})" opacity="${op}"/>` +
      `<rect x="${x + Math.round(w * 0.22)}" y="${f(y + h * 0.72)}" width="${Math.round(w * 0.56)}" height="${f(h * 0.7)}" rx="${f(r * 0.7)}" fill="url(#${grad})" opacity="${f(op * 0.72)}"/>`;
  }).join("");

  const moon = crescentPath(512, 56, 12.2, -4.8, -2.8, 10.2);

  const defs =
    linear("sky-base", [
      [0, "#0e172c"],
      [0.32, "#132341"],
      [0.54, "#1d3557"],
      [0.74, "#544c6e"],
      [0.89, "#b87370"],
      [1, "#df9e7d"]
    ], 'x2=".94" y2=".58"') +
    linear("sky-horizon", [
      [0, "#0e172c", 0],
      [0.44, "#1d3557", 0],
      [0.7, "#d88c77", 0.34],
      [0.88, "#f4c892", 0.72],
      [1, "#f7d9a8", 0.84]
    ], 'x1=".18" y1="0" x2=".95" y2="1"') +
    glow("sky-rose", "#d88c77", 0.58) +
    glow("sky-gold", "#f4c892", 0.76) +
    glow("moon-halo", "#fff2d0", 0.24) +
    linear("cloud-warm", [
      [0, "#f4c892", 0],
      [0.24, "#f4c08d", 0.56],
      [0.68, "#d88c77", 0.48],
      [1, "#825b72", 0]
    ], 'x2="1" y2="0"') +
    linear("cloud-cool", [
      [0, "#2d456e", 0],
      [0.32, "#3c5885", 0.48],
      [0.74, "#79647d", 0.3],
      [1, "#79647d", 0]
    ], 'x2="1" y2="0"') +
    '<filter id="sky-washi" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".38 .66" numOctaves="2" seed="37"/>' +
      '<feColorMatrix type="matrix" values="0 0 0 0 .88 0 0 0 0 .79 0 0 0 0 .68 .07 .04 .02 0 0"/>' +
    "</filter>";

  const body =
    '<path d="M0 0H1440V260H0Z" fill="url(#sky-base)"/>' +
    '<path d="M0 0H1440V260H0Z" fill="url(#sky-horizon)"/>' +
    '<ellipse cx="955" cy="186" rx="510" ry="132" fill="url(#sky-rose)"/>' +
    '<ellipse cx="945" cy="192" rx="340" ry="92" fill="url(#sky-gold)"/>' +
    stars +
    '<ellipse cx="512" cy="56" rx="34" ry="30" fill="url(#moon-halo)"/>' +
    `<path d="${moon}" fill="#fff5da" opacity=".92"/>` +
    kasumiBands +
    '<rect width="1440" height="260" filter="url(#sky-washi)" opacity=".26"/>';

  return bannerSvg(defs, body);
}

function mountainsLayer() {
  const fujiOutline =
    "M708 195C786 177 856 113 897 50L909 52.5L920 49.5L931 52.5L943 50C984 113 1054 177 1132 195Z";
  const fujiSunlitFlank =
    "M922 49.5L943 50C984 113 1054 177 1132 195H934C927 148 922 96 922 49.5Z";
  const snowCool =
    "M897 50L909 52.5L920 49.5L924 50.5L922 108L915 95L908 112L901 97L892 117L885 103L874 120L867 105L853 122C872 95 886 72 897 50Z";
  const snowWarm =
    "M920 49.5L931 52.5L943 50C955 72 970 96 989 123L974 106L967 121L957 104L949 119L939 98L932 113L924 96L921 108Z";

  const defs =
    linear("ridge-far", [
      [0, "#1c2b4a", 0.56],
      [0.52, "#354369", 0.74],
      [1, "#665370", 0.8]
    ], 'x2="1" y2="0"') +
    linear("ridge-mid-left", [
      [0, "#152340", 0.72],
      [0.6, "#213154", 0.88],
      [1, "#373c63", 0.86]
    ], 'x2="1" y2="0"') +
    linear("ridge-mid-right", [
      [0, "#3b3a60", 0.86],
      [0.55, "#263254", 0.9],
      [1, "#16213d", 0.94]
    ], 'x2="1" y2="0"') +
    linear("fuji-shadow", [
      [0, "#3c4d78"],
      [0.56, "#23345c"],
      [1, "#142240"]
    ], 'x2=".28" y2="1"') +
    linear("fuji-sunlit", [
      [0, "#cb7e76"],
      [0.45, "#8e586d"],
      [1, "#323a5e"]
    ], 'x2=".18" y2="1"') +
    linear("snow-cool", [
      [0, "#eef2fc"],
      [0.58, "#bcc9e6"],
      [1, "#879bc4"]
    ], 'x2=".2" y2="1"') +
    linear("snow-warm", [
      [0, "#fff5e2"],
      [0.46, "#f7cfa8"],
      [1, "#df9689"]
    ], 'x2=".12" y2="1"') +
    linear("horizon-mist", [
      [0, "#f4c892", 0],
      [0.34, "#f4c694", 0.44],
      [0.72, "#dc907f", 0.34],
      [1, "#7b5e79", 0]
    ], 'x2="1" y2="0"') +
    `<clipPath id="fuji-clip"><path d="${fujiOutline}"/></clipPath>`;

  const body =
    // Far hazy indigo-violet ridges (kept ultra-low under x < 480 so left text stays clear).
    '<path d="M0 194H452Q526 177 588 159Q646 144 708 164Q768 179 846 184H1012Q1090 165 1166 146Q1254 134 1338 154Q1396 164 1440 154V196H0Z" fill="url(#ridge-far)"/>' +
    // Midground flanking silhouettes with subtle warm sunset edge highlights.
    '<path d="M398 195Q492 184 568 165Q636 151 710 175Q758 186 802 195Z" fill="url(#ridge-mid-left)"/>' +
    '<path d="M568 165Q636 151 710 175" fill="none" stroke="#d88c77" stroke-width="1.4" opacity=".36"/>' +
    '<path d="M1032 195Q1096 174 1168 155Q1246 143 1326 162Q1388 173 1440 166V195Z" fill="url(#ridge-mid-right)"/>' +
    '<path d="M1032 195Q1096 174 1168 155Q1222 146 1278 154" fill="none" stroke="#e49f86" stroke-width="1.3" opacity=".35"/>' +
    // Hero Mount Fuji centered at x = 920.
    `<g clip-path="url(#fuji-clip)">` +
      `<path d="${fujiOutline}" fill="url(#fuji-shadow)"/>` +
      `<path d="${fujiSunlitFlank}" fill="url(#fuji-sunlit)" opacity=".88"/>` +
      '<path d="M902 52C894 94 871 144 824 195H936C928 148 923 96 922 50Z" fill="#2c3c64" opacity=".52"/>' +
      `<path d="${snowCool}" fill="url(#snow-cool)"/>` +
      `<path d="${snowWarm}" fill="url(#snow-warm)"/>` +
      '<path d="M908 55L896 86M917 53L913 91M931 54L941 89M940 53L961 88M884 79L868 106M956 79L974 106" fill="none" stroke="#7e91b8" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>' +
    "</g>" +
    `<path d="${fujiOutline}" fill="none" stroke="#1b2848" stroke-width="1.3" stroke-linejoin="round" opacity=".68"/>` +
    // Soft horizon mist ribbons along the foothills.
    '<rect x="615" y="176" width="590" height="12" rx="6" fill="url(#horizon-mist)" opacity=".68"/>' +
    '<rect x="740" y="165" width="380" height="9" rx="4.5" fill="url(#horizon-mist)" opacity=".46"/>' +
    '<rect x="1085" y="180" width="335" height="9" rx="4.5" fill="url(#horizon-mist)" opacity=".42"/>';

  return bannerSvg(defs, body);
}

function landmarksLayer() {
  // Five-story pagoda centered at x = 696 on a cedar-crowned hillside.
  const pagodaStories = [
    [156, 44, 58, 12],
    [141, 38, 52, 11],
    [126, 33, 46, 10],
    [112, 28, 40, 9],
    [98, 24, 35, 9]
  ].map(([yTop, coreW, eaveW, h], idx) => {
    const cx = 696;
    const hw = coreW / 2;
    const ew = eaveW / 2;
    const yBot = yTop + h;
    const eaveLift = 3.2 - idx * 0.3;
    const roof =
      `M${pt(cx - ew - 4, yTop + 1 - eaveLift)}Q${pt(cx - hw * 0.6, yTop + 2)} ${pt(cx - hw + 2, yTop - 4)}` +
      `H${f(cx + hw - 2)}Q${pt(cx + hw * 0.6, yTop + 2)} ${pt(cx + ew + 4, yTop + 1 - eaveLift)}` +
      `Q${pt(cx + ew * 0.6, yTop + 5)} ${pt(cx + hw + 1, yTop + 4)}H${f(cx - hw - 1)}` +
      `Q${pt(cx - ew * 0.6, yTop + 5)} ${pt(cx - ew - 4, yTop + 1 - eaveLift)}Z`;
    const core = `<rect x="${f(cx - hw * 0.68)}" y="${f(yTop + 3)}" width="${f(hw * 1.36)}" height="${f(h - 2)}" fill="url(#pagoda-core)"/>`;
    const eaveHighlight = `<path d="M${pt(cx + 2, yTop - 3.5)}Q${pt(cx + hw * 0.65, yTop + 1.5)} ${pt(cx + ew + 3.5, yTop + 0.5 - eaveLift)}" fill="none" stroke="#e5aa80" stroke-width="1" opacity=".72"/>`;
    const lantern = idx === 0
      ? `<rect x="${cx - 2}" y="${yBot - 6}" width="4" height="4.5" rx=".8" fill="#ffd98a" opacity=".88"/>`
      : `<rect x="${cx - 1.5}" y="${yTop + 4.5}" width="3" height="2.5" rx=".5" fill="#f3be7a" opacity=".55"/>`;
    return core + lantern + `<path d="${roof}" fill="#121b33" stroke="#243154" stroke-width=".7"/>` + eaveHighlight;
  }).join("");

  const cedarHill =
    '<path d="M558 195Q614 176 664 166Q698 159 738 168Q778 178 818 195Z" fill="#111b33"/>' +
    [618, 634, 648, 661, 673, 720, 734, 748, 764, 779].map((x, i) => {
      const base = 186 - Math.max(0, 1 - Math.abs(x - 696) / 90) * 16;
      const h = 18 + (i % 3) * 6;
      const w = 6 + (i % 2) * 2.5;
      return `<path d="M${x} ${f(base - h)}L${f(x - w)} ${f(base)}H${f(x + w)}Z" fill="${i % 2 ? "#15223e" : "#0e172c"}"/>`;
    }).join("");

  const pagoda =
    '<g id="kyoto-pagoda">' +
      '<rect x="676" y="167" width="40" height="6" rx="1" fill="#18233d"/>' +
      pagodaStories +
      '<path d="M694.5 92L696 58L697.5 92Z" fill="#2c3552"/>' +
      '<path d="M696 57V92M693 66h6M692.5 70h7M692 74h8M692.5 78h7M693 82h6" stroke="#e4ad82" stroke-width="1" stroke-linecap="round" opacity=".82"/>' +
      '<circle cx="696" cy="56.5" r="1.4" fill="#f6ca91"/>' +
    "</g>";

  // Lakeside vermilion Myojin torii gate at x ~ 1112.
  const torii =
    '<g id="lakeside-torii">' +
      '<path d="M1066 195Q1112 189 1158 195H1064Z" fill="#162038"/>' +
      // Pillars (inward-battered) + black nemaki bases
      '<path d="M1092 194L1095 135H1100L1098 194Z" fill="url(#torii-red)"/>' +
      '<path d="M1132 194L1129 135H1124L1126 194Z" fill="url(#torii-red)"/>' +
      '<path d="M1091.5 194L1092.2 183H1098.4L1098.6 194ZM1132.5 194L1131.8 183H1125.6L1125.4 194Z" fill="#141a2b"/>' +
      // Protruding nuki tie-beam + wedges + gakuzuka plaque
      '<rect x="1084" y="146.5" width="56" height="4.2" rx="1" fill="url(#torii-red)"/>' +
      '<path d="M1094 146h6v5h-6zm30 0h6v5h-6zm-15-11h6v12h-6z" fill="#182034"/>' +
      '<rect x="1110.2" y="137.2" width="3.6" height="7.2" fill="#e6b07c" opacity=".82"/>' +
      // Curved shimaki + dark upturned kasagi cap
      '<path d="M1076 132.5Q1112 136 1148 132.5L1146 136.5Q1112 139.5 1078 136.5Z" fill="url(#torii-red)"/>' +
      '<path d="M1073 128.5Q1112 133.5 1151 128.5L1148 133Q1112 136.5 1076 133Z" fill="#171f33"/>' +
      '<path d="M1074 128.5Q1112 133 1150 128.5" fill="none" stroke="#f7b788" stroke-width="1.1" opacity=".76"/>' +
    "</g>";

  // Elevated Shinkansen viaduct curving from right edge (x = 1178..1440) + bullet train.
  const piers = [1198, 1244, 1296, 1354, 1414].map((x, idx) => {
    const w = 6 + idx * 0.9;
    const topY = 165 - idx * 1.1;
    return `<rect x="${x}" y="${f(topY)}" width="${f(w)}" height="${f(195 - topY)}" fill="#1c253f"/>` +
      `<path d="M${x} ${f(topY)}V194" stroke="#9e747a" stroke-width="1" opacity=".52"/>`;
  }).join("");
  const arches = [
    [1204, 1244, 165],
    [1250, 1296, 164],
    [1302, 1354, 163],
    [1360, 1414, 161.5]
  ].map(([x1, x2, y]) => {
    const mx = (x1 + x2) / 2;
    return `<path d="M${x1} ${y}H${x2}V${f(y + 11)}Q${mx} ${f(y + 3)} ${x1} ${f(y + 11)}Z" fill="#24304f"/>`;
  }).join("");

  const trainWindows = Array.from({ length: 20 }, (_, i) => {
    const x = 1242 + i * 9.8;
    if (i === 7 || i === 15) return "";
    return `<rect x="${f(x)}" y="146.5" width="5.8" height="3.1" rx=".8" fill="#ffe194"/>`;
  }).join("");

  const shinkansen =
    '<g id="shinkansen-viaduct">' +
      piers +
      arches +
      '<path d="M1178 164.5Q1300 161.5 1440 158V165.5Q1300 168 1178 169Z" fill="url(#viaduct-deck)"/>' +
      '<path d="M1178 164.5Q1300 161.5 1440 158" fill="none" stroke="#c89385" stroke-width="1" opacity=".68"/>' +
      // Sleek white & blue Shinkansen train body
      '<path d="M1191 157.5Q1194 149.5 1214 145Q1228 142.5 1246 142.5H1440V158H1191Z" fill="url(#shinkansen-body)"/>' +
      '<path d="M1196 154.5Q1214 152.5 1236 152.5H1440V155H1236Q1212 155 1194 156Z" fill="#1e5fa8"/>' +
      '<path d="M1208 151H1440" stroke="#3c86cf" stroke-width=".9" opacity=".82"/>' +
      '<path d="M1207 146.8Q1217 144.8 1226 145.3L1222 148.8Q1213 148.8 1207 146.8Z" fill="#16233b"/>' +
      '<circle cx="1195.5" cy="152.8" r="1.5" fill="#fff0b8"/>' +
      '<path d="M1313 142.5V158M1391 142.5V158" stroke="#6f809b" stroke-width=".9" opacity=".65"/>' +
      trainWindows +
    "</g>";

  // Water ripple lines across lake plane (kept calm & minimal on x < 540).
  const random = rng(9044);
  const ripples = Array.from({ length: 34 }, (_, i) => {
    const x = 570 + random() * 830;
    const y = 197 + random() * 56;
    const len = 18 + random() * 68;
    const warm = x > 760 && x < 1260 && y < 236;
    const stroke = warm ? (i % 2 ? "#f4c892" : "#df9884") : "#4d678f";
    const op = warm ? 0.24 + random() * 0.26 : 0.14 + random() * 0.16;
    return `<path d="M${pt(x, y)}H${f(x + len)}" stroke="${stroke}" stroke-width="${f(0.8 + random() * 0.8)}" stroke-linecap="round" opacity="${f(op)}"/>`;
  }).join("");

  const toriiRefl = [0, 1, 2, 3, 4, 5, 6].map((row) => {
    const y = 197 + row * 6.5;
    const spread = row * 0.9;
    const op = f(0.55 - row * 0.065);
    return `<path d="M${f(1092 - spread)} ${f(y)}h${f(6.5 + spread * 0.5)}M${f(1125 + spread * 0.5)} ${f(y)}h${f(6.5 + spread * 0.5)}" stroke="#d44b37" stroke-width="2.3" stroke-linecap="round" opacity="${op}"/>`;
  }).join("");

  const trainRefl = [1246, 1264, 1284, 1304, 1326, 1346, 1368, 1388, 1410, 1428].map((x, idx) =>
    `<path d="M${x} ${f(202 + (idx % 3) * 5)}h10" stroke="#f5c682" stroke-width="1.6" stroke-linecap="round" opacity=".34"/>`
  ).join("");

  const defs =
    linear("lake-base", [
      [0, "#0b1428"],
      [0.34, "#11203d"],
      [0.56, "#1f3458"],
      [0.75, "#544968"],
      [0.9, "#8a5c6c"],
      [1, "#353858"]
    ], 'x2="1" y2="0"') +
    linear("lake-depth", [
      [0, "#0b1428", 0],
      [0.25, "#0d1830", 0.2],
      [1, "#080f1f", 0.78]
    ], 'x2="0" y2="1"') +
    linear("lake-sunset-refl", [
      [0, "#f4c892", 0.72],
      [0.45, "#d88c77", 0.44],
      [1, "#4e4666", 0]
    ], 'x2="0" y2="1"') +
    linear("pagoda-core", [
      [0, "#1c2642"],
      [0.65, "#2b3556"],
      [1, "#7b535f"]
    ], 'x2="1" y2="0"') +
    linear("torii-red", [
      [0, "#f2744e"],
      [0.46, "#cc3d2b"],
      [1, "#6a1b20"]
    ], 'x2="1" y2=".1"') +
    linear("shinkansen-body", [
      [0, "#fff8ee"],
      [0.6, "#dbe2ec"],
      [1, "#9aa9c0"]
    ], 'x2="0" y2="1"') +
    linear("viaduct-deck", [
      [0, "#5e6882"],
      [0.45, "#2f3a55"],
      [1, "#182138"]
    ], 'x2="0" y2="1"') +
    '<clipPath id="lake-clip"><path d="M0 194H1440V260H0Z"/></clipPath>';

  const body =
    '<g clip-path="url(#lake-clip)">' +
      '<path d="M0 194H1440V260H0Z" fill="url(#lake-base)"/>' +
      '<ellipse cx="920" cy="196" rx="345" ry="60" fill="url(#lake-sunset-refl)"/>' +
      // Inverted Mt. Fuji reflection softened by calm water.
      '<path d="M742 194C806 208 864 234 900 256H940C976 234 1034 208 1098 194Z" fill="#213157" opacity=".42"/>' +
      '<path d="M884 230L900 256H940L956 230L940 236L920 227L902 236Z" fill="#e59e88" opacity=".28"/>' +
      // Inverted pagoda silhouette reflection.
      '<path d="M684 195H708L700 236L696 250L692 236Z" fill="#131e38" opacity=".32"/>' +
      toriiRefl +
      trainRefl +
      '<path d="M0 194H1440V260H0Z" fill="url(#lake-depth)"/>' +
      ripples +
    "</g>" +
    // Subtle dark shoreline rim on left-to-center.
    '<path d="M0 194H1440" stroke="#1e2f4f" stroke-width="1" opacity=".55"/>' +
    cedarHill +
    pagoda +
    torii +
    shinkansen;

  return bannerSvg(defs, body);
}

function glowLayer() {
  const defs =
    glow("bloom-rose", "#e88b7b", 0.52) +
    glow("bloom-gold", "#ffd28e", 0.74) +
    glow("train-aura", "#ffd986", 0.62) +
    glow("moon-aura", "#fff3cf", 0.32) +
    linear("water-shimmer", [
      [0, "#ffd494", 0],
      [0.5, "#ffe5b0", 0.82],
      [1, "#ffd494", 0]
    ], 'x2="1" y2="0"');

  const shimmerStreaks = [
    [835, 200, 175, 2.2, 0.56],
    [860, 208, 130, 1.8, 0.46],
    [885, 217, 92, 1.6, 0.36],
    [902, 227, 64, 1.4, 0.28],
    [1088, 202, 48, 2, 0.48],
    [1094, 211, 36, 1.6, 0.36],
    [1246, 203, 94, 1.6, 0.36],
    [1318, 209, 102, 1.6, 0.32]
  ].map(([x, y, w, h, op]) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f(h / 2)}" fill="url(#water-shimmer)" opacity="${op}"/>`
  ).join("");

  const body =
    '<ellipse cx="932" cy="184" rx="340" ry="118" fill="url(#bloom-rose)"/>' +
    '<ellipse cx="942" cy="188" rx="220" ry="80" fill="url(#bloom-gold)"/>' +
    '<ellipse cx="512" cy="56" rx="44" ry="38" fill="url(#moon-aura)"/>' +
    '<ellipse cx="696" cy="156" rx="20" ry="13" fill="url(#train-aura)" opacity=".58"/>' +
    '<ellipse cx="1332" cy="148" rx="108" ry="16" fill="url(#train-aura)" opacity=".66"/>' +
    '<ellipse cx="1195" cy="153" rx="24" ry="11" fill="url(#train-aura)" opacity=".72"/>' +
    shimmerStreaks;

  return bannerSvg(defs, body);
}

function foregroundLayer() {
  // Radiating Japanese pine needle fan silhouette.
  const needles = Array.from({ length: 13 }, (_, i) => {
    const a = (-162 + i * 12) * (Math.PI / 180);
    const len = 18 + (i % 3) * 4.5;
    const x2 = Math.cos(a) * len;
    const y2 = Math.sin(a) * len;
    return `M0 0L${pt(x2, y2)}`;
  }).join("");

  const pineClusters = [
    [1242, 68, 0.92, -16],
    [1270, 56, 1.05, -8],
    [1300, 66, 0.88, 12],
    [1326, 46, 1.12, -14],
    [1358, 56, 1.0, 6],
    [1382, 34, 1.18, -10],
    [1414, 48, 1.08, 14],
    [1428, 18, 1.15, -18],
    [1362, 86, 0.86, 22],
    [1404, 78, 0.96, 18],
    [1288, 28, 0.85, -24]
  ].map(([x, y, s, rot], idx) =>
    `<use href="#pine-fan" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="${idx % 2 ? "#0e172c" : "#182844"}"/>` +
    `<use href="#pine-fan" transform="translate(${x} ${f(y - 1)}) rotate(${rot}) scale(${f(s * 0.92)})" stroke="#b9756d" opacity=".24"/>`
  ).join("");

  // Subtle lakeside reeds at lower-right corner (x > 1250, y = 188..260).
  const reeds = [
    [1264, 260, 1252, 224, 1244, 206, 1.8],
    [1278, 260, 1272, 222, 1267, 198, 2.0],
    [1296, 260, 1304, 224, 1312, 204, 1.7],
    [1318, 260, 1312, 218, 1303, 194, 2.1],
    [1340, 260, 1346, 220, 1355, 199, 1.9],
    [1362, 260, 1354, 216, 1344, 190, 2.2],
    [1384, 260, 1392, 218, 1403, 196, 2.0],
    [1406, 260, 1398, 212, 1388, 187, 2.3],
    [1424, 260, 1430, 215, 1437, 192, 2.1]
  ].map(([x0, y0, cx, cy, x1, y1, w], idx) => {
    const plume = idx % 2 === 1
      ? `<ellipse cx="${x1}" cy="${f(y1 - 3)}" rx="2.2" ry="6.5" transform="rotate(${idx * 7 - 16} ${x1} ${f(y1 - 3)})" fill="#172440" opacity=".88"/>`
      : "";
    return `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="url(#reed-dark)" stroke-width="${w}" stroke-linecap="round"/>` + plume;
  }).join("");

  // Delicate drifting sakura/maple petals in mid-right breeze (left 40% completely clear).
  const petals = [
    [762, 56, 0.72, -28, 0.62],
    [814, 118, 0.64, 18, 0.58],
    [852, 40, 0.78, 42, 0.68],
    [972, 34, 0.7, -18, 0.64],
    [1018, 108, 0.62, 26, 0.56],
    [1064, 72, 0.84, -36, 0.74],
    [1146, 48, 0.88, 22, 0.76],
    [1184, 114, 0.68, -44, 0.62],
    [1222, 92, 0.92, 16, 0.82],
    [1264, 128, 0.74, -22, 0.68],
    [1318, 98, 0.86, 34, 0.74],
    [1378, 118, 0.78, -14, 0.7]
  ].map(([x, y, s, rot, op]) =>
    `<use href="#petal" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${op}"/>`
  ).join("");

  const defs =
    linear("pine-branch", [
      [0, "#0b1224"],
      [0.65, "#15213d"],
      [1, "#2a3552"]
    ], 'x2="0" y2="1"') +
    linear("reed-dark", [
      [0, "#243456"],
      [1, "#0a1122"]
    ], 'x2="0" y2="1"') +
    linear("petal-grad", [
      [0, "#fce4d6"],
      [0.55, "#f0a99d"],
      [1, "#ce6e74"]
    ], 'x2="1" y2="1"') +
    `<g id="pine-fan" fill="none" stroke-width="1.35" stroke-linecap="round"><path d="${needles}"/></g>` +
    '<g id="petal"><path d="M0-5.5C3.4-4 5.2-1 4.2 3.2C2.6 5.2 1.2 4.8 0 3.2C-1.2 4.8-2.6 5.2-4.2 3.2C-5.2-1-3.4-4 0-5.5Z" fill="url(#petal-grad)"/></g>';

  const body =
    // Sweeping upper-right Japanese pine bough framing corner (x > 1215, y < 104).
    '<g id="pine-bough">' +
      '<path d="M1446 24Q1385 44 1326 48Q1278 52 1236 71Q1280 57 1328 55Q1388 53 1446 36Z" fill="url(#pine-branch)"/>' +
      '<path d="M1356 48Q1334 33 1286 27Q1328 38 1348 51ZM1372 52Q1386 72 1406 81Q1384 68 1364 53Z" fill="#0d152a"/>' +
      '<path d="M1442 26Q1384 45 1326 49Q1278 53 1238 71" fill="none" stroke="#b9756d" stroke-width="1" opacity=".46"/>' +
      pineClusters +
    "</g>" +
    `<g id="lakeside-reeds">${reeds}</g>` +
    `<g id="drifting-petals">${petals}</g>`;

  return bannerSvg(defs, body);
}

export function listBannerArt() {
  return {
    "/illustrations/list-banner-sky.svg": skyLayer(),
    "/illustrations/list-banner-mountains.svg": mountainsLayer(),
    "/illustrations/list-banner-landmarks.svg": landmarksLayer(),
    "/illustrations/list-banner-glow.svg": glowLayer(),
    "/illustrations/list-banner-foreground.svg": foregroundLayer()
  };
}
