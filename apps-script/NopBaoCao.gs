/**
 * NHẬN BÁO CÁO CỦA ĐƠN VỊ cho trang Cơ sở dữ liệu Ban Tổ chức Thành ủy.
 *
 * Ứng dụng web này chạy dưới quyền của người triển khai (chủ thư mục "Báo cáo đơn vị" và CSDL).
 * Đơn vị không cần quyền vào Google Drive hay CSDL: đơn vị chọn tên, nhập mã nộp báo cáo do Ban cấp,
 * chọn tệp; tệp được lưu vào thư mục của đơn vị (đường dẫn ở cột H bảng DON_VI), đặt tên theo quy ước
 * <Mã>_<Kỳ YYYYMM>_<Loại>_<Số ký hiệu>[_PLn][_vN].<đuôi>, ghi nhật ký vào bảng NHAT_KY_NOP của CSDL.
 *
 * Cài đặt (làm một lần, xem README.md của trang, mục "Nộp báo cáo của đơn vị"):
 *   1. Chạy hàm taoMaNop() để cấp mã nộp cho các đơn vị (mã chỉ lưu dạng băm trong Thuộc tính tập lệnh;
 *      danh sách mã đọc được nằm trong một bảng tính riêng, không chia sẻ, tạo trong Drive của người chạy).
 *   2. Triển khai > Tùy chọn triển khai mới > Ứng dụng web; Thực thi với tư cách: Tôi;
 *      Người có quyền truy cập: Bất kỳ ai. Sao chép URL kết thúc bằng /exec vào nopBaoCao trong assets/js/config.js.
 */

const CAU_HINH = {
  bangTinh: '1PIT_jF0gXzNopEnUZeBsO3Gq15sfJ0wtbBF7EkBr2iU',
  bangDonVi: 'DON_VI',
  bangNhatKy: 'NHAT_KY_NOP',
  muiGio: 'Asia/Ho_Chi_Minh',
  dungLuongToiDa: 20 * 1024 * 1024,
  soLanSaiToiDa: 5,
  khoaPhut: 15,
};

/* Đơn vị cần cấp lại mã: sửa mã ở đây rồi chạy hàm capLaiMaDonVi() */
const MA_CAP_LAI = 'P01';

const LOAI = {
  Thang: 'Tháng', Quy: 'Quý', '6Thang': '6 tháng', '9Thang': '9 tháng', Nam: 'Năm',
  KiemDiem: 'Kiểm điểm', ChuyenDe: 'Chuyên đề', ChiTieu: 'Văn bản giao chỉ tiêu',
};
const KIEU_TEP = {
  pdf: ['application/pdf', [0x25, 0x50, 0x44, 0x46]],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', [0x50, 0x4b]],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', [0x50, 0x4b]],
  doc: ['application/msword', [0xd0, 0xcf, 0x11, 0xe0]],
  xls: ['application/vnd.ms-excel', [0xd0, 0xcf, 0x11, 0xe0]],
};

/* ---------- Ứng dụng web ---------- */

function doGet(e) {
  const a = (e && e.parameter && e.parameter.action) || '';
  if (a === 'ds') return traVe_({ok: true, donVi: dsDonVi_().map((d) => ({ma: d.ma, ten: d.ten, nhom: d.nhom}))});
  return traVe_({ok: true, ten: 'Nhận báo cáo đơn vị'});
}

function doPost(e) {
  let y;
  try {
    y = JSON.parse(e.postData.contents);
  } catch (x) {
    return traVe_({ok: false, loi: 'Dữ liệu gửi lên không hợp lệ.'});
  }
  try {
    return traVe_(nhan_(y));
  } catch (x) {
    console.error(x);
    return traVe_({ok: false, loi: 'Chưa lưu được tệp. Vui lòng thử lại sau ít phút; nếu vẫn lỗi, báo Ban Tổ chức Thành ủy.'});
  }
}

