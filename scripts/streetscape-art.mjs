import { glow, linear, svg } from "./place-art.mjs";

const format = value => Number(value.toFixed(2));
const polygon = points => points.map(point=>point.map(format).join(",")).join(" ");
const layer = (defs, body, transform) => svg(defs, '<g transform="'+transform+'">'+body+'</g>');

export function akihabara() {
  // The fixed architectural anchors come from the street-facing Shunkosha photograph:
  // silver floor bands, a narrow louvered bay, and the yellow sign beside the screen.
  const crop="scale(.96) translate(0 -20)";
  const distance=layer(
    linear("day",[[0,"#c0d4da"],[.43,"#e5ece5"],[1,"#b6c1b7"]]),
    `<path d="M0 0h1000v667H0z" fill="url(#day)"/>
    <path d="M0 0h119L91 113 60 399 0 533Z" fill="#a5a095"/>
    <path d="M0 3l111 37m-111 8 108 40m-108 7 105 37m-105 7 99 36m-99 8 95 36" stroke="#7f8581" stroke-width="2" fill="none" opacity=".71"/>
    <path d="M708 190l72-3 6 39 29 8 9 308-84 3Z" fill="#9ea2a0"/>
    <path d="M730 207l42-5 4 27-42 6zm4 40 46-3 3 24-46 5zm4 50 49-5 2 24-46 6zm8 48 47-4 1 21-43 5Z" fill="#5f7178" opacity=".79"/>
    <path d="M732 423l56-10 22 115-49 20z" fill="#777b72"/>`,
    crop
  );
  const windowRows=[
    {top:[-53,-113],bottom:[110,50],left:108,right:598},
    {top:[124,58],bottom:[203,143],left:95,right:604},
    {top:[219,159],bottom:[296,259],left:80,right:610}
  ];
  const windowColors=["#8cb0b8","#607f90","#a6c0c0","#779aa5","#a1a6b7","#6e86a1","#8db6b8"];
  const glass=windowRows.map(({top,bottom,left,right},row)=>{
    const panels=Array.from({length:21},(_,i)=>{
      const a=i/21,b=(i+1)/21;
      const x0=left+(right-left)*a,x1=left+(right-left)*b;
      const bottomLeft=bottom[0]+(bottom[1]-bottom[0])*a,bottomRight=bottom[0]+(bottom[1]-bottom[0])*b;
      const topLeft=top[0]+(top[1]-top[0])*a,topRight=top[0]+(top[1]-top[0])*b;
      const tint=windowColors[(i*4+row*2)%windowColors.length];
      return `<polygon points="${polygon([[x0,topLeft],[x1,topRight],[x1+1,bottomRight],[x0-2,bottomLeft]])}" fill="${tint}" stroke="#dee1d9" stroke-width="2.4"/>
      <path d="M${format(x0+4)} ${format(bottomLeft-7)}l${format(x1-x0-7)} -1v-12l-${format(x1-x0-7)} 1Z" fill="#c3ccc0" opacity=".36"/>`;
    }).join("");
    return panels;
  }).join("");
  const nextBuilding="M1000 0H845l-92 174 18 312 69 44 160 51Z";
  const adPanels=[
    [885,34,1000,12,133,"#8b6a77"],[813,139,999,89,83,"#9b8791"],
    [790,240,964,171,115,"#647d90"],[845,336,1000,272,109,"#847677"],
    [787,397,1000,343,72,"#507c87"]
  ].map(([x,y,x2,y2,h,color])=>`<polygon points="${polygon([[x,y],[x2,y2],[x2,y2+h],[x,y+h*.65]])}" fill="${color}" stroke="#d8d2b9" stroke-opacity=".64" stroke-width="2"/>
    <path d="M${x+6} ${y+15}l${format((x2-x)*.53)} ${format((y2-y)*.53)}m-${format((x2-x)*.53)} ${format(-(y2-y)*.53+8)}l${format((x2-x)*.31)} ${format((y2-y)*.31)}" fill="none" stroke="#ddd5c4" stroke-width="2" opacity=".7"/>`).join("");
  const displays=Array.from({length:43},(_,i)=>{
    const x=62+i*11.7,y=527+(i*7%27)-i*.27;
    const palette=["#ae695e","#d6c1a0","#8ab0a8","#e4d4be","#536f89"];
    return '<path d="M'+format(x)+' '+format(y)+'h'+(i%3+4)+'v'+(i%5+5)+'h-'+(i%3+4)+'Z" fill="'+palette[(i*7)%palette.length]+'"/>';
  }).join("");
  const facade=layer(
    linear("silver",[[0,"#daddd4"],[.42,"#b5c1c2"],[.72,"#e6e5d7"],[1,"#9d9e91"]],'x2=".3" y2="1"')+
    linear("sign",[[0,"#f0ce56"],[.51,"#f3c23d"],[1,"#bf8728"]])+
    linear("interior",[[0,"#242f31"],[.28,"#6b6660"],[.63,"#a48162"],[1,"#5e5750"]],'x2=".28" y2="1"')+
    linear("ad",[[0,"#e88a79"],[.53,"#cc655b"],[1,"#a2556a"]])+
    glow("glass-light","#f1eee0",.62)+
    '<clipPath id="front"><path d="M121 0h477l13 286-537 45Z"/></clipPath>'+
    '<clipPath id="side"><path d="'+nextBuilding+'"/></clipPath>'+
    '<pattern id="vents" width="6" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-3)"><path d="M0 0h6v10H0Z" fill="#414c50"/><path d="M1 0v10M4 0v10" stroke="#b5bdb6" stroke-width=".8"/><path d="M0 8h6" stroke="#929b99" stroke-width=".6"/></pattern>'+
    '<pattern id="sign-ribs" width="6" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(6)"><path d="M1 0v7" stroke="#9f641d" stroke-opacity=".55"/><path d="M3 0v7" stroke="#ffe69b" stroke-opacity=".6"/></pattern>',
    `<path d="${nextBuilding}" fill="#797c7b" stroke="#929c96" stroke-width="2"/>
    <g clip-path="url(#side)">${adPanels}
      <path d="M758 176l242-129m-242 161 242-114m-241 182 241-94m-236 180 236-101m-233 167 233-77m-231 124 231-62m-200 109 200-40" fill="none" stroke="#535c63" stroke-width="8" opacity=".72"/>
      <path d="M841 25v473m64-490v509m50-513v549m-150-420v339" stroke="#bfc3b4" opacity=".53" stroke-width="3" fill="none"/>
      <path d="M770 467l230-71v18l-228 67Z" fill="#b88ea7"/>
      <path d="M805 499l195-55v105l-178-37Z" fill="url(#interior)"/>
      <path d="M862 482v45m46-58v80m49-94v95m-138-41 181-31" fill="none" stroke="#c9c8b9" stroke-width="3"/>
    </g>
    <path d="M121 0h479l12 449-574 30z" fill="url(#silver)" stroke="#727f7f" stroke-width="2"/>
    <g clip-path="url(#front)">${glass}
      <path d="M88 199L605 141m-533 160 540-41M105 112l499-62" fill="none" stroke="#dce0d8" stroke-width="17"/>
      <path d="M88 205l517-57m-533 162 540-44M107 118l496-64" fill="none" stroke="#a5adab" stroke-width="2.4" opacity=".86"/>
      <path d="M89 114l95-13-7 71-94 10Z" fill="#455f76" opacity=".94"/>
      <text x="98" y="144" transform="rotate(-7 98 144)" font-family="sans-serif" font-weight="850" font-size="15" fill="#e3eeeb">K-BOOKS</text>
      <path d="M108 237l61-6-8 48-60 4Z" fill="#54617a" opacity=".93"/>
      <text x="113" y="255" transform="rotate(-5 113 255)" font-family="sans-serif" font-size="10" font-weight="850" fill="#f4e488">BIG MAGIC</text>
      <path d="M192 220l128-14v58l-132 11Zm118-10 144-17 1 59-145 14Zm142-19 139-17 3 65-141 11Z" fill="#5f77a4" opacity=".76"/>
      <path d="M221 249q8-29 34-23 25-8 32 20l-13 14-35 3zM374 245q-11-27 11-37 26-9 42 23l-17 13Z" fill="#bac1bf" opacity=".59"/>
      <path d="M191 106l114-13v73l-120 10Zm198-22 121-17v72l-121 17Z" fill="#50869e" opacity=".78"/>
      <path d="M199 161l49-47 25 15-33 30Zm196-18 24-46 51-8-21 37Zm63 98 38-34 25 19-16 12Zm56-31 27-30 43 3-20 22Z" fill="#93b4ac" opacity=".72"/>
      <path d="M225 101v74m27-77v74m33-77v74m105-87 3 79m31-83 2 79m34-84 3 80m29-83 4 76m-164 59v60m31-64v61m31-64v60m34-64v61m34-65v61m37-65v61m36-66v62m34-65v62" fill="none" stroke="#dde4db" stroke-width="2.4" opacity=".79"/>
      <ellipse cx="450" cy="136" rx="287" ry="153" fill="url(#glass-light)"/>
    </g>
    <path d="M594 0h119l39 482-139 3Z" fill="url(#vents)" stroke="#b4bbb3" stroke-width="3"/>
    <path d="M609 117l116-1m-111 246 129-2M603 239l130-1m-117 196 131-2" fill="none" stroke="#d1d1c7" stroke-width="1.5" opacity=".8"/>
    <path d="M66 320l340-18-5 111-352 14Z" fill="url(#sign)" stroke="#966629" stroke-width="2"/>
    <path d="M66 320l340-18-5 111-352 14Z" fill="url(#sign-ribs)"/>
    <g transform="translate(55 380) skewY(-4)" font-family="sans-serif" font-weight="900">
      <text x="0" y="1" fill="#206082" font-size="20">世界の</text>
      <text x="64" y="1" fill="#8d3c24" font-size="35" stroke="#8d3c24" stroke-width="3">ラジオ会館</text>
      <text x="64" y="-2" fill="#d04d32" font-size="35">ラジオ会館</text>
      <text x="286" y="0" fill="#1c5c86" font-size="20">秋葉原</text>
    </g>
    <path d="M406 302l199-17 5 126-209 10Z" fill="url(#silver)" stroke="#a3a8a4" stroke-width="1.5"/>
    <path d="M415 309l180-15 3 99-185 12Z" fill="url(#ad)" stroke="#535f62" stroke-width="3"/>
    <g fill="#f7e2c8" opacity=".87">
      <path d="M430 360q8-22 4-39l11 8 12-11 2 19q14 8 9 21l-8-1-15 10zM483 321l9 8 8-8 4 15 13 12-25 4-10 9-5-12zM550 335q-13-16-1-30l7 9 10-7 5 12 12 8-10 17-13-5-14 6z"/>
      <path d="M469 381q-11-18 4-28l19 16-6 18zM522 373l-10-14 11-5 9 9 14-6 4 14-10 12-19 1zM566 376l-2-17 10-5 14 10-3 17-12-4z"/>
    </g>
    <path d="M48 427l564-20-9 40-563 27Z" fill="#c2c5bd" stroke="#9da69f" stroke-width="2"/>
    <path d="M57 472l534-27 9 118-551 17z" fill="url(#interior)"/>
    <path d="M66 487l179-10-7 78-181 15zm203-10 136-9 1 88-144 2zm164-10 147-8 5 86-158 12z" fill="#626b60" stroke="#c3c4ae" stroke-width="2.5"/>
    ${displays}
    <path d="M66 493l165-6m-173 17 163-9m65-10 103-5m48-9 133-4m-503 28 6 64m68-73-4 68m74-73-3 69m61-76-1 78m51-83v81m50-82 3 78m59-86 2 81m61-87 4 84m-480-28 539-19" fill="none" stroke="#daccaa" stroke-width="2.7"/>
    <text x="103" y="526" transform="rotate(-3 103 526)" font-family="sans-serif" font-weight="850" font-size="24" fill="#f3a252">The AKiBA</text>
    <path d="M320 441l85-5v27l-85 5z" fill="#dcd4c4"/>
    <text x="328" y="451" font-family="sans-serif" font-size="7.2" font-weight="850" fill="#873e39"><tspan x="328">AKIHABARA</tspan><tspan x="328" dy="9">RADIOKAIKAN</tspan></text>
    <path d="M600 484l148-6 13 84-160 2z" fill="#4c554e" stroke="#afb1a4" stroke-width="2.3"/>
    <path d="M613 499l134-5 3 24-135 3z" fill="#d4be70"/>
    <path d="M637 494v14m18-14v13m24-14v14m24-15v14m24-13v10" fill="none" stroke="#e4d5bb" stroke-width="4"/>`,
    crop
  );
  const walkers=[[124,573,.84,"#465159"],[229,547,.74,"#8a7f75"],[357,551,.59,"#576b6b"],[565,616,1.1,"#627987"],[644,582,.86,"#756665"],[679,574,.8,"#425659"]];
  const people=walkers.map(([x,y,s,coat])=>`<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="5" cy="13" rx="22" ry="4" fill="#1d292a" opacity=".25"/>
    <path d="M-10-19H9l-2 12 12 18-6 3L0-3l-8 13-6-1 5-13Z" fill="#303940"/>
    <path d="M-8-43q9-6 17 2l6 21-6 3-3-9 1 12-21-2 1-16-4 11-6-3z" fill="${coat}"/>
    <path d="M-3-45q-10-3-8-10 2-9 9-8 8 1 8 9z" fill="#343d41"/>
  </g>`).join("");
  const foreground=layer(
    linear("paving",[[0,"#8f9287"],[.38,"#b1b3a7"],[1,"#848c85"]])+
    linear("pole",[[0,"#858d80"],[.47,"#bac0b0"],[1,"#677472"]],'x2="1" y2="0"'),
    `<path d="M0 574l749-23 251 54v62H0Z" fill="url(#paving)"/>
    <path d="M0 608l1000 48m-1000-31 1000 42M23 668l172-79m93 78 90-89m79 89 62-101m81 101 20-107m127 107-19-112m112 112-51-101m130 101-65-81M0 586l781-23" fill="none" stroke="#646f68" stroke-width="1.3" opacity=".61"/>
    <path d="M584 563q91-12 184-5l43 25-223 5-29-9z" fill="#4c6352"/>
    <path d="M50 565l139-11 21 28-168 1z" fill="#7c8f84" opacity=".53"/>
    <path d="M276 606l14-278 16-3-7 278Z" fill="url(#pole)" stroke="#778277" stroke-width="2"/>
    <path d="M276 610h23m89-6h22" fill="none" stroke="#515c58" stroke-width="4"/>
    ${people}`,
    crop
  );
  return [distance,facade,foreground];
}

