# Bản đồ thực hiện nhiệm vụ – Đảng bộ thành phố Đồng Nai

Trang tĩnh theo dõi thực hiện Bộ tiêu chí ban hành kèm Quy định số 847-QĐ/TU của 101 đảng bộ trực thuộc Thành ủy. Trang đọc trực tiếp CSDL đánh giá trên Google Sheets và thư mục "Báo cáo đơn vị" trên Google Drive **bằng quyền của chính tài khoản Google đăng nhập**. Không có máy chủ, không cơ sở dữ liệu riêng, không lưu bản sao số liệu.

Đưa lên Netlify hoặc GitHub Pages như một thư mục tĩnh: không cần cài đặt, không cần lệnh build.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang chính |
| `assets/js/config.js` | **Tệp cấu hình duy nhất cần sửa**: Client ID, mã bảng tính, mã thư mục, mốc năm, vùng đọc |
| `assets/js/dn-runtime.js` | Đọc Google Sheets, Google Drive; chạy các phép tính và biểu đồ |
| `assets/js/dn-khoi-dong.js` | Đăng nhập Google, làm mới; giao diện sáng mặc định cho mọi người (không theo cài đặt sáng/tối của trình duyệt), người xem bấm nút **Đảo màu** (biểu tượng nửa vầng tròn) để chuyển sang giao diện tối |
| `assets/js/dn-dau.js` | Chạy sớm trong `<head>`: đặt giao diện người xem đã chọn, quyết định có chạy màn mở đầu hay không (tránh nháy màu) |
| `assets/js/dn-ban-do.js` | Bản đồ phủ hết sân, tự khớp vào khoảng trống giữa các bảng điều khiển nổi; chú giải; ô tìm đảng bộ; khối không theo địa bàn |
| `assets/js/dn-giao-dien.js` | Khung nổi hồ sơ đơn vị, chi tiết nội dung; thanh chọn phần; danh sách cần quan tâm |
| `assets/js/dn-hieu-ung.js` | Bấm vào ô tổng quan thì phóng to thành khung chi tiết |
| `assets/js/dn-ho-so.js` | Hồ sơ đơn vị: số liệu chính, toàn cảnh các nội dung theo màu mức, danh sách cần đôn đốc, chi tiết từng nội dung |
| `assets/js/dn-nhip.js` | Chuyển động: màn mở đầu, chuyển phần, đảo màu, chữ số cuộn, đồng hồ giờ Việt Nam |
| `assets/js/dn-tot-te.js` | Biểu đơn vị làm tốt và đơn vị cần quan tâm (dưới Tổng quan toàn thành phố) |
| `assets/js/dn-nop.js`, `apps-script/NopBaoCao.gs` | Khung nộp báo cáo của đơn vị và ứng dụng nhận tệp (xem mục Nộp báo cáo của đơn vị) |
| `assets/js/dn-xh-nd.js` | Xếp hạng theo từng nội dung đánh giá: theo nội dung, theo đơn vị, bảng màu toàn bộ |
| `assets/js/dn-tinh.js` | **Toàn bộ phép tính**: yêu cầu đến kỳ, mức thực hiện, so với cụm, tiến bộ, xu hướng xếp loại, hạng trong cụm; tham số ở đầu tệp |
| `assets/js/dn-cum.js` | Biểu đồ chấm so trong từng cụm, bốn tình huống, bảng 26 nội dung theo cụm |
| `assets/js/dn-*.js` (còn lại) | Đọc dữ liệu, biểu đồ, bảng |
| `assets/css/nen.css` | **Bảng màu, phông chữ, khoảng cách, bo góc, bóng** dùng chung. Muốn đổi màu, cỡ chữ toàn trang thì sửa ở đây |
| `assets/css/khung.css` | Thanh trên, thanh chọn phần, sân bản đồ và các bảng điều khiển nổi, cửa đăng nhập, bố cục theo cỡ màn hình |
| `assets/css/thanh-phan.css` | Nút, ô chọn, ô tìm, thẻ, ô tổng quan, bản đồ, chú giải, bảng, biểu đồ |
| `assets/css/khung-noi.css` | Khung nổi hồ sơ đơn vị, chi tiết nội dung, khung phóng to |
| `assets/css/chuyen-dong.css` | Toàn bộ chuyển động (tự tắt khi thiết bị đặt giảm chuyển động) |
| `assets/css/fonts.css`, `assets/fonts/` | Phông tự lưu trữ: Archivo (tiêu đề, chữ số lớn) và Be Vietnam Pro (chữ đọc); giấy phép SIL Open Font License (`OFL-Archivo.txt`, `OFL-BeVietnamPro.txt`) |
| `assets/js/dn-bao-cao.js` | Xuất báo cáo Word (.docx) của từng đảng bộ và toàn thành phố, tạo ngay trên trình duyệt |
| `assets/co-bay.svg` | Biểu tượng hai lá cờ tung bay dạng tệp riêng, dùng khi cần in ấn, tài liệu |
| `data/dong_nai_ban_do.json` | Ranh giới 95 xã, phường (dữ liệu địa giới công khai, đã giản lược) |
| `netlify.toml` | Tiêu đề bảo mật khi đưa lên Netlify |

