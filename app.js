"use strict";
const $=s=>document.querySelector(s);
const data=window.HRE_DATA||{};
const items=Array.isArray(data.stories)?data.stories:[];
const base="https://nhuydinh2009-svg.github.io/Kho_tang_van_hoa_hre/";
const normalize=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/đ/g,"d").replace(/\s+/g," ").trim();
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function urlValue(value){
  const s=String(value??"").trim();if(!s)return "";
  try{const u=new URL(s,location.href);return ["http:","https:"].includes(u.protocol)||(location.protocol==="file:"&&u.protocol==="file:")?s:"";}catch{return "";}
}
// H’rê Heritage 2.4: phát tệp trực tiếp hoặc mở/nhúng theo nền tảng.
const player=HREMedia.player;
function articleCard(m){
  const img=urlValue(m.image);
  const isExternal=m.kind==="article";
  const source=[m.sourceName,m.author,m.date].filter(Boolean).join(" · ");
  return '<article class="media-card article-card">'+(img?'<img class="article-cover" loading="lazy" src="'+safe(img)+'" alt="">':"")+
    '<span class="media-label">'+(isExternal?"BÀI VIẾT LIÊN KẾT":"BÀI VIẾT")+'</span><h3>'+safe(m.title)+'</h3>'+
    (source?'<p class="article-source">'+safe(source)+'</p>':"")+'<p class="article-summary">'+safe(m.description)+'</p>'+
    (!isExternal&&m.body?'<details><summary>Đọc toàn bộ bài viết</summary><div class="article-body">'+safe(m.body)+'</div></details>':"")+
    (m.url?player(m.url,"article",m.title):"")+'<p class="media-credit">'+safe(m.credit)+'</p></article>';
}
function songType(x){
  const n=normalize(x.songType||x.genre||"");if(["ka leu","ka-leu","kaleu"].includes(n))return "ka-leu";if(["ka choi","ka-choi","kachoi"].includes(n))return "ka-choi";return "other";
}
function category(x){return x.type==="song"?({"ka-leu":"Ka lêu","ka-choi":"Ka choi","other":"Dân ca"}[songType(x)]):x.type==="legend"?"Truyền thuyết":"Truyện cổ";}
function matches(x,q){return normalize([x.title,x.summary,x.narrator,x.location,x.source,x.songType,x.vi,x.hre].join(" ")).includes(normalize(q));}
function gallery(x){return (Array.isArray(x.gallery)?x.gallery:[]).map(g=>typeof g==="string"?{src:g,caption:""}:g||{}).filter(g=>urlValue(g.src||g.url)).map(g=>({src:urlValue(g.src||g.url),caption:g.caption||""}));}
let active=null,lang="vi",lastFocus=null,priorHash="",shareUrl="";
function card(x){const img=urlValue(x.image)||gallery(x)[0]?.src||"";return '<article class="content-card" tabindex="0" role="button" data-id="'+safe(x.id)+'" aria-label="Mở '+safe(x.title)+'"><div class="card-art">'+(img?'<img loading="lazy" src="'+safe(img)+'" alt="">':'<span class="art-symbol">'+(x.type==="song"?"♫":x.type==="legend"?"◇":"❧")+'</span>')+'<span class="card-type">'+category(x)+'</span></div><div class="card-info"><h3>'+safe(x.title)+'</h3><p>'+safe(x.summary||"Mở để xem nội dung tư liệu.")+'</p><div class="card-foot"><span>'+safe(x.location||"Chưa bổ sung địa phương")+'</span><b>XEM TƯ LIỆU ↗</b></div></div></article>';}
function renderGrid(grid,empty,list,message){$(grid).innerHTML=list.map(card).join("");$(empty).textContent=message;$(empty).hidden=!!list.length;$(grid).querySelectorAll(".content-card").forEach(c=>{const open=()=>openDetail(items.find(x=>String(x.id)===c.dataset.id));c.onclick=open;c.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();open();}};});}
function renderStories(){const c=$("#categoryFilter").value,q=$("#searchInput").value;renderGrid("#storyGrid","#emptyState",items.filter(x=>x.type!=="song"&&(c==="all"||x.type===c)&&matches(x,q)),!window.HRE_DATA?"Không tải được dữ liệu. Kiểm tra tệp data.js.":"Chưa có truyện phù hợp.");}
// 2.5: bìa cho từng làn điệu, ảnh mặc định và phát bản thu trực tiếp trên thẻ.
const songCovers={"ka-leu":"dan-ca-ka-leu.jpg","ka-choi":"dan-ca-ka-choi.jpg","other":"dan-ca-bia.jpg"};
function songArt(x){const personal=urlValue(x.image)||gallery(x)[0]?.src||"";return {src:personal||songCovers[songType(x)],fallback:songCovers[songType(x)],isDefault:!personal};}
function songCard(x){
  const art=songArt(x), audio=HREMedia.storyMedia(x).find(a=>a.kind==="audio"), meta=[x.narrator&&"Nghệ nhân / người trình bày: "+x.narrator,x.location&&"Địa phương: "+x.location].filter(Boolean);
  return '<article class="content-card song-card"><div class="card-art song-card-art"><img class="song-card-img" loading="lazy" src="'+safe(art.src)+'" data-fallback="'+safe(art.fallback)+'" alt=""><span class="card-type">'+safe(category(x))+'</span><span class="song-cover-label"'+(art.isDefault?"":" hidden")+'>Ảnh minh họa AI</span></div><div class="card-info"><h3>'+safe(x.title||"Dân ca H’rê")+'</h3>'+(meta.length?'<p class="song-meta">'+meta.map(m=>safe(m)).join("<br>")+'</p>':"")+'<p class="song-summary">'+safe(x.summary||"Mở để xem thông tin tư liệu.")+'</p>'+(audio?'<div class="song-inline-player">'+player(audio.url,"audio",audio.title||x.title,audio.mode)+'</div>':'<p class="song-not-available">Chưa có bản thu âm trực tiếp.</p>')+'<button type="button" class="song-open" data-id="'+safe(x.id)+'">Xem toàn bộ tư liệu <span aria-hidden="true">↗</span></button></div></article>';
}
function renderSongs(){
  const c=$("#songFilter").value,q=$("#songSearch").value,songs=items.filter(x=>x.type==="song");
  const list=songs.filter(x=>(c==="all"||songType(x)===c)&&matches(x,q));
  $("#kaLeuCount").textContent=songs.filter(x=>songType(x)==="ka-leu").length+" tư liệu";
  $("#kaChoiCount").textContent=songs.filter(x=>songType(x)==="ka-choi").length+" tư liệu";
  $("#songResultsTitle").textContent=c==="all"?"Kho bản thu":c==="ka-leu"?"Tư liệu Ka lêu":c==="ka-choi"?"Tư liệu Ka choi":"Dân ca khác / chưa phân loại";
  $("#songResultCount").textContent=list.length+" tư liệu";
  document.querySelectorAll("[data-song-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.songFilter===c)));
  $("#songGrid").innerHTML=list.map(songCard).join("");
  $("#songEmpty").hidden=!!list.length;
  $("#songEmpty").textContent=q.trim()?"Không tìm thấy tư liệu phù hợp.": "Chưa có tư liệu trong mục này. Kho tư liệu sẽ được bổ sung.";
  $("#songGrid").querySelectorAll(".song-open").forEach(b=>b.onclick=()=>openDetail(items.find(x=>String(x.id)===b.dataset.id)));
  $("#songGrid").querySelectorAll(".song-card-img").forEach(img=>{img.onerror=()=>{const fallback=img.dataset.fallback;if(!img.src.endsWith("/"+fallback)){img.src=fallback;const label=img.parentElement.querySelector(".song-cover-label");if(label)label.hidden=false;}else img.hidden=true;};});
  HREMedia.bind($("#songGrid"));
}
function renderOther(){
  const all=Array.isArray(data.media)?data.media:[];
  const media=all.filter(m=>!["article","article-local"].includes(m.kind)&&String(m.url??"").trim());
  const articles=all.filter(m=>["article","article-local"].includes(m.kind));
  $("#mediaGrid").innerHTML=media.map(m=>'<article class="media-card"><span class="media-label">'+(m.kind==="audio"?"ÂM THANH":"VIDEO")+'</span><h3>'+safe(m.title)+'</h3><p>'+safe(m.description)+'</p>'+player(m.url,m.kind,m.title,m.mode)+'<p class="media-credit">'+safe([HREMedia.originLabel(m.origin),m.credit].filter(Boolean).join(" · "))+'</p></article>').join("");
  $("#mediaEmpty").hidden=!!media.length;
  $("#articleGrid").innerHTML=articles.map(articleCard).join("");
  $("#articleEmpty").hidden=!!articles.length;
  HREMedia.bind($("#mediaGrid"));
  $("#topicGrid").innerHTML=(data.topics||[]).map(t=>'<article class="topic-card"><span>'+safe(t.icon||"✧")+'</span><h3>'+safe(t.title)+'</h3><p>'+safe(t.description)+'</p></article>').join("");
  renderArchives();
}

// 2.6: kho thư mục thu gọn; chỉ tạo trình phát và ảnh khi mở bài.
const ARCHIVES={
  artisanPosts:{folders:["Hồ sơ nghệ nhân","Phỏng vấn & lời kể","Hình ảnh tư liệu","Âm thanh & video"],root:"#artisanFolders",panel:"#artisanPanel"},
  studentPosts:{folders:["Bài viết & nghiên cứu","Phỏng vấn & sưu tầm","Tranh ảnh & sáng tạo","Âm thanh & video"],root:"#studentFolders",panel:"#studentPanel"}
};
function archiveCollections(key){
  const cfg=ARCHIVES[key], folders=new Map(cfg.folders.map(name=>[name,[]]));
  if(key==="artisanPosts"){
    for(const x of Array.isArray(data.artisans)?data.artisans:[]){
      if(!x?.name||normalize(x.name).startsWith("bo sung"))continue;
      folders.get("Hồ sơ nghệ nhân").push({...x,title:x.name,author:x.role,location:x.place,body:x.note,legacy:true});
    }
  }
  for(const x of Array.isArray(data[key])?data[key]:[]){
    if(!x?.title)continue;
    const name=String(x.folder||"").trim()||cfg.folders[0];
    const canonical=[...folders.keys()].find(n=>normalize(n)===normalize(name))||name;
    if(!folders.has(canonical))folders.set(canonical,[]);
    folders.get(canonical).push(x);
  }
  return folders;
}
function profilePortrait(x){return urlValue(x.portrait??(x.legacy?x.image:""));}
function profileLinks(x){return (Array.isArray(x.articleLinks)?x.articleLinks:[]).map(v=>typeof v==="string"?{url:v,title:""}:v||{}).filter(v=>/^https?:\/\//i.test(String(v.url||""))&&HREMedia.url(v.url,true));}
function archiveBody(x){
  const images=gallery(x), media=HREMedia.storyMedia(x);
  const link=HREMedia.url(x.url,true);
  const layout=storyLayout(x.body||"",images);
  const portrait=profilePortrait(x),links=profileLinks(x);
  return (portrait?'<figure style="max-width:240px;margin:0 0 18px"><a href="'+safe(portrait)+'" target="_blank" rel="noopener noreferrer"><img src="'+safe(portrait)+'" alt="Ảnh chân dung '+safe(x.title||'nghệ nhân')+'" loading="lazy" style="display:block;max-width:100%;max-height:300px;object-fit:contain;border-radius:8px"></a><figcaption style="font-size:13px;margin-top:6px">'+safe(x.title||'Ảnh chân dung')+'</figcaption></figure>':'')+
    (x.summary?'<p class="archive-summary">'+safe(x.summary)+'</p>':'')+
    (x.body?'<div class="archive-body">'+layout.html+'</div>':'')+
    (layout.remaining.length?'<div class="gallery-grid archive-gallery">'+layout.remaining.map(({g,i})=>figureMarkup(g,i)).join("")+'</div>':'')+
    media.map(a=>'<section class="archive-media"><h4>'+safe(a.title||(a.kind==="audio"?"Bản thu âm":"Video"))+'</h4>'+player(a.url,a.kind,a.title||x.title,a.mode)+'<p class="media-credit">'+safe([HREMedia.originLabel(a.origin),a.source].filter(Boolean).join(" · "))+'</p></section>').join("")+
    (link?player(link,"article",x.title):'')+
    (links.length?'<section style="margin:20px 0"><h4>Bài viết liên quan</h4><ul style="padding-left:22px;line-height:1.9">'+links.map(a=>'<li><a href="'+safe(a.url)+'" target="_blank" rel="noopener noreferrer" style="color:#244b38;overflow-wrap:anywhere">'+safe(a.title||a.url)+' ↗</a></li>').join('')+'</ul></section>':'')+
    (x.source?'<p class="archive-source">Nguồn / quyền sử dụng: '+safe(x.source)+'</p>':'')||
    '<p>Đang bổ sung nội dung.</p>';
}
function renderArchive(key){
  const cfg=ARCHIVES[key],root=$(cfg.root),panel=$(cfg.panel),folders=archiveCollections(key);
  root.replaceChildren();panel.replaceChildren();panel.hidden=true;
  let current=null;
  const closePanel=()=>{panel.replaceChildren();panel.hidden=true;current=null;root.querySelectorAll("button").forEach(b=>b.setAttribute("aria-expanded","false"));};
  for(const [name,entries] of folders){
    const b=document.createElement("button");b.type="button";b.className="archive-folder";
    b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls",panel.id);
    b.innerHTML='<span class="folder-icon" aria-hidden="true"></span><span class="folder-info"><strong>'+safe(name)+'</strong><small>'+entries.length+' tư liệu</small></span><span class="folder-chevron" aria-hidden="true">›</span>';
    b.onclick=()=>{
      if(current===name){closePanel();return;}
      closePanel();current=name;b.setAttribute("aria-expanded","true");panel.hidden=false;
      const heading=document.createElement("div");heading.className="archive-panel-heading";
      heading.innerHTML='<h3>'+safe(name)+'</h3>';
      const close=document.createElement("button");close.type="button";close.className="archive-close";close.textContent="Thu gọn ↑";close.onclick=()=>{closePanel();b.focus();};
      heading.append(close);panel.append(heading);
      if(!entries.length){const empty=document.createElement("p");empty.className="archive-empty";empty.textContent="Chưa có tư liệu trong thư mục này.";panel.append(empty);return;}
      for(const x of entries){
        const d=document.createElement("details");d.className="archive-entry";
        const meta=[x.author,x.location,x.date].filter(Boolean).join(" · ");
        const kinds=[x.body||x.summary||x.url||profileLinks(x).length?"Bài viết":"",gallery(x).length||profilePortrait(x)?"Ảnh":"",HREMedia.storyMedia(x).some(a=>a.kind==="audio")?"Âm thanh":"",HREMedia.storyMedia(x).some(a=>a.kind==="video")?"Video":""].filter(Boolean);
        d.innerHTML='<summary>'+(profilePortrait(x)?'<img src="'+safe(profilePortrait(x))+'" alt="" loading="lazy" style="width:52px;height:64px;flex:0 0 52px;object-fit:cover;border-radius:6px">':'')+'<span><strong>'+safe(x.title)+'</strong>'+(meta?'<small>'+safe(meta)+'</small>':'')+'</span><small class="archive-kinds">'+safe(kinds.join(" · "))+'</small></summary><div class="archive-entry-content"></div>';
        d.addEventListener("toggle",()=>{
          const body=d.querySelector(".archive-entry-content");
          if(!d.open){body.replaceChildren();return;}
          panel.querySelectorAll(".archive-entry[open]").forEach(other=>{if(other!==d){other.open=false;other.querySelector(".archive-entry-content").replaceChildren();}});
          body.innerHTML=archiveBody(x);HREMedia.bind(body);
        });
        panel.append(d);
      }
    };
    root.append(b);
  }
}
function renderArchives(){Object.keys(ARCHIVES).forEach(renderArchive);}

// H're Heritage 2.1: [[anh:1]] refers to the first image in the gallery.
// Unplaced illustrations remain in the gallery; legacy entries are unchanged.
function figureMarkup(g,i){
  return '<figure><a href="'+safe(g.src)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+safe(g.src)+'" alt="'+safe(g.caption||"Tranh minh họa "+(i+1))+'"></a>'+(g.caption?'<figcaption>'+safe(g.caption)+'</figcaption>':"")+'</figure>';
}
function storyLayout(text,images){
  const used=new Set();
  const html=String(text??"").split(/(\[\[anh:\s*\d+\s*\]\])/gi).map(part=>{
    const m=part.match(/^\[\[anh:\s*(\d+)\s*\]\]$/i);
    if(!m)return safe(part);
    const i=Number(m[1])-1;
    if(!images[i])return '<span class="source-note">[Chưa có tranh minh họa '+safe(m[1])+']</span>';
    used.add(i);
    return '<div class="gallery-grid" style="grid-template-columns:minmax(0,1fr);white-space:normal;margin:20px auto;max-width:640px">'+figureMarkup(images[i],i)+'</div>';
  }).join("");
  return {html,remaining:images.map((g,i)=>({g,i})).filter(({i})=>!used.has(i))};
}
// Đọc tiếng Việt bằng giọng tổng hợp có sẵn của trình duyệt (không tạo bản ghi âm).
const canSpeak=typeof window.speechSynthesis!=="undefined"&&typeof window.SpeechSynthesisUtterance==="function";
let speechRun=0,speechChunks=[],speechIndex=0,speechState="idle",speechUtterance=null;
function cleanSpeechText(value){return String(value??"").replace(/\[\[anh:\s*\d+\s*\]\]/gi," ").replace(/\s+/g," ").trim();}
function chunkSpeech(value,max=180){
  const words=cleanSpeechText(value).split(" ").filter(Boolean),chunks=[];let line="";
  for(const word of words){if(line&&line.length+word.length+1>max){chunks.push(line);line="";}line+=(line?" ":"")+word;if(/[.!?;…]$/.test(word)&&line.length>=65){chunks.push(line);line="";}}
  if(line)chunks.push(line);return chunks;
}
function speechStatus(text){const el=$("#speechStatus");if(el)el.textContent=text;}
function speechButtons(){
  const play=$("#speechPlay"),pause=$("#speechPause"),stop=$("#speechStop");
  if(!play)return;
  const enabled=canSpeak&&lang==="vi"&&!!cleanSpeechText(active?.vi||active?.summary);
  play.disabled=!enabled||speechState==="playing";play.textContent=speechState==="paused"?"▶ Tiếp tục":"▶ Đọc truyện";
  pause.disabled=!enabled||speechState!=="playing";stop.disabled=speechState==="idle";
}
function stopSpeech(message=""){
  speechRun++;speechState="idle";speechChunks=[];speechIndex=0;speechUtterance=null;
  if(canSpeak)window.speechSynthesis.cancel();
  speechButtons();if(message)speechStatus(message);
}
function speakNext(token){
  if(token!==speechRun||speechState!=="playing")return;
  if(speechIndex>=speechChunks.length){speechState="idle";speechUtterance=null;speechStatus("Đã đọc hết truyện.");speechButtons();return;}
  const u=new window.SpeechSynthesisUtterance(speechChunks[speechIndex]);
  u.lang="vi-VN";u.rate=Number($("#speechRate")?.value||1);
  const synth=window.speechSynthesis,voices=synth.getVoices();
  const voice=voices.find(v=>/^vi[-_]/i.test(v.lang)&&v.localService)||voices.find(v=>/^vi(?:[-_]|$)/i.test(v.lang));
  if(voice)u.voice=voice;
  speechUtterance=u;
  u.onend=()=>{if(token!==speechRun)return;speechIndex++;speechUtterance=null;speakNext(token);};
  u.onerror=e=>{if(token!==speechRun)return;stopSpeech("Chưa đọc được. Kiểm tra giọng tiếng Việt trên trình duyệt hoặc thiết bị.");};
  speechStatus("Đang đọc · đoạn "+(speechIndex+1)+"/"+speechChunks.length);synth.speak(u);
}
function startSpeech(){
  if(!canSpeak||!active||lang!=="vi")return;
  if(speechState==="paused"){speechState="playing";window.speechSynthesis.resume();speechButtons();if(!speechUtterance)speakNext(speechRun);else speechStatus("Đang đọc tiếp.");return;}
  stopSpeech();
  document.querySelectorAll("#modalMedia audio,#modalMedia video").forEach(el=>{if(!el.paused)el.pause();});
  speechChunks=chunkSpeech(active.vi||active.summary||"");
  if(!speechChunks.length){speechStatus("Chưa có nội dung để đọc.");return;}
  speechState="playing";speechButtons();speakNext(speechRun);
}
function pauseSpeech(){
  if(speechState!=="playing"||!canSpeak)return;
  speechState="paused";window.speechSynthesis.pause();speechStatus("Đã tạm dừng.");speechButtons();
}
function mountSpeech(){
  let panel=$("#speechPanel");
  if(!panel){
    panel=document.createElement("div");panel.id="speechPanel";
    panel.style.cssText="background:#f1ecdf;border:1px solid #e8e0d0;border-radius:6px;margin:12px 0 20px;padding:14px";
    panel.innerHTML='<strong style="display:block;color:#244b38;margin-bottom:8px">Nghe đọc truyện · giọng tổng hợp</strong><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><button type="button" class="small-button" id="speechPlay">▶ Đọc truyện</button><button type="button" class="small-button" id="speechPause">Ⅱ Tạm dừng</button><button type="button" class="small-button" id="speechStop">■ Dừng</button><label for="speechRate" style="font-size:12px">Tốc độ</label><select id="speechRate" style="padding:7px;border:1px solid #cfc3a9;background:#fff;color:#244b38;font:inherit;font-size:12px"><option value="0.8">Chậm (0,8×)</option><option value="1" selected>Bình thường (1×)</option><option value="1.2">Nhanh (1,2×)</option></select></div><p id="speechStatus" role="status" aria-live="polite" style="font-size:11px;color:#665f4d;margin:8px 0 0"></p>';
    $("#modalBody").before(panel);
    $("#speechPlay").onclick=startSpeech;$("#speechPause").onclick=pauseSpeech;$("#speechStop").onclick=()=>stopSpeech("Đã dừng. Nhấn Đọc truyện để nghe từ đầu.");
  }
  panel.hidden=lang!=="vi";
  if(!canSpeak)speechStatus("Trình duyệt này không hỗ trợ đọc thành tiếng. Có thể sử dụng bản thu âm nếu đã được bổ sung.");
  else speechStatus("Đọc tiếng Việt bằng giọng tổng hợp của trình duyệt. Tùy thiết bị, chất lượng giọng có thể khác nhau.");
  speechButtons();
}
function renderBody(){
  if(!active)return;
  mountSpeech();
  const text=lang==="hre"?(active.hre||"Chưa có nguyên bản tiếng H’rê được xác minh."):(active.vi||active.summary||"Chưa có nội dung tiếng Việt.");
  const layout=storyLayout(text,gallery(active));
  $("#modalBody").innerHTML=layout.html;
  $("#gallerySection").hidden=!layout.remaining.length;
  $("#galleryGrid").innerHTML=layout.remaining.map(({g,i})=>figureMarkup(g,i)).join("");
}
function makeShare(id){const u=new URL(location.protocol==="file:"?base:location.href);u.search="";u.hash="item="+encodeURIComponent(id);return u.href;}
function openDetail(x,fromHash=false){
  if(!x)return;document.querySelectorAll("#songGrid audio,#songGrid video").forEach(el=>{if(!el.paused)el.pause();});stopSpeech();const already=$("#detailModal").classList.contains("open");
  if(!already){lastFocus=document.activeElement;priorHash=fromHash?(x.type==="song"?"#songArchive":"#stories"):location.hash;}
  active=x;lang="vi";
  $("#modalCategory").textContent=category(x);$("#modalTitle").textContent=x.title||"Tư liệu";
  $("#modalMeta").textContent=[x.narrator&&"Người kể / trình bày: "+x.narrator,x.location&&"Địa phương: "+x.location].filter(Boolean).join(" · ");
  document.querySelectorAll(".language-tabs button").forEach(b=>{b.classList.toggle("active",b.dataset.lang==="vi");b.setAttribute("aria-pressed",String(b.dataset.lang==="vi"));});renderBody();
  const attachments=HREMedia.storyMedia(x);
  $("#modalMedia").innerHTML=attachments.length?'<h3>Âm thanh và video liên quan</h3>'+attachments.map(a=>'<section class="story-attachment"><h4>'+safe(a.title||(a.kind==="audio"?"Bản thu âm":"Video"))+'</h4>'+player(a.url,a.kind,a.title||x.title,a.mode)+'<p class="media-credit">'+safe([HREMedia.originLabel(a.origin),a.source].filter(Boolean).join(" · "))+'</p></section>').join(""):"";
  HREMedia.bind($("#modalMedia"));
  $("#modalSource").textContent="Nguồn tư liệu: "+(x.source||"Chưa bổ sung.");
  $("#detailModal").classList.add("open");$("#detailModal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$("#detailModal").scrollTop=0;$("#modalClose").focus();
  shareUrl=makeShare(x.id);if(!fromHash)history.replaceState(null,"","#item="+encodeURIComponent(x.id));
  $("#qrcode").innerHTML="";$("#printQr").disabled=true;
  try{if(!window.QRCode)throw Error("QR");new QRCode($("#qrcode"),{text:shareUrl,width:116,height:116,colorDark:"#244b38",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});$("#printQr").disabled=false;$("#qrStatus").textContent="Quét mã QR để mở trực tiếp tư liệu.";}catch{$("#qrcode").textContent="QR chưa tải";$("#qrStatus").textContent="Có thể sao chép liên kết để chia sẻ.";}
}
function closeModal(update=true){if(!active)return;stopSpeech();$("#modalMedia").innerHTML="";$("#detailModal").classList.remove("open");$("#detailModal").setAttribute("aria-hidden","true");document.body.style.overflow="";active=null;if(update)history.replaceState(null,"",location.pathname+location.search+(priorHash||""));if(lastFocus?.focus)lastFocus.focus();}
function hashOpen(){const h=location.hash;if(h.startsWith("#item=")){try{const id=decodeURIComponent(h.slice(6));const x=items.find(x=>String(x.id)===id);if(x)openDetail(x,true);}catch{}}else if(active)closeModal(false);}
$("#searchInput").oninput=renderStories;$("#categoryFilter").onchange=renderStories;$("#songSearch").oninput=renderSongs;$("#songFilter").onchange=renderSongs;
document.querySelectorAll("[data-song-filter]").forEach(b=>b.onclick=()=>{$("#songFilter").value=b.dataset.songFilter;renderSongs();$("#songResults").scrollIntoView({behavior:"smooth",block:"start"});});
$("#menuToggle").onclick=()=>{const b=$("#mainNav").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(b));};$("#mainNav").querySelectorAll("a").forEach(a=>a.onclick=()=>{$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false");});
$("#modalClose").onclick=()=>closeModal();$("#detailModal").onclick=e=>{if(e.target.dataset.close)closeModal();};
document.querySelectorAll(".language-tabs button").forEach(b=>b.onclick=()=>{stopSpeech();lang=b.dataset.lang;document.querySelectorAll(".language-tabs button").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b));});renderBody();});
document.addEventListener("keydown",e=>{if(!active)return;if(e.key==="Escape"){e.preventDefault();closeModal();}if(e.key==="Tab"){const a=[...$("#detailModal").querySelectorAll("button:not(:disabled),a[href],audio,video,iframe")].filter(x=>x.getClientRects().length);if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus();}}});
$("#copyLink").onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl);$("#qrStatus").textContent="Đã sao chép liên kết.";}catch{prompt("Sao chép liên kết:",shareUrl);}};
$("#printQr").onclick=()=>{const canvas=$("#qrcode canvas"),img=$("#qrcode img");const src=canvas?canvas.toDataURL("image/png"):img?.src;if(!src)return;const w=window.open("");if(!w){alert("Cho phép cửa sổ bật lên để in mã QR.");return;}const a=w.document.createElement("img");a.onload=()=>w.print();a.src=src;a.width=240;a.alt="QR tư liệu";w.document.title="QR H’rê Heritage";w.document.body.append(a);};
$("#year").textContent=new Date().getFullYear();$("#projectOwner").textContent=data.projectOwner||"Thông tin dự án đang cập nhật.";$("#projectEmail").textContent=data.projectEmail?"Email: "+data.projectEmail:"";
$("#modalMedia").addEventListener("play",()=>{if(speechState!=="idle")stopSpeech("Đã dừng giọng tổng hợp để phát bản thu.");},true);
window.addEventListener("pagehide",()=>stopSpeech());
renderStories();renderSongs();renderOther();hashOpen();window.addEventListener("hashchange",hashOpen);
