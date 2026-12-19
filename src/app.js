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
    return ["relief", "aegis", "sakura", "jade"].includes(val) ? val : "aegis";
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
let lookSwitchTimer = 0;
function getLookPref() {
  try {
    const val = localStorage.getItem("look");
    return val === "glass" ? "glass" : "editorial";
  } catch { return "editorial"; }
}
function syncThemeColorMeta() {
  const isDark = effectiveTheme() === "dark";
  const isGlass = getLookPref() === "glass";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", isGlass ? (isDark ? "#050914" : "#e6effa") : (isDark ? "#0b101b" : "#f6f2ea"));
  }
}
function syncLookUI() {
  const look = getLookPref();
  document.documentElement.dataset.look = look;
  const btn = $("look-toggle");
  if (btn) {
    btn.dataset.activeLook = look;
    btn.setAttribute("aria-pressed", String(look === "glass"));
    btn.setAttribute("aria-label", look === "glass" ? "切换页面外观风格（当前：液态玻璃）" : "切换页面外观风格（当前：浮世手账）");
  }
  syncThemeColorMeta();
}
function toggleLook() {
  const next = getLookPref() === "glass" ? "editorial" : "glass";
  try { localStorage.setItem("look", next); } catch {}
  const root = document.documentElement;
  if (!reducedMotion.matches) {
    root.setAttribute("data-look-switching", "");
    clearTimeout(lookSwitchTimer);
    lookSwitchTimer = setTimeout(() => root.removeAttribute("data-look-switching"), 320);
  }
  syncLookUI();
  notify(next === "glass" ? "已切换为「液态玻璃 · 极境」外观" : "已切换为「浮世手账 · 和风志」外观");
}
function syncThemeUI() {
  const pref = getThemePref();
  const root = document.documentElement;
  if (pref === "auto") delete root.dataset.theme;
  else root.dataset.theme = pref;

  const isDark = effectiveTheme(pref) === "dark";
  syncThemeColorMeta();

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
 <div class="fuji-scene" role="img" aria-label="日本旅行手账双风格主视觉：浮世绘神奈川冲浪里与河口湖蓝调暮光富士山">
  <div class="fuji-stage" data-artwork="dual-hero">
    <img class="hero-img hero-img-editorial" src="/photos/hero-ukiyo.webp" width="1344" height="756" alt="浮世绘木版画神奈川冲浪里与富士山" draggable="false" fetchpriority="high" decoding="async">
    <img class="hero-img hero-img-glass" src="/photos/hero-glass.webp" width="1344" height="756" alt="蓝调暮光下的河口湖富士山倒影" draggable="false" fetchpriority="high" decoding="async">
    <canvas class="hero-ambient-canvas" aria-hidden="true"></canvas>
    <div class="hero-art-sheen" aria-hidden="true"></div>
  </div>
 </div>
 <figcaption>
   <span class="hero-cap-editorial">浮世绘致敬 · 神奈川冲浪里</span>
   <span class="hero-cap-glass">河口湖 · 蓝调暮光富士</span>
   <button type="button" class="fuji-motion" aria-label="暂停主视觉动效">暂停</button>
 </figcaption>
</figure>`;

let fujiVisibilityCleanup = null;
function setUpFuji() {
  if (fujiVisibilityCleanup) { fujiVisibilityCleanup(); fujiVisibilityCleanup = null; }
  const hero = main.querySelector(".hero");
  const artwork = main.querySelector(".hero-art");
  if (!hero || !artwork) return;
  const scene = artwork.querySelector(".fuji-scene");
  const toggle = artwork.querySelector(".fuji-motion");
  const canvas = artwork.querySelector(".hero-ambient-canvas");
  let pendingFrame = 0, pointer;
  let rafId = 0, inView = true, pageVisible = !document.hidden;

  function resetPerspective() {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    scene.removeAttribute("data-watching");
    for (const property of ["--wave-x", "--wave-y"]) scene.style.removeProperty(property);
    hero.style.removeProperty("--mx");
    hero.style.removeProperty("--my");
  }

  // 轻量 24 粒子 GPU 友好氛围层（和风飞雪金箔 / 玻璃极境光学散景）
  const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
  let cw = 0, ch = 0, dpr = 1;
  const particles = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 37.7 + 11) % 100) / 100,
    y: ((i * 61.3 + 7) % 100) / 100,
    r: 1.4 + (i % 5) * 0.95,
    vx: 0.008 + (i % 4) * 0.004,
    vy: 0.012 + (i % 5) * 0.0045,
    phase: i * 1.13,
    kind: i % 3
  }));

  const resizeCanvas = () => {
    if (!canvas || !ctx) return;
    const rect = scene.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  };

  const drawAmbient = (now) => {
    if (!ctx || !cw || !ch) return;
    const t = now * 0.001;
    const isGlass = document.documentElement.dataset.look === "glass";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (isGlass) {
        // 液态玻璃：柔和上浮光学散景 + 湖面微光星芒
        const px = ((p.x + Math.sin(t * 0.35 + p.phase) * 0.03) % 1 + 1) % 1 * cw;
        const py = ((p.y - t * p.vy * 0.42) % 1 + 1) % 1 * ch;
        const pulse = 0.45 + 0.55 * Math.sin(t * 1.4 + p.phase);
        const rad = (p.kind === 0 ? p.r * 5.2 : p.r * 2.1) * (0.85 + pulse * 0.25);
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
        if (p.kind === 0) {
          g.addColorStop(0, `rgba(186, 230, 253, ${(0.22 * pulse).toFixed(3)})`);
          g.addColorStop(0.55, `rgba(167, 139, 250, ${(0.09 * pulse).toFixed(3)})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
        } else if (p.kind === 1) {
          g.addColorStop(0, `rgba(253, 224, 171, ${(0.34 * pulse).toFixed(3)})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
        } else {
          g.addColorStop(0, `rgba(255, 255, 255, ${(0.38 * pulse).toFixed(3)})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 浮世手账：细碎浪沫飞雪与微光金箔
        const px = ((p.x + t * p.vx + Math.sin(t * 0.9 + p.phase) * 0.018) % 1 + 1) % 1 * cw;
        const py = ((p.y + t * p.vy * 0.65) % 1 + 1) % 1 * ch;
        const alpha = 0.26 + 0.34 * (0.5 + 0.5 * Math.sin(t * 1.6 + p.phase));
        ctx.fillStyle = p.kind === 0
          ? `rgba(214, 176, 108, ${(alpha * 0.72).toFixed(3)})`
          : `rgba(255, 252, 245, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 0.95, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const loop = (now) => {
    rafId = 0;
    if (!inView || !pageVisible || scenePaused || reducedMotion.matches) return;
    drawAmbient(now);
    rafId = requestAnimationFrame(loop);
  };

  const syncLoop = () => {
    if (inView && pageVisible && !scenePaused && !reducedMotion.matches) {
      if (!rafId) rafId = requestAnimationFrame(loop);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if ((scenePaused || reducedMotion.matches) && ctx && cw && ch) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
    }
  };

  function syncMotion() {
    artwork.toggleAttribute("data-paused", scenePaused);
    toggle.textContent = scenePaused ? "播放" : "暂停";
    toggle.setAttribute("aria-label", scenePaused ? "播放主视觉动效" : "暂停主视觉动效");
    if (scenePaused) resetPerspective();
    syncLoop();
  }

  resizeCanvas();
  syncMotion();

  let io = null, ro = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver((entries) => {
      inView = !!entries[0]?.isIntersecting;
      artwork.toggleAttribute("data-offscreen", !inView);
      syncLoop();
    }, { threshold: 0.02 });
    io.observe(artwork);
  }
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => { resizeCanvas(); if (!scenePaused && !reducedMotion.matches) drawAmbient(performance.now()); });
    ro.observe(scene);
  }
  const onVis = () => { pageVisible = !document.hidden; syncLoop(); };
  document.addEventListener("visibilitychange", onVis);

  const onMove = (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches || scenePaused) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      const bounds = hero.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (pointer.x - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (pointer.y - bounds.top) / bounds.height));
      scene.style.setProperty("--wave-x", (x * 2 - 1).toFixed(3));
      scene.style.setProperty("--wave-y", (y * 2 - 1).toFixed(3));
      hero.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      hero.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      scene.setAttribute("data-watching", "");
    });
  };
  toggle.addEventListener("click", () => { scenePaused = !scenePaused; syncMotion(); });
  hero.addEventListener("pointermove", onMove);
  hero.addEventListener("pointerleave", resetPerspective);
  hero.addEventListener("pointercancel", resetPerspective);

  fujiVisibilityCleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    if (io) io.disconnect();
    if (ro) ro.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", resetPerspective);
    hero.removeEventListener("pointercancel", resetPerspective);
  };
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

const ATLAS_COS_LAT = Math.cos((37.5 * Math.PI) / 180);
const ATLAS_MAIN_SCALE = 31.8;
const ATLAS_MAIN_X0 = 48;
const ATLAS_MAIN_Y0 = 18;
const ATLAS_LON_MIN = 128.6;
const ATLAS_LAT_MAX = 45.65;
const atlasRound1 = (n) => Math.round(n * 10) / 10;

function unprojectAtlas(x, y) {
  const lon = ATLAS_LON_MIN + (x - ATLAS_MAIN_X0) / (ATLAS_COS_LAT * ATLAS_MAIN_SCALE);
  const lat = ATLAS_LAT_MAX - (y - ATLAS_MAIN_Y0) / ATLAS_MAIN_SCALE;
  return { lon, lat, text: lat.toFixed(2) + "°N " + lon.toFixed(2) + "°E" };
}

function parsePrefectureGeometry(d) {
  const rings = [];
  const subpaths = String(d || "").split(/(?=[Mm])/).map((s) => s.trim()).filter(Boolean);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const sp of subpaths) {
    const nums = sp.match(/[-+]?(?:\d+\.?\d*|\.\d+)/g)?.map(Number) || [];
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = nums[i], y = nums[i + 1];
      pts.push([x, y]);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (pts.length >= 3) {
      let a2 = 0, sx = 0, sy = 0;
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
        const cross = x1 * y2 - x2 * y1;
        a2 += cross;
        sx += (x1 + x2) * cross;
        sy += (y1 + y2) * cross;
      }
      const area = Math.abs(a2) / 2;
      const cx = area > 1e-6 ? sx / (3 * a2) : pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const cy = area > 1e-6 ? sy / (3 * a2) : pts.reduce((s, p) => s + p[1], 0) / pts.length;
      rings.push({ area, cx, cy });
    }
  }
  rings.sort((a, b) => b.area - a.area);
  const mainRing = rings[0] || { area: 1, cx: 280, cy: 280 };
  const cx = atlasRound1(mainRing.cx);
  const cy = atlasRound1(mainRing.cy);
  const geo = unprojectAtlas(cx, cy);
  return {
    cx,
    cy,
    area: mainRing.area,
    lon: geo.lon,
    lat: geo.lat,
    coords: geo.text,
    bbox: Number.isFinite(minX) ? { minX, minY, maxX, maxY } : { minX: cx, minY: cy, maxX: cx, maxY: cy }
  };
}

const prefectureGeo = new Map(
  japanMap.prefectures
    .filter((p) => p.id >= 1 && p.id <= 46)
    .map((p) => [p.id, { id: p.id, ...parsePrefectureGeometry(p.d) }])
);

const regionSpecialPrefMap = new Map([
  ["关西其他", [25, 28, 29, 30]],
  ["関西其他", [25, 28, 29, 30]],
  ["关西", [25, 26, 27, 28, 29, 30]],
  ["関西", [25, 26, 27, 28, 29, 30]]
]);

const regionAliasGroups = [
  [1, ["北海道", "札幌", "小樽", "函馆", "函館", "旭川", "富良野", "美瑛", "洞爷湖", "登别", "知床", "二世古", "新雪谷", "稚内", "钏路", "带广"]],
  [2, ["青森", "弘前", "八户", "奥入濑"]],
  [3, ["岩手", "盛冈", "平泉"]],
  [4, ["宫城", "宮城", "仙台", "松岛", "松島"]],
  [5, ["秋田", "田泽湖", "角馆"]],
  [6, ["山形", "银山温泉", "銀山温泉", "藏王"]],
  [7, ["福岛", "福島", "会津", "大内宿"]],
  [8, ["茨城", "水户", "日立", "筑波"]],
  [9, ["栃木", "枥木", "宇都宫", "日光", "鬼怒川"]],
  [10, ["群马", "群馬", "高崎", "草津", "伊香保"]],
  [11, ["埼玉", "崎玉", "大宫", "川越", "秩父", "所泽"]],
  [12, ["千叶", "千葉", "幕张", "幕張", "舞滨", "舞浜", "成田", "稻毛", "稲毛", "木更津", "房总", "铫子", "船桥"]],
  [13, ["东京", "東京", "新宿", "涩谷", "渋谷", "秋叶原", "秋葉原", "浅草", "淺草", "银座", "銀座", "台场", "台場", "池袋", "上野", "原宿", "表参道", "六本木", "吉祥寺", "三鹰", "三鷹", "三轩茶屋", "品川", "羽田", "高尾山", "奥多摩", "立川"]],
  [14, ["神奈川", "横滨", "横浜", "镰仓", "鎌倉", "箱根", "湘南", "江之岛", "江ノ島", "江の島", "川崎", "小田原", "横须贺", "藤泽", "逗子"]],
  [15, ["新潟", "新泻", "越后汤泽", "越後湯沢", "佐渡", "长冈"]],
  [16, ["富山", "立山", "黑部", "雨晴"]],
  [17, ["石川", "金泽", "金沢", "金澤", "能登", "加贺", "轮岛"]],
  [18, ["福井", "敦贺", "东寻坊"]],
  [19, ["山梨", "甲府", "河口湖", "富士五湖", "山中湖", "忍野八海", "富士急"]],
  [20, ["长野", "長野", "轻井泽", "軽井沢", "輕井澤", "松本", "上高地", "白马", "白馬", "诹访"]],
  [21, ["岐阜", "高山", "飞騨", "飛騨", "白川乡", "白川郷", "下吕"]],
  [22, ["静冈", "静岡", "热海", "熱海", "富士", "富士山", "伊豆", "修善寺", "下田", "伊东", "沼津", "滨松", "浜松", "三岛", "清水"]],
  [23, ["爱知", "愛知", "名古屋", "犬山", "常滑", "冈崎", "丰桥"]],
  [24, ["三重", "伊势", "伊勢", "志摩", "鸟羽", "铃鹿", "松阪", "长岛"]],
  [25, ["滋贺", "滋賀", "大津", "彦根", "琵琶湖", "长滨", "近江八幡"]],
  [26, ["京都", "宇治", "岚山", "嵐山", "天桥立", "伊根", "伏见"]],
  [27, ["大阪", "梅田", "难波", "心斋桥", "道顿堀", "关西机场"]],
  [28, ["兵库", "兵庫", "神户", "神戶", "姬路", "姫路", "有马", "有馬", "城崎", "淡路岛", "宝冢", "西宫"]],
  [29, ["奈良", "吉野山", "斑鸠", "明日香"]],
  [30, ["和歌山", "白滨", "白浜", "高野山", "熊野", "熊野古道", "那智"]],
  [31, ["鸟取", "鳥取", "米子", "仓吉"]],
  [32, ["岛根", "島根", "松江", "出云", "出雲"]],
  [33, ["冈山", "岡山", "仓敷", "倉敷"]],
  [34, ["广岛", "広島", "廣島", "宫岛", "宮島", "严岛", "嚴島", "尾道", "吴市"]],
  [35, ["山口", "下关", "下關", "岩国"]],
  [36, ["德岛", "徳島", "鸣门", "祖谷"]],
  [37, ["香川", "高松", "直岛", "直島", "小豆岛", "小豆島", "琴平"]],
  [38, ["爱媛", "愛媛", "松山", "道后", "道後", "下滩", "今治"]],
  [39, ["高知", "四万十"]],
  [40, ["福冈", "福岡", "博多", "北九州", "门司港", "門司港", "太宰府", "糸岛", "柳川"]],
  [41, ["佐贺", "佐賀", "武雄", "有田", "嬉野", "唐津"]],
  [42, ["长崎", "長崎", "佐世保", "豪斯登堡", "云仙"]],
  [43, ["熊本", "阿苏", "阿蘇", "黑川", "天草"]],
  [44, ["大分", "别府", "別府", "由布院", "汤布院", "湯布院"]],
  [45, ["宫崎", "宮崎", "高千穗", "高千穂", "日南"]],
  [46, ["鹿儿岛", "鹿児島", "鹿兒島", "樱岛", "桜島", "屋久岛", "屋久島", "指宿", "雾岛"]],
  [47, ["冲绳", "沖縄", "沖繩", "那霸", "那覇", "石垣", "石垣岛", "宫古", "宫古岛", "琉球", "恩纳", "北谷", "名护", "庆良间"]]
];

const regionExactMap = new Map();
for (let id = 1; id <= 47; id++) {
  const full = prefectureMeta[id]?.name;
  if (full) regionExactMap.set(full.toLowerCase(), id);
}
for (const [id, aliases] of regionAliasGroups) {
  for (const alias of aliases) regionExactMap.set(alias.toLowerCase(), id);
}
const regionSortedAliases = [...regionExactMap.entries()].sort((a, b) => b[0].length - a[0].length);

function resolveRegionPrefIds(regionKey) {
  const raw = String(regionKey || "").trim();
  if (!raw || raw === "地区待确认" || /^(?:待确认|待定|未定|未知|其他)$/.test(raw)) return [];
  const norm = raw.toLowerCase();
  if (regionSpecialPrefMap.has(norm)) return [...regionSpecialPrefMap.get(norm)];
  if (regionExactMap.has(norm)) return [regionExactMap.get(norm)];
  const stripped = norm === "北海道"
    ? norm
    : norm.replace(/(?:特别区|自治区|[省市县県府都圈区郡町村])+$/g, "");
  if (stripped && regionSpecialPrefMap.has(stripped)) return [...regionSpecialPrefMap.get(stripped)];
  if (stripped && regionExactMap.has(stripped)) return [regionExactMap.get(stripped)];
  for (const [alias, id] of regionSortedAliases) {
    if (norm.includes(alias)) return [id];
  }
  return [];
}

const coreCityKeys = new Set(["北海道", "东京", "京都", "大阪"]);
const atlasBeacon = (key, fallback) => japanMap.cities.find((c) => c.key === key)?.beacon || fallback;
const bHokkaido = atlasBeacon("北海道", { x: 369.8, y: 100.3 });
const bTokyo = atlasBeacon("东京", { x: 327.8, y: 334.8 });
const bKyoto = atlasBeacon("京都", { x: 228.8, y: 356.3 });
const bOsaka = atlasBeacon("大阪", { x: 222.1, y: 366.4 });
const coreAtlasRoutes3D = [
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

function estimateAtlasPinBox(anchor, label) {
  const chars = [...String(label || "")].length;
  const w = Math.max(88, 52 + chars * 16);
  const h = 34;
  if (anchor.align === "left") return { x1: anchor.x, y1: anchor.y - h / 2, x2: anchor.x + w, y2: anchor.y + h / 2 };
  if (anchor.align === "right") return { x1: anchor.x - w, y1: anchor.y - h / 2, x2: anchor.x, y2: anchor.y + h / 2 };
  if (anchor.align === "top") return { x1: anchor.x - w / 2, y1: anchor.y, x2: anchor.x + w / 2, y2: anchor.y + h };
  if (anchor.align === "bottom") return { x1: anchor.x - w / 2, y1: anchor.y - h, x2: anchor.x + w / 2, y2: anchor.y };
  return { x1: anchor.x - w / 2, y1: anchor.y - h / 2, x2: anchor.x + w / 2, y2: anchor.y + h / 2 };
}

function boxesOverlapArea(a, b, gap = 0) {
  const ox = Math.max(0, Math.min(a.x2, b.x2) + gap - Math.max(a.x1, b.x1));
  const oy = Math.max(0, Math.min(a.y2, b.y2) + gap - Math.max(a.y1, b.y1));
  return ox * oy;
}

function segmentsIntersect(p1, p2, q1, q2) {
  const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = orient(p1, p2, q1), d2 = orient(p1, p2, q2);
  const d3 = orient(q1, q2, p1), d4 = orient(q1, q2, p2);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  return false;
}

function leaderSegments(leader) {
  const segs = [];
  for (let i = 0; i + 1 < leader.length; i++) segs.push([leader[i], leader[i + 1]]);
  return segs;
}

function buildLeaderForAnchor(beacon, anchor) {
  const ax = anchor.x, ay = anchor.y;
  const inset = 14;
  let elbow;
  if (anchor.align === "left") elbow = [atlasRound1(ax - inset), ay];
  else if (anchor.align === "right") elbow = [atlasRound1(ax + inset), ay];
  else if (anchor.align === "top") elbow = [ax, atlasRound1(ay - inset)];
  else elbow = [ax, atlasRound1(ay + inset)];
  return [[beacon.x, beacon.y], elbow, [ax, ay]];
}

function placeDynamicPin(beacon, label, occupiedBoxes, beacons, existingLeaders) {
  const radii = [44, 58, 74, 94, 118, 146];
  const anglesDeg = [45, -45, 0, 180, -135, 135, 90, -90, 22, -22, 68, -68, 112, -112, 158, -158];
  const bounds = { minX: 14, minY: 18, maxX: 546, maxY: 538 };
  const spireBox = { x1: beacon.x - 10, y1: beacon.y - 54, x2: beacon.x + 28, y2: beacon.y - 4 };
  let best = null;
  let bestFallback = null;

  for (const r of radii) {
    for (const deg of anglesDeg) {
      const rad = (deg * Math.PI) / 180;
      const dx = Math.cos(rad) * r;
      const dy = Math.sin(rad) * r;
      const ax = atlasRound1(beacon.x + dx);
      const ay = atlasRound1(beacon.y + dy);
      const horizAlign = dx >= 0 ? "left" : "right";
      const vertAlign = dy >= 0 ? "top" : "bottom";
      const aligns = Math.abs(dx) >= Math.abs(dy) * 0.7 ? [horizAlign, vertAlign] : [vertAlign, horizAlign];
      if (ax < 120 && !aligns.includes("left")) aligns.push("left");

      for (const align of aligns) {
        if (align === "left" && ax < beacon.x + 10) continue;
        if (align === "right" && ax > beacon.x - 10) continue;
        if (align === "top" && ay < beacon.y + 10) continue;
        if (align === "bottom" && ay > beacon.y - 10) continue;
        const anchor = { x: ax, y: ay, align };
        const box = estimateAtlasPinBox(anchor, label);
        if (box.x1 < bounds.minX || box.x2 > bounds.maxX || box.y1 < bounds.minY || box.y2 > bounds.maxY) continue;

        const leader = buildLeaderForAnchor(beacon, anchor);
        const candSegs = leaderSegments(leader);
        let overlap = 0;
        for (const occ of occupiedBoxes) overlap += boxesOverlapArea(box, occ, 6);

        const outward = (dx >= 0 && align === "left") || (dx < 0 && align === "right") ||
          (dy >= 0 && align === "top") || (dy < 0 && align === "bottom");
        let penalty = r + (outward ? -8 : 24);
        if (boxesOverlapArea(box, spireBox, 2) > 0) penalty += 32;
        for (const b of beacons) {
          const bBox = { x1: b.x - 12, y1: b.y - 12, x2: b.x + 12, y2: b.y + 12 };
          if (boxesOverlapArea(box, bBox, 4) > 0) penalty += 95;
        }
        for (const segA of candSegs) {
          for (const segB of existingLeaders) {
            if (segmentsIntersect(segA[0], segA[1], segB[0], segB[1])) penalty += 55;
          }
        }
        if (align === "left" || align === "right") penalty -= 4;

        if (overlap === 0) {
          if (!best || penalty < best.score) best = { anchor, leader, box, segs: candSegs, score: penalty };
        } else {
          const fallbackScore = overlap * 10 + penalty;
          if (!bestFallback || fallbackScore < bestFallback.score) {
            bestFallback = { anchor, leader, box, segs: candSegs, score: fallbackScore };
          }
        }
      }
    }
  }
  return best || bestFallback || {
    anchor: { x: atlasRound1(Math.min(500, Math.max(60, beacon.x + 38))), y: atlasRound1(Math.max(40, beacon.y - 38)), align: "left" },
    leader: [[beacon.x, beacon.y], [atlasRound1(beacon.x + 24), atlasRound1(beacon.y - 38)], [atlasRound1(beacon.x + 38), atlasRound1(beacon.y - 38)]],
    box: estimateAtlasPinBox({ x: atlasRound1(beacon.x + 38), y: atlasRound1(beacon.y - 38), align: "left" }, label),
    segs: []
  };
}

function buildDynamicRoute(routeId, fromPt, toPt) {
  const x1 = fromPt.x, y1 = fromPt.y, x2 = toPt.x, y2 = toPt.y;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const lift = Math.max(15, Math.min(46, dist * 0.28 + 11));
  const steep = Math.abs(y2 - y1) > Math.abs(x2 - x1);
  const arcCx = atlasRound1(mx + (steep ? 18 : 0));
  const arcCy = atlasRound1(my - lift);
  const shadowCx = atlasRound1(mx + (steep ? 6 : 3));
  const shadowCy = atlasRound1(my + Math.max(5, Math.min(18, dist * 0.1 + 4)));
  const durSec = Math.max(1.8, Math.min(3.6, 1.5 + dist / 95));
  const harmonics = [
    {
      id: routeId + "-hi",
      d: `M${x1} ${y1} Q${arcCx} ${atlasRound1(arcCy - Math.max(8, lift * 0.45))}, ${x2} ${y2}`,
      dur: Math.max(1.5, durSec - 0.3).toFixed(1) + "s",
      begin: "-0.7s"
    }
  ];
  if (dist >= 40) {
    harmonics.push({
      id: routeId + "-lo",
      d: `M${x1} ${y1} Q${atlasRound1(mx + 2)} ${atlasRound1(my - lift * 0.4)}, ${x2} ${y2}`,
      dur: (durSec + 0.5).toFixed(1) + "s",
      begin: "-1.4s"
    });
  }
  return {
    id: routeId,
    arc: `M${x1} ${y1} Q${arcCx} ${arcCy}, ${x2} ${y2}`,
    shadow: `M${x1} ${y1} Q${shadowCx} ${shadowCy}, ${x2} ${y2}`,
    dur: durSec.toFixed(1) + "s",
    harmonics
  };
}

function buildAtlasModel(currentItems = items) {
  const cities = japanMap.cities.map((c) => ({
    ...c,
    beacon: { ...c.beacon },
    leader: c.leader.map((pt) => [...pt]),
    anchor: { ...c.anchor },
    routes: [...c.routes],
    prefIds: resolveRegionPrefIds(c.key)
  }));
  const routes = coreAtlasRoutes3D.map((rt) => ({
    ...rt,
    harmonics: rt.harmonics.map((h) => ({ ...h }))
  }));
  const telemetry = { ...cityTelemetry };

  const occupiedBoxes = [
    { x1: 4, y1: 4, x2: 248, y2: 102 },
    { x1: 405, y1: 4, x2: 556, y2: 44 },
    { x1: 4, y1: 492, x2: 378, y2: 556 },
    { x1: 372, y1: 430, x2: 556, y2: 556 },
    ...cities.map((c) => estimateAtlasPinBox(c.anchor, c.label))
  ];
  const beacons = cities.map((c) => c.beacon);
  const existingLeaders = cities.flatMap((c) => leaderSegments(c.leader));
  const coreHubs = cities.slice();

  const seenRegions = [];
  for (const item of currentItems) {
    const r = String(item.region || "").trim();
    if (!r || coreCityKeys.has(r) || r === "地区待确认" || seenRegions.includes(r)) continue;
    seenRegions.push(r);
  }

  const okinawaRegions = [];
  const dynamicRegions = [];
  let dynIndex = 0;

  for (const regionKey of seenRegions) {
    const prefIds = resolveRegionPrefIds(regionKey);
    if (!prefIds.length) continue;
    if (prefIds.includes(47)) okinawaRegions.push(regionKey);

    const mainlandIds = prefIds.filter((id) => id >= 1 && id <= 46 && prefectureGeo.has(id));
    if (!mainlandIds.length) continue;

    let beacon = telemetry[regionKey]?.beacon ? { ...telemetry[regionKey].beacon } : null;
    if (!beacon) {
      if (mainlandIds.length === 1) {
        const g = prefectureGeo.get(mainlandIds[0]);
        beacon = { x: g.cx, y: g.cy };
      } else {
        let sumW = 0, sumX = 0, sumY = 0;
        for (const id of mainlandIds) {
          const g = prefectureGeo.get(id);
          sumW += g.area;
          sumX += g.cx * g.area;
          sumY += g.cy * g.area;
        }
        beacon = { x: atlasRound1(sumX / sumW), y: atlasRound1(sumY / sumW) };
      }
    }

    const placed = placeDynamicPin(beacon, regionKey, occupiedBoxes, beacons, existingLeaders);
    occupiedBoxes.push(placed.box);
    beacons.push(beacon);
    existingLeaders.push(...placed.segs);

    let nearestHub = coreHubs[1] || coreHubs[0];
    let minDist = Infinity;
    for (const hub of coreHubs) {
      const d = Math.hypot(hub.beacon.x - beacon.x, hub.beacon.y - beacon.y);
      if (d < minDist) {
        minDist = d;
        nearestHub = hub;
      }
    }

    const routeId = "dyn-route-" + dynIndex++;
    routes.push(buildDynamicRoute(routeId, nearestHub.beacon, beacon));

    const primaryId = mainlandIds[0];
    const meta = prefectureMeta[primaryId];
    const padId = String(primaryId).padStart(2, "0");
    if (!telemetry[regionKey]) {
      telemetry[regionKey] = {
        code: "SEC-" + padId + " // " + (meta?.code || "JP"),
        tag: "TERMINAL-" + padId + " // " + (meta?.code || "JP"),
        short: "S-" + padId,
        coords: unprojectAtlas(beacon.x, beacon.y).text,
        transit: meta ? meta.flavor : regionKey + " · 列岛区域",
        beacon
      };
    }

    const cityObj = {
      key: regionKey,
      label: regionKey,
      beacon,
      leader: placed.leader,
      anchor: placed.anchor,
      routes: [routeId],
      caption: meta ? meta.name + " · " + meta.flavor : regionKey + " · 列岛补充区域",
      prefIds: mainlandIds,
      dynamic: true
    };
    cities.push(cityObj);
    dynamicRegions.push(cityObj);
  }

  for (const okRegion of okinawaRegions) {
    if (!telemetry[okRegion]) {
      const meta47 = prefectureMeta[47];
      telemetry[okRegion] = {
        code: "SEC-47 // " + meta47.code,
        tag: "TERMINAL-47 // " + meta47.code,
        short: "S-47",
        coords: "26.21°N 127.68°E",
        transit: meta47.flavor,
        beacon: null
      };
    }
  }

  const prefToRegion = new Map();
  for (const c of dynamicRegions) {
    if (c.prefIds.length > 1) {
      for (const id of c.prefIds) prefToRegion.set(id, c.key);
    }
  }
  for (const c of dynamicRegions) {
    if (c.prefIds.length === 1) prefToRegion.set(c.prefIds[0], c.key);
  }
  for (const c of coreHubs) {
    for (const id of c.prefIds) prefToRegion.set(id, c.key);
  }

  const okinawaCount = currentItems.filter((item) => resolveRegionPrefIds(item.region).includes(47)).length;
  return {
    cities,
    routes,
    telemetry,
    prefToRegion,
    okinawa: {
      region: okinawaRegions[0] || null,
      regions: okinawaRegions,
      count: okinawaCount
    }
  };
}

let atlasModel = null;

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
    '<p class="atlas-spotlight-desc">' + esc(desc) + "</p>" +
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
  const model = atlasModel || buildAtlasModel(items);
  const city = model.cities.find((c) => c.key === activeAtlasRegion);
  const tel = model.telemetry[activeAtlasRegion] || cityTelemetry[activeAtlasRegion];
  if (codeEl) {
    codeEl.textContent = tel ? tel.code : "SECTOR // " + activeAtlasRegion;
  }
  if (atlasStyle === "aegis" && tel) {
    captionEl.textContent = tel.coords + " · " + tel.transit;
  } else {
    captionEl.textContent = city?.caption || (tel ? (prefectureMeta[resolveRegionPrefIds(activeAtlasRegion)[0]]?.name || activeAtlasRegion) + " · " + tel.transit : (activeAtlasRegion === "地区待确认"
      ? "待核实 · 城市待定线索"
      : activeAtlasRegion + " · 列岛补充区域"));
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
  const model = atlasModel || buildAtlasModel(items);
  const city = model.cities.find((c) => c.key === regionKey);
  const activeRoutes = new Set(city?.routes || []);
  const resolvedIds = resolveRegionPrefIds(regionKey);
  const activeMainlandIds = new Set(resolvedIds.filter((id) => id >= 1 && id <= 46));
  const isOkinawaActive = resolvedIds.includes(47);

  atlas.querySelectorAll(".atlas-pin[data-atlas-region], .atlas-station[data-atlas-region]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.atlasRegion === regionKey));
  });
  atlas.querySelectorAll(".atlas-pref[data-pref-id]").forEach((pref) => {
    const pid = Number(pref.dataset.prefId);
    const activePref = pid === 47 ? isOkinawaActive : activeMainlandIds.has(pid);
    pref.classList.toggle("is-active", activePref);
  });
  const okCard = atlas.querySelector(".atlas-okinawa-card");
  if (okCard) {
    okCard.classList.toggle("is-active", isOkinawaActive);
    if (okCard.hasAttribute("data-atlas-region")) {
      okCard.setAttribute("aria-pressed", String(isOkinawaActive));
    }
  }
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
    const activePrefs = activeMainlandIds.size
      ? japanMap.prefectures.filter((p) => activeMainlandIds.has(p.id))
      : [];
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

  const tel = model.telemetry[regionKey] || cityTelemetry[regionKey];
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
  const box = $("atlas-spotlight-inner") || $("atlas-spotlight");
  if (box) box.innerHTML = renderSpotlight(regionKey);
}

const atlasCornerLabels = {
  relief: "RELIEF // JP-47",
  aegis: "SECTOR // JP-47",
  sakura: "SAKURA // JP-47",
  jade: "RURIKOIN // JP-47"
};

function setAtlasStyle(style) {
  if (!Object.hasOwn(atlasCornerLabels, style)) return;
  atlasStyle = style;
  try { localStorage.setItem("atlasStyle", style); } catch {}
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  atlas.dataset.mapStyle = style;
  atlas.querySelectorAll("[data-map-style-btn]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.mapStyleBtn === style));
  });
  const cornerMark = atlas.querySelector(".atlas-hud-mark");
  if (cornerMark) cornerMark.textContent = atlasCornerLabels[style];
  updateAtlasTelemetry();
}

const tiltProps = ["--tilt-rx", "--tilt-ry", "--glare-x", "--glare-y", "--atlas-px", "--atlas-py"];
let atlasGyroCleanup = null;
let atlasHalftoneCleanup = null;
let atlasGyroPermissionRequested = false;

function requestAtlasGyroPermission() {
  if (atlasGyroPermissionRequested) return;
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    atlasGyroPermissionRequested = true;
    DeviceOrientationEvent.requestPermission().then((state) => {
      if (state === "granted") {
        const atlas = main.querySelector(".japan-atlas");
        if (atlas) setUpAtlas();
      }
    }).catch(() => {});
  }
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
  if (mode === "3d") {
    requestAtlasGyroPermission();
  } else {
    const wrap = atlas.querySelector(".atlas-map-wrap");
    if (wrap) {
      wrap.removeAttribute("data-tilting");
      for (const prop of tiltProps) wrap.style.removeProperty(prop);
    }
  }
}

function bindGlassTilt(el, opts = {}) {
  if (!el) return { reset() {}, setNormalized() {}, isInteracting: () => false };
  const maxTilt = opts.maxTilt ?? 11;
  const enabled = opts.enabled || (() => true);
  const touchTilt = opts.touchTilt ?? true;
  const lockTouch = Boolean(opts.lockTouch);
  let frame = 0, point = null, cachedRect = null;
  let touchActive = false, startX = 0, startY = 0, startedOnControl = false, startedInControls = false;

  function clearProps() {
    el.removeAttribute("data-tilting");
    for (const prop of tiltProps) el.style.removeProperty(prop);
  }

  function applyNormalized(nx, ny, tiltScale = 1) {
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const cx = clamp01(nx);
    const cy = clamp01(ny);
    const dx = cx * 2 - 1;
    const dy = cy * 2 - 1;
    const scale = maxTilt * tiltScale;
    el.style.setProperty("--tilt-rx", (-dy * scale).toFixed(2) + "deg");
    el.style.setProperty("--tilt-ry", (dx * scale).toFixed(2) + "deg");
    el.style.setProperty("--glare-x", (cx * 100).toFixed(1) + "%");
    el.style.setProperty("--glare-y", (cy * 100).toFixed(1) + "%");
    el.style.setProperty("--atlas-px", dx.toFixed(3));
    el.style.setProperty("--atlas-py", dy.toFixed(3));
    el.setAttribute("data-tilting", "");
    return { nx: cx, ny: cy, dx, dy };
  }

  function applyPoint(clientX, clientY, evType) {
    point = { x: clientX, y: clientY, evType };
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!point || !enabled()) return;
      const rect = cachedRect || el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (point.x - rect.left) / rect.width;
      const ny = (point.y - rect.top) / rect.height;
      const res = applyNormalized(nx, ny, 1);
      opts.onMove?.(res.nx, res.ny, res.dx, res.dy, point.x, point.y, point.evType);
    });
  }

  function reset() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    point = null;
    cachedRect = null;
    touchActive = false;
    startedOnControl = false;
    startedInControls = false;
    clearProps();
    opts.onReset?.();
  }

  el.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch" || !enabled()) return;
    cachedRect = el.getBoundingClientRect();
  });
  el.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || !enabled()) return;
    if (!cachedRect) cachedRect = el.getBoundingClientRect();
    applyPoint(event.clientX, event.clientY, "pointermove");
  });
  el.addEventListener("pointerleave", reset);
  el.addEventListener("pointercancel", reset);

  if (touchTilt || lockTouch) {
    let holdTimer = 0;
    let holdArmed = false;

    const clearHold = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      holdArmed = false;
      el.removeAttribute("data-touch-press");
    };

    const endTouch = () => {
      const wasArmed = holdArmed;
      clearHold();
      if (wasArmed || touchActive) reset();
    };

    el.addEventListener("touchstart", (event) => {
      if (!enabled() || !event.touches.length) return;
      const t = event.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      cachedRect = el.getBoundingClientRect();
      startedInControls = Boolean(event.target.closest(".atlas-controls"));
      startedOnControl = Boolean(event.target.closest("button, a, input, select, .atlas-controls"));
      if (startedOnControl) return;
      touchActive = true;
      holdArmed = false;
      // 只有按住约 200ms 触发下压反馈后，滑动才会进入 3D 倾斜；直接滑动不拦截，顺畅滚屏
      if (holdTimer) clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        holdTimer = 0;
        if (!touchActive || !enabled()) return;
        holdArmed = true;
        el.setAttribute("data-touch-press", "");
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          try { navigator.vibrate(10); } catch {}
        }
      }, 200);
    }, { passive: true });

    el.addEventListener("touchmove", (event) => {
      if (!touchActive || !enabled() || !event.touches.length) return;
      const t = event.touches[0];
      if (!holdArmed) {
        if (Math.hypot(t.clientX - startX, t.clientY - startY) > 8) {
          clearHold();
          touchActive = false;
        }
        return;
      }
      if (lockTouch && !startedOnControl && event.cancelable) {
        event.preventDefault();
      }
      el.removeAttribute("data-touch-press");
      if (touchTilt && !startedInControls) {
        applyPoint(t.clientX, t.clientY, "touchmove");
      }
    }, { passive: false });

    el.addEventListener("touchend", endTouch, { passive: true });
    el.addEventListener("touchcancel", endTouch, { passive: true });
  }

  return {
    reset,
    setNormalized: (nx, ny, scale = 0.78) => {
      if (!enabled() || touchActive) return;
      applyNormalized(nx, ny, scale);
    },
    isInteracting: () => touchActive
  };
}

function startAtlasHalftone(atlas) {
  const canvas = atlas.querySelector(".atlas-halftone-canvas");
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};
  const atlasSvg = atlas.querySelector(".atlas-svg");

  let width = 0, height = 0, dpr = 1, step = 22;
  let cells = [];
  let rafId = 0, inView = true, pageVisible = !document.hidden, lastDraw = 0;
  // 取消 40fps 非整数节流与滚动冻结，改为原生 60fps 顺滑渲染（移动轻限 16ms）
  const minInterval = finePointer.matches ? 0 : 15;

  const rebuildCells = () => {
    step = width < 520 ? 24 : 22;
    const cols = Math.ceil(width / step) + 1;
    const rows = Math.ceil(height / step) + 1;
    const cx0 = width * 0.5;
    const diag = Math.hypot(width, height) || 1;
    const invDiag78 = 1 / (diag * 0.78);
    const invDiag55 = 1 / (diag * 0.55);
    const list = [];
    for (let r = 0; r < rows; r++) {
      const y = r * step + step * 0.5;
      const ny = y / height;
      const dySakura = y - height * 0.92;
      const dyJade1 = y - height * 0.32;
      const dyJade2 = y - height * 0.72;
      for (let c = 0; c < cols; c++) {
        const x = c * step + step * 0.5;
        const nx = x / width;
        const distSakura = Math.hypot((x - cx0) * 0.85, dySakura) * invDiag78;
        const envSakura = Math.max(0, 1 - Math.abs(distSakura - 0.52) * 1.05) * 0.85 + 0.15;
        const distCenter = Math.hypot(nx - 0.5, ny - 0.5);
        list.push({
          x, y, nx, ny,
          distSakura,
          envSakura,
          twinklePhase: c * 0.83 + r * 1.27,
          projRelief: (nx * 0.78 + ny * 0.62) * 6.4,
          crossRelief: (nx * 0.45 - ny * 0.85) * 4.2,
          envRelief: Math.max(0.18, 1 - distCenter * 0.82),
          band1Aegis: ny * 6.8 + nx * 1.8,
          band2Aegis: nx * 5.2 - ny * 2.1,
          envAegis: Math.max(0.2, 1 - distCenter * 0.78),
          d1Jade: Math.hypot(x - width * 0.26, dyJade1) * invDiag55 * 8.2,
          d2Jade: Math.hypot(x - width * 0.76, dyJade2) * invDiag55 * 7.6
        });
      }
    }
    cells = list;
  };

  // 四套风格的固定点阵色板与 4 级合批桶（每帧仅 4 次 ctx.fill()，消除千次路径提交卡顿）
  const palettes = {
    sakura: {
      dark:  [[94, 72, 232],  [196, 98, 248],  [255, 198, 236]],
      light: [[138, 72, 198], [218, 84, 168],  [244, 114, 182]]
    },
    relief: {
      dark:  [[56, 132, 218], [228, 148, 72],  [255, 224, 152]],
      light: [[64, 128, 204], [220, 142, 62],  [246, 182, 92]]
    },
    aegis: {
      dark:  [[92, 74, 218],  [46, 178, 255],  [184, 242, 255]],
      light: [[78, 92, 206],  [32, 146, 226],  [56, 189, 248]]
    },
    jade: {
      dark:  [[44, 124, 148], [86, 184, 192],  [242, 214, 152]],
      light: [[46, 118, 136], [74, 160, 170],  [208, 166, 92]]
    }
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const BUCKETS = 4;
  const bucketColors = {};
  for (const [styleKey, modes] of Object.entries(palettes)) {
    bucketColors[styleKey] = {};
    for (const modeKey of ["dark", "light"]) {
      const pal = modes[modeKey];
      const arr = new Array(BUCKETS);
      for (let i = 0; i < BUCKETS; i++) {
        const mix = i / (BUCKETS - 1);
        let cr, cg, cb;
        if (mix < 0.55) {
          const k = mix / 0.55;
          cr = lerp(pal[0][0], pal[1][0], k);
          cg = lerp(pal[0][1], pal[1][1], k);
          cb = lerp(pal[0][2], pal[1][2], k);
        } else {
          const k = (mix - 0.55) / 0.45;
          cr = lerp(pal[1][0], pal[2][0], k);
          cg = lerp(pal[1][1], pal[2][1], k);
          cb = lerp(pal[1][2], pal[2][2], k);
        }
        arr[i] = `rgb(${cr | 0},${cg | 0},${cb | 0})`;
      }
      bucketColors[styleKey][modeKey] = arr;
    }
  }
  const bucketCoords = Array.from({ length: BUCKETS }, () => []);

  const sakuraPetals = Array.from({ length: 18 }, (_, i) => ({
    x: ((i * 73.13) % 100) / 100,
    y: ((i * 41.77) % 100) / 100,
    size: 4.5 + (i % 5) * 1.45,
    speedY: 0.032 + (i % 6) * 0.0085,
    speedX: -0.016 - (i % 4) * 0.006,
    swayAmp: 12 + (i % 5) * 5,
    swayFreq: 0.85 + (i % 4) * 0.28,
    phase: i * 1.37,
    spinSpeed: 0.7 + (i % 5) * 0.24,
    flipSpeed: 1.1 + (i % 3) * 0.35,
    tint: i % 3
  }));

  const traceSakuraPetal = (r) => {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.92);
    ctx.bezierCurveTo(r * 0.82, r * 0.48, r * 0.86, -r * 0.45, r * 0.24, -r * 0.95);
    ctx.lineTo(0, -r * 0.56);
    ctx.lineTo(-r * 0.24, -r * 0.95);
    ctx.bezierCurveTo(-r * 0.86, -r * 0.45, -r * 0.82, r * 0.48, 0, r * 0.92);
    ctx.closePath();
  };

  const isDarkTheme = () => {
    const t = document.documentElement.dataset.theme;
    return t === "dark" || (t !== "light" && systemDark.matches);
  };

  const drawFrame = (now) => {
    if (!width || !height) return;
    const t = now * 0.001;
    const style = atlas.dataset.mapStyle || "aegis";
    const dark = isDarkTheme();
    const modeKey = dark ? "dark" : "light";
    const pal = (palettes[style] || palettes.aegis)[modeKey];
    const bColors = (bucketColors[style] || bucketColors.aegis)[modeKey];
    const isStar = style === "sakura" || style === "aegis";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    // 柔和光晕与波峰同步游动
    const gx = width * (0.5 + 0.22 * Math.sin(t * 0.55));
    const gy = style === "sakura"
      ? height * (0.76 + 0.1 * Math.cos(t * 0.7))
      : height * (0.5 + 0.2 * Math.cos(t * 0.48));
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(width, height) * 0.62);
    const [mr, mg, mb] = pal[1];
    grad.addColorStop(0, `rgba(${mr},${mg},${mb},${dark ? 0.28 : 0.22})`);
    grad.addColorStop(0.55, `rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},${dark ? 0.11 : 0.09})`);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 分桶合批：每个强度档位仅 1 次 beginPath + fill，彻底消除卡顿
    for (let b = 0; b < BUCKETS; b++) bucketCoords[b].length = 0;
    const maxR = isStar ? step * 0.39 : step * 0.32;
    const tSak1 = t * 2.0, tSak2 = t * 1.15, tSakTw = t * 2.2;
    const tRel1 = t * 1.35, tRel2 = t * 0.8;
    const tAeg1 = t * 1.95, tAeg2 = t * 1.3;
    const tJad1 = t * 1.55, tJad2 = t * 1.25;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      let wave = 0;
      if (style === "sakura") {
        const ring1 = Math.sin(cell.distSakura * 7.8 - tSak1) * 0.5 + 0.5;
        const ring2 = Math.sin(cell.distSakura * 4.2 - tSak2 + cell.nx * 1.4) * 0.5 + 0.5;
        const twinkle = Math.sin(tSakTw + cell.twinklePhase) * 0.13;
        const base = ring1 * 0.68 + ring2 * 0.32;
        wave = base * Math.sqrt(base) * cell.envSakura + twinkle;
      } else if (style === "relief") {
        const sweep = Math.sin(cell.projRelief - tRel1) * 0.5 + 0.5;
        const cross = Math.sin(cell.crossRelief + tRel2) * 0.5 + 0.5;
        const base = sweep * 0.72 + cross * 0.28;
        wave = base * Math.sqrt(base) * cell.envRelief;
      } else if (style === "aegis") {
        const band1 = Math.sin(cell.band1Aegis - tAeg1) * 0.5 + 0.5;
        const band2 = Math.sin(cell.band2Aegis + tAeg2) * 0.5 + 0.5;
        const base = band1 * 0.64 + band2 * 0.36;
        wave = base * base * cell.envAegis;
      } else {
        const w1 = Math.sin(cell.d1Jade - tJad1) * 0.5 + 0.5;
        const w2 = Math.sin(cell.d2Jade - tJad2) * 0.5 + 0.5;
        const base = (w1 + w2) * 0.5;
        wave = base * Math.sqrt(base);
      }
      if (wave < 0.12) continue;
      if (wave > 1) wave = 1;
      const bIdx = Math.min(BUCKETS - 1, ((wave - 0.12) / 0.88 * BUCKETS) | 0);
      bucketCoords[bIdx].push(cell.x, cell.y, maxR * (0.24 + wave * 0.84));
    }

    const alphaLevels = dark ? [0.22, 0.42, 0.64, 0.84] : [0.16, 0.32, 0.5, 0.66];
    for (let b = 0; b < BUCKETS; b++) {
      const arr = bucketCoords[b];
      if (!arr.length) continue;
      ctx.fillStyle = bColors[b];
      ctx.globalAlpha = alphaLevels[b];
      ctx.beginPath();
      if (isStar) {
        for (let k = 0; k < arr.length; k += 3) {
          const x = arr[k], y = arr[k + 1], r = arr[k + 2], inn = r * 0.34;
          ctx.moveTo(x, y - r);
          ctx.lineTo(x + inn, y - inn);
          ctx.lineTo(x + r, y);
          ctx.lineTo(x + inn, y + inn);
          ctx.lineTo(x, y + r);
          ctx.lineTo(x - inn, y + inn);
          ctx.lineTo(x - r, y);
          ctx.lineTo(x - inn, y - inn);
          ctx.closePath();
        }
      } else {
        for (let k = 0; k < arr.length; k += 3) {
          const x = arr[k], y = arr[k + 1], r = arr[k + 2];
          ctx.moveTo(x, y - r);
          ctx.lineTo(x + r, y);
          ctx.lineTo(x, y + r);
          ctx.lineTo(x - r, y);
          ctx.closePath();
        }
      }
      ctx.fill();
    }

    // 绯樱专属前景飘落樱花瓣（18 片轻盈花瓣）
    if (style === "sakura") {
      const petalColors = dark
        ? ["rgb(255,214,238)", "rgb(244,142,202)", "rgb(216,162,255)"]
        : ["rgb(244,114,182)", "rgb(236,72,153)", "rgb(251,146,192)"];
      for (let i = 0; i < sakuraPetals.length; i++) {
        const p = sakuraPetals[i];
        const py = ((p.y + t * p.speedY) % 1.18) - 0.09;
        const pxBase = ((p.x + t * p.speedX) % 1.18 + 1.18) % 1.18 - 0.09;
        const px = pxBase * width + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
        const yPos = py * height;
        const edgeFade = Math.min(1, Math.min((py + 0.08) * 5, (1.08 - py) * 4.5));
        const flip = 0.42 + 0.58 * Math.abs(Math.cos(t * p.flipSpeed + p.phase));
        const alpha = (dark ? 0.68 : 0.54) * Math.max(0, edgeFade);
        if (alpha < 0.03) continue;
        const a = t * p.spinSpeed + p.phase;
        const ca = Math.cos(a), sa = Math.sin(a);
        ctx.setTransform(
          dpr * ca * flip, dpr * sa * flip,
          -dpr * sa, dpr * ca,
          px * dpr, yPos * dpr
        );
        ctx.fillStyle = petalColors[p.tint];
        ctx.globalAlpha = alpha;
        traceSakuraPetal(p.size);
        ctx.fill();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.round(rect.width);
    height = Math.round(rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuildCells();
    drawFrame(performance.now());
  };
  resize();

  const loop = (now) => {
    rafId = 0;
    if (!inView || !pageVisible || reducedMotion.matches) return;
    if (!minInterval || now - lastDraw >= minInterval) {
      lastDraw = now;
      drawFrame(now);
    }
    rafId = requestAnimationFrame(loop);
  };

  const syncPlayback = () => {
    const activeNow = inView && pageVisible && !reducedMotion.matches;
    if (atlasSvg && typeof atlasSvg.pauseAnimations === "function") {
      try {
        if (activeNow) atlasSvg.unpauseAnimations();
        else atlasSvg.pauseAnimations();
      } catch {}
    }
    if (activeNow && !rafId) {
      drawFrame(performance.now());
      rafId = requestAnimationFrame(loop);
    } else if (!activeNow && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);

  // 提前 360px 预热开画，滑到列岛航线时动画已无缝就绪，彻底消除 1~2 秒空白延迟
  const io = typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver((entries) => {
        const next = Boolean(entries[0]?.isIntersecting);
        if (next === inView) return;
        inView = next;
        syncPlayback();
      }, { rootMargin: "360px 0px", threshold: 0 })
    : null;
  if (io) io.observe(atlas);

  const onVisibility = () => {
    pageVisible = !document.hidden;
    syncPlayback();
  };
  document.addEventListener("visibilitychange", onVisibility);

  if (reducedMotion.matches) {
    drawFrame(1200);
    if (atlasSvg && typeof atlasSvg.pauseAnimations === "function") {
      try { atlasSvg.pauseAnimations(); } catch {}
    }
  } else {
    rafId = requestAnimationFrame(loop);
  }

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (ro) ro.disconnect();
    if (io) io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

function setUpAtlas() {
  if (atlasGyroCleanup) {
    atlasGyroCleanup();
    atlasGyroCleanup = null;
  }
  if (atlasHalftoneCleanup) {
    atlasHalftoneCleanup();
    atlasHalftoneCleanup = null;
  }
  const atlas = main.querySelector(".japan-atlas");
  if (!atlas) return;
  atlasHalftoneCleanup = startAtlasHalftone(atlas);
  const wrap = atlas.querySelector(".atlas-map-wrap");
  if (wrap) {
    let lastHitCheck = 0;
    const tiltApi = bindGlassTilt(wrap, {
      maxTilt: 9,
      enabled: () => !reducedMotion.matches && atlasView === "3d",
      touchTilt: true,
      lockTouch: true,
      onMove: (_nx, _ny, _dx, _dy, cx, cy, evType) => {
        if (evType === "touchmove" && typeof document.elementFromPoint === "function") {
          const now = performance.now();
          if (now - lastHitCheck < 100) return;
          lastHitCheck = now;
          const hit = document.elementFromPoint(cx, cy)?.closest?.("[data-pref-id]");
          const nextId = hit ? Number(hit.dataset.prefId) : null;
          if (nextId !== scannedPrefId) {
            scannedPrefId = nextId;
            syncScannedPrefDom();
            updateAtlasTelemetry();
          }
        }
      },
      onReset: () => {
        if (scannedPrefId !== null) {
          scannedPrefId = null;
          syncScannedPrefDom();
          updateAtlasTelemetry();
        }
      }
    });

    // 移动端陀螺仪微倾（仅当 3D 开启、卡片在视口内且未手指拖拽时生效）
    if (!finePointer.matches && typeof window.DeviceOrientationEvent !== "undefined") {
      let inView = true;
      let baseBeta = null, baseGamma = null;
      let curX = 0.5, curY = 0.5, targetX = 0.5, targetY = 0.5, gyroFrame = 0;
      const io = typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            inView = Boolean(entries[0]?.isIntersecting);
            if (!inView) { baseBeta = null; baseGamma = null; }
          }, { threshold: 0.15 })
        : null;
      if (io) io.observe(wrap);

      const tickGyro = () => {
        gyroFrame = 0;
        if (!inView || atlasView !== "3d" || reducedMotion.matches || tiltApi.isInteracting()) return;
        curX += (targetX - curX) * 0.16;
        curY += (targetY - curY) * 0.16;
        tiltApi.setNormalized(curX, curY, 0.78);
        if (Math.abs(targetX - curX) > 0.004 || Math.abs(targetY - curY) > 0.004) {
          gyroFrame = requestAnimationFrame(tickGyro);
        }
      };

      let scrollPausedUntil = 0;
      const onScrollPause = () => {
        scrollPausedUntil = performance.now() + 320;
        if (gyroFrame) { cancelAnimationFrame(gyroFrame); gyroFrame = 0; }
      };

      const onOrient = (ev) => {
        if (!inView || atlasView !== "3d" || reducedMotion.matches || tiltApi.isInteracting()) return;
        if (performance.now() < scrollPausedUntil) return;
        if (typeof ev.beta !== "number" || typeof ev.gamma !== "number") return;
        if (baseBeta === null || baseGamma === null) {
          baseBeta = ev.beta;
          baseGamma = ev.gamma;
        }
        const dGamma = Math.max(-22, Math.min(22, ev.gamma - baseGamma));
        const dBeta = Math.max(-22, Math.min(22, ev.beta - baseBeta));
        targetX = 0.5 + (dGamma / 22) * 0.5;
        targetY = 0.5 + (dBeta / 22) * 0.5;
        if (!gyroFrame) gyroFrame = requestAnimationFrame(tickGyro);
      };

      window.addEventListener("scroll", onScrollPause, { passive: true });
      window.addEventListener("deviceorientation", onOrient, { passive: true });
      atlasGyroCleanup = () => {
        window.removeEventListener("scroll", onScrollPause);
        window.removeEventListener("deviceorientation", onOrient);
        if (gyroFrame) cancelAnimationFrame(gyroFrame);
        if (io) io.disconnect();
      };
    }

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

  const spotlight = atlas.querySelector(".atlas-spotlight");
  if (spotlight) {
    bindGlassTilt(spotlight, {
      maxTilt: 10,
      enabled: () => !reducedMotion.matches,
      touchTilt: false,
      lockTouch: false
    });
  }
}

function overview() {
  const total = items.length;
  const savedCount = items.filter((x) => x.added === "已加入").length;
  const priorityItems = items.filter((x) => x.priority === "优先");
  const pendingCount = items.filter((x) => x.confirm === "待确认").length;

  atlasModel = buildAtlasModel(items);
  const atlasRegionKeys = [...atlasModel.cities.map((c) => c.key), ...atlasModel.okinawa.regions];
  const extraAreas = [...new Set(items.map((x) => x.region))].filter((r) => r && r !== "地区待确认" && !atlasRegionKeys.includes(r));
  const stationKeys = [...atlasRegionKeys, ...extraAreas, "地区待确认"];
  if (!stationKeys.includes(activeAtlasRegion)) activeAtlasRegion = "东京";

  const planParts = [plan.timing, plan.days ? plan.days + " 天" : "", plan.budget].filter(Boolean);
  const kicker = planParts.length ? planParts.join(" · ") : "随时记录想去的日本街景、作品取景与季节";
  const tbdCount = items.filter((i) => inRegion(i, "地区待确认")).length;
  const silhouettePaths = japanMap.prefectures.map((p) => '<path fill-rule="evenodd" d="' + p.d + '"/>').join("");
  const okInfo = atlasModel.okinawa;
  const okActive = okInfo.regions.includes(activeAtlasRegion);
  const okAttrs = okInfo.region
    ? ' data-atlas-region="' + esc(okInfo.region) + '" aria-pressed="' + okActive + '" aria-label="' + esc(okInfo.region + " · 冲绳县 · " + okInfo.count + " 处") + '"'
    : ' aria-label="冲绳县 · 琉球列岛"';

  main.innerHTML =
    '<section class="hero">' +
      '<div class="hero-content">' +
        '<div class="hero-edition" aria-hidden="true"><span>二〇二六</span><i class="hero-edition-dot"></i><span>日本旅志</span></div>' +
        '<div class="hero-kicker"><span class="hero-kicker-gem" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.2 9.7 6.3 14.8 8 9.7 9.7 8 14.8 6.3 9.7 1.2 8 6.3 6.3Z"/></svg></span><span>' + esc(kicker) + "</span></div>" +
        '<h1><span class="hero-title-sub" aria-hidden="true">JAPAN TRAVEL NOTEBOOK</span><span class="hero-title-main">日本旅行手账</span></h1>' +
        '<p class="hero-lead">从东京开始。把想去的城市风景、作品里的场景和想看的季节，整理成一张张旅行票根。</p>' +
        '<div class="hero-actions">' +
          scoped({}, "浏览清单", "button hero-cta") +
          '<a class="button button-glass" href="#check">出发准备 →</a>' +
        "</div>" +
      "</div>" +
      '<div class="hero-summary" id="hero-summary">' +
        "<div><b>" + total + "</b><span>处灵感</span></div>" +
        "<div><b>" + savedCount + "</b><span>已收藏</span></div>" +
        "<div><b>" + priorityItems.length + "</b><span>必去</span></div>" +
        (pendingCount ? "<div><b>" + pendingCount + "</b><span>待核实</span></div>" : "") +
      "</div>" +
      fujiArtwork +
    "</section>" +
    '<div class="section-title"><h2>列岛航线</h2><p>自由切换「浮雕 / 机兵 / 绯樱 / 琉璃」液态玻璃 3D 沙盘，悬停或长按拖动体验立体视差</p></div>' +
    '<section class="japan-atlas" data-map-style="' + esc(atlasStyle) + '" data-map-view="' + esc(atlasView) + '" aria-label="日本列岛航线图">' +
      '<div class="atlas-ambient" aria-hidden="true">' +
        '<span class="atlas-orb atlas-orb-a"></span>' +
        '<span class="atlas-orb atlas-orb-b"></span>' +
        '<span class="atlas-orb atlas-orb-c"></span>' +
        '<canvas class="atlas-halftone-canvas" aria-hidden="true"></canvas>' +
      "</div>" +
      '<div class="atlas-map-deck">' +
        '<div class="atlas-map-wrap">' +
          '<div class="atlas-glass-plate">' +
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
              '<radialGradient id="atlas-bokeh-warm-grad" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="var(--atlas-bokeh-warm)" stop-opacity="0.92"/>' +
                '<stop offset="55%" stop-color="var(--atlas-bokeh-warm)" stop-opacity="0.42"/>' +
                '<stop offset="100%" stop-color="var(--atlas-bokeh-warm)" stop-opacity="0"/>' +
              "</radialGradient>" +
              '<radialGradient id="atlas-bokeh-cool-grad" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="var(--atlas-bokeh-cool)" stop-opacity="0.92"/>' +
                '<stop offset="55%" stop-color="var(--atlas-bokeh-cool)" stop-opacity="0.42"/>' +
                '<stop offset="100%" stop-color="var(--atlas-bokeh-cool)" stop-opacity="0"/>' +
              "</radialGradient>" +
              atlasModel.routes.map((rt) =>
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
              '<g class="atlas-bokeh-layer">' +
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
              '<use class="atlas-cast-shadow atlas-cast-shadow-far" href="#atlas-land-silhouette" transform="translate(7, 16)" opacity="0.22"/>' +
              '<use class="atlas-cast-shadow" href="#atlas-land-silhouette" transform="translate(4, 11)" opacity="0.44"/>' +
              '<use class="atlas-extrude atlas-extrude-4" href="#atlas-land-silhouette" transform="translate(2.4, 7.6)"/>' +
              '<use class="atlas-extrude atlas-extrude-3" href="#atlas-land-silhouette" transform="translate(1.8, 5.7)"/>' +
              '<use class="atlas-extrude atlas-extrude-2" href="#atlas-land-silhouette" transform="translate(1.2, 3.8)"/>' +
              '<use class="atlas-extrude atlas-extrude-1" href="#atlas-land-silhouette" transform="translate(0.6, 1.9)"/>' +
            "</g>" +
            '<g class="atlas-archipelago">' +
              japanMap.prefectures.map((p) => {
                const meta = prefectureMeta[p.id];
                const mappedRegion = atlasModel.prefToRegion.get(p.id) || "";
                return '<path class="atlas-pref' + (mappedRegion ? " is-interactive" : " is-scannable") + '" fill-rule="evenodd" d="' + p.d + '" data-pref-id="' + p.id + '"' +
                  (mappedRegion ? ' data-atlas-region="' + esc(mappedRegion) + '"' : "") +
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
              atlasModel.routes.map((rt) =>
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
              atlasModel.cities.map((c) =>
                '<polyline class="atlas-leader" data-leader="' + esc(c.key) + '" points="' + c.leader.map((pt) => pt.join(",")).join(" ") + '"/>'
              ).join("") +
            "</g>" +
            '<g class="atlas-beacons">' +
              atlasModel.cities.map((c) =>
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
            "</div>" +
            '<div class="atlas-glare" aria-hidden="true"></div>' +
          "</div>" +
          '<div class="atlas-pins-layer">' +
            atlasModel.cities.map((c) => {
              const count = items.filter((i) => inRegion(i, c.key)).length;
              const tel = atlasModel.telemetry[c.key] || cityTelemetry[c.key];
              return '<button type="button" class="atlas-pin" data-atlas-region="' + esc(c.key) + '" data-anchor="' + esc(c.anchor.align) + '" aria-pressed="' + (activeAtlasRegion === c.key) + '" style="left:' + (c.anchor.x / 5.6).toFixed(2) + "%;top:" + (c.anchor.y / 5.6).toFixed(2) + '%">' +
                '<span class="atlas-pin-dot" aria-hidden="true"></span>' +
                (tel?.short ? '<span class="atlas-pin-sec">' + esc(tel.short) + "</span>" : "") +
                "<span>" + esc(c.label) + "</span>" +
                '<span class="atlas-pin-count">' + count + "</span>" +
              "</button>";
            }).join("") +
          "</div>" +
          '<span class="atlas-hud-mark" aria-hidden="true">' + (atlasCornerLabels[atlasStyle] || "SECTOR // JP-47") + "</span>" +
          '<div class="atlas-controls">' +
            '<div class="atlas-mode-group" role="group" aria-label="地图视觉风格">' +
              '<button type="button" class="atlas-mode-btn" data-map-style-btn="relief" aria-pressed="' + (atlasStyle === "relief") + '">浮雕</button>' +
              '<button type="button" class="atlas-mode-btn" data-map-style-btn="aegis" aria-pressed="' + (atlasStyle === "aegis") + '">机兵</button>' +
              '<button type="button" class="atlas-mode-btn" data-map-style-btn="sakura" aria-pressed="' + (atlasStyle === "sakura") + '">绯樱</button>' +
              '<button type="button" class="atlas-mode-btn" data-map-style-btn="jade" aria-pressed="' + (atlasStyle === "jade") + '">琉璃</button>' +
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
          '<button type="button" class="atlas-okinawa-card' + (okActive ? " is-active" : "") + '" data-pref-id="47"' + okAttrs + ">" +
            '<span class="atlas-okinawa-label">SUB-47 · 冲绳</span>' +
            (okInfo.region ? '<span class="atlas-okinawa-count">' + okInfo.count + "</span>" : "") +
            '<svg class="atlas-okinawa-svg" viewBox="404 460 128 82" aria-hidden="true">' +
              "<defs>" +
                '<path id="atlas-okinawa-shape" fill-rule="evenodd" d="' + japanMap.okinawa + '"/>' +
                '<linearGradient id="atlas-ok-grad" x1="14%" y1="6%" x2="88%" y2="94%">' +
                  '<stop offset="0%" stop-color="var(--atlas-land-hi)"/>' +
                  '<stop offset="52%" stop-color="var(--atlas-land-mid)"/>' +
                  '<stop offset="100%" stop-color="var(--atlas-land-lo)"/>' +
                "</linearGradient>" +
              "</defs>" +
              '<use class="atlas-cast-shadow" href="#atlas-okinawa-shape" transform="translate(2.6, 6.2)" opacity="0.38"/>' +
              '<use class="atlas-extrude atlas-extrude-3" href="#atlas-okinawa-shape" transform="translate(1.4, 4.2)"/>' +
              '<use class="atlas-extrude atlas-extrude-2" href="#atlas-okinawa-shape" transform="translate(0.9, 2.8)"/>' +
              '<use class="atlas-extrude atlas-extrude-1" href="#atlas-okinawa-shape" transform="translate(0.45, 1.4)"/>' +
              '<path class="atlas-pref atlas-okinawa' + (okInfo.region ? " is-interactive" : " is-scannable") + (okActive ? " is-active" : "") + '" data-pref-id="47"' + (okInfo.region ? ' data-atlas-region="' + esc(okInfo.region) + '"' : "") + ' fill-rule="evenodd" d="' + japanMap.okinawa + '"/>' +
            "</svg>" +
          "</button>" +
        "</div>" +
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
        '<div class="atlas-spotlight-deck">' +
          '<div class="atlas-spotlight" id="atlas-spotlight">' +
            '<div class="glass-card-bg" aria-hidden="true"><div class="glass-glare"></div></div>' +
            '<div class="atlas-spotlight-inner" id="atlas-spotlight-inner">' + renderSpotlight(activeAtlasRegion) + "</div>" +
          "</div>" +
        "</div>" +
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

function cleanupViewEffects() {
  if (atlasGyroCleanup) { atlasGyroCleanup(); atlasGyroCleanup = null; }
  if (atlasHalftoneCleanup) { atlasHalftoneCleanup(); atlasHalftoneCleanup = null; }
  if (fujiVisibilityCleanup) { fujiVisibilityCleanup(); fujiVisibilityCleanup = null; }
}

function render(animate = false) {
  const current = view();
  syncDocumentTitle(current);
  document.querySelectorAll("[data-view]").forEach((el) =>
    el.dataset.view === current ? el.setAttribute("aria-current", "page") : el.removeAttribute("aria-current")
  );
  if (!ready) return;
  cleanupViewEffects();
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

/* 3D 封面悬停/触屏视差与抽屉/底栏滑出动画 */
let panel = null;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
let pointedCard = null, pointerFrame = 0, pointerPosition = null;
let touchCardState = null;

function clearTouchPress() {
  if (!touchCardState) return;
  const { el } = touchCardState;
  touchCardState = null;
  el.removeAttribute("data-touch-press");
  if (el !== pointedCard) {
    el.style.removeProperty("--light-x");
    el.style.removeProperty("--light-y");
  }
}

function resetCardMotion() {
  clearTouchPress();
  if (pointerFrame) cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  pointerPosition = null;
  if (!pointedCard) return;
  pointedCard.removeAttribute("data-pointed");
  for (const key of ["--aim-x", "--aim-y", "--light-x", "--light-y", "--material-x", "--material-y", "--material-visible"]) {
    pointedCard.style.removeProperty(key);
  }
  pointedCard = null;
}

function updateCardPointer(cardEl, clientX, clientY) {
  if (reducedMotion.matches) return;
  if (cardEl !== pointedCard) resetCardMotion();
  if (!cardEl) return;
  pointedCard = cardEl;
  pointerPosition = { x: clientX, y: clientY };
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    if (!pointedCard || !pointerPosition) return;
    const targetCard = pointedCard;
    const rect = targetCard.getBoundingClientRect();
    const coverEl = targetCard.querySelector(".card-cover");
    if (!coverEl || !rect.width || !rect.height) return;
    const cover = coverEl.getBoundingClientRect();
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const x = clamp((pointerPosition.x - rect.left) / rect.width);
    const y = clamp((pointerPosition.y - rect.top) / rect.height);
    const coverX = cover.width ? (pointerPosition.x - cover.left) / cover.width : 0.5;
    const coverY = cover.height ? (pointerPosition.y - cover.top) / cover.height : 0.5;
    targetCard.style.setProperty("--aim-x", (2 * x - 1).toFixed(3));
    targetCard.style.setProperty("--aim-y", (2 * y - 1).toFixed(3));
    targetCard.style.setProperty("--light-x", (100 * x).toFixed(1) + "%");
    targetCard.style.setProperty("--light-y", (100 * y).toFixed(1) + "%");
    targetCard.style.setProperty("--material-x", (100 * clamp(coverX)).toFixed(1) + "%");
    targetCard.style.setProperty("--material-y", (100 * clamp(coverY)).toFixed(1) + "%");
    targetCard.style.setProperty("--material-visible", coverX >= 0 && coverX <= 1 && coverY >= 0 && coverY <= 1 ? "1" : "0");
    targetCard.setAttribute("data-pointed", "");
  });
}

main.addEventListener("pointermove", (event) => {
  if (!finePointer.matches || event.pointerType === "touch") return;
  updateCardPointer(event.target.closest(".card"), event.clientX, event.clientY);
});
main.addEventListener("pointerout", (event) => {
  if (pointedCard && (!event.relatedTarget || !pointedCard.contains(event.relatedTarget))) resetCardMotion();
});
main.addEventListener("pointercancel", resetCardMotion);
main.addEventListener("touchstart", (event) => {
  resetCardMotion();
  if (reducedMotion.matches || !event.touches.length) return;
  if (event.target.closest(".bookmark-btn")) return;
  const cardEl = event.target.closest(".card");
  if (!cardEl) return;
  const t = event.touches[0];
  const rect = cardEl.getBoundingClientRect();
  if (rect.width && rect.height) {
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const lx = clamp((t.clientX - rect.left) / rect.width) * 100;
    const ly = clamp((t.clientY - rect.top) / rect.height) * 100;
    cardEl.style.setProperty("--light-x", lx.toFixed(1) + "%");
    cardEl.style.setProperty("--light-y", ly.toFixed(1) + "%");
  }
  cardEl.setAttribute("data-touch-press", "");
  touchCardState = { el: cardEl, startX: t.clientX, startY: t.clientY };
}, { passive: true });
main.addEventListener("touchmove", (event) => {
  if (!touchCardState || !event.touches.length) return;
  const t = event.touches[0];
  if (Math.hypot(t.clientX - touchCardState.startX, t.clientY - touchCardState.startY) > 8) {
    clearTouchPress();
  }
}, { passive: true });
main.addEventListener("touchend", clearTouchPress);
main.addEventListener("touchcancel", clearTouchPress);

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
      '<button type="button" class="detail-save-btn' + (isSaved ? " is-saved" : "") + '" data-detail-toggle="' + esc(item.id) + '" aria-pressed="' + isSaved + '"' +
      (savingIds.has(item.id) ? " disabled" : "") + ">" + (isSaved ? iconSvg.bookmarkSolid + " 已加入行程" : iconSvg.bookmarkOutline + " 加入收藏") + "</button>" +
      '<button type="button" class="detail-priority-btn' + (isPriority ? " is-priority" : "") + '" data-detail-priority="' + esc(item.id) + '" aria-pressed="' + isPriority + '"' +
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
      const box = $("atlas-spotlight-inner") || $("atlas-spotlight");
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
  if (scannedPref && !scannedPref.closest("[data-atlas-region]")) {
    const prefId = Number(scannedPref.dataset.prefId);
    pinnedPrefId = pinnedPrefId === prefId ? null : prefId;
    scannedPrefId = null;
    syncScannedPrefDom();
    updateAtlasTelemetry();
    return;
  }
  const target = event.target.closest("button, a");
  if (!target) return;

  if (target.id === "look-toggle") { toggleLook(); return; }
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

let searchDebounceTimer = 0, searchComposing = false;
function applySearchQuery(value) {
  listState.q = value;
  syncListUrl();
  results();
}
main.addEventListener("compositionstart", (event) => {
  if (event.target.name === "query") searchComposing = true;
});
main.addEventListener("compositionend", (event) => {
  if (event.target.name === "query") {
    searchComposing = false;
    clearTimeout(searchDebounceTimer);
    applySearchQuery(event.target.value);
  }
});
main.addEventListener("input", (event) => {
  if (view() === "list" && event.target.name === "query") {
    if (searchComposing) return;
    const val = event.target.value;
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => applySearchQuery(val), 120);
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

syncLookUI();
syncThemeUI();
applyHash();
render();
load();
