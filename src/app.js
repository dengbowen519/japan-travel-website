const $ = (id) => document.getElementById(id);
const main = $("main"), editor = $("editor"), form = $("edit-form"), detail = $("place-detail");
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const fields = {
  region: ["地区", ["东京", "京都", "大阪", "关西其他", "北海道", "地区待确认"]],
  season: ["季节", ["春", "夏", "秋", "冬", "全年", "未定"]],
  type: ["类型", ["城市观景", "街区", "任天堂", "动漫游戏取景", "神社寺院", "自然景观", "主题乐园", "其他"]],
  work: ["作品关联", []],
  priority: ["优先级", ["优先", "待选", "低优先", "未定"]],
  added: ["加入状态", ["已加入", "待选", "暂不加入"]],
  confirm: ["地点状态", ["已确认", "待确认"]],
  trip: ["是否值得专程", ["待评估", "值得专程", "顺路再去", "暂不安排"]],
  ticket: ["购票／预约难度", ["待查", "无需购票／预约", "容易", "一般", "较难", "需预约（待核实）"]]
};

const searchFields = ["name", "region", "season", "type", "work", "priority", "added", "confirm", "trip", "ticket", "transport", "note"];
const planLabels = {
  graduation: "毕业安排已定",
  internship: "实习安排已定",
  approval: "家长已同意",
  budgetReady: "预算已到位"
};
const defaults = {
  name: "",
  region: "地区待确认",
  season: "未定",
  type: "其他",
  work: "",
  priority: "未定",
  added: "待选",
  confirm: "待确认",
  trip: "待评估",
  ticket: "待查",
  transport: "",
  note: "",
  ticketDone: false,
  routeDone: false
};

const workValues = (item) => String(item.work || "").split(/[、，,]/).map((x) => x.trim()).filter(Boolean);
const iconSvg = {
  search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  star: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>',
  close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  map: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.7-6-11a6 6 0 1 1 12 0c0 5.3-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  bookmarkOutline: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
  bookmarkSolid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>',
  sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  monitor: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'
};

/* 真实镂空票根左右 SVG 半圆切口（彻底无外侧闭合线） */
const seamSvg =
  '<svg class="seam-cap" width="10" height="20" viewBox="0 0 10 20" aria-hidden="true"><path d="M10 0H0.5A9.5 9.5 0 0 1 0.5 20H10Z" fill="var(--surface)"/><path d="M0.5 0A9.5 9.5 0 0 1 0.5 20" fill="none" stroke="var(--card-border)" stroke-width="1"/></svg>' +
  '<div class="seam-mid"><span class="ticket-seam-line"></span></div>' +
  '<svg class="seam-cap" width="10" height="20" viewBox="0 0 10 20" aria-hidden="true"><path d="M0 0H9.5A9.5 9.5 0 0 0 9.5 20H0Z" fill="var(--surface)"/><path d="M9.5 0A9.5 9.5 0 0 0 9.5 20" fill="none" stroke="var(--card-border)" stroke-width="1"/></svg>';

let items = [], plan = {}, active = null, detailItemId = null;
let ready = false, working = false, toastTimer, removeConfirmTimer;
let listState = { region: "", only: "", tag: "", q: "" };
let activeAtlasRegion = "东京";
let atlasStyle = (() => {
  try {
    const val = localStorage.getItem("atlasStyle");
    return val === "relief" || val === "aegis" ? val : "aegis";
  } catch { return "aegis"; }
})();
let atlasView = (() => {
  try {
    const val = localStorage.getItem("atlasView");
    return val === "3d" || val === "flat" ? val : "3d";
  } catch { return "3d"; }
})();
let scannedPrefId = null;
let pinnedPrefId = null;
let checkTab = "chosen";
let scenePaused = false;
const savingIds = new Set();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const mobileViewport = matchMedia("(max-width: 767px)");
const systemDark = matchMedia("(prefers-color-scheme: dark)");

/* 主题切换：默认跟随系统，点击一键明暗切换，第三下回到跟随系统 */
function getThemePref() {
  try {
    const val = localStorage.getItem("theme");
    return val === "light" || val === "dark" ? val : "auto";
  } catch { return "auto"; }
}
function effectiveTheme(pref = getThemePref()) {
  if (pref === "light" || pref === "dark") return pref;
  return systemDark.matches ? "dark" : "light";
}
function syncThemeUI() {
  const pref = getThemePref();
  const root = document.documentElement;
  if (pref === "auto") delete root.dataset.theme;
  else root.dataset.theme = pref;

  const isDark = effectiveTheme(pref) === "dark";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isDark ? "#0b101b" : "#f6f2ea");

  const iconEl = $("theme-icon");
  const labelEl = $("theme-label");
  if (iconEl) iconEl.innerHTML = pref === "auto" ? iconSvg.monitor : (isDark ? iconSvg.moon : iconSvg.sun);
  if (labelEl) labelEl.textContent = pref === "auto" ? "跟随系统" : (isDark ? "深色" : "浅色");
}
function cycleTheme() {
  const pref = getThemePref();
  const sys = systemDark.matches ? "dark" : "light";
  const opp = sys === "dark" ? "light" : "dark";
  const next = pref === "auto" ? opp : (pref === opp ? sys : "auto");
  try {
    if (next === "auto") localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
  } catch {}
  syncThemeUI();
  notify(next === "auto" ? "已切回跟随系统" : (next === "dark" ? "已切换为深色模式" : "已切换为浅色模式"));
}
systemDark.addEventListener?.("change", syncThemeUI);

function notify(message) {
  const el = $("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
}

async function api(item) {
  const response = await fetch("/api/records", item ? {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item)
  } : {});
  let result;
  try { result = await response.json(); } catch { throw Error("暂时无法连接，请重试。"); }
  if (!response.ok) throw Error(result.error || "暂时无法保存，请重试。");
  return result;
}

function field(label, inputHtml) { return '<label class="field"><span>' + esc(label) + "</span>" + inputHtml + "</label>"; }
function options(values, selected) {
  return values.map(([value, label]) => '<option value="' + esc(value) + '"' + (selected === value ? " selected" : "") + ">" + esc(label) + "</option>").join("");
}
function select(name, values, selected, extra = "") { return '<select name="' + name + '" ' + extra + ">" + options(values, selected) + "</select>"; }
function input(name, value, extra = "") { return '<input name="' + name + '" value="' + esc(value) + '" ' + extra + ">"; }
function mapsUrl(item) {
  const parts = [item.name];
  if (item.region && item.region !== "地区待确认") parts.push(item.region);
  parts.push("日本");
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(parts.join(" "));
}
function inRegion(item, value) {
  return value === "关西" ? ["京都", "大阪", "关西其他"].includes(item.region) : item.region === value;
}

function buildListHash(state = listState) {
  const params = new URLSearchParams();
  if (state.region) params.set("region", state.region);
  if (state.only) params.set("only", state.only);
  if (state.tag) params.set("tag", state.tag);
  if (state.q.trim()) params.set("q", state.q);
  const qs = params.toString();
  return "#list" + (qs ? "?" + qs : "");
}

function parseHash() {
  const raw = location.hash.slice(1);
  const qIndex = raw.indexOf("?");
  const viewName = qIndex === -1 ? raw : raw.slice(0, qIndex);
  const queryString = qIndex === -1 ? null : raw.slice(qIndex + 1);
  return { viewName: ["overview", "list", "check"].includes(viewName) ? viewName : "overview", queryString };
}

function applyHash() {
  const { viewName, queryString } = parseHash();
  if (viewName !== "list") return;
  if (queryString === null) {
    listState = { region: "", only: "", tag: "", q: "" };
    return;
  }
  const params = new URLSearchParams(queryString);
  listState = {
    region: params.get("region") || "",
    only: ["added", "priority", "confirm"].includes(params.get("only")) ? params.get("only") : "",
    tag: params.get("tag") || "",
    q: params.get("q") || ""
  };
}

function syncListUrl() {
  if (view() !== "list") return;
  const target = buildListHash();
  if (location.hash !== target) history.replaceState(null, "", target);
}

function scoped(patch, label, classes = "link") {
  const href = buildListHash({ region: "", only: "", tag: "", q: "", ...patch });
  return '<a class="' + classes + '" href="' + esc(href) + '">' + label + "</a>";
}

const referencePhotos = new Map([
  ["wish-1", { file: "skytree", scene: "skytree-jukken", match: /晴空塔|天空塔|skytree/i, caption: "从晴空塔俯瞰东京", author: "Yodalica", source: "Tokyo_from_the_top_of_the_SkyTree.JPG" }],
  ["wish-6", { file: "shibuya-escalator", scene: "shibuya-daylight-glass", match: /(?:涩谷|渋谷).*(?:sky|スカイ)|shibuya\s*sky/i, caption: "从涩谷 SKY 室外扶梯向下看", author: "Dick Thomas Johnson", source: "Shibuya_Scramble_Square_SHIBUYA_SKY_(53085799886).jpg", license: "BY 2.0", licensePath: "by/2.0" }],
  ["wish-15", { file: "rurikoin", scene: "rurikoin-window", match: /[琉瑠]璃光院|rurik[oō]-?in/i, caption: "琉璃光院 · 秋季红叶", author: "Luka Peternel", source: "Rurikoin-autumn-reflection-2019-Luka-Peternel.jpg" }]
]);
const coverLayers = ["distance", "subject", "near"];
const kyotoLayers = ["distance", "midground", "subject", "glow", "near"];
const defaultSceneConfig = { layers: coverLayers, speculars: [] };
const sceneConfigs = new Map([
  ["fushimi-senbon", {
    layers: kyotoLayers,
    speculars: [
      { plane: "subject", mask: "subject-reflection", color: "#ffd8ace0", shine: 0.56, width: "44%", height: "34%" },
      { plane: "near", mask: "near-reflection", color: "#ffe7c2eb", shine: 0.68, width: "42%", height: "32%" }
    ]
  }],
  ["arashiyama-bamboo", {
    layers: kyotoLayers,
    speculars: [
      { plane: "subject", mask: "subject-reflection", color: "#d6f5c8d8", shine: 0.52, width: "44%", height: "34%" },
      { plane: "near", mask: "near-reflection", color: "#e8ffdede", shine: 0.64, width: "42%", height: "32%" }
    ]
  }],
  ["kinkaku-mirror", {
    layers: kyotoLayers,
    speculars: [
      { plane: "subject", mask: "subject-reflection", color: "#fff0a8f2", shine: 0.82, width: "52%", height: "38%" },
      { plane: "near", mask: "near-reflection", color: "#ffe9b8d8", shine: 0.48, width: "40%", height: "30%" }
    ]
  }],
  ["kiyomizu-stage", {
    layers: kyotoLayers,
    speculars: [
      { plane: "subject", mask: "subject-reflection", color: "#ffd4a2e6", shine: 0.62, width: "46%", height: "34%" },
      { plane: "near", mask: "near-reflection", color: "#ffe0b4dd", shine: 0.54, width: "42%", height: "32%" }
    ]
  }],
  ["akihabara-plaza-light", {
    layers: ["distance", "subject", "near"],
    speculars: [
      { plane: "subject", mask: "reflection", color: "#fff1d3e8", shine: 0.8, width: "46%", height: "33%" }
    ]
  }],
  ["shibuya-daylight-glass", {
    layers: ["distance", "subject", "near"],
    speculars: [
      { plane: "subject", mask: "subject-reflection", color: "#d4fbfff0", shine: 0.72, width: "48%", height: "34%" },
      { plane: "near", mask: "near-reflection", color: "#e6fcfffa", shine: 0.82, width: "42%", height: "30%" }
    ]
  }]
]);
const coverReferences = new Map([
  ["skytree-jukken", ["十间桥看晴空塔", "https://livedoor.blogimg.jp/bluestylecom-skytree/imgs/9/b/9bb3af7a.jpg"]],
  ["akihabara-plaza-light", ["JR 秋叶原站电气街口对面的无线电会馆", "https://visit-chiyoda.tokyo/app/upload/spot_image/05c1dc58650ca30d01d5366ee0f2e9f1.jpg"]],
  ["shibuya-daylight-glass", ["从涩谷 SKY 屋顶沿室外扶梯下到 46 楼", "https://tokyosanpopo.com/wp-content/uploads/2019/11/IMG_6617.jpeg"]],
  ["fushimi-senbon", ["伏见稻荷大社 · 千本鸟居弯道与石灯笼", "https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg"]],
  ["arashiyama-bamboo", ["岚山竹林 · 嵯峨野竹林小道与黑穗垣", "https://commons.wikimedia.org/wiki/File:Bamboo_Forest,_Arashiyama,_Kyoto,_Japan.jpg"]],
  ["kinkaku-mirror", ["金阁寺 · 镜湖池畔金箔舍利殿与倒影", "https://commons.wikimedia.org/wiki/File:Water_reflection_of_Kinkaku-ji_Temple_a_sunny_day,_Kyoto,_Japan.jpg"]],
  ["kiyomizu-stage", ["清水寺 · 奥之院远眺悬造舞台与红叶谷", "https://commons.wikimedia.org/wiki/File:Kiyomizu-dera,_Kyoto,_November_2016_-01.jpg"]]
]);
const cardThemes = new Map([
  ["城市观景", "city"], ["街区", "street"], ["神社寺院", "temple"], ["自然景观", "nature"],
  ["动漫游戏取景", "anime"], ["任天堂", "arcade"], ["主题乐园", "park"]
]);
const placeScenes = new Map([
  ["wish-2", ["tokyo-tower", /东京塔|東京タワー|tokyo tower/i]],
  ["wish-3", ["akihabara-plaza-light", /秋[叶葉]原|akihabara/i]],
  ["wish-4", ["kabukicho", /歌舞伎町|kabukich[oō]/i]],
  ["wish-10", ["meiji", /明治神宫|明治神宮|meiji/i]],
  ["wish-11", ["fushimi-senbon", /伏见稻荷|伏見稲荷|fushimi/i]],
  ["wish-12", ["arashiyama-bamboo", /[岚嵐]山|arashiyama/i]],
  ["wish-13", ["kinkaku-mirror", /金[阁閣]寺|kinkaku/i]],
  ["wish-14", ["kiyomizu-stage", /清水寺|kiyomizu/i]],
  ["wish-21", ["sakura", /[樱桜]花|sakura/i]],
  ["wish-22", ["snow", /北海道.*雪|hokkaido.*snow/i]]
]);

