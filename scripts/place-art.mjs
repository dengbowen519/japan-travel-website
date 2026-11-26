const width = 960;
const height = 600;

const palettes = {
  city: ["#262f47", "#9e8f93", "#e7bc9c", "#536b81", "#202b40", "#ffda9c"],
  street: ["#17273f", "#575372", "#c28d86", "#596780", "#1e283b", "#fac294"],
  temple: ["#283e42", "#759083", "#e5cca1", "#607e6c", "#263b36", "#f8d898"],
  nature: ["#213f38", "#668275", "#d4d2a2", "#547964", "#233d36", "#f4e4a7"],
  anime: ["#2c3b5b", "#79758e", "#e2a993", "#5b667d", "#242e43", "#ffcf9e"],
  arcade: ["#20283d", "#695b77", "#c88789", "#565d7b", "#252839", "#f4c499"],
  park: ["#293454", "#7c6c8a", "#e8a378", "#635b78", "#30324d", "#ffdfa6"],
  other: ["#304458", "#7f9a9f", "#ecd0ae", "#587b80", "#263d46", "#fff1c0"],
  sakura: ["#50465e", "#9b8292", "#f3c8ab", "#997a87", "#42374e", "#ffe9b7"],
  snow: ["#35486e", "#8aacc2", "#e6dccc", "#647e9a", "#30445b", "#fff5d7"]
};

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function linear(id, stops, axis = 'x2=".18" y2="1"') {
  const colors = stops.map(([offset, color, alpha = 1]) =>
    '<stop offset="' + offset + '" stop-color="' + color + '" stop-opacity="' + alpha + '"/>'
  );
  return '<linearGradient id="' + id + '" ' + axis + '>' + colors.join("") + '</linearGradient>';
}

function glow(id, hue, alpha = .75) {
  return '<radialGradient id="' + id + '"><stop stop-color="' + hue + '" stop-opacity="' + alpha +
    '"/><stop offset=".48" stop-color="' + hue + '" stop-opacity="' + alpha * .38 +
    '"/><stop offset="1" stop-color="' + hue + '" stop-opacity="0"/></radialGradient>';
}

function svg(defs, body) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '">' +
    '<defs>' + defs + '</defs>' + body + '</svg>';
}

function ridge(random, top, swing, step, color, opacity) {
  const points = Array.from({length: Math.ceil(width / step) + 2}, (_, i) =>
    [i * step, Math.round(top + random() * swing)]);
  const crest = points.slice(0,-1).map(([x,y], index) => {
    const [nextX,nextY] = points[index+1];
    return "Q" + x + " " + y + " " + (x + nextX) / 2 + " " + (y + nextY) / 2;
  }).join("");
  return '<path d="M0 ' + points[0][1] + crest + 'V600H0Z" fill="' + color + '" opacity="' + opacity + '"/>';
}

function skyline(random, {y, gap, min, spread, fill, alpha, windows = false}) {
  const parts = [];
  for (let x = -12; x < width; ) {
    const w = Math.round(8 + random() * gap);
    const h = Math.round(min + random() * spread);
    const top = y - h;
    const roof = Math.round(h / 11);
    parts.push('<path fill="' + fill + '" d="M' + x + ' ' + y + 'v-' + (h - roof) + 'h' +
      Math.round(w * .18) + 'v-' + roof + 'h' + Math.round(w * .61) + 'v' + roof +
      'H' + (x + w) + 'V' + y + 'Z"/>');
    if (windows) {
      parts.push('<rect x="' + (x + 3) + '" y="' + (top + roof + 7) + '" width="' + Math.max(1, w - 6) +
        '" height="' + Math.max(1, h - roof - 10) + '" fill="url(#windows)"/>');
    }
    x += w + 2;
  }
  return '<g opacity="' + alpha + '">' + parts.join("") + '</g>';
}

