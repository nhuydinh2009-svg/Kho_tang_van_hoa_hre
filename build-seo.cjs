/* H're Heritage 2.8.2 — build-only SEO enhancement, Node.js 20+; no dependencies. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(process.argv[2] || '.');
const OUT = path.resolve(process.argv[3] || '_site');
const BASE = 'https://nhuydinh2009-svg.github.io/Kho_tang_van_hoa_hre/';
const MOBILE_LINK = '<link rel="stylesheet" href="'+BASE+'mobile.css?v=2.8">';
const NAME = "Kho tàng văn hóa H’rê – H’rê Heritage";
const DESC = 'Kho tư liệu văn hóa H’rê tại Quảng Ngãi: truyện cổ, dân ca Ka lêu, Ka choi, lời kể nghệ nhân, hình ảnh và sản phẩm học sinh.';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt = v => String(v ?? '').trim();
const flat = v => txt(v).replace(/\[\[anh:\s*\d+\s*\]\]/gi,' ').replace(/\s+/g,' ').trim();
const shorten = (v,n=155) => { const s=flat(v); return s.length>n?s.slice(0,n-1).trimEnd()+'…':s; };
function write(rel, value){const dest=path.join(OUT,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,value,'utf8');}
function read(rel){return fs.readFileSync(path.join(ROOT,rel),'utf8');}
function absolute(v){
  const s=txt(v); if(!s) return '';
  try {const u=new URL(s,BASE); return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}
}
function existsPublic(u){
  if(!u.startsWith(BASE))return true;
  try{const rel=decodeURIComponent(new URL(u).pathname.slice(new URL(BASE).pathname.length));return fs.existsSync(path.join(ROOT,rel));}catch{return false;}
}
function gallery(item){
  return (Array.isArray(item.gallery)?item.gallery:[]).map(g=>typeof g==='string'?{src:g}:g||{}).map(g=>({src:absolute(g.src||g.url),caption:txt(g.caption)})).filter(g=>g.src);
}
function figure(g,i){return '<figure><a href="'+esc(g.src)+'"><img loading="lazy" decoding="async" src="'+esc(g.src)+'" alt="'+esc(g.caption||'Tranh minh họa '+(i+1))+'"></a>'+(g.caption?'<figcaption>'+esc(g.caption)+'</figcaption>':'')+'</figure>';}
function paragraphs(v){return txt(v).split(/\n\s*\n/).filter(Boolean).map(p=>'<p>'+esc(p).replace(/\r?\n/g,'<br>')+'</p>').join('');}
function storyText(v,images){
  const used=new Set();
  const html=txt(v).split(/(\[\[anh:\s*\d+\s*\]\])/gi).map(part=>{
    const m=part.match(/^\[\[anh:\s*(\d+)\s*\]\]$/i); if(!m)return paragraphs(part);
    const i=Number(m[1])-1; if(!images[i])return '';used.add(i);return figure(images[i],i);
  }).join('');
  return {html,remaining:images.map((g,i)=>({g,i})).filter(({i})=>!used.has(i))};
}
function detailMedia(x){
  const entries=[{kind:'audio',url:x.audio,title:'Bản thu âm'},{kind:'video',url:x.video,title:'Video'},...(Array.isArray(x.attachments)?x.attachments:[])];
  return entries.map(a=>{
    if(!a)return '';const u=absolute(a.url);if(!u)return '';
    const kind=a.kind==='audio'?'audio':'video', direct=(kind==='audio'?/\.(mp3|m4a|wav|ogg|aac|flac)$/i:/\.(mp4|webm|ogv)$/i).test(new URL(u).pathname);
    const player=direct&&a.mode!=='link'?'<'+kind+' controls preload="none" src="'+esc(u)+'"></'+kind+'>':'';
    return '<section class="detail-media"><h3>'+esc(a.title||(kind==='audio'?'Bản thu âm':'Video'))+'</h3>'+player+'<p><a href="'+esc(u)+'" rel="noopener noreferrer">Mở tư liệu gốc</a></p>'+((a.source||a.origin)?'<p class="credit">'+esc([a.source,a.origin].filter(Boolean).join(' · '))+'</p>':'')+'</section>';
  }).join('');
}
const cleanId=id=>/^[A-Za-z0-9_-]+$/.test(id)&&id.length<=100?id:'id-'+Buffer.from(id).toString('base64url');
function category(x){if(x.type==='song')return x.songType==='ka-leu'?'Dân ca Ka lêu':x.songType==='ka-choi'?'Dân ca Ka choi':'Dân ca H’rê';return x.type==='legend'?'Truyền thuyết H’rê':'Truyện cổ H’rê';}
function tags({title,description,url,image,type='website'}){
  const pair=(k,v)=>'<meta property="'+k+'" content="'+esc(v)+'">';
  return ['<title>'+esc(title)+'</title>','<meta name="description" content="'+esc(description)+'">','<link rel="canonical" href="'+esc(url)+'">',pair('og:title',title),pair('og:description',description),pair('og:url',url),pair('og:type',type),pair('og:site_name',NAME),pair('og:locale','vi_VN'),image?pair('og:image',image):'','<meta name="twitter:card" content="'+(image?'summary_large_image':'summary')+'">','<meta name="twitter:title" content="'+esc(title)+'">','<meta name="twitter:description" content="'+esc(description)+'">',image?'<meta name="twitter:image" content="'+esc(image)+'">':''].filter(Boolean).join('\n');
}
const cover=()=>['background.jpg','hre-living-heritage.webp','bia.png'].map(absolute).find(existsPublic)||'';
const detailCSS=`body{margin:0;background:#fffdf7;color:#253c30;font-family:'Be Vietnam Pro',Arial,sans-serif;line-height:1.75}.detail-header{background:#244b38;color:#fff;padding:18px max(5vw,18px)}.detail-header a{color:#fff;text-decoration:none;font-weight:bold}.detail-wrap{max-width:870px;margin:auto;padding:32px 20px 60px}.detail-wrap h1{font-size:clamp(28px,5vw,46px);line-height:1.22;margin:16px 0}.detail-wrap h2{margin-top:34px}.detail-wrap h3{margin:15px 0}.detail-wrap p{margin:14px 0}.detail-wrap a{color:#244b38;text-decoration:underline}.detail-wrap figure{margin:24px auto;max-width:690px}.detail-wrap img{display:block;max-width:100%;height:auto;margin:auto;border-radius:6px}.detail-wrap figcaption{text-align:center;color:#61594b;font-size:.87rem}.detail-meta,.credit{color:#61594b;font-size:.94rem}.detail-badge{color:#9a6726;font-weight:bold;font-size:.86rem;letter-spacing:.04em}.detail-actions{display:flex;gap:16px;flex-wrap:wrap;border-block:1px solid #ded6c6;padding:14px 0}.detail-media{background:#f4f0e6;padding:16px;margin:18px 0;border-radius:8px}.detail-media audio,.detail-media video{max-width:100%;width:100%}.detail-related{border-top:1px solid #ded6c6;padding-top:20px}.detail-footer{background:#244b38;color:#fff;padding:20px;text-align:center}.detail-footer a{color:#fff}@media(max-width:600px){.detail-wrap{padding:24px 17px 40px}}`;
function page(x,record,all){
  const images=gallery(x), summary=txt(x.summary), vi=txt(x.vi), hre=txt(x.hre);
  const main=storyText(vi||summary,images);
  const original=storyText(hre,images);
  const image=([absolute(x.image),...images.map(g=>g.src),cover()].filter(Boolean).find(existsPublic)||'');
  const ownSongCover=x.type==='song'&&absolute(x.image)&&existsPublic(absolute(x.image))&&!images.some(g=>g.src===absolute(x.image))?'<figure class="detail-song-cover"><img src="'+esc(absolute(x.image))+'" alt="Ảnh bìa '+esc(x.title)+'" loading="lazy"></figure>':'';
  const title=txt(x.title)+' | '+category(x)+' – H’rê Heritage';
  const desc=shorten(summary||vi||hre||category(x)+' – '+NAME);
  const meta=[x.narrator&&'Người kể / trình bày: '+x.narrator,x.location&&'Địa phương: '+x.location].filter(Boolean);
  const legacy=BASE+'#item='+encodeURIComponent(record.id);
  const remaining=main.remaining.map(({g,i})=>figure(g,i)).join('');
  const related=all.filter(r=>r.group===record.group&&r.id!==record.id).slice(0,5).map(r=>'<li><a href="'+esc(r.url)+'">'+esc(r.item.title)+'</a></li>').join('');
  return '<!doctype html>\n<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244b38">\n'+tags({title,description:desc,url:record.url,image,type:'article'})+'\n<link rel="stylesheet" href="'+BASE+'seo-detail.css?v=2.7">'+MOBILE_LINK+'</head><body><header class="detail-header"><a href="'+BASE+'">'+esc(NAME)+'</a></header><main class="detail-wrap"><nav aria-label="Đường dẫn"><a href="'+BASE+'">Trang chủ</a> / <a href="'+BASE+(x.type==='song'?'#songArchive':'#stories')+'">'+esc(category(x))+'</a></nav><article><p class="detail-badge">'+esc(category(x))+'</p><h1>'+esc(x.title)+'</h1>'+(meta.length?'<p class="detail-meta">'+esc(meta.join(' · '))+'</p>':'')+'<div class="detail-actions"><a href="'+esc(legacy)+'">Mở tư liệu đầy đủ (nghe, đọc, QR)</a><a href="'+BASE+'">Về kho tàng</a></div>'+ownSongCover+(summary&&vi&&flat(summary)!==flat(vi)?'<h2>Giới thiệu</h2>'+paragraphs(summary):'')+(main.html?'<h2>Tư liệu tiếng Việt</h2>'+main.html:'')+(remaining?'<h2>Tranh minh họa</h2>'+remaining:'')+(hre?'<h2>Nguyên bản tiếng H’rê</h2>'+original.html:'')+detailMedia(x)+(x.source?'<p class="credit">Nguồn tư liệu: '+esc(x.source)+'</p>':'')+'</article>'+(related?'<aside class="detail-related"><h2>Tư liệu cùng chuyên mục</h2><ul>'+related+'</ul></aside>':'')+'</main><footer class="detail-footer">Tôn trọng cộng đồng – ghi rõ nguồn tư liệu – xin phép trước khi công bố.</footer></body></html>';
}
function escapeReg(v){return v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function appendBefore(html, needle, addition){if(!html.includes(needle))throw Error('Không tìm thấy vị trí '+needle+' trong index.html; dừng để bảo toàn website.');return html.replace(needle,addition+'\n'+needle);}
function enhanceIndex(html, records){
  html=html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi,'').replace(/<meta\b[^>]*(?:name\s*=\s*["'](?:description|twitter:[^"']+)["']|property\s*=\s*["']og:[^"']+["'])[^>]*>/gi,'').replace(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi,'');
  html=appendBefore(html,'</head>',tags({title:NAME+' | Truyện cổ, dân ca Quảng Ngãi',description:DESC,url:BASE,image:cover()}));
  for(const [group,anchor,label] of [['truyen-co','id="storyGrid"','Đọc và chia sẻ từng truyện cổ'],['dan-ca','id="songGrid"','Đọc và chia sẻ từng tư liệu dân ca']]){
    const list=records.filter(r=>r.group===group);
    if(!list.length)continue;
    const re=new RegExp('(<div\\b[^>]*'+escapeReg(anchor)+'[^>]*>\\s*</div>)','i');
    if(!re.test(html))throw Error('Không tìm thấy danh sách '+group+'; dừng để bảo toàn giao diện.');
    const markup='<details class="seo-archive" style="margin-top:24px"><summary style="cursor:pointer;font-weight:600;color:#244b38">'+label+'</summary><ul style="margin:12px 0 0;line-height:1.9">'+list.map(r=>'<li><a style="color:#244b38" href="'+esc(r.url)+'">'+esc(r.item.title)+'</a></li>').join('')+'</ul></details>';
    html=html.replace(re,(_,div)=>div+'\n'+markup);
  }
  html=appendBefore(html,'</head>',MOBILE_LINK+'<link rel="stylesheet" href="'+BASE+'culture-links.css?v=2.8.2">');
  return html.replace(/(\b(?:app|data)\.js)\?v=[^"']+/g,'$1?v=2.8.2');
}
const ADMIN_CULTURE="// H're Heritage 2.8.2 — separate topic links, without changing the other forms.\nfunction topicLinkValues(x,key){\n  const existing=x[key];\n  if(Array.isArray(existing))return existing.map(v=>typeof v===\"string\"?{url:v}:v||{});\n  const old=key===\"videoLinks\"?x.video:x.url;\n  return typeof old===\"string\"&&old.trim()?[{url:old}]:[];\n}\nfunction topicLinkEditor(container,x,key,heading,buttonText,kind){\n  const box=el(\"div\",{className:\"wide\"}),list=el(\"div\",{id:\"topic_\"+key});\n  box.append(el(\"h2\",{},heading),el(\"p\",{className:\"note\"},kind===\"video\"?\"Dán URL video công khai, ví dụ YouTube hoặc youtu.be. Video được nhúng nếu nền tảng cho phép.\":\"Dán URL bài viết gốc từ báo, website hoặc trang tư liệu; không cần sao chép bài viết.\"),list);\n  function addRow(v={}){\n    const row=el(\"div\",{className:\"attachment\"});\n    const title=el(\"input\",{value:v.title||\"\",placeholder:kind===\"video\"?\"Tên video (không bắt buộc)\":\"Tiêu đề bài viết (không bắt buộc)\"}),url=el(\"input\",{type:\"url\",value:v.url||\"\",placeholder:\"https://…\"});\n    title.dataset.topicKey=\"title\";url.dataset.topicKey=\"url\";\n    title.oninput=url.oninput=()=>dirty=true;\n    const titleLabel=el(\"label\",{},\"Tiêu đề\"),urlLabel=el(\"label\",{},\"Đường dẫn URL\");titleLabel.append(title);urlLabel.append(url);\n    const remove=el(\"button\",{type:\"button\",className:\"danger\"},\"Xóa liên kết\");remove.onclick=()=>{row.remove();dirty=true;};\n    row.append(titleLabel,urlLabel,remove);list.append(row);\n  }\n  const saved=topicLinkValues(x,key);saved.forEach(addRow);\n  if(!saved.length)addRow();\n  const add=el(\"button\",{type:\"button\",className:\"secondary\"},buttonText);add.onclick=()=>{addRow();dirty=true;};box.append(add);container.append(box);\n}\nfunction saveTopicLinks(x){\n  for(const key of [\"videoLinks\",\"articleLinks\"]){\n    const rows=[...$(\"#topic_\"+key).children];\n    const values=rows.map(row=>Object.fromEntries([...row.querySelectorAll(\"[data-topic-key]\")].map(i=>[i.dataset.topicKey,i.value.trim()]))).filter(v=>v.title||v.url);\n    for(const v of values){\n      try{const u=new URL(v.url);if(!/^https?:\\/\\//i.test(v.url)||![\"http:\",\"https:\"].includes(u.protocol)||u.username||u.password)throw Error(\"URL\");}\n      catch{alert(\"Mỗi liên kết văn hóa cần URL đầy đủ bắt đầu bằng https:// hoặc http://. Xóa dòng trống nếu không dùng.\");return false;}\n    }\n    x[key]=values;\n  }\n  return true;\n}\n";
const PUBLIC_CULTURE="// H're Heritage 2.8.2 — safe source links; create video players only on demand.\nfunction topicPublicLinks(t,key){\n  const legacy=key===\"videoLinks\"?t.video:t.url;\n  return (Array.isArray(t[key])?t[key]:typeof legacy===\"string\"?[legacy]:[]).map(v=>typeof v===\"string\"?{url:v}:v||{}).filter(v=>{\n    try{const u=new URL(v.url);return /^https?:\\/\\//i.test(v.url)&&[\"http:\",\"https:\"].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}\n  });\n}\nfunction topicSourceLink(v,label){\n  return '<a class=\"topic-source-link\" href=\"'+safe(v.url)+'\" target=\"_blank\" rel=\"noopener noreferrer\">'+safe(v.title||label)+' ↗</a>';\n}\nfunction topicCard(t,i){\n  const videos=topicPublicLinks(t,\"videoLinks\"),articles=topicPublicLinks(t,\"articleLinks\");\n  return '<article class=\"topic-card\"><span>'+safe(t.icon||\"✧\")+'</span><h3>'+safe(t.title)+'</h3><p>'+safe(t.description)+'</p>'+\n    (videos.length||articles.length?'<details class=\"topic-resources\" data-topic-index=\"'+i+'\"><summary>Xem tư liệu ('+(videos.length+articles.length)+')</summary>'+\n    (videos.length?'<section><h4>Video liên quan</h4>'+videos.map((v,j)=>'<div class=\"topic-video\"><h5>'+safe(v.title||\"Video \"+(j+1))+'</h5><div class=\"topic-player\" data-video-index=\"'+j+'\"></div>'+topicSourceLink(v,\"Mở video gốc\")+'</div>').join(\"\")+'</section>':'')+\n    (articles.length?'<section><h4>Bài viết liên quan</h4><ul>'+articles.map(v=>'<li>'+topicSourceLink(v,v.url)+'</li>').join(\"\")+'</ul></section>':'')+'</details>':'')+'</article>';\n}\nfunction mountTopicResources(){\n  const topics=Array.isArray(data.topics)?data.topics:[];\n  const root=$(\"#topicGrid\");if(!root)return;\n  root.innerHTML=topics.map(topicCard).join(\"\");\n  root.querySelectorAll(\".topic-resources\").forEach(details=>details.addEventListener(\"toggle\",()=>{\n    const videos=topicPublicLinks(topics[Number(details.dataset.topicIndex)],\"videoLinks\");\n    details.querySelectorAll(\".topic-player\").forEach(box=>{\n      if(!details.open){box.replaceChildren();return;}\n      const v=videos[Number(box.dataset.videoIndex)];if(!v)return;\n      box.innerHTML=player(v.url,\"video\",v.title||\"Video văn hóa\",\"auto\");HREMedia.bind(box);\n    });\n  }));\n}\n";
const CULTURE_CSS=".topic-card{min-width:0;overflow-wrap:anywhere}\n.topic-resources{margin-top:14px;border-top:1px solid #d7ccba;padding-top:8px;font-size:14px}\n.topic-resources summary{cursor:pointer;color:#244b38;font-weight:650;min-height:44px;display:flex;align-items:center;gap:6px}\n.topic-resources summary::before{content:\"▸\"}.topic-resources[open] summary::before{content:\"▾\"}\n.topic-resources h4{font-size:14px;color:#244b38;margin:12px 0 6px}\n.topic-resources h5{font-size:13px;margin:10px 0 6px}\n.topic-resources ul{padding-left:18px;margin:6px 0;line-height:1.7}\n.topic-source-link{display:inline-block;color:#244b38;font-weight:600;overflow-wrap:anywhere;padding:8px 0}\n.topic-video{margin:8px 0 16px;min-width:0}\n.topic-player iframe,.topic-player video{max-width:100%;width:100%;height:auto;aspect-ratio:16/9;border:0;display:block}\n.topic-player iframe.hre-portrait{aspect-ratio:9/16}\n.topic-resources .hre-player,.topic-resources .hre-original{min-width:0;max-width:100%;overflow-wrap:anywhere}\n@media(max-width:700px){.topic-resources{font-size:14px}.topic-resources .topic-source-link{min-height:44px}}\n";

function injectOnce(source,anchor,addition,label){
  const i=source.indexOf(anchor);
  if(i<0||source.indexOf(anchor,i+anchor.length)>=0)throw Error('Không khớp mã '+label+'; dừng để bảo toàn thay đổi hiện tại.');
  return source.slice(0,i)+addition+source.slice(i);
}
function patchCultureAdmin(source){
  if(source.includes('function saveTopicLinks('))return source;
  source=injectOnce(source,'function render(){',ADMIN_CULTURE,'admin/render');
  source=injectOnce(source,'  if(index===-1&&$("#f_id"))',
    '  if(group==="topics"){topicLinkEditor(f,x,"videoLinks","Video YouTube / video liên quan","+ Thêm video","video");topicLinkEditor(f,x,"articleLinks","Bài viết từ các trang khác","+ Thêm bài viết","article");}\n','admin/fields');
  const start=source.indexOf('$("#editForm").onsubmit=');
  if(start<0)throw Error('Không tìm thấy form quản trị.');
  const offset=source.indexOf('  if(group==="stories"||isArchive()){',start);
  if(offset<0)throw Error('Không tìm thấy vị trí lưu văn hóa.');
  return source.slice(0,offset)+'  if(group==="topics"&&!saveTopicLinks(x))return;\n'+source.slice(offset);
}
function patchCulturePublic(source){
  if(source.includes('function mountTopicResources('))return source;
  source=injectOnce(source,'function renderOther(){',PUBLIC_CULTURE,'app/renderOther');
  const old=/^  \$\("#topicGrid"\)\.innerHTML=\(data\.topics\|\|\[\]\)\.map\(t=>[^\n]+$/m;
  if(!old.test(source))throw Error('Không tìm thấy thẻ chủ đề văn hóa; dừng để bảo toàn giao diện.');
  return source.replace(old,'  mountTopicResources();');
}

const COVER_ADMIN="// H're Heritage 2.8.2: choose a separate cover for any individual story/song.\nfunction coverImageURL(value){\n  const s=String(value||\"\").trim();\n  if(!s||/[\\u0000-\\u001f\\\\]/.test(s)||/^[a-z][a-z0-9+.-]*:/i.test(s)&&!/^https?:\\/\\//i.test(s))return \"\";\n  try{const u=new URL(s,location.href);return !u.username&&!u.password&&([\"http:\",\"https:\"].includes(u.protocol)||(location.protocol===\"file:\"&&u.protocol===\"file:\"&&!/^[a-z][a-z0-9+.-]*:/i.test(s)))?s:\"\";}catch{return \"\";}\n}\nfunction coverImageEditor(div,input){\n  div.classList.add(\"wide\");\n  const panel=el(\"div\",{className:\"test-panel\",id:\"coverPreview\"});\n  const chooser=el(\"input\",{type:\"file\",id:\"coverImageFile\",accept:\".jpg,.jpeg,.png,.webp,.gif,.avif,image/jpeg,image/png,image/webp,image/gif,image/avif\"});\n  const chooserLabel=el(\"label\",{htmlFor:chooser.id},\"Chọn ảnh bìa riêng từ máy tính / điện thoại\");\n  const actions=el(\"div\",{className:\"field-actions\"});\n  const view=el(\"button\",{type:\"button\",className:\"secondary\"},\"Xem trước ảnh bìa\");\n  const clear=el(\"button\",{type:\"button\",className:\"secondary\"},\"Bỏ ảnh bìa riêng\");\n  const help=el(\"p\",{className:\"note\"},\"Mỗi bài có thể dùng ảnh khác nhau. Nên chọn ảnh ngang 16:9, tên tệp riêng, có quyền sử dụng. Có thể dán URL ảnh trực tiếp hoặc chọn ảnh đã lưu trên máy.\");\n  function show(src,message){\n    panel.replaceChildren();\n    if(src){\n      const img=el(\"img\",{alt:\"Xem trước ảnh bìa\"});img.style.cssText=\"display:block;width:100%;max-width:360px;aspect-ratio:16/9;object-fit:cover;border-radius:6px;background:#e8e0d0\";\n      img.onerror=()=>{img.hidden=true;panel.append(el(\"p\",{className:\"note\"},\"Chưa tải được ảnh. Kiểm tra đường dẫn, tên tệp (chữ hoa/thường), và đã tải lên GitHub chưa.\"));};\n      img.src=src;panel.append(img);\n    }\n    panel.append(el(\"p\",{className:\"note\",role:\"status\"},message));\n  }\n  function refresh(){\n    const raw=input.value.trim();\n    if(raw){\n      const src=coverImageURL(raw);show(src,src?\"Ảnh bìa riêng của bài.\":\"Đường dẫn ảnh không hợp lệ. Nhập tên tệp hoặc URL http(s).\");return;\n    }\n    const galleryLine=($(\"#f_gallery\")?.value||\"\").split(/\\r?\\n/).find(line=>coverImageURL(line.split(\"|\")[0].trim()));\n    if(galleryLine){show(coverImageURL(galleryLine.split(\"|\")[0].trim()),\"Không đặt ảnh riêng: dùng tranh minh họa đầu tiên.\");return;}\n    const kind=$(\"#f_type\")?.value,genre=($(\"#f_songType\")?.value||\"\").toLowerCase();\n    if(kind===\"song\"){\n      const defaults={\"ka-leu\":\"dan-ca-ka-leu.jpg\",\"ka-choi\":\"dan-ca-ka-choi.jpg\"};\n      show(defaults[genre]||\"dan-ca-bia.jpg\",\"Không đặt ảnh riêng: dùng ảnh mặc định theo làn điệu.\");\n    }else show(\"\",\"Chưa có ảnh riêng hoặc tranh minh họa.\");\n  }\n  chooser.onchange=()=>{\n    const file=chooser.files?.[0];if(!file)return;\n    if(!/\\.(jpe?g|png|webp|gif|avif)$/i.test(file.name)){show(\"\",\"Chọn ảnh JPG, PNG, WebP, GIF hoặc AVIF.\");chooser.value=\"\";return;}\n    input.value=encodeURIComponent(file.name);dirty=true;\n    const localURL=URL.createObjectURL(file);previewUrls.push(localURL);\n    show(localURL,\"Đã chọn \"+file.name+\". Đây là ảnh xem trước; hãy tải chính tệp ảnh này lên thư mục gốc GitHub, giữ nguyên tên, rồi xuất data.js. Dùng tên riêng để tránh ghi đè ảnh bài khác.\");\n    chooser.value=\"\";\n  };\n  view.onclick=refresh;\n  clear.onclick=()=>{input.value=\"\";chooser.value=\"\";dirty=true;refresh();};\n  $(\"#f_type\")?.addEventListener(\"change\",refresh);$(\"#f_songType\")?.addEventListener(\"change\",refresh);\n  actions.append(view,clear);\n  div.append(help,chooserLabel,chooser,actions,panel);\n  refresh();\n}\n";

function patchSongCoverAdmin(source){
  if(source.includes('function coverImageEditor('))return source;
  source=injectOnce(source,'function render(){',COVER_ADMIN,'admin/cover editor');
  source=injectOnce(source,'  if(index===-1&&$("#f_id"))',
    '  if(group==="stories"){const cover=$("#f_image");if(!cover)throw Error("Thiếu ô ảnh bìa.");coverImageEditor(cover.parentElement,cover);}\n','admin/cover field');
  source=source.replace('Đường dẫn ảnh đại diện (dân ca: để trống để dùng bìa mặc định)','Ảnh bìa riêng của bài (tên tệp hoặc URL ảnh)');
  const start=source.indexOf('$("#editForm").onsubmit=');
  const offset=source.indexOf('  if(group==="stories"||isArchive()){',start);
  if(start<0||offset<0)throw Error('Không tìm thấy vị trí lưu ảnh bìa.');
  return source.slice(0,offset)+'  if(group==="stories"&&x.image&&!coverImageURL(x.image)){alert("Đường dẫn ảnh bìa không hợp lệ. Hãy chọn ảnh hoặc nhập tên tệp/URL công khai.");return;}\n'+source.slice(offset);
}

// Never overwrite the repository. Copy only into a fresh build directory.
if(ROOT===OUT||ROOT.startsWith(OUT+path.sep))throw Error('Thư mục đích không được là thư mục nguồn hoặc thư mục cha.');
if(fs.existsSync(OUT)&&fs.readdirSync(OUT).length)throw Error('Thư mục đích phải trống; không xoá tệp có sẵn.');
for(const f of ['index.html','data.js','app.js','styles.css','mobile.css'])if(!fs.existsSync(path.join(ROOT,f)))throw Error('Thiếu '+f);
const context=vm.createContext({window:{}}); vm.runInContext(read('data.js'),context,{timeout:1500,filename:'data.js'});
const data=context.window.HRE_DATA;if(!data||!Array.isArray(data.stories))throw Error('data.js không có window.HRE_DATA.stories.');
const records=[], ids=new Set(), routes=new Set();
for(const x of data.stories){
  if(!x||!txt(x.title)||!txt(x.id))continue;
  const id=txt(x.id);if(ids.has(id))throw Error('Mã tư liệu trùng: '+id);ids.add(id);
  // Do not publish blank records, nor reconstruct missing material.
  if(!flat(x.summary||x.vi||x.hre)&&!absolute(x.audio)&&!absolute(x.video)&&!gallery(x).length&&!(Array.isArray(x.attachments)&&x.attachments.some(a=>absolute(a?.url))))continue;
  const group=x.type==='song'?'dan-ca':'truyen-co', route=group+'/'+cleanId(id)+'/';
  if(routes.has(route))throw Error('Đường dẫn trùng: '+route);routes.add(route);
  records.push({item:x,id,group,route,url:BASE+route});
}
if(!records.length)throw Error('Không có tư liệu hợp lệ; dừng để tránh xuất bản site rỗng.');
// Copy the current repository snapshot, not the older archive, and keep media/verification files.
const excluded=new Set(['.git','.github','_site','node_modules','build-seo.cjs','README-SEO-2.7.txt','HRE-SEO-2.7.zip']);
fs.mkdirSync(OUT,{recursive:true});
for(const entry of fs.readdirSync(ROOT,{withFileTypes:true})){
  const src=path.join(ROOT,entry.name),dst=path.join(OUT,entry.name);
  if(excluded.has(entry.name)||src===OUT||entry.isSymbolicLink()||entry.name.startsWith('.git'))continue;
  if(entry.isDirectory())fs.cpSync(src,dst,{recursive:true,filter:p=>!fs.lstatSync(p).isSymbolicLink()});
  else if(entry.isFile())fs.copyFileSync(src,dst);
}
write('index.html',enhanceIndex(read('index.html'),records));
write('app.js',patchCulturePublic(read('app.js')));
write('culture-links.css',CULTURE_CSS);
write('seo-detail.css',detailCSS);
for(const r of records)write(r.route+'index.html',page(r.item,r,records));
const urls=[BASE,...records.map(r=>r.url)];
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
write('.nojekyll','');
// Keep admin accessible, but not a search landing page.
if(fs.existsSync(path.join(OUT,'admin.html'))){
  let html=read('admin.html');
  if(!/<meta\b[^>]*name=["']robots["']/i.test(html))html=appendBefore(html,'</head>','<meta name="robots" content="noindex">');
  html=appendBefore(html,'</head>',MOBILE_LINK);
  html=html.replace(/<html\b/i,'<html data-hre-admin');
  html=html.replace(/(\b(?:admin|data)\.js)\?v=[^"']+/g,'$1?v=2.8.2');
  html=html.replace(/>2\.(?:6|7\.1|8(?:\.1)?)<\/small>/,'>2.8.2</small>');
  html=html.replace(/(<option\s+value=["']topics["']>)[^<]*(<\/option>)/i,'$1Văn hóa trong nhịp sống$2');
  write('admin.js',patchSongCoverAdmin(patchCultureAdmin(read('admin.js'))));
  write('admin.html',html);
}
for(const r of records)if(!fs.existsSync(path.join(OUT,r.route,'index.html')))throw Error('Thiếu trang '+r.route);
console.log('H’rê Heritage 2.8.2: '+records.length+' trang tư liệu, '+urls.length+' URL sitemap. Không sửa data.js/source.');