function placePhoto(item) {
  const direct = referencePhotos.get(item.id);
  if (direct && direct.match.test(item.name)) return direct;
  for (const photo of referencePhotos.values()) {
    if (photo.match.test(item.name)) return photo;
  }
  return null;
}

function placeScene(item) {
  const photo = placePhoto(item);
  if (photo) return photo.scene;
  const direct = placeScenes.get(item.id);
  if (direct && direct[1].test(item.name)) return direct[0];
  for (const [scene, pattern] of placeScenes.values()) {
    if (pattern.test(item.name)) return scene;
  }
  return cardThemes.get(item.type) || "other";
}

function cardCover(item, loading = "lazy") {
  const scene = placeScene(item);
  const { layers, speculars } = sceneConfigs.get(scene) || defaultSceneConfig;
  const angleLabel = coverReferences.get(scene)?.[0];
  const coverLabel = angleLabel ? ' role="img" aria-label="' + esc(angleLabel) + '"' : "";
  const specularAttr = speculars.length ? ' data-has-specular="true"' : "";
  const layerHtml = layers.map((layer) => {
    const img = '<img class="cover-layer cover-' + layer + '" src="/illustrations/places/' +
      scene + "-" + layer + '.svg" alt="" loading="' + loading + '" decoding="async">';
    const specs = speculars
      .filter((s) => s.plane === layer)
      .map((s) => '<span class="cover-layer cover-' + layer + ' cover-specular" style="--spec-mask:url(\'/illustrations/places/' +
        scene + "-" + s.mask + ".svg');--spec-color:" + s.color + ";--spec-shine:" + s.shine +
        ";--spec-w:" + s.width + ";--spec-h:" + s.height + '" aria-hidden="true"></span>')
      .join("");
    return img + specs;
  }).join("");
  return '<div class="card-cover" data-scene="' + scene + '"' + specularAttr + coverLabel + ">" +
    '<div class="cover-scene">' + layerHtml + '<span class="cover-light" aria-hidden="true"></span></div></div>';
}

function card(item, index = 0) {
  const metaText = [item.region, item.type, item.season && item.season !== "未定" ? item.season : ""].filter(Boolean).join(" · ");
  const works = workValues(item);
  const isSaved = item.added === "已加入";
  let badge = "";
  if (item.priority === "优先") {
    badge = '<span class="card-badge">' + iconSvg.star + " 必去</span>";
  } else if (item.confirm === "待确认") {
    badge = '<span class="card-badge card-badge-pending">待核实</span>';
  }
  return '<article class="card" data-place-id="' + esc(item.id) + '" style="--i:' + index + '">' +
    '<div class="card-surface">' +
      '<button type="button" class="card-hit" data-detail="' + esc(item.id) + '" aria-haspopup="dialog" aria-label="查看详情：' + esc(item.name) + '"></button>' +
      '<div class="ticket-top">' +
        badge +
        '<button type="button" class="bookmark-btn' + (isSaved ? " is-saved" : "") + '" data-toggle-added="' + esc(item.id) + '" aria-pressed="' + isSaved + '" aria-label="' + esc((isSaved ? "移出行程：" : "加入收藏：") + item.name) + '" title="' + (isSaved ? "已加入行程（点击取消）" : "加入收藏") + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">" +
          '<span class="bookmark-orb" aria-hidden="true">' + (isSaved ? iconSvg.bookmarkSolid : iconSvg.bookmarkOutline) + "</span>" +
        "</button>" +
        cardCover(item) +
      "</div>" +
      '<div class="ticket-seam" aria-hidden="true">' + seamSvg + "</div>" +
      '<div class="ticket-stub">' +
        '<div class="stub-top">' +
          '<span class="stub-loc">' + esc(metaText) + "</span>" +
          (works.length ? '<span class="stub-work">' + esc(works[0]) + (works.length > 1 ? " +" + (works.length - 1) : "") + "</span>" : "") +
        "</div>" +
        "<h3>" + esc(item.name) + "</h3>" +
        (item.note ? '<p class="card-note">' + esc(item.note) + "</p>" : "") +
      "</div>" +
    "</div></article>";
}

function photoCredit(photo) {
  const original = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(photo.source);
  return '<p class="meta">' + esc(photo.caption) + ' · <a href="' + original + '" target="_blank" rel="noopener">' + esc(photo.author) +
    '</a> · <a href="https://creativecommons.org/licenses/' + (photo.licensePath || "by-sa/4.0") + '/" target="_blank" rel="noopener">CC ' + (photo.license || "BY-SA 4.0") + "</a>（缩放并转为 WebP）</p>";
}

const fujiArtwork = `<figure class="hero-art">
 <div class="fuji-scene" role="img" aria-label="神奈川海上绘景。特写巨浪与渔船，浪洞外是金色天空和富士山">
  <div class="fuji-stage" data-artwork="kanagawa-svg">
    <img class="wave-plane wave-plane-sky" src="/illustrations/kanagawa-sky.svg" width="1536" height="1024" alt="" draggable="false" fetchpriority="high">
    <img class="wave-plane wave-plane-swell" src="/illustrations/kanagawa-swell.svg" width="1536" height="1024" alt="" draggable="false">
    <img class="wave-plane wave-plane-breaker" src="/illustrations/kanagawa-breaker.svg" width="1536" height="1024" alt="" draggable="false" fetchpriority="high">
    <img class="wave-plane wave-plane-spray" src="/illustrations/kanagawa-spray.svg" width="1536" height="1024" alt="" draggable="false">
    <img class="wave-plane wave-plane-near-boat" src="/illustrations/kanagawa-skiff.svg" width="1536" height="1024" alt="" draggable="false">
    <img class="wave-plane wave-plane-front" src="/illustrations/kanagawa-front.svg" width="1536" height="1024" alt="" draggable="false">
    <img class="wave-plane wave-plane-grain" src="/illustrations/kanagawa-grain.svg" width="1536" height="1024" alt="" draggable="false">
   </div>
 </div>
 <figcaption><a href="https://www.metmuseum.org/art/collection/search/45434" target="_blank" rel="noopener">构图参考 · 神奈川冲浪里</a><button type="button" class="fuji-motion" aria-label="暂停插画动效">暂停</button></figcaption>
</figure>`;

function setUpFuji() {
  const artwork = main.querySelector(".hero-art");
  if (!artwork) return;
  const scene = artwork.querySelector(".fuji-scene");
  const toggle = artwork.querySelector(".fuji-motion");
  let pendingFrame = 0, pointer;
  function resetPerspective() {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    scene.removeAttribute("data-watching");
    for (const property of ["--wave-x", "--wave-y"]) scene.style.removeProperty(property);
  }
  function syncMotion() {
    artwork.toggleAttribute("data-paused", scenePaused);
    toggle.textContent = scenePaused ? "播放" : "暂停";
    toggle.setAttribute("aria-label", scenePaused ? "播放插画动效" : "暂停插画动效");
    if (scenePaused) resetPerspective();
  }
  syncMotion();
  toggle.addEventListener("click", () => { scenePaused = !scenePaused; syncMotion(); });
  scene.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches || scenePaused) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      const bounds = scene.getBoundingClientRect();
      const x = (pointer.x - bounds.left) / bounds.width;
      const y = (pointer.y - bounds.top) / bounds.height;
      scene.style.setProperty("--wave-x", (x * 2 - 1).toFixed(3));
      scene.style.setProperty("--wave-y", (y * 2 - 1).toFixed(3));
      scene.setAttribute("data-watching", "");
    });
  });
  scene.addEventListener("pointerleave", resetPerspective);
  scene.addEventListener("pointercancel", resetPerspective);
}

const japanMap = /* JAPAN_MAP_DATA */;

const prefectureMeta = {
  1: { name: "北海道", code: "HKD", zone: "北海道圈", flavor: "札幌夜景 · 雪原与知床" },
  2: { name: "青森县", code: "AOM", zone: "东北北", flavor: "津轻海峡 · 睡魔祭典" },
  3: { name: "岩手县", code: "IWT", zone: "东北太平洋", flavor: "陆中海岸 · 平泉古刹" },
  4: { name: "宫城县", code: "MYG", zone: "东北中心", flavor: "仙台杜之都 · 松岛湾" },
  5: { name: "秋田县", code: "AKT", zone: "东北日本海", flavor: "田泽湖 · 乳头温泉乡" },
  6: { name: "山形县", code: "YMG", zone: "东北日本海", flavor: "银山温泉 · 藏王树冰" },
  7: { name: "福岛县", code: "FKS", zone: "南东北", flavor: "磐梯山 · 大内宿茅草屋" },
  8: { name: "茨城县", code: "IBR", zone: "北关东", flavor: "日立海滨公园 · 鹿岛滩" },
  9: { name: "栃木县", code: "TCG", zone: "北关东", flavor: "日光东照宫 · 华严瀑布" },
  10: { name: "群马县", code: "GNM", zone: "北关东", flavor: "草津温泉 · 上毛三山" },
  11: { name: "埼玉县", code: "STM", zone: "首都圈", flavor: "川越小江户 · 秩父云海" },
  12: { name: "千叶县", code: "CHB", zone: "首都圈", flavor: "房总半岛 · 幕张海湾" },
  13: { name: "东京都", code: "TYO", zone: "关东核心", flavor: "东京湾 · 晴空塔与涩谷" },
  14: { name: "神奈川县", code: "KNG", zone: "首都圈", flavor: "湘南镰仓 · 横滨红砖" },
  15: { name: "新潟县", code: "NIG", zone: "甲信越", flavor: "佐渡岛 · 越后雪国" },
  16: { name: "富山县", code: "TYM", zone: "北陆", flavor: "立山黑部 · 雨晴海岸" },
  17: { name: "石川县", code: "ISK", zone: "北陆", flavor: "金泽兼六园 · 能登半岛" },
  18: { name: "福井县", code: "FKI", zone: "北陆", flavor: "东寻坊悬崖 · 越前海岸" },
  19: { name: "山梨县", code: "YMN", zone: "甲信", flavor: "富士五湖 · 甲府盆地" },
  20: { name: "长野县", code: "NGN", zone: "甲信", flavor: "轻井泽 · 上高地日本阿尔卑斯" },
  21: { name: "岐阜县", code: "GIF", zone: "东海", flavor: "白川乡合掌村 · 飞驒高山" },
  22: { name: "静冈县", code: "SZK", zone: "东海", flavor: "富士山南麓 · 伊豆骏河湾" },
  23: { name: "爱知县", code: "AIC", zone: "东海", flavor: "名古屋城 · 吉卜力公园" },
  24: { name: "三重县", code: "MIE", zone: "东海近畿", flavor: "伊势神宫 · 志摩英虞湾" },
  25: { name: "滋贺县", code: "SHG", zone: "关西圈", flavor: "琵琶湖 · 彦根与近江八景" },
  26: { name: "京都府", code: "KYO", zone: "关西古都", flavor: "鸭川鸟居 · 岚山琉璃光院" },
  27: { name: "大阪府", code: "OSA", zone: "关西湾区", flavor: "大阪湾 · 道顿堀与 USJ" },
  28: { name: "兵库县", code: "HYG", zone: "关西圈", flavor: "神户港区 · 姬路白鹭城" },
  29: { name: "奈良县", code: "NAR", zone: "关西圈", flavor: "奈良公园 · 春日大社古道" },
  30: { name: "和歌山县", code: "WKY", zone: "关西纪伊", flavor: "熊野古道 · 那智瀑布" },
  31: { name: "鸟取县", code: "TTR", zone: "山阴", flavor: "鸟取砂丘 · 柯南小镇" },
  32: { name: "岛根县", code: "SMN", zone: "山阴", flavor: "出云大社 · 宍道湖夕阳" },
  33: { name: "冈山县", code: "OKY", zone: "山阳", flavor: "仓敷美观 · 后乐园晴空" },
  34: { name: "广岛县", code: "HRS", zone: "山阳", flavor: "严岛海上鸟居 · 尾道坡道" },
  35: { name: "山口县", code: "YGC", zone: "中国西端", flavor: "角岛大桥 · 关门海峡" },
  36: { name: "德岛县", code: "TKS", zone: "四国东", flavor: "鸣门漩涡 · 祖谷溪蔓桥" },
  37: { name: "香川县", code: "KGW", zone: "四国北", flavor: "濑户内艺术岛 · 栗林公园" },
  38: { name: "爱媛县", code: "EHM", zone: "四国西", flavor: "道后温泉 · 下滩海岸电车" },
  39: { name: "高知县", code: "KOC", zone: "四国南", flavor: "四万十川 · 太平洋黑潮" },
  40: { name: "福冈县", code: "FKO", zone: "北九州", flavor: "博多运河 · 门司港怀旧区" },
  41: { name: "佐贺县", code: "SAG", zone: "北九州", flavor: "武雄温泉 · 有田烧古窑" },
  42: { name: "长崎县", code: "NGS", zone: "西九州", flavor: "稻佐山夜景 · 军舰岛海域" },
  43: { name: "熊本县", code: "KMM", zone: "中九州", flavor: "阿苏火山口 · 熊本城" },
  44: { name: "大分县", code: "OIT", zone: "东九州", flavor: "别府地狱泉 · 由布院晨雾" },
  45: { name: "宫崎县", code: "MYZ", zone: "南九州", flavor: "高千穗峡 · 日南海岸" },
  46: { name: "鹿儿岛县", code: "KGS", zone: "南九州", flavor: "樱岛火山 · 屋久岛绳文杉" },
  47: { name: "冲绳县", code: "OKN", zone: "琉球列岛", flavor: "古宇利海桥 · 庆良间蓝" },
  1300: { name: "伊豆群岛", code: "IZU", zone: "东京都离岛", flavor: "太平洋火山岛链 · 星空海湾" }
};

