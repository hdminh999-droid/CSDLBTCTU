{
  /* Xếp hạng theo từng nội dung đánh giá, ba cách xem:
     - Theo nội dung: chọn một nội dung, xếp mọi đơn vị (trong nhóm đang lọc);
     - Theo đơn vị: chọn một đơn vị, kết quả từng nội dung và hạng của đơn vị trong nhóm ở mỗi nội dung;
     - Toàn bộ: bảng màu mọi đơn vị × mọi nội dung.
     Thứ tự: mức chốt (Vượt, Đạt, Không đạt), cùng mức thì tỷ lệ thực hiện so với chỉ tiêu cao hơn đứng trước. */
  const DN = window.DN;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };
  const NGUON = ['dg', 'don_vi', 'tieu_chi'];
  const MUC = {V: 0, 'Đ': 1, 'KĐ': 2};
  const TEN_MUC = {V: 'Vượt', 'Đ': 'Đạt', 'KĐ': 'Không đạt', NA: 'Không áp dụng'};
  const TEN_NHOM = {'Nhóm 1': 'Nhóm 1 – Đảng bộ phường', 'Nhóm 2': 'Nhóm 2 – Đảng bộ xã', 'Nhóm 3': 'Nhóm 3 – Công an, Quân sự', 'Nhóm 4': 'Nhóm 4 – Khối thành phố'};
  const st = {xem: 'nd', nd: null, dv: null};

  const mau = (m) => {
    const L = DN.M.noi_dung.lop;
    return m === 'V' ? L[0].c : m === 'Đ' ? L[1].c : m === 'KĐ' ? L[2].c : m === 'NA' ? L[3].c : L[4].c;
  };
  const bac = (r) => MUC[r.muc_chot] ?? 3;
  const tl = (r) => (DN.coSo(r.ty_le_th) ? +r.ty_le_th : null);
  const coKq = (r) => r.muc_chot !== 'NA' && (bac(r) < 3 || tl(r) != null);
  const ss = (a, b) => bac(a) - bac(b) || ((tl(b) ?? -1) - (tl(a) ?? -1))
    || ((+b.diem || 0) - (+a.diem || 0)) || String(a.ma).localeCompare(String(b.ma));
  /* Xếp hạng kiểu thi đấu: cùng mức, cùng tỷ lệ thì cùng hạng; đơn vị chưa có kết quả xếp cuối, không có hạng */
  const xep = (rs) => {
    const co = rs.filter(coKq).sort(ss);
    const ds = [];
    let h = 0;
    co.forEach((r, i) => { const p = co[i - 1]; if (!p || bac(p) !== bac(r) || tl(p) !== tl(r)) h = i + 1; ds.push({r, hang: h}); });
    rs.filter((r) => !coKq(r)).sort((a, b) => (a.muc_chot === 'NA') - (b.muc_chot === 'NA') || String(a.ma).localeCompare(String(b.ma)))
      .forEach((r) => ds.push({r, hang: null}));
    return {ds, n: co.length};
  };
  const pt = (v) => `${DN.f1(v).replace(/,0$/, '')}%`;
  const moTa = (r) => {
    const x = [];
    if (tl(r) != null) x.push(`tỷ lệ thực hiện ${pt(tl(r))}${DN.coSo(r.gia_tri) && DN.coSo(r.chi_tieu) ? ` (${DN.so(r.gia_tri)}/${DN.so(r.chi_tieu)})` : ''}`);
    x.push(`mức ${(TEN_MUC[r.muc_chot] || 'chưa có').toLowerCase()}`);
    if (r.tien_do) x.push(String(r.tien_do).toLowerCase());
    return x.join(' · ');
  };

  /* Chỉ mục dựng một lần cho mỗi lần nạp số liệu */
  let bo = null;
  const chiMuc = () => {
    const dg = dash.data('dg').data;
    const dv = dash.data('don_vi').data;
    const tc = dash.data('tieu_chi').data;
    if (bo && bo.dg === dg && bo.dv === dv && bo.tc === tc) return bo;
    const dvMa = new Map(dv.map((d) => [d.ma, d]));
    const theoNd = new Map();
    const theoDv = new Map();
    for (const r of dg) {
      if (!dvMa.has(r.ma) || !r.ma_nd) continue;
      if (!theoNd.has(r.ma_nd)) theoNd.set(r.ma_nd, []);
      theoNd.get(r.ma_nd).push(r);
      if (!theoDv.has(r.ma)) theoDv.set(r.ma, []);
      theoDv.get(r.ma).push(r);
    }
    const tcMa = new Map(tc.map((t) => [t.ma_nd, t]));
    const thuTu = (a, b) => String(a.loai_hinh || '').localeCompare(String(b.loai_hinh || '')) || (+a.stt || 0) - (+b.stt || 0) || String(a.ma_nd).localeCompare(String(b.ma_nd));
    const ndDs = [...theoNd.keys()].map((k) => tcMa.get(k) || {ma_nd: k, stt: null, noi_dung: k, loai_hinh: '', nhom_lv: ''}).sort(thuTu);
    for (const rs of theoDv.values()) rs.sort((a, b) => thuTu(tcMa.get(a.ma_nd) || a, tcMa.get(b.ma_nd) || b));
    bo = {dg, dv, tc, dvMa, theoNd, theoDv, tcMa, ndDs, hangNhom: new Map()};
    return bo;
  };
  const nhomCua = (b, ma) => (b.dvMa.get(ma) || {}).nhom || '';
  const trongLoc = (b, ma) => !DN.st.nhom || nhomCua(b, ma) === DN.st.nhom;
  /* Hạng của mọi đơn vị ở một nội dung, so trong cùng nhóm */
  const hangTrongNhom = (b, maNd, nhom) => {
    const k = `${maNd}|${nhom}`;
    if (!b.hangNhom.has(k)) {
      const {ds, n} = xep((b.theoNd.get(maNd) || []).filter((r) => nhomCua(b, r.ma) === nhom));
      b.hangNhom.set(k, {n, cuoi: ds.reduce((m, x) => (x.hang != null ? Math.max(m, x.hang) : m), 0), theoMa: new Map(ds.map((x) => [x.r.ma, x.hang]))});
    }
    return b.hangNhom.get(k);
  };
  const tenNd = (t) => `${t.stt != null && t.stt !== '' ? `${t.stt}. ` : ''}${t.noi_dung || t.ma_nd}`;

  /* ---------- Ô chọn nội dung, đơn vị ---------- */
  const selNd = document.getElementById('xn-nd');
  const selDv = document.getElementById('xn-dv');
  const napChon = (b) => {
    const nds = b.ndDs.filter((t) => (b.theoNd.get(t.ma_nd) || []).some((r) => trongLoc(b, r.ma)));
    const khoaNd = nds.map((t) => t.ma_nd).join(',');
    if (selNd && selNd.dataset.khoa !== khoaNd) {
      selNd.replaceChildren();
      const nhieuLh = new Set(nds.map((t) => t.loai_hinh)).size > 1;
      let g = null;
      let gTen = null;
      for (const t of nds) {
        const ten = [nhieuLh && t.loai_hinh ? `Phụ lục ${t.loai_hinh}` : '', t.nhom_lv || ''].filter(Boolean).join(' · ') || 'Nội dung';
        if (ten !== gTen) { g = el('optgroup'); g.label = ten; selNd.append(g); gTen = ten; }
        const s = tenNd(t);
        const o = el('option', null, s.length > 110 ? `${s.slice(0, 108)}…` : s);
        o.value = t.ma_nd;
        g.append(o);
      }
      selNd.dataset.khoa = khoaNd;
    }
    if (!nds.some((t) => t.ma_nd === st.nd)) st.nd = nds.some((t) => t.ma_nd === DN.st.nd) ? DN.st.nd : (nds[0] || {}).ma_nd || null;
    if (selNd && st.nd) selNd.value = st.nd;

    const dvs = b.dv.filter((d) => b.theoDv.has(d.ma) && trongLoc(b, d.ma))
      .sort((x, y) => String(x.nhom).localeCompare(String(y.nhom)) || String(x.ma).localeCompare(String(y.ma)));
    const khoaDv = dvs.map((d) => d.ma).join(',');
    if (selDv && selDv.dataset.khoa !== khoaDv) {
      selDv.replaceChildren();
      let g = null;
      let gTen = null;
      for (const d of dvs) {
        const ten = TEN_NHOM[d.nhom] || d.nhom || 'Khác';
        if (ten !== gTen) { g = el('optgroup'); g.label = ten; selDv.append(g); gTen = ten; }
        const o = el('option', null, `${DN.tenDv(d.ten)} (${d.ma})`);
        o.value = d.ma;
        g.append(o);
      }
      selDv.dataset.khoa = khoaDv;
    }
    if (!dvs.some((d) => d.ma === st.dv)) st.dv = dvs.some((d) => d.ma === DN.st.sel) ? DN.st.sel : (dvs[0] || {}).ma || null;
    if (selDv && st.dv) selDv.value = st.dv;
  };

  /* ---------- Phần dùng chung khi vẽ ---------- */
  const tomTat = (rs, chu) => {
    const dem = {V: 0, 'Đ': 0, 'KĐ': 0};
    let chua = 0;
    for (const r of rs) { if (r.muc_chot in dem) dem[r.muc_chot]++; else if (r.muc_chot !== 'NA') chua++; }
    const tong = dem.V + dem['Đ'] + dem['KĐ'] + chua;
    const p = el('p', 'xn-tom-chu');
    p.append(chu);
    for (const [k, ten] of [['V', 'Vượt'], ['Đ', 'Đạt'], ['KĐ', 'Không đạt']]) {
      p.append(' · ');
      const s = el('span', `xn-dem xn-dem-${{V: 'v', 'Đ': 'd', 'KĐ': 'kd'}[k]}`);
      s.append(el('b', null, DN.f0(dem[k])), ` ${ten}`);
      p.append(s);
    }
    if (chua) { p.append(' · '); const s = el('span', 'xn-dem xn-dem-0'); s.append(el('b', null, DN.f0(chua)), ' chưa có mức'); p.append(s); }
    const co = el('span', 'xn-co');
    co.setAttribute('aria-hidden', 'true');
    for (const [k, n] of [['V', dem.V], ['Đ', dem['Đ']], ['KĐ', dem['KĐ']], ['', chua]]) {
      if (!n || !tong) continue;
      const x = el('span');
      x.style.width = `${(n / tong) * 100}%`;
      x.style.background = mau(k);
      co.append(x);
    }
    const w = el('div', 'xn-tom');
    w.append(p, co);
    return w;
  };
  const thangDo = (rs) => {
    const mx = rs.reduce((m, r) => Math.max(m, tl(r) ?? 0), 0);
    return Math.min(300, Math.max(120, Math.ceil(mx / 10) * 10));
  };
  const thanh = (r, X) => {
    const t = el('span', 'xn-thanh');
    const v = tl(r);
    if (v != null) {
      const p = el('span', 'xn-p');
      p.style.width = `${Math.max(1.5, (Math.min(v, X) / X) * 100)}%`;
      p.style.background = mau(r.muc_chot);
      t.append(p);
    } else if (r.muc_chot in MUC) {
      t.classList.add('xn-thanh-dt');
      t.style.setProperty('--m', mau(r.muc_chot));
    }
    const vach = el('span', 'xn-vach');
    vach.style.left = `${(100 / X) * 100}%`;
    t.append(vach);
    return t;
  };
  const dauCot = (cot) => {
    const h = el('div', 'xn-dong xn-cot-dau');
    h.setAttribute('aria-hidden', 'true');
    cot.forEach((c) => h.append(el('span', null, c)));
    return h;
  };

  /* ---------- Theo nội dung ---------- */
  const veNd = (e, b) => {
    const t = b.tcMa.get(st.nd) || {ma_nd: st.nd};
    const rs = (b.theoNd.get(st.nd) || []).filter((r) => trongLoc(b, r.ma));
    const {ds, n} = xep(rs);
    const X = thangDo(rs);
    const dau = el('div', 'xn-dau-nd');
    dau.append(el('p', 'xn-tieu-de', `Nội dung ${tenNd(t)}`));
    dau.append(tomTat(rs, `${DN.f0(rs.length)} đơn vị${DN.st.nhom ? ` (${TEN_NHOM[DN.st.nhom] || DN.st.nhom})` : ''}`));
    const cuon = el('div', 'xn-cuon');
    cuon.append(dauCot(['Hạng', 'Đơn vị', `Tỷ lệ thực hiện so với chỉ tiêu (vạch: 100%)`, '%', 'Mức']));
    const ol = el('ol', 'xn-ds');
    for (const {r, hang} of ds) {
      const li = el('li');
      const b2 = el('button', `xn-dong${hang == null ? ' xn-chua' : ''}${hang != null && hang <= 3 ? ' xn-dau' : ''}${hang != null && n > 3 && hang === ds[n - 1].hang && bac(r) === 2 ? ' xn-cuoi' : ''}`);
      b2.type = 'button';
      const ten = DN.tenDv(r.ten || (b.dvMa.get(r.ma) || {}).ten);
      b2.title = `${ten}: ${moTa(r)}. Bấm để mở hồ sơ đơn vị.`;
      b2.addEventListener('click', () => DN.chon(r.ma, true));
      const tn = el('span', 'xn-ten');
      tn.append(el('b', null, DN.tenNgan(r.ma, r.ten)), el('small', null, r.ma));
      b2.append(
        el('span', 'xn-hang', hang == null ? '—' : hang),
        tn,
        thanh(r, X),
        el('span', 'xn-so', tl(r) != null ? pt(tl(r)) : '—'),
        el('span', 'xn-muc', r.muc_chot === 'NA' ? 'Không áp dụng' : TEN_MUC[r.muc_chot] || 'Chưa có'),
      );
      b2.lastChild.dataset.m = r.muc_chot || '';
      li.append(b2);
      ol.append(li);
    }
    cuon.append(ol);
    e.append(dau, cuon);
  };

  /* ---------- Theo đơn vị ---------- */
  const veDv = (e, b) => {
    const d = b.dvMa.get(st.dv);
    const rs = b.theoDv.get(st.dv) || [];
    if (!d || !rs.length) { e.append(el('p', 'dn-trong', 'Đơn vị này chưa có số liệu theo nội dung.')); return; }
    const X = thangDo(rs);
    let dauNhom = 0;
    let cuoiNhom = 0;
    const hangs = rs.map((r) => {
      const h = hangTrongNhom(b, r.ma_nd, d.nhom);
      const x = h.theoMa.get(d.ma);
      if (x === 1 && h.n > 1) dauNhom++;
      if (x != null && h.n > 1 && x === h.cuoi && x > 1) cuoiNhom++;
      return {h: x, n: h.n};
    });
    const dau = el('div', 'xn-dau-nd');
    dau.append(el('p', 'xn-tieu-de', `${DN.tenDv(d.ten)} (${d.ma}) · ${TEN_NHOM[d.nhom] || d.nhom || ''}`));
    dau.append(tomTat(rs, `${DN.f0(rs.length)} nội dung`));
    if (dauNhom || cuoiNhom) {
      const p = el('p', 'xn-tom-chu');
      p.append('Đứng đầu nhóm ở ', el('b', null, DN.f0(dauNhom)), ' nội dung; đứng cuối nhóm ở ', el('b', null, DN.f0(cuoiNhom)), ' nội dung.');
      dau.append(p);
    }
    const cuon = el('div', 'xn-cuon');
    cuon.append(dauCot(['STT', 'Nội dung', 'Tỷ lệ thực hiện so với chỉ tiêu (vạch: 100%)', '%', 'Hạng trong nhóm']));
    const ol = el('ol', 'xn-ds');
    rs.forEach((r, i) => {
      const t = b.tcMa.get(r.ma_nd) || r;
      const {h, n} = hangs[i];
      const li = el('li');
      const b2 = el('button', `xn-dong xn-dong-nd${h == null ? ' xn-chua' : ''}${h === 1 && n > 1 ? ' xn-dau' : ''}`);
      b2.type = 'button';
      b2.title = `${tenNd(t)}: ${moTa(r)}${h != null ? ` · hạng ${h}/${n} trong nhóm` : ''}. Bấm để xem chi tiết nội dung.`;
      b2.addEventListener('click', () => { if (DN.chonNd) DN.chonNd(r.ma_nd, true); });
      const hang = el('span', 'xn-hang-nhom');
      hang.dataset.m = r.muc_chot || '';
      if (h != null) hang.append(el('b', null, h), `/${n}`);
      else hang.append(r.muc_chot === 'NA' ? 'Không áp dụng' : 'Chưa có');
      b2.append(
        el('span', 'xn-hang', t.stt ?? '—'),
        el('span', 'xn-nd-t', t.noi_dung || r.noi_dung || r.ma_nd),
        thanh(r, X),
        el('span', 'xn-so', tl(r) != null ? pt(tl(r)) : (TEN_MUC[r.muc_chot] || '—')),
        hang,
      );
      li.append(b2);
      ol.append(li);
    });
    cuon.append(ol);
    e.append(dau, cuon);
  };

  /* ---------- Toàn bộ: bảng màu đơn vị × nội dung ---------- */
  const veTatCa = (e, b) => {
    const dvs = b.dv.filter((d) => b.theoDv.has(d.ma) && trongLoc(b, d.ma))
      .sort((x, y) => ((y.ty_le_dat ?? -1) - (x.ty_le_dat ?? -1)) || ((y.ty_le_vuot ?? -1) - (x.ty_le_vuot ?? -1)) || String(x.ma).localeCompare(String(y.ma)));
    const coNd = new Set();
    dvs.forEach((d) => b.theoDv.get(d.ma).forEach((r) => coNd.add(r.ma_nd)));
    const cot = b.ndDs.filter((t) => coNd.has(t.ma_nd));
    const nhieuLh = new Set(cot.map((t) => t.loai_hinh)).size > 1;
    const p = el('p', 'xn-tom-chu');
    p.append(el('b', null, DN.f0(dvs.length)), ' đơn vị × ', el('b', null, DN.f0(cot.length)), ' nội dung; đơn vị xếp theo tỷ lệ nội dung đạt “Đạt” trở lên. Bấm tên đơn vị để xem theo đơn vị, bấm số nội dung hoặc một ô để xếp hạng nội dung đó.');
    const chu = el('p', 'xn-chu');
    for (const [k, ten] of [['V', 'Vượt'], ['Đ', 'Đạt'], ['KĐ', 'Không đạt'], ['', 'Chưa có mức'], ['NA', 'Không áp dụng']]) {
      const s = el('span', 'xn-chu-o');
      const o = el('i');
      o.style.background = mau(k);
      s.append(o, ten);
      chu.append(s);
    }
    const cuon = el('div', 'xn-cuon xn-cuon-nhiet');
    const luoi = el('div', `xn-nhiet${nhieuLh ? ' xn-nhiet-2' : ''}`);
    /* Mỗi phụ lục (bộ tiêu chí) là một khối cột, giữa các khối có khe ngăn */
    const khoi = [];
    for (const t of cot) {
      if (!khoi.length || khoi[khoi.length - 1].lh !== t.loai_hinh) khoi.push({lh: t.loai_hinh, ds: []});
      khoi[khoi.length - 1].ds.push(t);
    }
    luoi.style.gridTemplateColumns = `minmax(118px, 150px) ${khoi.map((k) => `repeat(${k.ds.length}, 20px)`).join(' 6px ')}`;
    const goc = el('span', 'xn-goc', 'Đơn vị');
    luoi.append(goc);
    if (nhieuLh) {
      goc.style.gridRow = 'span 2';
      khoi.forEach((k, i) => {
        if (i) luoi.append(el('span', 'xn-khe xn-khe-dau'));
        const g = el('span', 'xn-lh', `Phụ lục ${k.lh || '—'}`);
        g.style.gridColumn = `span ${k.ds.length}`;
        luoi.append(g);
      });
    }
    khoi.forEach((k, i) => {
      if (i) luoi.append(el('span', 'xn-khe xn-khe-dau xn-khe-2'));
      k.ds.forEach((t) => {
        const h = el('button', 'xn-cot', t.stt ?? t.ma_nd);
        h.type = 'button';
        h.title = `${nhieuLh ? `Phụ lục ${t.loai_hinh}, nội dung ` : 'Nội dung '}${tenNd(t)}. Bấm để xếp hạng theo nội dung này.`;
        h.dataset.nd = t.ma_nd;
        luoi.append(h);
      });
    });
    for (const d of dvs) {
      const ten = el('button', 'xn-dv', DN.tenNgan(d.ma, d.ten));
      ten.type = 'button';
      ten.title = `${DN.tenDv(d.ten)} (${d.ma}). Bấm để xem theo đơn vị.`;
      ten.dataset.dv = d.ma;
      luoi.append(ten);
      const theoNd = new Map(b.theoDv.get(d.ma).map((r) => [r.ma_nd, r]));
      for (const t of cot) {
        if (t !== cot[0] && khoi.some((k) => k.ds[0] === t)) luoi.append(el('span', 'xn-khe'));
        const r = theoNd.get(t.ma_nd);
        const o = el('span', r ? 'xn-o' : 'xn-o xn-o-k');
        if (r) {
          o.style.background = mau(r.muc_chot);
          o.title = `${DN.tenDv(d.ten)} · nội dung ${tenNd(t)}: ${moTa(r)}`;
          o.dataset.nd = t.ma_nd;
        }
        luoi.append(o);
      }
    }
    cuon.append(luoi);
    e.append(p, chu, cuon);
  };

  dash.draw('xh_nd', (e) => {
    if (DN.baoLoi(e, DN.trangThai(NGUON))) return;
    const b = chiMuc();
    napChon(b);
    document.querySelectorAll('[data-xn-cho]').forEach((x) => { x.hidden = x.dataset.xnCho !== st.xem; });
    e.replaceChildren();
    if (st.xem === 'dv') veDv(e, b);
    else if (st.xem === 'tat_ca') veTatCa(e, b);
    else if (!st.nd) e.append(el('p', 'dn-trong', 'Chưa có nội dung nào có số liệu trong nhóm này.'));
    else veNd(e, b);
  });

  /* ---------- Điều khiển ---------- */
  const doiXem = (xem) => {
    st.xem = xem;
    document.querySelectorAll('[data-xn-xem]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.xnXem === xem ? 'true' : 'false'));
    DN.ve('xh_nd');
  };
  document.querySelectorAll('[data-xn-xem]').forEach((x) => x.addEventListener('click', () => doiXem(x.dataset.xnXem)));
  if (selNd) selNd.addEventListener('change', () => { st.nd = selNd.value; DN.ve('xh_nd'); });
  if (selDv) selDv.addEventListener('change', () => { st.dv = selDv.value; DN.ve('xh_nd'); });
  document.querySelectorAll('#loc-nhom').forEach((s) => s.addEventListener('change', () => DN.ve('xh_nd')));
  /* Bảng màu: bấm tên đơn vị, số nội dung hoặc ô màu (gắn một lần ở khung ngoài) */
  const khung = document.getElementById('xh-noi-dung');
  if (khung) {
    khung.addEventListener('click', (ev) => {
      const t = ev.target.closest && ev.target.closest('.xn-nhiet [data-dv], .xn-nhiet [data-nd]');
      if (!t) return;
      if (t.dataset.dv) { st.dv = t.dataset.dv; doiXem('dv'); } else { st.nd = t.dataset.nd; doiXem('nd'); }
      const c = khung.querySelector('.xn-chon');
      if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({block: 'start', behavior: 'smooth'});
    });
  }
}