function cityFront(key, palette, random) {
  const [, , , middle, dark, light] = palette;
  const rooftops = skyline(random, {y: 600, gap: 41, min: 42, spread: 107, fill: dark, alpha: 1, windows: true});
  if (key !== "tokyo-tower") return rooftops;
  return `<g fill="none" stroke-linejoin="round">
    <path fill="url(#steel)" stroke="#ffcdb4" stroke-width="2" d="M438 542Q497 411 508 180h21q6 218 72 362h-22l-58-115-61 115z"/>
    <path stroke="#682b38" stroke-width="3" d="m518 205-26 134 57 59-77 35 98 43-113 26m65-297 20 135-53 57 71 36-98 43 124 24"/>
    <path stroke="#f9b19a" stroke-width="2" d="M497 335h45m-51 61h60m-79 39h92m-107 45h120m-134 32h152"/>
    <path d="M519 182V78m-5 73 5-44 6 44M516 86h7" stroke="#e4ddd6" stroke-width="4"/>
    <path fill="#f3d9bc" stroke="${dark}" stroke-width="3" d="M495 249h48l-5 14h-38zm-17 88h83l-7 19h-67z"/>
    <path d="M494 345h55m-46-88h30" stroke="#8b514a" stroke-width="4" stroke-dasharray="3 2"/>
  </g>${rooftops}<path d="M0 575c160-35 246-23 375-27l73 52H0z" fill="${middle}" opacity=".48"/>
  <path d="M0 576c149-29 235-25 354-28" stroke="${light}" stroke-opacity=".4" fill="none" stroke-width="2" stroke-dasharray="6 8"/>`;
}