function nhan_(y) {
  const ma = String(y.ma || '').trim().toUpperCase();
  const dv = dsDonVi_().find((d) => d.ma === ma);
  if (!dv) return {ok: false, loi: 'Không tìm thấy đơn vị.', o: 'ma'};

  /* Mã nộp: khóa tạm sau nhiều lần nhập sai */
  const cache = CacheService.getScriptCache();
  const khoaSai = `sai_${ma}`;
  const soSai = Number(cache.get(khoaSai) || 0);
  if (soSai >= CAU_HINH.soLanSaiToiDa) return {ok: false, loi: `Nhập sai mã nộp báo cáo quá ${CAU_HINH.soLanSaiToiDa} lần. Thử lại sau ${CAU_HINH.khoaPhut} phút.`, o: 'maNop'};
  const props = PropertiesService.getScriptProperties();
  const bam = props.getProperty(`ma_${ma}`);
  if (!bam) return {ok: false, loi: 'Đơn vị chưa được cấp mã nộp báo cáo. Liên hệ Ban Tổ chức Thành ủy.', o: 'maNop'};
  if (bamMa_(ma, y.maNop) !== bam) {
    cache.put(khoaSai, String(soSai + 1), CAU_HINH.khoaPhut * 60);
    return {ok: false, loi: 'Mã nộp báo cáo không đúng.', o: 'maNop'};
  }
  cache.remove(khoaSai);

  /* Loại, kỳ, số ký hiệu */
  const loai = String(y.loai || '');
  if (!LOAI[loai]) return {ok: false, loi: 'Loại báo cáo không hợp lệ.', o: 'loai'};
  const ky = String(y.ky || '');
  const nam = Number(ky.slice(0, 4));
  const thang = Number(ky.slice(4));
  const namNay = Number(Utilities.formatDate(new Date(), CAU_HINH.muiGio, 'yyyy'));
  if (!/^\d{6}$/.test(ky) || nam < namNay - 1 || nam > namNay || thang < 1 || thang > 12) return {ok: false, loi: 'Kỳ báo cáo không hợp lệ.', o: 'ky'};
  const so = chuanSo_(y.so);

  /* Tệp */
  const duoi = String(y.tenGoc || '').split('.').pop().toLowerCase();
  const kieu = KIEU_TEP[duoi];
  if (!kieu) return {ok: false, loi: 'Chỉ nhận tệp PDF, Word, Excel.', o: 'tep'};
  let bytes;
  try {
    bytes = Utilities.base64Decode(String(y.duLieu || ''));
  } catch (x) {
    return {ok: false, loi: 'Tệp gửi lên bị lỗi, vui lòng chọn lại tệp.', o: 'tep'};
  }
  if (!bytes.length) return {ok: false, loi: 'Tệp rỗng.', o: 'tep'};
  if (bytes.length > CAU_HINH.dungLuongToiDa) return {ok: false, loi: 'Tệp lớn hơn 20 MB.', o: 'tep'};
  const dau = kieu[1];
  if (!dau.every((b, i) => ((bytes[i] + 256) % 256) === b)) return {ok: false, loi: `Nội dung tệp không đúng định dạng .${duoi}.`, o: 'tep'};
  const pl = y.vaiTro === 'pl' ? Math.max(1, Math.min(30, Math.floor(Number(y.stt) || 1))) : 0;

  const goc = `${ma}_${ky}_${loai}${so ? `_${so}` : ''}${pl ? `_PL${pl}` : ''}`;
  const thuMuc = layThuMuc_(dv);
  if (!thuMuc) return {ok: false, loi: 'Chưa có thư mục báo cáo của đơn vị. Liên hệ Ban Tổ chức Thành ủy.'};

  const khoa = LockService.getScriptLock();
  khoa.waitLock(30000);
  let ten;
  let tep;
  try {
    ten = `${goc}.${duoi}`;
    for (let v = 2; thuMuc.getFilesByName(ten).hasNext(); v++) ten = `${goc}_v${v}.${duoi}`;
    tep = thuMuc.createFile(Utilities.newBlob(bytes, kieu[0], ten));
  } finally {
    khoa.releaseLock();
  }
  const luc = new Date();
  const lucChu = Utilities.formatDate(luc, CAU_HINH.muiGio, 'HH:mm dd/MM/yyyy');
  const tenGoc = chuoiAnToan_(y.tenGoc, 200);
  tep.setDescription(`Đơn vị nộp qua trang Cơ sở dữ liệu lúc ${lucChu}. Tệp gốc: ${tenGoc}`);
  ghiNhatKy_([luc, ma, dv.ten, ten, LOAI[loai], ky, chuoiAnToan_(y.so, 60), Math.round(bytes.length / 1024), tenGoc, tep.getId()]);
  return {ok: true, ten, luc: lucChu};
}

/* ---------- Cấp mã nộp báo cáo (người quản trị chạy trong trình soạn thảo Apps Script) ---------- */

/* Cấp mã cho các đơn vị chưa có mã */
function taoMaNop() { capMa_((d, coSan) => !coSan); }
/* Cấp lại mã cho tất cả đơn vị (mã cũ hết hiệu lực) */
function capLaiTatCaMaNop() { capMa_(() => true); }
/* Cấp lại mã cho một đơn vị: sửa MA_CAP_LAI ở đầu tệp rồi chạy */
function capLaiMaDonVi() { capMa_((d) => d.ma === String(MA_CAP_LAI).trim().toUpperCase()); }

