import { glow, linear, rng, svg } from "./place-art.mjs";
import { skytree } from "./landmark-art.mjs";
import { akihabara, shibuya } from "./streetscape-art.mjs";
import { fushimi } from "./fushimi-art.mjs";
import { bamboo } from "./bamboo-art.mjs";
import { kinkaku } from "./kinkaku-art.mjs";
import { kiyomizu } from "./kiyomizu-art.mjs";

const canvas = "M0 0H960V600H0Z";
const layers = ["distance", "subject", "near", "reflection"];
const format = value => Number(value.toFixed(1));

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

export function referenceArt() {
  const scenes = [
    ["skytree-jukken", skytree()],
    ["shibuya-daylight-glass", shibuya()],
    ["rurikoin-window", rurikoin()],
    ["akihabara-plaza-light", akihabara()],
    ["fushimi-senbon", fushimi()],
    ["arashiyama-bamboo", bamboo()],
    ["kinkaku-mirror", kinkaku()],
    ["kiyomizu-stage", kiyomizu()]
  ];
  return Object.fromEntries(scenes.flatMap(([scene, art]) => {
    const entries = Array.isArray(art)
      ? art.map((source, index) => [layers[index], source])
      : Object.entries(art);
    return entries.map(([layer, source]) => [
      "/illustrations/places/" + scene + "-" + layer + ".svg",
      source
    ]);
  }));
}
