import { glow, linear, rng, svg } from "./place-art.mjs";

const canvas = "M0 0H960V600H0Z";
const layers = ["distance", "subject", "near"];
const format = value => Number(value.toFixed(1));
const polygon = points => points.map(([x,y]) => format(x) + "," + format(y)).join(" ");

// Roof, illuminated facade, and shaded side have separate values at each distance.
const concrete = [
  ["#d7d4c6","#a8aaa0","#737e81"], ["#e2ddd1","#b6b0a6","#80878b"],
  ["#b7c2c4","#8fa0a6","#64747b"], ["#c6bbb0","#9f8e81","#717477"],
  ["#8197a0","#69838d","#4c6573"], ["#e2e0d9","#c3c8c4","#899799"]
];
const windows = '<pattern id="city-windows" width="9" height="6" patternUnits="userSpaceOnUse"><path d="M1 1h5v2H1z" fill="#25393f" opacity=".37"/><path d="M1 3h5v1H1z" fill="#e2ece7" opacity=".36"/></pattern>';

function blocks(random, bands) {
  const buildings = [];
  for (const [base,count,unit,maxHeight] of bands) {
    for (let i=0; i<count; i++) {
      const x = format((i + random() * .8) * 960/count - 7);
      const y = format(base + random()*unit*.65);
      const w = format(unit*(.43 + random()*.9));
      const h = format(maxHeight*(.12 + random()**1.8*.88) * (i % 13 === 5 ? 1.49 : 1));
      buildings.push({x,y,w,h,depth:format(w*.29),tone:concrete[Math.floor(random()*concrete.length)]});
    }
  }
  return buildings.sort((a,b)=>a.y-b.y).map(({x,y,w,h,depth,tone})=>{
    const [roof,face,side] = tone;
    const top = format(y-h);
    const front = format(x+w);
    const rise = format(depth*.58);
    return `<path fill="#314a51" opacity=".19" d="M${x} ${y}h${w}l${format(depth*2.3)} -${rise}h-${w}z"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${face}"/>
    <path fill="${side}" d="M${front} ${top}l${depth} -${rise}v${h}l-${depth} ${rise}z"/>
    <path fill="${roof}" d="M${x} ${top}h${w}l${depth} -${rise}h-${w}z"/>
    ${h>14? `<rect x="${format(x+1)}" y="${format(top+3)}" width="${format(w-1.5)}" height="${format(h-4)}" fill="url(#city-windows)"/>`:""}`;
  }).join("");
}