## Bước 1. Tạo Client ID đăng nhập Google (làm một lần)

1. Vào https://console.cloud.google.com bằng tài khoản quản trị CSDL, tạo một dự án mới (ví dụ `btc-tu-dong-nai-ban-do`).
2. Mục **APIs & Services → Library**: bật **Google Sheets API** và **Google Drive API**.
3. Mục **Google Auth Platform** (hoặc **OAuth consent screen**):
   - Đối tượng sử dụng: chọn **Internal** nếu tài khoản thuộc Google Workspace của cơ quan; chọn **External** nếu dùng Gmail cá nhân, giữ trạng thái **Testing** và thêm email từng người được xem vào **Test users**.
   - Phạm vi truy cập (Data access): `.../auth/spreadsheets.readonly`, `.../auth/drive.metadata.readonly`, `.../auth/userinfo.email`. Đều là quyền **chỉ đọc**; trang không đọc nội dung tệp trên Drive, chỉ đọc tên tệp và ngày tạo.
4. Mục **Clients → Create client**: loại **Web application**. Ở **Authorized JavaScript origins** thêm đúng địa chỉ trang (không có dấu `/` cuối), ví dụ:
   - `https://ten-trang.netlify.app` (Netlify) hoặc `https://ten-tai-khoan.github.io` (GitHub Pages);
   - `http://localhost:8000` nếu muốn thử trên máy.
   Không cần Authorized redirect URIs.
5. Sao chép **Client ID** (dạng `....apps.googleusercontent.com`) dán vào `clientId` trong `assets/js/config.js`.

Với ứng dụng External ở trạng thái Testing, lần đầu đăng nhập Google hiện thông báo ứng dụng chưa được xác minh; người xem bấm **Tiếp tục**. Chỉ những email có trong Test users mới đăng nhập được.

### Chỉ xin quyền đọc Google Sheets (tùy chọn)

Đặt `dungDrive: false` trong `config.js` thì trang chỉ xin một quyền đọc Google Sheets, không xin quyền xem tên tệp trên Drive; khi đó bỏ phạm vi `drive.metadata.readonly` ở Bước 1. Phần Tiếp nhận báo cáo chỉ dựa vào sổ BAO_CAO của CSDL, không còn trạng thái "đã nộp lên Drive nhưng chưa xử lý".

## Bước 2. Đưa trang lên mạng

### Cách A – Netlify (khuyến nghị)

- Nhanh nhất: vào https://app.netlify.com/drop, kéo thả cả thư mục này.
- Hoặc đẩy thư mục lên một kho GitHub **riêng tư** (private), rồi trên Netlify chọn **Add new site → Import an existing project**, chọn kho; mục *Build command* để trống, *Publish directory* là `.`. Mỗi lần sửa `config.js` và đẩy lên GitHub, Netlify tự cập nhật.
- Đổi tên trang trong **Site configuration → Change site name**, rồi thêm địa chỉ `https://<tên>.netlify.app` vào Authorized JavaScript origins (Bước 1, mục 4).

### Cách B – GitHub Pages