function streetFront(key, palette, random) {
  const [, , , middle, dark, light] = palette;
  const indoor = key === "arcade";
  const street = key === "street" || key === "kabukicho";
  const depths = [.115,.17,.25,.36,.51,.72,1.04];
  const stone = indoor ? ["#585365","#6d6475","#615e72"] : ["#373f55","#51546a","#656074"];
  const lights = ["#8cbdb1","#e18c78","#ddbaa0","#d8947d"];
  // 每一排窗和招牌投影到同一个消失点，灯带和反射沿墙面与地面延伸。
  const facades = [-1, 1].map(side => depths.slice(0,-1).map((dimension,i) => {
    const next = depths[i+1];
    const point = (depth,y) => Math.round(480 + side * 481 * depth) + " " + Math.round(389 + (y - 389) * depth);
    const quad = (a,b,t,bottom) => "M" + point(a,t) + "L" + point(b,t) + "L" + point(b,bottom) + "L" + point(a,bottom) + "Z";
    const top = indoor ? 37 : Math.round(-90 + random() * 225);
    const bottom = 534;
    const edge = (next - dimension) * .11;
    const tint = stone[(i + (side === 1 ? 1 : 0)) % stone.length];
    const facade = `<path fill="${tint}" stroke="${dark}" stroke-width="2" d="${quad(dimension,next,top,bottom)}"/>
    <path fill="${middle}" opacity=".42" d="${quad(dimension,next,top,top+13)}"/>
    <path fill="${dark}" opacity=".53" d="${quad(next-edge,next,top,bottom)}"/>`;
    const panes = Array.from({length: 4}, (_,row) => {
      const y = top + 30 + (397 - top) * row / 4;
      return `<path fill="#1d2a40" opacity=".65" d="${quad(dimension+edge,next-edge,y,y+45)}"/>
      <path fill="url(#windows)" opacity=".79" d="${quad(dimension+edge,next-edge,y+4,y+44)}"/>
      <path fill="none" stroke="#d7c3bc" stroke-opacity=".43" d="M${point(dimension+edge,y+44)}L${point(next-edge,y+44)}"/>`;
    }).join("");
    const shop = `<path fill="${dark}" d="${quad(dimension+edge,next-edge,416,527)}"/>
    <path fill="url(#store)" opacity=".83" d="${quad(dimension+edge*2,next-edge*2,437,511)}"/>
    <path fill="${light}" opacity=".63" d="${quad(dimension+edge*2,next-edge*2,437,444)}"/>
    <path d="M${point((dimension+next)/2,435)}L${point((dimension+next)/2,511)}" stroke="${dark}" opacity=".74" stroke-width="2"/>`;
    const signColor = lights[(i + (side === -1 ? 2 : 0)) % lights.length];
    const sign = (street || indoor) && i>0 ? `<path fill="${signColor}" d="${quad(dimension+edge,next-edge,395,428)}"/>
    <path fill="#fff1d7" opacity=".64" d="${quad(dimension+edge*2,next-edge*2,409,413)}"/>` : "";
    return facade + panes + shop + sign;
  }).join("")).join("");
  return `<path fill="url(#floor)" d="M427 396h106l427 126v78H0v-78z"/>
  ${facades}
  ${indoor ? '<path d="M0 0h960v45L548 366H413L0 45z" fill="url(#floor)"/><path d="M47 5l391 357m476-357L522 362M209 7l241 350m303-350L504 357" fill="none" stroke="#d3dad4" stroke-width="3" opacity=".55"/><path d="M252 174h456m-351 89h244m-196 57h149" stroke="#e8c8b1" stroke-width="2" opacity=".43"/>' : ""}
  ${key === "kabukicho" ? `<path d="M278 490V275q202-101 404 0v215m-404-205q202-89 404 0" fill="none" stroke="#ad4a51" stroke-width="15"/><path d="M278 490V275q202-101 404 0v215" fill="none" stroke="#ffbc91" stroke-width="2"/><text x="480" y="263" font-size="25" font-family="sans-serif" fill="#ffdfb6" font-weight="700" letter-spacing="4" text-anchor="middle">歌舞伎町</text>` : ""}
  <path d="M0 534l448-124m512 124L512 410M112 563h736M277 509h405M364 471h234" fill="none" stroke="${light}" stroke-opacity=".21" stroke-width="1.7"/>
  <path d="M42 600l406-178m453 178L519 421m-125 179 72-150m95 150-68-151" fill="none" stroke="${light}" stroke-opacity=".27" stroke-width="3"/>
  <path fill="url(#wash)" d="M385 473l60-27-131 154H161zm147-18 19 5 231 140H665zM297 496l-182 104H74z"/>
  <path fill="url(#store)" opacity=".73" d="M372 505l8-3-65 62-14 4zm209-26 15 4 98 66-22-3zM197 553l54-19-67 42-53 9zm469-31 27 8 100 54-31-8z"/>
  <g fill="${dark}"><circle cx="399" cy="456" r="4"/><path d="M396 461h7l2 14-3 7-2 9h-3l-1-11-3-5z"/><circle cx="573" cy="451" r="3"/><path d="M570 456h6l3 13-4 5-1 9h-3l-1-10-2-4z"/></g>`;
}

