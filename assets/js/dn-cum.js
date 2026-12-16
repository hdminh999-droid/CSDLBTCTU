{
  /* So sánh trong cụm cùng điều kiện.
     DN.veDai: biểu đồ chấm theo từng cụm, dùng chung cho phần Tổng quan, Xếp hạng và chi tiết một nội dung.
     Bảng 26 nội dung × các cụm: tỷ lệ đơn vị đáp ứng yêu cầu đến kỳ. */
  const DN = window.DN;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };
  const gon = (v) => DN.f1(+v).replace(/,0$/, '');
  const trungVi = (a) => { const b = [...a].sort((x, y) => x - y); const n = b.length; return !n ? null : n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
  const phanVi = (a, p) => d3.quantileSorted([...a].sort((x, y) => x - y), p);

  /* Xếp chấm: giữ đúng vị trí ngang, chạm nhau thì tách lên, xuống */
  const xepCho = (pts, r) => {
    const da = [];
    const kc = 2 * r + 1.5;
    for (const p of pts.sort((a, b) => a.x - b.x)) {
      const gan = da.filter((q) => p.x - q.x < kc);
      for (let k = 0; ; k++) {
        const c = k === 0 ? 0 : (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (kc * 0.94);
        if (!gan.some((q) => Math.hypot(q.x - p.x, q.y - c) < kc - 0.6)) { p.y = c; break; }
      }
      da.push(p);
    }
    return da.length ? [d3.min(da, (p) => p.y), d3.max(da, (p) => p.y)] : [0, 0];
  };

  /* o: {dai: [{ten, phu, ds: [{ma, v, mau, tip}], cot: [Node…]}], moc: {v, nhan}, dv: ' %', nhan, dauCot: [chữ…], giua: true} */
  DN.veDai = (e, o) => {
    const coCot = !!(o.dauCot && o.dauCot.length);
    const g = el('div', `cd${coCot ? ' cd-cot' : ''}${e.clientWidth < 720 ? ' cd-hep' : ''}`);
    const tat = o.dai.flatMap((d) => d.ds.map((x) => x.v));
    if (!tat.length) return false;
    const r0 = e.clientWidth < 480 ? 4.5 : 5.5;
    const b = o.buoc || 5;
    const lo = Math.min(d3.min(tat), o.moc ? o.moc.v : Infinity);
    const hi = Math.max(d3.max(tat), o.moc ? o.moc.v : -Infinity);
    const mien = [Math.floor((lo - b * 0.15) / b) * b, Math.ceil((hi + b * 0.15) / b) * b];
    const dau = el('div', 'cd-r cd-dau');
    const oMoc = el('span', 'cd-b');
    dau.append(el('span', 'cd-t', o.tenCot || 'Cụm cùng điều kiện'), oMoc);
    (o.dauCot || []).forEach((c) => dau.append(el('span', 'cd-c', c)));
    g.append(dau);
    e.append(g);
    const W = Math.max(200, oMoc.clientWidth || g.clientWidth);
    const x = d3.scaleLinear().domain(mien).range([r0 + 4, W - r0 - 4]);
    const buoc = x.ticks(Math.max(3, Math.min(9, Math.floor(W / 70))));
    const so = (v) => `${gon(v)}${o.dv || ''}`;
    /* Nhãn vạch mốc nằm ở hàng đầu */
    if (o.moc) {
      const n = el('span', 'cd-moc', o.moc.nhan);
      oMoc.append(n);
      const w = n.offsetWidth;
      n.style.left = `${Math.max(0, Math.min(W - w, x(o.moc.v) - w / 2))}px`;
    }
    for (const d of o.dai) {
      const hang = el('div', 'cd-r');
      const t = el('div', 'cd-t');
      const vs = d.ds.map((p) => p.v);
      const tv = vs.length >= 5 ? trungVi(vs) : null;
      t.append(el('b', null, d.ten), el('small', null, d.phu || `${DN.f0(d.ds.length)} đảng bộ`));
      const oB = el('div', 'cd-b');
      const pts = d.ds.map((p) => ({p, x: x(p.v)}));
      const [a, c] = xepCho(pts, r0);
      const H = Math.max(46, c - a + 2 * r0 + 26);
      const cy = (H - (c - a)) / 2 - a;
      const svg = d3.select(oB).append('svg').attr('class', 'dn-chart-svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)
        .attr('role', 'img').attr('aria-label', `${d.ten}: ${d.ds.length} đảng bộ${tv != null ? `, mức giữa ${so(tv)}` : ''}`);
      svg.append('g').selectAll('line').data(buoc).join('line').attr('class', 'dn-grid')
        .attr('x1', (v) => Math.round(x(v)) + 0.5).attr('x2', (v) => Math.round(x(v)) + 0.5).attr('y1', 0).attr('y2', H);
      if (tv != null && o.giua !== false) {
        const q1 = x(phanVi(vs, 0.25)); const q3 = x(phanVi(vs, 0.75));
        svg.append('rect').attr('class', 'cd-iqr').attr('x', q1 - r0 - 2).attr('width', Math.max(2, q3 - q1) + 2 * r0 + 4).attr('y', 6).attr('height', H - 12).attr('rx', 8);
      }
      if (o.moc) svg.append('line').attr('class', 'dn-ref').attr('x1', Math.round(x(o.moc.v)) + 0.5).attr('x2', Math.round(x(o.moc.v)) + 0.5).attr('y1', 0).attr('y2', H);
      if (tv != null && o.giua !== false) {
        svg.append('line').attr('class', 'cd-tv').attr('x1', x(tv)).attr('x2', x(tv)).attr('y1', 3).attr('y2', H - 3);
        t.append(el('span', 'cd-giua', `mức giữa ${so(tv)}`));
      }
      for (const q of pts) {
        const k = svg.append('circle').attr('class', `dn-cham${q.p.ma === DN.st.sel ? ' dn-cham-chon' : ''}${q.p.mo ? ' dn-cham-mo' : ''}`).attr('cx', q.x).attr('cy', cy + q.y).attr('r', r0).style('fill', q.p.mau || DN.NONE).node();
        DN.ganTip(k, e, () => q.p.tip);
        k.addEventListener('click', () => DN.chon(q.p.ma, true));
      }
      hang.append(t, oB);
      (d.cot || []).forEach((n, i) => { const c2 = el('div', 'cd-c'); c2.dataset.nhan = o.dauCot[i]; c2.append(n); hang.append(c2); });
      g.append(hang);
    }
    const cuoi = el('div', 'cd-r cd-truc');
    const oT = el('div', 'cd-b');
    const svg = d3.select(oT).append('svg').attr('class', 'dn-chart-svg').attr('viewBox', `0 0 ${W} 20`).attr('width', W).attr('height', 20).attr('aria-hidden', 'true');
    svg.selectAll('text').data(buoc).join('text').attr('class', 'dn-tick').attr('text-anchor', 'middle').attr('x', (v) => x(v)).attr('y', 14)
      .text((v) => (o.dau ? DN.dau(v) : gon(v)) + (o.dv || ''));
    cuoi.append(el('span', 'cd-t'), oT);
    g.append(cuoi);
    return true;
  };

  /* Các chỉ số xem được theo cụm */
  const CS = DN.CS_CUM = {
    th: {mk: 'thuc_hien', ten: 'Mức thực hiện', dv: '%', moc: {v: 100, nhan: 'Đủ yêu cầu đến kỳ'}, can: (r) => r.th != null && r.du_so, chu: (r) => DN.M.thuc_hien.chu(r.th)},
    lech: {mk: 'so_cum', ten: 'So với cụm', dv: '', dau: true, moc: {v: 0, nhan: 'Ngang mức giữa của cụm'}, can: (r) => r.lech != null, chu: (r) => DN.M.so_cum.chu(r.lech)},
    tien_bo: {mk: 'tien_bo', ten: 'Tiến bộ', dv: '', dau: true, moc: {v: 0, nhan: 'Giữ nguyên so với kỳ trước'}, can: (r) => r.tien_bo != null, chu: (r) => DN.M.tien_bo.chu(r.tien_bo)},
    diem: {mk: 'diem', ten: 'Điểm tạm tính', dv: '', buoc: 10, moc: {v: 66.7, nhan: 'Mọi nội dung ở mức Đạt: 66,7 điểm'}, can: (r) => DN.coSo(r.diem) && r.xu_huong !== 'Chưa đủ số liệu', chu: (r) => DN.M.diem.chu(r.diem)},
  };
  /* Chấm điểm tô theo xu hướng xếp loại (như bảng và bản đồ); các chỉ số khác tô theo chính khoảng giá trị */
  DN.mauCs = (k, r) => (k === 'diem' ? DN.lop('xu_huong', r.xu_huong) : DN.lop(CS[k].mk, r[k])).c;
  DN.chuGiaiCs = (k) => {
    const ul = el('ul', 'dn-lgi dn-lgi-ngang');
    const lop = DN.M[k === 'diem' ? 'xu_huong' : CS[k].mk].lop;
    for (const c of lop.slice(0, k === 'diem' ? 4 : 5)) {
      const li = el('li');
      const o = el('span', 'dn-lgi-o dn-lgi-tron');
      o.style.background = c.c;
      li.append(o, el('span', 'dn-lgi-l', c.l));
      ul.append(li);
    }
    return ul;
  };
  DN.tipDv = (r, k) => [`${DN.tenDv(r.ten)} (${r.ma})`, `${CS[k].ten}: ${CS[k].chu(r)}`,
    k !== 'th' && r.th != null ? `Mức thực hiện: ${gon(r.th)}% yêu cầu` : null, k !== 'lech' && r.lech != null ? `So với cụm: ${DN.chenh(r.lech, 'cụm')}` : null,
    `Xu hướng: ${r.xu_huong}`].filter(Boolean);
  DN.daiTheoNhom = (rows, k) => {
    const g = new Map();
    for (const r of rows) { const n = DN.nhomCua(r); if (!n) continue; if (!g.has(n)) g.set(n, []); g.get(n).push(r); }
    return [...g].sort((a, b) => DN.sapNhom(a[0], b[0])).map(([ten, rs]) => ({ten: DN.tenNhom(ten), khoa: ten, rs, ds: rs.filter(CS[k].can).map((r) => ({ma: r.ma, v: +r[k], mau: DN.mauCs(k, r), tip: DN.tipDv(r, k)}))}));
  };

  /* Bốn tình huống: bấm một ô để chỉ làm nổi các đơn vị thuộc tình huống đó trên biểu đồ */
  let thChon = null;
  dash.draw('tinh_huong', (e) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const rows = d.data.filter((r) => DN.coDiaBan(r.ma) && r.tinh_huong);
    if (!rows.length) return;
    const luoi = el('div', 'th4');
    for (const t of DN.TINH_HUONG) {
      const n = rows.filter((r) => r.tinh_huong === t.k).length;
      const b = el('button', 'th4-o');
      b.type = 'button';
      b.style.setProperty('--o', t.c);
      b.setAttribute('aria-pressed', thChon === t.k ? 'true' : 'false');
      const tx = el('span', 'th4-t');
      tx.append(el('b', null, t.l), el('small', null, t.goi.charAt(0).toLocaleUpperCase('vi') + t.goi.slice(1)));
      b.append(el('span', 'th4-n', DN.f0(n)), tx);
      b.addEventListener('click', () => { thChon = thChon === t.k ? null : t.k; DN.ve('tinh_huong', 'cum_bieu'); });
      luoi.append(b);
    }
    e.append(luoi);
  });

  /* Danh sách tên ngắn kèm số: các đơn vị nổi lên, các đơn vị cần kèm thêm trong cụm */
  const dsTen = (rs, k) => {
    const ul = el('ul', 'cd-ds');
    for (const r of rs) {
      const li = el('li');
      const b = el('button', 'cd-dv');
      b.type = 'button';
      b.append(el('span', null, DN.tenNgan(r.ma, r.ten)), el('b', null, CS[k].dau ? DN.dau(r[k]) : `${gon(r[k])}${CS[k].dv}`));
      b.title = `Mở hồ sơ ${DN.tenDv(r.ten)}`;
      b.addEventListener('click', () => DN.chon(r.ma, true));
      li.append(b);
      ul.append(li);
    }
    if (!rs.length) ul.append(el('li', 'cd-khong', 'Chưa có'));
    return ul;
  };

  dash.draw('cum_bieu', (e) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const k = DN.st.cumTheo;
    const rows = d.data.filter((r) => DN.coDiaBan(r.ma));
    const g = new Map();
    for (const r of rows) { if (!r.nhom_ss) continue; if (!g.has(r.nhom_ss)) g.set(r.nhom_ss, []); g.get(r.nhom_ss).push(r); }
    const dai = [...g].sort((a, b) => DN.sapNhom(a[0], b[0])).map(([ten, rs]) => {
      const co = rs.filter(CS[k].can).sort((a, b) => b[k] - a[k]);
      return {
        ten: DN.tenNhom(ten), phu: co.length < rs.length ? `${co.length}/${rs.length} đảng bộ đủ số liệu` : `${rs.length} đảng bộ`,
        ds: co.map((r) => ({ma: r.ma, v: +r[k], mau: DN.mauCs(k, r), tip: DN.tipDv(r, k), mo: !!thChon && r.tinh_huong !== thChon})),
        cot: [dsTen(co.slice(0, 2), k), dsTen(co.length >= 5 ? co.slice(-2).reverse() : [], k)],
      };
    });
    if (!dai.some((x) => x.ds.length)) {
      e.append(el('p', 'dn-trong', k === 'tien_bo' ? 'Chưa có đảng bộ nào có số liệu của hai kỳ để so.' : 'Chưa có đảng bộ nào đủ số liệu để so trong cụm. Biểu đồ hiện khi các đơn vị báo cáo số liệu định lượng.'));
      return;
    }
    DN.veDai(e, {dai, moc: CS[k].moc, dv: CS[k].dv, dau: CS[k].dau, buoc: CS[k].buoc, dauCot: ['Cao nhất cụm', 'Thấp nhất cụm']});
    if (k === 'diem') e.append(DN.chuGiaiCs(k));
  });
  document.querySelectorAll('[data-cum-theo]').forEach((b) => b.addEventListener('click', () => {
    DN.st.cumTheo = b.dataset.cumTheo;
    document.querySelectorAll('[data-cum-theo]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    DN.ve('cum_bieu');
  }));

  /* ---------- 26 nội dung × các cụm ---------- */
  const bac = (v) => (v >= 90 ? 1 : v >= 75 ? 2 : v >= 50 ? 3 : v >= 25 ? 4 : 5);
  dash.draw('nd_cum_bang', (e) => {
    const d = dash.data('nd_cum');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const cums = [...new Set(d.data.flatMap((r) => [...r.theo_cum.keys()]))].sort(DN.sapNhom);
    if (!d.data.some((r) => r.n)) { e.append(el('p', 'dn-trong', 'Chưa có nội dung nào có kết quả. Bảng hiện khi các đảng bộ xã, phường có số liệu.')); return; }
    const nChung = d.data.filter((r) => r.nhan_dinh === 'chung').length;
    const nDk = d.data.filter((r) => r.nhan_dinh === 'dieu_kien').length;
    const tom = el('p', 'nc-tom');
    if (!nChung && !nDk) tom.append('Chưa thấy nội dung nào khó chung hoặc chênh rõ giữa các cụm.');
    if (nDk) tom.append(el('b', null, DN.f0(nDk)), ' nội dung chênh rõ theo điều kiện địa bàn: nên giao chỉ tiêu riêng cho từng cụm. ');
    if (nChung) tom.append(el('b', null, DN.f0(nChung)), ' nội dung khó chung, quá nửa số đơn vị chưa đáp ứng: nên xem lại chỉ tiêu hoặc tháo gỡ từ cấp thành phố.');
    const cg = el('ul', 'dn-lgi dn-lgi-ngang nc-cg');
    [['Từ 90%', 1], ['75 đến dưới 90%', 2], ['50 đến dưới 75%', 3], ['25 đến dưới 50%', 4], ['Dưới 25%', 5]].forEach(([t, b]) => { const li = el('li'); li.append(el('span', `dn-lgi-o nc-${b}`), el('span', 'dn-lgi-l', t)); cg.append(li); });
    const bang = el('div', 'nc');
    bang.style.setProperty('--c', cums.length);
    const dau = el('div', 'nc-r nc-dau');
    dau.append(el('span', 'nc-t', 'Nội dung'));
    cums.forEach((c) => { const s = el('span', 'nc-c', DN.cumNgan(c)); s.title = DN.tenNhom(c); dau.append(s); });
    dau.append(el('span', 'nc-c', 'Toàn thành phố'));
    bang.append(dau);
    let nhom = null;
    for (const r of d.data) {
      if (r.nhom_lv && r.nhom_lv !== nhom) { nhom = r.nhom_lv; bang.append(el('p', 'nc-g', DN.tenLv(nhom))); }
      const b = el('button', `nc-r${r.ma_nd === DN.st.nd ? ' nc-chon' : ''}`);
      b.type = 'button';
      const t = el('span', 'nc-t');
      t.append(el('span', 'nc-so', r.stt), el('span', 'nc-ten', r.noi_dung));
      if (r.nhan_dinh) {
        const x = el('span', `nc-nd nc-nd-${r.nhan_dinh}`, r.nhan_dinh === 'chung' ? 'Khó chung' : `Theo điều kiện, thấp nhất ở ${DN.cumNgan(r.cum_thap).toLocaleLowerCase('vi')}`);
        t.append(x);
      }
      if (!r.n && /cuối năm/i.test(r.kieu_td || '')) t.append(el('span', 'nc-cuoi', 'Có kết quả vào cuối năm'));
      b.append(t);
      const oSo = (x, ten) => {
        const s = el('span', 'nc-c nc-o');
        if (!x || !x.n) { s.classList.add('nc-0'); s.textContent = '–'; s.title = `${ten}: chưa có kết quả`; return s; }
        const tl = x.dat / x.n * 100;
        s.textContent = x.n < 5 ? `${x.dat}/${x.n}` : `${DN.f0(tl)}%`;
        s.classList.add(x.n < 5 ? 'nc-it' : `nc-${bac(tl)}`);
        s.title = `${ten}: ${x.dat}/${x.n} đơn vị đáp ứng yêu cầu đến kỳ${x.tv != null ? `; mức giữa ${gon(x.tv)}% yêu cầu` : ''}`;
        return s;
      };
      cums.forEach((c) => { const x = r.theo_cum.get(c); b.append(oSo(x && {n: x.n_muc, dat: x.n_dat, tv: x.tv_th}, DN.tenNhom(c))); });
      const tp = oSo({n: r.n, dat: r.n_dat}, 'Toàn thành phố');
      tp.classList.add('nc-tp');
      b.append(tp);
      b.addEventListener('click', () => DN.chonNd(r.ma_nd, true));
      bang.append(b);
    }
    e.append(tom, cg, bang);
  });
  const xemNd = (k) => {
    DN.st.ndXem = k;
    document.querySelectorAll('[data-nd-xem]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.ndXem === k ? 'true' : 'false'));
    document.querySelectorAll('[data-nd-cho]').forEach((x) => { x.hidden = x.dataset.ndCho !== k; });
  };
  document.querySelectorAll('[data-nd-xem]').forEach((b) => b.addEventListener('click', () => xemNd(b.dataset.ndXem)));
}