1. Tạo kho trên GitHub, tải toàn bộ thư mục này lên nhánh `main` (giữ tệp `.nojekyll`).
2. **Settings → Pages → Build and deployment**: Source *Deploy from a branch*, Branch `main`, thư mục `/ (root)`.
3. Địa chỉ trang có dạng `https://<tài-khoản>.github.io/<tên-kho>/`; thêm `https://<tài-khoản>.github.io` vào Authorized JavaScript origins.

Lưu ý: với gói GitHub miễn phí, kho dùng cho GitHub Pages phải để công khai, tức mã nguồn (kể cả mã bảng tính, mã thư mục trong `config.js`) ai cũng xem được. Mã này không cấp quyền đọc số liệu, nhưng nếu muốn kín hơn thì dùng Cách A với kho riêng tư.

## Bước 3. Cấp quyền xem cho từng người

- Chia sẻ **đích danh** bảng tính CSDL (quyền Người xem) và thư mục "Báo cáo đơn vị" (quyền Người xem) cho email từng thành viên Tổ thẩm định, lãnh đạo cần theo dõi.
- Không bật "Bất kỳ ai có đường liên kết".
- Nếu ứng dụng là External: thêm các email này vào Test users (tối đa 100 người).
- Người chưa được chia sẻ vẫn mở được trang nhưng chỉ thấy khung trang và thông báo chưa có quyền.

## Thử trên máy trước khi đưa lên

```
cd thu-muc-trang
python -m http.server 8000
```

Mở http://localhost:8000 (đã thêm vào Authorized JavaScript origins ở Bước 1). Mở trực tiếp tệp `index.html` bằng đường dẫn `file://` sẽ không chạy được.

## Việc đầu mỗi năm

- Sửa `tuNgay` trong `config.js` thành ngày 01/01 của năm mới (ví dụ `'2027-01-01T00:00:00Z'`).
- Cập nhật Năm đánh giá tại bảng THAM_SO; nhập chỉ tiêu giao vào CHI_TIEU.
- Bộ tiêu chí hoặc số đơn vị thay đổi số dòng thì nới các vùng trong `vung` của `config.js` (ví dụ `BAO_CAO!A1:N3000` khi sổ báo cáo vượt 3.000 dòng).
- Trang đọc cột theo tên tiêu đề ở dòng 1 của từng bảng: đổi tên, chèn hoặc xóa cột trong CSDL thì phải sửa bộ đọc tương ứng trong `assets/js/dn-du-lieu.js`.

## Cờ Đảng, cờ Tổ quốc trên thanh trên

- Biểu tượng hai lá cờ tung bay (cờ Đảng bên trái, cờ Tổ quốc bên phải theo hướng người xem, lá cờ Tổ quốc phủ một phần lá cờ Đảng) dựng lại bằng nét vẽ SVG từ hình mẫu do Ban cung cấp: cạnh lượn trơn, nền đỏ tươi `#DA251D`, búa liềm và ngôi sao vàng tươi `#FFFF00`; ngôi sao năm cánh đều, búa liềm dò nét theo hình mẫu. Trên thanh đỏ, cờ có viền trắng để tách nền.
- Không kéo giãn, không tạo hiệu ứng làm biến dạng hình cờ; màn mở đầu chỉ có vệt sáng lướt qua mặt cờ.
- Biểu tượng nhỏ trên thẻ trình duyệt (`assets/favicon.svg`) là cờ Đảng tỷ lệ 2:3, búa liềm đường kính bằng 4/10 chiều ngang (Quy định số 99-QĐ/TW năm 2023), hình búa liềm theo biểu tượng "hammer-sickle" của bộ Material Design Icons (giấy phép Pictogrammers Free License).

## Xuất báo cáo

