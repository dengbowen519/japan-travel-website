import { glow, linear, rng, svg } from "./place-art.mjs";

const frame = "M0 0H960V600H0Z";
const round = value => Number(value.toFixed(1));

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

export function akihabara() {
  // Chuo-dori at night, drawn from the street-level GO TOKYO photo: EDION left, GiGO right, railway ahead.
  const distance = svg(
    linear("night",[[0,"#10182b"],[.54,"#192440"],[1,"#4f516a"]])+
    glow("city-glow","#ebb27a",.74),
    `<path d="${frame}" fill="url(#night)"/><ellipse cx="487" cy="467" rx="367" ry="221" fill="url(#city-glow)"/>
    <path d="M326 537V338h31v35h21v-48h32v205l37-17v-90h27v-32h27v24h19v-170h45v279z" fill="#2d3e57"/>
    <path d="M517 360l44 4m-44-24 44 4m-44-24 44 4m-44-24 44 4m-44-24 44 4m-44-24 44 4m-43 110 43 3m-43 18 43 4" stroke="#a6b9ad" stroke-width="2" opacity=".58"/>
    <path d="M408 474h143v6H408zm-20-14h174v10H388z" fill="#697457"/>
    <path d="M390 458h174m-174 14h175m-171 12h169M400 462v16m14-16v16m16-16v16m15-16v16m18-16v16m16-16v16m17-16v16m16-16v16m16-16v16m16-16v16" fill="none" stroke="#c0b989" stroke-width="1.75" opacity=".89"/>
    <path d="M459 471h26v37h-26z" fill="#434b45"/><path d="M422 495h26v6h-26zm74 3h36v4h-36z" fill="#ffcf95" opacity=".8"/>`
  );
  const left = "M110 496L206 142l84-53 79 46-20 366Z";
  const right = "M535 515l11-375L645 28l66-13 165 500Z";
  const subject = svg(
    linear("blue-sign",[[0,"#79adee"],[.4,"#3858b0"],[1,"#273d7b"]],'x2=".62" y2="1"')+
    linear("left-stone",[[0,"#a99d59"],[.58,"#575942"],[1,"#283947"]],'x2=".69" y2="1"')+
    linear("right-glass",[[0,"#142133"],[.35,"#385c88"],[.74,"#252438"],[1,"#493b50"]],'x2="1" y2=".38"')+
    linear("red-sign",[[0,"#863044"],[.5,"#dc5145"],[1,"#f38458"]],'x2=".28" y2="1"')+
    linear("pink-panel",[[0,"#f5bdb8"],[.64,"#fbdcd0"],[1,"#c89ea9"]])+
    linear("road",[[0,"#6b655e"],[.49,"#44434c"],[1,"#282e3e"]])+
    glow("neon","#f2b1a1",.69)+
    '<pattern id="offices" width="18" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M2 1h13v15H2z" fill="#6583a0" opacity=".34"/><path d="M3 4h11v9H3z" fill="#242d3f" opacity=".78"/><path d="M4 9h8v3H4z" fill="#ebd79a" opacity=".32"/></pattern>'+
    '<pattern id="showroom" width="24" height="23" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><path d="M2 2h20v18H2z" fill="#276db1" stroke="#d2e7ef" stroke-width="1.45"/><path d="M6 7h13v5H6z" fill="#adcefb" opacity=".66"/><path d="M5 16h14" stroke="#749cf8" opacity=".7"/></pattern>',
    `<path d="M0 510V188l62-36 38 46 48-73 67-31-44 401z" fill="#918763"/>
    <path d="M0 512V155l81 35-14 320zm70-25 63-341 41-25-45 366z" fill="#26384a"/>
    <path d="M0 512V155l81 35-14 320zm70-25 63-341 41-25-45 366z" fill="url(#offices)"/>
    <path d="${left}" fill="url(#left-stone)" stroke="#c8bd94" stroke-width="2"/>
    <path d="M178 467l62-288 93 22-20 274z" fill="url(#showroom)" stroke="#99b2cf" stroke-width="2"/>
    <path d="M207 143l83-54 79 46-15 86-108-35-44-29z" fill="url(#blue-sign)" stroke="#b8cced" stroke-width="2"/>
    <text x="254" y="160" transform="rotate(18 254 160)" font-family="sans-serif" font-size="32" font-weight="900" fill="#f4f2ec">EDION</text>
    <path d="M309 218l19 5-22 205-24-1z" fill="#315fb6"/>
    <text x="307" y="249" transform="rotate(6 307 249)" font-family="sans-serif" font-size="12" fill="white" style="writing-mode:vertical-rl">エディオン</text>
    <path d="M111 465l231-22-5 39-228 25z" fill="#afddf6"/>
    <path d="M131 473l193-19m-181 37 181-25" fill="none" stroke="#fcf1ce" stroke-width="5"/>
    <path d="${right}" fill="url(#right-glass)" stroke="#58718d" stroke-width="2"/>
    <path d="${right}" fill="url(#offices)"/>
    <path d="M672 25l39-9 93 54 144 437-106-1z" fill="#a48755"/>
    <path d="M704 37l21-4 53 46 24 70-32-7z" fill="#e0ba58"/>
    <text x="723" y="47" transform="rotate(57 723 47)" font-family="sans-serif" font-size="21" font-weight="850" fill="#254a92">Laox</text>
    <path d="M777 70l94 31 89 129v282h-34z" fill="#917f76"/>
    <path d="M777 70l94 31 89 129v282h-34z" fill="url(#offices)"/>
    <path d="M639 196l63-22 108 235-70 17z" fill="url(#pink-panel)" stroke="#e6b6ac" stroke-width="2"/>
    <path d="M647 205l52-19m-46 31 53-16m-46 29 51-16m-47 31 52-17" stroke="#a75b7b" stroke-width="5" opacity=".76"/>
    <text x="676" y="271" transform="rotate(-14 676 271)" font-family="sans-serif" font-size="20" font-weight="850" fill="#8c3d51" style="writing-mode:vertical-rl">カラオケ</text>
    <path d="M627 419l170-21 38 76-181 17Z" fill="url(#red-sign)" stroke="#ffb5a5" stroke-width="2"/>
    <path d="M644 437l168-21m-157 66 173-21" fill="none" stroke="#fff0da" stroke-width="2"/>
    <text x="665" y="434" transform="rotate(-7 665 434)" font-family="sans-serif" font-size="17" font-weight="850" fill="#faf4eb">GiGO</text>
    <text x="667" y="470" transform="rotate(-7 667 470)" font-family="sans-serif" font-size="22" font-weight="800" fill="#fff6e9">AKIHABARA</text>
    <path d="M566 355l23-6 58 155-41 6zM831 314l14-8 66 191-17 8zM377 380l16 2-17 115-16-3z" fill="#f1d292"/>
    <path d="M567 360l19-4 21 62-21 5zm266-37 9-5 29 83-11 5zM376 387l13 1-8 54-14-2z" fill="#cf6d79"/>
    <path d="M0 531l380-32h201l379 32v69H0z" fill="url(#road)"/>
    <path d="M0 561l345-52m615 57-378-56m-376 90 194-91m335 91-190-91" stroke="#ded9bd" stroke-width="2.5" fill="none" opacity=".68"/>
    <path d="M100 572l66-6-52 21-76 11zm97-12 67-8-45 20-74 12zm97-11 64-7-41 19-61 8zm132-9 47-3-25 16-54 15zm78-3 54 2 26 18-60-5z" fill="#ddd7c5" opacity=".6"/>
    <ellipse cx="191" cy="476" rx="157" ry="86" fill="url(#neon)" opacity=".43"/>
    <ellipse cx="756" cy="452" rx="178" ry="91" fill="url(#neon)" opacity=".42"/>`
  );
  const near = svg(
    linear("red-trail",[[0,"#ee7364",0],[.56,"#f7866e",.84],[1,"#efa77d",0]],'x2="1" y2="0"')+
    linear("gold-trail",[[0,"#f4d9a9",0],[.48,"#ffe6b2",.94],[1,"#ffc078",0]],'x2="1" y2="0"'),
    `<path d="M39 543l14-13 39-6 22 2 19 12 18 5v15l-115 1z" fill="#d1b289" stroke="#7c7773" stroke-width="2"/>
    <path d="M62 533l28-6 18 2 11 9H56z" fill="#60717a"/>
    <path d="M632 563l32-13 42-4 23 3 22 12 39 8v15H616z" fill="#263342" stroke="#44454a" stroke-width="2"/>
    <path d="M665 551l31-3 26 3 14 11-87-3z" fill="#66727d"/>
    <path d="M624 572h15m131 1h16m-747-24 16-4m63 2 23 1" stroke="#f5e5b7" stroke-width="3"/>
    <g fill="#192630"><circle cx="63" cy="558" r="9"/><circle cx="126" cy="557" r="9"/><circle cx="640" cy="583" r="10"/><circle cx="758" cy="583" r="10"/></g>
    <path d="M147 566l356 4m-334 10 313 4" fill="none" stroke="url(#red-trail)" stroke-width="5"/>
    <path d="M469 560l359 2m-133 22 217 1" fill="none" stroke="url(#gold-trail)" stroke-width="3"/>`
  );
  return [distance,subject,near];
}

