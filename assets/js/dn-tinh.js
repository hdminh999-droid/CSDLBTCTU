{
/* CÁCH TÍNH — mức thực hiện của từng nội dung và từng đảng bộ, theo ba câu hỏi:
   1. Làm được bao nhiêu phần yêu cầu tính đến kỳ báo cáo (mức thực hiện, %).
   2. Hơn hay kém các đơn vị cùng cụm điều kiện, trên đúng những nội dung cả hai bên cùng có số liệu (chênh với cụm, điểm %).
   3. Tiến hay lùi so với chính mình ở kỳ trước (tiến bộ, điểm %).
   Mức Vượt, Đạt, Không đạt và điểm của CSDL giữ nguyên, trừ một chỗ: nội dung tính lũy kế cả năm mà chưa hết năm
   thì đơn vị đang đúng tiến độ được ghi nhận là “Đúng tiến độ” (tính như Đạt), không bị ghi “Không đạt” chỉ vì chưa đến tháng 12.
   Từ kỳ tháng 12 trở đi các số này trùng khớp với CSDL. Toàn bộ phép tính chạy trong trình duyệt, không ghi gì vào bảng tính. */

/* Tham số của phép tính, gom một chỗ để dễ điều chỉnh */
const TS = window.DN.THAM_SO_TINH = {
  tran: 120,          /* một nội dung vượt yêu cầu chỉ được cộng tối đa đến mức này, để một khoản thu đột biến không che các nội dung yếu */
  toiThieuCum: 5,     /* số đơn vị tối thiểu có số liệu để lấy mức giữa của cụm */
  phuToiThieu: 50,    /* đơn vị phải có số liệu từ ngần này % trọng số các nội dung cụm đã báo cáo mới được xếp hạng trong cụm */
  mucToiThieu: 50,    /* phải có mức ở từ ngần này % số nội dung mới nêu xu hướng xếp loại và xếp hạng theo điểm trong cụm */
  bangNhau: 1,        /* chênh dưới ngần này điểm % coi như ngang nhau */
  chiTieuThap: 0.6,   /* chỉ tiêu tự đặt dưới ngần này lần mức giữa của cụm thì nhắc kiểm tra lại */
};
const DO_DUOC = new Set(['NGUONG', 'KHOANG', 'CHITIEU', 'SOLUONG']);
const laSo = (x) => x != null && x !== '' && !Number.isNaN(+x);
const lam1 = (x) => Math.round(x * 10) / 10;
const trungVi = (a) => {
  if (!a.length) return null;
  const b = [...a].sort((x, y) => x - y);
  return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2;
};
const phanVi = (a, p) => {
  if (!a.length) return null;
  const b = [...a].sort((x, y) => x - y);
  const k = (b.length - 1) * p;
  const i = Math.floor(k);
  return i + 1 < b.length ? b[i] + (b[i + 1] - b[i]) * (k - i) : b[i];
};
const thamSo = (rows, mau, macDinh) => {
  const r = rows.find((t) => mau.test(String(t.tham_so || '')));
  return r && laSo(r.gia_tri) ? +r.gia_tri : macDinh;
};

/* Yêu cầu của một nội dung: cả năm và tính đến tháng của kỳ báo cáo.
   Nội dung lũy kế: kế hoạch cả năm chia đều theo tháng, không đòi cao hơn mức “Đạt”.
   Giao quân làm gọn theo đợt đầu năm nên không chia theo tháng. */
const yeuCau = (t, chiTieu, thang) => {
  const dang = t && t.dang;
  if (!DO_DUOC.has(dang)) return null;
  const nam = dang === 'CHITIEU' ? chiTieu : dang === 'SOLUONG' ? 1 : t.nguong;
  if (!laSo(nam) || +nam <= 0) return null;
  const luyKe = /lũy kế/i.test(t.kieu_td || '') && !/giao quân|tuyển quân|nhập ngũ/i.test(t.noi_dung || '');
  const keHoach = dang === 'CHITIEU' || dang === 'SOLUONG' ? +nam : 100;
  const chia = luyKe && thang >= 1 && thang < 12;
  return {nam: +nam, ky: chia ? Math.min(+nam, keHoach * thang / 12) : +nam, chia};
};
/* Mức thực hiện = số liệu ÷ yêu cầu đến kỳ. Chưa đủ yêu cầu thì không làm tròn lên 100% */
const mucTh = (t, giaTri, yc) => {
  if (!yc || !laSo(giaTri)) return null;
  const v = t.dang === 'NGUONG' || t.dang === 'KHOANG' ? Math.round(+giaTri * 100) / 100 : +giaTri;
  const du = v >= yc.ky - 1e-9;
  const tl = lam1(v / yc.ky * 100);
  return {tl: du ? Math.max(100, tl) : Math.min(99.9, tl), du};
};

dash.calc('dg', {
  title: 'Đánh giá từng đảng bộ theo từng nội dung',
  description: 'Ghép các vùng cột của bảng DANH_GIA theo số dòng; thêm tên đảng bộ, cụm điều kiện (TONG_HOP), tên nội dung, lĩnh vực, dạng (TIEU_CHI); tính yêu cầu đến kỳ và mức thực hiện so với yêu cầu đó. Nội dung lũy kế chưa hết năm mà đúng tiến độ: mức chuyển từ Không đạt thành Đạt, đánh dấu dung_td, mức gốc giữ ở muc_goc.',
  inputs: ['dg_a', 'dg_b', 'dg_c', 'dg_d', 'tieu_chi', 'tong_hop', 'tham_so'],
  fn: (khoa, so_lieu, muc, diem, tieu_chi, tong_hop, tham_so) => {
    const theoDong = (rows) => new Map(rows.map((r) => [r.dong, r]));
    const b = theoDong(so_lieu);
    const c = theoDong(muc);
    const d = theoDong(diem);
    const tc = new Map(tieu_chi.map((t) => [t.ma_nd, t]));
    const dv = new Map(tong_hop.map((t) => [t.ma, t]));
    const diemDat = thamSo(tham_so, /^Điểm mức ["“]Đạt/i, 2);
    const lay = (o, k) => (o && o[k] != null ? o[k] : null);
    return khoa.filter((r) => r.ma && r.ma_nd).map((r) => {
      const x = b.get(r.dong);
      const y = c.get(r.dong);
      const z = d.get(r.dong);
      const t = tc.get(r.ma_nd);
      const u = dv.get(r.ma);
      const ky = lay(x, 'ky');
      const thang = laSo(ky) ? +ky % 100 : null;
      const giaTri = lay(x, 'gia_tri');
      const chiTieu = lay(x, 'chi_tieu');
      const yc = yeuCau(t, chiTieu, thang);
      const m = mucTh(t, giaTri, yc);
      const mucTt = lay(y, 'muc_tam_tinh');
      const mucChot = lay(y, 'muc_chot');
      /* Chỉ sửa mức tạm tính; nếu đã có kết luận thẩm định thì tôn trọng kết luận đó */
      const dungTd = !!(yc && yc.chia && m && m.du && mucTt === 'KĐ' && !lay(y, 'tham_dinh'));
      const heSo = lay(z, 'he_so') ?? lay(t, 'he_so');
      return {
        ma: r.ma, ma_nd: r.ma_nd, ten: lay(u, 'ten'), nhom: lay(u, 'nhom'), nhom_ss: lay(u, 'cum') || lay(u, 'nhom'),
        loai_hinh: lay(t, 'loai_hinh'), stt: lay(t, 'stt'), nhom_lv: lay(t, 'nhom_lv'), noi_dung: lay(t, 'noi_dung'), dang: lay(t, 'dang'),
        ky, thang, gia_tri: giaTri, chi_tieu: chiTieu,
        muc_de_xuat: lay(y, 'muc_de_xuat'), muc_so_lieu: lay(y, 'muc_so_lieu'), muc_goc: mucChot || mucTt,
        muc_tam_tinh: dungTd ? 'Đ' : mucTt, muc_chot: dungTd ? 'Đ' : mucChot, dung_td: dungTd,
        ty_le_th: lay(y, 'ty_le_th'), tien_do: lay(y, 'tien_do'), do_tin_cay: lay(y, 'do_tin_cay'),
        trang_thai: lay(y, 'trang_thai'), canh_bao: lay(y, 'canh_bao'), tu_danh_gia: lay(y, 'tu_danh_gia'),
        tham_dinh: lay(y, 'tham_dinh'), khac: lay(y, 'khac'),
        he_so: heSo, diem: dungTd ? diemDat * (+heSo || 1) : lay(z, 'diem'), diem_toi_da: lay(z, 'diem_toi_da'), dong: r.dong,
        yc_nam: yc ? yc.nam : null, yc_ky: yc ? yc.ky : null, yc_chia: !!(yc && yc.chia),
        th: m ? m.tl : null, du: m ? m.du : null, th_tinh: m ? Math.min(TS.tran, m.tl) : null,
      };
    });
  },
});

dash.calc('boi_canh', {
  title: 'Mức chung của cụm ở từng nội dung',
  description: 'Với từng cụm cùng điều kiện (cột “Cụm điều kiện” của TONG_HOP; chưa có thì theo Nhóm) và từng nội dung: số đơn vị đã có kết quả, số đơn vị đáp ứng yêu cầu đến kỳ, mức thực hiện ở giữa cụm, chỉ tiêu ở giữa cụm.',
  inputs: ['dg'],
  fn: (dg) => {
    const g = new Map();
    for (const r of dg) {
      if (!r.nhom_ss) continue;
      const id = `${r.nhom_ss}|${r.ma_nd}`;
      if (!g.has(id)) g.set(id, {nhom_ss: r.nhom_ss, ma_nd: r.ma_nd, n_dv: 0, n_muc: 0, n_dat: 0, th: [], ct: []});
      const o = g.get(id);
      o.n_dv++;
      const m = r.muc_tam_tinh || r.muc_chot;
      const du = r.du != null ? r.du : m === 'V' || m === 'Đ' ? true : m === 'KĐ' ? false : null;
      if (du != null) { o.n_muc++; if (du) o.n_dat++; }
      if (r.th_tinh != null) o.th.push(r.th_tinh);
      if (r.dang === 'CHITIEU' && laSo(r.chi_tieu)) o.ct.push(+r.chi_tieu);
    }
    return [...g.values()].map((o) => ({
      nhom_ss: o.nhom_ss, ma_nd: o.ma_nd, n_dv: o.n_dv, n_muc: o.n_muc, n_dat: o.n_dat,
      ty_le_du: o.n_muc ? lam1(o.n_dat / o.n_muc * 100) : null,
      n_th: o.th.length, tv_th: o.th.length >= TS.toiThieuCum ? lam1(trungVi(o.th)) : null,
      tv_ct: o.ct.length >= TS.toiThieuCum ? trungVi(o.ct) : null,
    }));
  },
});

dash.calc('lich_su', {
  title: 'Mức thực hiện qua các kỳ',
  description: 'Từ sổ SO_LIEU (các dòng được tính, trong năm đánh giá): mức thực hiện của từng đảng bộ ở từng nội dung qua các kỳ, tính theo yêu cầu đến tháng của kỳ đó; chênh lệch giữa kỳ hiện tại và kỳ liền trước.',
  inputs: ['sl_a', 'sl_b', 'dg', 'tieu_chi', 'tham_so'],
  fn: (sl_a, sl_b, dg, tieu_chi, tham_so) => {
    const nam = thamSo(tham_so, /^Năm đánh giá/i, 0);
    const tc = new Map(tieu_chi.map((t) => [t.ma_nd, t]));
    const tinh = new Map(sl_b.map((r) => [r.dong, +r.duoc_tinh === 1]));
    const hien = new Map(dg.map((r) => [`${r.ma}|${r.ma_nd}`, r]));
    const g = new Map();
    for (const r of sl_a) {
      if (!tinh.get(r.dong) || !laSo(r.gia_tri) || !laSo(r.ky) || (nam && Math.floor(+r.ky / 100) !== nam)) continue;
      const k = `${r.ma}|${r.ma_nd}`;
      const h = hien.get(k);
      const t = tc.get(r.ma_nd);
      if (!h || !t) continue;
      const m = mucTh(t, r.gia_tri, yeuCau(t, h.chi_tieu, +r.ky % 100));
      if (!m) continue;
      if (!g.has(k)) g.set(k, new Map());
      g.get(k).set(+r.ky, m.tl);
    }
    const out = [];
    for (const [k, m] of g) {
      const h = hien.get(k);
      if (h.th != null && laSo(h.ky)) m.set(+h.ky, h.th);
      const chuoi = [...m].sort((a, b) => a[0] - b[0]);
      const cuoi = chuoi[chuoi.length - 1];
      const truoc = chuoi[chuoi.length - 2];
      out.push({
        ma: h.ma, ma_nd: h.ma_nd, he_so: h.he_so, chuoi,
        ky_truoc: truoc ? truoc[0] : null, th_truoc: truoc ? truoc[1] : null,
        chenh: truoc ? lam1(Math.min(TS.tran, cuoi[1]) - Math.min(TS.tran, truoc[1])) : null,
      });
    }
    return out;
  },
});

dash.calc('don_vi', {
  title: 'Chỉ số theo đảng bộ',
  description: 'Mức, điểm và xu hướng xếp loại tạm tính (nội dung lũy kế đúng tiến độ tính như Đạt); mức thực hiện bình quân theo hệ số khó của các nội dung đo được bằng số; chênh với mức giữa của cụm trên cùng nội dung; hạng trong cụm; tiến bộ so với kỳ trước. Xu hướng chưa xét chỉ tiêu nghị quyết, vi phạm, tỷ lệ tối đa.',
  inputs: ['tong_hop', 'dg', 'boi_canh', 'lich_su', 'tham_so'],
  fn: (tong_hop, dg, boi_canh, lich_su, tham_so) => {
    const tranXs = thamSo(tham_so, /Tỷ lệ tối đa/i, 20);
    const bc = new Map(boi_canh.map((x) => [`${x.nhom_ss}|${x.ma_nd}`, x]));
    const ls = new Map(lich_su.map((x) => [`${x.ma}|${x.ma_nd}`, x]));
    const theoDv = new Map();
    for (const r of dg) { if (!theoDv.has(r.ma)) theoDv.set(r.ma, []); theoDv.get(r.ma).push(r); }
    const ds = tong_hop.filter((r) => r.ma).map((r) => {
      const rs = theoDv.get(r.ma) || [];
      const nTd = rs.filter((x) => x.dung_td).length;
      const v = r.so_v || 0;
      const d = (r.so_d || 0) + nTd;
      const kd = Math.max(0, (r.so_kd || 0) - nTd);
      const co = v + d + kd;
      const tl = co ? (v + d) / co : null;
      const tlv = co ? v / co : null;
      const duMuc = co > 0 && co * 100 >= (+r.so_nd || 0) * TS.mucToiThieu;
      const xu = !duMuc ? 'Chưa đủ số liệu'
        : tl < 0.7 ? 'Không hoàn thành nhiệm vụ'
          : kd > 0 ? 'Hoàn thành nhiệm vụ'
            : tlv >= 0.3 ? 'Hoàn thành xuất sắc nhiệm vụ' : 'Hoàn thành tốt nhiệm vụ';
      let diem = r.diem;
      if (nTd) {
        const toiDa = rs.reduce((s, x) => s + (+x.diem_toi_da || 0), 0);
        diem = toiDa ? lam1(rs.reduce((s, x) => s + (+x.diem || 0), 0) / toiDa * 100) : r.diem;
      }
      /* Nội dung đo được bằng số */
      const nhomSs = r.cum || r.nhom || null;
      let w = 0; let tong = 0; let wCum = 0; let wCo = 0; let wl = 0; let lech = 0; let wt = 0; let tb = 0;
      let nSo = 0; let nCo = 0; let nDu = 0; let nLech = 0; let nTang = 0; let nGiam = 0; let nTb = 0;
      for (const x of rs) {
        if (!DO_DUOC.has(x.dang)) continue;
        nSo++;
        const h = +x.he_so || 1;
        const c = bc.get(`${nhomSs}|${x.ma_nd}`);
        if (c && c.n_th) wCum += h;
        if (x.th_tinh == null) continue;
        nCo++; w += h; wCo += h; tong += h * x.th_tinh;
        if (x.du) nDu++;
        if (c && c.tv_th != null) { nLech++; wl += h; lech += h * (x.th_tinh - c.tv_th); }
        const l = ls.get(`${x.ma}|${x.ma_nd}`);
        if (l && l.chenh != null) {
          nTb++; wt += h; tb += h * l.chenh;
          if (l.chenh >= TS.bangNhau) nTang++; else if (l.chenh <= -TS.bangNhau) nGiam++;
        }
      }
      const phu = wCum ? wCo / wCum * 100 : 0;
      const duSo = phu >= TS.phuToiThieu;
      return {
        ma: r.ma, ten: r.ten, nhom: r.nhom, loai_hinh: r.loai_hinh, du_muc: duMuc, so_nd: r.so_nd, so_co_dl: r.so_nd_co_dl || 0,
        ty_le_co_dl: r.ty_le_co_dl, ky_moi_nhat: r.ky_moi_nhat, so_v: v, so_d: d, so_kd: kd, so_co_muc: co, so_dung_td: nTd,
        ty_le_dat: tl == null ? null : lam1(tl * 100), ty_le_vuot: tlv == null ? null : lam1(tlv * 100),
        xu_huong: xu, so_canh_bao: r.so_canh_bao, so_cham: r.so_cham, so_khac: r.so_khac_td, diem,
        xep_loai_du_bao: r.xep_loai_du_bao, cum: r.cum || null, nhom_ss: nhomSs,
        so_do: nSo, so_do_co: nCo, so_du: nDu, phu_cum: Math.round(phu), du_so: duSo,
        th: w ? lam1(tong / w) : null,
        lech: duSo && nLech ? lam1(lech / wl) : null, n_lech: nLech,
        tinh_huong: !w || !duSo || !nLech ? null : tong / w >= 100 ? (lech >= 0 ? 'nhan_rong' : 'du_dia') : (lech >= 0 ? 'kho_chung' : 'tap_trung'),
        tien_bo: nTb ? lam1(tb / wt) : null, n_tb: nTb, n_tang: nTang, n_giam: nGiam,
      };
    });
    /* Hạng: trong Nhóm theo điểm (như CSDL); trong cụm theo điểm và theo mức chênh với cụm */
    const gom = (khoa, f) => {
      const g = new Map();
      for (const d of ds) if (d[khoa] && f(d)) { if (!g.has(d[khoa])) g.set(d[khoa], []); g.get(d[khoa]).push(d); }
      return g;
    };
    const nhomDiem = gom('nhom', (d) => laSo(d.diem));
    const cumDiem = gom('nhom_ss', (d) => laSo(d.diem) && d.du_muc);
    const cumLech = gom('nhom_ss', (d) => d.lech != null);
    const cumTatCa = gom('nhom_ss', () => true);
    const hang = (a, k, d) => a.filter((x) => +x[k] > +d[k]).length + 1;
    return ds.map((d) => {
      const n = nhomDiem.get(d.nhom) || [];
      const c = cumDiem.get(d.nhom_ss) || [];
      const l = cumLech.get(d.nhom_ss) || [];
      const coDiem = laSo(d.diem);
      const hangSs = coDiem && d.du_muc ? hang(c, 'diem', d) : null;
      const tv = c.length >= TS.toiThieuCum ? trungVi(c.map((x) => +x.diem)) : null;
      return {
        ...d, xep_hang: coDiem ? hang(n, 'diem', d) : null,
        n_ss: (cumTatCa.get(d.nhom_ss) || []).length, n_ss_diem: c.length, hang_ss: hangSs,
        tv_diem: tv == null ? null : lam1(tv), lech_tv: hangSs != null && tv != null ? lam1(+d.diem - tv) : null,
        hang_cum: d.lech != null && l.length >= TS.toiThieuCum ? hang(l, 'lech', d) : null, n_cum: l.length,
        /* Diện có thể xét xuất sắc: đủ điều kiện theo mức và nằm trong tỷ lệ tối đa tính ngay trong cụm */
        tran_xs: tranXs, dien_xs: d.xu_huong === 'Hoàn thành xuất sắc nhiệm vụ' && hangSs != null && hangSs <= Math.max(1, Math.floor(c.length * tranXs / 100)),
      };
    });
  },
});

dash.calc('cum', {
  title: 'Mức thực hiện của từng cụm',
  description: 'Với từng cụm cùng điều kiện có từ 5 đơn vị đủ số liệu: số đơn vị, mức giữa và khoảng giữa (từ 25% đến 75%) của mức thực hiện, số đơn vị đạt đủ yêu cầu bình quân.',
  inputs: ['don_vi'],
  fn: (don_vi) => {
    const g = new Map();
    for (const d of don_vi) { if (!d.nhom_ss) continue; if (!g.has(d.nhom_ss)) g.set(d.nhom_ss, []); g.get(d.nhom_ss).push(d); }
    return [...g].map(([ten, ds]) => {
      const a = ds.filter((d) => d.th != null && d.du_so).map((d) => d.th);
      return {
        cum: ten, n: ds.length, n_th: a.length, du: a.length >= TS.toiThieuCum,
        tv: a.length ? lam1(trungVi(a)) : null, q1: a.length ? lam1(phanVi(a, 0.25)) : null, q3: a.length ? lam1(phanVi(a, 0.75)) : null,
        n_du: a.filter((x) => x >= 100).length,
      };
    });
  },
});

/* Các cụm có thật sự khác nhau không, hay chỉ là ngẫu nhiên do cụm ít đơn vị: kiểm định khi bình phương, mức ý nghĩa 1% */
const KHI_1 = [0, 6.63, 9.21, 11.34, 13.28, 15.09, 16.81, 18.48, 20.09];
const lechThat = (cs) => {
  const n = cs.reduce((s, x) => s + x.n_muc, 0);
  const p = cs.reduce((s, x) => s + x.n_dat, 0) / n;
  if (!(p > 0 && p < 1)) return false;
  const khi = cs.reduce((s, x) => s + (x.n_dat - x.n_muc * p) ** 2 / (x.n_muc * p * (1 - p)), 0);
  return khi >= (KHI_1[cs.length - 1] ?? 20.09);
};

dash.calc('nd_cum', {
  title: 'Từng nội dung theo cụm điều kiện',
  description: 'Với từng nội dung của đảng bộ xã, phường và từng cụm: tỷ lệ đơn vị đáp ứng yêu cầu đến kỳ, mức thực hiện ở giữa cụm. Nhận định: “dieu_kien” khi cụm cao nhất và cụm thấp nhất chênh nhau từ 30 điểm phần trăm và chênh lệch vượt mức ngẫu nhiên; “chung” khi dưới một nửa số đơn vị toàn thành phố đáp ứng.',
  inputs: ['boi_canh', 'tieu_chi'],
  fn: (boi_canh, tieu_chi) => {
    const g = new Map();
    for (const x of boi_canh) { if (!g.has(x.ma_nd)) g.set(x.ma_nd, []); g.get(x.ma_nd).push(x); }
    return tieu_chi.filter((t) => t.loai_hinh === '1A').map((t) => {
      const cs = g.get(t.ma_nd) || [];
      const n = cs.reduce((s, x) => s + x.n_muc, 0);
      const dat = cs.reduce((s, x) => s + x.n_dat, 0);
      const du = cs.filter((x) => x.n_muc >= TS.toiThieuCum);
      const thap = du.reduce((m, x) => (!m || x.ty_le_du < m.ty_le_du ? x : m), null);
      const cao = du.reduce((m, x) => (!m || x.ty_le_du > m.ty_le_du ? x : m), null);
      const tl = n ? lam1(dat / n * 100) : null;
      const chenh = du.length >= 2 ? lam1(cao.ty_le_du - thap.ty_le_du) : null;
      return {
        ma_nd: t.ma_nd, stt: t.stt, nhom_lv: t.nhom_lv, noi_dung: t.noi_dung, dang: t.dang, kieu_td: t.kieu_td, he_so: t.he_so,
        n, n_dat: dat, ty_le_du: tl, chenh, cum_thap: thap ? thap.nhom_ss : null, cum_cao: cao ? cao.nhom_ss : null,
        nhan_dinh: chenh != null && chenh >= 30 && lechThat(du) ? 'dieu_kien' : n >= TS.toiThieuCum && tl < 50 ? 'chung' : null,
        theo_cum: new Map(cs.map((x) => [x.nhom_ss, x])),
      };
    });
  },
});
}
