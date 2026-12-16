{
  /* Bản đồ xã, phường; chú giải; thẻ đơn vị; khối không theo địa bàn; các ô chọn */
  const DN = window.DN;
  const KHU_BH = [[106.745, 10.80], [107.075, 11.07]];
  const itDongTac = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };

  /* Phần bản đồ bị các bảng điều khiển nổi che (trái, phải, trên, dưới; px). Dùng vị trí theo bố cục (offset*)
     nên không lệch khi bảng đang trượt vào. Màn hình hẹp các bảng xếp dọc ngoài bản đồ: lề bằng 0. */
  const leChe = (e) => {
    const le = {l: 0, r: 0, t: 0, b: 0};
    const san = e.closest('.san');
    const W = e.offsetWidth;
    const H = e.offsetHeight;
    if (!san || !W || !H) return le;
    const x0 = e.offsetLeft;
    const y0 = e.offsetTop;
    san.querySelectorAll('[data-che]').forEach((x) => {
      const w = x.offsetWidth;
      const h = x.offsetHeight;
      if (!w || !h || x.offsetParent !== e.offsetParent) return;
      const l = x.offsetLeft - x0;
      const t = x.offsetTop - y0;
      if (l >= W || l + w <= 0 || t >= H || t + h <= 0) return;
      const k = x.dataset.che;
      if (k === 'trai') le.l = Math.max(le.l, l + w);
      else if (k === 'phai') le.r = Math.max(le.r, W - l);
      else if (t + h / 2 > H / 2) le.b = Math.max(le.b, H - t);
      else le.t = Math.max(le.t, t + h);
    });
    if (W - le.l - le.r < 240) { le.l = 0; le.r = 0; }
    if (H - le.t - le.b < 240) { le.t = 0; le.b = 0; }
    return le;
  };

  let doCtx = null;
  const doRong = (chu, font) => {
    if (doCtx === null) { const c = document.createElement('canvas'); doCtx = (c.getContext && c.getContext('2d')) || false; }
    if (!doCtx) return chu.length * 6.6;
    doCtx.font = font;
    return doCtx.measureText(chu).width;
  };
  const phong = (m) => getComputedStyle(m.el).fontFamily || 'sans-serif';
  const DE_DAY = 7; /* độ dày đế bản đồ, tính bằng điểm ảnh màn hình */

  /* Màu chữ của nhãn chọn theo độ sáng của màu tô: nền tô sẫm (xanh đậm, đỏ) dùng chữ trắng, nền tô sáng dùng chữ mực.
     Màu tô là biến CSS nên phải hỏi trình duyệt giá trị thật; kết quả nhớ theo từng giao diện. */
  const boNhoMau = new Map();
  let queMau = null;
  const tuyenTinh = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const rgbCua = (css) => {
    const khoa = `${document.documentElement.getAttribute('data-theme')}|${css}`;
    let c = boNhoMau.get(khoa);
    if (c) return c;
    if (!queMau) {
      const que = document.createElement('span');
      que.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none';
      /* Đặt trong sân bản đồ: ở đó mức "Hoàn thành" dùng sắc vàng của vùng tô rộng (--m-ht-vung) */
      (document.getElementById('ban-do-hinh') || document.body).append(que);
      const cv = document.createElement('canvas');
      cv.width = 1; cv.height = 1;
      queMau = {que, ctx: (cv.getContext && cv.getContext('2d', {willReadFrequently: true})) || null};
    }
    queMau.que.style.color = '';
    queMau.que.style.color = css;
    const chuoi = getComputedStyle(queMau.que).color;
    const m = chuoi.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    if (m) c = [+m[1], +m[2], +m[3]];
    else if (queMau.ctx) {
      const g = queMau.ctx;
      g.clearRect(0, 0, 1, 1);
      g.fillStyle = '#808080';
      g.fillStyle = chuoi;
      g.fillRect(0, 0, 1, 1);
      const d = g.getImageData(0, 0, 1, 1).data;
      c = [d[0], d[1], d[2]];
    } else c = [128, 128, 128];
    boNhoMau.set(khoa, c);
    return c;
  };
  /* Chữ trắng khi tương phản của trắng với màu tô cao hơn của mực */
  const nenToi = (css) => {
    const c = rgbCua(css);
    const L = 0.2126 * tuyenTinh(c[0]) + 0.7152 * tuyenTinh(c[1]) + 0.0722 * tuyenTinh(c[2]) + 0.05;
    return 1.05 / L > L / 0.058;
  };

  /* Nhãn xã, phường chỉ hiện khi lọt trong vùng của mình; mọi nhãn không chồng lên nhau, không tràn mép khung */
  const capNhatNhan = (m) => {
    const k = m.k || 1;
    const t = m.t || d3.zoomIdentity;
    const W = m.el.clientWidth;
    const H = m.el.clientHeight;
    const daDat = [];
    const chen = (b) => daDat.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const vua = (b) => b[0] >= 4 && b[1] >= 4 && b[2] <= W - 4 && b[3] <= H - 4;
    const hien = new Set();
    const ds = (m.nhanDs || []).slice().sort((a, b) => (b.ma === DN.st.sel) - (a.ma === DN.st.sel) || b.w * b.h - a.w * a.h);
    for (const d of ds) {
      const tw = d.tw || String(d.ten || '').length * 6.6;
      /* Chữ 12px rộng hơn trước khoảng một phần tám: cho nhãn nhô ra mép đơn vị một chút (viền chữ giữ cho dễ đọc) để không mất tên */
      if (!(d.w * k > tw * 0.88 + 6 && d.h * k > 16)) continue;
      const x = t.applyX(d.x);
      const y = t.applyY(d.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const b = [x - tw / 2 - 1, y - 8.5, x + tw / 2 + 1, y + 8.5];
      if (!vua(b) || chen(b)) continue;
      daDat.push(b);
      hien.add(d.ma);
    }
    m.lop.nhan.selectAll('text')
      .attr('font-size', 12 / k)
      .attr('stroke-width', 3 / k)
      .attr('display', (d) => (hien.has(d.ma) ? null : 'none'));
    m.lop.nhanNen.selectAll('text').attr('font-size', 12 / k).attr('display', function (f) {
      const x = t.applyX(+this.getAttribute('x'));
      const y = t.applyY(+this.getAttribute('y'));
      if (!Number.isFinite(x) || !Number.isFinite(y)) return 'none';
      const ten = String(f.properties.ten || '');
      const tw = (m.twNen && m.twNen.get(ten)) || ten.length * 7.6;
      const b = [x - tw / 2 - 3, y - 12, x + tw / 2 + 3, y + 5];
      if (!vua(b) || chen(b)) return 'none';
      daDat.push(b);
      return null;
    });
  };

  const anTip = (m) => { m.tip.attr('hidden', ''); m.tipKhoa = null; };
  /* Chỉ dựng lại nội dung và đo kích thước khi chuột sang đơn vị khác; di chuột trong cùng đơn vị chỉ dời vị trí */
  const hienTip = (m, ev, ma) => {
    const [x, y] = d3.pointer(ev, m.el);
    const mk = DN.st.metric;
    const t = m.tip.node();
    const khoa = `${ma}|${mk}`;
    if (m.tipKhoa !== khoa) {
      const r = DN.dv(ma);
      t.replaceChildren();
      const h = el('div', 'dn-tip-h');
      h.append(el('strong', null, r ? DN.tenDv(r.ten) : DN.tenNgan(ma)), el('span', 'dn-tip-ma', ` ${ma}`));
      t.append(h, el('div', null, `${DN.M[mk].ngan}: ${DN.chu(mk, DN.giaTri(mk, ma))}`));
      if (r) t.append(el('div', 'dn-tip-phu', `Có số liệu ${DN.so(r.so_co_dl, DN.f0)}/${DN.so(r.so_nd, DN.f0)} nội dung, kỳ gần nhất ${DN.ky(r.ky_moi_nhat)}`));
      m.tip.attr('hidden', null);
      m.tipKhoa = khoa;
      m.tipCo = [m.el.clientWidth, m.el.clientHeight, t.offsetWidth, t.offsetHeight];
    }
    const [W, H, tw, th] = m.tipCo;
    const le = m.le || {l: 0, r: 0, t: 0, b: 0};
    let lx = x + 14;
    let ly = y + 14;
    if (lx + tw > W - le.r - 6) lx = x - tw - 14;
    if (ly + th > H - le.b - 6) ly = y - th - 14;
    m.tip.style('left', `${Math.max(le.l + 6, lx)}px`).style('top', `${Math.max(le.t + 6, ly)}px`);
  };

  const hinhHoc = (g) => {
    if (g && typeof g === 'object') return g;
    if (typeof g !== 'string' || !g) return null;
    try { return JSON.parse(g); } catch (e) { return null; }
  };
  const vung = (m, rows) => {
    if (m.ftNguon !== rows) {
      m.ft = rows.map((r) => (r ? {type: 'Feature', properties: r, geometry: hinhHoc(r.geometry)} : null))
        .filter((f) => f && f.geometry && f.geometry.type);
      m.ftNguon = rows;
    }
    return m.ft;
  };
  const coDiem = (p) => DN.coSo(p.lx) && DN.coSo(p.ly);
  const diem = (p) => [+p.lx, +p.ly];

  const veHinh = (m, rows, W, H, le) => {
    const ft = vung(m, rows);
    const vien = ft.find((f) => f.properties.lop === 'ranh_tp');
    const xa = ft.filter((f) => f.properties.lop === 'xa');
    const nen = ft.filter((f) => f.properties.lop === 'lan_can');
    const pad = Math.max(12, Math.min(W - le.l - le.r, H - le.t - le.b) * 0.04);
    m.le = le;
    m.svg.attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H);
    m.proj = d3.geoMercator().fitExtent([[le.l + pad, le.t + pad], [W - le.r - pad, H - le.b - pad]], vien || {type: 'FeatureCollection', features: xa});
    m.path = d3.geoPath(m.proj);
    m.zoom.translateExtent([[-W * 0.25, -H * 0.25], [W * 1.25, H * 1.25]]);
    m.svg.call(m.zoom.transform, d3.zoomIdentity);
    m.t = d3.zoomIdentity;
    m.k = 1;
    m.lop.nen.selectAll('path').data(nen).join('path').attr('class', 'dn-lc').attr('d', m.path);
    if (nen.length && m.mat) {
      const [[bx0, by0], [bx1, by1]] = m.path.bounds({type: 'FeatureCollection', features: nen});
      m.mat.forEach((x) => x.attr('x', bx0).attr('y', by0).attr('width', Math.max(1, bx1 - bx0)).attr('height', Math.max(1, by1 - by0)));
    }
    const ff = phong(m);
    m.twNen = new Map(nen.map((f) => { const s = String(f.properties.ten || ''); return [s, doRong(s, `italic 400 12px ${ff}`) + s.length * 0.5]; }));
    m.lop.nhanNen.selectAll('text').data(nen.filter((f) => coDiem(f.properties)))
      .join('text').attr('class', 'dn-lc-nhan').attr('text-anchor', 'middle')
      .attr('x', (f) => m.proj(diem(f.properties))[0])
      .attr('y', (f) => m.proj(diem(f.properties))[1])
      .text((f) => f.properties.ten || '');
    m.lop.xa.selectAll('path').data(xa, (f) => f.properties.ma).join('path')
      .attr('class', 'dn-p').attr('d', m.path).attr('vector-effect', 'non-scaling-stroke')
      .on('pointerenter pointermove', (ev, f) => hienTip(m, ev, f.properties.ma))
      .on('pointerleave', () => anTip(m))
      .on('click', (ev, f) => { anTip(m); DN.chon(f.properties.ma); });
    m.lop.vien.selectAll('path').data(vien ? [vien] : []).join('path')
      .attr('class', 'dn-vien-tp').attr('d', m.path).attr('vector-effect', 'non-scaling-stroke');
    m.lop.de.attr('transform', `translate(0,${DE_DAY})`).selectAll('path').data(vien ? [vien] : []).join('path')
      .attr('class', 'dn-de').attr('d', m.path).attr('vector-effect', 'non-scaling-stroke');
    m.nhanDs = xa.map((f) => {
      const b = m.path.bounds(f);
      const p = coDiem(f.properties) ? m.proj(diem(f.properties)) : m.path.centroid(f);
      return {ma: f.properties.ma, tenGis: f.properties.ten, x: p[0], y: p[1], w: b[1][0] - b[0][0], h: b[1][1] - b[0][1], b};
    });
    m.lop.nhan.selectAll('text').data(m.nhanDs, (d) => d.ma).join('text')
      .attr('class', 'dn-nhan-xa').attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
      .attr('x', (d) => d.x).attr('y', (d) => d.y);
  };

  const toMau = (m) => {
    const mk = DN.st.metric;
    m.lop.xa.selectAll('path')
      .style('fill', (f) => DN.mau(mk, f.properties.ma))
      .classed('dn-chon', (f) => f.properties.ma === DN.st.sel);
    m.lop.xa.selectAll('path.dn-chon').raise();
    const ff = phong(m);
    for (const d of m.nhanDs) {
      d.ten = DN.tenNgan(d.ma, d.tenGis);
      d.tw = doRong(d.ten, `${d.ma === DN.st.sel ? 700 : 600} 12px ${ff}`);
      d.toi = nenToi(DN.mau(mk, d.ma));
    }
    m.lop.nhan.selectAll('text').text((d) => d.ten).classed('dn-chon', (d) => d.ma === DN.st.sel).classed('dn-nhan-toi', (d) => d.toi);
    capNhatNhan(m);
  };

  DN.thuPhong = (kieu) => {
    const m = DN.banDo;
    if (!m || !m.proj) return;
    const W = m.el.clientWidth;
    const H = m.el.clientHeight;
    const tg = itDongTac() ? 0 : 450;
    if (kieu === 'in' || kieu === 'out') {
      const le = m.le || {l: 0, r: 0, t: 0, b: 0};
      m.svg.transition().duration(tg ? 250 : 0).call(m.zoom.scaleBy, kieu === 'in' ? 1.6 : 1 / 1.6, [le.l + (W - le.l - le.r) / 2, le.t + (H - le.t - le.b) / 2]);
      return;
    }
    let khung = null;
    if (kieu === 'bh') {
      const a = m.proj(KHU_BH[0]);
      const b = m.proj(KHU_BH[1]);
      khung = [[Math.min(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.max(a[1], b[1])]];
    } else if (kieu === 'dv') {
      const d = (m.nhanDs || []).find((n) => n.ma === DN.st.sel);
      if (!d) return;
      const cx = (d.b[0][0] + d.b[1][0]) / 2;
      const cy = (d.b[0][1] + d.b[1][1]) / 2;
      const r = Math.max(d.w, d.h) * 1.9;
      khung = [[cx - r, cy - r], [cx + r, cy + r]];
    }
    let t = d3.zoomIdentity;
    if (khung) {
      const [[x0, y0], [x1, y1]] = khung;
      const le = m.le || {l: 0, r: 0, t: 0, b: 0};
      const w = W - le.l - le.r;
      const h = H - le.t - le.b;
      const s = Math.max(1, Math.min(9, 0.94 / Math.max((x1 - x0) / w, (y1 - y0) / h)));
      t = d3.zoomIdentity.translate(le.l + w / 2, le.t + h / 2).scale(s).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    }
    m.svg.transition().duration(tg).call(m.zoom.transform, t);
  };

  dash.draw('ban_do', {
    mount(e) {
      const svg = d3.select(e).append('svg').attr('class', 'dn-svg').attr('role', 'img')
        .attr('aria-label', 'Bản đồ 95 xã, phường thành phố Đồng Nai, tô màu theo chỉ số đang chọn');
      /* Lớp các tỉnh lân cận mờ dần ra rìa, để bản đồ hòa vào nền của sân */
      const defs = svg.append('defs');
      const rg = defs.append('radialGradient').attr('id', 'dn-mo-nen-g');
      rg.append('stop').attr('offset', 0.6).attr('stop-color', '#fff').attr('stop-opacity', 1);
      rg.append('stop').attr('offset', 1).attr('stop-color', '#fff').attr('stop-opacity', 0);
      const mat = defs.append('mask').attr('id', 'dn-mo-nen').attr('maskUnits', 'userSpaceOnUse');
      const matO = mat.append('rect').attr('fill', 'url(#dn-mo-nen-g)');
      const goc = svg.append('g');
      const lop = {
        nen: goc.append('g').attr('class', 'dn-g-nen').attr('mask', 'url(#dn-mo-nen)'),
        nhanNen: goc.append('g').attr('class', 'dn-g-nhan-nen'),
        /* Đế: hình thành phố lặp lại bên dưới, lệch xuống vài điểm ảnh, cho bản đồ nổi lên như sa bàn */
        de: goc.append('g').attr('class', 'dn-g-de'),
        xa: goc.append('g').attr('class', 'dn-g-xa'),
        vien: goc.append('g').attr('class', 'dn-g-vien'),
        nhan: goc.append('g').attr('class', 'dn-g-nhan'),
      };
      const tip = d3.select(e).append('div').attr('class', 'dn-tip').attr('hidden', '');
      const tb = d3.select(e).append('p').attr('class', 'dn-map-msg').attr('hidden', '');
      const nhac = d3.select(e).append('p').attr('class', 'dn-map-nhac').attr('aria-hidden', 'true')
        .text(`Giữ ${/Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘' : 'Ctrl'} và lăn chuột để phóng to bản đồ`);
      const m = {el: e, svg, goc, lop, tip, tb, k: 1, kich: '', dl: null, proj: null, path: null, nhanDs: [], le: {l: 0, r: 0, t: 0, b: 0}, mat: [mat, matO]};
      m.zoom = d3.zoom().scaleExtent([1, 16])
        .filter((ev) => (ev.type === 'wheel' ? (ev.ctrlKey || ev.metaKey) : !ev.button) && ev.type !== 'dblclick')
        .on('zoom', (ev) => {
          goc.attr('transform', ev.transform); m.t = ev.transform; m.k = ev.transform.k;
          lop.de.attr('transform', `translate(0,${DE_DAY / m.k})`);
          /* Con lăn, kéo có thể bắn nhiều lần trong một khung hình: nhãn chỉ tính lại một lần mỗi khung */
          if (!m.henNhan) m.henNhan = requestAnimationFrame(() => { m.henNhan = 0; capNhatNhan(m); });
        });
      svg.call(m.zoom);
      svg.on('pointerleave', () => anTip(m));
      /* Lăn chuột không giữ Ctrl thì trang cuộn như thường; lăn liên tiếp trên bản đồ mới hiện lời nhắc */
      let lan = 0;
      let henLan = 0;
      let henNhac = 0;
      e.addEventListener('wheel', (ev) => {
        if (ev.ctrlKey || ev.metaKey) { nhac.classed('hien', false); return; }
        lan += 1;
        clearTimeout(henLan);
        henLan = setTimeout(() => { lan = 0; }, 400);
        if (lan < 3) return;
        nhac.classed('hien', true);
        clearTimeout(henNhac);
        henNhac = setTimeout(() => nhac.classed('hien', false), 1300);
      }, {passive: true});
      if ('ResizeObserver' in window) {
        let hen = 0;
        m.ro = new ResizeObserver(() => { clearTimeout(hen); hen = setTimeout(() => dash.draw('ban_do'), 140); });
        m.ro.observe(e);
      }
      DN.banDo = m;
      /* Đổi giao diện sáng, tối: màu tô đổi theo biến CSS, chọn lại màu chữ nhãn */
      m.mo = new MutationObserver(() => { if (m.proj) toMau(m); });
      m.mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
      return m;
    },
    update(e, m) {
      const bd = dash.data('ban_do');
      e.classList.toggle('dash-skeleton', bd.status === 'loading');
      if (bd.status !== 'ok' || !Array.isArray(bd.data) || !bd.data.length) {
        m.tb.attr('hidden', bd.status === 'error' ? null : '').text('Không tải được lớp bản đồ xã, phường.');
        return;
      }
      m.tb.attr('hidden', '');
      const W = e.clientWidth;
      const H = e.clientHeight;
      if (!W || !H) return;
      const le = leChe(e);
      const kich = `${W}x${H}:${le.l},${le.r},${le.t},${le.b}`;
      if (m.kich !== kich || m.dl !== bd.data) {
        veHinh(m, bd.data, W, H, le);
        m.kich = kich;
        m.dl = bd.data;
      }
      toMau(m);
    },
    unmount(e, m) {
      m.svg.on('.zoom', null);
      if (m.ro) m.ro.disconnect();
      if (m.mo) m.mo.disconnect();
      if (DN.banDo === m) DN.banDo = null;
    },
  });

  dash.draw('chu_giai', (e) => {
    const mk = DN.st.metric;
    const M = DN.M[mk];
    const ctCu = e.querySelector('.dn-lg-ct');
    const dangMo = !!(ctCu && ctCu.open && ctCu.dataset.mk === mk);
    e.replaceChildren();
    let tieuDe = M.ten;
    if (mk === 'noi_dung') {
      const tc = dash.data('tieu_chi');
      const t = tc.status === 'ok' ? tc.data.find((r) => r.ma_nd === DN.st.nd) : null;
      tieuDe = t ? `Nội dung ${t.stt}: ${t.noi_dung}` : `Nội dung ${DN.st.nd}`;
    } else if (mk === 'tiep_nhan') {
      tieuDe = `${M.ten}: tháng ${DN.st.thang}`;
    }
    e.append(el('p', 'dn-lg-t', tieuDe));
    const s = DN.trangThai(DN.nguonCan(mk));
    if (s !== 'ok') {
      e.append(el('p', 'dn-lg-n', s === 'error' ? 'Không tải được số liệu để tô màu.' : 'Đang tải số liệu…'));
      return;
    }
    const dv = dash.data('don_vi').data;
    const dem = new Map(M.lop.map((c) => [c, 0]));
    for (const r of dv) {
      const c = DN.lop(mk, DN.giaTri(mk, r.ma));
      if (c) dem.set(c, dem.get(c) + 1);
    }
    const ul = el('ul', 'dn-lg');
    for (const c of M.lop) {
      if (c.l === 'Không áp dụng' && !dem.get(c)) continue;
      const li = el('li');
      const o = el('span', 'dn-lg-o');
      o.style.background = c.c;
      li.append(o, el('span', 'dn-lg-l', c.l), el('span', 'dn-lg-s', `${DN.f0(dem.get(c))}`));
      ul.append(li);
    }
    const ct = el('details', 'dn-lg-ct');
    ct.dataset.mk = mk;
    ct.open = dangMo;
    ct.append(el('summary', null, 'Cách tính'), el('p', 'dn-lg-n', M.ghi));
    e.append(ul, ct);
  });

  /* Ô tìm đảng bộ: gõ tên hoặc mã (không cần dấu), chọn bằng phím mũi tên và Enter; phím "/" đưa con trỏ vào ô */
  const boDau = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const TEN_NHOM = {'Nhóm 1': 'Đảng bộ phường', 'Nhóm 2': 'Đảng bộ xã', 'Nhóm 3': 'Công an, Quân sự', 'Nhóm 4': 'Khối thành phố'};
  const svgTim = () => {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '11'); c.setAttribute('cy', '11'); c.setAttribute('r', '6.5');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M16 16l4.5 4.5');
    s.append(c, p);
    return s;
  };
  dash.draw('tim_dv', {
    mount(e) {
      const o = el('div', 'tim-o');
      const inp = el('input');
      inp.type = 'search';
      inp.id = 'tim-dv-o';
      inp.placeholder = 'Tìm đảng bộ theo tên hoặc mã';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.setAttribute('role', 'combobox');
      inp.setAttribute('aria-label', 'Tìm đảng bộ theo tên hoặc mã');
      inp.setAttribute('aria-autocomplete', 'list');
      inp.setAttribute('aria-expanded', 'false');
      inp.setAttribute('aria-controls', 'tim-dv-ds');
      const phim = el('kbd', 'tim-phim', '/');
      phim.title = 'Bấm phím / để tìm';
      o.append(svgTim(), inp, phim);
      const ds = el('ul', 'tim-ds');
      ds.id = 'tim-dv-ds';
      ds.setAttribute('role', 'listbox');
      ds.setAttribute('aria-label', 'Đảng bộ');
      ds.hidden = true;
      e.append(o, ds);
      const st = {inp, ds, rows: [], muc: [], i: -1};
      const dong = () => { ds.hidden = true; st.i = -1; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
      const danh = (i) => {
        st.i = i;
        st.muc.forEach((li, j) => li.setAttribute('aria-selected', j === i ? 'true' : 'false'));
        const li = st.muc[i];
        if (li) { inp.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({block: 'nearest'}); } else inp.removeAttribute('aria-activedescendant');
      };
      const chon = (ma) => { inp.value = ''; dong(); inp.blur(); DN.chon(ma, true); };
      const ve = () => {
        const q = boDau(inp.value.trim());
        const mk = DN.st.metric;
        const loc = st.rows.filter((r) => !q || r.khoa.includes(q));
        ds.replaceChildren();
        st.muc = [];
        if (!st.rows.length) ds.append(el('li', 'tim-rong', 'Đang tải danh sách đảng bộ…'));
        else if (!loc.length) ds.append(el('li', 'tim-rong', `Không có đảng bộ nào khớp “${inp.value.trim()}”.`));
        let nhom = null;
        for (const r of loc) {
          if (r.nhom !== nhom) {
            nhom = r.nhom;
            const g = el('li', 'tim-nhom', TEN_NHOM[nhom] || nhom || 'Khác');
            g.setAttribute('role', 'presentation');
            ds.append(g);
          }
          const li = el('li', 'tim-mc');
          li.id = `tim-dv-${r.ma}`;
          li.setAttribute('role', 'option');
          li.setAttribute('aria-selected', 'false');
          const mau = el('span', 'tim-mau');
          mau.style.setProperty('--o', DN.mau(mk, r.ma));
          li.append(mau, el('span', 'tim-ten', r.ten), el('span', 'tim-ma', r.ma));
          li.addEventListener('pointerdown', (ev) => ev.preventDefault());
          li.addEventListener('click', () => chon(r.ma));
          ds.append(li);
          st.muc.push(li);
        }
        ds.hidden = false;
        inp.setAttribute('aria-expanded', 'true');
        danh(q && st.muc.length ? 0 : -1);
      };
      st.ve = ve;
      inp.addEventListener('focus', ve);
      inp.addEventListener('input', ve);
      inp.addEventListener('blur', () => setTimeout(dong, 0));
      inp.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          if (ds.hidden) { ve(); return; }
          const n = st.muc.length;
          if (n) danh(ev.key === 'ArrowDown' ? (st.i + 1) % n : (st.i - 1 + n) % n);
        } else if (ev.key === 'Enter') {
          const li = st.muc[st.i] || (st.muc.length === 1 ? st.muc[0] : null);
          if (li) { ev.preventDefault(); chon(li.id.replace('tim-dv-', '')); }
        } else if (ev.key === 'Escape') {
          ev.stopPropagation();
          if (inp.value) { inp.value = ''; ve(); } else inp.blur();
        }
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        const a = document.activeElement;
        if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
        if (document.documentElement.classList.contains('co-sheet') || document.documentElement.classList.contains('dn-khoa-cuon')) return;
        if (!inp.offsetParent) return;
        ev.preventDefault();
        inp.focus();
      });
      return st;
    },
    update(e, st) {
      const d = dash.data('don_vi');
      st.rows = d.status === 'ok' ? d.data.map((r) => ({ma: r.ma, nhom: r.nhom, ten: DN.tenDv(r.ten), khoa: `${boDau(DN.tenDv(r.ten))} ${boDau(r.ma)}`})) : [];
      st.inp.disabled = d.status === 'error';
      if (!st.ds.hidden && document.activeElement === st.inp) st.ve();
    },
  });

  dash.draw('chon_nd', (sel) => {
    const d = dash.data('tieu_chi');
    const ds = d.status === 'ok' ? d.data.filter((r) => r.loai_hinh === '1A') : [];
    sel.replaceChildren(...(ds.length ? ds.map((r) => new Option(`${r.stt}. ${r.noi_dung}`, r.ma_nd)) : [new Option(d.status === 'error' ? 'Không tải được danh mục' : 'Đang tải danh mục…', '')]));
    if (ds.length) sel.value = DN.st.nd;
    sel.onchange = () => { if (sel.value) { DN.st.nd = sel.value; DN.ve('ban_do', 'chu_giai', 'khoi', 'nd_bang', 'nd_tieu_de', 'nd_muc', 'nd_nhan_xet', 'nd_dv_bang'); } };
  });

  const theDong = (dl, nhan, giaTri, phu, mark) => {
    const w = el('div', 'dn-dl-r');
    const dd = el('dd');
    const b = el('b', null, giaTri);
    if (mark) { b.dataset.source = 'don_vi'; b.dataset.field = mark.f; b.dataset.where = `ma=${mark.ma}`; }
    dd.append(b);
    if (phu) dd.append(el('small', null, ` ${phu}`));
    w.append(el('dt', null, nhan), dd);
    dl.append(w);
  };

  const thanhMuc = (r) => {
    const box = el('div', 'dn-bar');
    const tong = (+r.so_nd || 0) || 1;
    const phan = [['v', r.so_v, 'Vượt'], ['d', r.so_d, 'Đạt'], ['kd', r.so_kd, 'Không đạt'], ['0', Math.max(0, (+r.so_nd || 0) - r.so_co_muc), 'Chưa có mức']];
    for (const [k, n] of phan) {
      if (!n) continue;
      const s = el('span', `dn-bar-${k}`);
      s.style.width = `${(n / tong) * 100}%`;
      box.append(s);
    }
    const chu = el('p', 'dn-bar-chu');
    phan.forEach(([k, n, l], i) => {
      if (i) chu.append(', ');
      chu.append(el('span', `dn-dot dn-dot-${k}`), `${l} `, el('b', null, DN.f0(n || 0)));
    });
    return [box, chu];
  };

  dash.draw('the_dv', (e) => {
    const d = dash.data('don_vi');
    e.replaceChildren();
    if (d.status !== 'ok') { e.classList.toggle('dash-skeleton', d.status === 'loading'); if (d.status === 'error') e.append(el('p', 'dn-loi', 'Không tải được số liệu đơn vị.')); return; }
    e.classList.remove('dash-skeleton');
    const r = DN.st.sel ? DN.theoMa(d.data).get(DN.st.sel) : null;
    if (!r) {
      e.append(el('p', 'dn-card-t', 'Chọn một xã, phường trên bản đồ, trong danh sách hoặc một khối bên dưới để xem chi tiết.'));
      const can = d.data.filter((x) => (x.so_canh_bao || 0) > 0 || x.xu_huong === 'Không hoàn thành nhiệm vụ')
        .sort((a, b) => (b.so_canh_bao || 0) - (a.so_canh_bao || 0) || String(a.ma).localeCompare(String(b.ma))).slice(0, 6);
      e.append(el('h3', 'dn-h3', 'Đơn vị cần quan tâm'));
      if (!can.length) { e.append(el('p', 'dn-mo', 'Chưa có đơn vị nào có cảnh báo hoặc xu hướng không hoàn thành nhiệm vụ.')); return; }
      const ul = el('ul', 'dn-ds');
      for (const x of can) {
        const li = el('li');
        const btn = el('button', 'dn-link', `${x.ma} – ${DN.tenDv(x.ten)}`);
        btn.type = 'button';
        btn.addEventListener('click', () => DN.chon(x.ma, true));
        const n = el('span', 'dn-mo', `${DN.f0(x.so_canh_bao || 0)} cảnh báo, ${x.xu_huong}`);
        li.append(btn, n);
        ul.append(li);
      }
      e.append(ul);
      return;
    }
    const h = el('h3', 'dn-card-h');
    h.append(el('span', null, DN.tenDv(r.ten)), el('span', 'dn-tag', `${r.ma}${r.nhom ? `, ${r.nhom}` : ''}`));
    e.append(h);
    const bd = dash.data('ban_do');
    const f = bd.status === 'ok' && Array.isArray(bd.data) ? bd.data.find((x) => x && x.ma === r.ma) : null;
    if (f && f.truoc_sap_xep) e.append(el('p', 'dn-mo', DN.goc(f.truoc_sap_xep)));
    const dl = el('dl', 'dn-dl');
    theDong(dl, 'Điểm tạm tính', DN.so(r.diem), DN.coSo(r.hang_ss) ? `hạng ${DN.f0(r.hang_ss)}/${DN.f0(r.n_ss_diem)} trong ${r.cum ? 'cụm' : r.nhom}` : 'chưa xếp hạng', {f: 'diem', ma: r.ma});
    theDong(dl, 'Xu hướng xếp loại', r.xu_huong, '(tạm tính)', {f: 'xu_huong', ma: r.ma});
    theDong(dl, 'Đạt “Đạt” trở lên', DN.coSo(r.ty_le_dat) ? `${DN.so(r.ty_le_dat)}%` : '—', `trên ${DN.f0(r.so_co_muc)} nội dung đã có mức`, {f: 'ty_le_dat', ma: r.ma});
    theDong(dl, 'Có số liệu', DN.f0(r.so_co_dl || 0), `/${DN.so(r.so_nd, DN.f0)} nội dung, kỳ gần nhất ${DN.ky(r.ky_moi_nhat)}`, {f: 'so_co_dl', ma: r.ma});
    theDong(dl, 'Cảnh báo', DN.f0(r.so_canh_bao || 0), `trong đó chậm tiến độ ${DN.f0(r.so_cham || 0)}`, {f: 'so_canh_bao', ma: r.ma});
    e.append(dl, ...thanhMuc(r));
    const xl = el('p', 'dn-mo');
    xl.append('Xếp loại dự báo theo Bộ tiêu chí (khi đủ mức các nội dung): ');
    const b = el('b', null, r.xep_loai_du_bao || '—');
    b.dataset.source = 'don_vi';
    b.dataset.field = 'xep_loai_du_bao';
    b.dataset.where = `ma=${r.ma}`;
    xl.append(b);
    e.append(xl);
    const nut = el('div', 'dn-row');
    const x1 = el('button', 'dn-btn', `Xem ${DN.so(r.so_nd, DN.f0)} nội dung`);
    x1.type = 'button';
    x1.addEventListener('click', () => { const s = document.getElementById('chi-tiet'); if (s && s.scrollIntoView) s.scrollIntoView({behavior: itDongTac() ? 'auto' : 'smooth', block: 'start'}); });
    const x2 = el('button', 'dn-btn dn-btn-2', 'Bỏ chọn');
    x2.type = 'button';
    x2.addEventListener('click', () => DN.chon(null));
    nut.append(x1, x2);
    if (DN.coDiaBan(r.ma)) {
      const x3 = el('button', 'dn-btn dn-btn-2', 'Phóng tới địa bàn');
      x3.type = 'button';
      x3.addEventListener('click', () => DN.thuPhong('dv'));
      nut.append(x3);
    }
    e.append(nut);
  });

  dash.draw('khoi', (e) => {
    const d = dash.data('don_vi');
    e.replaceChildren();
    if (d.status !== 'ok') { e.classList.toggle('dash-skeleton', d.status === 'loading'); return; }
    e.classList.remove('dash-skeleton');
    const mk = DN.st.metric;
    for (const r of d.data.filter((x) => !DN.coDiaBan(x.ma))) {
      const v = DN.giaTri(mk, r.ma);
      const b = el('button', 'dn-khoi-o');
      b.type = 'button';
      b.style.setProperty('--o', DN.mau(mk, r.ma));
      b.setAttribute('aria-pressed', DN.st.sel === r.ma ? 'true' : 'false');
      b.title = `${DN.tenDv(r.ten)} (${r.ma}): ${DN.chu(mk, v)}`;
      b.setAttribute('aria-label', b.title);
      b.append(el('span', 'dn-khoi-t', DN.tenNgan(r.ma)));
      b.addEventListener('click', () => DN.chon(r.ma));
      e.append(b);
    }
  });

  /* Điều khiển ngoài bản vẽ: chỉ nghe sự kiện, đặt value, hidden */
  const chiSo = document.querySelectorAll('#chon-chi-so');
  const hienDk = () => {
    document.querySelectorAll('#ctl-noi-dung').forEach((x) => { x.hidden = DN.st.metric !== 'noi_dung'; });
    document.querySelectorAll('#ctl-thang').forEach((x) => { x.hidden = DN.st.metric !== 'tiep_nhan'; });
  };
  chiSo.forEach((s) => {
    s.value = DN.st.metric;
    s.addEventListener('change', () => { DN.st.metric = s.value; hienDk(); DN.ve('ban_do', 'chu_giai', 'khoi', 'chon_nd'); });
  });
  document.querySelectorAll('#chon-thang').forEach((s) => {
    s.value = String(DN.st.thang);
    s.addEventListener('change', () => { DN.st.thang = +s.value || DN.st.thang; DN.ve('ban_do', 'chu_giai', 'khoi'); });
  });
  hienDk();
  document.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => DN.thuPhong(b.dataset.zoom)));
}