export function shibuya() {
  // First person from the upper end of the downward escalator. Glass and the city are on the left, landing and stairs on the right.
  const random=rng(19763);
  const buildings=Array.from({length:185},(_,i)=>{
    const row=Math.floor(i/23);
    const col=i%23;
    const y=round(41+row*60+random()*41);
    const x=round(-24+col*34+random()*24);
    const w=round((9+random()*22)*(1+row*.07));
    const h=round((6+random()**1.65*55)*(1+row*.11));
    const d=round(w*.4);
    const f=["#30475d","#52687a","#2c425c","#567b92","#385465"][i%5];
    return `<g transform="translate(${x} ${y})">
      <path d="M0 0h${w}v-${h}H0Z" fill="${f}"/>
      <path d="M${w} 0l${d} -${d*.6}v-${h}l-${d} ${d*.6}Z" fill="#203648"/>
      <path d="M0 -${h}h${w}l${d} -${d*.6}h-${w}Z" fill="#628398"/>
      <rect x="2" y="-${h-1}" width="${w-3}" height="${h-3}" fill="url(#lights)" opacity="${i%3===1 ?.47 :.81}"/>
    </g>`;
  }).join("");
  const distant = svg(
    linear("city",[[0,"#0c1524"],[.58,"#14293d"],[1,"#263e4e"]])+
    glow("street-halo","#8dd5fa",.61)+
    '<pattern id="lights" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 1h2v2H1zm4 1h2v1H5z" fill="#fce6a7"/><path d="M1 5h4v1H1z" fill="#89d9fb" opacity=".8"/></pattern>',
    `<path d="${frame}" fill="url(#city)"/>
    <g transform="translate(-82 125) skewY(-13) rotate(5 460 300)">
      <path d="M84 0l105 603m135-603 193 602m-522-161 728-334M0 511l739-276" stroke="#5498a9" stroke-width="11" opacity=".63" fill="none"/>
      ${buildings}
      <path d="M223 60l70 185 35 67 77 51 148 140M0 410l159-73 102-49 278-109m-338 447 79-206 59-150" stroke="#83c3ce" stroke-width="7" opacity=".69" fill="none"/>
      <path d="M0 417l160-73 101-49 278-111m-315 435 66-178 61-160" stroke="#e6dba9" stroke-width="1.8" opacity=".87" stroke-dasharray="6 4" fill="none"/>
      <ellipse cx="351" cy="384" rx="240" ry="219" fill="url(#street-halo)" opacity=".45"/>
    </g>
    <path d="M96 441l64-39h44v105l-65 35-43-13zm224-183 52-27 36 13v128l-49 22-39-12z" fill="#375368" opacity=".91"/>
    <path d="M99 447l39 10v80l-39-12zm46 10 56-43v85l-56 34zm180-191 35 10v107l-35-12zm39 10 40-26v118l-40 17z" fill="url(#lights)" opacity=".63"/>`
  );
  const lowerStair = "M787 223l173-9v259h-13z";
  const flight = "M641 207h84L960 562v38H326z";
  const strips = Array.from({length:19},(_,i)=>{
    const a=(i/19)**1.63;
    const b=((i+1)/19)**1.63;
    const y=round(209+391*a);
    const h=round(391*(b-a));
    return `<rect x="0" y="${y}" width="960" height="${h}" fill="url(#metal-step)"/>
    <rect x="0" y="${y}" width="960" height="${h}" fill="url(#grooves)"/>
    <path d="M0 ${y}h960" stroke="#e7d16e" stroke-width="${round(1.1+1.4*a)}"/>
    <path d="M0 ${round(y+h-1)}h960" stroke="#172737" stroke-width="${round(.7+.9*a)}"/>`;
  }).join("");
  const sideStairs = Array.from({length:19},(_,i)=>`M761 ${round(235+i*7+i*i*.35)}h205`).join(" ");
  const subject = svg(
    linear("landing",[[0,"#b9cfda"],[.53,"#8aa5b5"],[1,"#4b6481"]])+
    linear("warm-step",[[0,"#9a8172"],[.43,"#997a58"],[1,"#443e43"]])+
    linear("metal-step",[[0,"#4f6e85"],[.33,"#395b73"],[.8,"#2f4c64"],[1,"#24364a"]],'x2="0" y2="1"')+
    linear("blue-rail",[[0,"#eef3ec"],[.21,"#67bce9"],[.67,"#3a769f"],[1,"#263e60"]],'x2=".29" y2="1"')+
    '<pattern id="grooves" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 0v7m3-7v7" stroke="#8fa7ae" stroke-width=".5" opacity=".42"/></pattern>'+
    '<clipPath id="down"><path d="'+flight+'"/></clipPath><clipPath id="steps"><path d="'+lowerStair+'"/></clipPath>',
    `<path d="M557 62l403-19v213L757 234 677 192 585 177z" fill="url(#landing)"/>
    <path d="M554 68l406-19m-383 34 383 6m-356 15 356 26m-326-9 326 57m-283-39 283 78M611 65l99 133M695 57l105 153M774 55l105 171M849 50l94 188" fill="none" stroke="#4d6777" stroke-width="1.1" opacity=".48"/>
    <path d="M558 62l402-23v16L559 78z" fill="#5a7790" stroke="#aef4f3" stroke-width="2"/>
    <path d="M${lowerStair.slice(1)}" fill="url(#warm-step)"/>
    <path d="${sideStairs}" clip-path="url(#steps)" fill="none" stroke="#efd4a1" stroke-width="1.8" opacity=".69"/>
    <path d="M627 201h112L960 535v65H273Z" fill="#233852" stroke="#648998" stroke-width="3"/>
    <g clip-path="url(#down)">${strips}</g>
    <path d="M641 207 326 600m399-393 235 355" stroke="#dbc15d" stroke-width="4" fill="none"/>
    <path d="M0 494L639 209 655 206 244 600H0Z" fill="#324455" opacity=".52"/>
    <path d="M284 600L629 199h19L316 600zm447-401h20l209 302v39z" fill="url(#blue-rail)" stroke="#142438" stroke-width="7"/>
    <path d="M298 600L635 204m101 0L960 523" fill="none" stroke="#8cdbf4" stroke-width="3.2"/>
    <path d="M787 226l173 225m-180-226 180 238" stroke="#2a3b46" stroke-width="4" fill="none"/>
    <g transform="translate(720 342) scale(.86)">
      <path d="M-17 61h35l-1 33-7 25H0l-1-27-7 26h-10l3-29z" fill="#192935"/>
      <path d="M-27 7q23-17 47-1l18 43-7 5-11-19v31q-17 9-40 0V31l-18 16-6-8z" fill="#456181"/>
      <path d="M-23 11q9-7 19-6l13 61-17 4-14-4z" fill="#7892a6" opacity=".8"/>
      <path d="M-14 6q-11-16-2-31 10-10 24-2 13 10 8 31l7 15-18 8-25-7z" fill="#20272e"/>
    </g>`
  );
  const nearest=svg(
    linear("glass",[[0,"#a4e9fc",.07],[.27,"#5ebbe8",.11],[.65,"#275e79",.27],[1,"#94d5e7",.45]])+
    linear("structural",[[0,"#345875"],[.27,"#657a8c"],[.56,"#273e55"],[1,"#162437"]],'x2="1" y2=".36"')+
    glow("rail-reflection","#55c9fa",.72),
    `<path d="M0 369L630 190 642 205 294 600H0Z" fill="url(#glass)"/>
    <path d="M72 352l45 248M216 310l52 261m94-307 52 177m81-213 36 105m53-131 27 52" stroke="#7fa9b9" stroke-width="1.75" opacity=".63" fill="none"/>
    <path d="M0 435l638-233M0 471l635-263m-426 209 158-67m76-29 114-46" stroke="#a3e4ee" stroke-width="2.1" opacity=".49" fill="none"/>
    <path d="M581 0h31l133 187-24 5zM846 0h21l-67 267h-21zM526 89l434 43v18L529 106Z" fill="url(#structural)"/>
    <path d="M590 0l134 185m131-185-68 265M531 91l429 43" stroke="#97b9cb" stroke-width="2.6" opacity=".83" fill="none"/>
    <path d="M0 500l637-297-6 11L0 525Z" fill="#142139" opacity=".9"/>
    <path d="M0 496l637-295" fill="none" stroke="#73c8ee" opacity=".73" stroke-width="4"/>
    <ellipse cx="456" cy="415" rx="248" ry="112" fill="url(#rail-reflection)" opacity=".25"/>`
  );
  return [distant,subject,nearest];
}