function forestFront(key, palette, random) {
  const [, , , middle, dark, light] = palette;
  const bamboo = key === "bamboo";
  const snow = key === "snow";
  const torii = key === "fushimi" || key === "meiji";
  const colors = key === "sakura" ? ["#edbaad","#d68e9e","#f1c7bc","#aa7488"] : [middle,"#acc28b","#94a96b",dark];
  const growth = [];
  for (let i = 0; i < 150; i++) {
    const x = Math.round(random() * width);
    const y = Math.round(random() * 305 - 25);
    const r = Math.round(8 + random() * 28);
    if (y > 78 && x > 347 && x < 632) continue;
    const alpha = (.18 + random() * .38).toFixed(2);
    growth.push(`<g transform="translate(${x} ${y}) rotate(${i % 54 - 27}) scale(${r / 28})" opacity="${alpha}">
      <path d="M-38 5q-8-8 10-14 0-10 16-10 2-9 16-8 13-3 18 8 18-3 20 8 14 0 17 10 0 12-19 13-4 9-23 6-15 12-28 2-16 4-24-5-18 3-13-10z" fill="${colors[i % colors.length]}"/>
      <path d="M-32 3q7-10 18-8m3-7q14-11 27-8m-3 9q10-2 22 3m-29 12q13-3 23 2" fill="none" stroke="${light}" stroke-opacity=".45" stroke-width="1.35"/>
    </g>`);
  }
  const trunks = [];
  for (let i = 0; i < (snow ? 11 : bamboo ? 40 : 20); i++) {
    const x = Math.round(random() * width);
    if (x > 378 && x < 592) continue;
    const base = Math.round(372 + Math.abs(480 - x) * .48);
    const lean = Math.round(15 + random() * 56) * (x < 480 ? -1 : 1);
    const size = Math.round(3 + random() * (bamboo ? 10 : 24));
    const stem = `M${x} ${base}Q${x + lean / 4} ${base * .58} ${x + lean} -28`;
    trunks.push(`<path d="${stem}" fill="none" stroke="url(#bark)" stroke-width="${size}"/>
    ${bamboo ? `<path d="${stem}" fill="none" stroke="${dark}" stroke-opacity=".86" stroke-width="${size + 1}" stroke-dasharray="2 39"/>` : ""}
    <path d="M${x + 1} ${base - 18}Q${x + lean / 4 + 1} ${base * .58} ${x + lean + 1} -28" fill="none" stroke="${light}" stroke-opacity=".46" stroke-width="1.2"/>`);
  }
  const gate = (x, y, size, red) => {
    const paint = red ? "url(#steel)" : "url(#bark)";
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M-136-135q136 19 272 0l-10 12q-126 17-252 0z" fill="${dark}"/>
      <path d="M-124-126q124 11 248 0l-2 14q-122 7-244 0zM-107-90h214v12h-214zM-91-112h19l-5 148h-22zm163 0h19l8 148H77z" fill="${paint}"/>
      <path d="M-88-108-94 36M78-108l4 144" stroke="${light}" opacity=".49" stroke-width="2"/>
      <path d="M-100 16h25v22h-27zm177 0h23l3 22H78zM-10-112h20v36h-20z" fill="${dark}"/>
    </g>`;
  };
  const gates = torii ? (key === "fushimi"
    ? [.18,.29,.43,.63,.88,1.2,1.62,2.13].map((s, i) => gate(476 + i * 3, 394 + s * 78, s, true)).join("")
    : gate(480, 489, 1.56, false)) : "";
  const undergrowth = Array.from({length: 38}, (_, index) => {
    const x = Math.round(random() * width);
    const y = Math.round(407 + random() * 189);
    const verge = (y - 390) * 1.43 + 24;
    if (Math.abs(x - 480) < verge) return "";
    const size = Math.round(6 + random() * 22);
    return `<path d="M${x - size} ${y}q${size} -${Math.round(size * .76)} ${2 * size} 0q-${size} 4 -${2 * size} 0z"
      fill="${snow ? "#f1ece0" : colors[index % colors.length]}" opacity=".33"/>`;
  }).join("");
  return `<g>${growth.join("")}${trunks.join("")}</g>
  <path fill="${snow ? "#b1c5ca" : dark}" d="M0 454q176-31 314-49l129-22h90q164 19 427 61v156H0z"/>
  ${undergrowth}
  <path fill="url(#path)" d="M464 391h41q62 69 328 209H139q155-72 187-101c82-58 117-86 138-108z"/>
  <path d="M448 412q33 2 77 0m-101 18q80 4 133 0m-160 23q80 5 195 0m-234 31q127 7 280 0m-343 41q194 13 420 0m-505 48q264 15 596 0" fill="none" stroke="${snow ? "#f1eddd" : light}" opacity=".24" stroke-width="2"/>
  ${gates}`;
}

