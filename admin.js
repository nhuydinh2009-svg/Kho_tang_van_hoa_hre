"use strict";
const $=s=>document.querySelector(s);
const clone=x=>JSON.parse(JSON.stringify(x));
const groups=["stories","media","topics","artisans"];
const origin=["","original","ai","reference"],mode=["auto","link"];
const defs={
stories:[["id","Mã tư liệu (giữ nguyên để QR không đổi)","text",true],["type","Loại tư liệu",["story","legend","song"],true],["songType","Làn điệu",["","ka-leu","ka-choi","other"]],["title","Tên tác phẩm","text",true],["summary","Tóm tắt","area"],["narrator","Người kể / trình bày","text"],["location","Địa phương","text"],["source","Nguồn tư liệu, quyền sử dụng","area"],["vi","Nội dung tiếng Việt","area"],["hre","Nguyên bản tiếng H’rê (nếu xác minh)","area"],["image","Đường dẫn ảnh đại diện (dân ca: để trống để dùng bìa mặc định)","text"],["audio","Bản thu âm chính · MP3, M4A, WAV hoặc link","audio"],["video","Video chính · YouTube, Facebook, Drive, MP4 hoặc link ngoài","video"],["gallery","Tranh minh họa: mỗi dòng đường dẫn | chú thích","gallery"]],
media:[["id","Mã tư liệu","text",true],["kind","Loại tư liệu",["audio","video","youtube","facebook","tiktok"],true],["title","Tên tư liệu","text",true],["description","Mô tả","area"],["url","Đường dẫn âm thanh / video","media",true],["mode","Cách hiển thị",mode],["origin","Phân loại nguồn",origin],["credit","Người cung cấp, nguồn và quyền sử dụng","area"]],
articles:[["id","Mã bài viết","text",true],["kind","Loại bài viết",["article","article-local"],true],["title","Tiêu đề bài viết","text",true],["description","Tóm tắt tự biên soạn","area"],["url","URL bài báo gốc (https://...)","article"],["image","Ảnh đại diện (đã được phép sử dụng)","text"],["sourceName","Tên báo / website / đơn vị","text"],["author","Tác giả (nếu biết)","text"],["date","Ngày đăng (nếu biết)","text"],["body","Nội dung bài viết nội bộ (chỉ dành cho bài tự biên soạn)","area"],["credit","Thông tin quyền sử dụng / nguồn ảnh","area"]],
topics:[["icon","Ký hiệu","text"],["title","Tên chủ đề","text",true],["description","Mô tả","area"]],
artisans:[["name","Tên nghệ nhân","text",true],["role","Vai trò","text"],["place","Địa phương","text"],["note","Thông tin đã xác minh và đồng ý công bố","area"]]
};
const labels={"story":"Truyện cổ","legend":"Truyền thuyết","song":"Dân ca","ka-leu":"Ka lêu","ka-choi":"Ka choi","other":"Khác / chưa phân loại","":"Chưa xác định / không áp dụng","audio":"Âm thanh","video":"Video / liên kết ngoài","youtube":"YouTube","facebook":"Facebook / Reels","tiktok":"TikTok","article":"Bài viết liên kết (báo / website)","article-local":"Bài viết nội bộ","auto":"Tự nhận diện / phát khi có thể","link":"Chỉ mở trang nguồn","original":"Tư liệu gốc","ai":"Minh họa bằng AI","reference":"Tư liệu tham khảo"};
let draft,backup,group="stories",index=null,dirty=false,changed=false,loaded=false,previewUrls=[];
const storage=()=>group==="articles"?"media":group;
const records=()=>draft[storage()];
const isArticle=x=>["article","article-local"].includes(x.kind);
function status(text){$("#status").textContent=text;}
function normalizeData(v){
  if(!v||typeof v!=="object"||Array.isArray(v))throw Error("Dữ liệu không phải đối tượng.");
  const d=clone(v);for(const g of groups){if(d[g]===undefined)d[g]=[];if(!Array.isArray(d[g])||d[g].some(x=>!x||typeof x!=="object"||Array.isArray(x)))throw Error("Chuyên mục "+g+" không hợp lệ.");}
  return d;
}
function parseData(text){return normalizeData(JSON.parse(text.trim().replace(/^\uFEFF/,"").replace(/^window\.HRE_DATA\s*=\s*/,"").replace(/;\s*$/,"")));}
function applyLegacyFix(d){for(const x of d.stories){if(typeof x.audio==="string")x.audio=HREMedia.fixLegacy(x.audio);}for(const x of d.media){if(x.kind==="audio"&&typeof x.url==="string")x.url=HREMedia.fixLegacy(x.url);}return d;}
function load(v){backup=normalizeData(v);draft=applyLegacyFix(clone(backup));loaded=true;index=null;dirty=changed=false;$("#owner").value=draft.projectOwner||"";$("#email").value=draft.projectEmail||"";$("#export").disabled=false;$("#backup").disabled=false;render();status("Đã nạp "+draft.stories.length+" truyện / dân ca, "+draft.media.length+" tư liệu (gồm bài viết). Đã tự sửa bí danh âm thanh đã xác minh. Chưa xuất bản lại.");}
function allowDiscard(){return !dirty||confirm("Bỏ thay đổi chưa lưu của mục đang chỉnh?");}
function allowReload(){return !(dirty||changed)||confirm("Bản nháp chưa xuất. Bỏ các thay đổi để nạp lại?");}
function clearPreviews(){previewUrls.forEach(u=>URL.revokeObjectURL(u));previewUrls=[];}
function el(tag,props={},text=""){const e=document.createElement(tag);Object.assign(e,props);if(text)e.textContent=text;return e;}
function select(options,value){const e=el("select");for(const o of options)e.append(el("option",{value:o},labels[o]??o));if(value&&!options.includes(value))e.append(el("option",{value},value+" (dữ liệu cũ)"));e.value=value??options[0];return e;}
function previewControls(div,input,kindFn,modeFn=()=>"auto",local=true){
  const actions=el("div",{className:"field-actions"}),result=el("div",{className:"test-panel",hidden:true}),test=el("button",{type:"button",className:"secondary"},"Kiểm tra / nghe thử");
  actions.append(test);
  let token=0;
  test.onclick=async()=>{
    const seq=++token;const kind=kindFn(),value=input.value.trim(),info=HREMedia.classify(value,kind,modeFn());
    result.hidden=false;result.replaceChildren();
    if(info.type==="invalid"){result.textContent="Đường dẫn thiếu hoặc không hợp lệ. Nhập URL công khai hoặc đúng tên tệp đã tải lên GitHub.";return;}
    result.innerHTML=HREMedia.player(value,kind,"Xem thử",modeFn());HREMedia.bind(result);
    const report=el("p",{className:"note",role:"status"},"Đang kiểm tra khả năng truy cập…");result.append(report);
    if(location.protocol==="file:"){report.textContent="Đang mở trang từ máy tính. Kiểm tra lại sau khi tải tệp lên GitHub Pages.";return;}
    try{
      const target=new URL(info.src||info.original,location.href);
      if(info.type==="embed"){report.textContent="Thử phát trong khung; nếu bị chặn, dùng link nguồn. Không thể xác nhận quyền nhúng chỉ từ đường dẫn.";return;}
      const res=await fetch(target,{method:"HEAD",cache:"no-store"});
      if(seq!==token)return;
      const mime=res.headers.get("content-type")||"";
      report.textContent=res.ok?(["audio","video"].includes(info.type)&&mime.includes("text/html")?"Máy chủ trả về trang HTML, không phải tệp media. Hãy sửa URL.":"Máy chủ phản hồi HTTP "+res.status+". Với media, hãy nhấn phát để kiểm tra codec."):"Máy chủ phản hồi HTTP "+res.status+". Kiểm tra đường dẫn/quyền truy cập.";
    }catch{if(seq===token)report.textContent="Chưa xác minh được bằng yêu cầu mạng (có thể bị CORS hoặc chặn). Hãy thử phát hoặc mở nguồn gốc.";}
  };
  if(local){
    const f=el("input",{type:"file",accept:"audio/*,video/*,.mp3,.m4a,.wav,.ogg,.mp4,.webm",title:"Chọn tệp từ máy tính để nghe thử; không tự tải lên GitHub"});
    f.onchange=()=>{
      const file=f.files[0];if(!file)return;const name=file.name;
      // Chỉ lưu tên tệp thực trên repository, tuyệt đối không lưu blob URL.
      input.value=encodeURIComponent(name);dirty=true;++token;
      result.hidden=false;result.replaceChildren();
      const isAudio=kindFn()==="audio"||HREMedia.audioExt.test(name);
      const av=el(isAudio?"audio":"video",{controls:true,preload:"metadata"});const u=URL.createObjectURL(file);previewUrls.push(u);av.src=u;result.append(av);
      av.onerror=()=>result.append(el("p",{className:"hre-error"},"Không giải mã được tệp trên thiết bị này; nên chuyển đổi sang MP3 hoặc MP4 chuẩn."));
      result.append(el("p",{className:"hint-box"},"Đã điền tên "+name+". Đây chỉ là nghe/xem thử trên máy. Thầy phải tải đúng tệp này lên thư mục gốc của GitHub, rồi xuất và tải data.js. Không đổi tên tệp."));
    };actions.append(f);
  }
  div.append(actions,result);
}
function attachmentRow(value={}){
  const wrap=el("div",{className:"attachment"});wrap.append(el("h3",{},"Tư liệu liên kết"));
  const fields=el("div",{className:"fields"});wrap.append(fields);
  const values={};
  for(const [key,label,opts] of [["kind","Loại",["audio","video"]],["title","Tiêu đề",null],["url","Đường dẫn",null],["mode","Hiển thị",mode],["origin","Phân loại",origin],["source","Nguồn / quyền sử dụng",null]]){
    const div=el("div",{className:key==="url"?"wide":""}),l=el("label",{},label),input=opts?select(opts,value[key]):el("input",{value:key==="url"?HREMedia.fixLegacy(value[key]):value[key]||""});input.dataset.key=key;values[key]=input;div.append(l,input);fields.append(div);input.oninput=()=>dirty=true;
    if(key==="url")previewControls(div,input,()=>values.kind.value,()=>values.mode?.value||"auto");
  }
  const remove=el("button",{type:"button",className:"danger"},"Xóa tư liệu này");remove.onclick=()=>{wrap.remove();dirty=true;};wrap.append(remove);return wrap;
}
function render(){
  clearPreviews();const list=$("#records");list.replaceChildren();
  records().forEach((x,i)=>{if(group==="articles"&&!isArticle(x)||group==="media"&&isArticle(x))return;const b=el("button",{type:"button",className:"record"+(i===index?" active":"")},x.title||x.name||x.id||("Mục "+(i+1)));b.onclick=()=>{if(allowDiscard()){index=i;dirty=false;render();}};list.append(b);});
  $("#editForm").hidden=index===null;$("#noSelection").hidden=index!==null;$("#remove").disabled=index===-1;
  $("#hint").textContent=group==="stories"?"Nhập link video bất kỳ. Link tệp trực tiếp được phát; nền tảng hỗ trợ có thể nhúng, trang nguồn khác được mở trong tab mới. Bổ sung nhiều tư liệu bên dưới. Dân ca có bìa mặc định theo làn điệu; nhập đường dẫn ảnh đại diện nếu muốn dùng ảnh riêng.":group==="articles"?"Chọn Bài viết liên kết, dán URL bài báo gốc và điền tiêu đề, tóm tắt, nguồn. Không cần chép toàn bộ bài báo.":group==="media"?"Dán link âm thanh/video hoặc chọn tệp để thử trên máy. Tệp phải được tải lên GitHub riêng trước khi công bố.":"Nhập thông tin có nguồn xác minh.";
  if(index===null)return;
  const x=records()[index]||{},f=$("#fields");f.replaceChildren();
  for(const [key,label,kind,required] of defs[group]){
    const area=["area","gallery"].includes(kind),div=el("div",{className:area||["audio","video","media","article"].includes(kind)?"wide":""}),l=el("label",{htmlFor:"f_"+key},label);
    let input=Array.isArray(kind)?select(kind,x[key]):el(area?"textarea":"input");
    if(!Array.isArray(kind))input.value=kind==="gallery"?(x.gallery||[]).map(g=>typeof g==="string"?g:[g.src||g.url,g.caption].filter(Boolean).join(" | ")).join("\n"):x[key]??"";
    input.id="f_"+key;input.name=key;input.required=!!required;input.oninput=()=>dirty=true;
    if(key==="id"&&index>=0)input.readOnly=true;
    div.append(l,input);f.append(div);
    if(["audio","video","media","article"].includes(kind))previewControls(div,input,()=>kind==="media"?$("#f_kind").value:kind,()=>$("#f_mode")?.value||"auto",kind!=="article");
  }
  if(index===-1&&$("#f_id"))$("#f_id").value="tu-lieu-"+Date.now().toString(36);
  if(group==="stories"){
    const box=el("div",{className:"wide"});box.append(el("h2",{},"Tư liệu bổ sung cho câu chuyện"),el("p",{className:"note"},"Mỗi mục có link, tiêu đề, nguồn, phân loại và cách hiển thị riêng. Có thể thêm nhiều bản thu hoặc video."));
    const list=el("div",{id:"attachments"});for(const a of Array.isArray(x.attachments)?x.attachments:[])list.append(attachmentRow(a));
    const add=el("button",{type:"button",className:"secondary"},"+ Thêm âm thanh / video");add.onclick=()=>{list.append(attachmentRow());dirty=true;};box.append(list,add);f.append(box);
  }
  if(group==="articles"){
    const update=()=>{const ext=$("#f_kind").value==="article";$("#f_url").required=ext;$("#f_body").closest("div").hidden=ext;$("#f_body").required=!ext;};
    $("#f_kind").onchange=()=>{dirty=true;update();};update();
  }
}
function validLink(s,absolute=false){return !s||!!HREMedia.url(s,absolute);}
$("#group").onchange=()=>{if(!allowDiscard()){$("#group").value=group;return;}group=$("#group").value;index=null;dirty=false;render();};
$("#add").onclick=()=>{if(!loaded){alert("Hãy nạp dữ liệu website trước.");return;}if(allowDiscard()){index=-1;dirty=true;render();}};
$("#cancel").onclick=()=>{if(allowDiscard()){index=null;dirty=false;render();}};
$("#editForm").onsubmit=e=>{
  e.preventDefault();if(!loaded)return;const x={...(records()[index]||{})};
  for(const [key,,kind] of defs[group]){const v=$("#f_"+key).value.trim();x[key]=kind==="gallery"?v.split(/\r?\n/).filter(Boolean).map(line=>{const [src,...rest]=line.split("|");return {src:src.trim(),caption:rest.join("|").trim()};}):v;}
  if(group==="stories"){
    x.audio=HREMedia.fixLegacy(x.audio);x.attachments=[...$("#attachments").querySelectorAll(".attachment")].map(row=>Object.fromEntries([...row.querySelectorAll("[data-key]")].map(input=>[input.dataset.key,input.value.trim()])));
    for(const a of x.attachments){if(!a.url||!validLink(a.url)){alert("Mỗi tư liệu bổ sung phải có đường dẫn hợp lệ. Xóa dòng trống nếu không dùng.");return;}a.url=HREMedia.fixLegacy(a.url);}
    if(!validLink(x.audio)||!validLink(x.video)){alert("Đường dẫn âm thanh hoặc video không hợp lệ.");return;}
  }
  if(group==="media"){if(!validLink(x.url)||!x.url){alert("Nhập đường dẫn tư liệu hợp lệ.");return;}x.url=HREMedia.fixLegacy(x.url);}
  if(group==="articles"&&(!validLink(x.url,true)||(x.kind==="article"&&!x.url))){alert("Nhập URL bài viết đầy đủ, bắt đầu bằng https:// hoặc http://.");return;}
  if(x.id&&!/^[A-Za-z0-9_-]+$/.test(x.id)){alert("Mã chỉ gồm chữ không dấu, số, gạch ngang hoặc gạch dưới.");return;}
  if(x.id&&records().some((r,i)=>i!==index&&r.id===x.id)){alert("Mã tư liệu đã tồn tại.");return;}
  if(index===-1){records().push(x);index=records().length-1;}else records()[index]=x;
  dirty=false;changed=true;render();status("Đã lưu vào bản nháp. Hãy tải data.js ở bước 5 để cập nhật GitHub.");
};
$("#remove").onclick=()=>{if(index>=0&&confirm("Xóa nội dung này khỏi bản nháp?")){records().splice(index,1);index=null;dirty=false;changed=true;render();status("Đã xóa khỏi bản nháp; chưa thay đổi website.");}};
$("#saveProject").onclick=()=>{if(!loaded)return;draft.projectOwner=$("#owner").value.trim();draft.projectEmail=$("#email").value.trim();changed=true;status("Đã lưu thông tin dự án vào bản nháp.");};
$("#reload").onclick=async()=>{if(!allowReload())return;try{const res=await fetch("data.js",{cache:"no-store"});if(!res.ok)throw Error("HTTP "+res.status);load(parseData(await res.text()));}catch(err){if(location.protocol==="file:"&&window.HRE_DATA)load(window.HRE_DATA);else status("Không nạp lại được. Hãy tải data.js từ GitHub và mở tệp tại bước 1. "+err.message);}};
$("#importFile").onchange=async e=>{const f=e.target.files[0];if(!f||!allowReload())return;try{load(parseData(await f.text()));}catch(err){status("Không đọc được tệp: "+err.message);}finally{e.target.value="";}};
function download(value,name){const b=new Blob(["window.HRE_DATA = "+JSON.stringify(value,null,2)+";\n"],{type:"text/javascript;charset=utf-8"}),u=URL.createObjectURL(b),a=el("a",{href:u,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$("#backup").onclick=()=>{if(loaded)download(backup,"data-backup.js");};
$("#export").onclick=()=>{if(!loaded)return;if(dirty){alert("Hãy lưu hoặc hủy mục đang sửa trước khi xuất.");return;}if($("#owner").value.trim()!==(draft.projectOwner||"")||$("#email").value.trim()!==(draft.projectEmail||"")){alert("Hãy lưu thông tin dự án trước khi xuất.");return;}download(draft,"data.js");changed=false;status("Đã yêu cầu tải data.js. Tải file này lên GitHub cùng những tệp media mới.");};
window.addEventListener("beforeunload",e=>{if(dirty||changed){e.preventDefault();e.returnValue="";}});
try{if(!window.HRE_DATA)throw Error("Chưa nạp được dữ liệu website.");load(window.HRE_DATA);}catch(e){draft=normalizeData({});render();$("#export").disabled=$("#backup").disabled=true;status(e.message+" Hãy chọn tệp data.js hiện tại trước khi chỉnh sửa.");}