function capMa_(chon) {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('muoi')) props.setProperty('muoi', Utilities.getUuid() + Utilities.getUuid());
  const dong = [];
  for (const d of dsDonVi_()) {
    if (!chon(d, !!props.getProperty(`ma_${d.ma}`))) continue;
    const ma = maNgauNhien_();
    props.setProperty(`ma_${d.ma}`, bamMa_(d.ma, ma));
    dong.push([d.ma, d.ten, ma]);
  }
  if (!dong.length) { console.log('Không có đơn vị nào cần cấp mã.'); return; }
  const luc = Utilities.formatDate(new Date(), CAU_HINH.muiGio, 'dd/MM/yyyy HH:mm');
  const ss = SpreadsheetApp.create(`Mã nộp báo cáo đơn vị, cấp ${luc} (không chia sẻ)`);
  const sh = ss.getSheets()[0];
  sh.getRange(1, 1, 1, 3).setValues([['Mã đơn vị', 'Tên đảng bộ', 'Mã nộp báo cáo']]).setFontWeight('bold');
  sh.getRange(2, 1, dong.length, 3).setNumberFormat('@').setValues(dong);
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, 3);
  console.log(`Đã cấp ${dong.length} mã. Danh sách mã: ${ss.getUrl()}`);
}

/* ---------- Dùng chung ---------- */

function dsDonVi_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('ds_don_vi');
  if (c) return JSON.parse(c);
  const sh = SpreadsheetApp.openById(CAU_HINH.bangTinh).getSheetByName(CAU_HINH.bangDonVi);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const rg = sh.getRange(2, 1, n, 8);
  const gt = rg.getDisplayValues();
  const ct = rg.getFormulas();
  const ds = [];
  gt.forEach((r, i) => {
    const ma = String(r[0] || '').trim().toUpperCase();
    if (!/^[A-Z]\d{2}$/.test(ma)) return;
    const m = `${r[7]} ${ct[i][7]}`.match(/folders\/([\w-]{10,})/);
    ds.push({ma, ten: String(r[1] || '').trim(), nhom: String(r[2] || '').trim(), thuMuc: m ? m[1] : ''});
  });
  cache.put('ds_don_vi', JSON.stringify(ds), 600);
  return ds;
}

function layThuMuc_(dv) {
  if (!dv.thuMuc) return null;
  try {
    return DriveApp.getFolderById(dv.thuMuc);
  } catch (x) {
    console.error(x);
    return null;
  }
}

function ghiNhatKy_(dong) {
  const ss = SpreadsheetApp.openById(CAU_HINH.bangTinh);
  let sh = ss.getSheetByName(CAU_HINH.bangNhatKy);
  if (!sh) {
    sh = ss.insertSheet(CAU_HINH.bangNhatKy);
    sh.getRange(1, 1, 1, 10).setValues([['Thời gian nộp', 'Mã đơn vị', 'Tên đảng bộ', 'Tên tệp đã lưu', 'Loại báo cáo', 'Kỳ (YYYYMM)', 'Số, ký hiệu (đơn vị nhập)', 'Dung lượng (KB)', 'Tên tệp gốc', 'ID tệp']]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('B:B').setNumberFormat('@');
    sh.getRange('F:G').setNumberFormat('@');
    sh.getRange('I:I').setNumberFormat('@');
  }
  sh.appendRow(dong);
}

/* Chuỗi do đơn vị nhập (số ký hiệu, tên tệp gốc) trước khi ghi vào bảng tính: bỏ ký tự điều khiển, cắt độ dài,
   và thêm dấu nháy đơn ở đầu nếu chuỗi mở đầu bằng = + - @ để bảng tính không hiểu thành công thức. */
function chuoiAnToan_(s, dai) {
  const t = String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, dai);
  return /^[=+\-@]/.test(t) ? `'${t}` : t;
}

function chuanSo_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/^\s*s[oố]\s*:?\s*/i, '').replace(/[/\\\s]+/g, '-').replace(/[^A-Za-z0-9.-]/g, '')
    .replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 40);
}

function bamMa_(ma, maNop) {
  const muoi = PropertiesService.getScriptProperties().getProperty('muoi') || '';
  const s = `${muoi}|${ma}|${String(maNop || '').trim().toUpperCase()}`;
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map((b) => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
}

function maNgauNhien_() {
  const chu = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
  let s = '';
  for (let i = 0; i < 8; i++) s += chu[((b[i] + 256) % 256) % chu.length];
  return s;
}

function traVe_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