function pavilionFront(key) {
  const gold = key === "kinkaku";
  if (!gold) return `<path d="M0 451q178-61 385-14 227 53 575-60v223H0z" fill="#3b5042"/>
  <path d="M0 489q196-29 307 30 133 71 314-38 143-72 339-39v158H0z" fill="#2d443d"/>
  <g transform="translate(479 338)">
    <path d="M-116 39h336v21h-336zM-126 60h363v12h-363z" fill="#644b3b"/>
    <path d="M-105 70v94m41-94v110m41-110v113m41-113v110m41-110v101m41-101v87m41-87v75m41-75v59m41-59v43M-108 96h341m-339 32h335m-331 33h289m-269-30 84-32m2 57 80-52m5 50 85-52" fill="none" stroke="#503c36" stroke-width="7"/>
    <path d="M-99 72v90m80-90v110m82-110v98m82-98v73m82-73v41" fill="none" stroke="#ab7f51" stroke-width="2"/>
    <path d="M-123-68h248V43h-248z" fill="#946445" stroke="#524437" stroke-width="3"/>
    <path d="M-108-66h27v105h-27zm41 0h27v105h-27zm41 0h28v105h-28zm43 0h27v105H17zm40 0h27v105H57zm42 0h17v105H99z" fill="#564939"/>
    <path d="M-167-57q79-24 145-77h49q36 44 147 75-171 24-341 2z" fill="#333734" stroke="#97886b" stroke-width="3"/>
    <path d="M-137-56q80-21 130-68m16 0q41 38 131 67M-125-55h254" fill="none" stroke="#b1a887" stroke-width="1.4" opacity=".63"/>
    <path d="M-126 24h253m-255 18h362" fill="none" stroke="#b18d63" stroke-width="3"/>
  </g>`;
  const building = `<g transform="translate(479 367)">
    <path fill="#313a34" d="M-184 63q88-29 178-25 102-2 190 25l-16 23h-328z"/>
    <g fill="url(#facade)" stroke="#514039" stroke-width="3">
      <path d="M-130-7h263v69h-263z"/><path d="M-95-84H94v66H-95z"/><path d="M-57-138H57v45H-57z"/>
    </g>
    <g fill="#363532" stroke="#dbba83" stroke-width="2">
      <path d="M-73-136q44-16 71-41 33 28 79 40-76 17-150 1z"/>
      <path d="M-119-83q66-11 114-35 52 20 129 32-110 16-243 3z"/>
      <path d="M-166-8q102-19 161-45 65 26 175 42-164 23-336 3z"/>
    </g>
    <g fill="#55433e" opacity=".86">
      <path d="M-49-131h22v25h-22zm38 0h23v25h-23zm37 0h22v25H26z"/>
      <path d="M-80-74h33v43h-33zm63 0h34v43h-34zm64 0h33v43H47z"/>
      <path d="M-112 8h43v54h-43zm66 0h32v54h-32zm60 0h32v54H14zm57 0h43v54H71z"/>
    </g>
    <path d="M-137 23h279M-100-64H96M-63-119H58" fill="none" stroke="#f3cd8f" opacity=".77" stroke-width="2"/>
  </g>`;
  return `<path fill="url(#floor)" d="M0 432q229-28 477-8 158 6 483-8v184H0z"/>
  ${building}<g opacity=".29" transform="translate(0 696) scale(1 -.61)">${building}</g>
  <path fill="url(#wash)" d="M260 460h461l-58 7H238zm-46 19h499l-59 7H183zm78 26h431l-31 5H267zm-68 22h393l-28 5H190z"/>`;
}