function skytree() {
  const random = rng(22381);
  // Tembo Deck viewpoint: the horizon and Fuji sit above the built-up city, and the river bends to the right.
  const river = "M425 203Q395 228 469 266T565 322Q608 348 687 360T779 416Q815 450 960 493V407Q859 384 831 360T712 321Q615 309 588 287T483 242Q435 214 458 203Z";
  const distant = svg(
    linear("sky", [[0,"#7facbf"],[.66,"#c7dde0"],[1,"#dae4dc"]]) +
    glow("air","#fff4d4",.59) + windows,
    `<path fill="url(#sky)" d="${canvas}"/><ellipse cx="341" cy="106" rx="530" ry="153" fill="url(#air)"/>
    <path fill="#95afb6" d="M0 119l77-8 51 7 56-12 63 7 69-13 61 7 82-15 47 8 46-11 54 4 40-10 46 4 41-15 41 9 37-9 53 13 96-1v64H0z"/>
    <path fill="#91aebc" d="M730 99q25-7 51-28l21-20h13l20 20q29 22 56 29Z"/>
    <path fill="#f1eee0" d="M779 73l23-22h13l21 22-12-1-10-6-5 4-7-5-9 6Z"/>
    <path fill="#a4b9b7" d="M0 116q222 3 444 0 247-11 516 1v483H0z"/>
    <g opacity=".61">${blocks(random,[[130,108,5,11],[157,101,5,15],[189,88,6,25],[221,74,8,31]])}</g>`
  );
  const midBands = [[244,70,8,37],[279,59,10,49],[320,53,11,60],[357,52,13,68],
    [401,48,13,71],[448,45,16,79],[509,42,18,93],[558,39,21,110],[604,37,24,111]];
  const subject = svg(
    windows + linear("land", [[0,"#889e99"],[.52,"#85918a"],[1,"#4e625e"]]) +
    linear("river", [[0,"#547778"],[.5,"#426974"],[1,"#263e4f"]], 'x2=".64" y2="1"') +
    linear("horizon-fade", [[0,"#fff",0],[1,"#fff",1]], 'x1="0" y1="184" x2="0" y2="264" gradientUnits="userSpaceOnUse"') +
    '<mask id="horizon"><path fill="url(#horizon-fade)" d="'+canvas+'"/></mask>' +
    '<clipPath id="banks"><path clip-rule="evenodd" d="M0 184H960V600H0Z '+river+'"/></clipPath>',
    `<g mask="url(#horizon)"><path fill="url(#land)" d="M0 184H960V600H0Z"/>
    <path fill="#526c59" opacity=".62" d="M0 372q70-19 130-3l54 27-80 41L0 413zm441-78 51-13 64 29-42 37-75-16zM707 344l56 17-31 19-58-16z"/>
    <path fill="none" stroke="#d6d0b9" stroke-width="7" opacity=".49" d="M0 550l641-351M0 353l288-147m105 394 305-396M0 443l958 13m-780 144 231-394m329 394 92-395"/>
    <path fill="url(#river)" stroke="#aebcb1" stroke-width="3" d="${river}"/>
    <g clip-path="url(#banks)">${blocks(random,midBands)}</g>
    <g fill="none" stroke-linecap="round">
      <path stroke="#294c55" stroke-width="8" d="M471 267l62-15m20 79 72-28m112 103 50-45M867 469l64-65"/>
      <path stroke="#c0bdb2" stroke-width="4" d="M471 265l62-16m21 79 72-29m113 104 50-44m78 107 64-65"/>
      <path stroke="#e8e7d9" stroke-width="1.2" d="M470 263l63-16m21 79 71-28m113 103 49-44m80 107 63-64"/>
      <path stroke="#afc7c3" stroke-width="1" opacity=".4" d="M503 282q26 8 43 25m105 34q40 14 76 19m89 53q34 16 74 26"/>
    </g></g>`
  );
  const near = svg(
    linear("window-light", [[0,"#fff5d8",.14],[.35,"#fff5d8",.03],[.71,"#435b65",0],[1,"#254551",.22]]) + glow("haze","#d2eef0",.23),
    `<path fill="url(#window-light)" d="${canvas}"/><ellipse cx="770" cy="102" rx="481" ry="146" fill="url(#haze)"/>
    <path d="M892 446q9-3 15 5l-5 1zm5 6 19 9" fill="#e6eee5" stroke="#e6eee5" stroke-width="1" opacity=".56"/>`
  );
  return [distant,subject,near];
}

