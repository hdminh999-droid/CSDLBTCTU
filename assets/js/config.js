/*
 * Cấu hình trang. Chỉ sửa các giá trị trong ngoặc nháy đơn.
 * Mã bảng tính, mã thư mục và Client ID không cấp quyền truy cập: người xem vẫn phải
 * đăng nhập bằng tài khoản Google đã được chia sẻ bảng tính và thư mục mới đọc được số liệu.
 */
window.DN_CAU_HINH = {
  /* OAuth Client ID loại "Web application" tạo trong Google Cloud Console (xem README.md) */
  clientId: '320103089437-n7nr5025nqa01gct5tto5pagg00u6755.apps.googleusercontent.com',

  /* Mã bảng tính CSDL đánh giá (đoạn giữa /d/ và /edit trong đường dẫn Google Sheets) */
  spreadsheetId: '1PIT_jF0gXzNopEnUZeBsO3Gq15sfJ0wtbBF7EkBr2iU',

  /* Mã thư mục "Báo cáo đơn vị" trên Google Drive (đoạn sau /folders/ trong đường dẫn) */
  thuMucBaoCao: '17bv13t5AUMoIsj4kaRqzNxC0QM-Zamq5',

  /* true: xin thêm quyền xem tên tệp trên Drive để phần Tiếp nhận báo cáo biết đơn vị đã nộp tệp nhưng chưa xử lý.
     false: chỉ xin quyền đọc Google Sheets; phần Tiếp nhận báo cáo chỉ dựa vào sổ BAO_CAO của CSDL. */
  dungDrive: true,

  /* Địa chỉ ứng dụng web nhận báo cáo của đơn vị (Google Apps Script, kết thúc bằng /exec; xem README.md,
     mục "Nộp báo cáo của đơn vị"). Để trống thì trang không hiện nút Nộp báo cáo. */
  nopBaoCao: '',

  /* Chỉ nhận các tệp tạo từ ngày này trở đi; đổi sang năm mới vào đầu mỗi năm đánh giá */
  tuNgay: '2026-01-01T00:00:00Z',

  /* Vùng đọc của từng bảng; nới số dòng khi dữ liệu vượt quá */
  vung: {
    tham_so: 'THAM_SO!A1:C12',
    tong_hop: 'TONG_HOP!A1:U102',
    tieu_chi: 'TIEU_CHI!A1:O172',
    dg_a: 'DANH_GIA!A1:B2616',
    dg_b: 'DANH_GIA!J1:L2616',
    dg_c: 'DANH_GIA!N1:Y2616',
    dg_d: 'DANH_GIA!AB1:AD2616',
    dg_kq: 'DANH_GIA!M1:M2616',
    bao_cao: 'BAO_CAO!A1:N3000',
    nhan_xet: 'NHAN_XET!A1:H3000',
    /* Sổ số liệu từng kỳ báo cáo: để so đơn vị với chính mình ở kỳ trước */
    sl_a: 'SO_LIEU!C1:G',
    sl_b: 'SO_LIEU!U1:U',
  },
};
