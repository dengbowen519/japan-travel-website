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

const filterKeys = ["region", "season", "type", "work", "priority", "added", "confirm"];
const groupKeys = ["region", "season", "type", "work", "priority"];
const searchFields = ["name", "region", "season", "type", "work", "priority", "added", "confirm", "trip", "ticket", "transport", "note"];
const sortOptions = [
  ["", "默认顺序"],
  ["priority", "优先靠前"],
  ["confirm", "待确认优先"],
  ["added", "已加入靠前"],
  ["name", "按名称排序"]
];
const sortLabels = new Map(sortOptions);
const planLabels = {
  graduation: "毕业安排已确定",
  internship: "实习安排已确定",
  approval: "已获得家长同意",
  budgetReady: "预算已确定"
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

let items = [], plan = {}, active = null, detailItemId = null, detailSourceCard = null;
let ready = false, working = false, toastTimer, removeConfirmTimer;
let filters = {}, query = "", group = "region", sort = "";
let checkFilter = "all";
let scenePaused = false;
const savingIds = new Set();
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function notify(message) {
  const el = $("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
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

function field(label, inputHtml, wide = false) {
  return '<label class="field' + (wide ? " wide" : "") + '"><span>' + esc(label) + "</span>" + inputHtml + "</label>";
}
function options(values, selected) {
  return values.map(([value, label]) => '<option value="' + esc(value) + '"' + (selected === value ? " selected" : "") + ">" + esc(label) + "</option>").join("");
}
function select(name, values, selected, extra = "") {
  return '<select name="' + name + '" ' + extra + ">" + options(values, selected) + "</select>";
}
function input(name, value, extra = "") {
  return '<input name="' + name + '" value="' + esc(value) + '" ' + extra + ">";
}
function chip(value, tone = "") {
  return '<span class="chip' + (tone ? " " + tone : "") + '">' + esc(value) + "</span>";
}
function button(id, label = "编辑", ariaName = "") {
  const aria = ariaName ? ' aria-label="' + esc(label + "：" + ariaName) + '"' : "";
  return '<button type="button" data-edit="' + esc(id) + '"' + aria + ">" + esc(label) + "</button>";
}
function mapsUrl(item) {
  const parts = [item.name];
  if (item.region && item.region !== "地区待确认") parts.push(item.region);
  parts.push("日本");
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(parts.join(" "));
}

function buildListHash(nextFilters = filters, nextQuery = query, nextGroup = group, nextSort = sort) {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    if (nextFilters[key]) params.set(key, nextFilters[key]);
  }
  if (nextQuery.trim()) params.set("q", nextQuery);
  if (nextGroup !== "region") params.set("group", nextGroup);
  if (nextSort) params.set("sort", nextSort);
  const qs = params.toString();
  return "#list" + (qs ? "?" + qs : "");
}

function scoped(key, value, label, classes = "link") {
  const nextFilters = key ? { [key]: value } : {};
  const href = buildListHash(nextFilters, "", "region", "");
  return '<a class="' + classes + '" data-scope="' + esc(key) + '" data-value="' + esc(value) + '" href="' + esc(href) + '">' + label + "</a>";
}

function parseHash() {
  const raw = location.hash.slice(1);
  const qIndex = raw.indexOf("?");
  const viewName = qIndex === -1 ? raw : raw.slice(0, qIndex);
  const queryString = qIndex === -1 ? null : raw.slice(qIndex + 1);
  const validView = ["overview", "list", "check"].includes(viewName) ? viewName : "overview";
  return { viewName: validView, queryString };
}

function applyHash() {
  const { viewName, queryString } = parseHash();
  if (viewName !== "list") return;
  if (queryString === null) {
    filters = {};
    query = "";
    group = "region";
    sort = "";
    return;
  }
  const params = new URLSearchParams(queryString);
  const nextFilters = {};
  for (const key of filterKeys) {
    const val = params.get(key);
    if (val) nextFilters[key] = val;
  }
  filters = nextFilters;
  query = params.get("q") || "";
  const g = params.get("group");
  group = g === null ? "region" : (g === "" || groupKeys.includes(g) ? g : "region");
  const s = params.get("sort") || "";
  sort = sortLabels.has(s) ? s : "";
}

function syncListUrl() {
  if (view() !== "list") return;
  const target = buildListHash();
  if (location.hash !== target) {
    history.replaceState(null, "", target);
  }
}

const referencePhotos = new Map([
  ["wish-1", { file: "skytree", scene: "skytree-jukken", match: /晴空塔|天空塔|skytree/i, caption: "从晴空塔俯瞰东京", author: "Yodalica", source: "Tokyo_from_the_top_of_the_SkyTree.JPG" }],
  ["wish-6", { file: "shibuya-escalator", scene: "shibuya-daylight-glass", match: /(?:涩谷|渋谷).*(?:sky|スカイ)|shibuya\s*sky/i, caption: "从涩谷 SKY 室外扶梯向下看", author: "Dick Thomas Johnson", source: "Shibuya_Scramble_Square_SHIBUYA_SKY_(53085799886).jpg", license: "BY 2.0", licensePath: "by/2.0" }],
  ["wish-15", { file: "rurikoin", scene: "rurikoin-window", match: /[琉瑠]璃光院|rurik[oō]-?in/i, caption: "琉璃光院 · 秋季红叶", author: "Luka Peternel", source: "Rurikoin-autumn-reflection-2019-Luka-Peternel.jpg" }]
]);
const coverLayers = ["distance", "subject", "near"];
const coverReferences = new Map([
  ["skytree-jukken", ["十间桥看晴空塔", "https://livedoor.blogimg.jp/bluestylecom-skytree/imgs/9/b/9bb3af7a.jpg"]],
  ["akihabara-plaza-light", ["JR 秋叶原站电气街口对面的无线电会馆", "https://visit-chiyoda.tokyo/app/upload/spot_image/05c1dc58650ca30d01d5366ee0f2e9f1.jpg"]],
  ["shibuya-daylight-glass", ["从涩谷 SKY 屋顶沿室外扶梯下到 46 楼", "https://tokyosanpopo.com/wp-content/uploads/2019/11/IMG_6617.jpeg"]]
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
  ["wish-11", ["fushimi", /伏见稻荷|伏見稲荷|fushimi/i]],
  ["wish-12", ["bamboo", /[岚嵐]山|arashiyama/i]],
  ["wish-13", ["kinkaku", /金[阁閣]寺|kinkaku/i]],
  ["wish-14", ["kiyomizu", /清水寺|kiyomizu/i]],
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
  const angleLabel = coverReferences.get(scene)?.[0];
  const coverLabel = angleLabel ? ' role="img" aria-label="' + esc(angleLabel) + '"' : "";
  const layers = coverLayers.map((layer) => '<img class="cover-layer cover-' + layer + '" src="/illustrations/places/' +
    scene + "-" + layer + '.svg" alt="" loading="' + loading + '" decoding="async">').join("");
  return '<div class="card-cover" data-scene="' + scene + '"' + coverLabel + ">" +
    '<div class="cover-scene">' + layers + '<span class="cover-light" aria-hidden="true"></span></div></div>';
}

function workChips(item) {
  return workValues(item).map((value) => chip(value, "work")).join("");
}

function card(item) {
  const location = [item.region, item.type, item.season && item.season !== "未定" ? item.season : ""].filter(Boolean).join(" · ");
  const works = workValues(item);
  const shownWorks = works.slice(0, 2);
  const extraWorks = works.length - shownWorks.length;
  const badges = [
    item.priority === "优先" ? chip("优先", "priority") : "",
    item.confirm === "待确认" ? chip("待确认", "pending") : "",
    ...shownWorks.map((w) => chip(w, "work")),
    extraWorks > 0 ? chip("+" + extraWorks, "work-more") : ""
  ].filter(Boolean).join("");
  const isAdded = item.added === "已加入";
  const noteHtml = item.note ? '<p class="card-note">' + esc(item.note) + "</p>" : "";
  return '<article class="card" data-place-id="' + esc(item.id) + '"><div class="card-surface">' + cardCover(item) +
    '<div class="card-body">' +
      '<div class="card-heading"><p class="card-meta">' + esc(location) + "</p><h3>" + esc(item.name) + "</h3></div>" +
      (badges ? '<div class="chips chips-compact card-badges">' + badges + "</div>" : "") +
      noteHtml +
      '<div class="card-foot">' +
        '<button type="button" class="card-toggle' + (isAdded ? " is-added" : "") + '" data-toggle-added="' + esc(item.id) + '" aria-pressed="' + isAdded + '"' +
        (savingIds.has(item.id) ? " disabled" : "") + ">" + (isAdded ? "✓ 已加入" : "＋ 加入") + "</button>" +
        '<div class="card-actions"><button type="button" class="card-detail" data-detail="' + esc(item.id) +
        '" aria-haspopup="dialog" aria-label="地点详情：' + esc(item.name) + '">详情</button>' + button(item.id, "编辑", item.name) + "</div>" +
      "</div>" +
    "</div></div></article>";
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
    for (const property of ["--wave-x", "--wave-y"]) {
      scene.style.removeProperty(property);
    }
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

function getStatsSummary() {
  const total = items.length;
  const addedItems = items.filter((x) => x.added === "已加入");
  const priorityCount = items.filter((x) => x.priority === "优先").length;
  const pendingCount = items.filter((x) => x.confirm === "待确认").length;
  const planDone = Object.keys(planLabels).filter((k) => plan[k]).length;
  const bothDone = addedItems.filter((x) => x.ticketDone && x.routeDone).length;
  const confirmedCount = total - pendingCount;
  const addedPct = total ? Math.round((addedItems.length / total) * 100) : 0;
  return { total, addedCount: addedItems.length, priorityCount, pendingCount, confirmedCount, planDone, bothDone, addedPct };
}

function overview() {
  const s = getStatsSummary();
  const metrics = [
    ["全部地点", s.total, "", "", "收录的灵感与点位", false],
    ["已加入", s.addedCount, "added", "已加入", "占全部地点 " + s.addedPct + "%", false],
    ["优先考虑", s.priorityCount, "priority", "优先", "重点想去", false],
    ["地点待确认", s.pendingCount, "confirm", "待确认", s.pendingCount ? "需核实名称或区域" : "均已核实", s.pendingCount > 0]
  ];
  const areas = [...new Set(["东京", "京都", "大阪", "北海道", ...items.map((x) => x.region)])];
  const priorities = items.filter((x) => x.priority === "优先");

  const seasonOrder = ["春", "夏", "秋", "冬", "全年"];
  const seasonCounts = seasonOrder
    .map((label) => [label, items.filter((x) => x.season === label).length])
    .filter(([, count]) => count > 0);
  const workMap = new Map();
  for (const item of items) {
    for (const w of workValues(item)) workMap.set(w, (workMap.get(w) || 0) + 1);
  }
  const workCounts = [...workMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-Hans-CN"));

  const planParts = [
    plan.timing ? plan.timing : "",
    plan.days ? plan.days + " 天" : "",
    plan.budget ? plan.budget : ""
  ].filter(Boolean);
  const planBanner = planParts.length
    ? '<div class="hero-plan-pill">当前计划：' + esc(planParts.join(" · ")) + "</div>"
    : "";

  const quickStripHtml = (seasonCounts.length || workCounts.length) ? '<div class="quick-strip">' +
    (seasonCounts.length ? '<div class="quick-box"><p class="quick-box-title">按季节查看</p><div class="tag-strip">' +
      seasonCounts.map(([name, count]) => scoped("season", name, esc(name) + ' <span class="tag-pill-count">' + count + "</span>", "tag-pill")).join("") +
      "</div></div>" : "") +
    (workCounts.length ? '<div class="quick-box"><p class="quick-box-title">作品圣地巡礼</p><div class="tag-strip">' +
      workCounts.map(([name, count]) => scoped("work", name, esc(name) + ' <span class="tag-pill-count">' + count + "</span>", "tag-pill tag-pill-work")).join("") +
      "</div></div>" : "") +
    "</div>" : "";

  const readyPct = Math.round(((s.planDone / 4) * 0.34 + (s.total ? (s.confirmedCount / s.total) * 0.33 : 0) + (s.addedCount ? (s.bothDone / s.addedCount) * 0.33 : 0)) * 100);

  main.innerHTML =
    '<section class="hero"><div class="hero-content">' +
      planBanner +
      "<h1>日本旅行清单</h1>" +
      '<p class="hero-lead">从东京开始。把想去的地点、作品里的场景和想看的季节慢慢记下来。</p>' +
      '<div class="hero-actions">' +
        scoped("", "", "浏览地点清单", "button") +
        '<a class="button button-secondary" href="#check">查看出行检查</a>' +
      "</div>" +
    "</div>" + fujiArtwork + "</section>" +
    '<div class="stats" id="overview-stats">' +
      metrics.map(([label, n, key, value, sub, warn]) =>
        scoped(key, value,
          '<span class="metric-top"><span>' + label + '</span><span class="metric-arrow" aria-hidden="true">↗</span></span>' +
          "<strong>" + n + "</strong>" +
          '<span class="metric-sub">' + esc(sub) + "</span>",
          "metric" + (warn ? " is-warn" : "")
        )
      ).join("") +
    "</div>" +
    '<div class="section-title"><h2>按地区查看</h2>' + scoped("", "", "查看全部") + "</div>" +
    '<div class="regions">' + areas.map((x) => scoped("region", x, "<strong>" + esc(x) + "</strong><span>" + items.filter((i) => inRegion(i, x)).length + " 项</span>", "region")).join("") + "</div>" +
    quickStripHtml +
    '<div class="section-title" id="priorities"><h2>优先考虑</h2>' + scoped("priority", "优先", "查看全部") + "</div>" +
    '<div class="cards priority-cards">' + (priorities.map(card).join("") || '<p class="help">可在地点编辑中设置优先级。</p>') + "</div>" +
    '<section class="readiness-banner" aria-label="出行准备速览">' +
      '<div class="readiness-copy">' +
        "<h2>出行准备速览</h2>" +
        '<p>确定出行前提、核实待确认地点线索，并核对已加入地点的票务与交通方式。</p>' +
        '<div class="readiness-stats">' +
          "<span>出行前提 <strong>" + s.planDone + " / 4</strong></span>" +
          "<span>待核实地点 <strong>" + s.pendingCount + " 项</strong></span>" +
          "<span>票务与交通 <strong>" + s.bothDone + " / " + s.addedCount + "</strong></span>" +
        "</div>" +
        '<div class="progress-track" style="margin-top:.55rem" aria-hidden="true"><span class="progress-fill" style="width:' + readyPct + '%"></span></div>' +
      "</div>" +
      '<a class="button button-secondary" href="#check">前往出行检查</a>' +
    "</section>";

  setUpFuji();
}

function inRegion(item, value) {
  return value === "关西" ? ["京都", "大阪", "关西其他"].includes(item.region) : item.region === value;
}

function filterValues(key) {
  const initial = key === "region" ? ["关西", ...fields.region[1]] : fields[key][1];
  const stored = items.flatMap((x) => (key === "work" ? workValues(x) : [x[key]]));
  return [["", "全部"], ...[...new Set([...initial, ...stored, ...(filters[key] ? [filters[key]] : [])].filter(Boolean))].map((x) => [x, x])];
}

const shortcuts = [
  ["", "", "全部"],
  ["added", "已加入", "已加入"],
  ["priority", "优先", "优先考虑"],
  ["confirm", "待确认", "待确认"]
];
const shortcutKeys = shortcuts.slice(1).map(([key]) => key);

function shortcutCount([key, value]) {
  if (!key) return items.length;
  return items.filter((item) => item[key] === value).length;
}

function filterField(key) {
  return field(fields[key][0], select(key, filterValues(key), filters[key] || "", "data-filter"));
}

function syncShortcuts() {
  const activeShortcuts = shortcutKeys.filter((key) => filters[key]);
  main.querySelectorAll("[data-shortcut]").forEach((btn, index) => {
    const [key, value] = shortcuts[index];
    const selected = key ? activeShortcuts.length === 1 && filters[key] === value : activeShortcuts.length === 0;
    btn.setAttribute("aria-pressed", String(selected));
    const countEl = btn.querySelector(".pill-count");
    if (countEl) countEl.textContent = String(shortcutCount(shortcuts[index]));
  });
}

function renderActiveFilters() {
  const container = $("active-filters");
  if (!container) return;
  const pills = [];
  for (const key of filterKeys) {
    if (filters[key]) {
      pills.push([key, fields[key][0] + "：" + filters[key]]);
    }
  }
  if (query.trim()) {
    pills.push(["query", "搜索：「" + query.trim() + "」"]);
  }
  if (sort) {
    pills.push(["sort", "排序：" + (sortLabels.get(sort) || sort)]);
  }
  const hasAny = pills.length > 0;
  const resetBtn = $("reset");
  if (resetBtn) resetBtn.disabled = !hasAny;
  if (!hasAny) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }
  container.hidden = false;
  container.innerHTML = '<span class="active-filters-label">当前筛选：</span>' +
    pills.map(([key, text]) =>
      '<button type="button" class="filter-pill" data-clear-filter="' + esc(key) + '" aria-label="移除筛选：' + esc(text) + '">' +
      "<span>" + esc(text) + '</span><span class="filter-pill-x" aria-hidden="true">×</span></button>'
    ).join("");
}

function syncExtraBadge() {
  const extraKeys = ["type", "work", "priority", "added", "confirm"];
  const count = extraKeys.filter((key) => Boolean(filters[key])).length;
  const badge = $("extra-filter-badge");
  if (!badge) return;
  badge.hidden = count === 0;
  badge.textContent = String(count);
}

function list(animate = false) {
  const s = getStatsSummary();
  const groupOptions = [["", "不分组"], ...groupKeys.map((key) => [key, fields[key][0]])];
  const extraKeys = ["type", "work", "priority", "added", "confirm"];
  const showMore = extraKeys.some((key) => filters[key] && !shortcuts.some(([k, v]) => k === key && v === filters[key]));
  main.innerHTML =
    '<div class="list-heading"><h1>地点清单</h1><p class="list-heading-sub" id="list-heading-sub">共 ' + s.total + " 项灵感 · " + s.addedCount + " 项已加入 · " + s.pendingCount + " 项待确认</p></div>" +
    '<section class="panel list-controls" aria-label="筛选地点">' +
      '<div class="list-search">' + field("搜索", input("query", query, 'type="search" placeholder="地点、作品、交通或想法"')) + "</div>" +
      '<div class="list-shortcuts" role="group" aria-label="快捷筛选">' +
        shortcuts.map((entry, index) => '<button type="button" data-shortcut="' + index + '">' + entry[2] + ' <span class="pill-count">' + shortcutCount(entry) + "</span></button>").join("") +
      "</div>" +
      '<div class="list-filters">' +
        filterField("region") +
        filterField("season") +
        field("排序", select("sort", sortOptions, sort, 'data-sort')) +
        '<button type="button" id="reset">清除筛选</button>' +
      "</div>" +
      '<details class="list-extra"' + (showMore ? " open" : "") + '><summary>更多筛选与分组 <span class="extra-badge" id="extra-filter-badge" hidden>0</span></summary>' +
        '<div class="list-extra-fields">' + extraKeys.map(filterField).join("") + field("分组方式", select("group", groupOptions, group)) + "</div>" +
      "</details>" +
      '<div class="active-filters" id="active-filters" hidden></div>' +
    "</section>" +
    '<div class="list-toolbar"><p id="count" class="count" aria-live="polite" aria-atomic="true"></p><button type="button" class="button-subtle" data-export>导出清单 (.md)</button></div>' +
    '<div id="results"></div>';
  syncShortcuts();
  syncExtraBadge();
  renderActiveFilters();
  results(animate);
}

const priorityRank = new Map([["优先", 0], ["待选", 1], ["低优先", 2], ["未定", 3]]);
const addedRank = new Map([["已加入", 0], ["待选", 1], ["暂不加入", 2]]);
const confirmRank = new Map([["待确认", 0], ["已确认", 1]]);

function sortItems(listItems) {
  if (!sort) return listItems;
  const copy = [...listItems];
  if (sort === "priority") {
    copy.sort((a, b) => (priorityRank.get(a.priority) ?? 9) - (priorityRank.get(b.priority) ?? 9));
  } else if (sort === "confirm") {
    copy.sort((a, b) => (confirmRank.get(a.confirm) ?? 9) - (confirmRank.get(b.confirm) ?? 9));
  } else if (sort === "added") {
    copy.sort((a, b) => (addedRank.get(a.added) ?? 9) - (addedRank.get(b.added) ?? 9));
  } else if (sort === "name") {
    copy.sort((a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"));
  }
  return copy;
}

function results(animate = false) {
  const resultsEl = $("results");
  if (!resultsEl) return;
  resetCardMotion();
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matched = items.filter((item) => {
    const corpus = searchFields.map((key) => item[key] || "").join(" ").toLowerCase();
    return terms.every((x) => corpus.includes(x)) &&
      filterKeys.every((key) => !filters[key] || (key === "work" ? workValues(item).includes(filters[key]) : key === "region" ? inRegion(item, filters[key]) : item[key] === filters[key]));
  });
  const countEl = $("count");
  if (countEl) {
    countEl.textContent = matched.length === items.length
      ? "共 " + matched.length + " 项地点"
      : "符合条件 " + matched.length + " 项（共 " + items.length + " 项）";
  }
  renderActiveFilters();
  syncExtraBadge();
  if (animate) enterSurface(resultsEl, "filter");
  if (!matched.length) {
    const q = query.trim();
    resultsEl.innerHTML = '<div class="empty"><p>' + (items.length ? "没有符合条件的地点。" : "还没有地点记录。") + "</p>" +
      '<div class="empty-actions">' +
        (items.length ? '<button type="button" data-clear-all>清除筛选条件</button>' : "") +
        (q ? '<button type="button" class="primary" data-new-prefill="' + esc(q) + '">＋ 新增「' + esc(q) + "」</button>" : '<button type="button" class="primary" data-new>＋ 新增地点</button>') +
      "</div></div>";
    return;
  }
  const ordered = sortItems(matched);
  const groups = new Map();
  for (const item of ordered) {
    const keys = group === "work" ? (workValues(item).length ? workValues(item) : ["未关联作品"]) : [group ? (item[group] || "未定") : ""];
    for (const key of keys) {
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
  }
  resultsEl.innerHTML = [...groups].map(([name, entries]) =>
    (name ? '<h2 class="group-title"><span>' + esc(name) + "</span><small>" + entries.length + " 项</small></h2>" : "") +
    '<div class="cards">' + entries.map(card).join("") + "</div>"
  ).join("");
}

function check() {
  const s = getStatsSummary();
  const chosen = items.filter((x) => x.added === "已加入");
  const pending = items.filter((x) => x.confirm === "待确认");
  const filteredChosen = chosen.filter((x) => {
    const done = x.ticketDone && x.routeDone;
    if (checkFilter === "pending") return !done;
    if (checkFilter === "done") return done;
    return true;
  });

  const planPct = Math.round((s.planDone / 4) * 100);
  const confirmPct = s.total ? Math.round((s.confirmedCount / s.total) * 100) : 100;
  const chosenPct = s.addedCount ? Math.round((s.bothDone / s.addedCount) * 100) : 0;

  const regionOrder = [...fields.region[1], ...chosen.map((x) => x.region)];
  const chosenByRegion = new Map();
  for (const region of new Set(regionOrder)) {
    const listInRegion = filteredChosen.filter((x) => x.region === region);
    if (listInRegion.length) chosenByRegion.set(region, listInRegion);
  }

  main.innerHTML =
    "<h1>出行检查</h1>" +
    '<p class="sub">条件明确后，再填预计天数、预算和出行时间，并逐项核对地点。</p>' +
    '<div class="readiness-grid">' +
      '<div class="readiness-card">' +
        '<div class="readiness-head"><span>出行前提</span><strong id="check-plan-count">' + s.planDone + " / 4</strong></div>" +
        '<div class="progress-track"><span class="progress-fill' + (s.planDone === 4 ? " is-ok" : "") + '" id="check-plan-bar" style="width:' + planPct + '%"></span></div>' +
        '<span class="readiness-foot">' + (s.planDone === 4 ? "全部前提已确定" : "勾选下方选项将自动保存") + "</span>" +
      "</div>" +
      '<div class="readiness-card' + (s.pendingCount ? " is-warn" : "") + '">' +
        '<div class="readiness-head"><span>地点核实</span><strong id="check-confirm-count">' + s.confirmedCount + " / " + s.total + "</strong></div>" +
        '<div class="progress-track"><span class="progress-fill' + (s.pendingCount ? " is-warn" : " is-ok") + '" id="check-confirm-bar" style="width:' + confirmPct + '%"></span></div>' +
        '<span class="readiness-foot">' + (s.pendingCount ? s.pendingCount + " 项地点线索待确认" : "所有地点均已确认") + "</span>" +
      "</div>" +
      '<div class="readiness-card">' +
        '<div class="readiness-head"><span>票务与交通</span><strong id="check-ready-count">' + s.bothDone + " / " + s.addedCount + "</strong></div>" +
        '<div class="progress-track"><span class="progress-fill' + (s.addedCount && s.bothDone === s.addedCount ? " is-ok" : "") + '" id="check-ready-bar" style="width:' + chosenPct + '%"></span></div>' +
        '<span class="readiness-foot">' + (s.addedCount ? "已加入地点的两项准备" : "请先将地点标记为「已加入」") + "</span>" +
      "</div>" +
    "</div>" +
    '<section class="panel check-panel">' +
      '<h2>出行条件 <span class="count" id="plan-heading-count">' + s.planDone + " / 4 已确定</span></h2>" +
      '<form id="plan-form">' +
        '<div class="checks">' +
          Object.entries(planLabels).map(([key, label]) =>
            '<label><input type="checkbox" name="' + key + '"' + (plan[key] ? " checked" : "") + "><span>" + label + "</span></label>"
          ).join("") +
        "</div>" +
        '<div class="plan-fields">' +
          field("预计天数", input("days", plan.days, 'type="number" min="1" max="365" placeholder="待定"')) +
          field("预算", input("budget", plan.budget, 'maxlength="300" placeholder="待定"')) +
          field("出行时间", input("timing", plan.timing, 'maxlength="300" placeholder="季节、月份或日期"')) +
        "</div>" +
        '<div class="plan-bar"><button class="primary" id="save-plan">保存出行条件</button><span class="plan-hint" id="plan-hint">勾选前提会自动保存</span></div>' +
      "</form>" +
    "</section>" +
    '<section class="panel check-panel">' +
      '<h2>待确认地点 <span class="count">' + pending.length + " 项</span></h2>" +
      (pending.map((item) => {
        const metaParts = [item.region, item.added, ...workValues(item)].filter(Boolean).join(" · ");
        return '<div class="check-item">' +
          '<div class="check-main">' +
            '<button type="button" class="check-item-title" data-detail="' + esc(item.id) + '">' + esc(item.name) + "</button>" +
            '<div class="meta">' + esc(metaParts) + "</div>" +
            (item.note ? '<p class="check-note">' + esc(item.note) + "</p>" : "") +
          "</div>" +
          '<div class="check-actions">' +
            '<a class="check-map-link" href="' + esc(mapsUrl(item)) + '" target="_blank" rel="noopener">地图 ↗</a>' +
            '<button type="button" data-confirm-place="' + esc(item.id) + '"' + (savingIds.has(item.id) ? " disabled" : "") + ">标记已确认</button>" +
            button(item.id, "核对编辑", item.name) +
          "</div>" +
        "</div>";
      }).join("") || '<p class="help">所有地点名称均已确认。</p>') +
    "</section>" +
    '<section class="panel check-panel">' +
      '<div class="check-head-row">' +
        '<h2>已加入地点的票务与交通 <span class="count">' + chosen.length + " 项</span></h2>" +
        '<div class="check-toolbar">' +
          '<div class="seg-group" role="group" aria-label="筛选核对状态">' +
            [["all", "全部"], ["pending", "待核对"], ["done", "已完成"]].map(([val, label]) =>
              '<button type="button" class="seg-btn" data-check-filter="' + val + '" aria-pressed="' + (checkFilter === val) + '">' + label + "</button>"
            ).join("") +
          "</div>" +
          '<button type="button" class="button-subtle" data-export>导出清单 (.md)</button>' +
        "</div>" +
      "</div>" +
      '<p class="help" id="check-chosen-summary">' + s.bothDone + " / " + s.addedCount + " 项已完成两项核对</p>" +
      (chosen.length === 0
        ? '<p class="help">地点设为「已加入」后会出现在这里。</p>'
        : (filteredChosen.length === 0
            ? '<p class="help">当前筛选下没有匹配的地点。</p>'
            : [...chosenByRegion].map(([region, regionItems]) =>
                '<div class="check-group-title">' + esc(region) + " · " + regionItems.length + " 项</div>" +
                regionItems.map((item) =>
                  '<div class="check-item">' +
                    '<div class="check-main">' +
                      '<button type="button" class="check-item-title" data-detail="' + esc(item.id) + '">' + esc(item.name) + "</button>" +
                      '<div class="meta">' + esc(item.ticket) + " · " + esc(item.transport || "尚无交通备注") + "</div>" +
                    "</div>" +
                    '<div class="check-actions">' +
                      [["ticketDone", "票务已核对"], ["routeDone", "交通已核对"]].map(([key, label]) =>
                        '<label><input type="checkbox" data-check="' + key + '" value="' + esc(item.id) + '"' + (item[key] ? " checked" : "") +
                        (savingIds.has(item.id) ? " disabled" : "") + ' aria-label="' + esc(label + " · " + item.name) + '">' + label + "</label>"
                      ).join("") +
                      button(item.id, "编辑", item.name) +
                    "</div>" +
                  "</div>"
                ).join("")
              ).join("")
          )
      ) +
    "</section>";
}

function view() {
  return parseHash().viewName;
}

function syncDocumentTitle(current) {
  const titles = {
    overview: "日本旅行清单",
    list: "地点清单 · 日本旅行清单",
    check: "出行检查 · 日本旅行清单"
  };
  document.title = titles[current] || "日本旅行清单";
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

function exportMarkdown() {
  const s = getStatsSummary();
  const lines = [
    "# 日本旅行清单",
    "",
    `> 共 ${s.total} 项地点 · 已加入 ${s.addedCount} 项 · 优先 ${s.priorityCount} 项 · 待确认 ${s.pendingCount} 项`,
    "",
    "## 出行条件"
  ];
  for (const [key, label] of Object.entries(planLabels)) {
    lines.push(`- [${plan[key] ? "x" : " "}] ${label}`);
  }
  lines.push(`- 预计天数：${plan.days || "待定"}`);
  lines.push(`- 预算：${plan.budget || "待定"}`);
  lines.push(`- 出行时间：${plan.timing || "待定"}`);
  lines.push("");

  const regions = new Map();
  for (const item of items) {
    if (!regions.has(item.region)) regions.set(item.region, []);
    regions.get(item.region).push(item);
  }
  for (const [region, listInRegion] of regions) {
    lines.push(`## ${region}（${listInRegion.length} 项）`);
    for (const item of listInRegion) {
      const tags = [item.type, item.season !== "未定" ? item.season : "", item.added, item.priority === "优先" ? "优先" : "", item.confirm === "待确认" ? "待确认" : "", item.work ? `作品：${item.work}` : ""].filter(Boolean).join(" · ");
      lines.push(`- **${item.name}**（${tags}）`);
      if (item.ticket && item.ticket !== "待查") lines.push(`  - 购票/预约：${item.ticket}${item.ticketDone ? "（已核对）" : ""}`);
      if (item.transport) lines.push(`  - 交通：${item.transport}${item.routeDone ? "（已核对）" : ""}`);
      if (item.note) lines.push(`  - 想法：${item.note}`);
    }
    lines.push("");
  }

  const md = lines.join("\n");
  try { navigator.clipboard?.writeText(md).catch(() => {}); } catch {}
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "japan-travel-list.md";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("已导出 Markdown 清单（并尝试复制到剪贴板）");
}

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
    const clamp = (value) => Math.min(1, Math.max(0, value));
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

const panelEase = "cubic-bezier(.2,.73,.24,1)";
function motionValue(name, fallback) {
  const value = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}
function stopSurface(node) {
  node?.getAnimations?.().find((animation) => animation.id === "surface-entry")?.cancel();
}
function enterSurface(node, kind) {
  if (reducedMotion.matches || typeof node.animate !== "function") return;
  stopSurface(node);
  const style = getComputedStyle(node);
  const shift = style.getPropertyValue("--ui-" + kind + "-shift").trim();
  const scale = kind === "view" ? ".996" : "1";
  const animation = node.animate([
    { opacity: .7, transform: "translateY(" + shift + ") scale(" + scale + ")" },
    { opacity: 1, transform: "none" }
  ], {
    duration: motionValue("--ui-" + kind + "-enter", 250),
    easing: style.getPropertyValue("--ui-ease").trim()
  });
  animation.id = "surface-entry";
}
function play(state, node, keyframes, opts) {
  const effect = node.animate(keyframes, { fill: "both", easing: panelEase, ...opts });
  state.effects.push(effect);
  return effect.finished.catch(() => {});
}
function clearMotion(state) {
  state.effects.splice(0).forEach((effect) => effect.cancel());
  state.flight?.remove();
  state.flight = null;
  state.cover?.style.removeProperty("visibility");
}
function visibleFrame(element, container) {
  if (!element?.isConnected) return null;
  const rect = element.getBoundingClientRect();
  const bounds = container?.getBoundingClientRect() || { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const visibleHeight = Math.min(rect.bottom, bounds.bottom) - Math.max(rect.top, bounds.top);
  return rect.width > 0 && rect.height > 0 && visibleHeight >= rect.height * .55 && rect.right > bounds.left && rect.left < bounds.right ? rect : null;
}
function rectKeyframe(rect, radius) {
  return { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px", borderRadius: radius };
}
function flightMotion(state, from, to, duration, closing = false, startZoom) {
  const flight = document.createElement("div");
  const cover = state.cover.cloneNode(true);
  flight.className = "cover-flight";
  flight.inert = true;
  flight.setAttribute("aria-hidden", "true");
  flight.append(cover);
  state.dialog.append(flight);
  state.flight = flight;
  state.cover.style.visibility = "hidden";
  const scale = "scale(" + motionValue("--cover-zoom", 1.025) + ")";
  const cardRadius = getComputedStyle(state.origin).borderTopLeftRadius;
  const fromRadius = closing ? "6px" : cardRadius;
  const toRadius = closing ? cardRadius : "6px";
  play(state, cover.querySelector(".cover-scene"), [
    { transform: startZoom || (closing ? scale : "scale(1)") },
    { transform: closing ? "scale(1)" : scale }
  ], { duration });
  return play(state, flight, [rectKeyframe(from, fromRadius), rectKeyframe(to, toRadius)], { duration });
}
function showPanel(dialog, opener, cardEl) {
  const sheet = dialog.querySelector(".overlay-sheet");
  const origin = cardEl?.querySelector(".card-cover");
  const start = visibleFrame(origin);
  resetCardMotion();
  const state = {
    dialog, sheet, opener, origin, cover: sheet.querySelector(".card-cover"),
    veil: dialog.querySelector(".overlay-veil"), effects: [], flight: null, closing: null
  };
  panel = state;
  dialog.showModal();
  sheet.scrollTop = 0;
  if (reducedMotion.matches || typeof sheet.animate !== "function") return;
  const end = visibleFrame(state.cover, sheet);
  const shared = !!(start && end);
  const duration = shared ? motionValue("--lens-open", 540) : motionValue("--ui-panel-open", 280);
  const stagger = motionValue("--lens-stagger", 44);
  play(state, state.veil, [{ opacity: 0 }, { opacity: 1 }], { duration: duration * .8 });
  play(state, sheet, shared ? [{ opacity: .05 }, { opacity: 1 }] : [
    { opacity: 0, transform: "translateY(8px) scale(.995)" },
    { opacity: 1, transform: "none" }
  ], { duration: duration * .8, delay: shared ? duration * .14 : 0 });
  const parts = [...sheet.querySelectorAll("[data-reveal],#edit-fields > .field")];
  parts.forEach((part, index) => play(state, part, [
    { opacity: 0, transform: "translateY(8px)" },
    { opacity: 1, transform: "none" }
  ], { duration: duration * .52, delay: Math.min(duration * .42, duration * .15 + index * stagger) }));
  const finish = shared ? flightMotion(state, start, end, duration) : Promise.all(state.effects.map((effect) => effect.finished.catch(() => {})));
  finish.then(() => { if (panel === state && !state.closing) clearMotion(state); });
}
function closePanel(dialog, restoreFocus = true) {
  const state = panel;
  if (!state || state.dialog !== dialog) return Promise.resolve();
  if (state.closing) return state.closing;
  resetRemoveConfirm();
  const finish = () => {
    clearMotion(state);
    dialog.close();
    panel = null;
    if (dialog === detail) {
      detailItemId = null;
      detailSourceCard = null;
    }
    if (restoreFocus && state.opener?.isConnected) state.opener.focus({ preventScroll: true });
  };
  if (reducedMotion.matches || typeof state.sheet.animate !== "function") {
    finish();
    return Promise.resolve();
  }
  const start = state.flight?.getBoundingClientRect() || visibleFrame(state.cover, state.sheet);
  const end = visibleFrame(state.origin);
  const shared = !!(start && end);
  const duration = shared ? motionValue("--lens-close", 460) : motionValue("--ui-panel-close", 200);
  const plane = state.flight?.querySelector(".cover-scene");
  const startZoom = plane ? getComputedStyle(plane).transform : undefined;
  const veilOpacity = getComputedStyle(state.veil).opacity;
  const sheetOpacity = getComputedStyle(state.sheet).opacity;
  const sheetTransform = getComputedStyle(state.sheet).transform;
  clearMotion(state);
  const veil = play(state, state.veil, [{ opacity: veilOpacity }, { opacity: 0 }], { duration });
  const sheet = play(state, state.sheet, shared ? [{ opacity: sheetOpacity }, { opacity: 0 }] : [
    { opacity: sheetOpacity, transform: sheetTransform },
    { opacity: 0, transform: "translateY(6px) scale(.995)" }
  ], { duration: duration * .72 });
  const flight = shared ? flightMotion(state, start, end, duration, true, startZoom) : null;
  state.closing = Promise.all([veil, sheet, flight]).then(finish);
  return state.closing;
}
function finishPanelMotion() {
  panel?.effects.forEach((effect) => { if (effect.playState === "running") effect.finish(); });
}
window.addEventListener("resize", finishPanelMotion);
reducedMotion.addEventListener?.("change", () => {
  resetCardMotion();
  if (!reducedMotion.matches) return;
  finishPanelMotion();
  stopSurface(main);
  stopSurface($("results"));
});

function mountCover(element, item) {
  element.hidden = !item;
  element.innerHTML = item ? cardCover(item, "eager") : "";
}

function renderDetailBody(item) {
  $("detail-title").textContent = item.name;
  const location = [item.region, item.type, item.season === "未定" ? "" : item.season].filter(Boolean).join(" · ");
  const status = chip(item.priority, item.priority === "优先" ? "priority" : "") +
    chip(item.added, item.added === "已加入" ? "added" : "") +
    chip("地点" + item.confirm, item.confirm === "待确认" ? "pending" : "") +
    (item.season && item.season !== "未定" ? chip("季节 · " + item.season, "season") : "");
  const alertHtml = item.confirm === "待确认"
    ? '<p class="detail-alert" data-reveal>该地点的具体名称或所在区域尚待核实，可通过下方地图链接搜索确认。</p>'
    : "";
  const entries = [
    ["个人想法", item.note],
    ["是否值得专程", item.trip],
    ["购票／预约难度", item.ticket],
    ["交通备注", item.transport]
  ];
  const isAdded = item.added === "已加入";
  const checklistHtml = isAdded ? '<div class="detail-checklist" data-reveal><span class="detail-checklist-label">行前核对</span>' +
    [["ticketDone", "票务已核对"], ["routeDone", "交通已核对"]].map(([key, label]) =>
      '<label><input type="checkbox" data-detail-check="' + key + '" value="' + esc(item.id) + '"' + (item[key] ? " checked" : "") +
      (savingIds.has(item.id) ? " disabled" : "") + ">" + label + "</label>"
    ).join("") + "</div>" : "";

  const photo = placePhoto(item);
  const angle = coverReferences.get(placeScene(item));
  const coverLink = angle ? '<p><a href="' + angle[1] + '" target="_blank" rel="noopener">' + angle[0] + " · 封面取景参考</a></p>" : "";
  const extraPhoto = photo ? '<p><a href="/photos/' + photo.file + '.webp" target="_blank" rel="noopener">' +
    (angle ? "查看另一张实拍" : "查看实拍照片") + "</a></p>" + photoCredit(photo) : "";
  const reference = coverLink || extraPhoto ? '<details class="photo-card-details detail-photo" data-reveal><summary>参考实拍</summary><div class="photo-card-notes">' +
    coverLink + extraPhoto + "</div></details>" : "";

  $("detail-content").innerHTML =
    '<p class="detail-location" data-reveal>' + esc(location) + "</p>" +
    '<div class="chips" data-reveal>' + status + workChips(item) + "</div>" +
    alertHtml +
    '<dl class="detail-notes" data-reveal>' + entries.filter(([, value]) => value).map(([label, value]) =>
      "<div><dt>" + esc(label) + "</dt><dd>" + esc(value) + "</dd></div>"
    ).join("") + "</dl>" +
    checklistHtml +
    reference;

  $("detail-foot").innerHTML =
    '<a class="detail-map-link" href="' + esc(mapsUrl(item)) + '" target="_blank" rel="noopener">在地图中搜索 ↗</a>' +
    '<div class="detail-foot-actions">' +
      '<button type="button" class="card-toggle' + (isAdded ? " is-added" : "") + '" data-detail-toggle="' + esc(item.id) + '" aria-pressed="' + isAdded + '"' +
      (savingIds.has(item.id) ? " disabled" : "") + ">" + (isAdded ? "✓ 已加入" : "＋ 加入行程") + "</button>" +
      '<button type="button" class="primary" data-detail-edit="' + esc(item.id) + '">编辑地点</button>' +
    "</div>";
}

function openDetail(item, opener, source) {
  if (panel) return;
  detailItemId = item.id;
  detailSourceCard = source || null;
  mountCover($("detail-art"), item);
  renderDetailBody(item);
  showPanel(detail, opener, source);
}

function resetRemoveConfirm() {
  clearTimeout(removeConfirmTimer);
  removeConfirmTimer = 0;
  const removeBtn = $("remove");
  if (!removeBtn) return;
  removeBtn.removeAttribute("data-confirming");
  removeBtn.textContent = "删除地点";
}

function open(item, opener, source, prefillName = "") {
  if (panel) return;
  if (!ready) { notify("请先加载旅行清单"); return; }
  active = item || null;
  resetRemoveConfirm();
  const data = item || { ...defaults, name: prefillName };
  $("editor-title").textContent = item ? "编辑地点" : "新增地点";
  $("remove").hidden = !item;
  $("form-error").textContent = "";
  mountCover($("editor-art"), item);

  const makeField = (key) => {
    const [label, choices] = fields[key];
    const values = [...new Set([...choices, ...(data[key] ? [data[key]] : [])])];
    if (key === "region" || key === "type") {
      return field(label, input(key, data[key], 'maxlength="80" list="edit-' + key + '" required') + '<datalist id="edit-' + key + '">' + options(values.map((x) => [x, x]), "") + "</datalist>");
    }
    if (key === "work") return field(label, input(key, data[key], 'maxlength="250" placeholder="多个作品用顿号分隔"'));
    return field(label, select(key, values.map((x) => [x, x]), data[key]));
  };

  $("edit-fields").innerHTML =
    '<p class="edit-section-title wide">基本信息</p>' +
    field("地点名称或线索", input("name", data.name, 'required maxlength="160" autofocus'), true) +
    ["region", "type", "season", "work"].map(makeField).join("") +
    '<p class="edit-section-title wide">计划与状态</p>' +
    ["priority", "added", "confirm", "trip"].map(makeField).join("") +
    '<p class="edit-section-title wide">票务与笔记</p>' +
    makeField("ticket") +
    field("交通备注", '<textarea name="transport" maxlength="2000">' + esc(data.transport) + "</textarea>", true) +
    field("个人想法", '<textarea name="note" maxlength="2000">' + esc(data.note) + "</textarea>", true);

  showPanel(editor, opener, source);
}

function syncCardInDom(item) {
  main.querySelectorAll('[data-place-id="' + CSS.escape(item.id) + '"]').forEach((cardEl) => {
    const btn = cardEl.querySelector("[data-toggle-added]");
    if (!btn) return;
    const isAdded = item.added === "已加入";
    btn.classList.toggle("is-added", isAdded);
    btn.setAttribute("aria-pressed", String(isAdded));
    btn.textContent = isAdded ? "✓ 已加入" : "＋ 加入";
    btn.disabled = savingIds.has(item.id);
  });
}

function syncBusyControls(id, busy) {
  const escaped = CSS.escape(id);
  main.querySelectorAll('[data-toggle-added="' + escaped + '"], [data-confirm-place="' + escaped + '"], input[data-check][value="' + escaped + '"]').forEach((el) => {
    el.disabled = busy;
  });
  detail.querySelectorAll('[data-detail-toggle="' + escaped + '"], input[data-detail-check][value="' + escaped + '"]').forEach((el) => {
    el.disabled = busy;
  });
}

function syncOverviewLive() {
  const s = getStatsSummary();
  const stats = $("overview-stats");
  if (stats) {
    const links = stats.querySelectorAll(".metric");
    if (links[1]) {
      links[1].querySelector("strong").textContent = String(s.addedCount);
      links[1].querySelector(".metric-sub").textContent = "占全部地点 " + s.addedPct + "%";
    }
    if (links[3]) {
      links[3].querySelector("strong").textContent = String(s.pendingCount);
      links[3].classList.toggle("is-warn", s.pendingCount > 0);
      links[3].querySelector(".metric-sub").textContent = s.pendingCount ? "需核实名称或区域" : "均已核实";
    }
  }
  const banner = main.querySelector(".readiness-banner");
  if (banner) {
    const strongs = banner.querySelectorAll(".readiness-stats strong");
    if (strongs[0]) strongs[0].textContent = s.planDone + " / 4";
    if (strongs[1]) strongs[1].textContent = s.pendingCount + " 项";
    if (strongs[2]) strongs[2].textContent = s.bothDone + " / " + s.addedCount;
    const fill = banner.querySelector(".progress-fill");
    if (fill) {
      const readyPct = Math.round(((s.planDone / 4) * 0.34 + (s.total ? (s.confirmedCount / s.total) * 0.33 : 0) + (s.addedCount ? (s.bothDone / s.addedCount) * 0.33 : 0)) * 100);
      fill.style.width = readyPct + "%";
    }
  }
}

function syncCheckLive() {
  const s = getStatsSummary();
  const planCount = $("check-plan-count");
  const planBar = $("check-plan-bar");
  const planHeading = $("plan-heading-count");
  if (planCount) planCount.textContent = s.planDone + " / 4";
  if (planHeading) planHeading.textContent = s.planDone + " / 4 已确定";
  if (planBar) {
    planBar.style.width = Math.round((s.planDone / 4) * 100) + "%";
    planBar.classList.toggle("is-ok", s.planDone === 4);
  }
  const readyCount = $("check-ready-count");
  const readyBar = $("check-ready-bar");
  const chosenSummary = $("check-chosen-summary");
  if (readyCount) readyCount.textContent = s.bothDone + " / " + s.addedCount;
  if (readyBar) {
    readyBar.style.width = (s.addedCount ? Math.round((s.bothDone / s.addedCount) * 100) : 0) + "%";
    readyBar.classList.toggle("is-ok", s.addedCount > 0 && s.bothDone === s.addedCount);
  }
  if (chosenSummary) chosenSummary.textContent = s.bothDone + " / " + s.addedCount + " 项已完成两项核对";
}

function syncListHeader() {
  const s = getStatsSummary();
  const sub = $("list-heading-sub");
  if (sub) sub.textContent = "共 " + s.total + " 项灵感 · " + s.addedCount + " 项已加入 · " + s.pendingCount + " 项待确认";
  syncShortcuts();
}

function refreshCurrentView(updatedItem, changedKeys = []) {
  const current = view();
  if (current === "overview") {
    syncOverviewLive();
    if (updatedItem) syncCardInDom(updatedItem);
  } else if (current === "list") {
    syncListHeader();
    const needsRelayout = changedKeys.some((key) =>
      filters[key] || group === key || (sort && (sort === key))
    );
    if (needsRelayout) results(false);
    else if (updatedItem) syncCardInDom(updatedItem);
  } else if (current === "check") {
    if (changedKeys.includes("confirm") || changedKeys.includes("added") || (checkFilter !== "all" && (changedKeys.includes("ticketDone") || changedKeys.includes("routeDone")))) {
      check();
    } else {
      syncCheckLive();
    }
  }
}

async function patchItem(id, patch, message, restoreSelector) {
  if (savingIds.has(id)) return false;
  const item = items.find((x) => x.id === id);
  if (!item) return false;
  savingIds.add(id);
  syncBusyControls(id, true);
  try {
    const updated = { ...defaults, ...item, ...patch, id };
    await api(updated);
    items = items.map((x) => (x.id === id ? updated : x));
    if (detail.open && detailItemId === id) {
      renderDetailBody(updated);
      if (restoreSelector) detail.querySelector(restoreSelector)?.focus({ preventScroll: true });
    }
    refreshCurrentView(updated, Object.keys(patch));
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
    notify(item.deleted ? "地点已删除" : "地点已保存");
  } catch (error) {
    $("form-error").textContent = error.message;
  } finally {
    working = false;
    $("save").disabled = $("remove").disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (working || panel?.closing) return;
  const changes = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  if (!changes.name) { $("form-error").textContent = "请输入地点名称或线索"; return; }
  saveItem({ ...defaults, ...active, ...changes, id: active?.id || crypto.randomUUID() });
});

for (const dialog of [editor, detail]) {
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (!working) closePanel(dialog);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target.classList.contains("overlay-veil") && !working) closePanel(dialog);
  });
}

document.addEventListener("click", async (event) => {
  const target = event.target.closest("button,a");
  const cardEl = event.target.closest("[data-place-id]");
  if (!target) {
    if (cardEl && !event.target.closest("details") && !getSelection()?.toString()) {
      const item = items.find((x) => x.id === cardEl.dataset.placeId);
      if (item) openDetail(item, cardEl.querySelector("[data-detail]"), cardEl);
    }
    return;
  }
  if (target.hasAttribute("data-new")) open(null, target);
  if (target.hasAttribute("data-new-prefill")) open(null, target, null, target.dataset.newPrefill);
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
    if (item) openDetail(item, target, cardEl);
  }
  if (target.dataset.edit) {
    const item = items.find((x) => x.id === target.dataset.edit);
    if (item) open(item, target, cardEl);
  }
  if (target.dataset.detailEdit) {
    const item = items.find((x) => x.id === target.dataset.detailEdit);
    const source = detailSourceCard;
    const opener = source?.querySelector('[data-edit="' + CSS.escape(target.dataset.detailEdit) + '"]') || source?.querySelector("[data-detail]");
    await closePanel(detail, false);
    if (item) open(item, opener?.isConnected ? opener : main.querySelector('[data-edit="' + CSS.escape(item.id) + '"]'), source?.isConnected ? source : null);
  }

  if (target.dataset.toggleAdded) {
    const item = items.find((x) => x.id === target.dataset.toggleAdded);
    if (item) {
      const next = item.added === "已加入" ? "待选" : "已加入";
      patchItem(item.id, { added: next }, next === "已加入" ? "已加入旅行清单" : "已设为待选");
    }
  }
  if (target.dataset.detailToggle) {
    const item = items.find((x) => x.id === target.dataset.detailToggle);
    if (item) {
      const next = item.added === "已加入" ? "待选" : "已加入";
      patchItem(item.id, { added: next }, next === "已加入" ? "已加入旅行清单" : "已设为待选", "[data-detail-toggle]");
    }
  }
  if (target.dataset.confirmPlace) {
    const id = target.dataset.confirmPlace;
    patchItem(id, { confirm: "已确认" }, "已标记为地点已确认");
  }
  if (target.dataset.checkFilter) {
    checkFilter = target.dataset.checkFilter;
    check();
    main.querySelector('[data-check-filter="' + CSS.escape(checkFilter) + '"]')?.focus({ preventScroll: true });
  }
  if (target.hasAttribute("data-export")) exportMarkdown();

  if (target.hasAttribute("data-scope")) {
    const href = target.getAttribute("href");
    if (location.hash === href) {
      event.preventDefault();
      applyHash();
      render(true);
    }
  }
  if (target.hasAttribute("data-shortcut")) {
    const [key, value] = shortcuts[Number(target.dataset.shortcut)];
    for (const statusKey of shortcutKeys) {
      filters[statusKey] = statusKey === key ? value : "";
      const selectEl = main.querySelector('[name="' + statusKey + '"]');
      if (selectEl) selectEl.value = filters[statusKey];
    }
    syncShortcuts();
    syncListUrl();
    results(true);
  }
  if (target.dataset.clearFilter) {
    const key = target.dataset.clearFilter;
    if (key === "query") {
      query = "";
      const qInput = main.querySelector('[name="query"]');
      if (qInput) qInput.value = "";
    } else if (key === "sort") {
      sort = "";
      const sSelect = main.querySelector('[name="sort"]');
      if (sSelect) sSelect.value = "";
    } else {
      filters[key] = "";
      const fSelect = main.querySelector('[name="' + key + '"]');
      if (fSelect) fSelect.value = "";
      syncShortcuts();
    }
    syncListUrl();
    results(true);
  }
  if (target.id === "reset" || target.hasAttribute("data-clear-all")) {
    filters = {};
    query = "";
    sort = "";
    syncListUrl();
    list(true);
    main.querySelector('[name="query"]')?.focus();
  }
  if (target.id === "retry") load();
});

main.addEventListener("input", (event) => {
  if (view() === "list" && event.target.name === "query") {
    query = event.target.value;
    syncListUrl();
    results();
  }
  if (view() === "check" && event.target.form?.id === "plan-form" && event.target.type !== "checkbox") {
    const hint = $("plan-hint");
    if (hint) {
      hint.textContent = "有未保存修改";
      hint.setAttribute("data-dirty", "true");
    }
  }
});

async function savePlan(planForm, message) {
  const saveBtn = $("save-plan");
  if (saveBtn) saveBtn.disabled = true;
  const data = Object.fromEntries(new FormData(planForm));
  for (const key of Object.keys(planLabels)) data[key] = data[key] === "on";
  try {
    await api({ ...data, id: "plan" });
    plan = data;
    syncCheckLive();
    const hint = $("plan-hint");
    if (hint) {
      hint.textContent = "已保存";
      hint.removeAttribute("data-dirty");
    }
    if (message) notify(message);
  } catch (error) {
    notify(error.message);
  } finally {
    if (saveBtn) saveBtn.disabled = false;
  }
}

main.addEventListener("change", (event) => {
  const el = event.target;
  if (view() === "list") {
    if (el.name === "group") group = el.value;
    else if (el.hasAttribute("data-sort")) sort = el.value;
    else if (el.hasAttribute("data-filter")) {
      filters[el.name] = el.value;
      syncShortcuts();
    } else return;
    syncListUrl();
    results(true);
  }
  if (view() === "check" && el.form?.id === "plan-form" && el.type === "checkbox") {
    savePlan(el.form, "出行前提已保存");
  }
  if (view() === "check" && el.dataset.check) {
    const key = el.dataset.check;
    const item = items.find((x) => x.id === el.value);
    if (!item) return;
    const desired = el.checked;
    patchItem(item.id, { [key]: desired }, "核对状态已保存").then((ok) => {
      if (!ok && el.isConnected) el.checked = item[key];
    });
  }
});

detail.addEventListener("change", (event) => {
  const el = event.target;
  if (!el.dataset.detailCheck) return;
  const key = el.dataset.detailCheck;
  const item = items.find((x) => x.id === el.value);
  if (!item) return;
  const desired = el.checked;
  patchItem(item.id, { [key]: desired }, "核对状态已保存", '[data-detail-check="' + key + '"]').then((ok) => {
    if (!ok && el.isConnected) el.checked = item[key];
  });
});

main.addEventListener("submit", (event) => {
  if (event.target.id !== "plan-form") return;
  event.preventDefault();
  const saveBtn = $("save-plan");
  if (saveBtn?.disabled) return;
  savePlan(event.target, "出行条件已保存");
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

applyHash();
render();
load();