function shibuya() {
  const distant = svg(
    windows + linear("sky", [[0,"#a8c6d1"],[.44,"#e2ebeb"],[1,"#a6c1c5"]]) +
    linear("city-haze", [[0,"#eff4f0",.73],[1,"#c7dee3",0]]),
    `<path fill="url(#sky)" d="${canvas}"/>
    <path fill="#e8efec" opacity=".53" d="M0 60q151-15 341 17 105 18 298-5 177-18 321 0v21q-134-15-291 7-224 30-357 0Q172 65 0 86z"/>
    <path fill="#a3b8bc" d="M0 166q276-15 511-2l249-6 200 9V600H0z"/>
    <g opacity=".83">${blocks(rng(6274),[[175,99,6,11],[197,89,7,22],[233,77,9,32],[275,69,11,44],[322,58,13,66],[375,51,15,91],[440,50,19,92],[515,43,22,111]])}</g>
    <path fill="url(#city-haze)" d="M0 153H960V335H0Z"/>
    <path d="M605 302l42-11 30 11v122l-31 11-41-15zm237 25 47-15 38 12v144l-38 19-47-16z" fill="#596f7a" opacity=".73"/>
    <path d="M615 312h30v105h-30zm238 25h30v130h-30z" fill="url(#city-windows)"/>`
  );
  // The two flights share a landing. Their treads widen toward the camera, with a continuous yellow edge on the escalator.
  const treads = Array.from({length:22}, (_, i)=>{
    const t = (i/22)**1.8;
    const next = ((i+1)/22)**1.8;
    const y = format(357+243*t);
    const h = format(243*(next-t));
    return `<rect x="0" y="${y}" width="960" height="${h}" fill="url(#step)"/>
    <path d="M0 ${y}H960" stroke="#e5c372" stroke-width="${format(.56+t*1.65)}" opacity=".83"/>`;
  }).join("");
  const stairs = Array.from({length:19}, (_, i)=>{
    const t = (i/19)**1.63;
    const y = format(383+235*t);
    return `<path d="M0 ${y}H395" stroke="#d8d7cd" stroke-width="${format(1.2+t*3)}" opacity=".86"/>`;
  }).join("");
  const columns = [34,105,174,239,296,348].map(x => {
    const top=format(133+x*.101);
    const end=format(465-x*.22);
    return `<path d="M${x} ${top}v${end-top}" stroke="#b7d0d4" stroke-width="${x===348?4:2}"/><path d="M${x+4} ${top}v${end-top}" stroke="#203947" opacity=".53"/>`;
  }).join("");
  const subject = svg(
    linear("glasswall", [[0,"#668e9d",.5],[.49,"#285166",.84],[1,"#9bb6bb",.69]], 'x2=".39" y2="1"') +
    linear("walk", [[0,"#e4e2d4"],[.43,"#bdc3bd"],[1,"#888c87"]]) +
    linear("step", [[0,"#5a6769"],[.55,"#323e41"],[1,"#233036"]], 'x2="0" y2="1"') +
    linear("rail", [[0,"#ecf1e8"],[.21,"#839a9e"],[.43,"#475e68"],[1,"#20323d"]], 'x2=".73" y2="1"') +
    '<clipPath id="wall"><path d="M0 126L353 165l-11 227L0 478Z"/></clipPath>' +
    '<clipPath id="escalator"><path d="M476 348h85l226 252H337Z"/></clipPath>' +
    '<clipPath id="stairs"><path d="M223 369l181-3-241 234H0V493Z"/></clipPath>',
    `<path d="M0 126L353 165l-11 227L0 478Z" fill="url(#glasswall)"/>
    <g clip-path="url(#wall)">
      <path d="M0 176l354 95v55L0 220zm0 121 353-94v13L0 337zm0 80 347-106v11L0 431z" fill="#cee3e2" opacity=".24"/>
      <path d="M0 338l344-68m-344 102 345-69M0 421l347-65m-347-151 347 45" fill="none" stroke="#9eb8be" opacity=".51" stroke-width="2"/>
      ${columns}
    </g>
    <path d="M0 117l353 46 21 10L0 131Z" fill="#354a4d"/>
    <path d="M0 117l353 46M0 115l352 46" fill="none" stroke="#e0e5dc" stroke-width="3"/>
    <path d="M0 69l343 62 7 30L0 114Z" fill="#dbe9e5" opacity=".41" stroke="#e2ebdf" stroke-width="2"/>
    <path d="M49 78v42m62-29v39m61-28v38m61-26v35m61-25v33" fill="none" stroke="#edf2e8" stroke-width="2" opacity=".74"/>
    <path d="M342 360l109-58 139 7 55 59-202 102-174 48Z" fill="url(#walk)"/>
    <path d="M340 360l112-58 138 7 52 60m-293-5 286 16m-305 3 284 8m-320 37 240 5" fill="none" stroke="#e8ebe0" stroke-width="3"/>
    <path d="M223 369l181-3-241 234H0V493Z" fill="url(#walk)"/>
    <g clip-path="url(#stairs)">${stairs}</g>
    <path d="M465 342h106l260 258H293Z" fill="#435a62" stroke="#82989b" stroke-width="3"/>
    <g clip-path="url(#escalator)">${treads}</g>
    <path d="M477 350 337 600m222-250 224 250" fill="none" stroke="#d4ae61" stroke-width="2.7"/>
    <path d="M0 487l228-123 68-1L77 600H0l244-218-244 143Z" fill="#667b81" opacity=".58"/>
    <path d="M0 485l231-123 64-2M151 600l260-244m-93 244 153-253m95 0 253 253" stroke="#243640" stroke-width="10" fill="none"/>
    <path d="M0 482l231-123 64-2M151 597l260-244m-93 244 153-253m95 0 253 253" stroke="url(#rail)" stroke-width="5" fill="none"/>
    <g fill="#334754" opacity=".78">
      <circle cx="391" cy="331" r="4"/><path d="M387 337h8l2 13-2 6v9h-3l-2-10-2 10h-3v-12z"/>
      <circle cx="564" cy="310" r="3.6"/><path d="M560 316h8l1 16-3 10h-3l-1-10-3-4z"/>
      <circle cx="126" cy="108" r="3.2"/><path d="M122 114h7l2 14-3 6h-4l-2-8z"/>
    </g>`
  );
  const mesh = Array.from({length:18},(_,i)=>`M${i*63-67} 0q${83-i*7} 107 ${119-i*13} 285`).join(" ") +
    Array.from({length:13},(_,i)=>`M0 ${format(9+i*12.4+i*i*.59)}q463 34 960-8`).join(" ");
  const near = svg(
    linear("glass", [[0,"#d8efef",.18],[.46,"#aec7ce",.12],[1,"#244658",.56]]) +
    linear("steel", [[0,"#6d848b"],[.29,"#c0cbd0"],[.42,"#4c626c"],[1,"#233842"]], 'x2=".82" y2="1"') +
    '<clipPath id="mesh"><path d="M0 0h960v265q-482 40-960-15Z"/></clipPath>',
    `<path d="${mesh}" fill="none" stroke="#476f80" stroke-width=".8" stroke-opacity=".32" clip-path="url(#mesh)"/>
    <path d="M960 125v475H747L557 354Z" fill="url(#glass)" stroke="#d3e4dc" stroke-width="1.5"/>
    <path d="M557 354L960 125v23L568 372Z" fill="url(#steel)"/>
    <path d="M559 354L960 127" stroke="#d2ddd8" stroke-width="2.5" opacity=".77"/>
    <path d="M637 311l46 205m48-257 43 341m49-395 30 395m48-444 23 444" fill="none" stroke="#415c64" stroke-width="2.5" opacity=".67"/>
    <path d="M573 367l387-218m-363 252 363-162m-329 204 329-112" fill="none" stroke="#e0eded" stroke-width="1.6" opacity=".38"/>
    <path d="M335 342l224 10 51-22v12l-51 26-224-11zM413 358h16l-4 140h-13Z" fill="url(#steel)"/>
    <path d="M335 342l224 10 51-22m-188 33v126" fill="none" stroke="#dae4de" stroke-width="1.9" opacity=".83"/>
    <path d="M566 362l255 238h-25L558 372zM317 600l153-242h7L342 600z" fill="url(#steel)" opacity=".79"/>`
  );
  return [distant,subject,near];
}

