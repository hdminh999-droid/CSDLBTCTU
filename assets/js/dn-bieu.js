{
  /* Biểu đồ: ô tổng quan đầu trang, 26 nội dung, đơn vị theo một nội dung, xếp hạng, tiếp nhận theo tháng, lĩnh vực của đơn vị */
  const DN = window.DN;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };
  const itDongTac = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pct = (n, t) => (t ? `${DN.f1((n / t) * 100).replace(/,0$/, '')}%` : '0%');
  const L = () => DN.M.noi_dung.lop;
  const MAU_MUC = () => ({'Vượt': L()[0].c, 'Đạt': L()[1].c, 'Không đạt': L()[2].c, 'Chưa có mức': L()[4].c});
  const MAU_KY = () => ({V: L()[0].c, 'Đ': L()[1].c, 'KĐ': L()[2].c});
  const XL_NGAN = {
    'Hoàn thành xuất sắc nhiệm vụ': 'Hoàn thành xuất sắc', 'Hoàn thành tốt nhiệm vụ': 'Hoàn thành tốt',
    'Hoàn thành nhiệm vụ': 'Hoàn thành', 'Không hoàn thành nhiệm vụ': 'Không hoàn thành', 'Chưa có mức': 'Chưa có mức',
  };
  const mauXl = (x) => { const c = DN.M.xu_huong.lop.find((o) => o.l === XL_NGAN[x]); return c ? c.c : DN.NONE; };
  const seq = () => (dash.colors && dash.colors[0]) || 'var(--color-ok)';
  const TEN_NHOM = {'Nhóm 1': 'Nhóm 1 – Đảng bộ phường', 'Nhóm 2': 'Nhóm 2 – Đảng bộ xã', 'Nhóm 3': 'Nhóm 3 – Công an, Quân sự', 'Nhóm 4': 'Nhóm 4 – Khối thành phố'};

  /* Chú thích nổi, đặt trong khung của biểu đồ */
  const anTip = (host) => { const t = host.querySelector(':scope > .dn-tip'); if (t) t.hidden = true; };
  /* Rê chuột trong cùng một khối chỉ dời vị trí; nội dung và kích thước chỉ tính lại khi sang khối khác */
  const hienTip = (host, ev, dong) => {
    let t = host.querySelector(':scope > .dn-tip');
    if (!t) { t = el('div', 'dn-tip'); host.append(t); }
    const khoa = dong.join('\n');
    if (t.hidden || t.dnKhoa !== khoa) {
      t.replaceChildren(...dong.map((x, i) => el(i ? 'div' : 'strong', i ? 'dn-tip-phu' : 'dn-tip-h', x)));
      t.hidden = false;
      t.dnKhoa = khoa;
      t.dnCo = [t.offsetWidth, t.offsetHeight];
    }
    const r = host.getBoundingClientRect();
    const [w, h] = t.dnCo;
    let x = ev.clientX - r.left + 14;
    let y = ev.clientY - r.top + 14;
    if (x + w > r.width - 4) x = ev.clientX - r.left - w - 14;
    if (y + h > r.height - 4) y = ev.clientY - r.top - h - 14;
    t.style.left = `${Math.max(4, Math.min(x, r.width - w - 4))}px`;
    t.style.top = `${Math.max(4, y)}px`;
  };
  const ganTip = (node, host, dong) => {
    node.addEventListener('pointerenter', (ev) => hienTip(host, ev, dong()));
    node.addEventListener('pointermove', (ev) => hienTip(host, ev, dong()));
    node.addEventListener('pointerleave', () => anTip(host));
  };

  /* Thanh chia phần: mỗi phần một khối, cách nhau 2px */
  const thanh = (host, parts, tong, nhan, cls) => {
    const b = el('div', `dn-seg ${cls || ''}`);
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', `${nhan}: ${parts.map((p) => `${p.ten} ${DN.f0(p.n)}`).join('; ')}`);
    for (const p of parts) {
      if (!p.n) continue;
      const s = el('span');
      s.style.flex = `${p.n} 1 0`;
      s.style.background = p.c;
      ganTip(s, host, () => [p.ten, `${DN.f0(p.n)} / ${DN.f0(tong)} (${pct(p.n, tong)})`]);
      b.append(s);
    }
    if (!b.children.length) b.classList.add('dn-seg-0');
    return b;
  };
  const chuGiai = (parts, tong, nguon, cot) => {
    const ul = el('ul', 'dn-lgi');
    for (const p of parts) {
      const li = el('li');
      const o = el('span', 'dn-lgi-o');
      o.style.background = p.c;
      const b = el('b', null, DN.f0(p.n));
      if (nguon) { b.dataset.source = nguon; b.dataset.field = 'so'; b.dataset.where = `${cot}=${encodeURIComponent(p.khoa)}`; }
      li.append(o, el('span', 'dn-lgi-l', p.ten), b, el('small', null, pct(p.n, tong)));
      ul.append(li);
    }
    return ul;
  };
  const trong = (e, chu) => { e.append(el('p', 'dn-trong', chu)); };
  const nam = () => { const t = dash.data('tong_quan'); return t.status === 'ok' && t.data[0] ? t.data[0].nam : ''; };

  /* Ô 1: vòng tỷ lệ đảng bộ đã có số liệu */
  dash.draw('vong', (e) => {
    const d = dash.data('tong_quan');
    if (DN.baoLoi(e, d.status)) return;
    const r = d.data[0] || {};
    const p = r.tong_don_vi ? Math.min(1, (r.co_du_lieu || 0) / r.tong_don_vi) : 0;
    const S = 96;
    const R = 46;
    const w = 10;
    e.replaceChildren();
    const svg = d3.select(e).append('svg').attr('viewBox', `0 0 ${S} ${S}`).attr('width', S).attr('height', S)
      .attr('role', 'img').attr('aria-label', `${DN.f0(r.co_du_lieu || 0)} trên ${DN.f0(r.tong_don_vi || 0)} đảng bộ đã có số liệu`);
    const g = svg.append('g').attr('transform', `translate(${S / 2},${S / 2})`);
    const cung = d3.arc().innerRadius(R - w).outerRadius(R).cornerRadius(w / 2);
    g.append('path').attr('d', cung({startAngle: 0, endAngle: 2 * Math.PI})).style('fill', 'var(--dn-track)');
    if (p > 0) g.append('path').attr('d', cung({startAngle: 0, endAngle: 2 * Math.PI * p})).style('fill', seq());
  });

  /* Ô 2, 3: cơ cấu mức nội dung, xu hướng xếp loại */
  dash.draw('cc_muc', (e) => {
    const d = dash.data('co_cau_muc');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const m = MAU_MUC();
    const parts = d.data.map((r) => ({ten: r.muc, khoa: r.muc, n: +r.so || 0, c: m[r.muc]}));
    const tong = d3.sum(parts, (p) => p.n);
    e.append(thanh(e, parts, tong, 'Cơ cấu mức của các nội dung'), chuGiai(parts, tong, 'co_cau_muc', 'muc'));
  });

  /* Bảng tổng quan cạnh bản đồ: thanh cơ cấu mức và chú giải một dòng */
  dash.draw('muc_gon', (e) => {
    const d = dash.data('co_cau_muc');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const m = MAU_MUC();
    const parts = d.data.map((r) => ({ten: r.muc, khoa: r.muc, n: +r.so || 0, c: m[r.muc]}));
    const tong = d3.sum(parts, (p) => p.n);
    const ul = el('ul', 'san-muc-cg');
    for (const p of parts.filter((x) => x.ten !== 'Chưa có mức')) {
      const li = el('li');
      const o = el('span', 'san-muc-o');
      o.style.background = p.c;
      li.append(o, el('span', null, p.ten), el('b', null, DN.f0(p.n)));
      ul.append(li);
    }
    e.append(thanh(e, parts, tong, 'Cơ cấu mức của các nội dung'), ul);
  });

  dash.draw('cc_xl', (e) => {
    const d = dash.data('co_cau_xl');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const parts = d.data.map((r) => ({ten: XL_NGAN[r.xep_loai] || r.xep_loai, khoa: r.xep_loai, n: +r.so || 0, c: mauXl(r.xep_loai)}));
    const tong = d3.sum(parts, (p) => p.n);
    e.append(thanh(e, parts, tong, 'Xu hướng xếp loại các đảng bộ'), chuGiai(parts, tong, 'co_cau_xl', 'xep_loai'));
  });

  /* Cột theo tháng: dùng cho ô 4 (thu nhỏ) và phần Tiếp nhận báo cáo */
  const cotTron = (x, yTren, yDuoi, w, r) => {
    const h = yDuoi - yTren;
    if (!(h > 0.5)) return null;
    const k = Math.min(r, w / 2, h);
    return `M${x},${yDuoi}V${yTren + k}Q${x},${yTren} ${x + k},${yTren}H${x + w - k}Q${x + w},${yTren} ${x + w},${yTren + k}V${yDuoi}Z`;
  };
  const veThang = (e, rows, o) => {
    const W = Math.max(200, e.clientWidth);
    const H = o.H;
    const m = o.to ? {l: 34, r: 6, t: 22, b: 26} : {l: 2, r: 2, t: 4, b: 18};
    const tong = d3.max(rows, (r) => r.da_xu_ly + r.cho_xu_ly + r.chua_co) || 1;
    const x = d3.scaleBand().domain(rows.map((r) => r.thang)).range([m.l, W - m.r]).paddingInner(o.to ? 0.42 : 0.3).paddingOuter(0.15);
    const bw = Math.min(o.to ? 24 : 14, x.bandwidth());
    const y = d3.scaleLinear().domain([0, tong]).range([H - m.b, m.t]);
    const tm = TN();
    const svg = d3.select(e).append('svg').attr('class', 'dn-chart-svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)
      .attr('role', 'img').attr('aria-label', o.nhan);
    if (o.to) {
      const ticks = y.ticks(4).filter((t) => Number.isInteger(t));
      svg.append('g').selectAll('line').data(ticks).join('line').attr('class', 'dn-grid')
        .attr('x1', m.l).attr('x2', W - m.r).attr('y1', (t) => Math.round(y(t)) + 0.5).attr('y2', (t) => Math.round(y(t)) + 0.5);
      svg.append('g').selectAll('text').data(ticks).join('text').attr('class', 'dn-tick').attr('text-anchor', 'end')
        .attr('x', m.l - 6).attr('y', (t) => y(t)).attr('dominant-baseline', 'middle').text((t) => DN.f0(t));
    }
    for (const r of rows) {
      const x0 = x(r.thang) + (x.bandwidth() - bw) / 2;
      const g = svg.append('g').attr('class', 'dn-cot').classed('dn-cot-chon', !!o.chon && r.thang === o.chon);
      g.append('rect').attr('class', 'dn-hit').attr('x', x(r.thang) - 2).attr('width', x.bandwidth() + 4).attr('y', m.t - 4).attr('height', H - m.t - m.b + 4);
      const nen = cotTron(x0, y(tong), y(0), bw, 4);
      if (nen) g.append('path').attr('d', nen).style('fill', 'var(--dn-track)');
      const yX = y(r.da_xu_ly);
      const yD = y(r.da_xu_ly + r.cho_xu_ly);
      if (r.da_xu_ly) g.append('path').attr('d', r.cho_xu_ly ? `M${x0},${y(0)}V${yX}H${x0 + bw}V${y(0)}Z` : cotTron(x0, yX, y(0), bw, 4)).style('fill', tm.x);
      if (r.cho_xu_ly) g.append('path').attr('d', cotTron(x0, yD, yX - (r.da_xu_ly ? 2 : 0), bw, 4)).style('fill', tm.d);
      g.append('text').attr('class', 'dn-tick').attr('text-anchor', 'middle').attr('x', x0 + bw / 2).attr('y', H - m.b + 14)
        .text(o.to ? `T${r.thang}` : r.thang);
      if (o.to && r.da_xu_ly + r.cho_xu_ly > 0) {
        g.append('text').attr('class', 'dn-val').attr('text-anchor', 'middle').attr('x', x0 + bw / 2).attr('y', yD - 6)
          .text(DN.f0(r.da_xu_ly + r.cho_xu_ly));
      }
      const node = g.node();
      ganTip(node, e, () => [`Tháng ${r.thang}/${nam()}`, `Đã xử lý vào CSDL: ${DN.f0(r.da_xu_ly)} đảng bộ`, `Đã nộp lên Drive, chưa xử lý: ${DN.f0(r.cho_xu_ly)}`, `Chưa có: ${DN.f0(r.chua_co)}`]);
      if (o.bam) node.addEventListener('click', () => o.bam(r.thang));
    }
    if (o.to) svg.append('line').attr('class', 'dn-axis').attr('x1', m.l).attr('x2', W - m.r).attr('y1', Math.round(y(0)) + 0.5).attr('y2', Math.round(y(0)) + 0.5);
  };
  const TN = () => ({x: DN.M.tiep_nhan.lop[0].c, d: DN.M.tiep_nhan.lop[1].c});

  dash.draw('bc_thang', (e) => {
    const d = dash.data('theo_thang');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    veThang(e, d.data, {H: 70, nhan: 'Số đảng bộ có báo cáo theo từng tháng'});
  });

  dash.draw('tn_bieu', (e) => {
    const d = dash.data('theo_thang');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    veThang(e, d.data, {
      H: 240, to: true, chon: DN.st.tnThang, nhan: 'Số đảng bộ đã có báo cáo theo từng tháng, chia theo đã xử lý và chờ xử lý',
      bam: (t) => {
        DN.st.tnThang = t;
        document.querySelectorAll('#tn-thang').forEach((s) => { s.value = String(t); });
        DN.ve('tn_bieu', 'tn_bang', 'tn_tom_tat');
      },
    });
    const tm = TN();
    const ul = el('ul', 'dn-lgi dn-lgi-ngang');
    for (const [c, t] of [[tm.x, 'Đã xử lý vào CSDL'], [tm.d, 'Đã nộp lên Drive, chưa xử lý'], ['var(--dn-track)', 'Chưa có']]) {
      const li = el('li');
      const o = el('span', 'dn-lgi-o');
      o.style.background = c;
      li.append(o, el('span', 'dn-lgi-l', t));
      ul.append(li);
    }
    e.append(ul);
  });

  /* 26 nội dung: thanh phân bố mức của 95 đảng bộ xã, phường */
  const chonNd = (ma, cuon) => {
    DN.st.nd = ma;
    DN.ve('nd_bieu', 'nd_bang', 'nd_tieu_de', 'nd_muc', 'nd_nhan_xet', 'nd_dv_bang', 'nd_dv_bieu', 'chon_nd', 'chu_giai', 'ban_do', 'khoi');
    if (cuon) {
      if (DN.moSheet) DN.moSheet('sheet-nd');
    }
  };
  DN.chonNd = chonNd;

  dash.draw('nd_bieu', (e) => {
    const d = dash.data('theo_nd');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const m = MAU_MUC();
    const ul = el('ul', 'dn-lgi dn-lgi-ngang');
    for (const t of ['Vượt', 'Đạt', 'Không đạt', 'Chưa có mức']) {
      const li = el('li');
      const o = el('span', 'dn-lgi-o');
      o.style.background = m[t];
      li.append(o, el('span', 'dn-lgi-l', t));
      ul.append(li);
    }
    const dau = el('div', 'dn-ndc-dau');
    dau.append(el('span', null, 'Nội dung'), el('span', null, 'Phân bố mức của các đảng bộ xã, phường'), el('span', 'dn-ndc-pt', 'Đạt trở lên'));
    const list = el('div', 'dn-ndc');
    let nhom = null;
    for (const r of d.data) {
      if (r.nhom_lv && r.nhom_lv !== nhom) { nhom = r.nhom_lv; list.append(el('p', 'dn-ndc-g', DN.tenLv(nhom))); }
      const b = el('button', 'dn-ndc-r');
      b.type = 'button';
      b.setAttribute('aria-pressed', r.ma_nd === DN.st.nd ? 'true' : 'false');
      const ten = el('span', 'dn-ndc-t');
      ten.append(el('span', 'dn-ndc-so', r.stt), ` ${r.noi_dung}`);
      if (r.lech_lon) {
        const g = (x) => DN.f1(+x).replace(/,0$/, '');
        const c = el('span', 'dn-ndc-lech', `phường ${g(r.dat_phuong)}%, xã ${g(r.dat_xa)}%`);
        c.title = `Khối ${r.lech_px > 0 ? 'xã' : 'phường'} đạt thấp hơn ${g(Math.abs(r.lech_px))} điểm phần trăm: nội dung phụ thuộc điều kiện địa bàn, nên xem lại chỉ tiêu giao.`;
        ten.append(' ', c);
      }
      const parts = [['Vượt', r.n_v], ['Đạt', r.n_d], ['Không đạt', r.n_kd], ['Chưa có mức', r.n_chua]].map(([t, n]) => ({ten: t, n: +n || 0, c: m[t]}));
      const tong = r.n_dv || d3.sum(parts, (p) => p.n);
      const v = el('b', 'dn-ndc-v', DN.coSo(r.ty_le_dat) ? `${DN.f1(+r.ty_le_dat)}%` : '—');
      v.dataset.source = 'theo_nd';
      v.dataset.field = 'ty_le_dat';
      v.dataset.where = `ma_nd=${encodeURIComponent(r.ma_nd)}`;
      b.append(ten, thanh(e, parts, tong, `Nội dung ${r.stt}`, 'dn-seg-m'), v);
      b.addEventListener('click', () => (DN.chonNd || chonNd)(r.ma_nd, true));
      list.append(b);
    }
    e.append(ul, dau, list);
  });

  /* Từng đơn vị theo nội dung đang chọn: tỷ lệ thực hiện so với chỉ tiêu, ngưỡng */
  const xepCho = (pts, r) => {
    const da = [];
    for (const p of pts.sort((a, b) => a.x - b.x)) {
      for (let k = 0; ; k++) {
        const c = k === 0 ? 0 : (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (2 * r + 1.5);
        if (!da.some((q) => Math.abs(q.x - p.x) < 2 * r + 1.5 && Math.abs(q.y - c) < 2 * r + 1.5)) { p.y = c; break; }
      }
      da.push(p);
    }
    return da.length ? [d3.min(da, (p) => p.y), d3.max(da, (p) => p.y)] : [0, 0];
  };
  const vach = (svg, x, y0, y1, nhan, cls, neo) => {
    svg.append('line').attr('class', cls || 'dn-ref').attr('x1', Math.round(x) + 0.5).attr('x2', Math.round(x) + 0.5).attr('y1', y0).attr('y2', y1);
    if (!nhan) return;
    const t = svg.append('text').attr('class', 'dn-ref-t').attr('text-anchor', neo || 'middle').attr('x', x + (neo === 'end' ? -4 : neo === 'start' ? 4 : 0)).attr('y', y0 - 6).text(nhan);
    /* Màn hình hẹp: nhãn không được tràn ra ngoài khung biểu đồ; đổi bên, hết chỗ thì áp sát mép */
    const node = t.node();
    const dai = node.getComputedTextLength ? node.getComputedTextLength() : 0;
    const W = +svg.attr('width') || 0;
    if (!dai || !W) return;
    if (neo === 'end' && x - 4 - dai < 2) t.attr('text-anchor', 'start').attr('x', x + 4 + dai <= W - 2 ? x + 4 : 2);
    else if (neo === 'start' && x + 4 + dai > W - 2) t.attr('text-anchor', 'end').attr('x', x - 4 - dai >= 2 ? x - 4 : W - 2);
  };

  dash.draw('nd_dv_bieu', (e) => {
    const s = DN.trangThai(['dg', 'tieu_chi']);
    if (DN.baoLoi(e, s)) return;
    e.replaceChildren();
    const t = dash.data('tieu_chi').data.find((x) => x.ma_nd === DN.st.nd);
    const rs = dash.data('dg').data.filter((r) => r.ma_nd === DN.st.nd && DN.coSo(r.ty_le_th));
    if (!rs.length) {
      trong(e, t && t.dang === 'DINHTINH' ? 'Nội dung định tính: đánh giá theo mức, không có tỷ lệ thực hiện để biểu diễn.' : 'Chưa có đảng bộ nào báo cáo số liệu định lượng của nội dung này.');
      return;
    }
    const W = Math.max(260, e.clientWidth);
    const r0 = 5;
    const m = {l: 10, r: 14, t: 30, b: 28};
    const ng = t && DN.coSo(t.nguong) ? +t.nguong : null;
    const x = d3.scaleLinear().domain([0, Math.max(120, d3.max(rs, (r) => +r.ty_le_th) * 1.04)]).nice().range([m.l, W - m.r]);
    const pts = rs.map((r) => ({r, x: x(Math.max(0, +r.ty_le_th))}));
    const [y0, y1] = xepCho(pts, r0);
    const cao = y1 - y0 + 2 * r0;
    const H = m.t + cao + m.b + 8;
    const cy = m.t + 4 + r0 - y0;
    const mk = MAU_KY();
    const svg = d3.select(e).append('svg').attr('class', 'dn-chart-svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)
      .attr('role', 'img').attr('aria-label', `Tỷ lệ thực hiện của ${rs.length} đảng bộ so với chỉ tiêu`);
    const ticks = x.ticks(Math.max(3, Math.min(8, Math.floor(W / 80))));
    svg.append('g').selectAll('line').data(ticks).join('line').attr('class', 'dn-grid')
      .attr('x1', (v) => Math.round(x(v)) + 0.5).attr('x2', (v) => Math.round(x(v)) + 0.5).attr('y1', m.t).attr('y2', H - m.b);
    svg.append('g').selectAll('text').data(ticks).join('text').attr('class', 'dn-tick').attr('text-anchor', 'middle')
      .attr('x', (v) => x(v)).attr('y', H - m.b + 16).text((v) => `${DN.f0(v)}%`);
    vach(svg, x(100), m.t, H - m.b, '100% chỉ tiêu', 'dn-ref', x(100) > W - 110 || (ng != null && Math.abs(x(ng) - x(100)) < 90 && ng > 100) ? 'end' : 'start');
    if (ng != null && ng !== 100) vach(svg, x(ng), m.t, H - m.b, `Ngưỡng ${DN.so(ng)}%`, 'dn-ref dn-ref-2', ng < 100 ? 'end' : 'start');
    for (const p of pts) {
      const c = svg.append('circle').attr('class', 'dn-cham').attr('cx', p.x).attr('cy', cy + p.y).attr('r', r0)
        .style('fill', mk[p.r.muc_chot] || DN.NONE);
      const node = c.node();
      ganTip(node, e, () => [DN.tenDv(p.r.ten), `Tỷ lệ thực hiện: ${DN.so(p.r.ty_le_th)}%`, `Số liệu ${DN.so(p.r.gia_tri)}${DN.coSo(p.r.chi_tieu) ? ` / chỉ tiêu ${DN.so(p.r.chi_tieu)}` : ''} · kỳ ${DN.ky(p.r.ky)}`, `Mức tạm tính: ${DN.M.noi_dung.chu(p.r.muc_chot)}`]);
      node.addEventListener('click', () => { DN.chon(p.r.ma, true); });
    }
  });

  /* Xếp hạng: điểm từng đảng bộ trong nhóm */
  dash.draw('xh_bieu', (e) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const nhoms = ['Nhóm 1', 'Nhóm 2', 'Nhóm 3', 'Nhóm 4'].filter((n) => !DN.st.nhom || n === DN.st.nhom);
    const rs = d.data.filter((r) => DN.coSo(r.diem) && nhoms.includes(r.nhom));
    if (!rs.length) { trong(e, 'Chưa có đảng bộ nào có điểm. Điểm được tính khi đơn vị có nội dung đã có mức.'); return; }
    const W = Math.max(260, e.clientWidth);
    const r0 = W < 480 ? 4.5 : 5.5;
    const m = {l: 10, r: 14, t: 34, b: 28};
    /* Trục điểm bắt đầu từ mốc tròn chục ngay dưới điểm thấp nhất (vị trí chấm không cần gốc 0), để các chấm không dồn về một phía */
    const thap = Math.max(0, Math.min(60, Math.floor((d3.min(rs, (r) => +r.diem) - 3) / 10) * 10));
    const x = d3.scaleLinear().domain([thap, 100]).range([m.l + 6, W - m.r]);
    let yCur = m.t;
    const bands = nhoms.map((n) => {
      const pts = rs.filter((r) => r.nhom === n).map((r) => ({r, x: x(Math.max(thap, Math.min(100, +r.diem)))}));
      const [a, b] = xepCho(pts, r0);
      const band = {n, pts, nhanY: yCur + 14, cy: yCur + 24 + r0 - a};
      yCur += 24 + (b - a) + 2 * r0 + 18;
      return band;
    });
    const H = yCur + m.b - 8;
    const svg = d3.select(e).append('svg').attr('class', 'dn-chart-svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)
      .attr('role', 'img').attr('aria-label', `Điểm tạm tính của ${rs.length} đảng bộ theo nhóm`);
    const ticks = d3.range(thap, 101, 10);
    svg.append('g').selectAll('line').data(ticks).join('line').attr('class', 'dn-grid')
      .attr('x1', (v) => Math.round(x(v)) + 0.5).attr('x2', (v) => Math.round(x(v)) + 0.5).attr('y1', m.t).attr('y2', H - m.b);
    svg.append('g').selectAll('text').data(ticks).join('text').attr('class', 'dn-tick').attr('text-anchor', 'middle')
      .attr('x', (v) => x(v)).attr('y', H - m.b + 16).text((v) => DN.f0(v));
    if (thap < 66.7) vach(svg, x(66.7), m.t, H - m.b, 'Toàn bộ nội dung “Đạt” = 66,7 điểm', 'dn-ref', 'end');
    for (const b of bands) {
      const nhan = svg.append('text').attr('class', 'dn-band-t').attr('x', m.l).attr('y', b.nhanY);
      nhan.append('tspan').text(TEN_NHOM[b.n] || b.n);
      nhan.append('tspan').attr('class', 'dn-band-n').attr('dx', 10).text(`${DN.f0(b.pts.length)} đảng bộ có điểm`);
      for (const p of b.pts) {
        const c = svg.append('circle').attr('class', 'dn-cham').attr('cx', p.x).attr('cy', b.cy + p.y).attr('r', r0)
          .style('fill', mauXl(p.r.xu_huong)).classed('dn-cham-chon', p.r.ma === DN.st.sel);
        const node = c.node();
        ganTip(node, e, () => [`${DN.tenDv(p.r.ten)} (${p.r.ma})`, `Điểm: ${DN.so(p.r.diem)}${DN.coSo(p.r.xep_hang) ? `, hạng ${DN.f0(p.r.xep_hang)} trong nhóm` : ''}`, `Xu hướng: ${p.r.xu_huong}`]);
        node.addEventListener('click', () => { DN.chon(p.r.ma, true); });
      }
    }
    const ul = el('ul', 'dn-lgi dn-lgi-ngang');
    for (const c of DN.M.xu_huong.lop.slice(0, 4)) {
      const li = el('li');
      const o = el('span', 'dn-lgi-o dn-lgi-tron');
      o.style.background = c.c;
      li.append(o, el('span', 'dn-lgi-l', c.l));
      ul.append(li);
    }
    e.append(ul);
  });

  /* Thẻ đơn vị: mức theo từng lĩnh vực */
  dash.draw('dv_bieu', (e) => {
    e.replaceChildren();
    if (!DN.st.sel) { e.classList.remove('dash-skeleton'); return; }
    const d = dash.data('dg');
    if (DN.baoLoi(e, d.status)) return;
    const rs = d.data.filter((r) => r.ma === DN.st.sel).sort((a, b) => (+a.stt || 0) - (+b.stt || 0));
    if (!rs.length) return;
    const m = MAU_MUC();
    const g = new Map();
    for (const r of rs) { const k = r.nhom_lv || 'Khác'; if (!g.has(k)) g.set(k, []); g.get(k).push(r); }
    e.append(el('h4', 'dn-h4', 'Mức theo lĩnh vực'));
    const box = el('div', 'dn-lv');
    for (const [k, xs] of g) {
      const dem = (v) => xs.filter((r) => r.muc_chot === v).length;
      const parts = [['Vượt', dem('V')], ['Đạt', dem('Đ')], ['Không đạt', dem('KĐ')]].map(([t, n]) => ({ten: t, n, c: m[t]}));
      parts.push({ten: 'Chưa có mức', n: xs.length - d3.sum(parts, (p) => p.n), c: m['Chưa có mức']});
      const row = el('div', 'dn-lv-r');
      row.append(el('span', 'dn-lv-t', DN.tenLv(k)), thanh(e, parts, xs.length, DN.tenLv(k), 'dn-seg-m'),
        el('span', 'dn-lv-s', `${DN.f0(parts[0].n + parts[1].n)}/${DN.f0(xs.length)}`));
      box.append(row);
    }
    e.append(box, el('p', 'dn-lg-n', 'Số bên phải: số nội dung đạt “Đạt” trở lên trên tổng số nội dung của lĩnh vực.'));
  });

  /* Tên lĩnh vực: chữ thường, giữ số hiệu văn bản */
  DN.tenLv = (s) => {
    const m = String(s || '').match(/^([IVXLC]+\.)\s*(.*)$/);
    const than = (m ? m[2] : String(s || '')).split(' ').map((w) => (/[\d/]/.test(w) ? w : w.toLocaleLowerCase('vi'))).join(' ');
    const hoa = than.charAt(0).toLocaleUpperCase('vi') + than.slice(1);
    return m ? `${m[1]} ${hoa}` : hoa;
  };

  /* Vẽ lại khi chọn đơn vị, lọc nhóm, đổi tháng */
  const chonGoc = DN.chon;
  DN.chon = (ma, phong) => { chonGoc(ma, phong); DN.ve('dv_bieu', 'xh_bieu'); };
  document.querySelectorAll('#loc-nhom').forEach((s) => s.addEventListener('change', () => DN.ve('xh_bieu')));
  document.querySelectorAll('#tn-thang').forEach((s) => s.addEventListener('change', () => DN.ve('tn_bieu')));
}
