{
  /* Tổng quan, các bảng: chi tiết đơn vị, theo nội dung, xếp hạng, tiếp nhận báo cáo; thẻ chuyển phần; in */
  const DN = window.DN;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };
  const MUC_TT = {V: 0, 'Đ': 1, 'KĐ': 2};

  /* Tổng quan đầu trang */
  dash.draw('kpi', (e) => {
    const d = dash.data('tong_quan');
    e.classList.toggle('dash-skeleton', d.status === 'loading');
    if (d.status !== 'ok' || !d.data || !d.data[0]) { e.textContent = d.status === 'error' ? '!' : '—'; return; }
    const r = d.data[0];
    const k = e.dataset.k;
    const v = r[k];
    if (k === 'ky_moi_nhat') e.textContent = DN.ky(v);
    else if (k === 'ty_le_dat') e.textContent = DN.so(v);
    else if (k === 'nam') e.textContent = DN.coSo(v) ? String(v) : '—';
    else e.textContent = DN.so(v, DN.f0);
  });

  dash.onData(() => {
    const d = dash.data('tong_quan');
    const co = d.status === 'ok' && d.data && d.data[0] && d.data[0].co_du_lieu > 0;
    document.querySelectorAll('[data-lede]').forEach((s) => {
      s.hidden = d.status === 'ok' ? (s.dataset.lede === 'co') !== !!co : s.dataset.lede !== 'co';
    });
  });

  /* Chi tiết một đơn vị */
  dash.draw('ct_tieu_de', (e) => {
    const r = DN.st.sel ? DN.dv(DN.st.sel) : null;
    e.textContent = r ? `Chi tiết ${DN.so(r.so_nd, DN.f0)} nội dung – ${DN.tenDv(r.ten)} (${r.ma})` : '—';
  });

  dash.draw('ct_bang', (tb) => {
    const d = dash.data('dg_ct');
    if (DN.baoLoi(tb, d.status)) return;
    const rs = d.data.filter((r) => r.ma === DN.st.sel).sort((a, b) => (+a.stt || 0) - (+b.stt || 0));
    tb.replaceChildren();
    let nhom = null;
    for (const r of rs) {
      if (r.nhom_lv && r.nhom_lv !== nhom) {
        nhom = r.nhom_lv;
        const g = el('tr', 'dn-grp');
        const td = el('td', null, nhom);
        td.colSpan = 12;
        g.append(td);
        tb.append(g);
      }
      const tr = el('tr');
      tr.dataset.key = `${r.ma},${r.ma_nd}`;
      if (r.canh_bao) tr.classList.add('dn-r-cb');
      DN.td(tr, DN.so(r.stt, DN.f0), 'dn-n');
      DN.td(tr, r.noi_dung, 'dn-w');
      DN.td(tr, r.ket_qua, 'dn-w dn-kq');
      DN.td(tr, DN.so(r.he_so, DN.f0), 'dn-n');
      DN.td(tr, DN.ky(r.ky), 'dn-n');
      DN.td(tr, DN.so(r.gia_tri), 'dn-n');
      DN.td(tr, DN.so(r.chi_tieu), 'dn-n');
      DN.td(tr, DN.so(r.th), 'dn-n');
      DN.td(tr, r.tien_do, 'dn-nw');
      DN.td(tr, DN.chip(r.muc_so_lieu), 'dn-c');
      DN.td(tr, DN.chip(r.muc_tam_tinh || r.muc_chot), 'dn-c');
      DN.td(tr, DN.so(r.diem, DN.f0), 'dn-n');
      tb.append(tr);
    }
    if (!rs.length) { const tr = el('tr'); const td = el('td', 'dn-mo', 'Chưa có dòng đánh giá của đơn vị này trong CSDL.'); td.colSpan = 12; tr.append(td); tb.append(tr); }
  });

  /* Theo nội dung (Phụ lục 1A) */
  dash.draw('nd_bang', (tb) => {
    const d = dash.data('theo_nd');
    if (DN.baoLoi(tb, d.status)) return;
    tb.replaceChildren();
    let nhom = null;
    for (const r of d.data) {
      if (r.nhom_lv && r.nhom_lv !== nhom) {
        nhom = r.nhom_lv;
        const g = el('tr', 'dn-grp');
        const td = el('td', null, nhom);
        td.colSpan = 10;
        g.append(td);
        tb.append(g);
      }
      const tr = el('tr', r.ma_nd === DN.st.nd ? 'dn-r-chon' : 'dn-r-bam');
      tr.dataset.key = r.ma_nd;
      tr.tabIndex = 0;
      const chon = () => { if (DN.chonNd) { DN.chonNd(r.ma_nd, true); return; } DN.st.nd = r.ma_nd; DN.ve('nd_bang', 'nd_tieu_de', 'nd_muc', 'nd_nhan_xet', 'nd_dv_bang', 'chon_nd', 'chu_giai', 'ban_do', 'khoi'); };
      tr.addEventListener('click', chon);
      tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); chon(); } });
      DN.td(tr, DN.so(r.stt, DN.f0), 'dn-n');
      DN.td(tr, r.noi_dung, 'dn-w');
      DN.td(tr, DN.so(r.he_so, DN.f0), 'dn-n');
      const bar = el('div', 'dn-bar');
      const tong = r.n_dv || 1;
      for (const [k, n] of [['v', r.n_v], ['d', r.n_d], ['kd', r.n_kd], ['0', r.n_chua]]) {
        if (!n) continue;
        const s = el('span', `dn-bar-${k}`);
        s.style.width = `${(n / tong) * 100}%`;
        bar.append(s);
      }
      DN.td(tr, bar, 'dn-barc');
      DN.td(tr, DN.f0(r.n_v), 'dn-n');
      DN.td(tr, DN.f0(r.n_d), 'dn-n');
      DN.td(tr, DN.f0(r.n_kd), 'dn-n');
      DN.td(tr, DN.f0(r.n_chua), 'dn-n');
      DN.td(tr, DN.f0(r.n_cham), 'dn-n');
      /* Tỷ lệ đạt tách khối phường, khối xã: chênh lớn là dấu hiệu nội dung phụ thuộc điều kiện địa bàn */
      const pt = (v) => (v == null ? '–' : `${DN.f1(v).replace(/,0$/, '')}%`);
      const px = el('span', `dn-px${r.lech_lon ? ' dn-px-lech' : ''}`);
      px.append(el('span', null, pt(r.dat_phuong)), el('i', null, '/'), el('span', null, pt(r.dat_xa)));
      if (r.lech_lon) px.title = `Khối ${r.lech_px > 0 ? 'xã' : 'phường'} đạt thấp hơn ${DN.f1(Math.abs(r.lech_px)).replace(/,0$/, '')} điểm phần trăm: nên xem lại chỉ tiêu giao và điều kiện địa bàn của nội dung này.`;
      DN.td(tr, px, 'dn-n');
      tb.append(tr);
    }
  });

  const tcChon = () => {
    const tc = dash.data('tieu_chi');
    return tc.status === 'ok' ? tc.data.find((r) => r.ma_nd === DN.st.nd) || null : null;
  };

  dash.draw('nd_tieu_de', (e) => {
    const t = tcChon();
    e.textContent = t ? `Nội dung ${t.stt}: ${t.noi_dung}` : '—';
  });

  dash.draw('nd_muc', (e) => {
    const tc = dash.data('tieu_chi');
    e.replaceChildren();
    if (tc.status !== 'ok') { e.classList.toggle('dash-skeleton', tc.status === 'loading'); return; }
    e.classList.remove('dash-skeleton');
    const t = tcChon();
    if (!t) return;
    const phu = el('p', 'dn-tt-nd');
    for (const x of [`Mã ${t.ma_nd}`, t.nhom_lv ? (DN.tenLv ? DN.tenLv(t.nhom_lv) : t.nhom_lv) : '', `Kiểu theo dõi: ${t.kieu_td || '—'}`, `Hệ số khó ${DN.so(t.he_so, DN.f0)}`]) if (x) phu.append(el('span', null, x));
    const g = el('div', 'dn-muc3');
    for (const [k, l, v] of [['v', 'Mức “Vượt”', t.muc_v], ['d', 'Mức “Đạt”', t.muc_d], ['kd', 'Mức “Không đạt”', t.muc_kd]]) {
      const o = el('div', `dn-muc dn-muc-${k}`);
      o.append(el('p', 'dn-muc-l', l), el('p', null, DN.coSo(v) ? `${v}%` : (v || '—')));
      g.append(o);
    }
    e.append(phu, g);
    if (t.nguon) e.append(el('p', 'dn-mo', `Nguồn đối chiếu: ${t.nguon}`));
  });

  dash.draw('nd_nhan_xet', (e) => {
    const d = dash.data('nhan_xet');
    e.replaceChildren();
    if (d.status !== 'ok') { e.classList.toggle('dash-skeleton', d.status === 'loading'); if (d.status === 'error') e.append(el('p', 'dn-loi', 'Không tải được nhận xét tổng hợp.')); return; }
    e.classList.remove('dash-skeleton');
    const rs = d.data.filter((r) => r.ma_nd === DN.st.nd).sort((a, b) => (+b.ky || 0) - (+a.ky || 0));
    if (!rs.length) { e.append(el('p', 'dn-mo', 'Chưa có nhận xét tổng hợp cho nội dung này. Nhận xét được ghi vào CSDL sau mỗi đợt xử lý báo cáo.')); return; }
    const r = rs[0];
    e.append(el('p', 'dn-nx-h', `Nhận xét tổng hợp kỳ ${DN.ky(r.ky)}`));
    const dl = el('dl', 'dn-nx');
    for (const [l, v] of [['Tình hình chung', r.nhan_xet], ['Đơn vị tiêu biểu', r.tieu_bieu], ['Đơn vị cần quan tâm', r.can_quan_tam], ['Cách làm hay, mô hình', r.cach_lam_hay]]) {
      if (!v) continue;
      const w = el('div');
      w.append(el('dt', null, l), el('dd', null, v));
      dl.append(w);
    }
    e.append(dl);
  });

  dash.draw('nd_dv_bang', (tb) => {
    const d = dash.data('dg_ct');
    if (DN.baoLoi(tb, d.status)) return;
    const rs = d.data.filter((r) => r.ma_nd === DN.st.nd)
      .sort((a, b) => (MUC_TT[a.muc_chot] ?? 3) - (MUC_TT[b.muc_chot] ?? 3) || String(a.ma).localeCompare(String(b.ma)));
    tb.replaceChildren();
    for (const r of rs) {
      const tr = el('tr', 'dn-r-bam');
      tr.dataset.key = `${r.ma},${r.ma_nd}`;
      tr.addEventListener('click', () => { DN.chon(r.ma, true); });
      DN.td(tr, r.ma, 'dn-n');
      DN.td(tr, DN.tenDv(r.ten), 'dn-w2');
      DN.td(tr, DN.ky(r.ky), 'dn-n');
      DN.td(tr, DN.so(r.gia_tri), 'dn-n');
      DN.td(tr, DN.so(r.chi_tieu), 'dn-n');
      DN.td(tr, DN.so(r.th), 'dn-n');
      DN.td(tr, r.ket_qua, 'dn-w dn-kq');
      DN.td(tr, r.tien_do, 'dn-nw');
      DN.td(tr, DN.chip(r.muc_chot), 'dn-c');
      tb.append(tr);
    }
  });

  /* Xếp hạng */
  /* Bảng xếp hạng: mỗi nhóm so sánh một đoạn, xếp theo chỉ số đang chọn */
  const XU_NGAN = {'Hoàn thành xuất sắc nhiệm vụ': 'Hoàn thành xuất sắc', 'Hoàn thành tốt nhiệm vụ': 'Hoàn thành tốt', 'Hoàn thành nhiệm vụ': 'Hoàn thành', 'Không hoàn thành nhiệm vụ': 'Không hoàn thành'};
  const gon = (v) => DN.f1(+v).replace(/,0$/, '');
  dash.draw('xh_bang', (tb) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(tb, d.status)) return;
    const k = DN.st.xhTheo;
    const co = DN.CS_CUM[k].can;
    const g = new Map();
    for (const r of d.data.filter((x) => DN.trongNhom(x))) { const n = DN.nhomCua(r) || 'Khác'; if (!g.has(n)) g.set(n, []); g.get(n).push(r); }
    document.querySelectorAll('.dn-xh [data-cot]').forEach((th) => th.classList.toggle('xh-cot-chon', th.dataset.cot === k));
    tb.replaceChildren();
    for (const [nhom, rs] of [...g].sort((a, b) => DN.sapNhom(a[0], b[0]))) {
      const xep = rs.filter(co).sort((a, b) => b[k] - a[k] || (+b.diem || 0) - (+a.diem || 0) || String(a.ma).localeCompare(String(b.ma)));
      const chua = rs.filter((r) => !co(r)).sort((a, b) => String(a.ma).localeCompare(String(b.ma)));
      const tr0 = el('tr', 'dn-grp');
      const td0 = el('td', null, DN.tenNhom(nhom));
      td0.append(el('small', 'xh-grp-n', `${DN.f0(rs.length)} đảng bộ${chua.length ? `, ${DN.f0(chua.length)} chưa đủ số liệu để xếp hạng` : ''}`));
      td0.colSpan = 10;
      tr0.append(td0);
      tb.append(tr0);
      for (const r of [...xep, ...chua]) {
        const hang = co(r) ? xep.filter((x) => +x[k] > +r[k]).length + 1 : null;
        const tr = el('tr', `dn-r-bam${r.ma === DN.st.sel ? ' dn-r-chon' : ''}`);
        tr.dataset.key = r.ma;
        if (r.xep_loai_du_bao) tr.title = `Xếp loại dự báo theo Bộ tiêu chí: ${r.xep_loai_du_bao}`;
        tr.addEventListener('click', () => { DN.chon(r.ma, true); });
        DN.td(tr, hang == null ? '—' : DN.f0(hang), 'dn-n xh-hang');
        const ten = el('span', 'xh-ten');
        ten.append(el('b', null, DN.tenDv(r.ten)), el('small', null, r.ma));
        DN.td(tr, ten, 'xh-dv');
        const mau = DN.mau('xu_huong', r.ma);
        const o = el('span', 'xh-diem');
        const thanh = el('span', 'xh-thanh');
        const i = el('i');
        i.style.width = `${DN.coSo(r.diem) ? Math.max(0, Math.min(100, +r.diem)) : 0}%`;
        i.style.background = mau;
        thanh.append(i);
        o.append(el('b', null, DN.coSo(r.diem) ? DN.f1(+r.diem) : '—'), thanh);
        DN.td(tr, o, 'xh-diem-o');
        DN.td(tr, DN.coSo(r.th) ? `${gon(r.th)}%` : '—', `dn-n${r.th != null && !r.du_so ? ' xh-mo' : ''}`);
        DN.td(tr, DN.dau(r.lech), 'dn-n');
        DN.td(tr, DN.dau(r.tien_bo), 'dn-n');
        DN.td(tr, `${DN.f0(r.so_v)} / ${DN.f0(r.so_d)} / ${DN.f0(r.so_kd)}`, 'dn-n');
        DN.td(tr, DN.so(r.so_canh_bao, DN.f0), 'dn-n');
        DN.td(tr, `${DN.f0(r.so_co_dl || 0)}/${DN.so(r.so_nd, DN.f0)}`, 'dn-n');
        const xu = el('span', 'xh-xu');
        const cham = el('i');
        cham.style.background = mau;
        xu.append(cham, XU_NGAN[r.xu_huong] || r.xu_huong || 'Chưa đủ số liệu');
        if (r.dien_xs) { const x = el('span', 'xh-dien', `trong ${DN.f0(r.tran_xs)}%`); x.title = `Nằm trong tỷ lệ tối đa ${DN.f0(r.tran_xs)}% được xét hoàn thành xuất sắc khi xếp theo điểm trong cụm`; xu.append(x); }
        DN.td(tr, xu);
        tb.append(tr);
      }
    }
  });
  document.querySelectorAll('[data-xh-theo]').forEach((b) => b.addEventListener('click', () => {
    DN.st.xhTheo = b.dataset.xhTheo;
    document.querySelectorAll('[data-xh-theo]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    DN.ve('xh_bieu', 'xh_bang', 'xh_ghi');
  }));
  dash.draw('xh_ghi', (e) => { e.textContent = DN.M[DN.CS_CUM[DN.st.xhTheo].mk].ghi; });

  /* Ô lọc nhóm: các cụm cùng điều kiện có trong CSDL, sau đó là các Nhóm của Bộ tiêu chí */
  dash.draw('loc_nhom', (s) => {
    const d = dash.data('don_vi');
    if (d.status !== 'ok') return;
    const cums = DN.dsNhom(d.data).filter((k) => !/^Nhóm \d$/.test(k));
    const khoa = cums.join('|');
    if (s.dataset.khoa === khoa) { s.value = DN.st.nhom; return; }
    s.dataset.khoa = khoa;
    s.replaceChildren();
    const them = (cha, v, t) => { const o = el('option', null, t); o.value = v; cha.append(o); };
    them(s, '', cums.length ? 'Tất cả, so trong từng cụm cùng điều kiện' : 'Tất cả các nhóm');
    if (cums.length) { const g1 = el('optgroup'); g1.label = 'Cụm cùng điều kiện'; cums.forEach((k) => them(g1, k, k)); s.append(g1); }
    const g2 = el('optgroup');
    g2.label = 'Nhóm của Bộ tiêu chí';
    Object.keys(DN.TEN_NHOM).forEach((k) => them(g2, k, DN.TEN_NHOM[k]));
    s.append(g2);
    s.value = DN.st.nhom;
    if (s.value !== DN.st.nhom) { DN.st.nhom = ''; s.value = ''; }
  });

  /* Tiếp nhận báo cáo */
  dash.draw('tn_nam', (e) => {
    const d = dash.data('tong_quan');
    e.classList.toggle('dash-skeleton', d.status === 'loading');
    e.textContent = d.status === 'ok' && d.data[0] && d.data[0].nam ? String(d.data[0].nam) : '—';
  });

  dash.draw('tn_bang', (tb) => {
    const d = dash.data('tiep_nhan');
    if (DN.baoLoi(tb, d.status, 'Không tải được sổ báo cáo hoặc thư mục Drive.')) return;
    tb.replaceChildren();
    for (const r of d.data) {
      const tr = el('tr');
      tr.dataset.key = r.ma;
      DN.td(tr, r.ma, 'dn-n');
      DN.td(tr, DN.tenDv(r.ten), 'dn-w2');
      for (let m = 1; m <= 12; m++) {
        const s = r[`t${m}`] || '';
        const td = el('td', `dn-tn${m === DN.st.tnThang ? ' dn-tn-cot' : ''}`);
        const i = el('span', `dn-tn-i dn-tn-i-${s || '0'}`);
        i.setAttribute('role', 'img');
        i.setAttribute('aria-label', `Tháng ${m}: ${DN.M.tiep_nhan.chu(s)}`);
        td.append(i);
        tr.append(td);
      }
      DN.td(tr, DN.f0(r.so_thang_xu_ly), 'dn-n');
      DN.td(tr, DN.f0(r.so_thang_cho), 'dn-n');
      tb.append(tr);
    }
  });

  dash.draw('tn_tom_tat', (e) => {
    const d = dash.data('tiep_nhan');
    e.replaceChildren();
    if (d.status !== 'ok') { e.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    e.classList.remove('dash-skeleton');
    const k = `t${DN.st.tnThang}`;
    const n = (s) => d.data.filter((r) => (r[k] || '') === s).length;
    e.append(`Tháng ${DN.st.tnThang}: `, el('b', null, DN.f0(n('x'))), ' đơn vị đã xử lý vào CSDL; ', el('b', null, DN.f0(n('d'))), ' đơn vị đã nộp lên Drive, chưa xử lý; ', el('b', null, DN.f0(n(''))), ' đơn vị chưa có báo cáo.');
  });

  dash.draw('tn_sai_ten', (ul) => {
    const d = dash.data('drive_tep');
    ul.replaceChildren();
    if (d.status !== 'ok') { ul.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    ul.classList.remove('dash-skeleton');
    const rs = d.data.filter((f) => !f.dung_quy_uoc && !f.van_ban_chung && !f.huong_dan);
    if (!rs.length) { ul.append(el('li', 'dn-mo', 'Không có tệp nào sai quy ước tên.')); return; }
    for (const f of rs) {
      const li = el('li');
      if (typeof f.lien_ket === 'string' && /^https:\/\//.test(f.lien_ket)) {
        const a = el('a', null, f.ten_tep);
        a.href = f.lien_ket;
        a.target = '_blank';
        a.rel = 'noopener';
        li.append(a);
      } else li.append(el('span', null, f.ten_tep));
      ul.append(li);
    }
  });

  /* Điều khiển ngoài bản vẽ */
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => DN.moTab(b.dataset.tab)));
  document.querySelectorAll('#loc-nhom').forEach((s) => {
    s.value = DN.st.nhom;
    s.addEventListener('change', () => { DN.st.nhom = s.value; DN.ve('xh_bang', 'xh_bieu'); });
  });
  document.querySelectorAll('#tn-thang').forEach((s) => {
    s.value = String(DN.st.tnThang);
    s.addEventListener('change', () => { DN.st.tnThang = +s.value || DN.st.tnThang; DN.ve('tn_bang', 'tn_tom_tat'); });
  });
  document.querySelectorAll('#nd-to-ban-do').forEach((b) => b.addEventListener('click', () => {
    DN.st.metric = 'noi_dung';
    document.querySelectorAll('#chon-chi-so').forEach((s) => { s.value = 'noi_dung'; });
    document.querySelectorAll('#ctl-noi-dung').forEach((x) => { x.hidden = false; });
    document.querySelectorAll('#ctl-thang').forEach((x) => { x.hidden = true; });
    DN.moTab('ban-do');
    DN.ve('ban_do', 'chu_giai', 'khoi', 'chon_nd');
  }));
  document.querySelectorAll('#tn-chep').forEach((b) => b.addEventListener('click', async () => {
    const d = dash.data('tiep_nhan');
    const tq = dash.data('tong_quan');
    const bao = (ok) => document.querySelectorAll('[data-chep]').forEach((x) => { x.hidden = x.dataset.chep !== (ok ? 'ok' : 'loi'); });
    if (d.status !== 'ok') { bao(false); return; }
    const nam = tq.status === 'ok' && tq.data[0] ? tq.data[0].nam : '';
    const k = `t${DN.st.tnThang}`;
    const ds = d.data.filter((r) => !r[k]);
    const dong = ds.map((r, i) => `${i + 1}. ${r.ma} – ${DN.tenDv(r.ten)}`);
    const text = `Các đảng bộ chưa có báo cáo tháng ${DN.st.tnThang}/${nam} (${ds.length} đơn vị):\n${dong.join('\n')}`;
    try { await navigator.clipboard.writeText(text); bao(true); } catch (err) { bao(false); }
  }));

  /* Mở đúng phần theo đường dẫn. Bản in lấy đúng phần đang mở (quy tắc in ở cuối chuyen-dong.css) */
  const h = (location.hash || '').replace('#', '');
  if (h) DN.moTab(h);
}