function rurikoin() {
  const random = rng(12894);
  // Color placement follows the room view: red maples at left, gold in the center, cooler green at right.
  const canopy = [
    [124,192,189,103,["#b53f64","#d55a77","#ee8b91","#a93a58"]],
    [279,229,140,84,["#8e3651","#c14460","#e3767e","#d68761"]],
    [426,143,199,101,["#dabd67","#e8cf75","#f4dc96","#989651"]],
    [604,190,142,106,["#759b58","#5c8457","#adc578","#426f52"]],
    [792,211,188,131,["#4c886e","#67a38a","#8fbaa2","#347664"]],
    [731,299,222,71,["#386a52","#51936f","#85aa75","#37675c"]]
  ].map(([x,y,rx,ry,colors]) => Array.from({length:135}, (_,i)=>{
    const angle=random()*Math.PI*2;
    const radius=Math.sqrt(random());
    const cx=format(x+Math.cos(angle)*rx*radius);
    const cy=format(y+Math.sin(angle)*ry*radius);
    const scale=format(.34+random()*1.18);
    const color=colors[i%colors.length];
    return `<use href="#maple-spray" transform="translate(${cx} ${cy}) rotate(${Math.round(random()*154-77)}) scale(${scale})" fill="${color}" opacity="${format(.34+random()*.63)}"/>`;
  }).join("")).join("");
  const trees = `<path fill="url(#garden)" d="M0 65H960V337H0Z"/>
    <ellipse cx="424" cy="132" rx="346" ry="139" fill="url(#autumn-light)"/>
    <path fill="#274d45" d="M0 244q131-21 214 9 156 35 214 7 119-37 232 0Q833 303 960 241v98H0Z"/>
    <g fill="none" stroke-linecap="round">
      <path d="M221 341q17-48 8-88-3-46-81-116m82 114q-42-30-112-47m115 31q15-51 54-77m138 184q-20-69-9-172m-3 77q-30-48-76-74m80 38q36-66 99-76m151 205q36-52 35-111-4-36-29-83m27 99q39-49 89-65m18 160q55-53 51-141" stroke="#4c5040" stroke-width="9"/>
      <path d="M223 331q18-62 7-92m188 87q-20-77-2-150m268 154q27-56 17-104m-2 30 62-64m103 132q23-38 29-71" stroke="#b5a987" stroke-width="2.6" opacity=".81"/>
    </g>
    ${canopy}
    <path fill="#365e4b" d="M0 341v-24q81-9 177 2 126 24 295 6t488-7v23z"/>`;
  const gardenDefs = linear("garden", [[0,"#687d5b"],[.45,"#446d52"],[1,"#25453d"]]) +
    glow("autumn-light","#ffe89e",.87) +
    '<g id="maple-spray"><path d="M-24 2q-5-9 6-11 5-8 14-5 8-4 13 2 9-4 13 5 13-1 11 7 0 8-13 8-7 5-14 2-10 5-17-1-10 3-13-7Z"/><path d="M-17-4l6-5 5 3-2 4zm11 8 5-8 5 6 6-4-2 8zm17-10 5-4 3 5-2 4zm7 9 9-3-6 6z" fill="#ffe7b4" opacity=".32"/><path d="M-22 4q24-10 48-2m-22-4 4-5" fill="none" stroke="#684b42" stroke-width=".6" opacity=".38"/></g>' +
    '<g id="garden-scene">'+trees+'</g>';
  const distant = svg(gardenDefs, `<path fill="#172623" d="${canvas}"/><use href="#garden-scene"/>`);
  const subject = svg(
    gardenDefs + linear("lacquer", [[0,"#152b28",.08],[.56,"#172b28",.27],[1,"#101d20",.73]], 'x2="0" y2="1"') +
    '<clipPath id="table"><path d="M0 330H960V600H0Z"/></clipPath>',
    `<g clip-path="url(#table)">
      <path fill="#182728" d="M0 330H960V600H0Z"/>
      <use href="#garden-scene" transform="translate(0 633) scale(1 -.91)" opacity=".86"/>
      <path fill="url(#lacquer)" d="M0 330H960V600H0Z"/>
      <path d="M0 337h960m-960 6h960m-960 132h960m-960 59h960m-960 36h960" fill="none" stroke="#ebd8a4" stroke-width="1" opacity=".11"/>
    </g>`
  );
  const transom = Array.from({length:44},(_,i)=>{
    const x= i*22.5;
    return `<path d="M${x} 21h18v28h-18z" fill="#aeb69c" opacity="${format(.10+(i%5)*.027)}"/>`;
  }).join("");
  const near = svg(
    linear("wood", [[0,"#100f14"],[.37,"#302827"],[.62,"#42342c"],[1,"#16191a"]]) +
    linear("falloff", [[0,"#0d1217",.04],[.42,"#0d1217",0],[1,"#0d1217",.5]]),
    `<path fill="url(#wood)" d="M0 0H960V78H0ZM45 48h34v552H45zm231 22h10v530h-10zm409-1h11v531h-11zm123-19h38v550h-38zm88 16h14v534h-14z"/>
    ${transom}
    <path d="M0 57h960M12 79h934M78 276h818m-896 62h960" fill="none" stroke="#211e1d" stroke-width="9"/>
    <path d="M79 77v502m207-501v500m410-500v499m150-493v493m-387-302v55m0 8v38" fill="none" stroke="#8e7353" stroke-width="1.7" opacity=".54"/>
    <path d="M0 338H960M77 382h817M77 569h821" fill="none" stroke="#211c1c" stroke-width="6" opacity=".64"/>
    <path fill="url(#falloff)" d="M0 341H960V600H0Z"/>`
  );
  return [distant,subject,near];
}

