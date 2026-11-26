import { glow, linear, rng } from "./place-art.mjs";

// Composition study of Hokusai, The Met JP1847. Every contour, boat,
// hatch and spray mark below is independent vector geometry in this frame.
const frame = 'viewBox="0 0 1380 928" xmlns="http://www.w3.org/2000/svg"';
const n = value => Number(value.toFixed(1));
const shape = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const clip = (id, d) => `<clipPath id="${id}">${shape(d,"#fff")}</clipPath>`;

function layer(name, defs, body) {
  return `<svg ${frame} class="wave-plane wave-plane-${name}" data-wave-layer="${name}" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
}

function scratches(seed, count, box, direction, tones, clipId) {
  const random = rng(seed);
  const [left, top, width, height] = box;
  const marks = Array.from({length:count}, (_, i) => {
    const x=left+random()*width, y=top+random()*height;
    const length=2+random()**2*25;
    const angle=direction(x,y)+(random()-.5)*.45;
    const dx=Math.cos(angle)*length, dy=Math.sin(angle)*length;
    const opacity=n(.12+random()*.32);
    const d=`M${n(x)} ${n(y)}q${n(dx*.45-dy*.14)} ${n(dy*.45+dx*.14)} ${n(dx)} ${n(dy)}`;
    return `<path d="${d}" stroke="${tones[i%tones.length]}" stroke-width="${n(.45+random()*1.55)}" opacity="${opacity}"/>`;
  }).join("");
  return `<g clip-path="url(#${clipId})" fill="none" stroke-linecap="round">${marks}</g>`;
}

const fork = [
  "M-44 24C-29 25-19 11-10 3-1-8 14-19 26-10 33-3 38-1 46-8c6-5 10-17 20-18 5-1 10 4 10 8-2 8-9 7-11 3 2 0 4-3 3-5-6 1-7 18-14 25-9 8-25 3-34-3-5-3-10 0-11 5-2 8 8 7 8 14 0 6-10 8-16 2-4-6-15-7-22 4l-10 7z",
  "M-40 16c17 0 24-24 37-28 15-4 19 10 23 13 8 4 12-6 14-13 5-14 13-20 22-16 7 3 7 11 2 14-4 3-8 1-8-3 3 3 5 0 4-3-9-2-7 15-15 24-9 12-22 9-30 5-6-4-10-1-9 5 2 6 8 12 4 16-5 5-10-3-16-5-9-5-18 3-22 6z",
  "M-42 21c13 2 27-11 33-21 9-15 17-18 27-14 9 3 16 3 21-6 4-10 11-13 18-9 3 4 2 8-2 11-3 1-5-2-4-5-6 6-3 17-14 24-7 4-16-3-24-1-7 2-9 8-9 12 0 6 7 7 6 12-2 6-10 7-14-1-9-15-16-4-24 5z"
];

// Each composition anchor sets the local tangent and size. The etched cuts
// split every fork into curled tips and carry a cool undercut on its lee side.
function lace(anchors, palette, seed) {
  const random=rng(seed);
  return anchors.map(([x,y,s,angle], index)=>{
    const opacity=n(.74+random()*.25);
    const tip=fork[index%fork.length];
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})" opacity="${opacity}">
      ${shape(tip,palette.shadow,'transform="translate(-2 5) scale(1.027)"')}
      ${shape(tip,palette.light,`stroke="${palette.edge}" stroke-width="1.7" stroke-linejoin="round"`)}
      <path d="M-26 22c15-7 24-20 32-23M19-7c12 5 15 10 25 6m7-8c4-4 5-12 10-13" fill="none" stroke="${palette.edge}" opacity=".47" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M-17 20q4-4 8-5m2 3 7-5m23-12 9 3" fill="none" stroke="#fffbea" opacity=".83" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  }).join("");
}

const ivory={light:"#fcf1d7",shadow:"#80aeb0",edge:"#204159"};
const blueFoam={light:"#d4e2cd",shadow:"#397b95",edge:"#234964"};

function sky() {
  const border="M76 57H136V263H76Z";
  const title="冨嶽三十六景".split("").map((kanji,i)=>`<tspan x="92" y="${81+i*20}">${kanji}</tspan>`).join("");
  const subtitle="神奈川沖浪裏".split("").map((kanji,i)=>`<tspan x="114" y="${128+i*17}">${kanji}</tspan>`).join("");
  return layer("sky",
    linear("wave-sky-tint",[[0,"#d0aa78"],[.19,"#e9cda1"],[.46,"#f6e6c3"],[.73,"#c7cbba"],[.86,"#768c8f"],[1,"#254a66"]],'x2=".11" y2=".87"')+
    glow("wave-dawn","#fff4cd",.67)+glow("wave-cloud","#fff6df",.5)+
    linear("wave-horizon-ink",[[0,"#55727a",0],[.55,"#566d6f",.46],[1,"#264357",.94]])+
    '<filter id="wave-paper-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".33 .57" numOctaves="3" seed="71"/><feColorMatrix type="matrix" values="0 0 0 0 .34 0 0 0 0 .25 0 0 0 0 .16 .15 .09 .05 0 0"/></filter>',
    `<path d="M-100-90H1480V1010H-100Z" fill="url(#wave-sky-tint)"/>
    <ellipse cx="961" cy="232" rx="688" ry="382" fill="url(#wave-dawn)"/>
    <g class="wave-haze">
      <ellipse cx="955" cy="218" rx="315" ry="103" fill="url(#wave-cloud)" transform="rotate(-9 955 218)"/>
      <ellipse cx="1161" cy="340" rx="346" ry="76" fill="url(#wave-cloud)" opacity=".47"/>
      <ellipse cx="295" cy="199" rx="451" ry="87" fill="url(#wave-cloud)" opacity=".65"/>
    </g>
    <path d="M-44 574q210-36 439-13t470 19 560-53v263H-44Z" fill="url(#wave-horizon-ink)" opacity=".62"/>
    <path d="M0 0h1380v928H0Z" filter="url(#wave-paper-grain)" opacity=".54"/>
    <g opacity=".75">
      ${shape(border,"none",'stroke="#3d5259" stroke-width="1.8"')}
      <path d="M80 61h52v198H80Z" fill="#fff2d2" fill-opacity=".24" stroke="#3c5359" stroke-width="1"/>
      <g text-anchor="middle" fill="#263e4b" font-family="'Yu Mincho','Noto Serif CJK JP','MS Mincho',serif" font-weight="600">
        <text font-size="18">${title}</text><text font-size="15">${subtitle}</text>
      </g>
    </g>`
  );
}

function mountain() {
  const body="M711 704C759 695 803 669 834 638q22-24 43-43c14 5 27 24 42 38 36 34 68 49 121 68l30 43H705Z";
  return layer("mountain",
    linear("fuji-rock",[[0,"#7d9da3"],[.42,"#4a7387"],[1,"#213e63"]],'x2=".53" y2="1"')+
    linear("fuji-snow",[[0,"#fffbea"],[.63,"#e5e5c9"],[1,"#a6c4bb"]])+
    clip("fuji-slope",body),
    `<g transform="translate(0 -26)">
    <path d="M599 704q62-8 117-21 74-10 131 23 128-64 253-47l68 75-584 24Z" fill="#37586a" opacity=".71"/>
    ${shape(body,"url(#fuji-rock)",'stroke="#3b5663" stroke-width="2.1"')}
    <path d="M768 685q64-40 109-90c14 5 27 24 42 38 21 19 48 36 78 51l-31 5-22-7-14 1-10-14-5 14-19-23-7 22-19-22-10 12-5-14-22 16 4-13-13 11-6-3-13 11z" fill="url(#fuji-snow)"/>
    <path d="M875 599q-13 23-24 30m32-31q27 35 72 67m-73-50q-5 27-1 44m22-26 13 25m-54-20-26 21m91-6 10 11" stroke="#87a9ad" fill="none" stroke-width="1.6" opacity=".74"/>
    ${scratches(26,190,[709,603,332,132],()=>.31,["#dbe4ce","#91b6b3","#1b4160"],"fuji-slope")}
    </g>`
  );
}

function rearSea() {
  const body="M-66 385c107-47 224-69 327-43 173 41 260 199 421 290 200 113 343 36 462-63 107-89 155-159 290-237l28 680H-75Z";
  const rim="M-51 387c111-34 215-55 309-29 163 47 264 202 420 285 210 115 362 23 479-75 88-74 148-150 265-223l20 109c-102 26-161 112-270 163-72 34-126 72-213 95-92 25-200 27-297-28-144-83-235-232-416-290-109-35-195 2-297 10Z";
  const rightCrests=[[1327,463,.67,146],[1350,448,.62,158],[1371,428,.51,143],[1297,492,.59,160],
    [1268,518,.46,154],[1238,539,.54,161],[1216,559,.36,162],[1183,583,.41,149],[1144,609,.38,145],[1105,630,.31,173]];
  return layer("rear",
    linear("rear-ink",[[0,"#98b7ad"],[.37,"#32718e"],[.69,"#163250"],[1,"#12263d"]],'x2=".55" y2="1"')+
    linear("rear-foam",[[0,"#edeacf"],[.56,"#fbf3d9"],[.84,"#bbd3c4"],[1,"#84adb3"]],'x2=".68" y2=".91"')+
    clip("rear-surface",body),
    `${shape(body,"url(#rear-ink)",'stroke="#204659" stroke-width="3"')}
    <path d="M-50 463C206 398 267 434 414 573q265 264 530 198c198-49 309-146 496-284l17 100c-113 51-303 205-496 269-225 74-459 40-672-143C165 613 37 565-50 588Z" fill="#286c88" opacity=".79"/>
    ${shape(rim,"url(#rear-foam)")}
    <path d="M-42 398c185-72 271-18 340 24M869 745q215 8 450-185m-348 194q183-30 414-211m-310 223q155-52 332-191" fill="none" stroke="#c9dfcd" opacity=".56" stroke-width="4"/>
    ${lace(rightCrests,blueFoam,126)}
    ${scratches(299,550,[-34,373,1460,505],(x,y)=>x>800?-0.57:.51,["#d9e6d0","#79b2bd","#112c4d"],"rear-surface")}`
  );
}

function boat(id, transform, people, tone) {
  const keel="M0-18c73 31 167 38 235 26 62-12 113-32 151-60-15 29-45 50-83 65C173 63 79 69 0-18Z";
  const upper="M2-15C102 17 220 22 309-11l70-34c-27 36-80 62-150 75C139 44 62 29 2-15Z";
  const hue=id==="near-skiff"?"#d59374":"#e3b68b";
  const ribs=Array.from({length:32},(_,i)=>{
    const t=i/31,x=38+t*289,y=5+28*Math.sin(t*Math.PI)-12*t;
    return `<path d="M${n(x)} ${n(y)}l7 9m-1-8 7 9" fill="none" stroke="#554b46" stroke-width=".85" opacity=".58"/>`;
  }).join("");
  const crew=people.map(([x,y,s,turn])=>`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">
    <path d="M-4 6c2-14 21-18 35-9l12 10 16 6-8 9-29-5-12-2-14 6Z" fill="${tone}" stroke="#162e49" stroke-width="2"/>
    <path d="M10 6q11-12 27 0m-13 5 17 8" stroke="#6195ac" fill="none" stroke-width="2" opacity=".79"/>
    <path d="M-7-1c1-6 9-10 14-7 9 6 7 13 1 16C1 12-7 6-7-1Z" fill="#e6ba8c" stroke="#344451" stroke-width="1.35"/>
    <path d="M-6-4c2-6 7-9 12-5l2 4-7-2-4 5Zm10 8 2 1" fill="#293d50"/>
    </g>`).join("");
  return `<g transform="${transform}" class="wave-boat">
    <path d="M-5-19c55 86 151 98 270 67 56-15 93-42 111-65-110 44-242 57-381-2Z" fill="#183957" opacity=".45"/>
    ${shape(keel,hue,'stroke="#273d49" stroke-width="3.2" stroke-linejoin="round"')}
    ${shape(upper,"#565448",'stroke="#233f50" stroke-width="2.1"')}
    <path d="M21-3c78 43 180 49 285 20 25-7 48-19 63-34m-320 38q109 55 262-1" fill="none" stroke="#6d534c" stroke-width="2.7"/>
    <path d="M3-15Q176 49 354-27M41 7q107 65 278 6M20-3l24 15M348-29l24-17" fill="none" stroke="#f8d8a9" stroke-width="2.3" opacity=".87"/>
    ${ribs}
    <path d="M115 17q74 17 179-9m-165 17q96 13 177-14" stroke="#dcc196" stroke-width="1.3" fill="none" opacity=".74"/>
    ${crew}
    <path d="M18-10c114 56 274 53 367-43" stroke="#344951" stroke-width="2" fill="none"/>
  </g>`;
}

function farBoats() {
  return layer("boats","",
    boat("lee-skiff","translate(768 643) rotate(-13) scale(1.29 1.06)",
      [[172,17,.57,9],[193,13,.59,7],[213,10,.58,3],[233,7,.59,-3],[252,1,.56,-5],[270,-4,.52,-8]],"#214e71")+
    boat("left-skiff","translate(19 477) rotate(25) scale(.98 1.03)",
      [[144,19,.6,13],[165,22,.59,7],[186,21,.64,-2],[207,18,.59,-6],[228,16,.57,-6],[249,11,.55,-9]],"#275a78")
  );
}


function mainBreaker() {
  const outline="M-61 414C74 362 130 308 179 250c75-86 140-118 230-153 32-12 49-7 82-14 19-4 29-9 50-6 34 4 55 13 72 29 40 7 69 36 77 68 7 21-6 34-4 44 21-1 45 3 69 10 36 10 55 34 60 57 17 13 27 35 16 51-10 16-27 15-32 23-3 22-13 39-40 44-20 1-30 25-56 17-23-5-26-25-51-32-20-2-42-25-51-46-30-11-48 12-57 49-26 93 11 168 83 222 59 46 124 71 212 110-114 29-222 66-334 73-147 13-400-17-585-37Z";
  const channel="M-63 431C106 387 142 352 212 304c30-21 56-41 81-40 17 5 25 16 37 9 7-10-8-27 1-42 8-16 25-29 41-25 12 2 17 15 23 13 20-7 16-30 40-34 12-1 22 20 39 12 11-5 13-22 30-26 24-6 43 15 60 36 22 10 47 12 58 29 14 22-30 51-14 82-32 7-46 33-55 64-31 108 9 189 79 246 58 46 131 87 199 101-143 28-209 48-314 58-178 12-371-7-580-21Z";
  const upperRim="M-60 412C75 360 130 308 179 250c75-86 140-118 230-153 32-12 49-7 82-14 19-4 29-9 50-6 34 4 55 13 72 29 40 7 69 36 77 68 7 21-6 34-4 44 21-1 45 3 69 10 36 10 55 34 60 57 17 13 27 35 16 51-10 16-27 15-32 23-3 22-13 39-40 44-20 1-30 25-56 17-23-5-26-25-51-32-20-2-42-25-51-46 31-24 41-60 32-80-15-24-44-33-61-49-22-18-49-34-67-30-17 1-20 28-34 28-13 0-27-26-45-16-16 5-19 23-25 32-13 13-25-15-39-8-17 7-25 19-22 32 2 11 16 20 2 31-18 13-23-13-42-12-25 4-48 22-74 40-77 55-163 100-285 132Z";
  const rimDetail=[[214,297,.54,-21],[249,274,.47,-30],[276,249,.55,-42],[301,235,.53,-30],
    [335,214,.52,-31],[366,197,.58,-17],[392,191,.42,-22],[417,177,.54,0],[452,166,.58,-6],
    [483,166,.49,-13],[510,153,.65,2],[544,151,.52,11],[569,165,.54,17],[592,181,.48,26],
    [618,189,.53,37],[638,206,.37,36],[654,224,.48,37],[678,227,.52,-7],[708,243,.48,29],
    [728,241,.42,14],[750,264,.59,27],[774,282,.51,19],[794,303,.42,38],[791,328,.44,65],
    [773,349,.52,44],[757,367,.52,45],[729,385,.43,57],[707,384,.45,76],[675,367,.47,73],
    [648,338,.44,57],[625,309,.48,61],[602,306,.38,60],[580,273,.41,37],[560,250,.41,27]];
  const rebounds=[[54,430,.74,-22],[85,416,.65,-25],[109,414,.63,-18],[151,395,.77,-29],
    [174,381,.64,-23],[209,360,.69,-33],[223,385,.52,10],[249,378,.61,-3],[276,400,.57,12],
    [304,407,.75,14],[321,438,.56,31],[358,448,.76,19],[386,480,.62,40],[417,491,.52,30],
    [442,504,.49,62],[467,492,.42,32],[94,549,.41,21],[125,568,.57,22],
    [167,590,.65,19],[205,608,.74,11],[246,613,.79,14],[306,629,.63,1]];
  return layer("breaker",
    linear("breaker-water",[[0,"#a7c1b5"],[.21,"#558ca2"],[.43,"#254e6d"],[.64,"#193655"],[.84,"#0e263f"],[1,"#0a243b"]],'x2=".76" y2=".91"')+
    linear("breaker-bend",[[0,"#1a3654"],[.35,"#254b69"],[.55,"#10314f"],[.75,"#0f2847"],[1,"#235976"]],'x2=".34" y2=".93"')+
    linear("breaker-ribbon",[[0,"#719eb1",.79],[.32,"#3487a5",.91],[.69,"#366381",.84],[1,"#43657b",0]],'x2=".24" y2="1"')+
    linear("breaker-rim",[[0,"#fff5d9"],[.31,"#fff4d6"],[.66,"#d5e4ce"],[.86,"#a4cfc7"],[1,"#739cae"]],'x2=".57" y2=".91"')+
    linear("curl-reflection",[[0,"#b7f6df",0],[.31,"#8de4d7",.09],[.52,"#fff2be",.43],[.69,"#8dd5d1",.14],[1,"#93e2d6",0]],'gradientUnits="userSpaceOnUse" x1="-565" y1="4" x2="336" y2="449"')+
    glow("breaker-light","#c0f0e2",.37)+clip("breaker-outline",outline)+clip("breaker-channel",channel),
    `${shape(outline,"url(#breaker-water)",'stroke="#223d50" stroke-width="3.4"')}
    ${shape(channel,"url(#breaker-bend)")}
    <g clip-path="url(#breaker-channel)">
      <path d="M267 426c42-44 21-132 99-200-66 78-51 154-84 219-33 55-28 113 36 214l-24-1c-58-68-70-159-27-232Z" fill="url(#breaker-ribbon)"/>
      <path d="M331 433c17-57-6-132 93-224-59 86-49 121-69 206-18 73-6 142 57 213q75 78 159 100l-11 22c-74-17-139-69-182-123-49-63-67-138-47-194Z" fill="url(#breaker-ribbon)"/>
      <path d="M397 410c13-73 17-125 101-196-40 54-68 98-71 161-4 104 37 208 104 266 42 36 96 66 143 75l-12 21c-42-7-122-60-156-88-59-52-123-149-109-239Z" fill="url(#breaker-ribbon)"/>
      <path d="M478 389c13-64 32-111 85-153-42 66-60 113-61 185-2 96 55 169 112 212 45 35 85 56 140 66l-14 18c-65-11-124-40-177-88-63-57-108-151-85-240Z" fill="url(#breaker-ribbon)"/>
      <path d="M521 404q19-103 93-137-64 70-64 161c-2 88 32 147 103 199-88-41-147-139-132-223Z" fill="#438da2" opacity=".55"/>
      <path d="M-19 602q179-23 331 63t421 80v38Q437 771 296 706 124 627-19 658Z" fill="#275a74" opacity=".68"/>
      <ellipse cx="497" cy="286" rx="269" ry="210" fill="url(#breaker-light)"/>
      <g class="wave-sweep"><rect x="-1830" y="-340" width="3330" height="1660" fill="url(#curl-reflection)"/></g>
    </g>
    ${shape(upperRim,"url(#breaker-rim)")}
    <path d="M-35 414C137 363 176 266 255 209c52-38 100-65 166-92 64-20 116-25 164-2 31 12 51 26 68 46" fill="none" stroke="#fffae0" stroke-width="9" opacity=".63" stroke-linecap="round"/>
    <path d="M-28 424c189-78 185-128 259-177m100-75q103-64 198-70m-43 18q72-17 109 5m83 101q101 7 130 75" fill="none" stroke="#8fbbb6" opacity=".53" stroke-width="2.2" stroke-linecap="round"/>
    ${scratches(154,770,[-14,141,827,674],(x,y)=>y>500?Math.atan2(y-262,x-350)-1.02:-.93,["#edf1d6","#a1ccca","#123759","#79abbd"],"breaker-channel")}
    ${scratches(588,240,[140,78,650,166],(x)=>x>600?.79:-.38,["#668b8d","#fff5d9","#9db9a8"],"breaker-outline")}
    ${lace(rebounds,blueFoam,204)}
    ${lace(rimDetail,ivory,77)}
    ${lace([[562,108,.39,-9],[585,124,.45,15],[608,140,.43,26],[630,154,.43,29],[653,176,.37,22],
      [643,249,.37,39],[693,264,.37,40],[717,297,.42,49],[748,318,.33,54],[759,335,.3,54],
      [671,324,.37,55],[694,342,.33,66],[711,362,.34,66],[766,279,.34,35],
      [800,290,.31,3],[814,310,.36,35],[815,330,.42,69],[794,351,.39,76],
      [783,373,.4,58],[759,404,.36,65]],ivory,903)}`
  );
}

function nearSea() {
  const roll="M-61 691C37 735 124 698 210 665c111-40 172-76 225-125 20-18 33-19 51-7 23 17 26 36 54 47 45 18 66 52 88 75 79 89 220 147 328 147 145 1 280-61 432-185l62 371H-61Z";
  const turquoise="M-69 752c138 53 225-1 330-48 89-40 114-91 196-129 29-14 62 13 91 42 76 81 180 190 319 204 190 24 335-54 539-178l32 191c-183 47-267 116-395 141H-69Z";
  const face="M-51 873c121 4 214-85 306-88 68-3 156 58 211 15 26-18 50-38 74-37 38 4 99 91 189 118 105 34 189 19 256-8 164-58 258-147 426-199l38 257H-51Z";
  const surf=[[120,799,.83,-30],[169,778,.72,-22],[202,767,.62,-16],[238,739,.53,-13],
    [275,713,.54,-25],[306,700,.55,-17],[335,682,.6,-27],[365,650,.58,-37],[403,614,.59,-55],
    [445,581,.57,-47],[468,564,.45,-21],[514,605,.49,19],[539,630,.62,39],
    [573,664,.55,46],[603,679,.66,41],[631,704,.61,35],[636,749,.49,29],
    [1322,692,.54,152],[1281,717,.59,151],[1240,744,.52,165],[1203,759,.51,158],
    [1167,778,.52,156],[1125,796,.47,174],[1089,809,.39,173]];
  return layer("swell",
    linear("near-foam",[[0,"#fff6db"],[.36,"#edf0d6"],[.65,"#c4dcd0"],[.9,"#78a9b1"],[1,"#467890"]],'x2=".09" y2=".95"')+
    linear("near-water",[[0,"#d4ded0"],[.26,"#a7d0c6"],[.56,"#4f9aab"],[.83,"#255a7c"],[1,"#143350"]],'x2=".71" y2="1"')+
    linear("near-face",[[0,"#4c96a5"],[.35,"#387a96"],[.61,"#1a4467"],[.84,"#102b46"],[1,"#203f59"]],'x2=".67" y2=".89"')+
    clip("near-current",face),
    `${shape(roll,"url(#near-foam)",'stroke="#28495e" stroke-width="3"')}
    ${shape(turquoise,"url(#near-water)")}
    ${shape(face,"url(#near-face)")}
    <path d="M-43 822C66 846 137 752 235 763c69 9 107 55 168 53 61 0 76-55 120-72 8-2 16-1 22 3 52 41 72 81 120 109 75 45 180 68 270 41-108 43-203 22-281-22-55-30-81-62-117-93-8-7-17-7-27-4-44 19-48 60-111 60-61-1-101-46-162-53C143 777 77 860-43 850Z" fill="#e2e9d4" opacity=".74"/>
    <path d="M620 781c124 81 236 112 367 85 157-32 219-104 411-183l27 15c-200 92-264 144-422 179-141 33-250 1-383-96Zm581 41c97-46 160-80 204-97l14 29c-59 22-118 44-218 68Z" fill="#83b9bc" opacity=".71"/>
    <path d="M38 882c68-57 149-87 217-74 56 11 88 55 154 54m63-6c28-13 58-34 69-63m94 79q132 69 269 36m166-53q195-77 329-155" fill="none" stroke="#e4f0dc" stroke-width="2.8" opacity=".67"/>
    ${scratches(562,480,[-15,693,1415,240],(x,y)=>x>880?-.46:.31,["#d8e9de","#83c3ca","#173756"],"near-current")}
    ${lace(surf,ivory,720)}`
  );
}

function foregroundBoat() {
  return layer("near-boat","",
    boat("near-skiff","translate(541 703) rotate(16) scale(1.58 1.36)",
      [[164,19,.64,12],[188,15,.67,10],[212,12,.67,4],[235,7,.70,5],[258,0,.68,-5],[280,-8,.62,-7],[300,-16,.55,-13]],"#214768")
  );
}

function foregroundFoam() {
  const lip="M-62 862c76-45 113-54 167-37 42 12 88 42 138 53 118 32 172-22 213-41 37-15 80 6 127 41 111 80 202 71 297 38 137-47 253-164 380-247 53-34 104-62 160-83l67 402H-62Z";
  const loops=[[20,875,.96,-69],[47,852,.97,-62],[76,851,1,-29],[114,863,.95,-9],[140,875,.73,-8],
    [171,891,.94,-5],[199,900,.7,-12],[230,911,.55,-25],[299,920,.7,-29],[347,911,.73,-34],
    [404,882,.75,-38],[430,871,.7,-33],[475,863,.66,-21],[507,872,.59,-7],[529,886,.72,10],
    [552,904,.62,24],[1045,872,.59,154],[1105,840,.62,155],[1154,808,.72,150],[1194,779,.6,153],
    [1230,756,.63,153],[1269,733,.66,155],[1301,706,.64,148],[1340,681,.69,148],[1377,655,.6,146]];
  return layer("front",
    linear("front-wash",[[0,"#faf0d6"],[.31,"#e8edcf"],[.56,"#a0cac2"],[.84,"#388297"],[1,"#173d60"]],'x2=".17" y2=".92"')+
    linear("front-dark",[[0,"#78b3b3"],[.27,"#3e869d"],[.62,"#235476"],[1,"#142c4d"]],'x2=".62" y2="1"')+
    clip("front-boundary",lip),
    `${shape(lip,"url(#front-wash)")}
    <path d="M-45 914q74-79 145-55c67 23 102 71 192 70 58-4 105-34 154-55 24-10 55 4 87 32 30 26 110 51 217 56H-45Zm1000 49c164-55 307-234 474-283v284Z" fill="url(#front-dark)"/>
    <path d="M-32 920q88-87 157-52m-44-23q57 1 120 53m218-32q38-25 68-8m435 101q143-40 287-165t257-144m-435 242q114-57 195-142m-119 177q146-75 286-181m-90 157q61-35 105-64" fill="none" stroke="#a9d4cb" opacity=".73" stroke-width="4"/>
    ${scratches(923,540,[-15,694,1430,240],(x,y)=>x>1000?-.61:.41,["#edf0d8","#5c9fae","#1c4969"],"front-boundary")}
    ${lace(loops,ivory,186)}`
  );
}

function sprayField(seed, count, trajectory) {
  const random=rng(seed);
  return Array.from({length:count},(_,i)=>{
    const [x,y]=trajectory(random(),random());
    const radius=.75+random()**2*4.4;
    const opacity=n(.29+random()*.58);
    const duration=n(2.8+random()*3.6);
    const delay=n(-random()*duration);
    return `<ellipse class="wave-drop${i%4===0?" wave-drop-moving":""}" cx="${n(x)}" cy="${n(y)}" rx="${n(radius)}" ry="${n(radius*.66)}"
      transform="rotate(${n(-51+random()*33)} ${n(x)} ${n(y)})"
      fill="${i%6===0?"#b8e4d9":i%11===0?"#f1cea3":"#fff6dc"}" opacity="${opacity}" style="--drop-light:${opacity};--drop-cycle:${duration}s;--drop-delay:${delay}s"/>`;
  }).join("");
}

function spray() {
  return layer("spray",
    glow("crest-glint","#ffefd0",.43)+glow("near-water-glint","#99e4d6",.19),
    `<ellipse class="wave-foam-light" cx="656" cy="259" rx="261" ry="179" fill="url(#crest-glint)" opacity=".64"/>
    <ellipse class="wave-foam-light" cx="1339" cy="749" rx="170" ry="141" fill="url(#near-water-glint)"/>
    <g class="wave-spray-crest">${sprayField(271,161,(t,s)=>[336+t*613,209+405*t-Math.sin(t*Math.PI)*162+s*(39+112*t)])}</g>
    <g class="wave-spray-near">${sprayField(461,165,(t,s)=>[42+t*1317,
      720+Math.sin(t*Math.PI*2)*47-Math.sin(t*Math.PI*3)*96+s*(27+82*t)])}</g>`
  );
}

export function greatWaveLayers() {
  return {
    sky: sky(),
    mountain: mountain(),
    rear: rearSea(),
    breaker: mainBreaker(),
    boats: farBoats(),
    swell: nearSea(),
    "near-boat": foregroundBoat(),
    front: foregroundFoam(),
    spray: spray()
  };
}
