# KHO TÀNG VĂN HÓA H'RÊ – H'RÊ HERITAGE

Website tĩnh, responsive, có thể xuất bản miễn phí bằng GitHub Pages.

## 1. Cấu trúc thư mục
- `index.html`: khung trang và các khu vực nội dung.
- `styles.css`: giao diện, màu sắc, bố cục và hiển thị trên điện thoại.
- `data.js`: dữ liệu truyện, dân ca, nghệ nhân, chủ đề văn hóa và tư liệu nghe/xem.
- `app.js`: tìm kiếm, lọc, chuyển ngôn ngữ, cửa sổ đọc và QR Code.
- `admin.html`: trang quản lý nội dung bằng biểu mẫu, không cần sửa code.

## 2. Chạy thử trên máy tính
Giải nén thư mục. Nhấp đúp `index.html` để mở bằng Chrome/Edge. Cần có Internet để tải font và thư viện QR Code từ CDN.

## 3. Cập nhật nội dung (không cần sửa code)
Mở `admin.html` bằng Chrome/Edge. Thầy có thể thêm, sửa, xóa truyện/dân ca, bản thu âm/video và thông tin nghệ nhân bằng biểu mẫu. Dữ liệu nháp được lưu trong trình duyệt trên máy tính đang dùng.

Sau khi cập nhật, nhấn **Xuất tệp data.js**. Đăng nhập GitHub, mở repository của website, tải tệp `data.js` mới lên và chọn ghi đè tệp cũ (Commit changes). Website công khai sẽ cập nhật sau khi GitHub Pages triển khai xong. Nên nhấn **Sao lưu dữ liệu JSON** định kỳ để lưu một bản dự phòng.

Nếu muốn chỉnh sửa thủ công, mở `data.js` bằng Notepad hoặc VS Code. Chỉ sửa nội dung trong các mảng `stories`, `media`, `topics`, `artisans`.
- `id`: mã duy nhất, không dấu, không khoảng trắng. Ví dụ `truyen-ke-ve-song-re`.
- `type`: `story` (truyện cổ), `legend` (truyền thuyết), `song` (dân ca).
- `title`: tên tư liệu.
- `summary`: giới thiệu ngắn.
- `hre`: nguyên bản tiếng H'rê đã được kiểm tra.
- `vi`: bản dịch/diễn giải tiếng Việt.
- `narrator`: người kể/nghệ nhân.
- `location`: địa phương sưu tầm.
- `source`: nguồn, ngày sưu tầm và tình trạng đồng thuận công bố.
- `image`: URL ảnh công khai (để trống nếu chưa có).
- `audio`: URL MP3 công khai (để trống nếu chưa có).
- `video`: URL YouTube hoặc video công khai (để trống nếu chưa có).

Ví dụ một bản ghi (sao chép vào mảng stories, sau đó thay nội dung thật):
```js
{
  id: "ten-tu-lieu-moi",
  type: "story",
  title: "Tên câu chuyện đã xác minh",
  summary: "Tóm tắt ngắn gọn.",
  hre: "Nguyên bản tiếng H'rê đã được người am hiểu kiểm tra.",
  vi: "Bản dịch tiếng Việt đã được đối chiếu.",
  narrator: "Tên người kể",
  location: "Thôn/xã, tỉnh",
  source: "Người cung cấp; ngày ghi nhận; đã đồng ý công bố",
  image: "https://example.org/anh.jpg",
  audio: "https://example.org/giong-ke.mp3",
  video: ""
}
```
Không dùng URL `example.org` trong nội dung thật. Mỗi bản ghi phải cách nhau bằng dấu phẩy.

### Thêm bản thu âm
Trong `media`, thêm:
```js
{
  id: "ban-thu-01",
  kind: "audio",
  title: "Tên bản thu",
  description: "Mô tả",
  url: "https://duong-dan-cong-khai/ban-thu.mp3",
  credit: "Người thể hiện, địa phương, ngày ghi âm"
}
```
`kind` có thể là `audio`, `video` hoặc `youtube`. Với YouTube, dán URL video đầy đủ vào `url`.

### Thêm nghệ nhân
Trong mảng `artisans`, thêm:
```js
{name:"Họ tên", role:"Nghệ nhân kể chuyện", place:"Địa phương", note:"Giới thiệu ngắn đã được xác nhận."}
```

## 4. Xuất bản miễn phí bằng GitHub Pages
1. Tạo/đăng nhập tài khoản tại https://github.com/
2. Tạo repository mới tên `kho-tang-van-hoa-hre`, chọn **Public**.
3. Tải lên toàn bộ các tệp trong thư mục (index.html, styles.css, data.js, app.js, admin.html, README.md).
4. Vào **Settings → Pages**.
5. Ở **Build and deployment**, chọn **Deploy from a branch**.
6. Branch chọn `main`, folder chọn `/(root)`, nhấn **Save**.
7. Chờ GitHub triển khai. Địa chỉ thường có dạng:
   `https://TEN-TAI-KHOAN.github.io/kho-tang-van-hoa-hre/`

Mỗi lần sửa nội dung `data.js`, tải bản mới lên repository và chọn Commit changes. GitHub Pages sẽ tự triển khai lại.

## 5. Tạo QR Code
Mở từng tư liệu trên website. QR Code xuất hiện trong cửa sổ chi tiết. Chọn **In / lưu mã QR** để in hoặc lưu thành PDF/ảnh từ hộp thoại in của trình duyệt. QR trỏ đến địa chỉ website công khai và mã định danh tư liệu.

## 6. Lưu ý quan trọng về song ngữ và bản quyền
- Nút H'rê / VI hiện là chuyển chế độ giới thiệu; nội dung tiếng H'rê của từng tư liệu hiển thị trong tab riêng. Chỉ nhập nguyên bản sau khi người nói/người am hiểu kiểm tra; không tự dịch hoặc tự tạo tiếng H'rê.
- Chưa có bản ghi âm/video thật trong gói mẫu. Thầy cần thêm URL công khai được phép nhúng.
- Xin phép nghệ nhân/người biểu diễn trước khi ghi âm, ghi hình và đăng công khai; ghi tên người cung cấp, địa phương, thời gian, nguồn và phạm vi đồng thuận.
- Không đưa số điện thoại, địa chỉ riêng hoặc thông tin cá nhân nhạy cảm của người tham gia lên website khi chưa có sự đồng ý.
- GitHub Pages là hosting tĩnh, không có đăng nhập quản trị nội dung tích hợp. `data.js` là tệp công khai; thầy quản lý qua tài khoản GitHub và không đưa mật khẩu/khóa bí mật vào mã nguồn.
- QR Code cần được tạo lại nếu đổi tên miền hoặc đường dẫn website.
- Ảnh nền trang chủ hiện là ảnh minh họa tải từ Unsplash; nên thay bằng ảnh địa phương đã được phép sử dụng trước khi giới thiệu chính thức.

## 7. Thay ảnh nền
Mở `styles.css`, tìm `.hero` và thay URL ảnh trong `background` bằng đường dẫn ảnh đã được phép sử dụng. Ảnh nên ngang, độ phân giải tốt, có vùng tối để chữ trắng dễ đọc.