- **Toàn thành phố:** nút *Xuất báo cáo toàn thành phố* ở bảng bên trái bản đồ. Tệp Word gồm: tình hình chung; tiếp nhận báo cáo theo tháng (kèm danh sách đơn vị chưa có báo cáo tháng đang chọn ở mục Tiếp nhận báo cáo); kết quả theo cụm cùng điều kiện; kết quả 26 nội dung của đảng bộ xã, phường, nêu rõ nội dung chênh theo điều kiện; đảng bộ cần tập trung đôn đốc; phụ lục khổ ngang toàn bộ 101 đảng bộ.
- **Từng đơn vị:** mở hồ sơ đơn vị (bấm xã, phường trên bản đồ, tìm trong ô tìm đảng bộ hoặc bấm một dòng ở bảng xếp hạng), bấm *Xuất báo cáo đơn vị*. Tệp gồm: tình hình chung; kết quả theo lĩnh vực; nội dung cần tập trung chỉ đạo, đôn đốc; kết quả từng nội dung.
- Thể thức văn bản Đảng: khổ A4, Times New Roman, lề trên, dưới 2 cm, trái 3 cm, phải 1,5 cm, số trang giữa đầu trang từ trang 2. Số ký hiệu, nơi nhận, chữ ký để trống hoặc ghi sẵn để chỉnh trong Word trước khi ban hành.
- **In trang (Ctrl+P):** in đúng phần đang mở, khổ A4, nền trắng; mục Xếp hạng và Tiếp nhận báo cáo in ngang.
- Tệp tạo ngay trên máy người xem từ số liệu đang hiển thị, không gửi đi đâu; số liệu là tạm tính phục vụ theo dõi tiến độ, không gồm kết quả thẩm định.

## Cách tính và so sánh cùng điều kiện

Mã tính nằm trong `assets/js/dn-tinh.js`, chạy ngay trong trình duyệt, không ghi gì vào bảng tính. Công thức mức, điểm, xếp loại của CSDL giữ nguyên; từ kỳ tháng 12 các số trên trang trùng khớp với CSDL.

**Ba câu hỏi cho mỗi đảng bộ**

| Chỉ số | Cách tính | Trả lời câu hỏi |
|---|---|---|
| Mức thực hiện (%) | Số liệu ÷ yêu cầu tính đến kỳ, bình quân theo hệ số khó của các nội dung đo được bằng số; 100% là vừa đủ yêu cầu | Làm được bao nhiêu phần việc được giao? |
| So với cụm (điểm %) | Chênh so với mức giữa (trung vị) của cụm, chỉ trên những nội dung cả hai bên cùng có số liệu | Hơn hay kém các nơi có điều kiện tương tự? |
| Tiến bộ (điểm %) | Chênh so với chính đơn vị ở kỳ báo cáo trước | Đang tiến hay lùi? |

- **Yêu cầu đến kỳ.** Nội dung lũy kế cả năm (thu ngân sách, giải ngân, kết nạp đảng viên...) lấy kế hoạch năm chia đều theo số tháng đã qua, không đòi cao hơn mức “Đạt”. Đơn vị đang đúng tiến độ ghi là **Đúng tiến độ** và tính như Đạt, không bị ghi “Không đạt” chỉ vì chưa hết năm. Giao quân làm theo đợt nên không chia theo tháng.
- **Nội dung định tính, xếp loại, chỉ số** do cấp trên công bố không đổi thành phần trăm, chỉ xét theo mức.
- **Bốn tình huống** ghép hai chỉ số đầu: đủ yêu cầu, hơn cụm (nhân rộng); đủ yêu cầu, kém cụm (còn dư địa, có thể giao cao hơn); chưa đủ yêu cầu, hơn cụm (vướng điều kiện chung, cấp trên cần tháo gỡ); chưa đủ yêu cầu, kém cụm (tập trung đôn đốc).
- **Nội dung chênh theo điều kiện** (mục 26 nội dung): tỷ lệ đơn vị đáp ứng ở cụm cao nhất và cụm thấp nhất chênh từ 30 điểm phần trăm, và chênh lệch vượt mức ngẫu nhiên (kiểm định khi bình phương, mức ý nghĩa 1%). Đây là những nội dung nên giao chỉ tiêu riêng cho từng cụm.
- **Khó chung, riêng đơn vị** (hồ sơ đơn vị): nội dung chưa đạt mà dưới một nửa cụm đáp ứng được ghi *Khó chung*; từ 80% cụm đã đáp ứng ghi *Riêng đơn vị*.
- **Tỷ lệ xuất sắc** (mặc định 20%, lấy từ THAM_SO) tính ngay trong từng cụm: nhãn *trong 20%* ở bảng xếp hạng. Đây là số tham khảo khi xét, không phải kết quả xếp loại.

