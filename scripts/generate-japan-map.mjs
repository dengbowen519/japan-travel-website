import { readFileSync, writeFileSync } from "node:fs";

const inputPath = process.argv[2] || "C:/Users/89160/.gemini/antigravity/brain/318b1b20-5d05-4ae1-995a-caf075b737be/scratch/japan.geojson";
const outPath = new URL("../src/japan-map-data.mjs", import.meta.url);

const COS_LAT = Math.cos((37.5 * Math.PI) / 180);
const MAIN_SCALE = 31.8;
const MAIN_X0 = 48;
const MAIN_Y0 = 18;
const LON_MIN_REF = 128.6;
const LAT_MAX_REF = 45.65;

const round1 = (n) => Math.round(n * 10) / 10;
const fmt = (n) => {
  const v = round1(n);
  return Number.isInteger(v) ? String(v) : String(v);
};

function projMain([lon, lat]) {
  return [
    MAIN_X0 + (lon - LON_MIN_REF) * COS_LAT * MAIN_SCALE,
    MAIN_Y0 + (LAT_MAX_REF - lat) * MAIN_SCALE
  ];
}

function ringStats(ring) {
  let area2 = 0;
  let minLon = Infinity, maxLon = -Infinity;
  let minLat = Infinity, maxLat = -Infinity;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % n];
    area2 += x1 * y2 - x2 * y1;
    if (x1 < minLon) minLon = x1;
    if (x1 > maxLon) maxLon = x1;
    if (y1 < minLat) minLat = y1;
    if (y1 > maxLat) maxLat = y1;
  }
  return {
    area: Math.abs(area2) / 2,
    cx: (minLon + maxLon) / 2,
    cy: (minLat + maxLat) / 2,
    minLon, maxLon, minLat, maxLat
  };
}

function distToSeg(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function dpOpen(pts, eps) {
  if (pts.length <= 2) return pts;
  let maxDist = -1;
  let maxIdx = 0;
  const first = pts[0], last = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = distToSeg(pts[i], first, last);
    if (d > maxDist) {
      maxDist = d;
      maxIdx = i;
    }
  }
  if (maxDist > eps) {
    const left = dpOpen(pts.slice(0, maxIdx + 1), eps);
    const right = dpOpen(pts.slice(maxIdx), eps);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

function simplifyRing(ring, eps) {
  const open = ring.slice();
  if (open.length > 1 && open[0][0] === open[open.length - 1][0] && open[0][1] === open[open.length - 1][1]) {
    open.pop();
  }
  if (open.length < 3) return [];
  // Split closed ring across its farthest point from index 0 so endpoints never coincide.
  let splitIdx = 0;
  let maxD = -1;
  for (let i = 1; i < open.length; i++) {
    const d = Math.hypot(open[i][0] - open[0][0], open[i][1] - open[0][1]);
    if (d > maxD) {
      maxD = d;
      splitIdx = i;
    }
  }
  if (splitIdx === 0 || maxD === 0) return [];
  const halfA = dpOpen(open.slice(0, splitIdx + 1), eps);
  const halfB = dpOpen([...open.slice(splitIdx), open[0]], eps);
  const combined = [...halfA.slice(0, -1), ...halfB.slice(0, -1)];
  // Collapse consecutive rounded duplicates
  const out = [];
  for (const [x, y] of combined) {
    const rx = round1(x), ry = round1(y);
    const prev = out[out.length - 1];
    if (!prev || prev[0] !== rx || prev[1] !== ry) out.push([rx, ry]);
  }
  if (out.length > 1 && out[0][0] === out[out.length - 1][0] && out[0][1] === out[out.length - 1][1]) {
    out.pop();
  }
  return out.length >= 3 ? out : [];
}

function ringToPath(pts) {
  if (pts.length < 3) return "";
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    d += `L${fmt(pts[i][0])} ${fmt(pts[i][1])}`;
  }
  return d + "Z";
}

function regionForPref(id) {
  if (id === 1) return "北海道";
  if (id === 13) return "东京";
  if (id === 26) return "京都";
  if (id === 27) return "大阪";
  if (id === 25 || id === 28 || id === 29 || id === 30) return "关西其他";
  return "";
}

const raw = JSON.parse(readFileSync(inputPath, "utf8"));
const okinawaRings = [];
const mainlandItems = [];

for (const feat of raw.features) {
  const id = Number(feat.properties?.id);
  const geom = feat.geometry;
  if (!geom || !id) continue;
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];

  if (id === 47) {
    for (const poly of polys) {
      poly.forEach((ring, idx) => {
        if (idx !== 0) return;
        const st = ringStats(ring);
        if (st.cx >= 123.5 && st.cx <= 128.5 && st.cy >= 24.0 && st.cy <= 27.1 && st.area >= 0.0015) {
          okinawaRings.push(ring);
        }
      });
    }
    continue;
  }

  const keptRings = [];
  const detachedIslandRings = [];
  for (const poly of polys) {
    let outerKept = false;
    let targetList = keptRings;
    poly.forEach((ring, idx) => {
      const st = ringStats(ring);
      if (idx === 0) {
        if (st.cx >= 128.4 && st.cx <= 146.0 && st.cy >= 30.1 && st.cy <= 45.7 && st.area >= 0.0025) {
          // Keep distant Izu Islands (lat < 35.15) rendered as base landmass rather than active Tokyo highlight.
          targetList = id === 13 && st.cy < 35.15 ? detachedIslandRings : keptRings;
          targetList.push(ring);
          outerKept = true;
        }
      } else if (outerKept && st.area >= 0.015) {
        // Keep major interior lakes such as Lake Biwa in Shiga.
        targetList.push(ring);
      }
    });
  }
  if (keptRings.length) mainlandItems.push({ id, r: regionForPref(id), rings: keptRings });
  if (detachedIslandRings.length) mainlandItems.push({ id: id * 100, r: "", rings: detachedIslandRings });
}