export function shibuya() {
  // The night reference looks down from the upper entrance. The escalator meets
  // the tiled deck at the right, with the city below and beyond the glass at left.
  const crop="scale(.9375) translate(0 -19)";
  const mix=([ax,ay],[bx,by],t)=>[ax+(bx-ax)*t,ay+(by-ay)*t];
  const poly=(points,fill,extra="")=>'<polygon points="'+polygon(points)+'" fill="'+fill+'" '+extra+'/>';
  const lights=["#7299a9","#9ac1ce","#cae4e7","#e1c191","#537689","#6dadb5"];
  const buildings=[
    [9,98,29,8,-13,11,15,58,5,6],[45,144,36,-2,-18,16,15,74,6,9],
    [106,114,63,18,-28,25,33,109,8,12],[171,64,57,-12,15,17,21,108,8,16],
    [221,118,45,-10,-9,13,20,64,7,7],[251,103,43,5,3,21,24,96,6,10],
    [340,51,54,2,2,17,13,120,7,15],[401,22,54,10,9,25,6,133,7,19],
    [453,102,68,10,-16,41,6,102,9,9],[522,82,35,8,-12,20,-7,109,4,10],
    [13,245,54,1,-28,27,27,81,6,10],[62,235,69,6,-41,34,29,113,8,12],
    [141,203,28,8,-18,16,24,83,5,9],[181,218,83,27,-34,33,37,88,10,10],
    [279,160,49,14,-18,19,30,95,7,10],[330,207,54,7,-33,17,27,90,7,8],
    [384,163,41,-8,23,27,20,106,5,10],[472,209,72,-22,24,25,-7,103,10,11],
    [523,142,64,-17,17,18,-4,105,8,15],
    [141,322,70,30,-33,31,54,141,11,19],[218,306,77,-30,16,17,31,111,9,12],
    [286,358,56,-17,20,39,28,104,6,10],[385,296,62,-23,27,33,11,115,8,12],
    [476,325,58,-29,25,23,-4,95,9,11],
    [28,321,129,37,-42,36,52,150,17,19],[76,520,56,-25,-37,21,41,98,8,10],
    [164,520,71,-32,-34,22,35,104,10,9],[268,450,69,-30,35,45,23,111,8,10],
    [350,413,59,-22,29,29,13,104,7,10],[431,405,74,-31,16,18,3,85,8,11]
  ];
  const streetGrid=buildings.map(([x,y,w,rise,dx,dy,dropX,dropY,cols,rows],i)=>{
    const a=[x,y],b=[x+w,y+rise],c=[b[0]+dx,b[1]+dy],d=[x+dx,y+dy];
    const bottom=p=>[p[0]+dropX,p[1]+dropY];
    const roof=i%5===0?"#385165":i%3===0?"#233d53":"#142738";
    const windows=(start,end,opacity)=>Array.from({length:rows},(_,row)=>Array.from({length:cols},(_,col)=>{
      const n=(i*53+row*91+col*19+row*col*7)%43;
      if(n>25) return "";
      const top=mix(start,end,(col+.21)/cols),right=mix(start,end,(col+.76)/cols);
      const height=(row+.32)/rows,depth=(n%4===0?.53:.24)/rows;
      const p=mix(top,bottom(top),height),q=mix(right,bottom(right),height);
      return poly([p,q,mix(right,bottom(right),height+depth),mix(top,bottom(top),height+depth)],lights[n%lights.length],'opacity="'+opacity+'"');
    }).join("")).join("");
    return poly([a,b,c,d],roof,'stroke="#7393a5" stroke-width=".65"')+
      poly([a,b,bottom(b),bottom(a)],i%4===0?"url(#masonry)":"url(#office)")+
      poly([b,c,bottom(c),bottom(b)],"url(#sides)")+
      windows(a,b,.82)+windows(b,c,.43);
  }).join("");
  const distance=layer(
    linear("night",[[0,"#081420"],[.42,"#132c40"],[1,"#35586b"]])+
    linear("masonry",[[0,"#405e70"],[.65,"#739391"],[1,"#324858"]])+
    linear("office",[[0,"#31485e"],[.53,"#446477"],[1,"#1e3345"]])+
    linear("sides",[[0,"#1e3549"],[.58,"#32495c"],[1,"#152637"]])+
    glow("streets-blue","#90d9fa",.59)+glow("streets-gold","#ffd699",.3),
    `<path d="M0 0H1024V683H0Z" fill="url(#night)"/>
    <path d="M171 687q146-166 330-279 54-48 38-137L387 0M465 485 227 100 124 27M49 597l274-140q94-52 206-60M112 401 0 345M325 461l133 151" fill="none" stroke="#66828e" stroke-width="17"/>
    <path d="M148 687q189-184 346-279 51-48 35-137L382 0M329 461 229 98 124 27M49 597l274-140q94-52 206-60" fill="none" stroke="#e7d1a6" stroke-width="2.2" stroke-dasharray="7 5" opacity=".78"/>
    ${streetGrid}
    <g fill="#bacdde">
      <path d="M230 294l44-11 5 11-46 12Z" fill="#95b9cc"/><path d="M267 313l29-8 8 26-28 9Z" fill="#c7e5e8"/>
      <path d="M376 366l50-16 2 13-48 18Z" fill="#d5a7a4"/><path d="M407 273l34-6 3 14-33 7Z" fill="#d7e7e6"/>
      <path d="M308 438l14-3 11 32-15 4Z" fill="#a8d7dd"/><path d="M334 436l46-17 2 12-43 17Z"/>
      <path d="M178 544l22-17 8 12-23 20Zm8 20 23-19 6 11-25 19Z" fill="#f7ba8f"/>
      <path d="M452 312l27-13 1 13-27 12Z" fill="#8cddde"/><path d="M483 239l49-13 1 13-48 15Z" fill="#b0dbd7"/>
    </g>
    <ellipse cx="393" cy="360" rx="271" ry="226" fill="url(#streets-blue)"/>
    <ellipse cx="183" cy="550" rx="139" ry="133" fill="url(#streets-gold)"/>`,
    crop
  );

  const farLeft=[692,268],farRight=[774,283],nearLeft=[417,720],nearRight=[1128,817];
  const left=t=>mix(farLeft,nearLeft,t);
  const right=t=>mix(farRight,nearRight,t);
  const stepCount=24;
  const steps=Array.from({length:stepCount},(_,i)=>{
    // Projection compresses identical treads toward the landing.
    const a=(i/stepCount)**1.77,b=((i+1)/stepCount)**1.77;
    const lip=a+(b-a)*.69;
    const backLeft=left(a),backRight=right(a),lipLeft=left(lip),lipRight=right(lip);
    const frontLeft=left(b),frontRight=right(b);
    return poly([backLeft,backRight,lipRight,lipLeft],"url(#tread)")+
      poly([lipLeft,lipRight,frontRight,frontLeft],"url(#riser)")+
      '<polyline points="'+polygon([backLeft,lipLeft,lipRight,backRight])+'" fill="none" stroke="#e8d278" stroke-width="'+format(1.1+3.8*b)+'" opacity=".95"/>'+
      '<polyline points="'+polygon([frontLeft,frontRight])+'" fill="none" stroke="#a0dae9" stroke-width="'+format(.35+1.12*b)+'" opacity=".71"/>';
  }).join("");
  const secondarySteps=Array.from({length:13},(_,i)=>{
    const t=(i/13)**1.36;
    const left=mix([827,290],[932,448],t),right=mix([1018,323],[1116,519],t);
    return '<path d="M'+polygon([left,right])+'" stroke="#e7b783" stroke-width="'+format(1+t*2)+'" opacity=".69"/>';
  }).join("");
  const ramp=layer(
    linear("deck",[[0,"#96abb8"],[.44,"#617c8e"],[1,"#d0d4c6"]])+
    linear("amber-steps",[[0,"#cc9c68"],[.32,"#74523b"],[1,"#34292c"]])+
    linear("tread",[[0,"#83acb7"],[.28,"#628fa1"],[.67,"#497993"],[1,"#254b64"]])+
    linear("riser",[[0,"#152b3d"],[.47,"#203e55"],[1,"#34617a"]])+
    linear("left-glass",[[0,"#80bed3",.21],[.38,"#4b798c",.06],[1,"#9ed6f0",.28]])+
    `<pattern id="grooves" width="3.2" height="18" patternUnits="userSpaceOnUse"><path d="M.4 0v18" stroke="#163a50" stroke-width=".6" opacity=".59"/></pattern>
    <clipPath id="belt"><polygon points="${polygon([farLeft,farRight,nearRight,nearLeft])}"/></clipPath>
    <clipPath id="side-stairs"><path d="M825 281l204 34 16 194-102-54Z"/></clipPath>`,
    `<path d="M538 63l203-9 283 38 13 253-222-22-186-42-90-103Z" fill="url(#deck)"/>
    <path d="M555 76l191-2 278 32m-497 4 198 5 299 45M545 147l243 27 236 44M576 195l248 40 200 44M610 251l414 80M605 68l-25 133m113-135-37 213m134-196-35 220m131-210-33 227m117-209-15 218" fill="none" stroke="#2f5364" stroke-width="1.05" opacity=".57"/>
    <path d="M554 63l169-12 301 38v7L722 61l-168 8Z" fill="#e2dbab"/>
    <path d="M691 248l84 16 7 25-19 15-81-23Z" fill="#614e3e" stroke="#192a34" stroke-width="2"/>
    <path d="M825 281l204 34 16 194-102-54Z" fill="url(#amber-steps)"/>
    <g clip-path="url(#side-stairs)">${secondarySteps}</g>
    <path d="M829 286l102 163m74-174 27 45m-3 5-17-88" fill="none" stroke="#293b45" stroke-width="4"/>
    <path d="M837 291l184 34m-168-32 174 35" fill="none" stroke="#d5ac79" stroke-width="1.8"/>
    <path d="M0 0h294l126 492-141 191H0Z" fill="url(#left-glass)"/>
    <path d="M309 0l117 524m84-524-22 438M176 625 704 282M0 510 469 320" fill="none" stroke="#8ac2d6" stroke-width="2" opacity=".31"/>
    <path d="M405 0l56 543M524 0l-10 426" fill="none" stroke="#122b39" stroke-width="4" opacity=".85"/>
    <path d="M222 683l452-403 22-16-13 52-314 367Z" fill="url(#left-glass)"/>
    <path d="M308 596 661 318M377 528 644 316M304 683l197-214m-69 136 58-114" fill="none" stroke="#4083a0" stroke-width="1.55" opacity=".7"/>
    ${poly([farLeft,farRight,nearRight,nearLeft],"#386780")}
    ${steps}
    <path d="M390 246h755v480H390Z" fill="url(#grooves)" clip-path="url(#belt)" opacity=".37"/>
    <path d="M692 268l82 15 5 6-93-16Z" fill="#d0b779" stroke="#917752" stroke-width="1.4"/>
    <path d="M683 271l13 3-246 409H391Z" fill="#82aab8" opacity=".5"/>
    <path d="M774 283l11 4 270 396h-26Z" fill="#acc4c7" opacity=".52"/>`,
    crop
  );
  const foreground=layer(
    linear("rail-steel",[[0,"#152f42"],[.52,"#699db5"],[.79,"#2c516a"],[1,"#142d42"]])+
    linear("beam-steel",[[0,"#a1b6ba"],[.25,"#496579"],[.6,"#193549"],[1,"#182d40"]],'x2="1" y2="0"')+
    linear("handrail",[[0,"#16212a"],[.68,"#13202c"],[1,"#070f19"]])+
    glow("glass-lights","#89d1ff",.19),
    `<path d="M550 142 962 179l9-9-310-36-95-4Z" fill="#142735"/>
    <path d="M637 0h28l55 159-6 32-11-5Z" fill="url(#beam-steel)"/>
    <path d="M637 0l61 180 16 11" fill="none" stroke="#9baebe" stroke-width="2" opacity=".68"/>
    <path d="M720 154l16 2-11 72-16-3Z" fill="#183143"/>
    <path d="M724 224l-23 2-8-7 25-1Z" fill="#57656a"/>
    <path d="M697 97l14-4 309 53 4 9-91-5Z" fill="#09151f"/>
    <path d="M851 123l24 3-31 175-21-6Z" fill="url(#beam-steel)"/>
    <path d="M867 131l-34 153" fill="none" stroke="#7ba7b7" stroke-width="2" opacity=".66"/>
    <path d="M976 0l-34 116-1 170m23-175 46 51m-67 61 81 22m-47 25 47-34" fill="none" stroke="#203646" stroke-width="3.4"/>
    <path d="M0 681l654-410q19-17 26-12l6 9L320 683Z" fill="#102233" opacity=".22"/>
    <path d="M220 683v-16l434-407q22-24 35-8l6 17L410 683Z" fill="url(#rail-steel)"/>
    <path d="M218 683l438-426q22-22 37-6l1 14q-13-8-28 9L313 683Z" fill="url(#handrail)"/>
    <path d="M231 683 660 261q21-20 32-7M330 681l350-409" fill="none" stroke="#afdded" stroke-width="1.65" opacity=".75"/>
    <path d="M770 278q10-22 25-12l230 381v39h-11Z" fill="url(#rail-steel)"/>
    <path d="M770 278q16-16 25-8l229 351v23L788 283q-9-10-15 4Z" fill="url(#handrail)"/>
    <path d="M776 272q8-8 17-2l232 359" fill="none" stroke="#a9cad5" stroke-width="1.8"/>
    <path d="M1024 337l-48 130 46 89Z" fill="url(#beam-steel)"/>
    <ellipse cx="484" cy="290" rx="136" ry="202" fill="url(#glass-lights)"/>`,
    crop
  );
  return [distance,ramp,foreground];
}
