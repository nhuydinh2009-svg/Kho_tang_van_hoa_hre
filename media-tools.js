/* H’rê Heritage 2.4 — liên kết và phát tư liệu, dùng chung cho website và admin. */
(function(global){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const audioExt=/\.(mp3|m4a|aac|wav|ogg|oga|opus|flac)(?:[?#]|$)/i;
const videoExt=/\.(mp4|m4v|webm|ogv|mov)(?:[?#]|$)/i;
const base=()=>new URL(".",location.href);
function fixLegacy(value){
  const s=String(value??"").trim();
  // Chỉ sửa hai bí danh đã xác minh trong bản sao 2.3.
  if(/^(?:\.\/)?kaleu-01(?:\.mp3)?$/i.test(s))return "Kaleu-01.mp3";
  return s;
}
function url(value,absoluteOnly=false){
  let s=fixLegacy(value);
  if(!s||/[\u0000-\u001f]/.test(s)||s.startsWith("//")||s.includes("\\"))return "";
  if(absoluteOnly&&!/^https?:\/\//i.test(s))return "";
  try{
    const u=new URL(s,base());
    if(u.username||u.password)return "";
    if(!["http:","https:"].includes(u.protocol)&&!(location.protocol==="file:"&&u.protocol==="file:"&&!/^[a-z][a-z\d+.-]*:/i.test(s)))return "";
    return s;
  }catch{return "";}
}
function embed(value){
  const s=url(value);if(!s)return null;
  try{
    const u=new URL(s,base()),h=u.hostname,p=u.pathname;let id="";
    if(h==="drive.google.com"){
      id=p.match(/^\/file\/d\/([\w-]+)/)?.[1]||u.searchParams.get("id")||"";
      if(/^[\w-]+$/.test(id))return {kind:"drive",src:"https://drive.google.com/file/d/"+id+"/preview"};
    }
    if(["youtu.be","www.youtube.com","youtube.com","m.youtube.com","www.youtube-nocookie.com","youtube-nocookie.com"].includes(h)){
      id=h==="youtu.be"?p.split("/")[1]:u.searchParams.get("v")||p.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1]||"";
      if(/^[\w-]{11}$/.test(id))return {kind:"youtube",src:"https://www.youtube-nocookie.com/embed/"+id};
    }
    if(["facebook.com","www.facebook.com","m.facebook.com","web.facebook.com","fb.watch","www.fb.watch"].includes(h)){
      const reel=p.match(/^\/reel\/(\d+)\/?$/i),video=p.match(/(?:^|\/)videos\/(\d+)\/?$/i),watch=/^\/(?:watch|video\.php)\/?$/i.test(p)?u.searchParams.get("v"):null;
      const canonical=reel?"https://www.facebook.com/reel/"+reel[1]+"/":video?"https://www.facebook.com"+p:watch&&/^\d+$/.test(watch)?"https://www.facebook.com/watch/?v="+watch:"";
      return {kind:"facebook",portrait:!!reel,src:canonical?"https://www.facebook.com/plugins/video.php?"+new URLSearchParams({href:canonical,show_text:"false",width:reel?"360":"560"}):""};
    }
    if(["www.tiktok.com","tiktok.com","m.tiktok.com","vm.tiktok.com","vt.tiktok.com"].includes(h)){
      id=p.match(/\/video\/(\d+)/)?.[1]||p.match(/^\/player\/v1\/(\d+)/)?.[1]||"";
      return {kind:"tiktok",portrait:true,src:id?"https://www.tiktok.com/player/v1/"+id:""};
    }
    if(["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(h)){
      id=p.match(/^\/(?:video\/)?(\d+)\/?$/)?.[1]||"";
      return {kind:"vimeo",src:id?"https://player.vimeo.com/video/"+id:""};
    }
  }catch{}return null;
}
function direct(value){
  const s=url(value);if(!s)return "";
  try{const u=new URL(s,base());
    if(u.hostname==="github.com"||u.hostname==="www.github.com"){
      const m=u.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
      if(m)return "https://raw.githubusercontent.com/"+m[1]+"/"+m[2]+"/"+m[3];
    }
  }catch{}return s;
}
function classify(value,kind="video",mode="auto"){
  const original=url(value,kind==="article");
  if(!original)return {type:"invalid"};
  if(kind==="article"||mode==="link")return {type:"link",original};
  const e=embed(original);
  if(e)return {type:e.src?"embed":"link",original,...e};
  const src=direct(original);
  if(audioExt.test(src))return {type:"audio",src,original};
  if(videoExt.test(src))return {type:"video",src,original};
  if(kind==="audio")return {type:"audio",src,original};
  // Một trang báo, Google Sites hoặc liên kết rút gọn không phải tệp video.
  return {type:"link",original};
}
function player(value,kind="video",title="Tư liệu",mode="auto"){
  if(!String(value??"").trim())return "";
  const info=classify(value,kind,mode);
  if(info.type==="invalid")return '<p class="hre-player-status hre-error">Đường dẫn không hợp lệ hoặc là tệp tạm trên máy. Hãy cập nhật URL công khai.</p>';
  const link='<a class="hre-original" href="'+esc(info.original)+'" target="_blank" rel="noopener noreferrer">'+(kind==="article"?"Đọc bài viết gốc ↗":"Mở nguồn gốc ↗")+'</a>';
  if(info.type==="link")return '<div class="hre-player">'+link+(kind==="article"?"":'<p class="hre-player-status">Liên kết ngoài: mở trang nguồn để xem/nghe tư liệu.</p>')+'</div>';
  if(info.type==="embed")return '<div class="hre-player"><iframe class="'+(info.portrait?"hre-portrait":"")+'" loading="lazy" src="'+esc(info.src)+'" title="'+esc(title)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'+link+'<p class="hre-player-status">Nếu không phát được, hãy mở nguồn gốc. Quyền chia sẻ và nhúng do nền tảng quyết định.</p></div>';
  const t=info.type;
  return '<div class="hre-player"><'+t+' controls '+(t==="video"?'playsinline ':"")+'preload="metadata" src="'+esc(info.src)+'" aria-label="'+esc(title)+'"></'+t+'>'+(t==="audio"?'<label class="hre-speed">Tốc độ <select aria-label="Tốc độ phát"><option value="0.75">0,75×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select></label> ':"")+link+'<p class="hre-player-status" role="status">Nhấn phát để nghe/xem.</p></div>';
}
function bind(root){
  if(!root)return;
  root.querySelectorAll(".hre-player").forEach(panel=>{
    const av=panel.querySelector("audio,video"),msg=panel.querySelector(".hre-player-status");if(!av||av.dataset.bound)return;
    av.dataset.bound="1";
    const fail=()=>{const code=av.error?.code;msg.classList.add("hre-error");msg.textContent=code===3?"Không giải mã được tệp. Nên chuyển sang MP3 hoặc MP4 chuẩn.":"Không tải/phát được tệp. Kiểm tra tên (cả chữ hoa/thường), đuôi tệp, vị trí trên GitHub, quyền chia sẻ và codec.";};
    av.addEventListener("error",fail);
    av.addEventListener("loadedmetadata",()=>{msg.classList.remove("hre-error");msg.textContent="Đã tải thông tin tư liệu. Nhấn phát để kiểm tra âm thanh/hình ảnh.";});
    av.addEventListener("playing",()=>{msg.classList.remove("hre-error");msg.textContent="Đang phát.";});
    av.addEventListener("pause",()=>{if(!av.error)msg.textContent="Đã tạm dừng.";});
    av.addEventListener("ended",()=>{msg.textContent="Đã phát hết.";});
    av.addEventListener("play",()=>{document.querySelectorAll(".hre-player audio,.hre-player video").forEach(other=>{if(other!==av&&!other.paused)other.pause();});});
    const speed=panel.querySelector("select");if(speed)speed.onchange=()=>{av.playbackRate=Number(speed.value);};
    if(av.error)fail();
  });
}
function storyMedia(x){
  const list=[];
  for(const [kind,value,title] of [["audio",x.audio,"Bản thu âm"],["video",x.video,"Video tư liệu"]])if(value)list.push({kind,url:value,title});
  if(Array.isArray(x.attachments))for(const a of x.attachments){if(a&&typeof a==="object"&&a.url)list.push(a);}
  const seen=new Set();
  return list.map(a=>({...a,kind:a.kind==="audio"?"audio":"video",url:fixLegacy(a.url)})).filter(a=>{const k=a.kind+"|"+a.url;if(seen.has(k))return false;seen.add(k);return true;});
}
function originLabel(s){return ({original:"Tư liệu gốc",ai:"Minh họa bằng AI",reference:"Tư liệu tham khảo"})[s]||"";}
global.HREMedia={esc,url,fixLegacy,embed,classify,player,bind,storyMedia,originLabel,audioExt,videoExt};
})(window);