**Cụm điều kiện** lấy ở cột U “Cụm điều kiện” của TONG_HOP; đổi cụm cho một đơn vị thì sửa ô đó rồi bấm làm mới. Cột trống thì trang so theo Nhóm.

**Tham số** (đầu tệp `dn-tinh.js`, sửa một chỗ là đổi toàn trang):

| Tên | Giá trị | Ý nghĩa |
|---|---|---|
| `tran` | 120 | Một nội dung chỉ được tính tối đa 120% khi lấy bình quân, để một khoản đột biến không che các nội dung yếu |
| `toiThieuCum` | 5 | Cụm phải có ít nhất 5 đơn vị có số liệu mới so |
| `phuToiThieu` | 50 | Đơn vị phải có số liệu ở từ 50% trọng số các nội dung cụm đã báo cáo mới so với cụm |
| `mucToiThieu` | 50 | Phải có mức ở từ 50% số nội dung mới nêu xu hướng xếp loại và xếp hạng theo điểm |
| `bangNhau` | 1 | Chênh dưới 1 điểm % coi như ngang nhau |
| `chiTieuThap` | 0,6 | Chỉ tiêu đơn vị tự đề ra dưới 60% mức giữa của cụm thì nhắc kiểm tra lại |

## Giao diện

- Mỗi tệp CSS, JS trong `index.html` có đuôi `?v=...`; khi sửa tệp nào thì đổi số đó để trình duyệt của người xem tải bản mới ngay.

- **Thanh trên:** tên trang, bốn phần, nút làm mới, nút đảo màu, nút tài khoản (chữ cái đầu của email; bấm để xem email và Đăng xuất).
- **Bản đồ là trang.** Phần Bản đồ mở ra là thấy ngay bản đồ phủ hết màn hình, đặt trên một sân màu xanh dương đậm có hoa văn vòng tròn đồng tâm rất nhạt (gợi mặt trống đồng). Bên trái: tiêu đề, tỷ lệ đạt và ba số phụ đặt thẳng lên sân, nút xuất báo cáo, bảng chỉ số tô màu và chú giải. Bảng bên phải: ô tìm đảng bộ (gõ tên hoặc mã, không cần dấu; phím `/` đưa con trỏ vào ô), danh sách cần quan tâm, các đảng bộ không theo địa bàn. Giữ `Ctrl` (máy Mac: `⌘`) và lăn chuột để phóng to bản đồ.
- **Hai chất liệu.** Mặt lam (xanh dương đậm, chữ trắng) cho phần khung: thanh trên, sân bản đồ, dải tiêu đề của từng phần, đầu các khung nổi, cửa đăng nhập. Giấy trắng mực đen cho số liệu: thẻ, bảng, biểu đồ. Các bảng nổi trên sân bản đồ là mặt lam sẫm đặc, không dùng kính mờ, để kéo và phóng bản đồ không giật.
- **Màu đỏ chỉ còn hai chỗ:** lá cờ, và trong số liệu với nghĩa chưa đạt, không hoàn thành. Vàng của sao cờ là điểm nhấn nhỏ: vạch dưới phần đang mở, gạch ngắn dưới tiêu đề, dấu % của số chính.
- **Thang màu mức** (xuất sắc, tốt, hoàn thành, không hoàn thành; Vượt, Đạt, Không đạt) dùng một bộ màu thống nhất ở bản đồ, biểu đồ, bảng và hồ sơ đơn vị; khai báo trong `assets/css/nen.css` (các biến `--m-*`). Bốn màu xếp loại đã được kiểm bằng phép đo khoảng cách màu để người khó phân biệt đỏ, lục vẫn tách được.
- **Chữ phải đọc được trên mọi nền.** Chữ thường đạt độ tương phản từ 4,5:1 với nền ở cả giao diện sáng và tối (đã đo trên ảnh chụp từng màn hình). Tên xã, phường trên bản đồ tự chọn màu chữ theo màu tô của đơn vị: nền tô sẫm dùng chữ trắng viền sẫm, nền tô sáng dùng chữ mực viền trắng. Khi thêm màu mới, dùng các biến chữ trong `assets/css/nen.css` (`--color-fg`, `--color-fg-muted`, `--muc-3`, `--do-chu`), không làm mờ chữ bằng `opacity`.
- Màn hình vừa (máy tính bảng): bản đồ đứng yên bên phải, các bảng xếp dọc bên trái. Điện thoại: các khối xếp dọc, thanh chọn phần nằm dưới cùng, hồ sơ đơn vị trượt từ dưới lên.

