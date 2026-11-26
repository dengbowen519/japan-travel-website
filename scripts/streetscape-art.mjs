import { glow, linear, svg } from "./place-art.mjs";

const format = value => Number(value.toFixed(2));
const polygon = points => points.map(point=>point.map(format).join(",")).join(" ");
const layer = (defs, body, transform) => svg(defs, '<g transform="'+transform+'">'+body+'</g>');

function grain(id, frequency, alpha) {
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="3" seed="12"/>
    <feColorMatrix type="matrix" values="0 0 0 0 .16 0 0 0 0 .18 0 0 0 0 .19 0 .34 .4 .26 0"/>
    <feComponentTransfer><feFuncA type="linear" slope="${alpha}"/></feComponentTransfer>
  </filter>`;
}

export function akihabara() {
  // Frontal Chiyoda Tourism Association photograph, projected at 60% scale.
  // The neighboring storefront appears at the very left; the right grilles
  // belong to Radio Kaikan itself. All vertical mullions stay plumb.
  const canopy="M69 224H582V244H69Z";
  const signFace="M70 83H582V224H70Z";
  const shopGlass="M164 273H416V397H164ZM420 288H575V398H420ZM580 278H782V398H580Z";
  const signText=[
    [72,160,28,"世界の","#2095cd","#163a57",90],
    [169,175,56,"ラジオ会館","#ee5944","#6a2d27",311],
    [486,160,28,"秋葉原","#2196d0","#153952",91]
  ];
  // Raised letters share one light source. The cast shadow falls down and right.
  const letters=(mode)=>signText.map(([x,y,size,label,face,edge,length])=>{
    const fill=mode==="mask"?"white":mode==="face"?face:edge;
    return `<text x="${x}" y="${y}" font-size="${size}" textLength="${length}" lengthAdjust="spacingAndGlyphs" fill="${fill}">${label}</text>`;
  }).join("");
  const shelfColors=["#b37a4d","#b8c596","#dbb496","#cad3ca","#678a93","#ac8c89"];
  const shelves=Array.from({length:5},(_,s)=>Array.from({length:57},(_,i)=>{
    const x=158+i*4.5,y=303+s*17+(i*3%6);
    return '<rect x="'+x+'" y="'+y+'" width="'+(2+i%3)+'" height="'+(5+i%8)+'" fill="'+shelfColors[(i*11+s)%6]+'"/>';
  }).join("")).join("");
  const indoorLamps=Array.from({length:8},(_,i)=>{
    const d=i*3.4;
    return '<path d="M'+(421+d)+' '+(294+d*.67)+'H'+(567-d)+'" stroke="#fff1cd" stroke-width="'+(1.8-i*.15)+'" opacity=".76"/>';
  }).join("");
  const distance=svg(
    linear("pavement",[[0,"#9e9d92"],[.65,"#c1beb0"],[.8,"#9ea39f"],[1,"#686f72"]])+
    linear("facade",[[0,"#e8e1d3"],[.43,"#a9ada5"],[1,"#8d938b"]])+
    linear("sidebar",[[0,"#969e95"],[1,"#4e676a"]],'x2="1" y2="0"')+
    linear("pavement-shadow",[[0,"#2d3c42",.49],[.53,"#38414a",.2],[1,"#2f3a44",0]],'x2=".16" y2="1"')+
    glow("plaza-light","#fff0cc",.35)+grain("plaza-grain",".25 .42",.23)+
    '<pattern id="street-pavers" width="35" height="16" patternUnits="userSpaceOnUse" patternTransform="skewX(-27)"><path d="M0 0H35M0 8H35M4 0V8M22 8v8" stroke="#d2d1c3" stroke-width=".8" opacity=".6"/></pattern>'+
    '<pattern id="plaza-pavers" width="21" height="8" patternUnits="userSpaceOnUse" patternTransform="skewX(-20)"><path d="M0 0h21M0 4h21M5 0v4m11 0v4" stroke="#7b847d" stroke-width=".6" opacity=".54"/></pattern>',
    `<rect width="960" height="600" fill="url(#pavement)"/>
    <rect width="960" height="400" fill="url(#facade)"/>
    <path d="M0 0 69 50V397H0Z" fill="url(#sidebar)"/>
    <path d="M0 29 69 71V98L0 59ZM0 103l69 37v30L0 133ZM0 196l69 20v22L0 226Z" fill="#5c7275"/>
    <path d="M10 40v22m20-8v19m21-6v21m-43 20v31m24-19v29m21-14v27" fill="none" stroke="#d3d6c9" stroke-width="2"/>
    <path d="M0 155l59 29v37L0 207Z" fill="#ad534b"/>
    <text x="6" y="191" transform="rotate(16 6 191)" fill="#f3e7d0" font-family="sans-serif" font-size="12">フィギュア</text>
    <path d="M0 273l60 17v31H0Z" fill="#cf9d4d"/>
    <path d="M0 316h55v82H0Z" fill="#3a413b"/>
    <path d="M0 421H960V475H0Z" fill="#b9bcb2"/>
    <path d="M0 414h960v60H0Z" fill="url(#plaza-pavers)"/>
    <ellipse cx="432" cy="446" rx="580" ry="112" fill="url(#plaza-light)"/>
    <path d="M0 389H960v8l-130 20-385 10-197 13L0 430Z" fill="url(#pavement-shadow)"/>
    <path d="M0 396h960v204H0Z" filter="url(#plaza-grain)" opacity=".66"/>
    <path d="M0 477h960v123H0Z" fill="url(#street-pavers)"/>
    <path d="M0 473h960m-960 6h960m-767-61-55 56m245-52-26 52m212-51 35 51m186-50 64 50" fill="none" stroke="#777c73" stroke-width="4" opacity=".68"/>`
  );
  const facade=svg(
    linear("yellow",[[0,"#a07821"],[.19,"#eeba36"],[.49,"#ffe269"],[.76,"#e7ab27"],[1,"#926921"]],'x2="1" y2=".65"')+
    linear("enamel",[[0,"#fff2cc",.54],[.24,"#ffe5b2",.2],[.5,"#ff993c",0],[1,"#4e2524",.33]])+
    linear("cornice",[[0,"#867f6e"],[.1,"#e9e7dc"],[.33,"#c9cdc3"],[.76,"#dbd7c7"],[1,"#6e786f"]],'x2="0" y2="1"')+
    linear("screen",[[0,"#e7ac85"],[.49,"#c78e8e"],[1,"#495c79"]],'x2="1" y2="1"')+
    linear("store-glass",[[0,"#526666"],[.29,"#263f3f"],[.57,"#72533a"],[1,"#413732"]])+
    linear("window-reflection",[[0,"#e0e9d9",0],[.24,"#d8eee8",.46],[.3,"#f0e8d0",.11],[.65,"#8eadae",0],[.89,"#b2d4cf",.28],[1,"#cededa",0]],'x2=".74" y2=".4"')+
    linear("concourse",[[0,"#5f5f4f"],[.28,"#181f1f"],[.79,"#141d20"],[1,"#72695a"]])+
    linear("soffit",[[0,"#323839"],[.2,"#4d4e45"],[.75,"#746e5e"],[1,"#aca792"]])+
    linear("upper-glass",[[0,"#b3ceca"],[.52,"#6c909b"],[1,"#444c63"]])+
    glow("interior-light","#ffe5a6",.84)+glow("sun-on-panel","#fff0ae",.7)+grain("wall-grain",".29 .37",.21)+
    '<filter id="sign-shadow" x="-15%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation="2.6"/></filter>'+
    '<mask id="sign-letters" maskUnits="userSpaceOnUse" x="68" y="82" width="516" height="144"><g font-family="sans-serif" font-weight="900">'+letters("mask")+'</g></mask>'+
    '<clipPath id="store-windows"><path d="'+shopGlass+'"/></clipPath>'+
    '<clipPath id="sign"><path d="'+signFace+'"/></clipPath>'+
    '<pattern id="ribs" width="7" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h2.7v4H0z" fill="#57361b" opacity=".52"/><path d="M3 0h2.4v4H3z" fill="#ffe39b" opacity=".82"/><path d="M6.3 0v4" stroke="#d68428" opacity=".65" stroke-width=".8"/></pattern>'+
    '<pattern id="grilles" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0v6" stroke="#747c78" stroke-width="1.8"/><path d="M2 0v6" stroke="#e3e1d5" stroke-width="2"/></pattern>',
    `<rect x="70" width="755" height="51" fill="url(#upper-glass)"/>
    <path d="M75 1h87v44H75zm97 2h76v42h-76zm86 0h143v42H258zm158 1h383v43H416Z" fill="#c8cdbe"/>
    <path d="M82 6h72v31H82zm95 0h66v34h-66z" fill="#456780"/>
    <text x="91" y="18" fill="#e8e8cf" font-family="sans-serif" font-size="11" font-weight="800">JUNGLE</text>
    <text x="180" y="19" fill="#f2ecd6" font-family="sans-serif" font-size="10" font-weight="800">HOBBY STATION</text>
    <path d="M283 34q64-60 139-19t116 6q63 31 133-6 59-16 104 4" stroke="#f1e2ca" stroke-width="17" fill="none" opacity=".7"/>
    <path d="M70 51h759v31H70Z" fill="url(#cornice)"/>
    <path d="M70 54h757M338 53v27m120-27v27m105-27v27m122-27v27" fill="none" stroke="#fff8e4" stroke-width="1.15" opacity=".65"/>
    <rect x="829" width="131" height="306" fill="#b4b6ac"/>
    <path d="M832 52h128v56H832zm0 170h128v78H832Z" fill="url(#grilles)"/>
    <path d="M829 109h131m-131 112h131" fill="none" stroke="#f0efe3" stroke-width="3"/>
    <path d="${canopy}" fill="url(#soffit)"/>
    <path d="${signFace}" fill="url(#yellow)" stroke="#786b46" stroke-width="2"/>
    <path d="${signFace}" fill="url(#ribs)"/>
    <g clip-path="url(#sign)">
      <ellipse cx="269" cy="112" rx="289" ry="82" fill="url(#sun-on-panel)"/>
      <path d="${signFace}" filter="url(#wall-grain)"/>
      <path d="M70 83h512v3H70Z" fill="#694e22" opacity=".74"/>
      <path d="M73 222h508v2H73Z" fill="#fff0a6" opacity=".76"/>
    </g>
    <g font-family="sans-serif" font-weight="900">
      <g transform="translate(5 8)" opacity=".78" filter="url(#sign-shadow)">${letters("edge")}</g>
      <g transform="translate(2.3 3.3)" stroke="#753a2c" stroke-width=".8">${letters("edge")}</g>
      ${letters("face")}
      <path d="${signFace}" fill="url(#enamel)" mask="url(#sign-letters)"/>
    </g>
    <ellipse cx="277" cy="119" rx="6" ry="7" fill="#3b9a65"/><ellipse cx="287" cy="117" rx="6" ry="7" fill="#5ab478"/>
    <rect x="583" y="82" width="245" height="159" fill="url(#cornice)"/>
    <rect x="594" y="88" width="222" height="124" fill="#222c30" stroke="#697571" stroke-width="2"/>
    <rect x="595" y="104" width="220" height="91" fill="url(#screen)"/>
    <path d="M597 189l49-52 22 30 31-44 28 35 51-43 37 39v41H594Z" fill="#f2cfab" opacity=".65"/>
    <path d="M600 189q44-24 81-18t82-2l53 14v13H597Z" fill="#744e61" opacity=".63"/>
    <path d="M595 104h220v91H595Z" fill="url(#window-reflection)" opacity=".41"/>
    <rect x="164" y="273" width="252" height="124" fill="url(#store-glass)" stroke="#c8c4ae" stroke-width="2"/>
    <rect x="116" y="242" width="44" height="157" fill="#bec3b6"/>
    <path d="M125 251h26v138h-26Z" fill="#5a6d74" stroke="#e0dfce" stroke-width="2"/>
    <path d="M126 268h23m-23 23h23m-23 23h23m-23 23h23m-23 23h23" stroke="#d1d8c8" stroke-width="1.8"/>
    <path d="M416 241h163v157H417Z" fill="#a7aca2"/>
    <path d="M420 288h155v110H420Z" fill="url(#concourse)"/>
    ${indoorLamps}
    <path d="M420 288h154v109m-154 0V288m45 3v103m70-103v104m-113-74h43m72 0h37" fill="none" stroke="#bfc2b5" stroke-width="2.3"/>
    <text x="446" y="260" font-family="sans-serif" font-weight="850" font-size="13" fill="#833e37"><tspan x="446">AKIHABARA</tspan><tspan x="446" dy="12">RADIOKAIKAN</tspan></text>
    ${shelves}
    <path d="M165 281h251m-245 14h245m-245 41h245m-244 20h244m-244 18h244m-204-88v112m53-112v111m55-111v111m46-111v111" fill="none" stroke="#d8cab2" stroke-width="2.5"/>
    <ellipse cx="289" cy="288" rx="122" ry="44" fill="url(#interior-light)"/>
    <text x="229" y="323" font-family="sans-serif" font-weight="850" font-size="27" letter-spacing="1.4" fill="#e2a360">The AKiBA</text>
    <path d="M580 278h202v120H580Z" fill="#586b60" stroke="#d2d2bc" stroke-width="2"/>
    <path d="M595 273l46-22h161l-29 30H584Z" fill="#93a89f" fill-opacity=".64" stroke="#d5ddce" stroke-width="2"/>
    <path d="M601 289h49v104h-49Zm56 6h58v99h-58Z" fill="#b47e6d"/>
    <path d="M606 299h34v5h-34m0 62h30v7h-30m58-42h39v4h-39m0 31h39v5h-39m-6 11h44v5h-44" stroke="#ded2b6" stroke-width="3" fill="none"/>
    <path d="M649 276v119m68-121v123m59-102v101" fill="none" stroke="#c3c8ba" stroke-width="2.3"/>
    <path d="M825 300h135v97H825Z" fill="#464b43"/>
    <path d="M832 305h128v35H832Z" fill="#d3a43c"/>
    <path d="M844 356h116v35H844Z" fill="#b9bda6"/>
    <g clip-path="url(#store-windows)">
      <ellipse cx="279" cy="278" rx="179" ry="77" fill="url(#interior-light)"/>
      <ellipse cx="660" cy="286" rx="78" ry="66" fill="url(#interior-light)" opacity=".51"/>
      <path d="${shopGlass}" fill="url(#window-reflection)" opacity=".64"/>
      <path d="M178 388l110-124h12L189 401Zm240-7 95-124h11l-104 140Zm212 15 103-129h21l-103 129Z" fill="#c1dcd2" opacity=".13"/>
    </g>
    <path d="M799 395q35-13 161-8v22H798Z" fill="#394f39"/>
    <path d="M57 397h771" stroke="#474b43" stroke-width="3" opacity=".47"/>`
  );
  const people=[
    [35,422,.74,"#577d80","#293945","walk"],[94,434,.84,"#424b58","#383d42","walk"],
    [190,472,1.22,"#877662","#34363a","stop"],[438,417,.67,"#484f53","#38454a","stop"],
    [518,412,.72,"#7a8894","#4f5d66","walk"],[574,412,.66,"#333d47","#474d55","stop"],
    [643,410,.76,"#a29478","#667680","walk"],[668,445,1.06,"#363a42","#333a43","walk"]
  ].map(([x,y,s,coat,trousers,pose],i)=>{
    const legs=pose==="walk"?"M-7-24H7l4 9 12 12-6 3L0-13-9 0l-6-1 4-15Z":"M-7-24H7l4 22-6 2-5-17L-3 0h-6z";
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="4" cy="1" rx="16" ry="3" fill="#30372e" opacity=".27"/>
      <path d="${legs}" fill="${trousers}"/>
      <path d="M-6-47q7-4 14 0l6 19-4 2-3-11 2 14-17 1 1-15-6 12-4-2Z" fill="${coat}"/>
      <path d="M-4-48q-5-4-3-9 3-6 9-5 6 1 6 8l-3 5Z" fill="#c1a58b"/>
      <path d="M-7-53q-2-7 6-9 8-1 9 8l-7-2-4 3Z" fill="${i%2?"#373638":"#49443e"}"/>
    </g>`;
  }).join("");
  const near=svg(
    linear("front-post",[[0,"#555f59"],[.22,"#7b8278"],[.37,"#e2ddc7"],[.47,"#a3a89d"],[.8,"#737e79"],[1,"#343e3b"]],'x2="1" y2="0"')+
    linear("post-shadow",[[0,"#1d3035",.5],[.45,"#29404a",.31],[1,"#2f4245",0]],'x2="1" y2=".3"'),
    `<path d="M770 459h26l110 39-32 2Z" fill="url(#post-shadow)"/>
    <path d="M764 454h39l8 13h-54Z" fill="#555b55"/>
    <path d="M770 51h27v405h-27Z" fill="url(#front-post)"/>
    <path d="M769 49h34v140h-34Z" fill="#858e85" stroke="#6f786e" stroke-width="2"/>
    <path d="M773 53h9v130h-9m12-130h9v130h-9" fill="#b1b6a9"/>
    <path d="M76 423h10v45H76zm504-11h7v56h-7z" fill="url(#front-post)"/>
    ${people}`
  );
  const reflection=svg("",`<path d="${shopGlass}" fill="white"/>
    <path d="M595 104h220v91H595Z" fill="white" opacity=".67"/>
    <path d="M75 1h724v49H75Z" fill="white" opacity=".8"/>
    <path d="M70 83h512v141H70Z" fill="white" opacity=".17"/>`);
  return [distance,facade,near,reflection];
}

