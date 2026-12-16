{
  /* Dùng chung: trạng thái chọn, định dạng số kiểu Việt Nam, thang màu các chỉ số tô bản đồ */
  const loc = d3.formatLocale({decimal: ',', thousands: '.', grouping: [3], currency: ['', '']});
  const f0 = loc.format(',.0f');
  const f1 = loc.format(',.1f');
  const mix = (v, p) => `color-mix(in oklab, ${v} ${p}%, var(--color-panel))`;
  const OK = 'var(--color-ok)';
  /* Thang mức lấy từ biến CSS (nen.css), đổi giao diện sáng, tối không cần vẽ lại */
  const XS = 'var(--m-xs)';
  const TOT = 'var(--m-tot)';
  const HT = 'var(--m-ht)';
  const KHT = 'var(--m-kht)';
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
      ghi: 'Tính trên các nội dung đã có mức, khi đã có từ một nửa số nội dung trở lên: dưới 70% nội dung đạt “Đạt” trở lên là Không hoàn thành; có nội dung Không đạt là Hoàn thành; từ 30% nội dung Vượt là Hoàn thành xuất sắc. Nội dung tính cả năm đang đúng tiến độ được tính như Đạt. Chưa xét chỉ tiêu nghị quyết, vi phạm và tỷ lệ tối đa.',
      lop: [
        {l: 'Hoàn thành xuất sắc', c: XS, t: (v) => v === 'Hoàn thành xuất sắc nhiệm vụ'},
        {l: 'Hoàn thành tốt', c: TOT, t: (v) => v === 'Hoàn thành tốt nhiệm vụ'},
        {l: 'Hoàn thành', c: HT, t: (v) => v === 'Hoàn thành nhiệm vụ'},
        {l: 'Không hoàn thành', c: KHT, t: (v) => v === 'Không hoàn thành nhiệm vụ'},
        {l: 'Chưa đủ số liệu', c: NONE, t: () => true},
      ],
      chu: (v) => v || 'Chưa đủ số liệu',
    },
    diem: {
      ten: 'Điểm tạm tính (thang 100)', ngan: 'Điểm tạm tính',
      ghi: 'Điểm = tổng (điểm mức × hệ số khó) chia tổng điểm tối đa của các nội dung đã có mức, nhân 100. Toàn bộ nội dung ở mức “Đạt” tương ứng 66,7 điểm. Nội dung tính cả năm đang đúng tiến độ được tính như Đạt.',
      lop: [
        {l: 'Từ 90 điểm', c: XS, t: (v) => coSo(v) && v >= 90},
        {l: 'Từ 80 đến dưới 90', c: TOT, t: (v) => coSo(v) && v >= 80},
        {l: 'Từ 66,7 đến dưới 80', c: 'var(--m-lime)', t: (v) => coSo(v) && v >= 66.7},
        {l: 'Từ 50 đến dưới 66,7', c: HT, t: (v) => coSo(v) && v >= 50},
        {l: 'Dưới 50', c: KHT, t: (v) => coSo(v)},
        {l: 'Chưa có điểm', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? `${gon(v)} điểm` : 'Chưa có điểm'),
    },
    thuc_hien: {
      ten: 'Mức thực hiện so với yêu cầu', ngan: 'Mức thực hiện',
      ghi: 'Bình quân theo hệ số khó của các nội dung đo được bằng số: số liệu báo cáo chia cho yêu cầu tính đến kỳ. 100% là vừa đủ yêu cầu; một nội dung vượt chỉ được cộng tối đa đến 120%. Làm được 95% và làm được 40% yêu cầu là hai kết quả khác nhau, dù cùng ở mức Không đạt.',
      lop: [
        {l: 'Từ 105% yêu cầu', c: XS, t: (v) => coSo(v) && v >= 105},
        {l: 'Từ 100% đến dưới 105%', c: TOT, t: (v) => coSo(v) && v >= 100},
        {l: 'Từ 95% đến dưới 100%', c: HT, t: (v) => coSo(v) && v >= 95},
        {l: 'Từ 85% đến dưới 95%', c: 'var(--m-cam)', t: (v) => coSo(v) && v >= 85},
        {l: 'Dưới 85%', c: KHT, t: (v) => coSo(v)},
        {l: 'Chưa có số liệu', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? `${gon(v)}% yêu cầu` : 'Chưa có số liệu'),
    },
    so_cum: {
      ten: 'So với các đơn vị cùng cụm điều kiện', ngan: 'So với cụm',
      ghi: 'Chênh lệch mức thực hiện so với mức giữa của cụm cùng điều kiện, chỉ tính trên những nội dung cả hai bên cùng có số liệu. Dùng để biết đơn vị làm hơn hay kém các nơi có điều kiện tương tự, không thay cho xếp loại.',
      lop: [
        {l: 'Hơn cụm từ 5 điểm %', c: XS, t: (v) => coSo(v) && v >= 5},
        {l: 'Hơn cụm 1 đến dưới 5', c: TOT, t: (v) => coSo(v) && v >= 1},
        {l: 'Ngang mức giữa của cụm', c: 'var(--m-lime)', t: (v) => coSo(v) && v > -1},
        {l: 'Kém cụm 1 đến dưới 5', c: HT, t: (v) => coSo(v) && v > -5},
        {l: 'Kém cụm từ 5 điểm %', c: 'var(--m-cam)', t: (v) => coSo(v)},
        {l: 'Chưa đủ số liệu để so', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? DN.chenh(v, 'cụm') : 'Chưa đủ số liệu để so'),
    },
    tien_bo: {
      ten: 'Tiến bộ so với kỳ trước', ngan: 'So với kỳ trước',
      ghi: 'Chênh lệch mức thực hiện giữa kỳ báo cáo hiện tại và kỳ liền trước của chính đơn vị, bình quân theo hệ số khó. Mỗi kỳ đều tính theo yêu cầu của tháng đó nên không tăng chỉ vì thời gian trôi qua.',
      lop: [
        {l: 'Tiến từ 5 điểm %', c: XS, t: (v) => coSo(v) && v >= 5},
        {l: 'Tiến 1 đến dưới 5', c: TOT, t: (v) => coSo(v) && v >= 1},
        {l: 'Giữ nguyên', c: 'var(--m-lime)', t: (v) => coSo(v) && v > -1},
        {l: 'Lùi 1 đến dưới 5', c: HT, t: (v) => coSo(v) && v > -5},
        {l: 'Lùi từ 5 điểm %', c: 'var(--m-cam)', t: (v) => coSo(v)},
        {l: 'Chưa có kỳ trước để so', c: NONE, t: () => true},
      ],
      chu: (v) => (!coSo(v) ? 'Chưa có kỳ trước để so' : Math.abs(v) < 1 ? 'Giữ nguyên so với kỳ trước' : `${v > 0 ? 'Tiến' : 'Lùi'} ${gon(Math.abs(v))} điểm % so với kỳ trước`),
    },
    ty_le_dat: {
      ten: 'Tỷ lệ nội dung đạt “Đạt” trở lên', ngan: 'Đạt “Đạt” trở lên',
      ghi: 'Trên số nội dung đã có mức. Yêu cầu 100% nội dung đạt “Đạt” trở lên; dưới 70% là Không hoàn thành nhiệm vụ.',
      lop: [
        {l: '100%', c: XS, t: (v) => coSo(v) && v >= 100},
        {l: 'Từ 70% đến dưới 100%', c: HT, t: (v) => coSo(v) && v >= 70},
        {l: 'Dưới 70%', c: KHT, t: (v) => coSo(v)},
        {l: 'Chưa có mức', c: NONE, t: () => true},
      ],
      chu: (v) => (coSo(v) ? `${gon(v)}%` : 'Chưa có mức'),
    },
    noi_dung: {
      ten: 'Kết quả một nội dung', ngan: 'Mức tạm tính',
      ghi: 'Mức tạm tính theo số liệu báo cáo so với chỉ tiêu, ngưỡng của nội dung; nội dung định tính lấy mức đề xuất có lập luận.',
      lop: [
        {l: 'Vượt', c: XS, t: (v) => v === 'V'},
        {l: 'Đạt', c: TOT, t: (v) => v === 'Đ'},
        {l: 'Không đạt', c: KHT, t: (v) => v === 'KĐ'},
        {l: 'Không áp dụng', c: NA, t: (v) => v === 'NA'},
        {l: 'Chưa có mức', c: NONE, t: () => true},
      ],
      chu: (v) => ({V: 'Vượt', 'Đ': 'Đạt', 'KĐ': 'Không đạt', NA: 'Không áp dụng (bộ tiêu chí khác)'}[v] || 'Chưa có mức'),
    },
    canh_bao: {
      ten: 'Số nội dung có cảnh báo', ngan: 'Cảnh báo',
      ghi: 'Cảnh báo gồm: chậm tiến độ so với tỷ lệ thời gian, dưới mức “Đạt”, số liệu cần xác minh hoặc lệch nguồn.',
      lop: [
        {l: 'Không có cảnh báo', c: TOT, t: (v) => coSo(v) && v === 0},
        {l: '1 – 2 nội dung', c: 'var(--m-vn)', t: (v) => coSo(v) && v <= 2},
        {l: '3 – 5 nội dung', c: 'var(--m-cam)', t: (v) => coSo(v) && v <= 5},
        {l: 'Từ 6 nội dung', c: KHT, t: (v) => coSo(v)},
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
        {l: 'Đã xử lý vào CSDL', c: XS, t: (v) => v === 'x'},
        {l: 'Đã nộp lên Drive, chưa xử lý', c: HT, t: (v) => v === 'd'},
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
    st: {metric: 'xu_huong', nd: '1A-03', thang: thangTruoc, sel: null, nhom: '', tnThang: thangTruoc, xhTheo: 'diem', cumTheo: 'th', ndXem: 'cum'},
    M, f0, f1, NONE, coSo, theoMa, theoKhoa,
    so: (v, f) => (coSo(v) ? (f ? f(+v) : (Number.isInteger(+v) ? f0(+v) : f1(+v))) : '—'),
    ky: (k) => { if (!coSo(k)) return '—'; const s = String(Math.round(+k)); return s.length === 6 ? `${+s.slice(4)}/${s.slice(0, 4)}` : s; },
    tenDv: (ten) => {
      const t = String(ten || '').replace(/^Đảng bộ\s+/i, '');
      return t.charAt(0).toUpperCase() + t.slice(1);
    },
    goc: (t) => (/^giữ nguyên/i.test(t) ? 'Giữ nguyên địa giới khi sắp xếp đơn vị hành chính' : `Hình thành từ: ${t}`),
    tenNgan: (ma, du) => {
      const r = DN.dv(ma);
      const t = String((r && r.ten) || du || ma).replace(/^Đảng bộ\s+/i, '').replace(/^(phường|xã)\s+/i, '').replace(/\s+thành phố Đồng Nai$/i, '');
      return t.charAt(0).toUpperCase() + t.slice(1);
    },
    /* “hơn cụm 3,2 điểm %”, “kém kỳ trước 1 điểm %”, “ngang cụm” */
    chenh: (v, voi) => (!coSo(v) ? '—' : Math.abs(+v) < 1 ? `ngang ${voi}` : `${+v > 0 ? 'hơn' : 'kém'} ${voi} ${gon(Math.abs(+v))} điểm %`),
    dau: (v) => (!coSo(v) ? '—' : `${+v > 0 ? '+' : +v < 0 ? '−' : ''}${gon(Math.abs(+v))}`),
    /* Nhóm để so sánh trên trang: để trống là so trong từng cụm cùng điều kiện; chọn một cụm hay một Nhóm thì chỉ còn các đơn vị đó */
    TEN_NHOM: {'Nhóm 1': 'Nhóm 1 – Đảng bộ phường', 'Nhóm 2': 'Nhóm 2 – Đảng bộ xã', 'Nhóm 3': 'Nhóm 3 – Công an, Quân sự', 'Nhóm 4': 'Nhóm 4 – Khối thành phố'},
    tenNhom: (k) => DN.TEN_NHOM[k] || k || 'Khác',
    trongNhom: (r) => !DN.st.nhom || (r && (r.nhom === DN.st.nhom || r.nhom_ss === DN.st.nhom)),
    nhomCua: (r) => (/^Nhóm \d$/.test(DN.st.nhom) ? r.nhom : r.nhom_ss || r.nhom),
    TEN_CUM_NGAN: {'Phường đô thị, công nghiệp': 'Phường đô thị', 'Phường gắn với nông nghiệp': 'Phường nông nghiệp', 'Xã ven đô thị, công nghiệp': 'Xã ven đô', 'Xã nông thôn, nông nghiệp': 'Xã nông thôn', 'Xã biên giới, khu vực II và III': 'Xã biên giới', 'Nhóm 1': 'Phường', 'Nhóm 2': 'Xã'},
    cumNgan: (k) => DN.TEN_CUM_NGAN[k] || DN.tenNhom(k),
    THU_TU_CUM: ['Phường đô thị, công nghiệp', 'Phường gắn với nông nghiệp', 'Xã ven đô thị, công nghiệp', 'Xã nông thôn, nông nghiệp', 'Xã biên giới, khu vực II và III'],
    sapNhom: (a, b) => {
      const v = (k) => { const i = DN.THU_TU_CUM.indexOf(k); return i >= 0 ? i : /^Nhóm/.test(k || '') ? 50 : 20; };
      return v(a) - v(b) || String(a).localeCompare(String(b), 'vi');
    },
    dsNhom: (rows) => [...new Set(rows.map((r) => r.nhom_ss).filter(Boolean))].sort(DN.sapNhom),
    /* Bốn tình huống khi đặt yêu cầu chung cạnh mức của cụm cùng điều kiện: mỗi tình huống một hướng xử lý */
    TINH_HUONG: [
      {k: 'nhan_rong', l: 'Đủ yêu cầu, hơn cụm', goi: 'nơi nên rút kinh nghiệm để nhân rộng', c: XS},
      {k: 'du_dia', l: 'Đủ yêu cầu, kém cụm', goi: 'còn dư địa, có thể giao chỉ tiêu cao hơn', c: TOT},
      {k: 'kho_chung', l: 'Chưa đủ yêu cầu, hơn cụm', goi: 'vướng điều kiện chung, cần tháo gỡ từ cấp trên', c: HT},
      {k: 'tap_trung', l: 'Chưa đủ yêu cầu, kém cụm', goi: 'cần tập trung chỉ đạo, đôn đốc', c: KHT},
    ],
    /* Tên mức của một nội dung; nội dung tính cả năm chưa hết năm thì nói theo tiến độ */
    tenMuc: (r) => {
      const m = r.muc_tam_tinh || r.muc_chot || r.muc_so_lieu;
      if (m === 'V') return 'Vượt';
      if (m === 'Đ') return r.dung_td ? 'Đúng tiến độ' : 'Đạt';
      if (m === 'KĐ') return r.yc_chia ? 'Dưới tiến độ' : 'Không đạt';
      return 'Chưa có mức';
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
      if (mk === 'thuc_hien') return r.th;
      if (mk === 'so_cum') return r.lech;
      if (mk === 'tien_bo') return r.tien_bo;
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
      DN.ve('ban_do', 'the_dv', 'khoi', 'ct_tieu_de', 'ct_bang');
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
