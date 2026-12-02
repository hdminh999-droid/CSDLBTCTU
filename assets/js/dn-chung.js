{
  /* Dùng chung: trạng thái chọn, định dạng số kiểu Việt Nam, thang màu các chỉ số tô bản đồ */
  const loc = d3.formatLocale({decimal: ',', thousands: '.', grouping: [3], currency: ['', '']});
  const f0 = loc.format(',.0f');
  const f1 = loc.format(',.1f');
  const mix = (v, p) => `color-mix(in oklab, ${v} ${p}%, var(--color-panel))`;
  const OK = 'var(--color-ok)';
  const WARN = 'var(--color-warn)';
  const BAD = 'var(--color-bad)';
  const NONE = 'color-mix(in oklab, var(--color-fg) 9%, var(--color-panel))';
  const NA = 'color-mix(in oklab, var(--color-fg) 3%, var(--color-panel))';
  const SEQ = (p) => mix((dash.colors && dash.colors[0]) || OK, p);
  const homNay = new Date();
  const thangTruoc = homNay.getMonth() === 0 ? 12 : homNay.getMonth();
  const coSo = (v) => v != null && v !== '' && !Number.isNaN(+v);
  const gon = (v) => (Number.isInteger(+v) ? f0(+v) : f1(+v));

  const M = {
    xu_huong: {
      ten: 'Xu hướng xếp loại (tạm tính)', ngan: 'Xu hướng xếp loại',
      ghi: 'Tính trên các nội dung đã có mức theo điều kiện Điều 12–15: dưới 70% nội dung đạt “Đạt” trở lên là Không hoàn thành; có nội dung Không đạt là Hoàn thành; từ 30% nội dung Vượt là Hoàn thành xuất sắc. Chưa xét chỉ tiêu nghị quyết, vi phạm và tỷ lệ tối đa 20%.',
      lop: [
        {l: 'Hoàn thành xuất sắc', c: mix(OK, 92), t: (v) => v === 'Hoàn thành xuất sắc nhiệm vụ'},
        {l: 'Hoàn thành tốt', c: mix(OK, 48), t: (v) => v === 'Hoàn thành tốt nhiệm vụ'},
        {l: 'Hoàn thành', c: mix(WARN, 75), t: (v) => v === 'Hoàn thành nhiệm vụ'},
        {l: 'Không hoàn thành', c: mix(BAD, 85), t: (v) => v === 'Không hoàn thành nhiệm vụ'},
        {l: 'Chưa có mức', c: NONE, t: () => true},
      ],
      chu: (v) => v || 'Chưa có mức',
    },
    diem: {
      ten: 'Điểm tạm tính (thang 100)', ngan: 'Điểm tạm tính',
      ghi: 'Điểm = tổng (điểm mức × hệ số khó) chia tổng điểm tối đa của các nội dung đã có mức, nhân 100. Toàn bộ nội dung ở mức “Đạt” tương ứng 66,7 điểm.',
      lop: [
        {l: 'Từ 90 điểm', c: mix(OK, 95), t: (v) => coSo(v) && v >= 90},
        {l: 'Từ 80 đến dưới 90', c: mix(OK, 66), t: (v) => coSo(v) && v >= 80},
        {l: 'Từ 66,7 đến dưới 80', c: mix(OK, 36), t: (v) => coSo(v) && v >= 66.7},
        {l: 'Từ 50 đến dưới 66,7', c: mix(WARN, 75), t: (v) => coSo(v) && v >= 50},
        {l: 'Dưới 50', c: mix(BAD, 85), t: (v) => coSo(v)},
        {l: 'Chưa có điểm', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? `${gon(v)} điểm` : 'Chưa có điểm'),
    },
    ty_le_dat: {
      ten: 'Tỷ lệ nội dung đạt “Đạt” trở lên', ngan: 'Đạt “Đạt” trở lên',
      ghi: 'Trên số nội dung đã có mức. Điều 13 yêu cầu 100% nội dung đạt “Đạt” trở lên; Điều 15: dưới 70% là Không hoàn thành nhiệm vụ.',
      lop: [
        {l: '100%', c: mix(OK, 80), t: (v) => coSo(v) && v >= 100},
        {l: 'Từ 70% đến dưới 100%', c: mix(WARN, 70), t: (v) => coSo(v) && v >= 70},
        {l: 'Dưới 70%', c: mix(BAD, 85), t: (v) => coSo(v)},
        {l: 'Chưa có mức', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? `${gon(v)}%` : 'Chưa có mức'),
    },
    noi_dung: {
      ten: 'Kết quả một nội dung', ngan: 'Mức tạm tính',
      ghi: 'Mức tạm tính theo số liệu báo cáo so với chỉ tiêu, ngưỡng của nội dung; nội dung định tính lấy mức đề xuất có lập luận.',
      lop: [
        {l: 'Vượt', c: mix(OK, 92), t: (v) => v === 'V'},
        {l: 'Đạt', c: mix(OK, 40), t: (v) => v === 'Đ'},
        {l: 'Không đạt', c: mix(BAD, 85), t: (v) => v === 'KĐ'},
        {l: 'Không áp dụng', c: NA, t: (v) => v === 'NA'},
        {l: 'Chưa có mức', c: NONE, t: () => true},
      ],
      chu: (v) => ({V: 'Vượt', 'Đ': 'Đạt', 'KĐ': 'Không đạt', NA: 'Không áp dụng (bộ tiêu chí khác)'}[v] || 'Chưa có mức'),
    },
    canh_bao: {
      ten: 'Số nội dung có cảnh báo', ngan: 'Cảnh báo',
      ghi: 'Cảnh báo gồm: chậm tiến độ so với tỷ lệ thời gian, dưới mức “Đạt”, số liệu cần xác minh hoặc lệch nguồn.',
      lop: [
        {l: 'Không có cảnh báo', c: mix(OK, 36), t: (v) => coSo(v) && v === 0},
        {l: '1 – 2 nội dung', c: mix(WARN, 42), t: (v) => coSo(v) && v <= 2},
        {l: '3 – 5 nội dung', c: mix(WARN, 85), t: (v) => coSo(v) && v <= 5},
        {l: 'Từ 6 nội dung', c: mix(BAD, 85), t: (v) => coSo(v)},
        {l: 'Chưa có số liệu', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? `${f0(v)} nội dung có cảnh báo` : 'Chưa có số liệu'),
    },
    do_phu: {
      ten: 'Độ phủ số liệu', ngan: 'Độ phủ số liệu',
      ghi: 'Tỷ lệ số nội dung đã có số liệu trên tổng số nội dung của bộ tiêu chí đơn vị áp dụng.',
      lop: [
        {l: '100%', c: SEQ(95), t: (v) => coSo(v) && v >= 100},
        {l: 'Từ 70% đến dưới 100%', c: SEQ(64), t: (v) => coSo(v) && v >= 70},
        {l: 'Từ 30% đến dưới 70%', c: SEQ(38), t: (v) => coSo(v) && v >= 30},
        {l: 'Dưới 30%', c: SEQ(18), t: (v) => coSo(v) && v > 0},
        {l: 'Chưa có số liệu', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) && v > 0 ? `${gon(v)}% nội dung có số liệu` : 'Chưa có số liệu'),
    },
    tiep_nhan: {
      ten: 'Tiếp nhận báo cáo theo tháng', ngan: 'Báo cáo tháng',
      ghi: 'Báo cáo quý, 6 tháng, 9 tháng, năm tính vào tháng cuối kỳ. Tệp trên Drive chỉ được nhận diện khi tên tệp đúng quy ước.',
      lop: [
        {l: 'Đã xử lý vào CSDL', c: mix(OK, 80), t: (v) => v === 'x'},
        {l: 'Đã nộp lên Drive, chưa xử lý', c: mix(WARN, 62), t: (v) => v === 'd'},
        {l: 'Chưa có', c: NONE, t: () => true},
      ],
      chu: (v) => ({x: 'Đã xử lý vào CSDL', d: 'Đã nộp lên Drive, chưa xử lý'}[v] || 'Chưa có báo cáo'),
    },
  };

  const memoMa = new WeakMap();
  const memoKhoa = new WeakMap();
  const theoMa = (rows) => {
    if (!Array.isArray(rows)) return new Map();
    let m = memoMa.get(rows);
    if (!m) { m = new Map(rows.map((r) => [r.ma, r])); memoMa.set(rows, m); }
    return m;
  };
  const theoKhoa = (rows) => {
    if (!Array.isArray(rows)) return new Map();
    let m = memoKhoa.get(rows);
    if (!m) { m = new Map(rows.map((r) => [`${r.ma}|${r.ma_nd}`, r])); memoKhoa.set(rows, m); }
    return m;
  };

  const DN = window.DN = {
    st: {metric: 'xu_huong', nd: '1A-03', thang: thangTruoc, sel: null, nhom: '', tnThang: thangTruoc},
    M, f0, f1, NONE, coSo, theoMa, theoKhoa,
    so: (v, f) => (coSo(v) ? (f ? f(+v) : (Number.isInteger(+v) ? f0(+v) : f1(+v))) : '—'),
    ky: (k) => { if (!coSo(k)) return '—'; const s = String(Math.round(+k)); return s.length === 6 ? `${+s.slice(4)}/${s.slice(0, 4)}` : s; },
    tenDv: (ten) => {
      const t = String(ten || '').replace(/^Đảng bộ\s+/i, '');
      return t.charAt(0).toUpperCase() + t.slice(1);
    },
    tenNgan: (ma, du) => {
      const r = DN.dv(ma);
      const t = String((r && r.ten) || du || ma).replace(/^Đảng bộ\s+/i, '').replace(/^(phường|xã)\s+/i, '').replace(/\s+thành phố Đồng Nai$/i, '');
      return t.charAt(0).toUpperCase() + t.slice(1);
    },
    coDiaBan: (ma) => /^[PX]\d{2}$/.test(String(ma || '')),
    dv: (ma) => { const d = dash.data('don_vi'); return d.status === 'ok' ? theoMa(d.data).get(ma) || null : null; },
    nguonCan: (mk) => (mk === 'noi_dung' ? ['don_vi', 'dg'] : mk === 'tiep_nhan' ? ['don_vi', 'tiep_nhan'] : ['don_vi']),
    trangThai: (ids) => { for (const id of ids) { const s = dash.data(id).status; if (s !== 'ok') return s; } return 'ok'; },
    giaTri: (mk, ma) => {
      if (mk === 'noi_dung') {
        if (!DN.coDiaBan(ma)) return 'NA';
        const d = dash.data('dg');
        if (d.status !== 'ok') return undefined;
        const r = theoKhoa(d.data).get(`${ma}|${DN.st.nd}`);
        return r ? r.muc_chot : null;
      }
      if (mk === 'tiep_nhan') {
        const d = dash.data('tiep_nhan');
        if (d.status !== 'ok') return undefined;
        const r = theoMa(d.data).get(ma);
        return r ? r[`t${DN.st.thang}`] : null;
      }
      const d = dash.data('don_vi');
      if (d.status !== 'ok') return undefined;
      const r = theoMa(d.data).get(ma);
      if (!r) return null;
      if (mk === 'xu_huong') return r.xu_huong;
      if (mk === 'diem') return r.diem;
      if (mk === 'ty_le_dat') return r.ty_le_dat;
      if (mk === 'canh_bao') return (r.so_co_dl || 0) > 0 ? (r.so_canh_bao || 0) : null;
      if (mk === 'do_phu') return r.ty_le_co_dl;
      return null;
    },
    lop: (mk, v) => (v === undefined ? null : M[mk].lop.find((c) => c.t(v)) || null),
    mau: (mk, ma) => { const c = DN.lop(mk, DN.giaTri(mk, ma)); return c ? c.c : NONE; },
    chu: (mk, v) => (v === undefined ? 'Đang tải…' : M[mk].chu(v)),
    ve: (...ten) => { for (const t of ten) dash.draw(t); },
    chon: (ma, phong) => {
      DN.st.sel = ma || null;
      document.querySelectorAll('#chi-tiet').forEach((s) => { s.hidden = !DN.st.sel; });
      DN.ve('ban_do', 'the_dv', 'khoi', 'chon_dv', 'ct_tieu_de', 'ct_bang');
      if (phong && ma && DN.thuPhong) DN.thuPhong('dv');
    },
    moTab: (id) => {
      const sec = [...document.querySelectorAll('.dn-sec')];
      if (!sec.some((s) => s.id === id)) return;
      sec.forEach((s) => { s.hidden = s.id !== id; });
      document.querySelectorAll('[data-tab]').forEach((b) => { b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'); });
      if (dash.setLink) dash.setLink(id);
    },
    chip: (m) => {
      const s = document.createElement('span');
      const k = {V: 'v', 'Đ': 'd', 'KĐ': 'kd'}[m];
      s.className = k ? `dn-m dn-m-${k}` : 'dn-m dn-m-0';
      s.textContent = k ? m : '—';
      return s;
    },
    td: (tr, text, cls) => {
      const td = document.createElement('td');
      if (cls) td.className = cls;
      if (text instanceof Node) td.append(text); else td.textContent = text == null || text === '' ? '—' : String(text);
      tr.append(td);
      return td;
    },
    baoLoi: (el, s, chu) => {
      el.classList.toggle('dash-skeleton', s === 'loading');
      if (s === 'ok') return false;
      el.replaceChildren();
      if (s === 'error') { const p = document.createElement(el.tagName === 'TBODY' ? 'tr' : 'p'); p.className = 'dn-loi'; if (el.tagName === 'TBODY') { const td = document.createElement('td'); td.colSpan = 20; td.textContent = chu || 'Không tải được dữ liệu của phần này.'; p.append(td); } else p.textContent = chu || 'Không tải được dữ liệu của phần này.'; el.append(p); }
      return true;
    },
  };
}
