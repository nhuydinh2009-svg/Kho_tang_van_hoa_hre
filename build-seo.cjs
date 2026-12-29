/* H're Heritage 2.8 — build-only SEO enhancement, Node.js 20+; no dependencies. */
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
  const title=txt(x.title)+' | '+category(x)+' – H’rê Heritage';
  const desc=shorten(summary||vi||hre||category(x)+' – '+NAME);
  const meta=[x.narrator&&'Người kể / trình bày: '+x.narrator,x.location&&'Địa phương: '+x.location].filter(Boolean);
  const legacy=BASE+'#item='+encodeURIComponent(record.id);
  const remaining=main.remaining.map(({g,i})=>figure(g,i)).join('');
  const related=all.filter(r=>r.group===record.group&&r.id!==record.id).slice(0,5).map(r=>'<li><a href="'+esc(r.url)+'">'+esc(r.item.title)+'</a></li>').join('');
  return '<!doctype html>\n<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244b38">\n'+tags({title,description:desc,url:record.url,image,type:'article'})+'\n<link rel="stylesheet" href="'+BASE+'seo-detail.css?v=2.7">'+MOBILE_LINK+'</head><body><header class="detail-header"><a href="'+BASE+'">'+esc(NAME)+'</a></header><main class="detail-wrap"><nav aria-label="Đường dẫn"><a href="'+BASE+'">Trang chủ</a> / <a href="'+BASE+(x.type==='song'?'#songArchive':'#stories')+'">'+esc(category(x))+'</a></nav><article><p class="detail-badge">'+esc(category(x))+'</p><h1>'+esc(x.title)+'</h1>'+(meta.length?'<p class="detail-meta">'+esc(meta.join(' · '))+'</p>':'')+'<div class="detail-actions"><a href="'+esc(legacy)+'">Mở tư liệu đầy đủ (nghe, đọc, QR)</a><a href="'+BASE+'">Về kho tàng</a></div>'+(summary&&vi&&flat(summary)!==flat(vi)?'<h2>Giới thiệu</h2>'+paragraphs(summary):'')+(main.html?'<h2>Tư liệu tiếng Việt</h2>'+main.html:'')+(remaining?'<h2>Tranh minh họa</h2>'+remaining:'')+(hre?'<h2>Nguyên bản tiếng H’rê</h2>'+original.html:'')+detailMedia(x)+(x.source?'<p class="credit">Nguồn tư liệu: '+esc(x.source)+'</p>':'')+'</article>'+(related?'<aside class="detail-related"><h2>Tư liệu cùng chuyên mục</h2><ul>'+related+'</ul></aside>':'')+'</main><footer class="detail-footer">Tôn trọng cộng đồng – ghi rõ nguồn tư liệu – xin phép trước khi công bố.</footer></body></html>';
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
  html=appendBefore(html,'</head>',MOBILE_LINK);
  return html.replace(/(\b(?:app|data)\.js)\?v=[^"']+/g,'$1?v=2.8');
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
  html=html.replace(/(\b(?:admin|data)\.js)\?v=[^"']+/g,'$1?v=2.8');
  html=html.replace(/>2\.(?:6|7\.1)<\/small>/,'>2.8</small>');
  write('admin.html',html);
}
for(const r of records)if(!fs.existsSync(path.join(OUT,r.route,'index.html')))throw Error('Thiếu trang '+r.route);
console.log('H’rê Heritage 2.8: '+records.length+' trang tư liệu, '+urls.length+' URL sitemap. Không sửa data.js/source.');