function akihabara() {
  const city = svg(
    linear("day", [[0,"#86abc4"],[.56,"#d7e5e9"],[1,"#f2ece0"]]) +
    glow("street-sun","#fff6dc",.86),
    `<path fill="url(#day)" d="${canvas}"/><ellipse cx="788" cy="204" rx="345" ry="267" fill="url(#street-sun)"/>
    <path fill="#9eadae" d="M448 429V110l90 37v38l57 17v48l48 9v-41l72 40v47l53 14v18l51 13v-21l74 32v126z"/>
    <path fill="#d2d6cb" d="M524 438V73l72 66v30l65 50v192l-68 26zm132-3V178l69 40v225zm90 4v-96l60 17v-52l50 20v112z"/>
    <path fill="#8998a0" d="M905 448V29l55-26v449z"/>
    <path fill="#7d8587" d="M0 407l631 11 329-43v225H0z"/>`
  );
  const floors = Array.from({length:5},(_,i)=>{
    const y=-112+i*91;
    return `<g transform="translate(0 ${y})">
      <path d="M0 0l503 78v54L0 55Z" fill="url(#windows)"/>
      <path d="M0 51l503 80v12L0 66Z" fill="url(#concrete)"/>
      <path d="M35 9v49m39-46v52m41-44v55m48-46v53m46-47v54m52-48v55m56-47v54m52-46v54m51-44v50m47-45v50" stroke="#d5d5cc" stroke-width="4"/>
      <path d="M0 24l503 78m-503-65 503 78" stroke="#b1c6c8" stroke-width="1" opacity=".78"/>
      <path d="M13 3l73 12v41L13 44zm254 40 56 9v45l-56-9z" fill="#f0f1d8" opacity=".18"/>
    </g>`;
  }).join("");
  const billboards = [
    [541,91,53,89,"#cf5446"],[551,188,51,130,"#f1d08d"],[613,158,38,95,"#876a94"],
    [621,265,37,82,"#ce827d"],[673,206,35,67,"#497a9e"],[689,280,29,83,"#b19f73"],
    [727,250,32,65,"#e2bb6c"],[739,322,24,66,"#b96d62"],[786,311,18,61,"#548092"]
  ].map(([x,y,w,h,color],i)=>`<g transform="translate(${x} ${y}) skewY(13)">
    <rect width="${w}" height="${h}" rx="2" fill="#eeebdf" stroke="#a2a59f" stroke-width="2"/>
    <rect x="4" y="4" width="${w-8}" height="${h-8}" fill="${color}"/>
    <path d="M6 10h${w-12}m-${w-12} 7h${w-12}m-${w-12} ${23+i%5}h${w-12}m-${w-12} 6h${w-12}" stroke="#fff3d2" stroke-width="2" opacity=".79"/>
    <path d="M${w-7} ${h-7}H8l${w-16} -${format(h*.35)}Z" fill="#263b47" opacity=".29"/>
  </g>`).join("");
  const pavement = svg(
    linear("concrete", [[0,"#f6f0dc"],[.38,"#d4d1c4"],[1,"#969891"]], 'x2=".44" y2="1"') +
    linear("windows", [[0,"#d4e1e0"],[.44,"#7b939d"],[1,"#4b636d"]]) +
    linear("sign", [[0,"#e2ab4c"],[.47,"#ffdf73"],[1,"#c49138"]], 'x2=".7" y2="1"') +
    linear("road", [[0,"#909393"],[.46,"#666c70"],[1,"#3e4a51"]]) +
    '<clipPath id="corner"><path d="M0 0h534v422L0 496Z"/></clipPath>' +
    '<pattern id="ridges" width="7" height="8" patternUnits="userSpaceOnUse"><path d="M1 0v8" stroke="#926b2a" stroke-opacity=".43" stroke-width="1.2"/></pattern>',
    `<g clip-path="url(#corner)">
      <path fill="url(#concrete)" d="M0 0H534V441L0 501Z"/>
      ${floors}
      <path d="M0 321l502 23v90l-502 60z" fill="#4f6060"/>
      <path d="M3 350l500 11v51L3 478z" fill="#aeb1a7"/>
      <path d="M14 353l475 12v35L14 459z" fill="url(#windows)"/>
      <path d="M67 353v111m84-112v101m107-97v81m93-79v73m79-71v58m-411-20 460-21" stroke="#d7d4c0" stroke-width="3"/>
      <path d="M503 0h31v435l-31 4z" fill="#b5b3a4"/>
      <path d="M502 0v434" stroke="#f7f0d9" stroke-width="3"/>
    </g>
    ${billboards}
    <path fill="url(#sign)" d="M66 241l433 65v66L66 323Z"/>
    <path fill="url(#ridges)" d="M66 241l433 65v66L66 323Z"/>
    <path fill="#a8782d" d="M66 323l433 49v11L66 342Z"/>
    <g transform="translate(92 283) skewY(8)">
      <text font-family="sans-serif" x="0" y="18" fill="#41687d" font-size="23" font-weight="800">秋葉原</text>
      <text font-family="sans-serif" x="92" y="24" fill="#91422f" font-size="43" font-weight="850" letter-spacing="1">ラジオ会館</text>
      <path d="M2 30h76m18 9h252" stroke="#fff3bf" stroke-width="1" opacity=".68"/>
    </g>
    <path d="M0 482l652-57 308 26v149H0Z" fill="url(#road)"/>
    <path d="M0 487l658-61 302 22m-960 63 660-75 300 33M671 438l208 162m-197-163 248 163" fill="none" stroke="#d1cec1" stroke-width="2.8" opacity=".66"/>
    <g fill="#dfdfd3" opacity=".91">
      <path d="M285 534l49-7-95 60-61 8zm90-14 47-6-77 57-54 7zm85-12 41-4-63 52-49 7zm77-9 37-4-51 47-46 6zm72-9 35-4-41 46-41 6zm69-8 31-3-29 41-37 5z"/>
      <path d="M0 559l170-19-12 5-158 22zm768-47 127 23-3 3-125-23z" opacity=".6"/>
    </g>`
  );
  const pedestrians = [
    [63,507,1.16,"#3a4650"],[155,490,.86,"#59605e"],[247,507,1.06,"#354a56"],
    [388,470,.63,"#66645f"],[558,462,.52,"#3d535b"],[608,469,.55,"#72716b"],
    [674,467,.51,"#4e5557"],[743,470,.46,"#645858"],[840,488,.69,"#404b56"]
  ].map(([x,y,scale,coat])=>`<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-8 32l-5 8 55 8 6-4z" fill="#30383d" opacity=".22"/>
    <path d="M-8 6h18l-1 14-4 19h-7l-1-17-4 17h-7l3-21z" fill="#333b41"/>
    <path d="M-11-21q11-8 24 0l6 27-7 3-3-9 1 11h-20l1-14-8 12-5-3z" fill="${coat}"/>
    <circle cy="-29" r="7" fill="#a39080"/>
    <path d="M-7-28q-1-14 9-11 8 2 5 12l-4-4-8-1z" fill="#313839"/>
  </g>`).join("");
  const near = svg(
    linear("lamp", [[0,"#9ba8a7"],[.47,"#57686b"],[1,"#36474e"]], 'x2="1" y2="0"') +
    glow("daylight","#fff2c5",.16),
    `<ellipse cx="718" cy="253" rx="438" ry="296" fill="url(#daylight)"/>
    <path d="M855 112l18-5v469l-15 7zM844 93l46-10v124l-43 10z" fill="url(#lamp)"/>
    <path d="M850 98l33-8v112l-31 8z" fill="#b5c6c6" opacity=".66"/>
    <path d="M856 100l5 110m3-112 4 106m4-110 4 109" stroke="#f0ead3" opacity=".6"/>
    ${pedestrians}`
  );
  return [city,pavement,near];
}

export function referenceArt() {
  const scenes = [
    ["skytree-deck",skytree()], ["shibuya-flight",shibuya()],
    ["rurikoin-window",rurikoin()], ["akihabara-radio",akihabara()]
  ];
  return Object.fromEntries(scenes.flatMap(([scene,art]) => art.map((source,index) =>
    ["/illustrations/places/" + scene + "-" + layers[index] + ".svg", source])));
}