const cityTelemetry = {
  "北海道": { code: "SEC-01 // HKD", tag: "TERMINAL-01 // HKD", short: "S-01", coords: "43.06°N 141.35°E", transit: "札幌圈 · 飞约 1.5h", beacon: { x: 369.8, y: 100.3 } },
  "东京": { code: "SEC-13 // TYO", tag: "TERMINAL-13 // TYO", short: "S-13", coords: "35.69°N 139.69°E", transit: "东京湾 · 往京都 2h+", beacon: { x: 327.8, y: 334.8 } },
  "京都": { code: "SEC-26 // KYO", tag: "TERMINAL-26 // KYO", short: "S-26", coords: "35.01°N 135.77°E", transit: "古都 · 往大阪 30m", beacon: { x: 228.8, y: 356.3 } },
  "大阪": { code: "SEC-27 // OSA", tag: "TERMINAL-27 // OSA", short: "S-27", coords: "34.69°N 135.50°E", transit: "大阪湾 · 环球影城", beacon: { x: 222.1, y: 366.4 } },
  "关西其他": { code: "SEC-KS // KANSAI", tag: "TERMINAL-KS // KANSAI", short: "S-KS", coords: "34.72°N 135.58°E", transit: "滋贺 · 兵库 · 奈良 · 和歌山", beacon: { x: 226, y: 374 } },
  "地区待确认": { code: "SIG-00 // UNLOCATED", tag: "", short: "S-00", coords: "SCANNING...", transit: "待核实灵感线索", beacon: null }
};

const atlasBeacon = (key, fallback) => japanMap.cities.find((c) => c.key === key)?.beacon || fallback;
const bHokkaido = atlasBeacon("北海道", { x: 369.8, y: 100.3 });
const bTokyo = atlasBeacon("东京", { x: 327.8, y: 334.8 });
const bKyoto = atlasBeacon("京都", { x: 228.8, y: 356.3 });
const bOsaka = atlasBeacon("大阪", { x: 222.1, y: 366.4 });
const atlasRoutes3D = [
  {
    id: "hokkaido-tokyo",
    arc: `M${bHokkaido.x} ${bHokkaido.y} C428 164, 386 228, ${bTokyo.x} ${bTokyo.y}`,
    shadow: `M${bHokkaido.x} ${bHokkaido.y} C386 186, 344 244, ${bTokyo.x} ${bTokyo.y}`,
    dur: "3.6s",
    harmonics: [
      { id: "ht-hi", d: `M${bHokkaido.x} ${bHokkaido.y} C458 144, 418 214, ${bTokyo.x} ${bTokyo.y}`, dur: "3.1s", begin: "-1.1s" },
      { id: "ht-lo", d: `M${bHokkaido.x} ${bHokkaido.y} C402 180, 364 238, ${bTokyo.x} ${bTokyo.y}`, dur: "4.3s", begin: "-2.2s" }
    ]
  },
  {
    id: "tokyo-kyoto",
    arc: `M${bTokyo.x} ${bTokyo.y} Q276 306, ${bKyoto.x} ${bKyoto.y}`,
    shadow: `M${bTokyo.x} ${bTokyo.y} Q284 378, ${bKyoto.x} ${bKyoto.y}`,
    dur: "2.8s",
    harmonics: [
      { id: "tk-hi", d: `M${bTokyo.x} ${bTokyo.y} Q272 276, ${bKyoto.x} ${bKyoto.y}`, dur: "2.4s", begin: "-0.8s" },
      { id: "tk-lo", d: `M${bTokyo.x} ${bTokyo.y} Q280 326, ${bKyoto.x} ${bKyoto.y}`, dur: "3.3s", begin: "-1.6s" }
    ]
  },
  {
    id: "kyoto-osaka",
    arc: `M${bKyoto.x} ${bKyoto.y} Q212 355, ${bOsaka.x} ${bOsaka.y}`,
    shadow: `M${bKyoto.x} ${bKyoto.y} Q226 367, ${bOsaka.x} ${bOsaka.y}`,
    dur: "1.9s",
    harmonics: [
      { id: "ko-hi", d: `M${bKyoto.x} ${bKyoto.y} Q202 346, ${bOsaka.x} ${bOsaka.y}`, dur: "1.6s", begin: "-0.6s" }
    ]
  }
];
const atlasHorizonSignals = [[496, 336], [504, 184], [110, 232], [66, 324], [336, 486]];

function renderSpotlight(regionKey) {
  const listInRegion = items.filter((x) => inRegion(x, regionKey));
  const savedInRegion = listInRegion.filter((x) => x.added === "已加入").length;
  const preview = listInRegion.slice(0, 5);
  const desc = regionKey === "地区待确认"
    ? "具体城市或建筑名尚待确认的灵感，点下方标题可直接查看线索"
    : "共收录 " + listInRegion.length + " 处 · " + savedInRegion + " 处已加入行程";

  return '<div class="atlas-spotlight-head">' +
      "<h3>" + esc(regionKey) + "</h3>" +
      '<span class="atlas-spotlight-meta">' + listInRegion.length + " 处</span>" +
    "</div>" +
    '<p class="meta" style="margin:0;color:var(--muted);font-size:.8125rem">' + esc(desc) + "</p>" +
    '<div class="atlas-places">' +
      (preview.map((item) =>
        '<button type="button" class="atlas-place-chip" data-detail="' + esc(item.id) + '">' +
          (item.added === "已加入" ? '<span class="atlas-place-dot" aria-hidden="true"></span>' : "") +
          esc(item.name) +
        "</button>"
      ).join("") || '<span class="meta">暂未收录地点</span>') +
    "</div>" +
    '<div class="atlas-spotlight-foot">' +
      '<span style="color:var(--muted);font-size:.8125rem">' + (listInRegion.length > 5 ? "还有 " + (listInRegion.length - 5) + " 处…" : "点击地点可打开详情") + "</span>" +
      scoped({ region: regionKey }, "查看" + esc(regionKey) + "清单 →", "link") +
    "</div>";
}

function updateAtlasTelemetry() {
  const codeEl = $("atlas-telemetry-code");
  const captionEl = $("atlas-caption");
  if (!captionEl) return;
  const inspectId = scannedPrefId ?? pinnedPrefId;
  if (inspectId && prefectureMeta[inspectId]) {
    const meta = prefectureMeta[inspectId];
    const padId = inspectId === 1300 ? "13B" : String(inspectId).padStart(2, "0");
    if (codeEl) codeEl.textContent = "PREF-" + padId + " // " + meta.code;
    captionEl.textContent = meta.name + " · " + meta.flavor;
    return;
  }
  const city = japanMap.cities.find((c) => c.key === activeAtlasRegion);
  const tel = cityTelemetry[activeAtlasRegion];
  if (codeEl) {
    codeEl.textContent = tel ? tel.code : "SECTOR // " + activeAtlasRegion;
  }
  if (atlasStyle === "aegis" && tel) {
    captionEl.textContent = tel.coords + " · " + tel.transit;
  } else {
    captionEl.textContent = city?.caption || (activeAtlasRegion === "地区待确认"
      ? "待核实 · 城市待定线索"
      : activeAtlasRegion + " · 列岛补充区域");
  }
}

function syncScannedPrefDom() {
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  const targetId = scannedPrefId ?? pinnedPrefId;
  atlas.querySelectorAll(".atlas-pref[data-pref-id], .atlas-okinawa-card[data-pref-id]").forEach((el) => {
    el.classList.toggle("is-scanned", targetId !== null && Number(el.dataset.prefId) === targetId);
  });
}

function selectAtlasRegion(regionKey) {
  activeAtlasRegion = regionKey;
  pinnedPrefId = null;
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  const city = japanMap.cities.find((c) => c.key === regionKey);
  const activeRoutes = new Set(city?.routes || []);
  atlas.querySelectorAll(".atlas-pin[data-atlas-region], .atlas-station[data-atlas-region]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.atlasRegion === regionKey));
  });
  atlas.querySelectorAll(".atlas-pref[data-atlas-region]").forEach((pref) => {
    pref.classList.toggle("is-active", pref.dataset.atlasRegion === regionKey);
  });
  atlas.querySelectorAll(".atlas-beacon[data-beacon]").forEach((beacon) => {
    beacon.classList.toggle("is-active", beacon.dataset.beacon === regionKey);
  });
  atlas.querySelectorAll(".atlas-leader[data-leader]").forEach((line) => {
    line.classList.toggle("is-active", line.dataset.leader === regionKey);
  });
  atlas.querySelectorAll("[data-route]").forEach((path) => {
    path.classList.toggle("is-active", activeRoutes.has(path.dataset.route));
  });

  const liftEl = $("atlas-active-lift");
  if (liftEl) {
    const activePrefs = regionKey === "地区待确认"
      ? []
      : japanMap.prefectures.filter((p) => p.r === regionKey);
    if (!activePrefs.length) {
      liftEl.innerHTML = "";
    } else {
      const pathsHtml = activePrefs.map((p) => '<path fill-rule="evenodd" d="' + p.d + '"/>').join("");
      liftEl.innerHTML =
        '<g class="atlas-active-shadow" transform="translate(2.6, 5.5)">' + pathsHtml + "</g>" +
        '<g class="atlas-active-wall-2" transform="translate(-0.2, -1.6)">' + pathsHtml + "</g>" +
        '<g class="atlas-active-wall-1" transform="translate(-0.7, -3.1)">' + pathsHtml + "</g>" +
        '<g class="atlas-active-top" transform="translate(-1.2, -4.4)">' + pathsHtml + "</g>";
    }
  }

  const tel = cityTelemetry[regionKey];
  const pt = city?.beacon || tel?.beacon || null;
  const reticle = $("atlas-reticle");
  const spire = $("atlas-spire");
  for (const fx of [reticle, spire]) {
    if (!fx) continue;
    if (!pt) {
      fx.setAttribute("data-hidden", "true");
    } else {
      fx.removeAttribute("data-hidden");
      fx.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
    }
  }
  if (reticle && pt && !reducedMotion.matches) {
    const wave = reticle.querySelector(".atlas-shockwave");
    if (wave) {
      wave.classList.remove("is-pinging");
      void wave.getBoundingClientRect();
      wave.classList.add("is-pinging");
    }
  }
  const termTag = $("atlas-terminal-tag");
  if (termTag) termTag.textContent = tel?.tag || "";

  syncScannedPrefDom();
  updateAtlasTelemetry();
  const box = $("atlas-spotlight");
  if (box) box.innerHTML = renderSpotlight(regionKey);
}

function setAtlasStyle(style) {
  if (style !== "relief" && style !== "aegis") return;
  atlasStyle = style;
  try { localStorage.setItem("atlasStyle", style); } catch {}
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  atlas.dataset.mapStyle = style;
  atlas.querySelectorAll("[data-map-style-btn]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.mapStyleBtn === style));
  });
  const cornerMark = atlas.querySelector(".atlas-hud-mark");
  if (cornerMark) cornerMark.textContent = style === "aegis" ? "SECTOR // JP-47" : "RELIEF // JP-47";
  updateAtlasTelemetry();
}

function setAtlasView(mode) {
  if (mode !== "3d" && mode !== "flat") return;
  atlasView = mode;
  try { localStorage.setItem("atlasView", mode); } catch {}
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  atlas.dataset.mapView = mode;
  const btn = atlas.querySelector("[data-map-view-toggle]");
  if (btn) btn.setAttribute("aria-pressed", String(mode === "3d"));
  if (mode === "flat") {
    const wrap = atlas.querySelector(".atlas-map-wrap");
    if (wrap) {
      wrap.removeAttribute("data-tilting");
      for (const prop of ["--atlas-px", "--atlas-py", "--atlas-lx", "--atlas-ly"]) wrap.style.removeProperty(prop);
    }
  }
}

function setUpAtlas() {
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  const wrap = atlas.querySelector(".atlas-map-wrap");
  if (!wrap) return;
  let frame = 0, pointer = null;

  function resetParallax() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    wrap.removeAttribute("data-tilting");
    for (const prop of ["--atlas-px", "--atlas-py", "--atlas-lx", "--atlas-ly"]) wrap.style.removeProperty(prop);
  }

  wrap.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches || atlasView !== "3d") return;
    pointer = { x: event.clientX, y: event.clientY };
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const clamp01 = (v) => Math.min(1, Math.max(0, v));
      const nx = clamp01((pointer.x - rect.left) / rect.width);
      const ny = clamp01((pointer.y - rect.top) / rect.height);
      wrap.style.setProperty("--atlas-px", (nx * 2 - 1).toFixed(3));
      wrap.style.setProperty("--atlas-py", (ny * 2 - 1).toFixed(3));
      wrap.style.setProperty("--atlas-lx", (nx * 100).toFixed(1) + "%");
      wrap.style.setProperty("--atlas-ly", (ny * 100).toFixed(1) + "%");
      wrap.setAttribute("data-tilting", "");
    });
  });

  wrap.addEventListener("pointerleave", () => {
    resetParallax();
    if (scannedPrefId !== null) {
      scannedPrefId = null;
      syncScannedPrefDom();
      updateAtlasTelemetry();
    }
  });
  wrap.addEventListener("pointercancel", resetParallax);

  wrap.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const pref = event.target.closest("[data-pref-id]");
    const nextId = pref ? Number(pref.dataset.prefId) : null;
    if (nextId !== scannedPrefId) {
      scannedPrefId = nextId;
      syncScannedPrefDom();
      updateAtlasTelemetry();
    }
  });

  wrap.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch") return;
    if (!event.relatedTarget || !wrap.contains(event.relatedTarget) || !event.relatedTarget.closest?.("[data-pref-id]")) {
      if (scannedPrefId !== null) {
        scannedPrefId = null;
        syncScannedPrefDom();
        updateAtlasTelemetry();
      }
    }
  });
}

