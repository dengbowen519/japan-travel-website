import { rng } from "./place-art.mjs";

const width = 1380;
const height = 928;
const number = value => Number(value.toFixed(1));

function spray(seed, count, location) {
  const random = rng(seed);
  const colors = ["#fef8db", "#fffdf1", "#a3d4dd", "#dbeff1"];
  return Array.from({length: count}, (_, index) => {
    const t = random();
    const [x,y] = location(t, random());
    const radius = number(.8 + random() ** 2 * 4.3);
    const scale = number(.47 + random() * .52);
    const duration = number(3.2 + random() * 4);
    const delay = number(-random() * duration);
    return `<ellipse class="wave-drop${index % 3 === 0 ? " wave-drop-moving" : ""}" cx="${number(x)}" cy="${number(y)}" rx="${radius}" ry="${number(radius * scale)}"
      fill="${colors[index % colors.length]}" style="--drop-cycle:${duration}s;--drop-delay:${delay}s;--drop-light:${number(.32 + random() * .48)}"/>`;
  }).join("");
}

export function waveEffects(inkMask) {
  const nearSpray = spray(73, 63, (t, spread) => [
    434 + 447 * t + spread * 26,
    480 + t * 117 - Math.sin(t * Math.PI) * 38 + spread * 59
  ]);
  const crestSpray = spray(42, 47, (t, spread) => [
    558 + 393 * t,
    226 + t * 276 - Math.sin(t * Math.PI) * 51 + spread * (15 + 79 * t)
  ]);
  const paleSplinters = spray(585, 25, (t, spread) => [
    1012 + t * 357,
    795 - t * 224 - spread * 52
  ]);
  return `<svg class="wave-effects" viewBox="0 0 ${width} ${height}" aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg">
  <defs>
    <mask id="wave-blue-ink" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
      <g transform="scale(2)">${inkMask}</g>
    </mask>
    <filter id="wave-soft-edge" x="-.08" y="-.08" width="1.16" height="1.16">
      <feGaussianBlur stdDeviation="13"/>
    </filter>
    <mask id="wave-open-sky" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
      <path d="M711 0H1380V364q-51 42-106 115L1191 553l-181 98-51 16-82-75-76 77-62 4
        Q637 615 603 541l-43-70 11-57 88-22 100 23 61-1 23-73-29-70-55-50-47-28Z" fill="white" filter="url(#wave-soft-edge)"/>
    </mask>
    <radialGradient id="wave-sky-light" cx=".46" cy=".42" r=".58">
      <stop stop-color="#fff5d3" stop-opacity=".68"/>
      <stop offset=".47" stop-color="#ffe7ab" stop-opacity=".24"/>
      <stop offset="1" stop-color="#ffd98d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wave-depth" x1=".2" x2=".63" y2="1">
      <stop stop-color="#19395d" stop-opacity=".04"/>
      <stop offset=".31" stop-color="#237f92" stop-opacity=".29"/>
      <stop offset=".57" stop-color="#1e506b" stop-opacity=".14"/>
      <stop offset=".75" stop-color="#0e2340" stop-opacity=".34"/>
      <stop offset="1" stop-color="#101c39" stop-opacity=".69"/>
    </linearGradient>
    <linearGradient id="wave-current-light" x2="1" y2=".18">
      <stop stop-color="#37a6bc" stop-opacity=".13"/>
      <stop offset=".56" stop-color="#a8e8dc" stop-opacity=".86"/>
      <stop offset=".81" stop-color="#d1f2e4" stop-opacity=".72"/>
      <stop offset="1" stop-color="#ffe3ae" stop-opacity=".02"/>
    </linearGradient>
    <linearGradient id="wave-sheen" gradientUnits="userSpaceOnUse" x1="-610" x2="580" y1="425" y2="589">
      <stop stop-color="#99cbda" stop-opacity="0"/>
      <stop offset=".37" stop-color="#73cad6" stop-opacity=".04"/>
      <stop offset=".48" stop-color="#83c5cf" stop-opacity=".18"/>
      <stop offset=".54" stop-color="#f2e3ac" stop-opacity=".4"/>
      <stop offset=".68" stop-color="#9cd8cf" stop-opacity=".18"/>
      <stop offset="1" stop-color="#673a5a" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="wave-foam-light">
      <stop stop-color="#fffceb" stop-opacity=".43"/>
      <stop offset=".59" stop-color="#f7fcf2" stop-opacity=".12"/>
      <stop offset="1" stop-color="#f6f8ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wave-mist-light">
      <stop stop-color="#fefaff" stop-opacity=".26"/>
      <stop offset=".64" stop-color="#d8eeec" stop-opacity=".12"/>
      <stop offset="1" stop-color="#d8eeec" stop-opacity="0"/>
    </radialGradient>
    <filter id="wave-fine-paper" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".31 .67" numOctaves="3" seed="23"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .24 0 0 0 0 .18 0 0 0 0 .13 .08 .12 .07 0 0"/>
    </filter>
  </defs>
  <g mask="url(#wave-open-sky)">
    <g class="wave-horizon">
      <ellipse class="wave-sun" cx="1091" cy="272" rx="495" ry="341" fill="url(#wave-sky-light)"/>
      <ellipse class="wave-haze" cx="962" cy="580" rx="421" ry="87" fill="url(#wave-mist-light)"/>
    </g>
  </g>
  <g mask="url(#wave-blue-ink)">
    <rect width="${width}" height="${height}" fill="url(#wave-depth)"/>
    <g class="wave-sweep"><rect x="-820" y="0" width="1660" height="${height}" fill="url(#wave-sheen)"/></g>
    <g class="wave-glints" fill="none" stroke="url(#wave-current-light)" stroke-linecap="round">
      <path d="M339 320c-1-47 32-99 68-113M391 350c5-65 43-117 90-131M448 373c6-68 48-116 97-132
        M503 402c9-59 32-103 80-114M558 530c24 47 44 76 77 101" stroke-width="4.2"/>
      <path d="M85 463c47 22 93 42 159 62M275 475c18 32 48 73 85 92M126 617c39-17 83-19 103-11
        M1041 725c96-11 191-63 289-142M964 797c113-6 211-53 305-107M1087 850c81-6 166-45 237-111" stroke-width="3"/>
      <path d="M32 857c58-54 122-44 149-23M170 914c48-27 85-22 123-13M466 872c58-37 115-43 185-11
        M717 874c48 25 91 34 144 26M1034 887c105-12 186-55 270-120" stroke-width="4.5"/>
    </g>
  </g>
  <g class="wave-foam-light">
    <ellipse cx="611" cy="253" rx="204" ry="147" fill="url(#wave-foam-light)"/>
    <ellipse cx="474" cy="642" rx="210" ry="101" fill="url(#wave-foam-light)" opacity=".64"/>
    <ellipse cx="1268" cy="596" rx="165" ry="147" fill="url(#wave-foam-light)" opacity=".77"/>
  </g>
  <g class="wave-spray wave-spray-crest">${crestSpray}</g>
  <g class="wave-spray wave-spray-near">${nearSpray}${paleSplinters}</g>
  <rect class="wave-grain" width="${width}" height="${height}" filter="url(#wave-fine-paper)"/>
</svg>`;
}