// Compute Okinawa inset projection dynamically inside [394..544] x [458..536]
let okMinLon = Infinity, okMaxLon = -Infinity, okMinLat = Infinity, okMaxLat = -Infinity;
for (const ring of okinawaRings) {
  const st = ringStats(ring);
  okMinLon = Math.min(okMinLon, st.minLon);
  okMaxLon = Math.max(okMaxLon, st.maxLon);
  okMinLat = Math.min(okMinLat, st.minLat);
  okMaxLat = Math.max(okMaxLat, st.maxLat);
}
const COS_OK = Math.cos((26 * Math.PI) / 180);
const okBox = { x0: 394, y0: 460, w: 148, h: 76 };
const okWDeg = (okMaxLon - okMinLon) * COS_OK;
const okHDeg = okMaxLat - okMinLat;
const okScale = Math.min(okBox.w / okWDeg, okBox.h / okHDeg);
const okPadX = (okBox.w - okWDeg * okScale) / 2;
const okPadY = (okBox.h - okHDeg * okScale) / 2;
const projOkinawa = ([lon, lat]) => [
  okBox.x0 + okPadX + (lon - okMinLon) * COS_OK * okScale,
  okBox.y0 + okPadY + (okMaxLat - lat) * okScale
];

function buildPayload(epsMain, epsOk) {
  const prefectures = mainlandItems
    .map(({ id, r, rings }) => {
      const d = rings
        .map((ring) => ringToPath(simplifyRing(ring.map(projMain), epsMain)))
        .filter(Boolean)
        .join("");
      return d ? { id, r, d } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.id - b.id);

  const okinawa = okinawaRings
    .map((ring) => ringToPath(simplifyRing(ring.map(projOkinawa), epsOk)))
    .filter(Boolean)
    .join("");

  const beacon = (lon, lat) => {
    const [x, y] = projMain([lon, lat]);
    return { x: round1(x), y: round1(y) };
  };

  const bHokkaido = beacon(141.354, 43.062);
  const bTokyo = beacon(139.692, 35.689);
  const bKyoto = beacon(135.768, 35.012);
  const bOsaka = beacon(135.502, 34.694);

  const cities = [
    {
      key: "北海道",
      label: "北海道",
      beacon: bHokkaido,
      leader: [[bHokkaido.x, bHokkaido.y], [312, 114], [292, 114]],
      anchor: { x: 292, y: 114, align: "right" },
      routes: ["hokkaido-tokyo"],
      caption: "北海道 · 札幌圈 · 飞约 1.5h"
    },
    {
      key: "东京",
      label: "东京",
      beacon: bTokyo,
      leader: [[bTokyo.x, bTokyo.y], [370, 342], [384, 342]],
      anchor: { x: 384, y: 342, align: "left" },
      routes: ["hokkaido-tokyo", "tokyo-kyoto"],
      caption: "东京都 · 东京湾 · 往京都 2h+"
    },
    {
      key: "京都",
      label: "京都",
      beacon: bKyoto,
      leader: [[bKyoto.x, bKyoto.y], [202, 294], [186, 294]],
      anchor: { x: 186, y: 294, align: "right" },
      routes: ["tokyo-kyoto", "kyoto-osaka"],
      caption: "京都府 · 古都 · 往大阪 30m"
    },
    {
      key: "大阪",
      label: "大阪",
      beacon: bOsaka,
      leader: [[bOsaka.x, bOsaka.y], [240, 428], [240, 442]],
      anchor: { x: 240, y: 442, align: "top" },
      routes: ["kyoto-osaka"],
      caption: "大阪府 · 大阪湾 · 环球影城"
    }
  ];

  const routes = [
    {
      id: "hokkaido-tokyo",
      d: `M${bHokkaido.x} ${bHokkaido.y} C${round1(bHokkaido.x + 28)} ${round1(bHokkaido.y + 84)}, ${round1(bTokyo.x + 24)} ${round1(bTokyo.y - 96)}, ${bTokyo.x} ${bTokyo.y}`
    },
    {
      id: "tokyo-kyoto",
      d: `M${bTokyo.x} ${bTokyo.y} Q${round1((bTokyo.x + bKyoto.x) / 2 + 6)} ${round1(Math.max(bTokyo.y, bKyoto.y) + 28)}, ${bKyoto.x} ${bKyoto.y}`
    },
    {
      id: "kyoto-osaka",
      d: `M${bKyoto.x} ${bKyoto.y} Q${round1(bKyoto.x - 10)} ${round1((bKyoto.y + bOsaka.y) / 2 + 2)}, ${bOsaka.x} ${bOsaka.y}`
    }
  ];

  const graticule = {
    lat: [35, 40, 45].map((v) => ({ label: `${v}°N`, y: round1(projMain([135, v])[1]) })),
    lon: [130, 135, 140, 145].map((v) => ({ label: `${v}°E`, x: round1(projMain([v, 35])[0]) }))
  };

  return { viewBox: "0 0 560 560", prefectures, okinawa, graticule, cities, routes };
}

let eps = 0.7;
let payload = buildPayload(eps, 0.55);
let text = "export const japanMapData = " + JSON.stringify(payload) + ";\n";
while (Buffer.byteLength(text, "utf8") > 44 * 1024 && eps < 1.2) {
  eps = Math.round((eps + 0.15) * 100) / 100;
  payload = buildPayload(eps, 0.65);
  text = "export const japanMapData = " + JSON.stringify(payload) + ";\n";
}

writeFileSync(outPath, text, "utf8");
console.log(
  `Generated japan-map-data.mjs: ${payload.prefectures.length} mainland prefectures + Okinawa, eps=${eps}, size=${(Buffer.byteLength(text, "utf8") / 1024).toFixed(1)} KB`
);
console.log("Cities:", JSON.stringify(payload.cities.map((c) => ({ key: c.key, beacon: c.beacon, anchor: c.anchor }))));