function overview() {
  const total = items.length;
  const savedCount = items.filter((x) => x.added === "已加入").length;
  const priorityItems = items.filter((x) => x.priority === "优先");
  const pendingCount = items.filter((x) => x.confirm === "待确认").length;
  const atlasRegionKeys = [...japanMap.cities.map((c) => c.key), "地区待确认"];
  const extraAreas = [...new Set(items.map((x) => x.region))].filter((r) => !atlasRegionKeys.includes(r));
  const stationKeys = [...atlasRegionKeys, ...extraAreas];
  if (!stationKeys.includes(activeAtlasRegion)) activeAtlasRegion = "东京";

  const planParts = [plan.timing, plan.days ? plan.days + " 天" : "", plan.budget].filter(Boolean);
  const kicker = planParts.length ? planParts.join(" · ") : "随时记录想去的日本街景、作品取景与季节";
  const tbdCount = items.filter((i) => inRegion(i, "地区待确认")).length;
  const silhouettePaths = japanMap.prefectures.map((p) => '<path fill-rule="evenodd" d="' + p.d + '"/>').join("");

  main.innerHTML =
    '<section class="hero">' +
      '<div class="hero-content">' +
        '<div class="hero-kicker"><span class="hero-kicker-dot" aria-hidden="true"></span><span>' + esc(kicker) + "</span></div>" +
        "<h1>日本旅行手账</h1>" +
        '<p class="hero-lead">从东京开始。把想去的城市风景、作品里的场景和想看的季节，整理成一张张旅行票根。</p>' +
        '<div class="hero-summary" id="hero-summary">' +
          "<div>" + total + "<span>处灵感</span></div>" +
          "<div>" + savedCount + "<span>已收藏</span></div>" +
          "<div>" + priorityItems.length + "<span>必去</span></div>" +
          (pendingCount ? "<div>" + pendingCount + "<span>待核实</span></div>" : "") +
        "</div>" +
        '<div class="hero-actions">' +
          scoped({}, "浏览清单", "button hero-cta") +
          '<a class="button button-glass" href="#check">出发准备 →</a>' +
        "</div>" +
      "</div>" +
      fujiArtwork +
    "</section>" +
    '<div class="section-title"><h2>列岛航线</h2><p>自由切换「简约浮雕 / 十三机兵」微 3D 沙盘，点选或扫描 47 都道府县</p></div>' +
    '<section class="japan-atlas" data-map-style="' + esc(atlasStyle) + '" data-map-view="' + esc(atlasView) + '" aria-label="日本列岛航线图">' +
      '<div class="atlas-map-wrap">' +
        '<div class="atlas-stage">' +
          '<svg class="atlas-svg" viewBox="' + esc(japanMap.viewBox) + '" role="img" aria-label="日本列岛 47 都道府县微 3D 交互地图">' +
            "<defs>" +
              '<g id="atlas-land-silhouette">' + silhouettePaths + "</g>" +
              '<linearGradient id="atlas-land-grad" x1="14%" y1="6%" x2="88%" y2="94%">' +
                '<stop offset="0%" stop-color="var(--atlas-land-hi)"/>' +
                '<stop offset="52%" stop-color="var(--atlas-land-mid)"/>' +
                '<stop offset="100%" stop-color="var(--atlas-land-lo)"/>' +
              "</linearGradient>" +
              '<linearGradient id="atlas-land-active-grad" x1="8%" y1="0%" x2="92%" y2="100%">' +
                '<stop offset="0%" stop-color="var(--atlas-active-hi)"/>' +
                '<stop offset="100%" stop-color="var(--atlas-active-lo)"/>' +
              "</linearGradient>" +
              '<linearGradient id="atlas-filament-grad" x1="0%" y1="100%" x2="0%" y2="0%">' +
                '<stop offset="0%" stop-color="var(--atlas-pillar-base)" stop-opacity="0.96"/>' +
                '<stop offset="45%" stop-color="var(--atlas-pillar-mid)" stop-opacity="0.44"/>' +
                '<stop offset="100%" stop-color="var(--atlas-pillar-top)" stop-opacity="0"/>' +
              "</linearGradient>" +
              '<radialGradient id="atlas-beacon-flare-grad" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="var(--atlas-pillar-base)" stop-opacity="0.46"/>' +
                '<stop offset="55%" stop-color="var(--atlas-pillar-mid)" stop-opacity="0.14"/>' +
                '<stop offset="100%" stop-color="var(--atlas-pillar-top)" stop-opacity="0"/>' +
              "</radialGradient>" +
              '<radialGradient id="atlas-aegis-field-grad" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="var(--atlas-aegis-field)" stop-opacity="0.34"/>' +
                '<stop offset="68%" stop-color="var(--atlas-aegis-field)" stop-opacity="0.1"/>' +
                '<stop offset="93%" stop-color="var(--atlas-aegis-field)" stop-opacity="0.28"/>' +
                '<stop offset="100%" stop-color="var(--atlas-aegis-field)" stop-opacity="0"/>' +
              "</radialGradient>" +
              '<radialGradient id="atlas-radar-bloom" cx="50%" cy="50%" r="55%">' +
                '<stop offset="0%" stop-color="var(--atlas-bloom)" stop-opacity="1"/>' +
                '<stop offset="62%" stop-color="var(--atlas-bloom)" stop-opacity="0.34"/>' +
                '<stop offset="100%" stop-color="var(--atlas-bloom)" stop-opacity="0"/>' +
              "</radialGradient>" +
              '<radialGradient id="atlas-dusk-glow" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="var(--atlas-dusk)" stop-opacity="1"/>' +
                '<stop offset="56%" stop-color="var(--atlas-dusk)" stop-opacity="0.32"/>' +
                '<stop offset="100%" stop-color="var(--atlas-dusk)" stop-opacity="0"/>' +
              "</radialGradient>" +
              '<radialGradient id="atlas-horizon-glow" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="var(--atlas-horizon)" stop-opacity="1"/>' +
                '<stop offset="65%" stop-color="var(--atlas-horizon)" stop-opacity="0.25"/>' +
                '<stop offset="100%" stop-color="var(--atlas-horizon)" stop-opacity="0"/>' +
              "</radialGradient>" +
              '<radialGradient id="atlas-grid-mask-grad" cx="50%" cy="50%" r="52%">' +
                '<stop offset="0%" stop-color="#fff" stop-opacity="1"/>' +
                '<stop offset="68%" stop-color="#fff" stop-opacity="0.72"/>' +
                '<stop offset="100%" stop-color="#fff" stop-opacity="0.26"/>' +
              "</radialGradient>" +
              '<mask id="atlas-grid-fade"><rect x="-320" y="-320" width="1200" height="1200" fill="url(#atlas-grid-mask-grad)"/></mask>' +
              '<pattern id="atlas-cross-grid" width="48" height="48" patternUnits="userSpaceOnUse">' +
                '<path d="M48 0H0V48" fill="none" stroke="var(--atlas-grid)" stroke-width="0.4"/>' +
                '<path d="M24 21.8V26.2 M21.8 24H26.2" fill="none" stroke="var(--atlas-cross)" stroke-width="0.65"/>' +
              "</pattern>" +
              '<pattern id="atlas-land-topo" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">' +
                '<line x1="0" y1="6" x2="12" y2="6" stroke="var(--atlas-topo-line)" stroke-width="0.55"/>' +
              "</pattern>" +
              '<filter id="atlas-soft-shadow" x="-16%" y="-16%" width="132%" height="132%">' +
                '<feGaussianBlur stdDeviation="5"/>' +
              "</filter>" +
              '<filter id="atlas-glow" x="-35%" y="-35%" width="170%" height="170%">' +
                '<feGaussianBlur stdDeviation="2.2" result="b"/>' +
                '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
              "</filter>" +
              '<filter id="atlas-bokeh-blur" x="-80%" y="-80%" width="260%" height="260%">' +
                '<feGaussianBlur stdDeviation="2.1"/>' +
              "</filter>" +
              atlasRoutes3D.map((rt) =>
                '<path id="route-arc-' + esc(rt.id) + '" d="' + rt.arc + '"/>' +
                rt.harmonics.map((h) => '<path id="route-arc-' + esc(h.id) + '" d="' + h.d + '"/>').join("")
              ).join("") +
            "</defs>" +
            '<g class="atlas-sea-layer" aria-hidden="true">' +
              '<ellipse class="atlas-sea-bloom" cx="282" cy="296" rx="310" ry="285" fill="url(#atlas-radar-bloom)"/>' +
              '<circle class="atlas-dusk-wash" cx="486" cy="74" r="320" fill="url(#atlas-dusk-glow)"/>' +
              '<circle class="atlas-horizon-wash" cx="84" cy="480" r="280" fill="url(#atlas-horizon-glow)"/>' +
              '<rect class="atlas-cross-layer" x="-320" y="-320" width="1200" height="1200" fill="url(#atlas-cross-grid)" mask="url(#atlas-grid-fade)"/>' +
              '<g class="atlas-astrolabe">' +
                '<circle cx="280" cy="296" r="148"/>' +
                '<circle cx="280" cy="296" r="240"/>' +
                '<path class="atlas-astrolabe-ticks" d="M280 53L283 56L280 59L277 56Z M520 293L523 296L520 299L517 296Z M280 533L283 536L280 539L277 536Z M40 293L43 296L40 299L37 296Z"/>' +
              "</g>" +
              '<g class="atlas-horizon-signals">' +
                atlasHorizonSignals.map(([sx, sy], idx) =>
                  '<g class="atlas-signal-node sig-' + (idx % 2) + '" transform="translate(' + sx + " " + sy + ')">' +
                    '<circle class="atlas-signal-ring" cx="0" cy="0" r="8.5"/>' +
                    '<path class="atlas-signal-mark" d="M0 -3.6L3.6 0L0 3.6L-3.6 0Z"/>' +
                  "</g>"
                ).join("") +
              "</g>" +
              '<g class="atlas-bokeh-layer" filter="url(#atlas-bokeh-blur)">' +
                '<circle class="atlas-bokeh bokeh-warm bokeh-a" cx="456" cy="112" r="4.2"/>' +
                '<circle class="atlas-bokeh bokeh-cool bokeh-b" cx="196" cy="96" r="2.8"/>' +
                '<circle class="atlas-bokeh bokeh-warm bokeh-b" cx="488" cy="204" r="2.4"/>' +
                '<circle class="atlas-bokeh bokeh-cool bokeh-a" cx="122" cy="158" r="3.4"/>' +
                '<circle class="atlas-bokeh bokeh-warm bokeh-a" cx="448" cy="318" r="3.1"/>' +
                '<circle class="atlas-bokeh bokeh-cool bokeh-b" cx="88" cy="292" r="2.2"/>' +
                '<circle class="atlas-bokeh bokeh-warm bokeh-b" cx="348" cy="422" r="2.8"/>' +
                '<circle class="atlas-bokeh bokeh-cool bokeh-a" cx="152" cy="462" r="3.6"/>' +
              "</g>" +
              '<g class="atlas-graticule">' +
                japanMap.graticule.lat.map((g) => '<line x1="-320" y1="' + g.y + '" x2="880" y2="' + g.y + '"/><text x="536" y="' + (g.y - 4) + '" text-anchor="end">' + esc(g.label) + "</text>").join("") +
                japanMap.graticule.lon.map((g, idx) => '<line x1="' + g.x + '" y1="-320" x2="' + g.x + '" y2="880"/>' + (idx > 0 ? '<text x="' + (g.x + 4) + '" y="22">' + esc(g.label) + "</text>" : "")).join("") +
              "</g>" +
              '<text class="atlas-sea-label" x="156" y="210" transform="rotate(-24 156 210)">日 本 海</text>' +
              '<text class="atlas-sea-label" x="454" y="268" transform="rotate(-22 454 268)">太 平 洋</text>' +
            "</g>" +
            '<g class="atlas-relief-stack" aria-hidden="true">' +
              '<use class="atlas-cast-shadow" href="#atlas-land-silhouette" transform="translate(5, 13)" filter="url(#atlas-soft-shadow)"/>' +
              '<use class="atlas-extrude atlas-extrude-4" href="#atlas-land-silhouette" transform="translate(2.4, 7.6)"/>' +
              '<use class="atlas-extrude atlas-extrude-3" href="#atlas-land-silhouette" transform="translate(1.8, 5.7)"/>' +
              '<use class="atlas-extrude atlas-extrude-2" href="#atlas-land-silhouette" transform="translate(1.2, 3.8)"/>' +
              '<use class="atlas-extrude atlas-extrude-1" href="#atlas-land-silhouette" transform="translate(0.6, 1.9)"/>' +
            "</g>" +
            '<g class="atlas-archipelago">' +
              japanMap.prefectures.map((p) => {
                const meta = prefectureMeta[p.id];
                return '<path class="atlas-pref' + (p.r ? " is-interactive" : " is-scannable") + '" fill-rule="evenodd" d="' + p.d + '" data-pref-id="' + p.id + '"' +
                  (p.r ? ' data-atlas-region="' + esc(p.r) + '"' : "") +
                  (meta ? ' aria-label="' + esc(meta.name) + '"' : "") + "/>";
              }).join("") +
              '<use class="atlas-topo-overlay" href="#atlas-land-silhouette" fill="url(#atlas-land-topo)" aria-hidden="true"/>' +
            "</g>" +
            '<g class="atlas-active-lift" id="atlas-active-lift" aria-hidden="true"></g>' +
            '<g class="atlas-city-lights" aria-hidden="true">' +
              '<circle cx="326.5" cy="334.2" r="0.95"/><circle cx="328.8" cy="335.6" r="0.75"/><circle cx="324.2" cy="336.1" r="0.8"/><circle cx="322.8" cy="339" r="0.75"/>' +
              '<circle cx="228.5" cy="356.6" r="0.85"/><circle cx="221.9" cy="366.8" r="0.9"/><circle cx="217.5" cy="366.2" r="0.75"/>' +
              '<circle cx="261.8" cy="356.2" r="0.8"/><circle cx="96.2" cy="400.4" r="0.85"/><circle cx="156.2" cy="376.4" r="0.7"/><circle cx="373.4" cy="241.5" r="0.7"/><circle cx="369.5" cy="100.8" r="0.85"/>' +
            "</g>" +
            '<g class="atlas-routes" aria-hidden="true">' +
              atlasRoutes3D.map((rt) =>
                '<g class="atlas-route-group" data-route="' + esc(rt.id) + '">' +
                  '<path class="atlas-route-shadow" data-route="' + esc(rt.id) + '" d="' + rt.shadow + '"/>' +
                  rt.harmonics.map((h) => '<path class="atlas-route-harmonic" data-route="' + esc(rt.id) + '" d="' + h.d + '"/>').join("") +
                  '<path class="atlas-route-glow" data-route="' + esc(rt.id) + '" d="' + rt.arc + '"/>' +
                  '<path class="atlas-route-core" data-route="' + esc(rt.id) + '" d="' + rt.arc + '"/>' +
                  '<path class="atlas-route-dash" data-route="' + esc(rt.id) + '" d="' + rt.arc + '"/>' +
                  '<g class="atlas-route-packet" data-route="' + esc(rt.id) + '">' +
                    '<circle class="atlas-packet-halo" r="5.5"/>' +
                    '<circle class="atlas-packet-core" r="1.7"/>' +
                    '<animateMotion dur="' + rt.dur + '" repeatCount="indefinite" rotate="auto"><mpath href="#route-arc-' + esc(rt.id) + '"/></animateMotion>' +
                  "</g>" +
                  rt.harmonics.map((h) =>
                    '<g class="atlas-route-packet atlas-harmonic-packet" data-route="' + esc(rt.id) + '">' +
                      '<circle class="atlas-packet-halo" r="4"/>' +
                      '<circle class="atlas-packet-core" r="1.35"/>' +
                      '<animateMotion dur="' + h.dur + '" begin="' + h.begin + '" repeatCount="indefinite" rotate="auto"><mpath href="#route-arc-' + esc(h.id) + '"/></animateMotion>' +
                    "</g>"
                  ).join("") +
                "</g>"
              ).join("") +
            "</g>" +
            '<g class="atlas-tactical-fx" aria-hidden="true">' +
              '<g class="atlas-reticle" id="atlas-reticle">' +
                '<circle class="atlas-aegis-field" cx="0" cy="0" r="46" fill="url(#atlas-aegis-field-grad)"/>' +
                '<circle class="atlas-aegis-scale" cx="0" cy="0" r="52"/>' +
                '<circle class="atlas-aegis-perimeter" cx="0" cy="0" r="46"/>' +
                '<circle class="atlas-reticle-aura" cx="0" cy="0" r="18" fill="url(#atlas-beacon-flare-grad)"/>' +
                '<circle class="atlas-shockwave" cx="0" cy="0" r="14"/>' +
                '<circle class="atlas-reticle-outer" cx="0" cy="0" r="28"/>' +
                '<circle class="atlas-reticle-mid" cx="0" cy="0" r="16"/>' +
                '<path class="atlas-reticle-hex" d="M0 -11L9.5 -5.5V5.5L0 11L-9.5 5.5V-5.5Z"/>' +
                '<path class="atlas-reticle-ticks" d="M0 -57V-53 M0 53V57 M-57 0H-53 M53 0H57"/>' +
              "</g>" +
              '<g class="atlas-spire" id="atlas-spire">' +
                '<line class="atlas-spire-aura" x1="0" y1="0" x2="0" y2="-52"/>' +
                '<line class="atlas-spire-core" x1="0" y1="0" x2="0" y2="-54"/>' +
                '<path class="atlas-spire-star" d="M0 -5.5L1.2 -1.2L5.5 0L1.2 1.2L0 5.5L-1.2 1.2L-5.5 0L-1.2 -1.2Z"/>' +
                '<ellipse class="atlas-spire-ring atlas-spire-ring-1" cx="0" cy="-16" rx="8" ry="2.6"/>' +
                '<ellipse class="atlas-spire-ring atlas-spire-ring-2" cx="0" cy="-34" rx="5.2" ry="1.8"/>' +
                '<polyline class="atlas-term-line" points="4,-38 14,-46 24,-46"/>' +
                '<text class="atlas-terminal-tag" id="atlas-terminal-tag" x="27" y="-43"></text>' +
              "</g>" +
            "</g>" +
            '<g class="atlas-leaders" aria-hidden="true">' +
              japanMap.cities.map((c) =>
                '<polyline class="atlas-leader" data-leader="' + esc(c.key) + '" points="' + c.leader.map((pt) => pt.join(",")).join(" ") + '"/>'
              ).join("") +
            "</g>" +
            '<g class="atlas-beacons">' +
              japanMap.cities.map((c) =>
                '<g class="atlas-beacon" data-beacon="' + esc(c.key) + '" data-atlas-region="' + esc(c.key) + '">' +
                  '<circle class="atlas-beacon-hit" cx="' + c.beacon.x + '" cy="' + c.beacon.y + '" r="13"/>' +
                  '<circle class="atlas-beacon-pulse" cx="' + c.beacon.x + '" cy="' + c.beacon.y + '" r="6"/>' +
                  '<path class="atlas-beacon-glyph" d="M' + c.beacon.x + " " + (c.beacon.y - 8.5) + "L" + (c.beacon.x + 8.5) + " " + c.beacon.y + "L" + c.beacon.x + " " + (c.beacon.y + 8.5) + "L" + (c.beacon.x - 8.5) + " " + c.beacon.y + 'Z"/>' +
                  '<circle class="atlas-beacon-ring" cx="' + c.beacon.x + '" cy="' + c.beacon.y + '" r="6"/>' +
                  '<circle class="atlas-beacon-core" cx="' + c.beacon.x + '" cy="' + c.beacon.y + '" r="3"/>' +
                "</g>"
              ).join("") +
            "</g>" +
          "</svg>" +
          '<div class="atlas-pins-layer">' +
            japanMap.cities.map((c) => {
              const count = items.filter((i) => inRegion(i, c.key)).length;
              const tel = cityTelemetry[c.key];
              return '<button type="button" class="atlas-pin" data-atlas-region="' + esc(c.key) + '" data-anchor="' + esc(c.anchor.align) + '" aria-pressed="' + (activeAtlasRegion === c.key) + '" style="left:' + (c.anchor.x / 5.6).toFixed(2) + "%;top:" + (c.anchor.y / 5.6).toFixed(2) + '%">' +
                '<span class="atlas-pin-dot" aria-hidden="true"></span>' +
                (tel?.short ? '<span class="atlas-pin-sec">' + esc(tel.short) + "</span>" : "") +
                "<span>" + esc(c.label) + "</span>" +
                '<span class="atlas-pin-count">' + count + "</span>" +
              "</button>";
            }).join("") +
          "</div>" +
        "</div>" +
        '<div class="atlas-hud-glass" aria-hidden="true"></div>' +
        '<span class="atlas-hud-mark" aria-hidden="true">' + (atlasStyle === "aegis" ? "SECTOR // JP-47" : "RELIEF // JP-47") + "</span>" +
        '<div class="atlas-controls">' +
          '<div class="atlas-mode-group" role="group" aria-label="地图视觉风格">' +
            '<button type="button" class="atlas-mode-btn" data-map-style-btn="relief" aria-pressed="' + (atlasStyle === "relief") + '">简约浮雕</button>' +
            '<button type="button" class="atlas-mode-btn" data-map-style-btn="aegis" aria-pressed="' + (atlasStyle === "aegis") + '">十三机兵</button>' +
          "</div>" +
          '<button type="button" class="atlas-view-btn" data-map-view-toggle aria-pressed="' + (atlasView === "3d") + '" title="切换 3D 倾斜沙盘 / 平面俯视">3D</button>' +
        "</div>" +
        '<button type="button" class="atlas-pin atlas-pin-tbd" data-atlas-region="地区待确认" aria-pressed="' + (activeAtlasRegion === "地区待确认") + '">' +
          '<span class="atlas-pin-dot" aria-hidden="true"></span>' +
          '<span>待核实<span class="atlas-pin-tbd-ext">线索</span></span>' +
          '<span class="atlas-pin-count">' + tbdCount + "</span>" +
        "</button>" +
        '<div class="atlas-telemetry" id="atlas-telemetry" aria-live="polite">' +
          '<span class="atlas-telemetry-code" id="atlas-telemetry-code"></span>' +
          '<span class="atlas-telemetry-text" id="atlas-caption"></span>' +
        "</div>" +
        '<button type="button" class="atlas-okinawa-card" data-pref-id="47" aria-label="冲绳县 · 琉球列岛">' +
          '<span class="atlas-okinawa-label">SUB-47 · 冲绳</span>' +
          '<svg class="atlas-okinawa-svg" viewBox="404 460 128 82" aria-hidden="true">' +
            "<defs>" +
              '<path id="atlas-okinawa-shape" fill-rule="evenodd" d="' + japanMap.okinawa + '"/>' +
              '<linearGradient id="atlas-ok-grad" x1="14%" y1="6%" x2="88%" y2="94%">' +
                '<stop offset="0%" stop-color="var(--atlas-land-hi)"/>' +
                '<stop offset="52%" stop-color="var(--atlas-land-mid)"/>' +
                '<stop offset="100%" stop-color="var(--atlas-land-lo)"/>' +
              "</linearGradient>" +
              '<filter id="atlas-ok-shadow" x="-20%" y="-20%" width="140%" height="140%">' +
                '<feGaussianBlur stdDeviation="2.6"/>' +
              "</filter>" +
            "</defs>" +
            '<use class="atlas-cast-shadow" href="#atlas-okinawa-shape" transform="translate(2.4, 6)" filter="url(#atlas-ok-shadow)"/>' +
            '<use class="atlas-extrude atlas-extrude-3" href="#atlas-okinawa-shape" transform="translate(1.4, 4.2)"/>' +
            '<use class="atlas-extrude atlas-extrude-2" href="#atlas-okinawa-shape" transform="translate(0.9, 2.8)"/>' +
            '<use class="atlas-extrude atlas-extrude-1" href="#atlas-okinawa-shape" transform="translate(0.45, 1.4)"/>' +
            '<path class="atlas-pref atlas-okinawa" data-pref-id="47" fill-rule="evenodd" d="' + japanMap.okinawa + '"/>' +
          "</svg>" +
        "</button>" +
      "</div>" +
      '<div class="atlas-side">' +
        '<div class="atlas-stations" role="group" aria-label="城市航站列表">' +
          stationKeys.map((key) => {
            const count = items.filter((i) => inRegion(i, key)).length;
            return '<button type="button" class="atlas-station" data-atlas-region="' + esc(key) + '" aria-pressed="' + (activeAtlasRegion === key) + '">' +
              "<span>" + esc(key) + "</span><small>" + count + " 处</small>" +
            "</button>";
          }).join("") +
        "</div>" +
        '<div class="atlas-spotlight" id="atlas-spotlight">' + renderSpotlight(activeAtlasRegion) + "</div>" +
      "</div>" +
    "</section>" +
    '<div class="section-title" id="priorities"><h2>重点必去</h2>' + scoped({ only: "priority" }, "查看全部必去 →") + "</div>" +
    '<div class="cards priority-cards">' + (priorityItems.map((item, idx) => card(item, idx)).join("") || '<p class="empty">还没有标为「必去」的地点，可在地点详情中点亮。</p>') + "</div>";

  setUpFuji();
  setUpAtlas();
  selectAtlasRegion(activeAtlasRegion);
}

