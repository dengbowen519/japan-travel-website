import { glow, linear, svg } from "./place-art.mjs";

const frame = "M0 0H960V600H0Z";

export function skytree() {
  // View west from Jukken Bridge. The blue bridge is near the vanishing point, below the tower.
  const tower = `<g id="tower">
    <path d="M454 426c12-76 16-141 17-222l3-87h15l4 87c1 78 8 155 20 222z" fill="url(#steel)"/>
    <path d="M454 426c12-76 16-141 17-222l3-87h15l4 87c1 78 8 155 20 222z" fill="url(#truss)"/>
    <path d="M482 128l-1 129-5 169m-3-225-7 225m23-230 8 230" stroke="#e6eff4" stroke-width="1.65" fill="none"/>
    <path d="M478 121V88h2V48h4v40h2v33z" fill="url(#steel)" stroke="#63809d" stroke-width="1"/>
    <path d="M482 48V31m-4 59h8m-8 11h8m-11 15h14m-14 10h14" stroke="#e6edf0" fill="none" stroke-width="1.3"/>
    <path d="M463 151q18-10 36 0l-1 10q-15 12-34 1z" fill="url(#deck)" stroke="#eaf3f0" stroke-width="1.2"/>
    <path d="M451 219q31-15 62 0l-2 15-9 19q-20 10-40 0l-9-18z" fill="url(#deck)" stroke="#e7f1f0" stroke-width="1.8"/>
    <path d="M453 221q29-10 58 0m-56 10q28-9 54 0m-52 9q25-8 49 0m-43 8q19-5 37 0M465 153q17-7 32 0m-32 5q17-6 32 0" stroke="#edf7f6" stroke-width="1.5" opacity=".82" fill="none"/>
    <path d="M467 222v24m5-26v27m5-27v28m5-29v29m5-28v28m5-27v27m5-26v24m5-24v20m-38-19v16" stroke="#153146" stroke-width=".9" opacity=".65"/>
    <path d="M474 199h16m-22 65h28m-29 32h32m-35 29h38m-42 38h45m-51 42h56" fill="none" stroke="#e8eff0" stroke-width="1.4"/>
    <path d="M453 421h64v17h-64z" fill="#c4c1b6" stroke="#aeb0a3" stroke-width="1.3"/>
    <path d="M462 425h46v6h-46z" fill="#7f9399"/>
  </g>`;
  const distance = svg(
    linear("sky",[[0,"#255a99"],[.55,"#4c8fca"],[.88,"#9bc0dc"],[1,"#d8dfdb"]])+
    glow("air","#e3f1e8",.65),
    `<path d="${frame}" fill="url(#sky)"/><ellipse cx="720" cy="375" rx="588" ry="198" fill="url(#air)"/>
    <path d="M0 163q83 15 145 0t182-12q-59 19-162 26T0 180zm545 82q106-8 146-21t269-4v13q-135-9-244 11t-171 1z" fill="#edf1ed" opacity=".32"/>
    <path d="M0 423h94v-32h51v16h60v-24h37v19h69v-24h38v29h31v-10h39v10h30v-14h75v12h60v-31h46v25h42v-18h60v31h42v-25h60v-15h33v45h93v108H0z" fill="#8a9a9b"/>`
  );
  const towerDefs = linear("steel",[[0,"#ecf1ed"],[.31,"#a8c2d5"],[.64,"#eff4ec"],[1,"#64859c"]],'x2="1" y2=".04"')+
    linear("deck",[[0,"#ecf4ee"],[.37,"#9bb6c9"],[.6,"#34566e"],[1,"#7893a6"]],'x2=".2" y2="1"')+
    '<pattern id="truss" width="11" height="12" patternUnits="userSpaceOnUse"><path d="M0 0l11 12M11 0L0 12M0 6h11" stroke="#4a6981" stroke-width="1" opacity=".77"/><path d="M1 1v10M6 0v12" stroke="#edf2ee" stroke-width=".75"/></pattern>';
  const subject = svg(
    towerDefs+
    linear("office",[[0,"#c1dbe0"],[.45,"#779aa9"],[1,"#426573"]],'x2="1" y2="0"')+
    '<pattern id="grid" width="10" height="9" patternUnits="userSpaceOnUse"><path d="M0 1h10M1 0v9" stroke="#dee9e4" stroke-width="1" opacity=".58"/><path d="M3 3h5v4H3z" fill="#314c5b" opacity=".25"/></pattern>',
    `<path d="M533 433V319q30-9 54-3v119z" fill="url(#office)"/>
    <path d="M533 433V319q30-9 54-3v119z" fill="url(#grid)"/>
    ${tower}
    <path d="M0 322l146 52 114 28 118 15 57 10v31H0z" fill="#65717a"/>
    <path d="M0 325l138 47v62L0 420z" fill="#4f575e"/>
    <path d="M9 334l37 13v24L9 361zm56 21 24 8v22l-24-7zm42 14 21 7v19l-21-6z" fill="#233842" stroke="#7c8784" stroke-width="2"/>
    <path d="M132 379l62 12 17 48-71-7zm73 16 43 9 13 37-43-2zm66 12 42 7 9 27-48-1zm54 9 44 4 7 21-46 1z" fill="#a4afaf" stroke="#546775" stroke-width="2"/>
    <path d="M960 313l-104 44-104 9-120 33-114 36v29h442z" fill="#d4cfc0"/>
    <path d="M960 297l-82 31v106l82 33zm-95 49-74 16v74l74-7zm-83 33-61 6v49l61-1zm-70 19-60 12v30l60-4z" fill="#d7d5cb" stroke="#9fa7a3" stroke-width="2"/>
    <path d="M960 316l-80 31v87l80 31zm-99 39-66 15v58l66-7zm-84 32-54 8v32l54 2z" fill="url(#grid)"/>
    <path d="M537 414l53-7 51-14 7 18-55 18-55 7z" fill="#a46d53"/>
    <path d="M427 434q48-8 107 1l-1 9H425z" fill="#4c8498"/>
    <path d="M427 435q48-8 107 1" fill="none" stroke="#d2e4e6" stroke-width="2"/>`
  );
  const near = svg(
    towerDefs+tower+
    linear("water",[[0,"#94b6c8"],[.24,"#547b99"],[.63,"#2b4d64"],[1,"#182e45"]],'x2=".12" y2="1"')+
    linear("left-wall",[[0,"#747b7c"],[.48,"#4d5a63"],[1,"#2c414e"]])+
    linear("right-wall",[[0,"#bfbbbb"],[.45,"#a6a198"],[1,"#6d777b"]])+
    '<clipPath id="channel"><path d="M437 443H527L709 600H239Z"/></clipPath>',
    `<path d="M0 438h960v162H0z" fill="#475c63"/>
    <path d="M437 443h90l182 157H239z" fill="url(#water)"/>
    <g clip-path="url(#channel)">
      <use href="#tower" transform="translate(0 615) scale(1 -.4)" opacity=".52"/>
      <path d="M446 466h65m-79 22h85m-31 20h53m-94 11h109m-163 21h96m-40 18h101m-204 23h116m15 8h112" stroke="#cadae0" opacity=".27" stroke-width="2" fill="none"/>
      <path d="M421 471h109m-119 26h156m-102 17h94m-154 22h189m-206 29h162m-205 28h253" stroke="#18334c" opacity=".33" fill="none"/>
    </g>
    <path d="M0 432l432 8-193 160H0Z" fill="url(#left-wall)"/>
    <path d="M960 428l-427 12 176 160h251z" fill="url(#right-wall)"/>
    <path d="M0 438l432 3m528-5-427 7M0 511l419-61m541 48-421-50M147 600l276-155m362 155L535 446" fill="none" stroke="#ccd0c5" stroke-width="2.4" opacity=".52"/>
    <path d="M206 600l224-157m113 1 204 156" fill="none" stroke="#1b343c" stroke-width="4"/>
    <path d="M215 600l220-157m100 1 209 156" fill="none" stroke="#c9c8b8" stroke-width="1.8"/>
    <path d="M221 594l16-19m5 3 15-18m6 4 13-16m4 4 12-13m7 2 10-12m17-5 11-12m11-2 9-10m379 92-16-20m-7 2-16-19m-7 2-14-13m-5 4-14-15m-13-1-11-12m-9 0-10-10" fill="none" stroke="#243b46" stroke-width="1.8" opacity=".9"/>`
  );
  return [distance,subject,near];
}