export function shibuya() {
  // One camera position throughout, based on the downhill frame by Tokyo
  // Sanpopo. The roof terrace and glass wall at right belong to the same
  // building as the 46F walkway at the foot of the two escalators.
  const crop="scale(1.2) translate(0 -15)";
  const mix=([ax,ay],[bx,by],t)=>[ax+(bx-ax)*t,ay+(by-ay)*t];
  const poly=(points,fill,extra="")=>'<polygon points="'+polygon(points)+'" fill="'+fill+'" '+extra+'/>';
  const buildings=[
    [15,161,21,4,12,11],[45,175,35,7,14,13],[88,155,22,4,9,12],[121,169,28,5,10,15],
    [153,156,21,4,10,18],[184,173,34,8,12,18],[220,146,25,3,11,30],[248,166,24,5,13,18],
    [286,157,26,5,14,26],[327,156,15,8,11,36],[390,125,10,5,4,32],[424,142,22,5,9,35],
    [28,200,27,11,20,23],[70,208,30,6,16,27],[112,203,28,7,15,29],[156,217,24,7,13,18],
    [200,200,37,9,19,47],[243,216,37,8,12,35],[284,193,22,6,15,28],[358,181,26,8,12,44],
    [4,251,36,10,19,28],[49,250,27,10,12,28],[77,273,25,8,11,24],[116,248,33,10,17,46],
    [153,267,26,6,13,32],[178,282,38,8,18,43],[227,255,38,9,19,45],[274,247,26,7,13,34],
    [26,300,41,13,21,48],[98,313,36,8,18,43],[155,324,33,11,17,61],[208,331,25,7,16,43],
    [37,356,52,12,18,56],[102,377,48,12,15,67],[162,403,37,13,15,58],[226,365,41,12,23,58],
    [0,443,49,14,23,91],[80,446,37,10,15,79],[133,486,33,9,13,62]
  ];
  const city=buildings.map(([x,y,w,rise,depth,height],i)=>{
    const a=[x,y],b=[x+w,y+rise],c=[x+w+depth,y+rise-depth*.58],d=[x+depth,y-depth*.58];
    const bottom=([px,py])=>[px,py+height];
    const columns=Math.ceil(w/5),rows=Math.ceil(height/7);
    const colors=["#a2a99e","#cdbea7","#8aacab","#9d9480","#b4c1c4"];
    const windows=Array.from({length:rows},(_,row)=>Array.from({length:columns},(_,col)=>{
      if((i+row*5+col*7)%11>6) return "";
      const p=mix(a,b,(col+.25)/columns),q=mix(a,b,(col+.71)/columns);
      const z=(row+.24)/rows,h=.26/rows;
      return poly([mix(p,bottom(p),z),mix(q,bottom(q),z),mix(q,bottom(q),z+h),mix(p,bottom(p),z+h)],"#4e6a74",'opacity=".52"');
    }).join("")).join("");
    const roofUnit=(offset,span)=>{
      const p=mix(a,b,offset),q=mix(a,b,offset+span);
      const behind=([px,py])=>[px+depth*.68,py-depth*.46];
      return poly([mix(p,behind(p),.25),mix(q,behind(q),.25),behind(q),behind(p)],i%4===0?"#c8c5b3":"#929f9c");
    };
    const roof=i%4===0?"#9faeaa":i%3===0?"#bdc2b0":"#e4dac4";
    const shadow=poly([bottom(a),bottom(b),[b[0]+depth+height*.45,b[1]+height-depth*.2],[a[0]+height*.72,a[1]+height*.99]],"#3b5554",'opacity=".29"');
    return shadow+poly([a,d,c,b],roof)+roofUnit(.17,.21)+roofUnit(.55,.26)+
      poly([b,c,bottom(c),bottom(b)],"#537781")+
      poly([a,b,bottom(b),bottom(a)],colors[i%colors.length])+
      '<path d="M'+polygon([a,b,c])+'" fill="none" stroke="#fff2ce" stroke-width=".85" opacity=".48"/>'+
      windows;
  }).join("");
  const streetFill=Array.from({length:280},(_,i)=>{
    const y=135+(i*721%247);
    const x=(i*137.23)%492;
    const scale=.28+(y-135)/293;
    const tone=["#d5cfb6","#829998","#aeac8d","#b1b7a6","#654f49","#567378"][i%6];
    const w=(4+i%7)*scale,h=(3+i*13%7)*scale;
    return poly([[x,y],[x+w,y+h*.29],[x+w+h*.48,y-h*.84],[x+h*.48,y-h]],tone,'opacity=".77"')+
      poly([[x,y],[x+w,y+h*.29],[x+w,y+h],[x,y+h*.66]],"#617b78",'opacity=".53"');
  }).join("");
  const distance=layer(
    linear("daylight",[[0,"#2c789e"],[.22,"#80b2cc"],[.35,"#c4d5cd"],[1,"#425c5c"]])+
    linear("city-air",[[0,"#d8e6de",0],[.18,"#e7ead9",.29],[.28,"#e9e9d5",.65],[.56,"#efe7ca",.23],[1,"#639ba5",0]],'gradientUnits="userSpaceOnUse" x1="0" y1="77" x2="0" y2="404"')+
    linear("close-tower",[[0,"#b4bdac"],[.38,"#c3cec2"],[.69,"#73949d"],[1,"#486a73"]],'x2="1" y2=".65"')+
    glow("horizon-sun","#ffefc5",.47)+grain("subtle-air",".27",.1)+
    '<pattern id="far-city" width="18" height="9" patternUnits="userSpaceOnUse"><path d="M0 5h4V2h3v5h4V3h4v4h3" fill="none" stroke="#e7e2ce" stroke-width="1.1" opacity=".74"/><path d="M0 7h18" stroke="#748887" stroke-width=".6" opacity=".65"/></pattern>',
    `<rect width="800" height="550" fill="url(#daylight)"/>
    <path d="M0 135l27-4 20 6 42-7 44 4 34-9 28 5 59-9 42 8 47-6 26 6 33-5 62 14 127-4 209 24v392H0Z" fill="#a2aba4"/>
    <path d="M0 145q230-30 492 10l75 224L0 375Z" fill="url(#far-city)"/>
    ${streetFill}
    <path d="M359 167q38-14 83 1l28 10-4 13-83 4-29-18Z" fill="#748c6e" opacity=".69"/>
    <path d="M0 300q133-39 169-73t88-69m-203 392q37-110 161-202t134-183m-349 25q97 44 182 66m-81 139 212 72" fill="none" stroke="#737e77" stroke-width="13" opacity=".8"/>
    <path d="M0 300q133-39 169-73t88-69m-203 392q37-110 161-202t134-183" fill="none" stroke="#e1cfaa" stroke-width="1.4" stroke-dasharray="4 4" opacity=".9"/>
    ${city}
    <path d="M0 433l69 24 13 90H0Z" fill="url(#close-tower)"/>
    <path d="M0 431l14-10 67 23-12 13Z" fill="#c5cabc"/>
    <path d="M69 457l12-13 21 104H82Z" fill="#386973"/>
    <path d="M5 439l9 102m12-93 8 94m10-88 11 87m2-81 12 82M0 453l71 22m-71-3 73 22m-73-4 76 23m-76-4 78 23" stroke="#576e72" stroke-width="1.35" opacity=".62" fill="none"/>
    <path d="M0 432l69 25 13 90M82 445l20 103" fill="none" stroke="#d8e6ce" stroke-width="1.6" opacity=".79"/>
    <path d="M0 75h800v332H0Z" fill="url(#city-air)"/>
    <ellipse cx="338" cy="139" rx="461" ry="126" fill="url(#horizon-sun)"/>
    <path d="M0 15h800v522H0Z" filter="url(#subtle-air)" opacity=".7"/>`,
    crop
  );

  const leftRail=[[376,343],[135,548]],dividerLeft=[[397,340],[325,548]];
  const dividerRight=[[406,340],[354,548]],rightRail=[[430,346],[525,548]];
  const belts=[[leftRail,dividerLeft],[dividerRight,rightRail]];
  const movingSteps=belts.map(([left,right])=>{
    const count=25;
    const at=([far,near],t)=>mix(far,near,t);
    return Array.from({length:count},(_,i)=>{
      const start=(i/count)**1.68,end=((i+1)/count)**1.68;
      const edge=start+(end-start)*.65;
      const p=at(left,start),q=at(right,start),r=at(right,edge),s=at(left,edge);
      const grooves=Array.from({length:26},(_,groove)=>{
        const t=(groove+.5)/26;
        return "M"+polygon([mix(p,q,t),mix(s,r,t)]);
      }).join("");
      return poly([p,q,r,s],"url(#tread)")+
        poly([s,r,at(right,end),at(left,end)],"url(#riser)")+
        '<path d="'+grooves+'" fill="none" stroke="#122b31" stroke-width="'+format(.22+end*.78)+'" opacity=".51"/>'+
        '<polyline points="'+polygon([p,s,r,q])+'" fill="none" stroke="#f7d664" stroke-width="'+format(.7+2.7*end)+'" opacity=".97"/>'+
        '<polyline points="'+polygon([s,r])+'" fill="none" stroke="#fff4a1" stroke-width="'+format(.32+.71*end)+'" opacity=".94"/>';
    }).join("");
  }).join("");
  const staticStairs=Array.from({length:14},(_,i)=>{
    const t=(i/14)**1.35;
    const next=((i+1)/14)**1.35;
    const a=mix([459,345],[654,490],t),b=mix([516,346],[756,478],t);
    const c=mix([516,346],[756,478],next),d=mix([459,345],[654,490],next);
    const lip=(i%3? .72:.67);
    return poly([mix(a,d,lip),mix(b,c,lip),c,d],"#6b4c39",'opacity=".38"')+
      '<polyline points="'+polygon([a,b])+'" fill="none" stroke="#fff0c3" stroke-width="'+format(.7+t*1.45)+'" opacity=".79"/>';
  }).join("");
  const facadeTop=[[478,154],[800,254]],facadeBottom=[[460,325],[800,365]];
  const mullions=Array.from({length:9},(_,i)=>{
    const t=i/8;
    return '<polyline points="'+polygon([mix(...facadeTop,t),mix(...facadeBottom,t)])+'" fill="none" stroke="#a7b9bd" stroke-width="1.8" opacity=".7"/>';
  }).join("");
  const walkArea="M299 226 474 229 502 320 522 350 464 358 349 350 332 312Z";
  const wallGlass="M478 154 800 254V365L460 325Z";
  const roofGlass="M632 58l118-28 50-1v179l-194-56Z";
  const ramp=layer(
    linear("tile",[[0,"#7c9ca1"],[.2,"#d7d0b2"],[.63,"#f7e4ba"],[1,"#c5b89c"]])+
    linear("deck-shadow",[[0,"#183c4a",.67],[.35,"#33515c",.26],[1,"#2e5366",0]],'x2="0" y2="1"')+
    linear("glass-wall",[[0,"#6eafb8"],[.26,"#1b5d75"],[.57,"#163a50"],[.86,"#254958"],[1,"#519092"]],'x2=".84" y2=".9"')+
    linear("glass-glint",[[0,"#f4f9e3",.68],[.24,"#d3f4ec",.52],[.46,"#69c4db",.08],[1,"#c1ece5",.22]])+
    linear("tread",[[0,"#91aaa8"],[.11,"#577e89"],[.51,"#345b68"],[.89,"#213944"],[1,"#577f87"]],'x2=".12" y2="1"')+
    linear("riser",[[0,"#182b37"],[.36,"#203e48"],[.85,"#547984"],[1,"#7f9c9a"]])+
    linear("side-stair",[[0,"#f1d6a9"],[.25,"#d4a777"],[.56,"#8f6c51"],[.86,"#c99f73"],[1,"#dfbe93"]])+
    glow("landing-sun","#fff1c7",.79)+glow("wall-reflect","#93e6f1",.49)+
    '<clipPath id="walkway"><path d="'+walkArea+'"/></clipPath>'+
    '<clipPath id="windows"><path d="'+wallGlass+'"/></clipPath>'+
    '<clipPath id="ordinary-stairs"><path d="M459 341 516 340 800 485 704 505Z"/></clipPath>',
    `<path d="M287 217l188 2 7 18-182 1Z" fill="#7b979d"/>
    <path d="M290 220h186v38H304Z" fill="#c7cfca"/>
    <path d="M310 234l15 93 25 27 15-22-38-98Zm139-4 17 1-7 113-23 11Z" fill="#b9bcae"/>
    <path d="${walkArea}" fill="url(#tile)"/>
    <g clip-path="url(#walkway)">
      <ellipse cx="399" cy="326" rx="106" ry="76" fill="url(#landing-sun)"/>
      <path d="M291 226h182l13 41-171-16Z" fill="url(#deck-shadow)"/>
      <path d="M464 251l14 17 47 84-56 8-42-54Z" fill="url(#deck-shadow)" opacity=".66"/>
      <path d="M295 240l195 3m-189 20 203 7m-198 19 210 10m-205 17 227 11m-215 12 221 12M340 229l29 123m9-125 14 128m19-128 1 130m32-130-5 131m28-129 11 137" fill="none" stroke="#666d63" stroke-width=".8" opacity=".37"/>
      <path d="M323 289l20 43 28 14" stroke="#e5fbf3" stroke-width="1.55" fill="none" opacity=".89"/>
    </g>
    <path d="M306 244l28 88 17 14 2-6-14-17-28-84Z" fill="#8ea5a3"/>
    <path d="M334 291l15 31v-38m-20-31 10 46m29-26v50m28-44 1 21m-56-39 59 10" fill="none" stroke="#7b9898" stroke-width="2" opacity=".73"/>
    <path d="M460 325l340 40v67L503 365l-42-19Z" fill="#8f8e80"/>
    <path d="M462 329l338 41v30L495 350Z" fill="url(#deck-shadow)"/>
    <path d="M459 341l57-1 284 145-96 20Z" fill="url(#side-stair)"/>
    <g clip-path="url(#ordinary-stairs)">${staticStairs}</g>
    <path d="${wallGlass}" fill="url(#glass-wall)"/>
    <g clip-path="url(#windows)">
      <g opacity=".32" transform="translate(803 131) scale(-.58 .56)">${streetFill}${city}</g>
      <ellipse cx="610" cy="241" rx="192" ry="89" fill="url(#wall-reflect)"/>
      <path d="M474 170 800 251V267l-331-80Z" fill="#c3e0e7" opacity=".52"/>
      <path d="M600 191l-97 140h-37l113-148Zm156 43-86 121-29-1 94-130Z" fill="url(#glass-glint)" opacity=".75"/>
      <path d="M471 169l329 86m-330-80 330 86" fill="none" stroke="#defdf6" stroke-width="1.6" opacity=".54"/>
      ${mullions}
    </g>
    <path d="M475 146l325 89v20l-322-96-15-8Z" fill="#263e46"/>
    <path d="M464 143l336 86v10l-333-86Z" fill="#d1bf9d"/>
    <path d="M461 323l339 40v8l-341-41Z" fill="#dae1d4"/>
    <path d="M541 121l259 77v48l-337-97v-28l36 6Z" fill="url(#glass-glint)" stroke="#a1b8b7" stroke-width="1.35"/>
    <path d="${roofGlass}" fill="url(#glass-wall)"/>
    <path d="M645 63l18-4-35 96-10-3Zm83-16 26-7-30 145-16-5Z" fill="url(#glass-glint)" opacity=".71"/>
    <path d="M629 57l122-30h49v8l-55 1-111 29-24 88-7-2Z" fill="#adc7c5"/>
    <path d="M667 53l-18 111m60-118-10 130m52-140v155m-123-92 172 27" fill="none" stroke="#a9bdb9" stroke-width="2.3"/>
    <path d="M353 341l108 3v12l-83-5Z" fill="#718385"/>
    <path d="M362 336l82 3 12 6-18 5-65-5Z" fill="#d8d9bb"/>
    <path d="M375 339l56 2-2 5-55-2Z" fill="#ffe6a2"/>
    <path d="M369 345l67 1 100 204H125Z" fill="#2c383b"/>
    ${movingSteps}`,
    crop
  );

  const people=[[349,285,.49,"#82796d"],[409,313,.5,"#667777"],[453,308,.51,"#4f5c61"],[487,144,.61,"#a59b88"],[523,154,.72,"#536c73"],[551,158,.62,"#757267"],[587,169,.75,"#47575c"]]
    .map(([x,y,s,coat])=>`<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-4-19h8L8 2l-4 1-4-14-3 14h-4Z" fill="#465254"/>
      <path d="M-4-38q5-3 9 1l6 12-4 2-3-7 2 12-12 1 1-12-5 7-3-2Z" fill="${coat}"/>
      <ellipse cy="-43" rx="4.4" ry="5.5" fill="#a48571"/><path d="M-4-44q1-7 6-4l3 4Z" fill="#44433d"/>
    </g>`).join("");
  const frontGlass="M0 0h198l188 291-17 51L136 548H91L0 312Z";
  const steelColumn="M801 153v397H677l25-87Z";
  const railShapes="M106 550l263-209 10-3 1 7-222 205ZM306 552l90-210q2-6 7-5 4 2 3 7l-54 208ZM429 343q2-9 8-6l104 214h-29Z";
  const near=layer(
    linear("rail-steel",[[0,"#253f4a"],[.22,"#5e929e"],[.36,"#b9d9d4"],[.48,"#dce5d1"],[.55,"#7c9b9d"],[.76,"#385765"],[1,"#153442"]],'x2="1" y2=".06"')+
    linear("column-steel",[[0,"#244f62"],[.25,"#8fb2b7"],[.47,"#b5c9c2"],[.55,"#7f989e"],[.83,"#315563"],[1,"#162d39"]],'gradientUnits="userSpaceOnUse" x1="688" y1="454" x2="810" y2="486"')+
    linear("guard-glass",[[0,"#e8f9ec",.26],[.38,"#609fab",.13],[.62,"#b9edf1",.09],[1,"#395c5e",.32]])+
    linear("beam",[[0,"#7f9e9b"],[.25,"#42606a"],[.66,"#203d47"],[1,"#182b33"]],'x2="1" y2=".38"')+
    glow("glass-flare","#b2f4f5",.36)+
    '<clipPath id="side-glass"><path d="'+frontGlass+'"/></clipPath>',
    `<path d="${frontGlass}" fill="url(#guard-glass)"/>
    <g clip-path="url(#side-glass)">
      <ellipse cx="161" cy="308" rx="209" ry="191" fill="url(#glass-flare)"/>
      <path d="M-21 415l371-105-5 7L0 429Zm84 126 265-154-7 13L84 545Z" fill="#e2fffa" opacity=".16"/>
      <path d="M9 132q108 42 228 28l42 21Q178 192 14 155Z" fill="#ecfff0" opacity=".12"/>
    </g>
    <path d="M0 224 98 548H84L0 250Zm261-120 20 339-3 1-22-348Z" fill="#4a666a"/>
    <path d="M194-5h46l151 296-2 50-8 3-7-48Z" fill="url(#beam)"/>
    <path d="M195 0l177 292 11 34" fill="none" stroke="#a2b5ab" stroke-width="2" opacity=".8"/>
    <path d="${railShapes}" fill="url(#rail-steel)"/>
    <path d="M106 550l265-213q7-5 10 1l-4 4-230 208Z" fill="#213238"/>
    <path d="M317 552l82-210q3-9 6-2l-68 212Z" fill="#283c42"/>
    <path d="M430 344q4-8 8-4l98 211h-11Z" fill="#273a40"/>
    <path d="M127 547l248-204m-41 202 67-201m34-1 88 199" stroke="#d5f9f1" stroke-width="2.1" opacity=".91" fill="none"/>
    <path d="${steelColumn}" fill="url(#column-steel)"/>
    <path d="M799 160 701 464l-24 76" stroke="#a2bec2" stroke-width="1.85" opacity=".65" fill="none"/>
    ${people}`,
    crop
  );
  const subjectReflection=layer("",`<path d="${wallGlass} ${roofGlass}" fill="white"/>`,crop);
  const nearReflection=layer("",`<path d="${railShapes}" fill="white"/>
    <path d="${frontGlass}" fill="white" opacity=".32"/>
    <path d="${steelColumn}" fill="white" opacity=".8"/>`,crop);
  return {
    distance,
    subject: ramp,
    near,
    "subject-reflection": subjectReflection,
    "near-reflection": nearReflection
  };
}
