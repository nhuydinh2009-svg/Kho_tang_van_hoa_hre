const $ = (s) => document.querySelector(s);
const data = window.HRE_DATA || {};
let currentLang = "vi";
let activeItem = null;
let activeBodyLang = "vi";

const translations = {
  vi: {
    navStories:"Truyện cổ",navSongs:"Dân ca",navCulture:"Văn hóa",navArtisans:"Nghệ nhân",navLearning:"Góc học sinh",
    heroEyebrow:"DI SẢN ĐƯỢC GÌN GIỮ BẰNG TÌNH YÊU",heroTitle:"Kho tàng<br><em>văn hóa H'rê</em>",
    heroLead:"Lắng nghe lời kể của núi rừng. Khám phá truyện xưa, tiếng hát và những giá trị văn hóa được trao truyền qua bao thế hệ.",
    explore:"Khám phá kho tàng",aboutProject:"Về dự án ↓",heroNote:"TIẾNG NÓI · CÂU CHUYỆN · ÂM THANH · BẢN SẮC",
    strip1:"Lưu giữ ký ức cộng đồng",strip2:"Tôn trọng tiếng nói bản địa",strip3:"Kết nối các thế hệ",
    storiesTitle:"Chuyện xưa còn vang",storiesDesc:"Những câu chuyện được sưu tầm, ghi chép và giới thiệu cùng thông tin về người kể, địa phương và nguồn tư liệu.",
    viewAll:"Khám phá tư liệu ↓",searchPlaceholder:"Tìm truyện, dân ca, nghệ nhân...",allCategories:"Tất cả chủ đề",
    soundTitle:"Thanh âm đại ngàn",soundDesc:"Dân ca không chỉ để nghe. Đó còn là ký ức, tình cảm và cách cộng đồng kể câu chuyện của mình.",
    listenExplore:"Nghe và khám phá ↗",mediaTitle:"Nghe lời kể – Xem điệu hát",mediaDesc:"Tư liệu âm thanh và hình ảnh do cộng đồng cung cấp, có thông tin nguồn và sự đồng thuận khi công bố.",
    cultureTitle:"Văn hóa trong nhịp sống",cultureDesc:"Từ trang phục, hoa văn thổ cẩm, nhà sàn, nhạc cụ đến lễ hội và phong tục – mỗi tư liệu góp phần kể một câu chuyện về cộng đồng H'rê.",
    discoverCulture:"Tìm hiểu các chủ đề ↗",artisansTitle:"Người giữ hồn di sản",artisansDesc:"Tôn vinh nghệ nhân, người cao tuổi và những người đang gìn giữ, trao truyền tiếng nói, câu chuyện và làn điệu dân gian.",
    learningTitle:"Em tìm hiểu văn hóa H'rê",learningDesc:"Một không gian dành cho học sinh đọc, nghe, đặt câu hỏi và cùng gia đình, thầy cô sưu tầm tư liệu văn hóa tại địa phương.",
    learn1:"Đọc một câu chuyện",learn2:"Lắng nghe một làn điệu",learn3:"Tìm hiểu một nghệ nhân",
    quote:"Một di sản chỉ thực sự sống khi được lắng nghe, trân trọng và trao truyền.",quoteCredit:"THÔNG ĐIỆP CỦA KHO TÀNG VĂN HÓA H'RÊ",
    footerDesc:"Không gian số giới thiệu, học tập và lan tỏa những giá trị văn hóa của dân tộc H'rê.",footerExplore:"Khám phá",footerContact:"Thông tin dự án",
    qrTitle:"Chia sẻ tư liệu này",qrDesc:"Quét mã QR để mở trực tiếp nội dung trên website."
  },
  hre: {
    navStories:"Truyện cổ",navSongs:"Dân ca",navCulture:"Văn hóa",navArtisans:"Nghệ nhân",navLearning:"Góc học sinh",
    heroEyebrow:"DI SẢN ĐƯỢC GÌN GIỮ BẰNG TÌNH YÊU",heroTitle:"Kho tàng<br><em>văn hóa H'rê</em>",
    heroLead:"Nội dung tiếng H'rê đang được bổ sung và kiểm chứng cùng nghệ nhân, người am hiểu ngôn ngữ tại địa phương.",
    explore:"Khám phá kho tàng",aboutProject:"Về dự án ↓",heroNote:"TIẾNG NÓI · CÂU CHUYỆN · ÂM THANH · BẢN SẮC",
    strip1:"Lưu giữ ký ức cộng đồng",strip2:"Tôn trọng tiếng nói bản địa",strip3:"Kết nối các thế hệ",
    storiesTitle:"Chuyện xưa còn vang",storiesDesc:"Chọn một tư liệu để xem phần nguyên bản tiếng H'rê và bản dịch tiếng Việt đã được đối chiếu.",
    viewAll:"Khám phá tư liệu ↓",searchPlaceholder:"Tìm truyện, dân ca, nghệ nhân...",allCategories:"Tất cả chủ đề",
    soundTitle:"Thanh âm đại ngàn",soundDesc:"Lắng nghe tiếng nói và làn điệu được cộng đồng gìn giữ, trao truyền qua các thế hệ.",
    listenExplore:"Nghe và khám phá ↗",mediaTitle:"Nghe lời kể – Xem điệu hát",mediaDesc:"Tư liệu âm thanh và hình ảnh do cộng đồng cung cấp, có thông tin nguồn và sự đồng thuận khi công bố.",
    cultureTitle:"Văn hóa trong nhịp sống",cultureDesc:"Khám phá trang phục, nhà sàn, nhạc cụ, lễ hội, phong tục và tri thức của cộng đồng H'rê.",
    discoverCulture:"Tìm hiểu các chủ đề ↗",artisansTitle:"Người giữ hồn di sản",artisansDesc:"Gặp gỡ những người gìn giữ và trao truyền tiếng nói, câu chuyện và làn điệu dân gian.",
    learningTitle:"Em tìm hiểu văn hóa H'rê",learningDesc:"Cùng đọc, nghe, đặt câu hỏi và sưu tầm tư liệu văn hóa tại địa phương.",
    learn1:"Đọc một câu chuyện",learn2:"Lắng nghe một làn điệu",learn3:"Tìm hiểu một nghệ nhân",
    quote:"Một di sản chỉ thực sự sống khi được lắng nghe, trân trọng và trao truyền.",quoteCredit:"THÔNG ĐIỆP CỦA KHO TÀNG VĂN HÓA H'RÊ",
    footerDesc:"Không gian số giới thiệu, học tập và lan tỏa những giá trị văn hóa của dân tộc H'rê.",footerExplore:"Khám phá",footerContact:"Thông tin dự án",
    qrTitle:"Chia sẻ tư liệu này",qrDesc:"Quét mã QR để mở trực tiếp nội dung trên website."
  }
};
function safe(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function categoryName(type){return ({story:"Truyện cổ",legend:"Truyền thuyết",song:"Dân ca"}[type]||"Tư liệu văn hóa");}
function renderStories(){
  const q=($("#searchInput").value||"").toLocaleLowerCase("vi");
  const cat=$("#categoryFilter").value;
  const items=(data.stories||[]).filter(x=>(cat==="all"||x.type===cat)&&[x.title,x.summary,x.narrator,x.location].join(" ").toLocaleLowerCase("vi").includes(q));
  $("#storyGrid").innerHTML=items.map((x,i)=>`
    <article class="content-card" tabindex="0" data-id="${safe(x.id)}" aria-label="Mở ${safe(x.title)}">
      <div class="card-art">${x.image?`<img src="${safe(x.image)}" alt="">`:`<span class="art-symbol">${x.type==="song"?"♫":x.type==="legend"?"◇":"❧"}</span>`}<span class="card-type">${categoryName(x.type)}</span></div>
      <div class="card-info"><h3>${safe(x.title)}</h3><p>${safe(x.summary||"Mở để xem nội dung tư liệu.")}</p>
      <div class="card-foot"><span>${safe(x.location||"Địa phương: chưa bổ sung")}</span><b>XEM TƯ LIỆU ↗</b></div></div>
    </article>`).join("");
  $("#emptyState").hidden=items.length>0;
  document.querySelectorAll(".content-card").forEach(card=>{
    const open=()=>openDetail((data.stories||[]).find(x=>x.id===card.dataset.id));
    card.addEventListener("click",open);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
  });
}
function youtubeEmbed(url){
  try{const u=new URL(url);let id="";if(u.hostname.includes("youtu.be"))id=u.pathname.slice(1);else if(u.hostname.includes("youtube.com"))id=u.searchParams.get("v")||u.pathname.split("/").pop();return id?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`:"";}catch(e){return "";}
}
function renderMedia(){
  $("#mediaGrid").innerHTML=(data.media||[]).map(m=>{
    let player="";
    if(m.url&&m.kind==="audio")player=`<audio controls preload="none" src="${safe(m.url)}">Trình duyệt không hỗ trợ audio.</audio>`;
    else if(m.url&&m.kind==="video")player=`<video controls preload="metadata" src="${safe(m.url)}"></video>`;
    else if(m.url&&m.kind==="youtube"){const embed=youtubeEmbed(m.url);player=embed?`<iframe loading="lazy" src="${embed}" title="${safe(m.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`:`<a href="${safe(m.url)}" target="_blank" rel="noopener">Mở video ↗</a>`;}
    else player=`<div class="media-placeholder">♫</div><p><em>Chưa có tệp. Thầy cập nhật đường dẫn trong data.js.</em></p>`;
    return `<article class="media-card"><span class="media-label">${m.kind==="audio"?"AUDIO · MP3":m.kind==="youtube"?"VIDEO · YOUTUBE":"VIDEO"}</span><h3>${safe(m.title)}</h3><p>${safe(m.description||"")}</p>${player}<p class="media-label">${safe(m.credit||"")}</p></article>`;
  }).join("");
}
function renderTopics(){ $("#topicGrid").innerHTML=(data.topics||[]).map(t=>`<article class="topic-card"><span>${safe(t.icon||"✧")}</span><h3>${safe(t.title)}</h3><p>${safe(t.description)}</p></article>`).join("");}
function renderArtisans(){ $("#artisanGrid").innerHTML=(data.artisans||[]).map(a=>`<article class="artisan-card"><div class="artisan-avatar">✺</div><div><h3>${safe(a.name)}</h3><p>${safe(a.role)} · ${safe(a.place)}</p><p>${safe(a.note||"")}</p></div></article>`).join("");}
function openDetail(item){
  if(!item)return;activeItem=item;activeBodyLang="vi";
  $("#modalCategory").textContent=categoryName(item.type);
  $("#modalTitle").textContent=item.title||"Tư liệu văn hóa H'rê";
  $("#modalMeta").textContent=[item.narrator&&"Người kể: "+item.narrator,item.location&&"Địa phương: "+item.location].filter(Boolean).join(" · ");
  document.querySelectorAll(".language-tabs button").forEach(b=>b.classList.toggle("active",b.dataset.lang==="vi"));
  renderModalBody();
  let media="";
  if(item.audio)media+=`<p><b>Nghe giọng kể / bản thu:</b></p><audio controls preload="none" src="${safe(item.audio)}"></audio>`;
  if(item.video){const e=youtubeEmbed(item.video);media+=e?`<iframe src="${e}" title="Video tư liệu" allowfullscreen></iframe>`:`<a href="${safe(item.video)}" target="_blank" rel="noopener">Xem video tư liệu ↗</a>`;}
  $("#modalMedia").innerHTML=media;
  $("#modalSource").textContent="Nguồn tư liệu: "+(item.source||"Chưa bổ sung. Vui lòng cập nhật nguồn trước khi công bố.");
  $("#detailModal").classList.add("open");$("#detailModal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  $("#qrcode").innerHTML="";
  const url=new URL(location.href);url.hash="item="+encodeURIComponent(item.id);
  if(window.QRCode)new QRCode($("#qrcode"),{text:url.href,width:100,height:100,colorDark:"#244b38",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
}
function renderModalBody(){const val=activeBodyLang==="hre"?(activeItem.hre||"Chưa có nguyên bản tiếng H'rê được xác minh."): (activeItem.vi||activeItem.summary||"Chưa có nội dung.");$("#modalBody").textContent=val;}
function closeModal(){ $("#detailModal").classList.remove("open");$("#detailModal").setAttribute("aria-hidden","true");document.body.style.overflow=""; }
function setLanguage(lang){
  currentLang=lang;document.documentElement.lang=lang==="vi"?"vi":"vi";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[lang][key])el.innerHTML=translations[lang][key];});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const key=el.dataset.i18nPlaceholder;if(translations[lang][key])el.placeholder=translations[lang][key];});
  $("#langSwitch").textContent=lang==="vi"?"H'rê / VI":"VI / H'rê";
}
$("#searchInput").addEventListener("input",renderStories);$("#categoryFilter").addEventListener("change",renderStories);
$("#langSwitch").addEventListener("click",()=>setLanguage(currentLang==="vi"?"hre":"vi"));
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
$("#modalClose").addEventListener("click",closeModal);
$("#detailModal").addEventListener("click",e=>{if(e.target.dataset.close)closeModal();});
document.querySelectorAll(".language-tabs button").forEach(b=>b.addEventListener("click",()=>{activeBodyLang=b.dataset.lang;document.querySelectorAll(".language-tabs button").forEach(x=>x.classList.toggle("active",x===b));renderModalBody();}));
$("#printQr").addEventListener("click",()=>{const img=$("#qrcode img");const canvas=$("#qrcode canvas");const src=img?img.src:(canvas?canvas.toDataURL("image/png"):"");if(!src){alert("Chưa tạo được mã QR. Vui lòng thử lại.");return;}const w=window.open("");if(!w){alert("Trình duyệt đang chặn cửa sổ in. Hãy cho phép cửa sổ bật lên.");return;}w.document.write(`<title>QR H'rê Heritage</title><img src="${src}" onload="window.print()">`);w.document.close();});
$("#year").textContent=new Date().getFullYear();
$("#projectOwner").textContent=data.projectOwner||"Bổ sung thông tin";
renderStories();renderMedia();renderTopics();renderArtisans();
const hash=decodeURIComponent(location.hash||"");if(hash.startsWith("#item=")){const id=hash.slice(6);const found=(data.stories||[]).find(x=>x.id===id);if(found)openDetail(found);}