function createScene(key, paletteKey, seed) {
  const palette = palettes[paletteKey];
  const [top, horizon, sun, middle, dark, light] = palette;
  const random = rng(seed);
  const urban = ["city", "street", "anime", "arcade", "park"].includes(paletteKey);
  const horizonDetails = urban
    ? skyline(random, {y: 432, gap: 24, min: 12, spread: 110, fill: middle, alpha: .74}) +
      skyline(random, {y: 483, gap: 31, min: 26, spread: 131, fill: dark, alpha: .53})
    : ridge(random, 197, 154, 66, middle, .52) +
      ridge(random, 301, 105, 42, dark, .75);
  const distance = svg(
    linear("sky", [[0,top],[.44,horizon],[.73,sun],[1,middle]]) + glow("light",light,.79) +
    linear("mist", [[0,sun,0],[.49,sun,.35],[1,horizon,0]]),
    `<path fill="url(#sky)" d="M0 0h960v600H0z"/>
    <ellipse cx="${urban ? 621 : 510}" cy="234" rx="346" ry="233" fill="url(#light)"/>
    <circle cx="${urban ? 623 : 510}" cy="226" r="${urban ? 33 : 54}" fill="${light}" opacity=".64"/>
    <path fill="${sun}" opacity=".28" d="M0 143q141 24 314-2t313-4q154 5 333-30v15q-170 42-337 28-148-11-309 7T0 157zm0 92c170 15 218-24 374-8 109 11 172 4 305-9-114 26-204 30-310 23-145-11-211 21-369 10z"/>
    ${horizonDetails}<path fill="url(#mist)" d="M0 285h960v147H0z"/>`
  );

  const defs = linear("floor", [[0,middle],[.44,dark],[1,top]]) +
    linear("path", [[0,sun],[.48,middle],[1,dark]]) +
    linear("bark", [[0,dark],[.45,middle],[.67,light,.74],[1,dark]], 'x2="1" y2=".11"') +
    linear("steel", [[0,"#f3bb97"],[.39,"#b4534d"],[1,"#703d47"]], 'x2="1" y2=".2"') +
    linear("facade", [[0,"#f0ca78"],[.4,"#b37e4c"],[1,"#6c473c"]]) +
    linear("store", [[0,"#f0d0a2",.9],[.47,"#ca9283",.53],[1,"#7b91a1",.22]], 'x2=".45" y2="1"') +
    linear("wash", [[0,light,.44],[1,light,0]], 'x2=".27" y2="1"') + glow("light",light) +
    '<pattern id="windows" width="15" height="14" patternUnits="userSpaceOnUse"><path d="M2 2h8v4H2zm9 0h2v4h-2z" fill="' +
    light + '" opacity=".27"/><path d="M2 8h11v2H2z" fill="#e9e9e3" opacity=".13"/></pattern>';
  let subject;
  if (key === "kinkaku" || key === "kiyomizu") subject = pavilionFront(key);
  else if (key === "city" || key === "tokyo-tower") subject = cityFront(key, palette, random);
  else if (urban) subject = streetFront(key, palette, random);
  else subject = forestFront(key, palette, random);

  const near = svg(
    glow("haze",light,.21) + linear("frame", [[0,dark,.73],[.46,dark,0],[1,dark,.18]], 'x2="1" y2="0"') +
      '<filter id="soft"><feGaussianBlur stdDeviation="11"/></filter>',
    `<ellipse cx="520" cy="215" rx="479" ry="258" fill="url(#haze)"/>
    <path d="M-65-26C30 79 6 278 128 618h-193zm1090 35c-71 193-55 362-145 592h145z" fill="url(#frame)" filter="url(#soft)"/>
    <path d="M-38 598q173-76 319-51-113 19-142 53zm802 2q92-72 220-79v79z" fill="${dark}" opacity=".38" filter="url(#soft)"/>`
  );
  return [distance, svg(defs, subject), near];
}

const scenes = [
  ["city","city"],["tokyo-tower","city"],["street","street"],["kabukicho","street"],
  ["temple","temple"],["meiji","temple"],["fushimi","temple"],["kinkaku","temple"],["kiyomizu","temple"],
  ["nature","nature"],["bamboo","nature"],["sakura","sakura"],["snow","snow"],
  ["anime","anime"],["arcade","arcade"],["park","park"],["other","other"]
];

export function placeArt() {
  return Object.fromEntries(scenes.flatMap(([scene, palette], index) =>
    createScene(scene, palette, 1703 + index * 59).map((source, layer) =>
      ["/illustrations/places/" + scene + "-" + ["distance","subject","near"][layer] + ".svg", source])
  ));
}

export { glow, linear, rng, svg };
