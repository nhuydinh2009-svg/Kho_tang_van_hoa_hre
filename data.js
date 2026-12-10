/*
  KHO TÀNG VĂN HÓA H'RÊ – TỆP DỮ LIỆU DO THẦY QUẢN LÝ
  Cách cập nhật: thêm/sửa/xóa các mục trong các mảng bên dưới.
  Không đưa nội dung chưa xác minh thành truyện/dân ca truyền thống.
  audio/video: dùng URL tệp được phép chia sẻ hoặc link YouTube.
  hre: nguyên bản tiếng H'rê đã được người am hiểu kiểm tra.
  vi: bản dịch/diễn giải tiếng Việt.
*/
window.HRE_DATA = {
  projectOwner: "Bổ sung đơn vị/nhóm thực hiện và thông tin liên hệ",
  stories: [
    {
      id: "tu-lieu-mau-01",
      type: "story",
      title: "Mục tư liệu mẫu – thay bằng tên truyện đã xác minh",
      summary: "Đây là thẻ mẫu để thầy hình dung cách trình bày. Chưa phải truyện dân gian H'rê.",
      hre: "Chưa có văn bản tiếng H'rê được xác minh. Thầy bổ sung nguyên bản sau khi đối chiếu với người kể/người am hiểu.",
      vi: "Thầy thay phần này bằng nội dung truyện đã sưu tầm, ghi âm hoặc ghi chép và xác minh. Nên giữ cách kể nguyên bản, ghi chú dị bản nếu có.",
      narrator: "Bổ sung tên nghệ nhân/người kể",
      location: "Bổ sung xã/thôn/địa phương",
      source: "Bổ sung người cung cấp tư liệu, ngày sưu tầm và sự đồng thuận công bố",
      image: "",
      audio: "",
      video: ""
    }
  ],
  media: [
    {
      id: "am-thanh-mau",
      kind: "audio",
      title: "Bản thu giọng kể nghệ nhân – tư liệu mẫu",
      description: "Thay URL bằng tệp MP3 đã được người kể đồng ý cho công bố.",
      url: "",
      credit: "Bổ sung tên người kể, địa phương và ngày ghi âm"
    },
    {
      id: "video-mau",
      kind: "youtube",
      title: "Video dân ca H'rê – tư liệu mẫu",
      description: "Dán đường dẫn video YouTube được phép nhúng.",
      url: "",
      credit: "Bổ sung nghệ nhân/đội diễn, địa phương và nguồn video"
    }
  ],
  topics: [
    {icon:"▧", title:"Trang phục & thổ cẩm", description:"Hoa văn, kỹ thuật dệt, trang phục và ý nghĩa trong đời sống."},
    {icon:"⌂", title:"Nhà sàn & làng", description:"Không gian cư trú, sinh hoạt gia đình và cộng đồng."},
    {icon:"♫", title:"Nhạc cụ & cồng chiêng", description:"Nhạc cụ, chiêng Ba và không gian diễn xướng."},
    {icon:"✿", title:"Lễ hội & phong tục", description:"Nghi lễ, tập quán và sinh hoạt văn hóa truyền thống."},
    {icon:"◈", title:"Ẩm thực", description:"Món ăn, cách chế biến và tri thức bản địa."},
    {icon:"⌁", title:"Tiếng nói & tri thức", description:"Từ ngữ, cách gọi, kinh nghiệm và tri thức dân gian."},
    {icon:"❖", title:"Nghề thủ công", description:"Đan lát, dệt và các nghề truyền thống."},
    {icon:"♧", title:"Thiên nhiên & quê hương", description:"Cảnh quan, sông suối, núi rừng trong ký ức cộng đồng."}
  ],
  artisans: [
    {name:"Bổ sung tên nghệ nhân", role:"Nghệ nhân / người kể chuyện", place:"Địa phương", note:"Bổ sung tiểu sử ngắn và nội dung đã được người giới thiệu xác nhận."},
    {name:"Bổ sung tên người lưu giữ dân ca", role:"Người thực hành dân ca", place:"Địa phương", note:"Ghi rõ đóng góp, tư liệu và sự đồng ý khi đăng hình/ghi âm."}
  ]
};