const listBannerLayers = ["sky", "mountains", "landmarks", "glow", "foreground"];

function setUpListBanner() {
  const banner = main.querySelector(".list-heading");
  if (!banner) return;
  let frame = 0, pointer = null;
  function resetBanner() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    banner.removeAttribute("data-banner-active");
    banner.style.removeProperty("--banner-x");
    banner.style.removeProperty("--banner-y");
  }
  banner.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || !finePointer.matches || event.pointerType === "touch") return;
    pointer = { x: event.clientX, y: event.clientY };
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = banner.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const clamp = (v) => Math.min(1, Math.max(0, v));
      const x = clamp((pointer.x - rect.left) / rect.width);
      const y = clamp((pointer.y - rect.top) / rect.height);
      banner.style.setProperty("--banner-x", (2 * x - 1).toFixed(3));
      banner.style.setProperty("--banner-y", (2 * y - 1).toFixed(3));
      banner.setAttribute("data-banner-active", "");
    });
  });
  banner.addEventListener("pointerleave", resetBanner);
  banner.addEventListener("pointercancel", resetBanner);
}

function list(animate = false) {
  const total = items.length;
  const savedCount = items.filter((x) => x.added === "已加入").length;
  const baseRegions = [
    ["", "全部"],
    ["东京", "东京"],
    ["京都", "京都"],
    ["大阪", "大阪"],
    ["北海道", "北海道"]
  ];
  const knownRegionKeys = new Set([...baseRegions.map(([val]) => val), "地区待确认"]);
  const extraRegions = [...new Set(items.map((x) => x.region))]
    .filter((r) => r && !knownRegionKeys.has(r))
    .map((r) => [r, r]);
  const regions = [...baseRegions, ...extraRegions, ["地区待确认", "待确认"]];
  const seasons = ["春", "夏", "秋", "冬", "全年"].filter((s) => items.some((x) => x.season === s));
  const works = [...new Set(items.flatMap(workValues))].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
  if (listState.region && !regions.some(([val]) => val === listState.region)) {
    regions.push([listState.region, listState.region]);
  }

  main.innerHTML =
    '<div class="list-heading">' +
      '<div class="list-banner-stage" aria-hidden="true">' +
        listBannerLayers.map((layer) =>
          '<img class="list-banner-layer list-banner-' + layer + '" src="/illustrations/list-banner-' + layer + '.svg" alt="" decoding="async">'
        ).join("") +
      "</div>" +
      '<div class="list-heading-copy">' +
        "<h1>想去清单</h1>" +
        '<p class="list-heading-sub" id="list-heading-sub">共 ' + total + " 张风景票根 · " + savedCount + " 处已收藏</p>" +
      "</div>" +
    "</div>" +
    '<section class="filter-dock" aria-label="筛选清单">' +
      '<div class="filter-row">' +
        '<div class="region-pills" role="group" aria-label="按地区筛选">' +
          regions.map(([val, label]) =>
            '<button type="button" data-region-pill="' + esc(val) + '" aria-pressed="' + (listState.region === val) + '">' + esc(label) + "</button>"
          ).join("") +
        "</div>" +
        '<div class="search-box">' +
          '<span class="search-icon">' + iconSvg.search + "</span>" +
          '<input type="search" id="list-search-input" name="query" value="' + esc(listState.q) + '" placeholder="搜地点、作品或想法…" aria-label="搜索地点">' +
          '<button type="button" class="search-clear" id="clear-query" aria-label="清空搜索"' + (listState.q ? "" : " hidden") + ">" + iconSvg.close + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="filter-row">' +
        '<div class="quick-toggles" role="group" aria-label="状态筛选">' +
          [["added", "已收藏"], ["priority", "★ 必去"], ["confirm", "待核实线索"]].map(([val, label]) =>
            '<button type="button" data-only="' + val + '" aria-pressed="' + (listState.only === val) + '">' + label + "</button>"
          ).join("") +
        "</div>" +
        '<div class="filter-right-tools">' +
          '<select class="filter-select" name="tag" aria-label="按季节或作品筛选">' +
            '<option value="">季节 / 作品：全部</option>' +
            (seasons.length ? '<optgroup label="想去的季节">' + seasons.map((s) => '<option value="season:' + esc(s) + '"' + (listState.tag === "season:" + s ? " selected" : "") + ">季节 · " + esc(s) + "</option>").join("") + "</optgroup>" : "") +
            (works.length ? '<optgroup label="作品巡礼">' + works.map((w) => '<option value="work:' + esc(w) + '"' + (listState.tag === "work:" + w ? " selected" : "") + ">" + esc(w) + "</option>").join("") + "</optgroup>" : "") +
          "</select>" +
          '<button type="button" class="button-subtle" id="reset-list"' + (listState.region || listState.only || listState.tag || listState.q ? "" : " hidden") + ">重置</button>" +
          '<button type="button" class="button-subtle" data-export>' + iconSvg.download + " 导出</button>" +
        "</div>" +
      "</div>" +
    "</section>" +
    '<div class="list-meta-bar"><p id="count" aria-live="polite" aria-atomic="true"></p></div>' +
    '<div id="results"></div>';

  setUpListBanner();
  results(animate);
}

