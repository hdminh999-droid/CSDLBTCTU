{
/* Bộ đọc dữ liệu từ CSDL Google Sheets và Drive; các phép cộng gộp dùng chung cho các phần của trang.
   Mức thực hiện, so sánh trong cụm, tiến bộ và xu hướng xếp loại: xem dn-tinh.js */
/* Tên cột trên trang tính → tên ngắn dùng trong mã, theo từng vùng đọc khai báo ở config.js */
const COT = {
  tham_so: {"Tham số": "tham_so", "Giá trị": "gia_tri", "Căn cứ, ghi chú": "ghi_chu"},
  tong_hop: {"Mã đơn vị": "ma", "Tên đảng bộ": "ten", "Nhóm": "nhom", "Loại hình": "loai_hinh", "Số nội dung": "so_nd", "Số nội dung có dữ liệu": "so_nd_co_dl", "Tỷ lệ có dữ liệu": "ty_le_co_dl", "Kỳ dữ liệu gần nhất": "ky_moi_nhat", "Số \"Vượt\"": "so_v", "Số \"Đạt\"": "so_d", "Số \"Không đạt\"": "so_kd", "Chưa có mức": "chua_co_muc", "Tỷ lệ \"Vượt\"": "ty_le_v", "Tỷ lệ \"Đạt\" trở lên": "ty_le_dat_tl", "Số cảnh báo": "so_canh_bao", "Số chậm tiến độ": "so_cham", "Số nội dung tự đánh giá khác thẩm định": "so_khac_td", "Xếp loại dự báo theo Bộ tiêu chí": "xep_loai_du_bao", "Điểm (thang 100)": "diem", "Xếp hạng trong nhóm theo điểm": "xep_hang", "Cụm điều kiện": "cum"},
  tieu_chi: {"Mã nội dung": "ma_nd", "Loại hình": "loai_hinh", "STT": "stt", "Nhóm lĩnh vực": "nhom_lv", "Nội dung đánh giá": "noi_dung", "Mức \"Vượt\"": "muc_v", "Mức \"Đạt\"": "muc_d", "Mức \"Không đạt\"": "muc_kd", "Dạng": "dang", "Ngưỡng (%)": "nguong", "Kiểu theo dõi": "kieu_td", "Bậc thẩm định": "bac_td", "Dữ liệu cần trích xuất": "du_lieu", "Nguồn đối chiếu (gợi ý)": "nguon", "Hệ số khó (1–4)": "he_so"},
  dg_a: {"Mã đơn vị": "ma", "Mã nội dung": "ma_nd"},
  dg_b: {"Kỳ dữ liệu": "ky", "Giá trị số": "gia_tri", "Chỉ tiêu": "chi_tieu"},
  dg_c: {"Mức đề xuất": "muc_de_xuat", "Mức theo số liệu": "muc_so_lieu", "Mức tạm tính": "muc_tam_tinh", "Tỷ lệ thực hiện (%)": "ty_le_th", "Tiến độ": "tien_do", "Độ tin cậy": "do_tin_cay", "Trạng thái số liệu": "trang_thai", "Cảnh báo": "canh_bao", "Đơn vị tự đánh giá": "tu_danh_gia", "Tổ thẩm định kết luận": "tham_dinh", "Mức chốt": "muc_chot", "Tự đánh giá khác thẩm định": "khac"},
  dg_d: {"Hệ số khó": "he_so", "Điểm": "diem", "Điểm tối đa": "diem_toi_da"},
  dg_kq: {"Kết quả (văn bản)": "ket_qua"},
  bao_cao: {"ID báo cáo": "id", "Ngày nhận": "ngay_nhan", "Mã đơn vị": "ma", "Loại báo cáo": "loai", "Kỳ (YYYYMM)": "ky", "Số, ký hiệu": "so_ky_hieu", "Ngày văn bản": "ngay_vb", "Trích yếu": "trich_yeu", "Tên tệp": "ten_tep", "Số nội dung trích xuất": "so_nd", "Người xử lý": "nguoi_xu_ly", "Ngày xử lý": "ngay_xu_ly", "Trạng thái": "trang_thai", "Ghi chú": "ghi_chu"},
  nhan_xet: {"Kỳ (YYYYMM)": "ky", "Mã nội dung": "ma_nd", "Nhận xét chung": "nhan_xet", "Đơn vị tiêu biểu": "tieu_bieu", "Đơn vị cần quan tâm": "can_quan_tam", "Cách làm hay, mô hình": "cach_lam_hay", "Người lập": "nguoi_lap", "Ngày lập": "ngay_lap"},
  sl_a: {"Mã đơn vị": "ma", "Mã nội dung": "ma_nd", "Kỳ (YYYYMM)": "ky", "Loại báo cáo": "loai", "Giá trị số (tỷ lệ ghi theo %)": "gia_tri"},
  sl_b: {"Được tính": "duoc_tinh"},
};
/* Các cột chữ: giữ nguyên, không đổi sang số */
const COT_CHU = new Set(["cach_lam_hay", "can_quan_tam", "canh_bao", "cum", "dang", "do_tin_cay", "du_lieu", "ghi_chu", "id", "ket_qua", "khac", "kieu_td", "loai", "loai_hinh", "ma", "ma_nd", "muc_chot", "muc_d", "muc_de_xuat", "muc_kd", "muc_so_lieu", "muc_tam_tinh", "muc_v", "ngay_lap", "ngay_nhan", "ngay_vb", "ngay_xu_ly", "nguoi_lap", "nguoi_xu_ly", "nguon", "nhan_xet", "nhom", "nhom_lv", "noi_dung", "so_ky_hieu", "ten", "ten_tep", "tham_dinh", "tham_so", "tien_do", "tieu_bieu", "trang_thai", "trich_yeu", "tu_danh_gia", "xep_loai_du_bao"]);
/* Số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số */
const docO = (k, s) => {
  if (s == null || s === '') return null;
  const t = String(s).trim();
  if (COT_CHU.has(k)) return t;
  return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
};
for (const [id, K] of Object.entries(COT)) {
  dash.loader(id, {
    description: 'Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.',
    fn: ({answer}) => {
      const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
      if (a && a.error) throw new Error(a.error.message || String(a.error));
      const v = (a && Array.isArray(a.values)) ? a.values : [];
      const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
      const rows = [];
      for (let i = 1; i < v.length; i++) {
        const r = v[i] || [];
        if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
        const o = {dong: i + 1};
        cot.forEach((k, j) => { o[k] = docO(k, r[j]); });
        rows.push(o);
      }
      return {columns: ['dong', ...cot], rows};
    },
  });
}

dash.loader('drive_tep', {
  description: 'Gộp các trang kết quả tìm kiếm (tối đa 20 trang), bỏ tệp trùng; tách mã đơn vị, kỳ (YYYYMM), loại báo cáo từ tên tệp theo quy ước Mã_Kỳ_Loại_Số ký hiệu; đánh dấu phụ lục (_PL), văn bản chung (TU_), tệp hướng dẫn và tệp chưa đúng quy ước.',
  fn: async ({answer, call, args}) => {
    const doc = (x) => (typeof x === 'string' ? JSON.parse(x) : x) || {};
    let a = doc(answer);
    if (a.error) throw new Error(a.error.message || String(a.error));
    const tep = [];
    let conNua = false;
    for (let trang = 1; ; trang++) {
      const f = Array.isArray(a.files) ? a.files : [];
      tep.push(...f);
      if (!f.length || !a.nextPageToken) break;
      if (trang >= 20) { conNua = true; break; }
      a = doc(await call('search_files', {...args, pageToken: a.nextPageToken}));
      if (a.error) throw new Error(a.error.message || String(a.error));
    }
    const da = new Set();
    const rows = [];
    for (const f of tep) {
      if (!f || !f.id || da.has(f.id)) continue;
      da.add(f.id);
      const ten = String(f.title || '');
      const m = /^([A-Z]\d{2})_(\d{6})_([A-Za-z0-9]+)(?=[_.]|$)/.exec(ten);
      rows.push({
        ten_tep: ten, ma: m ? m[1] : null, ky: m ? Number(m[2]) : null, loai: m ? m[3] : null,
        phu_luc: /_PL\d+/i.test(ten), dung_quy_uoc: !!m, van_ban_chung: /^TU_/i.test(ten), huong_dan: /^00 - /.test(ten),
        lien_ket: typeof f.viewUrl === 'string' ? f.viewUrl : null, ngay_tao: f.createdTime || null,
      });
    }
    return {columns: ['ten_tep', 'ma', 'ky', 'loai', 'phu_luc', 'dung_quy_uoc', 'van_ban_chung', 'huong_dan', 'lien_ket', 'ngay_tao'], rows, truncated: conNua};
  },
});

dash.loader('ban_do', {
  description: 'Mỗi vùng trên bản đồ (xã, phường; ranh giới thành phố; tỉnh, nước lân cận) thành một dòng: lớp, mã đơn vị, tên theo dữ liệu bản đồ, các đơn vị trước sắp xếp, điểm đặt nhãn và hình học GeoJSON.',
  fn: ({answer}) => {
    const g = typeof answer === 'string' ? JSON.parse(answer) : answer;
    const fs = g && Array.isArray(g.features) ? g.features : [];
    const rows = fs.filter((f) => f && f.geometry && f.properties).map((f) => ({
      lop: f.properties.lop || null, ma: f.properties.ma || null, ten: f.properties.ten || f.properties.ten_gis || null,
      truoc_sap_xep: f.properties.truoc_sap_xep || null, lx: f.properties.lx ?? null, ly: f.properties.ly ?? null, geometry: f.geometry,
    }));
    return {columns: ['lop', 'ma', 'ten', 'truoc_sap_xep', 'lx', 'ly', 'geometry'], rows};
  },
});

dash.calc('dg_ct', {
  title: 'Đánh giá kèm kết quả, cách làm',
  description: 'Bảng đánh giá từng đảng bộ theo từng nội dung, thêm cột Kết quả (văn bản) của bảng DANH_GIA.',
  inputs: ['dg', 'dg_kq'],
  fn: (dg, ket_qua) => {
    const m = new Map(ket_qua.map((r) => [r.dong, r.ket_qua]));
    return dg.map((r) => ({...r, ket_qua: m.has(r.dong) ? m.get(r.dong) : null}));
  },
});

dash.calc('tong_quan', {
  title: 'Số liệu tổng quan',
  description: 'Năm đánh giá; số đảng bộ đã có số liệu; tỷ lệ nội dung đạt “Đạt” trở lên trên tổng số nội dung đã có mức của toàn Đảng bộ; tổng cảnh báo; tổng nội dung tự đánh giá khác Tổ thẩm định; số báo cáo đã xử lý trong năm và kỳ gần nhất.',
  inputs: ['don_vi', 'bao_cao', 'tham_so'],
  fn: (don_vi, bao_cao, tham_so) => {
    const nam = +((tham_so.find((t) => t.tham_so === 'Năm đánh giá') || {}).gia_tri) || null;
    const tong = (k) => don_vi.reduce((s, d) => s + (+d[k] || 0), 0);
    const coMuc = tong('so_co_muc');
    const dat = tong('so_v') + tong('so_d');
    const bc = bao_cao.filter((b) => b.ma && !['Hủy', 'Ví dụ'].includes(b.trang_thai) && Math.floor((+b.ky || 0) / 100) === nam);
    return [{
      nam, tong_don_vi: don_vi.length, co_du_lieu: don_vi.filter((d) => (+d.so_co_dl || 0) > 0).length,
      so_noi_dung_co_muc: coMuc, ty_le_dat: coMuc ? Math.round(dat / coMuc * 1000) / 10 : null,
      so_canh_bao: tong('so_canh_bao'), so_cham: tong('so_cham'), so_khac: tong('so_khac'), so_bao_cao: bc.length,
      ky_moi_nhat: bc.reduce((m, b) => Math.max(m, +b.ky || 0), 0) || null,
    }];
  },
});

dash.calc('theo_nd', {
  title: 'Phân bố mức theo nội dung (xã, phường)',
  description: 'Với từng nội dung của Phụ lục 1A: số đảng bộ xã, phường có mức chốt Vượt, Đạt, Không đạt, chưa có mức; số chậm tiến độ, có cảnh báo, tự đánh giá khác Tổ thẩm định; tỷ lệ đạt “Đạt” trở lên tách riêng khối phường và khối xã, đánh dấu nội dung hai khối chênh nhau từ 20 điểm phần trăm (mỗi khối có ít nhất 5 đơn vị đã có mức).',
  inputs: ['dg', 'tieu_chi', 'tong_hop'],
  fn: (dg, tieu_chi, tong_hop) => {
    const nhomCua = new Map(tong_hop.map((t) => [t.ma, t.nhom]));
    const tyLe = (rs, nh) => {
      const a = rs.filter((r) => nhomCua.get(r.ma) === nh && ['V', 'Đ', 'KĐ'].includes(r.muc_chot));
      return {n: a.length, tl: a.length ? Math.round(a.filter((r) => r.muc_chot !== 'KĐ').length / a.length * 1000) / 10 : null};
    };
    const g = new Map();
    for (const r of dg) { if (!g.has(r.ma_nd)) g.set(r.ma_nd, []); g.get(r.ma_nd).push(r); }
    return tieu_chi.filter((t) => t.loai_hinh === '1A').map((t) => {
      const rs = g.get(t.ma_nd) || [];
      const dem = (f) => rs.filter(f).length;
      const nV = dem((r) => r.muc_chot === 'V');
      const nD = dem((r) => r.muc_chot === 'Đ');
      const nKD = dem((r) => r.muc_chot === 'KĐ');
      const p = tyLe(rs, 'Nhóm 1');
      const x = tyLe(rs, 'Nhóm 2');
      const du = p.n >= 5 && x.n >= 5;
      return {
        dat_phuong: p.tl, dat_xa: x.tl, lech_px: du ? Math.round((p.tl - x.tl) * 10) / 10 : null, lech_lon: du && Math.abs(p.tl - x.tl) >= 20,
        ma_nd: t.ma_nd, stt: t.stt, nhom_lv: t.nhom_lv, noi_dung: t.noi_dung, dang: t.dang, kieu_td: t.kieu_td,
        he_so: t.he_so, n_dv: rs.length, n_v: nV, n_d: nD, n_kd: nKD, n_chua: rs.length - nV - nD - nKD,
        n_cham: dem((r) => r.tien_do === 'Chậm tiến độ'), n_canh_bao: dem((r) => !!r.canh_bao), n_khac: dem((r) => r.khac === 'Có'),
        ty_le_dat: nV + nD + nKD ? Math.round(((nV + nD) / (nV + nD + nKD)) * 1000) / 10 : null,
      };
    });
  },
});

dash.calc('tiep_nhan', {
  title: 'Tiếp nhận báo cáo theo tháng',
  description: 'Với từng đảng bộ và từng tháng của năm đánh giá: x = đã xử lý vào CSDL (sổ BAO_CAO), d = đã có tệp đúng quy ước trên thư mục Drive nhưng chưa xử lý, để trống = chưa có. Báo cáo quý, 6 tháng, 9 tháng, năm tính vào tháng cuối kỳ.',
  inputs: ['tong_hop', 'bao_cao', 'drive_tep', 'tham_so'],
  fn: (tong_hop, bao_cao, drive_tep, tham_so) => {
    const nam = +((tham_so.find((t) => t.tham_so === 'Năm đánh giá') || {}).gia_tri) || 0;
    const xl = new Set(bao_cao.filter((b) => b.ma && !['Hủy', 'Ví dụ'].includes(b.trang_thai)).map((b) => `${b.ma}|${b.ky}`));
    const dr = new Set(drive_tep.filter((f) => f.dung_quy_uoc && !f.phu_luc).map((f) => `${f.ma}|${f.ky}`));
    return tong_hop.filter((r) => r.ma).map((r) => {
      const o = {ma: r.ma, ten: r.ten, nhom: r.nhom};
      let nXl = 0;
      let nCho = 0;
      for (let m = 1; m <= 12; m++) {
        const k = `${r.ma}|${nam * 100 + m}`;
        const s = xl.has(k) ? 'x' : dr.has(k) ? 'd' : '';
        o[`t${m}`] = s;
        if (s === 'x') nXl++;
        if (s === 'd') nCho++;
      }
      o.so_thang_xu_ly = nXl;
      o.so_thang_cho = nCho;
      return o;
    });
  },
});

dash.calc('co_cau_muc', {
  title: 'Cơ cấu mức của tất cả nội dung',
  description: 'Tổng số nội dung của các đảng bộ trực thuộc theo mức: Vượt, Đạt, Không đạt và chưa có mức (cộng từ TONG_HOP).',
  inputs: ['don_vi'],
  fn: (don_vi) => {
    const tong = (k) => don_vi.reduce((s, d) => s + (+d[k] || 0), 0);
    const v = tong('so_v');
    const d = tong('so_d');
    const kd = tong('so_kd');
    return [
      {muc: 'Vượt', so: v}, {muc: 'Đạt', so: d}, {muc: 'Không đạt', so: kd},
      {muc: 'Chưa có mức', so: Math.max(0, tong('so_nd') - v - d - kd)},
    ];
  },
});

dash.calc('co_cau_xl', {
  title: 'Số đảng bộ theo xu hướng xếp loại (tạm tính)',
  description: 'Đếm các đảng bộ trực thuộc theo xu hướng xếp loại tạm tính của bảng Chỉ số theo đảng bộ.',
  inputs: ['don_vi'],
  fn: (don_vi) => ['Hoàn thành xuất sắc nhiệm vụ', 'Hoàn thành tốt nhiệm vụ', 'Hoàn thành nhiệm vụ', 'Không hoàn thành nhiệm vụ', 'Chưa đủ số liệu']
    .map((x) => ({xep_loai: x, so: don_vi.filter((d) => d.xu_huong === x).length})),
});

dash.calc('theo_thang', {
  title: 'Tiếp nhận báo cáo theo tháng (toàn Đảng bộ)',
  description: 'Với từng tháng của năm đánh giá: số đảng bộ đã có báo cáo xử lý vào CSDL, số đảng bộ đã nộp tệp lên Drive nhưng chưa xử lý và số đảng bộ chưa có.',
  inputs: ['tiep_nhan'],
  fn: (tiep_nhan) => Array.from({length: 12}, (_, i) => {
    const k = `t${i + 1}`;
    const x = tiep_nhan.filter((r) => r[k] === 'x').length;
    const d = tiep_nhan.filter((r) => r[k] === 'd').length;
    return {thang: i + 1, da_xu_ly: x, cho_xu_ly: d, chua_co: tiep_nhan.length - x - d};
  }),
});
}
