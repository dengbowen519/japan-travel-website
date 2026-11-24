const $=(id)=>document.getElementById(id);
const main=$("main"), editor=$("editor"), form=$("edit-form"), detail=$("place-detail");
const esc=(value)=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fields={
 region:["地区",["东京","京都","大阪","关西其他","北海道","地区待确认"]],
 season:["季节",["春","夏","秋","冬","全年","未定"]],
 type:["类型",["城市观景","街区","任天堂","动漫游戏取景","神社寺院","自然景观","主题乐园","其他"]],
 work:["作品关联",[]],
 priority:["优先级",["优先","待选","低优先","未定"]],
 added:["加入状态",["已加入","待选","暂不加入"]],
 confirm:["地点状态",["已确认","待确认"]],
 trip:["是否值得专程",["待评估","值得专程","顺路再去","暂不安排"]],
 ticket:["购票／预约难度",["待查","无需购票／预约","容易","一般","较难","需预约（待核实）"]]
};
const filterKeys=["region","season","type","work","priority","added","confirm"];
const planLabels={graduation:"毕业安排已确定",internship:"实习安排已确定",approval:"已获得家长同意",budgetReady:"预算已确定"};
const defaults={name:"",region:"地区待确认",season:"未定",type:"其他",work:"",priority:"未定",added:"待选",confirm:"待确认",trip:"待评估",ticket:"待查",transport:"",note:"",ticketDone:false,routeDone:false};
const workValues=(item)=>item.work.split(/[、，,]/).map(x=>x.trim()).filter(Boolean);
let items=[], plan={}, active=null, ready=false, working=false, checkWorking=false, toastTimer;
let filters={}, query="", group="region";
let scenePaused=false;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
function notify(message){
 const el=$("toast"); el.textContent=message; el.hidden=false;
 clearTimeout(toastTimer); toastTimer=setTimeout(()=>{el.hidden=true;},3200);
}
async function api(item){
 const response=await fetch("/api/records",item?{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)}:{});
 let result;
 try{result=await response.json();}catch{throw Error("暂时无法连接，请重试。");}
 if(!response.ok) throw Error(result.error||"暂时无法保存，请重试。");
 return result;
}
function field(label,input,wide=false){return '<label class="field'+(wide?' wide':'')+'"><span>'+esc(label)+'</span>'+input+'</label>';}
function options(values,selected){return values.map(([value,label])=>'<option value="'+esc(value)+'"'+(selected===value?' selected':'')+'>'+esc(label)+'</option>').join("");}
function select(name,values,selected,extra=""){return '<select name="'+name+'" '+extra+'>'+options(values,selected)+'</select>';}
function input(name,value,extra=""){return '<input name="'+name+'" value="'+esc(value)+'" '+extra+'>';}
function chip(value,tone=""){return '<span class="chip'+(tone?' '+tone:'')+'">'+esc(value)+'</span>';}
function button(id,label="编辑"){return '<button type="button" data-edit="'+esc(id)+'">'+label+'</button>';}
function scoped(key,value,label,classes="link"){return '<a class="'+classes+'" data-scope="'+key+'" data-value="'+esc(value)+'" href="#list">'+label+'</a>';}
const referencePhotos=new Map([
 ["wish-1",{file:"skytree",scene:"skytree-jukken",match:/晴空塔|天空塔|skytree/i,caption:"从晴空塔俯瞰东京",author:"Yodalica",source:"Tokyo_from_the_top_of_the_SkyTree.JPG"}],
 ["wish-6",{file:"shibuya-escalator",scene:"shibuya-daylight-glass",match:/(?:涩谷|渋谷).*(?:sky|スカイ)|shibuya\s*sky/i,caption:"从涩谷 SKY 室外扶梯向下看",author:"Dick Thomas Johnson",source:"Shibuya_Scramble_Square_SHIBUYA_SKY_(53085799886).jpg",license:"BY 2.0",licensePath:"by/2.0"}],
 ["wish-15",{file:"rurikoin",scene:"rurikoin-window",match:/[琉瑠]璃光院|rurik[oō]-?in/i,caption:"琉璃光院 · 秋季红叶",author:"Luka Peternel",source:"Rurikoin-autumn-reflection-2019-Luka-Peternel.jpg"}]
]);
const coverLayers=["distance","subject","near"];
const coverReferences=new Map([
 ["skytree-jukken",["十间桥看晴空塔", "https://livedoor.blogimg.jp/bluestylecom-skytree/imgs/9/b/9bb3af7a.jpg"]],
 ["akihabara-plaza-light",["JR 秋叶原站电气街口对面的无线电会馆", "https://visit-chiyoda.tokyo/app/upload/spot_image/05c1dc58650ca30d01d5366ee0f2e9f1.jpg"]],
 ["shibuya-daylight-glass",["从涩谷 SKY 屋顶沿室外扶梯下到 46 楼", "https://tokyosanpopo.com/wp-content/uploads/2019/11/IMG_6617.jpeg"]]
]);
const cardThemes=new Map([
 ["城市观景","city"],["街区","street"],["神社寺院","temple"],["自然景观","nature"],
 ["动漫游戏取景","anime"],["任天堂","arcade"],["主题乐园","park"]
]);
const placeScenes=new Map([
 ["wish-2",["tokyo-tower",/东京塔|東京タワー|tokyo tower/i]],
 ["wish-3",["akihabara-plaza-light",/秋[叶葉]原|akihabara/i]],
 ["wish-4",["kabukicho",/歌舞伎町|kabukich[oō]/i]],
 ["wish-10",["meiji",/明治神宫|明治神宮|meiji/i]],
 ["wish-11",["fushimi",/伏见稻荷|伏見稲荷|fushimi/i]],
 ["wish-12",["bamboo",/[岚嵐]山|arashiyama/i]],
 ["wish-13",["kinkaku",/金[阁閣]寺|kinkaku/i]],
 ["wish-14",["kiyomizu",/清水寺|kiyomizu/i]],
 ["wish-21",["sakura",/[樱桜]花|sakura/i]],
 ["wish-22",["snow",/北海道.*雪|hokkaido.*snow/i]]
]);
function placeScene(item){
 const photo=placePhoto(item);
 if(photo)return photo.scene;
 const entry=placeScenes.get(item.id);
 return entry&&entry[1].test(item.name)?entry[0]:(cardThemes.get(item.type)||"other");
}
function placePhoto(item){
 const photo=referencePhotos.get(item.id);
 return photo?.match.test(item.name)?photo:null;
}
function cardCover(item,loading="lazy"){
 const scene=placeScene(item);
 const angleLabel=coverReferences.get(scene)?.[0];
 const coverLabel=angleLabel?' role="img" aria-label="'+esc(angleLabel)+'"':"";
 const layers=coverLayers.map(layer=>'<img class="cover-layer cover-'+layer+'" src="/illustrations/places/'+
  scene+'-'+layer+'.svg" alt="" loading="'+loading+'" decoding="async">').join("");
 return '<div class="card-cover" data-scene="'+scene+'"'+coverLabel+'>'+
  '<div class="cover-scene">'+layers+'<span class="cover-light" aria-hidden="true"></span></div></div>';
}
function workChips(item){return workValues(item).map(value=>chip(value,"work")).join("");}
function card(item){
 const location=[item.region,item.type].filter(Boolean).join(" · ");
 return '<article class="card" data-place-id="'+esc(item.id)+'"><div class="card-surface">'+cardCover(item)+
  '<div class="card-body"><div class="card-heading"><p class="card-meta">'+esc(location)+'</p><h3>'+esc(item.name)+'</h3></div>'+
  '<div class="card-actions"><button type="button" class="card-detail" data-detail="'+esc(item.id)+
  '" aria-haspopup="dialog" aria-label="地点详情：'+esc(item.name)+'">详情</button>'+button(item.id)+'</div></div></div></article>';
}
function photoCredit(photo){
 const original="https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(photo.source);
 return '<p class="meta">'+esc(photo.caption)+' · <a href="'+original+'" target="_blank" rel="noopener">'+esc(photo.author)+'</a> · <a href="https://creativecommons.org/licenses/'+(photo.licensePath||"by-sa/4.0")+'/" target="_blank" rel="noopener">CC '+(photo.license||"BY-SA 4.0")+'</a>（缩放并转为 WebP）</p>';
}
const fujiArtwork=`<figure class="hero-art">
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
function setUpFuji(){
 const artwork=main.querySelector(".hero-art");
 const scene=artwork.querySelector(".fuji-scene");
 const toggle=artwork.querySelector(".fuji-motion");
 let pendingFrame=0, pointer;
 function resetPerspective(){
  cancelAnimationFrame(pendingFrame);
  pendingFrame=0;
  scene.removeAttribute("data-watching");
  for(const property of ["--wave-x","--wave-y"]){
   scene.style.removeProperty(property);
  }
 }
 function syncMotion(){
  artwork.toggleAttribute("data-paused",scenePaused);
  toggle.textContent=scenePaused?"播放":"暂停";
  toggle.setAttribute("aria-label",scenePaused?"播放插画动效":"暂停插画动效");
  if(scenePaused)resetPerspective();
 }
 syncMotion();
 toggle.addEventListener("click",()=>{scenePaused=!scenePaused;syncMotion();});
 scene.addEventListener("pointermove",event=>{
  if(event.pointerType==="touch"||reducedMotion.matches||scenePaused)return;
  pointer={x:event.clientX,y:event.clientY};
  if(pendingFrame)return;
  pendingFrame=requestAnimationFrame(()=>{
   pendingFrame=0;
   const bounds=scene.getBoundingClientRect();
   const x=(pointer.x-bounds.left)/bounds.width;
   const y=(pointer.y-bounds.top)/bounds.height;
   scene.style.setProperty("--wave-x",(x*2-1).toFixed(3));
   scene.style.setProperty("--wave-y",(y*2-1).toFixed(3));
   scene.setAttribute("data-watching","");
  });
 });
 scene.addEventListener("pointerleave",resetPerspective);
 scene.addEventListener("pointercancel",resetPerspective);
}
function overview(){
 const metrics=[["全部地点",items.length,"",""],["已加入",items.filter(x=>x.added==="已加入").length,"added","已加入"],["优先考虑",items.filter(x=>x.priority==="优先").length,"priority","优先"],["地点待确认",items.filter(x=>x.confirm==="待确认").length,"confirm","待确认"]];
 const areas=[...new Set(["东京","京都","大阪","北海道",...items.map(x=>x.region)])];
 const priorities=items.filter(x=>x.priority==="优先");
 main.innerHTML='<section class="hero"><div class="hero-content"><h1>日本旅行清单</h1><p>从东京开始。把想去的地点、作品里的场景和想看的季节慢慢记下来。</p>'+scoped("","","浏览地点清单","button")+'</div>'+fujiArtwork+'</section><div class="stats">'+metrics.map(([label,n,key,value])=>scoped(key,value,'<span>'+label+'</span><strong>'+n+'</strong>',"metric")).join("")+'</div><div class="section-title"><h2>按地区查看</h2></div><div class="regions">'+areas.map(x=>scoped("region",x,'<strong>'+esc(x)+'</strong><span>'+items.filter(i=>inRegion(i,x)).length+' 项</span>',"region")).join("")+'</div><div class="section-title" id="priorities"><h2>优先考虑</h2>'+scoped("priority","优先","查看全部")+'</div><div class="cards priority-cards">'+(priorities.map(card).join("")||'<p class="help">可在地点编辑中设置优先级。</p>')+'</div>';
 setUpFuji();
}
function inRegion(item,value){return value==="关西"?["京都","大阪","关西其他"].includes(item.region):item.region===value;}
function filterValues(key){
 const initial=key==="region"?["关西",...fields.region[1]]:fields[key][1];
 const stored=items.flatMap(x=>key==="work"?workValues(x):[x[key]]);
 return [["","全部"],...[...new Set([...initial,...stored,...(filters[key]?[filters[key]]:[])].filter(Boolean))].map(x=>[x,x])];
}
const shortcuts=[
 ["","", "全部"],
 ["added","已加入","已加入"],
 ["priority","优先","优先考虑"],
 ["confirm","待确认","待确认"]
];
const shortcutKeys=shortcuts.slice(1).map(([key])=>key);
function filterField(key){
 return field(fields[key][0],select(key,filterValues(key),filters[key]||"","data-filter"));
}
function syncShortcuts(){
 const active=shortcutKeys.filter(key=>filters[key]);
 main.querySelectorAll("[data-shortcut]").forEach((button,index)=>{
  const [key,value]=shortcuts[index];
  const selected=key ? active.length===1 && filters[key]===value : active.length===0;
  button.setAttribute("aria-pressed",String(selected));
 });
}
function list(animate=false){
 const groupOptions=[["","不分组"],...filterKeys.slice(0,5).map(key=>[key,fields[key][0]])];
 const extraKeys=["type","work","priority","added","confirm"];
 const showMore=extraKeys.some(key=>filters[key]&&!shortcuts.some(([k,v])=>k===key&&v===filters[key]));
 main.innerHTML='<h1 class="list-heading">地点清单</h1><section class="panel list-controls" aria-label="筛选地点">'+
  '<div class="list-search">'+field("搜索",input("query",query,'type="search" placeholder="地点、作品、交通或想法"'))+'</div>'+
  '<div class="list-shortcuts" role="group" aria-label="快捷筛选">'+
  shortcuts.map(([, ,label],index)=>'<button type="button" data-shortcut="'+index+'">'+label+'</button>').join("")+
  '</div><div class="list-filters">'+filterField("region")+filterField("season")+
  '<button type="button" id="reset">清除筛选</button></div>'+
  '<details class="list-extra"'+(showMore?' open':'')+'><summary>更多筛选与分组</summary>'+
  '<div class="list-extra-fields">'+extraKeys.map(filterField).join("")+
  field("分组方式",select("group",groupOptions,group))+'</div></details></section>'+
  '<p id="count" class="count" aria-live="polite"></p><div id="results"></div>';
 syncShortcuts();
 results(animate);
}
function results(animate=false){
 const resultsEl=$("results");
 resetCardMotion();
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const matched=items.filter(item=>{
  const corpus=Object.values(item).join(" ").toLowerCase();
  return terms.every(x=>corpus.includes(x)) && filterKeys.every(key=>!filters[key] || (key==="work"?workValues(item).includes(filters[key]):key==="region"?inRegion(item,filters[key]):item[key]===filters[key]));
 });
 $("count").textContent=matched.length+" 项地点";
 if(animate)enterSurface(resultsEl,"filter");
 if(!matched.length){resultsEl.innerHTML='<p class="empty">没有符合条件的地点。</p>';return;}
 const groups=new Map();
 for(const item of matched){
  const keys=group==="work"?(workValues(item).length?workValues(item):["未关联作品"]):[group?(item[group]||"未定"):""];
  for(const key of keys){if(!groups.has(key)) groups.set(key,[]); groups.get(key).push(item);}
 }
 resultsEl.innerHTML=[...groups].map(([name,entries])=>
  (name?'<h2 class="group-title"><span>'+esc(name)+'</span><small>'+entries.length+' 项</small></h2>':'')+
  '<div class="cards">'+entries.map(card).join("")+'</div>').join("");
}
function check(){
 const chosen=items.filter(x=>x.added==="已加入");
 const pending=items.filter(x=>x.confirm==="待确认");
 const done=Object.keys(planLabels).filter(key=>plan[key]).length;
 main.innerHTML='<h1>出行检查</h1><p class="sub">条件明确后，再填预计天数、预算和出行时间，并逐项核对地点。</p><section class="panel check-panel"><h2>出行条件 <span class="count">'+done+' / 4 已确定</span></h2><form id="plan-form"><div class="checks">'+Object.entries(planLabels).map(([key,label])=>'<label><input type="checkbox" name="'+key+'"'+(plan[key]?' checked':'')+'>'+label+'</label>').join("")+'</div><div class="plan-fields">'+field("预计天数",input("days",plan.days,'type="number" min="1" max="365" placeholder="待定"'))+field("预算",input("budget",plan.budget,'maxlength="300" placeholder="待定"'))+field("出行时间",input("timing",plan.timing,'maxlength="300" placeholder="季节、月份或日期"'))+'</div><button class="primary">保存出行条件</button></form></section><section class="panel check-panel"><h2>待确认地点 <span class="count">'+pending.length+' 项</span></h2>'+(pending.map(item=>'<div class="check-item"><div><strong>'+esc(item.name)+'</strong><div class="meta">'+esc(item.region)+' · '+esc(item.added)+'</div></div>'+button(item.id,"核对地点")+'</div>').join("")||'<p class="help">所有地点名称均已确认。</p>')+'</section><section class="panel check-panel"><h2>已加入地点的票务与交通</h2><p class="help">'+chosen.filter(x=>x.ticketDone&&x.routeDone).length+' / '+chosen.length+' 项已完成两项核对</p>'+(chosen.map(item=>'<div class="check-item"><div><strong>'+esc(item.name)+'</strong><div class="meta">'+esc(item.ticket)+' · '+esc(item.transport||"尚无交通备注")+'</div></div><div class="check-actions">'+[["ticketDone","票务已核对"],["routeDone","交通已核对"]].map(([key,label])=>'<label><input type="checkbox" data-check="'+key+'" value="'+esc(item.id)+'"'+(item[key]?' checked':'')+' aria-label="'+label+' · '+esc(item.name)+'">'+label+'</label>').join("")+button(item.id)+'</div></div>').join("")||'<p class="help">地点设为已加入后会出现在这里。</p>')+'</section>';
}
function view(){return ["overview","list","check"].includes(location.hash.slice(1))?location.hash.slice(1):"overview";}
function render(animate=false){
 const current=view();
 document.querySelectorAll("[data-view]").forEach(el=>el.dataset.view===current?el.setAttribute("aria-current","page"):el.removeAttribute("aria-current"));
 if(!ready)return;
 resetCardMotion();
 ({overview,list,check})[current]();
 if(animate)enterSurface(main,"view");
}
let panel=null;
const finePointer=matchMedia("(hover: hover) and (pointer: fine)");
let pointedCard=null, pointerFrame=0, pointerPosition=null;
function resetCardMotion(){
 if(pointerFrame)cancelAnimationFrame(pointerFrame);
 pointerFrame=0;
 if(!pointedCard)return;
 pointedCard.removeAttribute("data-pointed");
 for(const key of ["--aim-x","--aim-y","--light-x","--light-y","--material-x","--material-y","--material-visible"]){
  pointedCard.style.removeProperty(key);
 }
 pointedCard=null;
}
main.addEventListener("pointermove",event=>{
 if(reducedMotion.matches||!finePointer.matches||event.pointerType==="touch")return;
 const card=event.target.closest(".card");
 if(card!==pointedCard)resetCardMotion();
 if(!card)return;
 pointedCard=card;
 pointerPosition={x:event.clientX,y:event.clientY};
 if(pointerFrame)return;
 pointerFrame=requestAnimationFrame(()=>{
  pointerFrame=0;
  const rect=card.getBoundingClientRect();
  const cover=card.querySelector(".card-cover").getBoundingClientRect();
  const clamp=value=>Math.min(1,Math.max(0,value));
  const x=clamp((pointerPosition.x-rect.left)/rect.width);
  const y=clamp((pointerPosition.y-rect.top)/rect.height);
  const coverX=(pointerPosition.x-cover.left)/cover.width;
  const coverY=(pointerPosition.y-cover.top)/cover.height;
  card.style.setProperty("--aim-x",(2*x-1).toFixed(3));
  card.style.setProperty("--aim-y",(2*y-1).toFixed(3));
  card.style.setProperty("--light-x",(100*x).toFixed(1)+"%");
  card.style.setProperty("--light-y",(100*y).toFixed(1)+"%");
  card.style.setProperty("--material-x",(100*clamp(coverX)).toFixed(1)+"%");
  card.style.setProperty("--material-y",(100*clamp(coverY)).toFixed(1)+"%");
  card.style.setProperty("--material-visible",coverX>=0&&coverX<=1&&coverY>=0&&coverY<=1?"1":"0");
  card.setAttribute("data-pointed","");
 });
});
main.addEventListener("pointerout",event=>{
 if(pointedCard&&(!event.relatedTarget||!pointedCard.contains(event.relatedTarget)))resetCardMotion();
});
main.addEventListener("pointercancel",resetCardMotion);
finePointer.addEventListener?.("change",resetCardMotion);
const panelEase="cubic-bezier(.2,.73,.24,1)";
function motionValue(name,fallback){
 const value=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
 return Number.isFinite(value)?value:fallback;
}
function stopSurface(node){
 node?.getAnimations?.().find(animation=>animation.id==="surface-entry")?.cancel();
}
function enterSurface(node,kind){
 if(reducedMotion.matches||typeof node.animate!=="function")return;
 stopSurface(node);
 const style=getComputedStyle(node);
 const shift=style.getPropertyValue("--ui-"+kind+"-shift").trim();
 const scale=kind==="view"?".996":"1";
 const animation=node.animate([
  {opacity:.7,transform:"translateY("+shift+") scale("+scale+")"},
  {opacity:1,transform:"none"}
 ],{
  duration:motionValue("--ui-"+kind+"-enter",250),
  easing:style.getPropertyValue("--ui-ease").trim()
 });
 animation.id="surface-entry";
}
function play(state,node,keyframes,options){
 const effect=node.animate(keyframes,{fill:"both",easing:panelEase,...options});
 state.effects.push(effect);
 return effect.finished.catch(()=>{});
}
function clearMotion(state){
 state.effects.splice(0).forEach(effect=>effect.cancel());
 state.flight?.remove();
 state.flight=null;
 state.cover?.style.removeProperty("visibility");
}
function visibleFrame(element,container){
 if(!element?.isConnected)return null;
 const rect=element.getBoundingClientRect();
 const bounds=container?.getBoundingClientRect()||{left:0,top:0,right:innerWidth,bottom:innerHeight};
 const visibleHeight=Math.min(rect.bottom,bounds.bottom)-Math.max(rect.top,bounds.top);
 return rect.width>0&&rect.height>0&&visibleHeight>=rect.height*.55&&rect.right>bounds.left&&rect.left<bounds.right?rect:null;
}
function rectKeyframe(rect,radius){
 return {left:rect.left+"px",top:rect.top+"px",width:rect.width+"px",height:rect.height+"px",borderRadius:radius};
}
function flightMotion(state,from,to,duration,closing=false,startZoom){
 const flight=document.createElement("div");
 const cover=state.cover.cloneNode(true);
 flight.className="cover-flight";
 flight.inert=true;
 flight.setAttribute("aria-hidden","true");
 flight.append(cover);
 state.dialog.append(flight);
 state.flight=flight;
 state.cover.style.visibility="hidden";
 const scale="scale("+motionValue("--cover-zoom",1.025)+")";
 const cardRadius=getComputedStyle(state.origin).borderTopLeftRadius;
 const fromRadius=closing?"6px":cardRadius;
 const toRadius=closing?cardRadius:"6px";
 play(state,cover.querySelector(".cover-scene"),[
  {transform:startZoom||(closing?scale:"scale(1)")},{transform:closing?"scale(1)":scale}
 ],{duration});
 return play(state,flight,[rectKeyframe(from,fromRadius),rectKeyframe(to,toRadius)],{duration});
}
function showPanel(dialog,opener,card){
 const sheet=dialog.querySelector(".overlay-sheet");
 const origin=card?.querySelector(".card-cover");
 const start=visibleFrame(origin);
 resetCardMotion();
 const state={dialog,sheet,opener,origin,cover:sheet.querySelector(".card-cover"),
  veil:dialog.querySelector(".overlay-veil"),effects:[],flight:null,closing:null};
 panel=state;
 dialog.showModal();
 sheet.scrollTop=0;
 if(reducedMotion.matches||typeof sheet.animate!=="function")return;
 const end=visibleFrame(state.cover,sheet);
 const shared=!!(start&&end);
 const duration=shared?motionValue("--lens-open",540):motionValue("--ui-panel-open",280);
 const stagger=motionValue("--lens-stagger",44);
 play(state,state.veil,[{opacity:0},{opacity:1}],{duration:duration*.8});
 play(state,sheet,shared?[{opacity:.05},{opacity:1}]:[
  {opacity:0,transform:"translateY(8px) scale(.995)"},{opacity:1,transform:"none"}],
  {duration:duration*.8,delay:shared?duration*.14:0});
 const parts=[...sheet.querySelectorAll("[data-reveal],#edit-fields > .field")];
 parts.forEach((part,index)=>play(state,part,[
  {opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}
 ],{duration:duration*.52,delay:Math.min(duration*.42,duration*.15+index*stagger)}));
 const finish=shared?flightMotion(state,start,end,duration):Promise.all(state.effects.map(effect=>effect.finished.catch(()=>{})));
 finish.then(()=>{if(panel===state&&!state.closing)clearMotion(state);});
}
function closePanel(dialog){
 const state=panel;
 if(!state||state.dialog!==dialog)return Promise.resolve();
 if(state.closing)return state.closing;
 const finish=()=>{
  clearMotion(state);
  dialog.close();
  panel=null;
  if(state.opener?.isConnected)state.opener.focus({preventScroll:true});
 };
 if(reducedMotion.matches||typeof state.sheet.animate!=="function"){
  finish();
  return Promise.resolve();
 }
 const start=state.flight?.getBoundingClientRect()||visibleFrame(state.cover,state.sheet);
 const end=visibleFrame(state.origin);
 const shared=!!(start&&end);
 const duration=shared?motionValue("--lens-close",460):motionValue("--ui-panel-close",200);
 const plane=state.flight?.querySelector(".cover-scene");
 const startZoom=plane?getComputedStyle(plane).transform:undefined;
 const veilOpacity=getComputedStyle(state.veil).opacity;
 const sheetOpacity=getComputedStyle(state.sheet).opacity;
 const sheetTransform=getComputedStyle(state.sheet).transform;
 clearMotion(state);
 const veil=play(state,state.veil,[{opacity:veilOpacity},{opacity:0}],{duration});
 const sheet=play(state,state.sheet,shared?[{opacity:sheetOpacity},{opacity:0}]:[
  {opacity:sheetOpacity,transform:sheetTransform},{opacity:0,transform:"translateY(6px) scale(.995)"}
 ],{duration:duration*.72});
 const flight=shared?flightMotion(state,start,end,duration,true,startZoom):null;
 state.closing=Promise.all([veil,sheet,flight]).then(finish);
 return state.closing;
}
function finishPanelMotion(){
 panel?.effects.forEach(effect=>{if(effect.playState==="running")effect.finish();});
}
window.addEventListener("resize",finishPanelMotion);
reducedMotion.addEventListener?.("change",()=>{
 resetCardMotion();
 if(!reducedMotion.matches)return;
 finishPanelMotion();
 stopSurface(main);
 stopSurface($("results"));
});

function mountCover(element,item){
 element.hidden=!item;
 element.innerHTML=item?cardCover(item,"eager"):"";
}
function openDetail(item,opener,source){
 if(panel)return;
 mountCover($("detail-art"),item);
 $("detail-title").textContent=item.name;
 const location=[item.region,item.type,item.season==="未定"?"":item.season].filter(Boolean).join(" · ");
 const status=chip(item.priority,item.priority==="优先"?"priority":"")+chip(item.added,item.added==="已加入"?"added":"")+
  chip("地点"+item.confirm,item.confirm==="待确认"?"pending":"");
 const entries=[["个人想法",item.note],["行程",item.trip],["购票／预约",item.ticket],["交通备注",item.transport]];
 const checks=[item.ticketDone?"票务已核对":"",item.routeDone?"交通已核对":""].filter(Boolean).join(" · ");
 if(checks)entries.push(["出行检查",checks]);
 const photo=placePhoto(item);
 const angle=coverReferences.get(placeScene(item));
 const coverLink=angle?'<p><a href="'+angle[1]+'" target="_blank" rel="noopener">'+angle[0]+' · 封面取景参考</a></p>':"";
 const extraPhoto=photo?'<p><a href="/photos/'+photo.file+'.webp" target="_blank" rel="noopener">'+
  (angle?'查看另一张实拍':'查看实拍照片')+'</a></p>'+photoCredit(photo):"";
 const reference=coverLink||extraPhoto?'<details class="photo-card-details detail-photo" data-reveal><summary>参考实拍</summary><div class="photo-card-notes">'+
  coverLink+extraPhoto+'</div></details>':"";
 $("detail-content").innerHTML='<p class="detail-location" data-reveal>'+esc(location)+'</p>'+
  '<div class="chips" data-reveal>'+status+workChips(item)+'</div>'+
  '<dl class="detail-notes" data-reveal>'+entries.filter(([,value])=>value).map(([label,value])=>
   '<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl>'+reference;
 showPanel(detail,opener,source);
}
function open(item,opener,source){
 if(panel)return;
 if(!ready){notify("请先加载旅行清单");return;}
 active=item||null;
 const data=item||defaults;
 $("editor-title").textContent=item?"编辑地点":"新增地点";
 $("remove").hidden=!item;
 $("form-error").textContent="";
 mountCover($("editor-art"),item);
 const edits=Object.entries(fields).map(([key,[label,choices]])=>{
  const values=[...new Set([...choices,...(data[key]?[data[key]]:[])])];
  if(key==="region"||key==="type"){
   return field(label,input(key,data[key],'maxlength="80" list="edit-'+key+'" required')+'<datalist id="edit-'+key+'">'+options(values.map(x=>[x,x]),"")+'</datalist>');
  }
  if(key==="work")return field(label,input(key,data[key],'maxlength="250" placeholder="多个作品用顿号分隔"'));
  return field(label,select(key,values.map(x=>[x,x]),data[key]));
 });
 $("edit-fields").innerHTML=field("地点名称或线索",input("name",data.name,'required maxlength="160" autofocus'),true)+edits.join("")+["transport","note"].map((key,i)=>field(["交通备注","个人想法"][i],'<textarea name="'+key+'" maxlength="2000">'+esc(data[key])+'</textarea>',true)).join("");
 showPanel(editor,opener,source);
}
async function saveItem(item){
 working=true; $("save").disabled=$("remove").disabled=true;
 $("form-error").textContent="";
 try{
  await api(item);
  if(item.deleted) items=items.filter(x=>x.id!==item.id);
  else if(active) items=items.map(x=>x.id===item.id?item:x);
  else items.push(item);
  await closePanel(editor); render(); notify(item.deleted?"地点已删除":"地点已保存");
 }catch(error){$("form-error").textContent=error.message;}
 finally{working=false; $("save").disabled=$("remove").disabled=false;}
}
form.addEventListener("submit",event=>{
 event.preventDefault();
 if(working||panel?.closing)return;
 const changes=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()]));
 if(!changes.name){$("form-error").textContent="请输入地点名称或线索";return;}
 saveItem({...defaults,...active,...changes,id:active?.id||crypto.randomUUID()});
});
for(const dialog of [editor,detail]){
 dialog.addEventListener("cancel",event=>{
  event.preventDefault();
  if(!working)closePanel(dialog);
 });
 dialog.addEventListener("click",event=>{
  if(event.target.classList.contains("overlay-veil")&&!working)closePanel(dialog);
 });
}
document.addEventListener("click",event=>{
 const target=event.target.closest("button,a");
 const card=event.target.closest("[data-place-id]");
 if(!target){
  if(card&&!event.target.closest("details")&&!getSelection()?.toString()){
   const item=items.find(x=>x.id===card.dataset.placeId);
   if(item)openDetail(item,card.querySelector("[data-detail]"),card);
  }
  return;
 }
 if(target.hasAttribute("data-new")) open(null,target);
 if(target.hasAttribute("data-close")&&!working) closePanel(target.closest("dialog"));
 if(target.id==="remove"&&!working&&!panel?.closing&&active&&confirm("删除这个地点？")) saveItem({id:active.id,deleted:true});
 if(target.hasAttribute("data-detail")){
  const item=items.find(x=>x.id===target.dataset.detail);
  if(item)openDetail(item,target,card);
 }
 if(target.dataset.edit){
  const item=items.find(x=>x.id===target.dataset.edit);
  if(item)open(item,target,card);
 }
 if(target.hasAttribute("data-scope")){
  filters=target.dataset.scope?{[target.dataset.scope]:target.dataset.value}:{};
  group="region";query="";
  if(view()==="list")render();
 }
 if(target.hasAttribute("data-shortcut")){
  const [key,value]=shortcuts[Number(target.dataset.shortcut)];
  for(const statusKey of shortcutKeys){
   filters[statusKey]=statusKey===key?value:"";
   main.querySelector('[name="'+statusKey+'"]').value=filters[statusKey];
  }
  syncShortcuts();
  results(true);
 }
 if(target.id==="reset"){filters={};query="";list(true);main.querySelector('[name="query"]').focus();}
 if(target.id==="retry")load();
});
main.addEventListener("input",event=>{
 if(view()==="list"&&event.target.name==="query"){query=event.target.value;results();}
});
main.addEventListener("change",async event=>{
 const el=event.target;
 if(view()==="list"){
  if(el.name==="group") group=el.value;
  else if(el.hasAttribute("data-filter")){
   filters[el.name]=el.value;
   syncShortcuts();
  }
  else return;
  results(true);
 }
 if(view()==="check"&&el.dataset.check){
  const key=el.dataset.check;
  const item=items.find(x=>x.id===el.value);
  if(!item)return;
  if(checkWorking){el.checked=item[key];return;}
  checkWorking=true;
  el.disabled=true;
  try{
   const updated={...item,[key]:el.checked};
   await api(updated);
   items=items.map(x=>x.id===updated.id?updated:x);
   if(view()==="check"){
    const chosen=items.filter(x=>x.added==="已加入");
    const summary=main.querySelector(".check-panel:last-child .help");
    if(summary)summary.textContent=chosen.filter(x=>x.ticketDone&&x.routeDone).length+" / "+chosen.length+" 项已完成两项核对";
   }
   notify("核对状态已保存");
  }catch(error){el.checked=item[key];notify(error.message);}
  finally{checkWorking=false;el.disabled=false;}
 }
});
main.addEventListener("submit",async event=>{
 if(event.target.id!=="plan-form")return;
 event.preventDefault();
 const form=event.target, button=form.querySelector("button");
 if(button.disabled)return;
 const data=Object.fromEntries(new FormData(form));
 for(const key of Object.keys(planLabels))data[key]=data[key]==="on";
 button.disabled=true;
 try{
  await api({...data,id:"plan"});
  plan=data;
  const count=form.closest("section")?.querySelector(".count");
  if(count)count.textContent=Object.keys(planLabels).filter(key=>plan[key]).length+" / 4 已确定";
  notify("出行条件已保存");
 }catch(error){notify(error.message);}
 finally{button.disabled=false;}
});
window.addEventListener("hashchange",()=>{render(true);window.scrollTo(0,0);});
async function load(){
 main.setAttribute("aria-busy","true");
 try{
  const data=await api();
  items=data.items; plan=data.plan; ready=true;render();
 }catch(error){main.innerHTML='<div class="empty"><p>'+esc(error.message)+'</p><button type="button" id="retry">重新加载</button></div>';}
 finally{main.removeAttribute("aria-busy");}
}
render();load();