function results(animate = false) {
  const resultsEl = $("results");
  if (!resultsEl) return;
  resetCardMotion();
  const terms = listState.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matched = items.filter((item) => {
    const corpus = searchFields.map((k) => item[k] || "").join(" ").toLowerCase();
    if (!terms.every((t) => corpus.includes(t))) return false;
    if (listState.region && !inRegion(item, listState.region)) return false;
    if (listState.only === "added" && item.added !== "已加入") return false;
    if (listState.only === "priority" && item.priority !== "优先") return false;
    if (listState.only === "confirm" && item.confirm !== "待确认") return false;
    if (listState.tag.startsWith("season:") && item.season !== listState.tag.slice(7)) return false;
    if (listState.tag.startsWith("work:") && !workValues(item).includes(listState.tag.slice(5))) return false;
    return true;
  });

  const resetBtn = $("reset-list");
  if (resetBtn) resetBtn.hidden = !(listState.region || listState.only || listState.tag || listState.q);
  const clearQ = $("clear-query");
  if (clearQ) clearQ.hidden = !listState.q;

  const countEl = $("count");
  if (countEl) {
    countEl.textContent = matched.length === items.length
      ? "共 " + matched.length + " 张票根"
      : "当前显示 " + matched.length + " 张（共 " + items.length + " 张）";
  }

  if (animate) enterSurface(resultsEl, "filter");
  if (!matched.length) {
    const q = listState.q.trim();
    resultsEl.innerHTML =
      '<div class="empty">' +
        "<p>" + (items.length ? "没有找到符合条件的地点。" : "手账里还没有记录任何地点。") + "</p>" +
        '<div class="empty-actions">' +
          (items.length ? '<button type="button" id="reset-empty">查看全部地点</button>' : "") +
          (q ? '<button type="button" class="primary" data-new-prefill="' + esc(q) + '">＋ 记下「' + esc(q) + "」</button>" : '<button type="button" class="primary" data-new>＋ 记一笔</button>') +
        "</div>" +
      "</div>";
    return;
  }

  if (listState.region) {
    resultsEl.innerHTML = '<div class="cards">' + matched.map((item, idx) => card(item, idx)).join("") + "</div>";
    return;
  }

  const groups = new Map();
  for (const item of matched) {
    const key = item.region || "地区待确认";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  let idx = 0;
  resultsEl.innerHTML = [...groups].map(([name, entries]) =>
    '<h2 class="group-title"><span>' + esc(name) + "</span><small>" + entries.length + " 处</small></h2>" +
    '<div class="cards">' + entries.map((item) => card(item, idx++)).join("") + "</div>"
  ).join("");
}

function check() {
  const chosen = items.filter((x) => x.added === "已加入");
  const pending = items.filter((x) => x.confirm === "待确认");
  const planDone = Object.keys(planLabels).filter((k) => plan[k]).length;
  const bothDone = chosen.filter((x) => x.ticketDone && x.routeDone).length;
  const ringCircumference = 113.1;
  const ringOffset = ringCircumference * (1 - planDone / 4);

  const regionOrder = [...new Set([...fields.region[1], ...chosen.map((x) => x.region)])];
  const chosenByRegion = regionOrder
    .map((region) => [region, chosen.filter((x) => x.region === region)])
    .filter(([, listInRegion]) => listInRegion.length > 0);

  main.innerHTML =
    "<h1>出发准备</h1>" +
    '<p class="sub">敲定出发前提后，核对已收藏地点的门票交通，并逐步确认备忘里的线索。</p>' +
    '<section class="trip-pass" aria-label="出发通行证">' +
      '<div class="pass-top">' +
        '<div class="pass-header">' +
          '<div class="pass-brand">' +
            '<svg class="pass-ring" viewBox="0 0 44 44" aria-hidden="true">' +
              '<circle class="pass-ring-bg" cx="22" cy="22" r="18"/>' +
              '<circle class="pass-ring-fg" id="pass-ring-fg" cx="22" cy="22" r="18" stroke-dasharray="' + ringCircumference + '" stroke-dashoffset="' + ringOffset.toFixed(1) + '"/>' +
            "</svg>" +
            '<div><div class="pass-title">出发通行证</div><div class="pass-sub" id="pass-sub">出发前提 ' + planDone + " / 4 · 已收藏 " + chosen.length + " 处</div></div>" +
          "</div>" +
          '<span class="pass-code" id="pass-code">已完成 ' + planDone + " / 4</span>" +
        "</div>" +
        '<form id="plan-form">' +
          '<div class="pass-body">' +
            '<div class="pass-fields">' +
              '<label class="pass-field"><span>预计天数</span>' + input("days", plan.days, 'type="number" min="1" max="365" placeholder="例如：7 天"') + "</label>" +
              '<label class="pass-field"><span>预算估算</span>' + input("budget", plan.budget, 'maxlength="300" placeholder="例如：1.2 万 RMB"') + "</label>" +
              '<label class="pass-field"><span>出发窗口</span>' + input("timing", plan.timing, 'maxlength="300" placeholder="例如：11 月下旬看红叶"') + "</label>" +
            "</div>" +
            '<div class="pass-save-row">' +
              '<button class="primary" id="save-plan">保存票面</button>' +
              '<span class="pass-hint" id="plan-hint">点击下方前提条件自动保存</span>' +
            "</div>" +
          "</div>" +
        "</form>" +
      "</div>" +
      '<div class="ticket-seam" aria-hidden="true">' + seamSvg + "</div>" +
      '<div class="pass-stamps" role="group" aria-label="出发前提确认">' +
        Object.entries(planLabels).map(([key, label]) =>
          '<button type="button" class="pass-stamp" data-plan-toggle="' + key + '" aria-pressed="' + Boolean(plan[key]) + '">' +
            "<span>" + esc(label) + "</span>" +
            '<span class="pass-seal" aria-hidden="true">' + iconSvg.check + "</span>" +
          "</button>"
        ).join("") +
      "</div>" +
    "</section>" +
    '<div class="check-bar">' +
      '<div class="seg-group" role="tablist" aria-label="核对分类">' +
        '<button type="button" class="seg-btn" role="tab" data-check-tab="chosen" aria-selected="' + (checkTab === "chosen") + '" aria-pressed="' + (checkTab === "chosen") + '">已收藏核对 (' + bothDone + "/" + chosen.length + ")</button>" +
        '<button type="button" class="seg-btn" role="tab" data-check-tab="clues" aria-selected="' + (checkTab === "clues") + '" aria-pressed="' + (checkTab === "clues") + '">待核实线索 (' + pending.length + ")</button>" +
      "</div>" +
      '<button type="button" class="button-subtle" data-export>' + iconSvg.download + " 导出清单 (.md)</button>" +
    "</div>" +
    (checkTab === "chosen"
      ? '<section class="check-panel">' +
          (chosenByRegion.length
            ? chosenByRegion.map(([region, entries]) =>
                '<div class="check-region-head">' + esc(region) + " · " + entries.length + " 处</div>" +
                entries.map((item) =>
                  '<div class="check-row">' +
                    '<div class="check-row-info">' +
                      '<button type="button" class="check-title" data-detail="' + esc(item.id) + '">' + esc(item.name) + "</button>" +
                      '<div class="check-meta">' + esc(item.ticket) + " · " + esc(item.transport || "未填交通备注") + "</div>" +
                    "</div>" +
                    '<div class="check-pills">' +
                      '<button type="button" class="check-pill" data-check-toggle="ticketDone" data-id="' + esc(item.id) + '" aria-pressed="' + Boolean(item.ticketDone) + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">" + iconSvg.check + " 票务</button>" +
                      '<button type="button" class="check-pill" data-check-toggle="routeDone" data-id="' + esc(item.id) + '" aria-pressed="' + Boolean(item.routeDone) + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">" + iconSvg.check + " 交通</button>" +
                    "</div>" +
                  "</div>"
                ).join("")
              ).join("")
            : '<p class="empty">还没有点亮收藏的地点，先去「清单」里收藏几个吧。</p>') +
        "</section>"
      : '<div class="clue-grid">' +
          (pending.length
            ? pending.map((item) =>
                '<article class="clue-card">' +
                  '<div class="clue-card-head">' +
                    '<button type="button" class="check-title" data-detail="' + esc(item.id) + '">' + esc(item.name) + "</button>" +
                    '<span class="chip chip-pending">' + esc(item.region) + "</span>" +
                  "</div>" +
                  (item.note ? '<p class="clue-card-note">' + esc(item.note) + "</p>" : '<p class="clue-card-note">暂无补充线索</p>') +
                  '<div class="clue-card-foot">' +
                    '<a class="link" href="' + esc(mapsUrl(item)) + '" target="_blank" rel="noopener">地图查证 ↗</a>' +
                    '<div style="display:flex;gap:.4rem">' +
                      '<button type="button" class="button-subtle" data-edit="' + esc(item.id) + '">编辑</button>' +
                      '<button type="button" class="primary" style="min-height:38px;padding:.3rem .8rem;font-size:.8125rem" data-confirm-place="' + esc(item.id) + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">确认地点 ✓</button>" +
                    "</div>" +
                  "</div>" +
                "</article>"
              ).join("")
            : '<p class="empty" style="grid-column:1/-1">所有地点都已确认清楚啦。</p>') +
        "</div>"
    );
}

function view() { return parseHash().viewName; }
function syncDocumentTitle(current) {
  const titles = { overview: "日本旅行手账", list: "想去清单 · 日本旅行手账", check: "出发准备 · 日本旅行手账" };
  document.title = titles[current] || "日本旅行手账";
}

function render(animate = false) {
  const current = view();
  syncDocumentTitle(current);
  document.querySelectorAll("[data-view]").forEach((el) =>
    el.dataset.view === current ? el.setAttribute("aria-current", "page") : el.removeAttribute("aria-current")
  );
  if (!ready) return;
  resetCardMotion();
  ({ overview, list, check })[current]();
  if (animate) enterSurface(main, "view");
}

function burstPetals() {
  if (reducedMotion.matches) return;
  const layer = $("petal-layer");
  if (!layer) return;
  layer.innerHTML = "";
  for (let i = 0; i < 14; i++) {
    const petal = document.createElement("span");
    petal.className = "petal-item";
    petal.style.left = (6 + Math.random() * 88).toFixed(1) + "vw";
    petal.style.setProperty("--drift", Math.round((Math.random() - 0.5) * 140) + "px");
    petal.style.setProperty("--spin", Math.round(200 + Math.random() * 260) + "deg");
    petal.style.setProperty("--dur", (2.1 + Math.random() * 1.1).toFixed(2) + "s");
    petal.style.setProperty("--delay", (Math.random() * 0.45).toFixed(2) + "s");
    petal.innerHTML = '<svg width="14" height="14" viewBox="0 0 20 20"><path d="M10 2c4 2 7 6 6 11-2 4-5 5-6 5s-4-1-6-5C3 8 6 4 10 2z" fill="#f3b7c2" opacity=".88"/></svg>';
    layer.append(petal);
  }
  setTimeout(() => { layer.innerHTML = ""; }, 3600);
}

function exportMarkdown() {
  const lines = ["# 日本旅行手账", "", "## 出行条件"];
  for (const [k, label] of Object.entries(planLabels)) lines.push(`- [${plan[k] ? "x" : " "}] ${label}`);
  lines.push(`- 预计天数：${plan.days || "待定"}`);
  lines.push(`- 预算：${plan.budget || "待定"}`);
  lines.push(`- 出发时间：${plan.timing || "待定"}`, "");
  const regions = new Map();
  for (const item of items) {
    if (!regions.has(item.region)) regions.set(item.region, []);
    regions.get(item.region).push(item);
  }
  for (const [region, entries] of regions) {
    lines.push(`## ${region}（${entries.length} 处）`);
    for (const item of entries) {
      const tags = [item.type, item.season !== "未定" ? item.season : "", item.added, item.priority === "优先" ? "必去" : "", item.confirm === "待确认" ? "待核实" : ""].filter(Boolean).join(" · ");
      lines.push(`- **${item.name}**（${tags}）`);
      if (item.work) lines.push(`  - 作品：${item.work}`);
      if (item.ticket && item.ticket !== "待查") lines.push(`  - 购票：${item.ticket}${item.ticketDone ? "（已核对）" : ""}`);
      if (item.transport) lines.push(`  - 交通：${item.transport}${item.routeDone ? "（已核对）" : ""}`);
      if (item.note) lines.push(`  - 想法：${item.note}`);
    }
    lines.push("");
  }
  const md = lines.join("\n");
  try { navigator.clipboard?.writeText(md).catch(() => {}); } catch {}
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "japan-travel-notebook.md";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("已导出 Markdown 手账");
}

/* 3D 封面悬停与抽屉/底栏滑出动画 */
let panel = null;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
let pointedCard = null, pointerFrame = 0, pointerPosition = null;

function resetCardMotion() {
  if (pointerFrame) cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  if (!pointedCard) return;
  pointedCard.removeAttribute("data-pointed");
  for (const key of ["--aim-x", "--aim-y", "--light-x", "--light-y", "--material-x", "--material-y", "--material-visible"]) {
    pointedCard.style.removeProperty(key);
  }
  pointedCard = null;
}

main.addEventListener("pointermove", (event) => {
  if (reducedMotion.matches || !finePointer.matches || event.pointerType === "touch") return;
  const cardEl = event.target.closest(".card");
  if (cardEl !== pointedCard) resetCardMotion();
  if (!cardEl) return;
  pointedCard = cardEl;
  pointerPosition = { x: event.clientX, y: event.clientY };
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    const rect = cardEl.getBoundingClientRect();
    const coverEl = cardEl.querySelector(".card-cover");
    if (!coverEl || !rect.width || !rect.height) return;
    const cover = coverEl.getBoundingClientRect();
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const x = clamp((pointerPosition.x - rect.left) / rect.width);
    const y = clamp((pointerPosition.y - rect.top) / rect.height);
    const coverX = cover.width ? (pointerPosition.x - cover.left) / cover.width : 0.5;
    const coverY = cover.height ? (pointerPosition.y - cover.top) / cover.height : 0.5;
    cardEl.style.setProperty("--aim-x", (2 * x - 1).toFixed(3));
    cardEl.style.setProperty("--aim-y", (2 * y - 1).toFixed(3));
    cardEl.style.setProperty("--light-x", (100 * x).toFixed(1) + "%");
    cardEl.style.setProperty("--light-y", (100 * y).toFixed(1) + "%");
    cardEl.style.setProperty("--material-x", (100 * clamp(coverX)).toFixed(1) + "%");
    cardEl.style.setProperty("--material-y", (100 * clamp(coverY)).toFixed(1) + "%");
    cardEl.style.setProperty("--material-visible", coverX >= 0 && coverX <= 1 && coverY >= 0 && coverY <= 1 ? "1" : "0");
    cardEl.setAttribute("data-pointed", "");
  });
});
main.addEventListener("pointerout", (event) => {
  if (pointedCard && (!event.relatedTarget || !pointedCard.contains(event.relatedTarget))) resetCardMotion();
});
main.addEventListener("pointercancel", resetCardMotion);
finePointer.addEventListener?.("change", resetCardMotion);

