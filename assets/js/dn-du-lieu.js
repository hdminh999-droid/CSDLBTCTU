{
/* Bộ đọc dữ liệu từ CSDL Google Sheets và Drive; các phép tính dùng chung cho các phần của trang */
dash.loader('tham_so', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Tham số": "tham_so", "Giá trị": "gia_tri", "Căn cứ, ghi chú": "ghi_chu"};
    const CHU = new Set(["tham_so", "ghi_chu"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('tong_hop', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Mã đơn vị": "ma", "Tên đảng bộ": "ten", "Nhóm": "nhom", "Loại hình": "loai_hinh", "Số nội dung": "so_nd", "Số nội dung có dữ liệu": "so_nd_co_dl", "Tỷ lệ có dữ liệu": "ty_le_co_dl", "Kỳ dữ liệu gần nhất": "ky_moi_nhat", "Số \"Vượt\"": "so_v", "Số \"Đạt\"": "so_d", "Số \"Không đạt\"": "so_kd", "Chưa có mức": "chua_co_muc", "Tỷ lệ \"Vượt\"": "ty_le_v", "Tỷ lệ \"Đạt\" trở lên": "ty_le_dat_tl", "Số cảnh báo": "so_canh_bao", "Số chậm tiến độ": "so_cham", "Số nội dung tự đánh giá khác thẩm định": "so_khac_td", "Xếp loại dự báo theo Bộ tiêu chí": "xep_loai_du_bao", "Điểm (thang 100)": "diem", "Xếp hạng trong nhóm theo điểm": "xep_hang", "Cụm điều kiện": "cum"};
    const CHU = new Set(["ma", "ten", "nhom", "loai_hinh", "xep_loai_du_bao", "cum"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('tieu_chi', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Mã nội dung": "ma_nd", "Loại hình": "loai_hinh", "STT": "stt", "Nhóm lĩnh vực": "nhom_lv", "Nội dung đánh giá": "noi_dung", "Mức \"Vượt\"": "muc_v", "Mức \"Đạt\"": "muc_d", "Mức \"Không đạt\"": "muc_kd", "Dạng": "dang", "Ngưỡng (%)": "nguong", "Kiểu theo dõi": "kieu_td", "Bậc thẩm định": "bac_td", "Dữ liệu cần trích xuất": "du_lieu", "Nguồn đối chiếu (gợi ý)": "nguon", "Hệ số khó (1–4)": "he_so"};
    const CHU = new Set(["ma_nd", "loai_hinh", "nhom_lv", "noi_dung", "muc_v", "muc_d", "muc_kd", "dang", "kieu_td", "du_lieu", "nguon"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('dg_a', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Mã đơn vị": "ma", "Mã nội dung": "ma_nd"};
    const CHU = new Set(["ma", "ma_nd"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('dg_b', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Kỳ dữ liệu": "ky", "Giá trị số": "gia_tri", "Chỉ tiêu": "chi_tieu"};
    const CHU = new Set([]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('dg_c', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Mức đề xuất": "muc_de_xuat", "Mức theo số liệu": "muc_so_lieu", "Mức tạm tính": "muc_tam_tinh", "Tỷ lệ thực hiện (%)": "ty_le_th", "Tiến độ": "tien_do", "Độ tin cậy": "do_tin_cay", "Trạng thái số liệu": "trang_thai", "Cảnh báo": "canh_bao", "Đơn vị tự đánh giá": "tu_danh_gia", "Tổ thẩm định kết luận": "tham_dinh", "Mức chốt": "muc_chot", "Tự đánh giá khác thẩm định": "khac"};
    const CHU = new Set(["muc_de_xuat", "muc_so_lieu", "muc_tam_tinh", "tien_do", "do_tin_cay", "trang_thai", "canh_bao", "tu_danh_gia", "tham_dinh", "muc_chot", "khac"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('dg_d', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Hệ số khó": "he_so", "Điểm": "diem", "Điểm tối đa": "diem_toi_da"};
    const CHU = new Set([]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('dg_kq', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Kết quả (văn bản)": "ket_qua"};
    const CHU = new Set(["ket_qua"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('bao_cao', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"ID báo cáo": "id", "Ngày nhận": "ngay_nhan", "Mã đơn vị": "ma", "Loại báo cáo": "loai", "Kỳ (YYYYMM)": "ky", "Số, ký hiệu": "so_ky_hieu", "Ngày văn bản": "ngay_vb", "Trích yếu": "trich_yeu", "Tên tệp": "ten_tep", "Số nội dung trích xuất": "so_nd", "Người xử lý": "nguoi_xu_ly", "Ngày xử lý": "ngay_xu_ly", "Trạng thái": "trang_thai", "Ghi chú": "ghi_chu"};
    const CHU = new Set(["id", "ngay_nhan", "ma", "loai", "so_ky_hieu", "ngay_vb", "trich_yeu", "ten_tep", "nguoi_xu_ly", "ngay_xu_ly", "trang_thai", "ghi_chu"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});
dash.loader('nhan_xet', {
  description: "Dòng đầu của vùng làm tên cột (đổi sang tên ngắn không dấu); số viết kiểu Việt Nam (dấu phẩy thập phân, dấu chấm hàng nghìn, dấu %) đổi thành số, trừ các cột chữ; ô trống là null; cột dong là số dòng trên trang tính; bỏ dòng trống.",
  fn: ({answer}) => {
    const K = {"Kỳ (YYYYMM)": "ky", "Mã nội dung": "ma_nd", "Nhận xét chung": "nhan_xet", "Đơn vị tiêu biểu": "tieu_bieu", "Đơn vị cần quan tâm": "can_quan_tam", "Cách làm hay, mô hình": "cach_lam_hay", "Người lập": "nguoi_lap", "Ngày lập": "ngay_lap"};
    const CHU = new Set(["ma_nd", "nhan_xet", "tieu_bieu", "can_quan_tam", "cach_lam_hay", "nguoi_lap", "ngay_lap"]);
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const v = (a && Array.isArray(a.values)) ? a.values : [];
    const cot = (v[0] || []).map((h) => K[String(h).trim()] || String(h).trim());
    const so = (k, s) => {
      if (s == null || s === '') return null;
      const t = String(s).trim();
      if (CHU.has(k)) return t;
      return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.').replace('%', '')) : t;
    };
    const rows = [];
    for (let i = 1; i < v.length; i++) {
      const r = v[i] || [];
      if (!r.some((x) => x != null && String(x).trim() !== '')) continue;
      const o = {dong: i + 1};
      cot.forEach((k, j) => { o[k] = so(k, r[j]); });
      rows.push(o);
    }
    return {columns: ['dong', ...cot], rows};
  },
});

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

dash.calc('dg', {
  title: 'Đánh giá từng đảng bộ theo từng nội dung',
  description: 'Ghép các vùng cột của bảng DANH_GIA theo số dòng; thêm tên đảng bộ (TONG_HOP), số thứ tự, tên nội dung, nhóm lĩnh vực (TIEU_CHI).',
  inputs: ['dg_a', 'dg_b', 'dg_c', 'dg_d', 'tieu_chi', 'tong_hop'],
  fn: (khoa, so_lieu, muc, diem, tieu_chi, tong_hop) => {
    const theoDong = (rows) => new Map(rows.map((r) => [r.dong, r]));
    const b = theoDong(so_lieu);
    const c = theoDong(muc);
    const d = theoDong(diem);
    const tc = new Map(tieu_chi.map((t) => [t.ma_nd, t]));
    const dv = new Map(tong_hop.map((t) => [t.ma, t]));
    const lay = (o, k) => (o && o[k] != null ? o[k] : null);
    return khoa.filter((r) => r.ma && r.ma_nd).map((r) => {
      const x = b.get(r.dong);
      const y = c.get(r.dong);
      const z = d.get(r.dong);
      const t = tc.get(r.ma_nd);
      const u = dv.get(r.ma);
      return {
        ma: r.ma, ma_nd: r.ma_nd, ten: lay(u, 'ten'), loai_hinh: lay(t, 'loai_hinh'), stt: lay(t, 'stt'),
        nhom_lv: lay(t, 'nhom_lv'), noi_dung: lay(t, 'noi_dung'),
        ky: lay(x, 'ky'), gia_tri: lay(x, 'gia_tri'), chi_tieu: lay(x, 'chi_tieu'),
        muc_de_xuat: lay(y, 'muc_de_xuat'), muc_so_lieu: lay(y, 'muc_so_lieu'), muc_tam_tinh: lay(y, 'muc_tam_tinh'),
        ty_le_th: lay(y, 'ty_le_th'), tien_do: lay(y, 'tien_do'), do_tin_cay: lay(y, 'do_tin_cay'),
        trang_thai: lay(y, 'trang_thai'), canh_bao: lay(y, 'canh_bao'), tu_danh_gia: lay(y, 'tu_danh_gia'),
        tham_dinh: lay(y, 'tham_dinh'), muc_chot: lay(y, 'muc_chot'), khac: lay(y, 'khac'),
        he_so: lay(z, 'he_so'), diem: lay(z, 'diem'), diem_toi_da: lay(z, 'diem_toi_da'), dong: r.dong,
      };
    });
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

dash.calc('don_vi', {
  title: 'Chỉ số theo đảng bộ',
  description: 'Từ TONG_HOP: số nội dung đã có mức; tỷ lệ đạt “Đạt” trở lên và tỷ lệ “Vượt” trên số nội dung đã có mức; xu hướng xếp loại tạm tính (chưa xét chỉ tiêu nghị quyết, vi phạm, tỷ lệ tối đa).',
  inputs: ['tong_hop'],
  fn: (tong_hop) => {
    const ds = tong_hop.filter((r) => r.ma).map((r) => {
    const v = r.so_v || 0;
    const d = r.so_d || 0;
    const kd = r.so_kd || 0;
    const co = v + d + kd;
    const tl = co ? (v + d) / co : null;
    const tlv = co ? v / co : null;
    const xu = !co ? 'Chưa có mức'
      : tl < 0.7 ? 'Không hoàn thành nhiệm vụ'
        : kd > 0 ? 'Hoàn thành nhiệm vụ'
          : tlv >= 0.3 ? 'Hoàn thành xuất sắc nhiệm vụ' : 'Hoàn thành tốt nhiệm vụ';
    return {
      ma: r.ma, ten: r.ten, nhom: r.nhom, loai_hinh: r.loai_hinh, so_nd: r.so_nd, so_co_dl: r.so_nd_co_dl || 0,
      ty_le_co_dl: r.ty_le_co_dl, ky_moi_nhat: r.ky_moi_nhat, so_v: v, so_d: d, so_kd: kd, so_co_muc: co,
      ty_le_dat: tl == null ? null : Math.round(tl * 1000) / 10, ty_le_vuot: tlv == null ? null : Math.round(tlv * 1000) / 10,
      xu_huong: xu, so_canh_bao: r.so_canh_bao, so_cham: r.so_cham, so_khac: r.so_khac_td, diem: r.diem,
      xep_hang: r.xep_hang, xep_loai_du_bao: r.xep_loai_du_bao,
      cum: r.cum || null, nhom_ss: r.cum || r.nhom || null,
    };
    });
    /* So trong nhóm cùng điều kiện: trung vị điểm, hạng theo điểm, độ lệch so với trung vị */
    const laSo = (x) => x != null && x !== '' && !Number.isNaN(+x);
    const g = new Map();
    for (const d of ds) { if (!d.nhom_ss || !laSo(d.diem)) continue; if (!g.has(d.nhom_ss)) g.set(d.nhom_ss, []); g.get(d.nhom_ss).push(+d.diem); }
    for (const a of g.values()) a.sort((x, y) => y - x);
    const trungVi = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
    const dem = new Map();
    for (const d of ds) if (d.nhom_ss) dem.set(d.nhom_ss, (dem.get(d.nhom_ss) || 0) + 1);
    return ds.map((d) => {
      const a = g.get(d.nhom_ss);
      const co = a && laSo(d.diem);
      return {
        ...d, n_ss: dem.get(d.nhom_ss) || 0, n_ss_diem: a ? a.length : 0,
        tv_diem: a && a.length >= 5 ? Math.round(trungVi(a) * 10) / 10 : null,
        hang_ss: co ? a.indexOf(+d.diem) + 1 : null,
        lech_tv: co && a.length >= 5 ? Math.round((+d.diem - trungVi(a)) * 10) / 10 : null,
      };
    });
  },
});

dash.calc('boi_canh', {
  title: 'Bối cảnh cùng điều kiện theo từng nội dung',
  description: 'Với từng nhóm so sánh (cụm điều kiện ở cột “Cụm điều kiện” của TONG_HOP nếu có, nếu chưa có thì theo Nhóm) và từng nội dung: số đảng bộ đã có mức, số đạt “Đạt” trở lên, trung vị tỷ lệ thực hiện so với chỉ tiêu được giao. Dùng để phân biệt nội dung khó chung của cả nhóm với nội dung chỉ riêng đơn vị chưa đạt.',
  inputs: ['dg', 'don_vi'],
  fn: (dg, don_vi) => {
    const khoa = new Map(don_vi.map((d) => [d.ma, d.nhom_ss]));
    const g = new Map();
    for (const r of dg) {
      const k = khoa.get(r.ma);
      if (!k) continue;
      const id = `${k}|${r.ma_nd}`;
      if (!g.has(id)) g.set(id, {nhom_ss: k, ma_nd: r.ma_nd, n_dv: 0, n_muc: 0, n_dat: 0, tl: []});
      const o = g.get(id);
      o.n_dv++;
      const m = r.muc_tam_tinh || r.muc_chot || r.muc_so_lieu;
      if (m === 'V' || m === 'Đ' || m === 'KĐ') { o.n_muc++; if (m !== 'KĐ') o.n_dat++; }
      if (r.ty_le_th != null && r.ty_le_th !== '' && !Number.isNaN(+r.ty_le_th)) o.tl.push(+r.ty_le_th);
    }
    return [...g.values()].map((o) => {
      const a = o.tl.sort((x, y) => x - y);
      const tv = !a.length ? null : a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
      return {nhom_ss: o.nhom_ss, ma_nd: o.ma_nd, n_dv: o.n_dv, n_muc: o.n_muc, n_dat: o.n_dat, n_tl: a.length, tv_tl: tv == null ? null : Math.round(tv * 10) / 10};
    });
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
  fn: (don_vi) => ['Hoàn thành xuất sắc nhiệm vụ', 'Hoàn thành tốt nhiệm vụ', 'Hoàn thành nhiệm vụ', 'Không hoàn thành nhiệm vụ', 'Chưa có mức']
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
