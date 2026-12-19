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
function embedInfo(value){
  const s=urlValue(value);if(!s)return null;
  try{const u=new URL(s,location.href);let id="";
    if(u.hostname==="drive.google.com"){
      id=u.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1]||u.searchParams.get("id")||"";
      if(/^[\w-]+$/.test(id))return {src:"https://drive.google.com/file/d/"+id+"/preview",kind:"drive"};
    }
    if(["youtu.be","www.youtube.com","youtube.com","m.youtube.com","www.youtube-nocookie.com","youtube-nocookie.com"].includes(u.hostname)){
      id=u.hostname==="youtu.be"?u.pathname.split("/")[1]:u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1]||"";
      if(/^[\w-]{11}$/.test(id))return {src:"https://www.youtube-nocookie.com/embed/"+id,kind:"youtube"};
    }
  }catch{}return null;
}
function player(value,kind="video",title="Video tư liệu"){
  const s=urlValue(value);if(!s)return "";
  const embed=embedInfo(s), link='<a href="'+safe(s)+'" target="_blank" rel="noopener noreferrer">Mở tư liệu trong tab mới ↗</a>';
  if(embed)return '<iframe loading="lazy" src="'+safe(embed.src)+'" title="'+safe(title)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'+link+(embed.kind==="drive"?'<p class="source-note">Nếu video không phát, kiểm tra quyền chia sẻ Google Drive hoặc mở trong tab mới.</p>':"");
  if(kind==="audio")return '<audio controls preload="none" src="'+safe(s)+'"></audio>'+link;
  if(/\.(mp4|webm|ogv|mov)(?:[?#]|$)/i.test(s)||kind==="video")return '<video controls playsinline preload="metadata" src="'+safe(s)+'"></video>'+link;
  return link;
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
function renderSongs(){const c=$("#songFilter").value,q=$("#songSearch").value;renderGrid("#songGrid","#songEmpty",items.filter(x=>x.type==="song"&&(c==="all"||songType(x)===c)&&matches(x,q)),"Chưa có tư liệu dân ca phù hợp. Tư liệu mới sẽ được bổ sung sau khi xác minh.");}
function renderOther(){
  const media=(data.media||[]).filter(m=>urlValue(m.url));
  $("#mediaGrid").innerHTML=media.map(m=>'<article class="media-card"><span class="media-label">'+(m.kind==="audio"?"AUDIO":"VIDEO")+'</span><h3>'+safe(m.title)+'</h3><p>'+safe(m.description)+'</p>'+player(m.url,m.kind,m.title)+'<p class="media-label">'+safe(m.credit)+'</p></article>').join("");
  $("#mediaEmpty").hidden=!!media.length;
  $("#topicGrid").innerHTML=(data.topics||[]).map(t=>'<article class="topic-card"><span>'+safe(t.icon||"✧")+'</span><h3>'+safe(t.title)+'</h3><p>'+safe(t.description)+'</p></article>').join("");
  const artisans=(data.artisans||[]).filter(a=>a.name&&!normalize(a.name).startsWith("bo sung"));
  $("#artisanGrid").innerHTML=artisans.map(a=>'<article class="artisan-card"><div class="artisan-avatar">✺</div><div><h3>'+safe(a.name)+'</h3><p>'+safe(a.role)+' · '+safe(a.place)+'</p><p>'+safe(a.note)+'</p></div></article>').join("");
  $("#artisanEmpty").hidden=!!artisans.length;
}
function renderBody(){if(active)$("#modalBody").textContent=lang==="hre"?(active.hre||"Chưa có nguyên bản tiếng H’rê được xác minh."):(active.vi||active.summary||"Chưa có nội dung tiếng Việt.");}
function makeShare(id){const u=new URL(location.protocol==="file:"?base:location.href);u.search="";u.hash="item="+encodeURIComponent(id);return u.href;}
function openDetail(x,fromHash=false){
  if(!x)return;const already=$("#detailModal").classList.contains("open");
  if(!already){lastFocus=document.activeElement;priorHash=fromHash?(x.type==="song"?"#songArchive":"#stories"):location.hash;}
  active=x;lang="vi";
  $("#modalCategory").textContent=category(x);$("#modalTitle").textContent=x.title||"Tư liệu";
  $("#modalMeta").textContent=[x.narrator&&"Người kể / trình bày: "+x.narrator,x.location&&"Địa phương: "+x.location].filter(Boolean).join(" · ");
  document.querySelectorAll(".language-tabs button").forEach(b=>{b.classList.toggle("active",b.dataset.lang==="vi");b.setAttribute("aria-pressed",String(b.dataset.lang==="vi"));});renderBody();
  const images=gallery(x);$("#gallerySection").hidden=!images.length;
  $("#galleryGrid").innerHTML=images.map((g,i)=>'<figure><a href="'+safe(g.src)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+safe(g.src)+'" alt="'+safe(g.caption||"Tranh minh họa "+(i+1))+'"></a>'+(g.caption?'<figcaption>'+safe(g.caption)+'</figcaption>':"")+'</figure>').join("");
  $("#modalMedia").innerHTML=(x.audio?'<h3>Nghe bản thu</h3>'+player(x.audio,"audio",x.title):"")+(x.video?'<h3>Xem video</h3>'+player(x.video,"video",x.title):"");
  $("#modalSource").textContent="Nguồn tư liệu: "+(x.source||"Chưa bổ sung.");
  $("#detailModal").classList.add("open");$("#detailModal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$("#detailModal").scrollTop=0;$("#modalClose").focus();
  shareUrl=makeShare(x.id);if(!fromHash)history.replaceState(null,"","#item="+encodeURIComponent(x.id));
  $("#qrcode").innerHTML="";$("#printQr").disabled=true;
  try{if(!window.QRCode)throw Error("QR");new QRCode($("#qrcode"),{text:shareUrl,width:116,height:116,colorDark:"#244b38",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});$("#printQr").disabled=false;$("#qrStatus").textContent="Quét mã QR để mở trực tiếp tư liệu.";}catch{$("#qrcode").textContent="QR chưa tải";$("#qrStatus").textContent="Có thể sao chép liên kết để chia sẻ.";}
}
function closeModal(update=true){if(!active)return;$("#modalMedia").innerHTML="";$("#detailModal").classList.remove("open");$("#detailModal").setAttribute("aria-hidden","true");document.body.style.overflow="";active=null;if(update)history.replaceState(null,"",location.pathname+location.search+(priorHash||""));if(lastFocus?.focus)lastFocus.focus();}
function hashOpen(){const h=location.hash;if(h.startsWith("#item=")){try{const id=decodeURIComponent(h.slice(6));const x=items.find(x=>String(x.id)===id);if(x)openDetail(x,true);}catch{}}else if(active)closeModal(false);}
$("#searchInput").oninput=renderStories;$("#categoryFilter").onchange=renderStories;$("#songSearch").oninput=renderSongs;$("#songFilter").onchange=renderSongs;
$("#menuToggle").onclick=()=>{const b=$("#mainNav").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(b));};$("#mainNav").querySelectorAll("a").forEach(a=>a.onclick=()=>{$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false");});
$("#modalClose").onclick=()=>closeModal();$("#detailModal").onclick=e=>{if(e.target.dataset.close)closeModal();};
document.querySelectorAll(".language-tabs button").forEach(b=>b.onclick=()=>{lang=b.dataset.lang;document.querySelectorAll(".language-tabs button").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b));});renderBody();});
document.addEventListener("keydown",e=>{if(!active)return;if(e.key==="Escape"){e.preventDefault();closeModal();}if(e.key==="Tab"){const a=[...$("#detailModal").querySelectorAll("button:not(:disabled),a[href],audio,video,iframe")].filter(x=>x.getClientRects().length);if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus();}}});
$("#copyLink").onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl);$("#qrStatus").textContent="Đã sao chép liên kết.";}catch{prompt("Sao chép liên kết:",shareUrl);}};
$("#printQr").onclick=()=>{const canvas=$("#qrcode canvas"),img=$("#qrcode img");const src=canvas?canvas.toDataURL("image/png"):img?.src;if(!src)return;const w=window.open("");if(!w){alert("Cho phép cửa sổ bật lên để in mã QR.");return;}const a=w.document.createElement("img");a.onload=()=>w.print();a.src=src;a.width=240;a.alt="QR tư liệu";w.document.title="QR H’rê Heritage";w.document.body.append(a);};
$("#year").textContent=new Date().getFullYear();$("#projectOwner").textContent=data.projectOwner||"Thông tin dự án đang cập nhật.";$("#projectEmail").textContent=data.projectEmail?"Email: "+data.projectEmail:"";
renderStories();renderSongs();renderOther();hashOpen();window.addEventListener("hashchange",hashOpen);