const panelEase = "cubic-bezier(.22, .88, .3, 1)";
function motionValue(name, fallback) {
  const value = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}
function stopSurface(node) { node?.getAnimations?.().find((a) => a.id === "surface-entry")?.cancel(); }
function enterSurface(node, kind) {
  if (reducedMotion.matches || typeof node.animate !== "function") return;
  stopSurface(node);
  const style = getComputedStyle(node);
  const shift = style.getPropertyValue("--ui-" + kind + "-shift").trim();
  const animation = node.animate([
    { opacity: .75, transform: "translateY(" + shift + ")" },
    { opacity: 1, transform: "none" }
  ], { duration: motionValue("--ui-" + kind + "-enter", 240), easing: style.getPropertyValue("--ui-ease").trim() });
  animation.id = "surface-entry";
}

function sheetTransform(dialog, entering) {
  if (mobileViewport.matches) return entering ? ["translateY(100%)", "translateY(0)"] : ["translateY(0)", "translateY(100%)"];
  if (dialog === detail) return entering ? ["translateX(44px)", "translateX(0)"] : ["translateX(0)", "translateX(44px)"];
  return entering ? ["translateY(14px) scale(.97)", "none"] : ["none", "translateY(10px) scale(.98)"];
}

function showPanel(dialog, opener) {
  resetCardMotion();
  const sheet = dialog.querySelector(".drawer-sheet, .editor-sheet");
  const veil = dialog.querySelector(".overlay-veil");
  const state = { dialog, sheet, veil, opener, effects: [], closing: null };
  panel = state;
  dialog.showModal();
  sheet.scrollTop = 0;
  if (reducedMotion.matches || typeof sheet.animate !== "function") return;
  const [fromT, toT] = sheetTransform(dialog, true);
  const dur = mobileViewport.matches ? 280 : 250;
  const vAnim = veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, fill: "both", easing: panelEase });
  const sAnim = sheet.animate([{ opacity: mobileViewport.matches ? 1 : .2, transform: fromT }, { opacity: 1, transform: toT }], { duration: dur, fill: "both", easing: panelEase });
  state.effects.push(vAnim, sAnim);
  Promise.all([vAnim.finished, sAnim.finished]).catch(() => {}).then(() => {
    if (panel === state && !state.closing) state.effects.splice(0).forEach((e) => e.cancel());
  });
}

function closePanel(dialog, restoreFocus = true) {
  const state = panel;
  if (!state || state.dialog !== dialog) return Promise.resolve();
  if (state.closing) return state.closing;
  resetRemoveConfirm();
  const finish = () => {
    state.effects.splice(0).forEach((e) => e.cancel());
    dialog.close();
    panel = null;
    if (dialog === detail) detailItemId = null;
    if (restoreFocus && state.opener?.isConnected) state.opener.focus({ preventScroll: true });
  };
  if (reducedMotion.matches || typeof state.sheet.animate !== "function") {
    finish();
    return Promise.resolve();
  }
  state.effects.splice(0).forEach((e) => e.cancel());
  const [fromT, toT] = sheetTransform(dialog, false);
  const dur = mobileViewport.matches ? 230 : 200;
  const vAnim = state.veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, fill: "both", easing: panelEase });
  const sAnim = state.sheet.animate([{ opacity: 1, transform: fromT }, { opacity: mobileViewport.matches ? 1 : 0, transform: toT }], { duration: dur, fill: "both", easing: panelEase });
  state.effects.push(vAnim, sAnim);
  state.closing = Promise.all([vAnim.finished, sAnim.finished]).catch(() => {}).then(finish);
  return state.closing;
}

function mountCover(element, item) {
  element.hidden = !item;
  element.innerHTML = item ? cardCover(item, "eager") : "";
}

function renderDetailBody(item) {
  $("detail-title").textContent = item.name;
  const location = [item.region, item.type, item.season === "未定" ? "" : item.season].filter(Boolean).join(" · ");
  const isSaved = item.added === "已加入";
  const isPriority = item.priority === "优先";

  const photo = placePhoto(item);
  const angle = coverReferences.get(placeScene(item));
  const coverLink = angle?.[1] ? '<p><a href="' + esc(angle[1]) + '" target="_blank" rel="noopener">' + esc(angle[0]) + " · 封面取景参考</a></p>" : "";
  const extraPhoto = photo ? '<p><a href="/photos/' + photo.file + '.webp" target="_blank" rel="noopener">' +
    (coverLink ? "查看另一张实拍" : "查看实拍照片") + "</a></p>" + photoCredit(photo) : "";
  const reference = coverLink || extraPhoto ? '<details class="photo-card-details detail-photo"><summary>参考实拍</summary><div class="photo-card-notes">' +
    coverLink + extraPhoto + "</div></details>" : "";

  const cells = [
    ["是否值得专程", item.trip],
    ["购票／预约难度", item.ticket],
    ["交通备注", item.transport, true]
  ].filter(([, v]) => v);

  $("detail-content").innerHTML =
    '<p class="detail-location">' + esc(location) + "</p>" +
    '<div class="detail-quick-bar">' +
      '<button type="button" data-detail-toggle="' + esc(item.id) + '" aria-pressed="' + isSaved + '"' +
      (isSaved ? ' style="background:var(--amber);border-color:var(--amber);color:#fff;font-weight:700"' : "") +
      (savingIds.has(item.id) ? " disabled" : "") + ">" + (isSaved ? iconSvg.bookmarkSolid + " 已加入行程" : iconSvg.bookmarkOutline + " 加入收藏") + "</button>" +
      '<button type="button" data-detail-priority="' + esc(item.id) + '" aria-pressed="' + isPriority + '"' +
      (isPriority ? ' style="background:var(--accent-soft);border-color:var(--accent);color:var(--accent)"' : "") +
      (savingIds.has(item.id) ? " disabled" : "") + ">" + iconSvg.star + (isPriority ? " 已设为必去" : " 设为必去") + "</button>" +
    "</div>" +
    '<div class="detail-chips">' +
      (item.confirm === "待确认" ? '<span class="chip chip-pending">地点线索待核实</span>' : "") +
      workValues(item).map((w) => '<span class="chip chip-work">' + esc(w) + "</span>").join("") +
    "</div>" +
    (item.note ? '<blockquote class="detail-quote">' + esc(item.note) + "</blockquote>" : "") +
    (cells.length ? '<dl class="detail-grid">' + cells.map(([label, val, wide]) =>
      '<div class="detail-cell' + (wide ? " wide" : "") + '"><dt>' + esc(label) + "</dt><dd>" + esc(val) + "</dd></div>"
    ).join("") + "</dl>" : "") +
    (isSaved ? '<div class="detail-checks"><span>行前核对</span>' +
      '<button type="button" class="check-pill" data-detail-check="ticketDone" data-id="' + esc(item.id) + '" aria-pressed="' + Boolean(item.ticketDone) + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">" + iconSvg.check + " 票务已核对</button>" +
      '<button type="button" class="check-pill" data-detail-check="routeDone" data-id="' + esc(item.id) + '" aria-pressed="' + Boolean(item.routeDone) + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">" + iconSvg.check + " 交通已核对</button>" +
    "</div>" : "") +
    reference;

  $("detail-foot").innerHTML =
    '<a class="link" style="display:inline-flex;align-items:center;gap:.3rem" href="' + esc(mapsUrl(item)) + '" target="_blank" rel="noopener">' + iconSvg.map + " Google 地图 ↗</a>" +
    '<button type="button" class="primary" data-detail-edit="' + esc(item.id) + '">编辑详情</button>';
}

function openDetail(item, opener) {
  if (panel) return;
  detailItemId = item.id;
  mountCover($("detail-art"), item);
  renderDetailBody(item);
  showPanel(detail, opener);
}

function resetRemoveConfirm() {
  clearTimeout(removeConfirmTimer);
  removeConfirmTimer = 0;
  const removeBtn = $("remove");
  if (!removeBtn) return;
  removeBtn.removeAttribute("data-confirming");
  removeBtn.textContent = "删除地点";
}

function open(item, opener, prefillName = "") {
  if (panel) return;
  if (!ready) { notify("请先加载旅行手账"); return; }
  active = item || null;
  resetRemoveConfirm();
  const data = item || { ...defaults, name: prefillName };
  $("editor-title").textContent = item ? "编辑地点" : "记一笔地点";
  $("remove").hidden = !item;
  $("form-error").textContent = "";
  mountCover($("editor-art"), item);

  const presetRegions = fields.region[1];
  const hasMore = Boolean(data.work || data.transport || (data.trip && data.trip !== "待评估") || (data.ticket && data.ticket !== "待查"));
  const isCustomRegion = !presetRegions.includes(data.region);

  $("edit-fields").innerHTML =
    field("地点名称或线索", input("name", data.name, 'required maxlength="160" placeholder="例如：浅草寺雷门、想找的咖啡馆" autofocus')) +
    '<div class="field"><span>所在地区</span>' +
      '<div class="edit-pills" id="editor-region-pills">' +
        presetRegions.map((r) => '<button type="button" data-pick-region="' + esc(r) + '" aria-pressed="' + (data.region === r) + '">' + esc(r) + "</button>").join("") +
        '<button type="button" data-pick-region="__custom__" aria-pressed="' + isCustomRegion + '">其他</button>' +
      "</div>" +
      '<input name="region" id="editor-region-input" maxlength="80" value="' + esc(data.region) + '" placeholder="输入自定义地区"' + (isCustomRegion ? "" : " hidden") + ' style="margin-top:6px">' +
    "</div>" +
    '<div class="edit-row-2">' +
      field("类型", select("type", [...new Set([...fields.type[1], data.type])].filter(Boolean).map((x) => [x, x]), data.type)) +
      field("季节", select("season", [...new Set([...fields.season[1], data.season])].filter(Boolean).map((x) => [x, x]), data.season)) +
    "</div>" +
    '<div class="field"><span>快捷标记</span>' +
      '<div class="edit-pills">' +
        '<button type="button" data-edit-flag="added" aria-pressed="' + (data.added === "已加入") + '">加入行程</button>' +
        '<button type="button" data-edit-flag="priority" aria-pressed="' + (data.priority === "优先") + '">★ 优先必去</button>' +
        '<button type="button" data-edit-flag="confirm" aria-pressed="' + (data.confirm === "待确认") + '">线索待核实</button>' +
      "</div>" +
    "</div>" +
    field("一句话想法", '<textarea name="note" maxlength="2000" placeholder="为什么想去？从哪里看到的线索？">' + esc(data.note) + "</textarea>") +
    '<details class="editor-more"' + (hasMore ? " open" : "") + ">" +
      "<summary>补充作品、购票与交通细节</summary>" +
      '<div class="editor-more-body">' +
        field("作品关联", input("work", data.work, 'maxlength="250" placeholder="多个作品用顿号分隔"')) +
        '<div class="edit-row-2">' +
          field("加入状态", select("added", fields.added[1].map((x) => [x, x]), data.added)) +
          field("优先级", select("priority", fields.priority[1].map((x) => [x, x]), data.priority)) +
        "</div>" +
        '<div class="edit-row-2">' +
          field("地点状态", select("confirm", fields.confirm[1].map((x) => [x, x]), data.confirm)) +
          field("是否值得专程", select("trip", fields.trip[1].map((x) => [x, x]), data.trip)) +
        "</div>" +
        field("购票／预约难度", select("ticket", fields.ticket[1].map((x) => [x, x]), data.ticket)) +
        field("交通备注", '<textarea name="transport" maxlength="2000" placeholder="新干线 / 地铁换乘或周边路线">' + esc(data.transport) + "</textarea>") +
      "</div>" +
    "</details>";

  showPanel(editor, opener);
}

function triggerBookmarkVisual(cardEl, btn) {
  btn.classList.remove("just-saved");
  void btn.offsetWidth;
  btn.classList.add("just-saved");
  btn.addEventListener("animationend", () => btn.classList.remove("just-saved"), { once: true });
  setTimeout(() => btn.classList.remove("just-saved"), 600);

  const surface = cardEl.querySelector(".card-surface");
  if (surface) {
    surface.classList.remove("just-punched");
    void surface.offsetWidth;
    surface.classList.add("just-punched");
    surface.addEventListener("animationend", () => surface.classList.remove("just-punched"), { once: true });
  }
}

function syncCardBookmarkDom(item, animateSave = false) {
  main.querySelectorAll('[data-place-id="' + CSS.escape(item.id) + '"]').forEach((cardEl) => {
    const btn = cardEl.querySelector("[data-toggle-added]");
    if (!btn) return;
    const isSaved = item.added === "已加入";
    btn.classList.toggle("is-saved", isSaved);
    btn.setAttribute("aria-pressed", String(isSaved));
    btn.setAttribute("aria-label", (isSaved ? "移出行程：" : "加入收藏：") + item.name);
    btn.title = isSaved ? "已加入行程（点击取消）" : "加入收藏";
    btn.disabled = savingIds.has(item.id);
    const orb = btn.querySelector(".bookmark-orb");
    if (orb) orb.innerHTML = isSaved ? iconSvg.bookmarkSolid : iconSvg.bookmarkOutline;
    if (animateSave && isSaved) triggerBookmarkVisual(cardEl, btn);
  });
}