## Chuyển động

- Màn mở đầu (rèm đỏ, hai lá cờ, dòng "Ban Tổ chức Thành ủy Đồng Nai, Cơ sở dữ liệu") chạy khoảng 2 giây, mỗi thẻ trình duyệt một lần; không chặn thao tác bấm. Rèm kéo lên thì tiêu đề và các bảng điều khiển vào chỗ.
- Bấm thanh chọn phần: phần cũ mờ dần, phần mới trồi lên, trang về đầu; bấm **Đảo màu**: toàn trang hòa sắc sang giao diện kia. Hai hiệu ứng này dùng View Transitions của trình duyệt (Chrome, Edge, Safari bản mới); trình duyệt chưa hỗ trợ thì đổi ngay, không lỗi.
- Số liệu hiện lần đầu: vòng, thanh, cột lớn dần, chữ số cuộn. Không có hiệu ứng trang trí lặp lại khi cuộn trang.
- Thiết bị đặt "giảm chuyển động" (Windows: Cài đặt › Trợ năng › Hiệu ứng hình ảnh; iPhone: Cài đặt › Trợ năng › Chuyển động) thì trang bỏ màn mở đầu và mọi hiệu ứng, nội dung hiện ngay.
- Màu bản đồ, biểu đồ lấy theo biến màu của giao diện nên đổi giao diện không phải tải hoặc vẽ lại số liệu.

## Nộp báo cáo của đơn vị

Nút **Đơn vị nộp báo cáo** (ở cửa đăng nhập), nút mũi tên lên trên thanh trên và nút **Nộp báo cáo thay đơn vị** (mục Tiếp nhận báo cáo) mở khung nộp. Đơn vị chọn tên, nhập **mã nộp báo cáo** do Ban cấp, chọn loại, kỳ, số ký hiệu và tệp (PDF, Word, Excel, mỗi tệp tối đa 20 MB), xác nhận văn bản không có độ mật rồi bấm Nộp báo cáo.

- Khung nộp có hai phần: bên trái là các ô nhập (ô tìm đơn vị gõ không cần dấu; loại báo cáo, tháng, quý, năm chọn bằng nút bấm); bên phải là **Phiếu nộp báo cáo** cho thấy đơn vị, kỳ, số ký hiệu và đúng tên các tệp sẽ lưu trước khi gửi. Gửi xong hiện **Biên nhận** có thời gian tiếp nhận và tên tệp đã lưu để đơn vị chụp lại làm căn cứ.
- Tệp được lưu vào thư mục của đơn vị (đường dẫn ở cột H bảng DON_VI), tự đặt tên theo quy ước `<Mã>_<Kỳ>_<Loại>_<Số ký hiệu>`; tệp thứ hai cùng định dạng là phụ lục `_PL1`, `_PL2`; nộp lại cùng tên thì thêm `_v2`. Mỗi lần nộp được ghi vào bảng NHAT_KY_NOP của CSDL (tự tạo lần đầu).
- Đơn vị **không cần tài khoản Google**, không được cấp quyền vào thư mục Drive hay CSDL: việc lưu tệp do một ứng dụng Google Apps Script chạy dưới quyền chủ thư mục thực hiện. Nhập sai mã 5 lần thì mã của đơn vị bị khóa 15 phút.
- Khi `nopBaoCao` trong `assets/js/config.js` để trống, các nút nộp không hiện.

### Cài đặt (làm một lần, bằng tài khoản Google chủ thư mục "Báo cáo đơn vị" và CSDL)