function syncBusyControls(id, busy) {
  const escaped = CSS.escape(id);
  main.querySelectorAll('[data-toggle-added="' + escaped + '"], [data-confirm-place="' + escaped + '"], [data-id="' + escaped + '"]').forEach((el) => {
    el.disabled = busy;
  });
  detail.querySelectorAll('[data-detail-toggle="' + escaped + '"], [data-detail-priority="' + escaped + '"], [data-id="' + escaped + '"]').forEach((el) => {
    el.disabled = busy;
  });
}

async function patchItem(id, patch, message, opts = {}) {
  if (savingIds.has(id)) return false;
  const item = items.find((x) => x.id === id);
  if (!item) return false;
  savingIds.add(id);
  syncBusyControls(id, true);
  try {
    const updated = { ...defaults, ...item, ...patch, id };
    await api(updated);
    items = items.map((x) => (x.id === id ? updated : x));
    try { navigator.vibrate?.(10); } catch {}
    if (detail.open && detailItemId === id) {
      renderDetailBody(updated);
      if (opts.restoreSelector) detail.querySelector(opts.restoreSelector)?.focus({ preventScroll: true });
    }
    const current = view();
    if (current === "overview") {
      syncCardBookmarkDom(updated, opts.animateSave);
      const summary = $("hero-summary");
      if (summary) {
        const savedCount = items.filter((x) => x.added === "已加入").length;
        const priorityCount = items.filter((x) => x.priority === "优先").length;
        const pendingCount = items.filter((x) => x.confirm === "待确认").length;
        summary.innerHTML =
          "<div>" + items.length + "<span>处灵感</span></div>" +
          "<div>" + savedCount + "<span>已收藏</span></div>" +
          "<div>" + priorityCount + "<span>必去</span></div>" +
          (pendingCount ? "<div>" + pendingCount + "<span>待核实</span></div>" : "");
      }
      const box = $("atlas-spotlight");
      if (box) box.innerHTML = renderSpotlight(activeAtlasRegion);
    } else if (current === "list") {
      const sub = $("list-heading-sub");
      if (sub) {
        const savedCount = items.filter((x) => x.added === "已加入").length;
        sub.textContent = "共 " + items.length + " 张风景票根 · " + savedCount + " 处已收藏";
      }
      if ((listState.only === "added" && "added" in patch) || (listState.only === "priority" && "priority" in patch) || (listState.only === "confirm" && "confirm" in patch)) {
        results(false);
      } else {
        syncCardBookmarkDom(updated, opts.animateSave);
        if ("priority" in patch || "confirm" in patch) results(false);
      }
    } else if (current === "check") {
      check();
    }
    if (message) notify(message);
    return true;
  } catch (error) {
    notify(error.message);
    return false;
  } finally {
    savingIds.delete(id);
    syncBusyControls(id, false);
  }
}

async function saveItem(item) {
  working = true;
  $("save").disabled = $("remove").disabled = true;
  $("form-error").textContent = "";
  try {
    await api(item);
    if (item.deleted) items = items.filter((x) => x.id !== item.id);
    else if (active) items = items.map((x) => (x.id === item.id ? item : x));
    else items.push(item);
    await closePanel(editor);
    render();
    notify(item.deleted ? "已从清单删除" : "地点已保存");
  } catch (error) {
    $("form-error").textContent = error.message;
  } finally {
    working = false;
    $("save").disabled = $("remove").disabled = false;
  }
}

async function savePlan(planForm, message, checkCelebration = false) {
  const saveBtn = $("save-plan");
  if (saveBtn) saveBtn.disabled = true;
  const next = { ...plan };
  const fd = new FormData(planForm);
  next.days = String(fd.get("days") ?? "").trim();
  next.budget = String(fd.get("budget") ?? "").trim();
  next.timing = String(fd.get("timing") ?? "").trim();
  const prevDone = Object.keys(planLabels).filter((k) => plan[k]).length;
  try {
    await api({ ...next, id: "plan" });
    plan = next;
    const nowDone = Object.keys(planLabels).filter((k) => plan[k]).length;
    const ringFg = $("pass-ring-fg");
    if (ringFg) ringFg.setAttribute("stroke-dashoffset", (113.1 * (1 - nowDone / 4)).toFixed(1));
    const sub = $("pass-sub");
    if (sub) sub.textContent = "出发前提 " + nowDone + " / 4 · 已收藏 " + items.filter((x) => x.added === "已加入").length + " 处";
    const code = $("pass-code");
    if (code) code.textContent = "已完成 " + nowDone + " / 4";
    const hint = $("plan-hint");
    if (hint) { hint.textContent = "已保存"; hint.removeAttribute("data-dirty"); }
    if (checkCelebration && prevDone < 4 && nowDone === 4) {
      burstPetals();
      notify("四个出发前提都齐了，准备出发吧");
    } else if (message) {
      notify(message);
    }
  } catch (error) {
    notify(error.message);
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (working || panel?.closing) return;
  const changes = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  if (!changes.name) { $("form-error").textContent = "请输入地点名称或线索"; return; }
  if (!changes.region) changes.region = "地区待确认";
  saveItem({ ...defaults, ...active, ...changes, id: active?.id || crypto.randomUUID() });
});

for (const dialog of [editor, detail]) {
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); if (!working) closePanel(dialog); });
  dialog.addEventListener("click", (event) => { if (event.target.classList.contains("overlay-veil") && !working) closePanel(dialog); });
}

document.addEventListener("click", async (event) => {
  const atlasHit = event.target.closest("[data-atlas-region]");
  if (atlasHit && !atlasHit.closest("button, a")) {
    selectAtlasRegion(atlasHit.dataset.atlasRegion);
    return;
  }
  const scannedPref = event.target.closest("[data-pref-id]");
  if (scannedPref && !scannedPref.dataset.atlasRegion) {
    const prefId = Number(scannedPref.dataset.prefId);
    pinnedPrefId = pinnedPrefId === prefId ? null : prefId;
    scannedPrefId = null;
    syncScannedPrefDom();
    updateAtlasTelemetry();
    return;
  }
  const target = event.target.closest("button, a");
  if (!target) return;

  if (target.id === "theme-toggle") { cycleTheme(); return; }
  if (target.dataset.mapStyleBtn) { setAtlasStyle(target.dataset.mapStyleBtn); return; }
  if (target.hasAttribute("data-map-view-toggle")) { setAtlasView(atlasView === "3d" ? "flat" : "3d"); return; }
  if (target.hasAttribute("data-new")) open(null, target);
  if (target.hasAttribute("data-new-prefill")) open(null, target, target.dataset.newPrefill);
  if (target.hasAttribute("data-close") && !working) closePanel(target.closest("dialog"));

  if (target.id === "remove" && !working && !panel?.closing && active) {
    if (target.getAttribute("data-confirming") === "true") {
      resetRemoveConfirm();
      saveItem({ id: active.id, deleted: true });
    } else {
      target.setAttribute("data-confirming", "true");
      target.textContent = "确认删除？";
      clearTimeout(removeConfirmTimer);
      removeConfirmTimer = setTimeout(resetRemoveConfirm, 4000);
    }
  }

  if (target.hasAttribute("data-detail")) {
    const item = items.find((x) => x.id === target.dataset.detail);
    if (item) openDetail(item, target);
  }
  if (target.dataset.edit) {
    const item = items.find((x) => x.id === target.dataset.edit);
    if (item) open(item, target);
  }
  if (target.dataset.detailEdit) {
    const item = items.find((x) => x.id === target.dataset.detailEdit);
    await closePanel(detail, false);
    if (item) open(item, main.querySelector('[data-detail="' + CSS.escape(item.id) + '"]'));
  }

  if (target.dataset.toggleAdded) {
    const item = items.find((x) => x.id === target.dataset.toggleAdded);
    if (item) {
      const next = item.added === "已加入" ? "待选" : "已加入";
      patchItem(item.id, { added: next }, next === "已加入" ? "已加入收藏行程" : "已取消收藏", { animateSave: next === "已加入" });
    }
  }
  if (target.dataset.detailToggle) {
    const item = items.find((x) => x.id === target.dataset.detailToggle);
    if (item) {
      const next = item.added === "已加入" ? "待选" : "已加入";
      patchItem(item.id, { added: next }, next === "已加入" ? "已加入收藏行程" : "已取消收藏", { restoreSelector: "[data-detail-toggle]" });
    }
  }
  if (target.dataset.detailPriority) {
    const item = items.find((x) => x.id === target.dataset.detailPriority);
    if (item) {
      const next = item.priority === "优先" ? "待选" : "优先";
      patchItem(item.id, { priority: next }, next === "优先" ? "已设为必去" : "已取消必去", { restoreSelector: "[data-detail-priority]" });
    }
  }
  if (target.dataset.detailCheck) {
    const key = target.dataset.detailCheck;
    const item = items.find((x) => x.id === target.dataset.id);
    if (item) patchItem(item.id, { [key]: !item[key] }, "核对状态已保存", { restoreSelector: '[data-detail-check="' + key + '"]' });
  }

  if (target.dataset.atlasRegion) selectAtlasRegion(target.dataset.atlasRegion);

  if (target.hasAttribute("data-region-pill")) {
    listState.region = target.dataset.regionPill;
    main.querySelectorAll("[data-region-pill]").forEach((b) => b.setAttribute("aria-pressed", String(b === target)));
    syncListUrl();
    results(true);
  }
  if (target.dataset.only) {
    const next = listState.only === target.dataset.only ? "" : target.dataset.only;
    listState.only = next;
    main.querySelectorAll("[data-only]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.only === next)));
    syncListUrl();
    results(true);
  }
  if (target.id === "clear-query") {
    listState.q = "";
    const qInput = $("list-search-input");
    if (qInput) { qInput.value = ""; qInput.focus(); }
    syncListUrl();
    results(true);
  }
  if (target.id === "reset-list" || target.id === "reset-empty") {
    listState = { region: "", only: "", tag: "", q: "" };
    syncListUrl();
    list(true);
  }
  if (target.hasAttribute("data-export")) exportMarkdown();

  if (target.dataset.planToggle) {
    const key = target.dataset.planToggle;
    plan[key] = !plan[key];
    target.setAttribute("aria-pressed", String(plan[key]));
    try { navigator.vibrate?.(10); } catch {}
    const pForm = $("plan-form");
    if (pForm) savePlan(pForm, "出发前提已更新", true);
  }
  if (target.dataset.checkTab) {
    checkTab = target.dataset.checkTab;
    check();
    main.querySelector('[data-check-tab="' + checkTab + '"]')?.focus({ preventScroll: true });
  }
  if (target.dataset.checkToggle) {
    const key = target.dataset.checkToggle;
    const item = items.find((x) => x.id === target.dataset.id);
    if (item) patchItem(item.id, { [key]: !item[key] }, "核对状态已保存");
  }
  if (target.dataset.confirmPlace) patchItem(target.dataset.confirmPlace, { confirm: "已确认" }, "已标记地点确认");

  if (target.dataset.pickRegion) {
    const val = target.dataset.pickRegion;
    const regionInput = $("editor-region-input");
    form.querySelectorAll("[data-pick-region]").forEach((b) => b.setAttribute("aria-pressed", String(b === target)));
    if (val === "__custom__") {
      regionInput.hidden = false;
      regionInput.value = fields.region[1].includes(regionInput.value) ? "" : regionInput.value;
      regionInput.focus();
    } else {
      regionInput.hidden = true;
      regionInput.value = val;
    }
  }
  if (target.dataset.editFlag) {
    const key = target.dataset.editFlag;
    const nextPressed = target.getAttribute("aria-pressed") !== "true";
    target.setAttribute("aria-pressed", String(nextPressed));
    const sel = form.querySelector('select[name="' + key + '"]');
    if (sel) {
      if (key === "added") sel.value = nextPressed ? "已加入" : "待选";
      if (key === "priority") sel.value = nextPressed ? "优先" : "待选";
      if (key === "confirm") sel.value = nextPressed ? "待确认" : "已确认";
    }
  }
  if (target.id === "retry") load();
});

form.addEventListener("change", (event) => {
  const el = event.target;
  if (!["added", "priority", "confirm"].includes(el.name)) return;
  const flagBtn = form.querySelector('[data-edit-flag="' + el.name + '"]');
  if (!flagBtn) return;
  const activeVal = el.name === "added" ? "已加入" : el.name === "priority" ? "优先" : "待确认";
  flagBtn.setAttribute("aria-pressed", String(el.value === activeVal));
});

main.addEventListener("pointerover", (event) => {
  if (event.pointerType === "touch") return;
  const pin = event.target.closest("[data-atlas-region]");
  if (pin && pin.dataset.atlasRegion !== activeAtlasRegion) selectAtlasRegion(pin.dataset.atlasRegion);
});

main.addEventListener("input", (event) => {
  if (view() === "list" && event.target.name === "query") {
    listState.q = event.target.value;
    syncListUrl();
    results();
  }
  if (view() === "check" && event.target.form?.id === "plan-form") {
    const hint = $("plan-hint");
    if (hint) { hint.textContent = "有未保存修改"; hint.setAttribute("data-dirty", "true"); }
  }
});

main.addEventListener("change", (event) => {
  if (view() === "list" && event.target.name === "tag") {
    listState.tag = event.target.value;
    syncListUrl();
    results(true);
  }
});

main.addEventListener("submit", (event) => {
  if (event.target.id !== "plan-form") return;
  event.preventDefault();
  savePlan(event.target, "票面信息已保存");
});

window.addEventListener("hashchange", () => {
  applyHash();
  render(true);
  window.scrollTo(0, 0);
});

async function load() {
  main.setAttribute("aria-busy", "true");
  try {
    const data = await api();
    items = data.items;
    plan = data.plan;
    ready = true;
    applyHash();
    render();
  } catch (error) {
    main.innerHTML = '<div class="empty"><p>' + esc(error.message) + '</p><button type="button" id="retry">重新加载</button></div>';
  } finally {
    main.removeAttribute("aria-busy");
  }
}

syncThemeUI();
applyHash();
render();
load();