1. Mở https://script.google.com, bấm **Dự án mới**, đặt tên "Nhận báo cáo đơn vị". Xóa nội dung có sẵn, dán toàn bộ tệp `apps-script/NopBaoCao.gs` của kho này, bấm Lưu.
2. Chọn hàm `taoMaNop` ở thanh trên, bấm **Chạy**, đồng ý cấp quyền (Google cảnh báo ứng dụng chưa xác minh vì là ứng dụng của chính tài khoản: bấm Nâng cao › Đi tới…). Nhật ký thực thi hiện đường dẫn bảng tính **"Mã nộp báo cáo đơn vị… (không chia sẻ)"** trong Drive của anh/chị: gửi mã cho từng đơn vị qua kênh chính thức. Bảng tính này không chia sẻ cho ai; mã chỉ lưu dạng băm trong ứng dụng.
3. Bấm **Triển khai › Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**; *Thực thi với tư cách*: **Tôi**; *Người có quyền truy cập*: **Bất kỳ ai**. Bấm Triển khai, sao chép **URL ứng dụng web** (kết thúc bằng `/exec`).
4. Dán URL vào `nopBaoCao: '...'` trong `assets/js/config.js`, đổi số `?v=` của dòng `config.js` trong `index.html`, đưa lên GitHub.

- Cấp lại mã một đơn vị (lộ mã, đổi cán bộ): sửa `MA_CAP_LAI` ở đầu tệp Apps Script thành mã đơn vị rồi chạy hàm `capLaiMaDonVi`. Cấp lại toàn bộ: chạy `capLaiTatCaMaNop`.
- Sửa mã Apps Script sau này: **Triển khai › Quản lý triển khai › Chỉnh sửa › Phiên bản mới** để giữ nguyên URL.
- Số ký hiệu và tên tệp gốc do đơn vị nhập được làm sạch trước khi ghi vào bảng NHAT_KY_NOP (bỏ ký tự điều khiển; chuỗi mở đầu bằng `=`, `+`, `-`, `@` được thêm dấu nháy đơn để bảng tính không hiểu thành công thức).

## Bảo mật

- Trang chỉ xin quyền đọc; không ghi, không sửa, không xóa dữ liệu trên Sheets hay Drive. Việc lưu tệp đơn vị nộp do ứng dụng Apps Script riêng thực hiện, chỉ tạo tệp mới trong thư mục của đơn vị, không đọc hay xóa tệp có sẵn.
- Mã truy cập do Google cấp chỉ lưu trong thẻ trình duyệt đang mở (sessionStorage), hết hạn sau khoảng 1 giờ, mất khi đóng thẻ hoặc bấm Đăng xuất (đồng thời thu hồi với Google).
- Số liệu chỉ nằm trong bộ nhớ của trình duyệt khi đang xem; không gửi tới máy chủ nào khác ngoài Google.
- Trang khai báo Content-Security-Policy chỉ cho phép tải mã từ chính trang và thư viện đăng nhập của Google; chặn nhúng trang vào khung (Netlify).
- Không đưa văn bản có độ mật lên CSDL và thư mục báo cáo; CSDL chỉ ghi số liệu tổng hợp cấp đơn vị, không ghi thông tin cá nhân đảng viên.
- Thu hồi quyền của trang với một tài khoản: https://myaccount.google.com/connections.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Google báo `origin_mismatch` hoặc `redirect_uri_mismatch` | Địa chỉ trang chưa có trong Authorized JavaScript origins, hoặc thừa dấu `/` cuối |
| "chưa được chia sẻ cơ sở dữ liệu hoặc thư mục báo cáo" | Chia sẻ đích danh bảng tính và thư mục cho email đó; với External, thêm vào Test users |
| Bấm Đăng nhập không có gì xảy ra | Trình duyệt chặn cửa sổ bật lên, hoặc tiện ích chặn quảng cáo chặn `accounts.google.com` |
| Bản đồ không hiện | Mở trang qua `http(s)://`, không mở bằng `file://` |
| Phần Tiếp nhận báo cáo thiếu tệp | Tên tệp chưa đúng quy ước `Mã_Kỳ_Loại_Số ký hiệu`, hoặc tệp tạo trước mốc `tuNgay` |
