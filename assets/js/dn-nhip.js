/* Nhịp chuyển động theo tinh thần trang mẫu: màn mở đầu kéo rèm, chữ trồi lên theo từng từ, chữ cuộn khi rê chuột,
   ô lớn dần từ góc, khối trồi lên khi cuộn tới, số cuộn kiểu đồng hồ cơ, đồng hồ giờ Việt Nam,
   chuyển phần và đổi màu bằng View Transitions (trình duyệt chưa hỗ trợ thì đổi ngay, không lỗi).
   Chỉ chạy khi thiết bị cho phép chuyển động (lớp .nhip do dn-dau.js gắn). */
(function () {
  const DN = window.DN || (window.DN = {});
  const APP = window.DN_APP;
  const goc = document.documentElement;
  const $ = (s, g) => (g || document).querySelector(s);
  const $$ = (s, g) => [...(g || document).querySelectorAll(s)];
  const giam = () => !goc.classList.contains('nhip') || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const coVT = () => typeof document.startViewTransition === 'function' && !giam() && document.visibilityState === 'visible';
  const nhip = DN.nhip = {dangVT: false};
  const span = (cls, text) => { const e = document.createElement('span'); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const chay = (f) => { try { f(); } catch (e) { console.error(e); } };

  /* ---------- Tách chữ theo cụm ký tự, giữ nguyên dấu tiếng Việt ---------- */
  const SEG = window.Intl && Intl.Segmenter ? new Intl.Segmenter('vi', {granularity: 'grapheme'}) : null;
  const kyTu = (s) => (SEG ? [...SEG.segment(s)].map((x) => x.segment) : Array.from(s.normalize('NFC')));

  /* Chữ cuộn khi rê chuột: hai lớp chữ giống nhau, lớp trên trượt lên, lớp dưới trồi vào, lệch nhịp từng ký tự */
  const lanChu = (el) => {
    if (!el || el.classList.contains('cl') || el.children.length) return;
    const chu = el.textContent.replace(/\s+/g, ' ').trim();
    if (chu.length < 2) return;
    const dong = (lop) => {
      const d = span(`cl-dong ${lop}`);
      d.setAttribute('aria-hidden', 'true');
      kyTu(chu).forEach((c, i) => {
        const m = span('cl-m');
        const k = span('cl-c', c === ' ' ? ' ' : c);
        k.style.setProperty('--i', i);
        m.append(k);
        d.append(m);
      });
      return d;
    };
    el.replaceChildren(dong('cl-a'), dong('cl-b'), span('cl-sr', chu));
    el.classList.add('cl');
  };
  const bocNut = (b) => {
    if (!b) return;
    if (!b.children.length) {
      const t = b.textContent.replace(/\s+/g, ' ').trim();
      if (t.length < 2) return;
      const s = span('', t);
      b.replaceChildren(s);
      lanChu(s);
      return;
    }
    $$(':scope > span', b).forEach((s) => { if (!s.children.length && !s.classList.contains('cl-sr')) lanChu(s); });
  };

  /* Chữ trồi lên theo từng từ (giữ nguyên các thẻ con như số liệu năm) */
  const tachTu = (el) => {
    if (!el || el.classList.contains('da-tach')) return el;
    let i = 0;
    const boc = (node) => {
      const m = span('cl-lo');
      const n = span('cl-lo-in');
      n.style.setProperty('--i', i++);
      n.append(node);
      m.append(n);
      return m;
    };
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          frag.append(/^\s+$/.test(p) ? document.createTextNode(' ') : boc(document.createTextNode(p)));
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        const cho = document.createComment('');
        n.replaceWith(cho);
        cho.replaceWith(boc(n));
      }
    });
    el.classList.add('da-tach');
    return el;
  };
  const hienTu = (el, tre) => {
    if (!el) return;
    tachTu(el);
    el.style.setProperty('--tre', `${tre || 0}ms`);
    if (giam()) { el.classList.add('da-lo'); return; }
    el.classList.add('cl-tat');
    el.classList.remove('da-lo');
    void el.offsetWidth;
    el.classList.remove('cl-tat');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('da-lo')));
  };
  nhip.lanChu = lanChu;
  nhip.hienTu = hienTu;

  /* ---------- Số cuộn kiểu đồng hồ cơ ---------- */
  const cotSo = (c, tuKhong, k) => {
    const col = span('od-c');
    const dai = span('od-dai');
    for (let d = 0; d <= 9; d++) dai.append(span('', String(d)));
    dai.style.setProperty('--d', tuKhong ? 0 : c);
    dai.style.setProperty('--k', k);
    col.append(dai);
    return [col, dai];
  };
  nhip.cuonSo = (el) => {
    if (!el || giam()) return;
    const chu = el.textContent.trim();
    if (!/^\d[\d.,]*$/.test(chu) || chu.length > 9) return;
    const box = span('od');
    box.setAttribute('aria-hidden', 'true');
    const cot = [];
    let k = 0;
    for (const c of chu) {
      if (/\d/.test(c)) { const [col, dai] = cotSo(c, true, k++); box.append(col); cot.push([dai, c]); } else box.append(span('od-t', c));
    }
    el.replaceChildren(box, span('cl-sr', chu));
    requestAnimationFrame(() => requestAnimationFrame(() => cot.forEach(([dai, c]) => dai.style.setProperty('--d', c))));
    clearTimeout(el.__od);
    el.__od = setTimeout(() => { if (el.contains(box)) el.textContent = chu; }, 1350 + k * 70 + 250);
  };

  /* ---------- Đồng hồ giờ Việt Nam (trang trí, đọc màn hình bỏ qua) ---------- */
  const datDongHo = () => {
    const o = $('#dn-gio-so');
    if (!o || o.dataset.chay) return;
    o.dataset.chay = '1';
    let fmt = null;
    try { fmt = new Intl.DateTimeFormat('vi-VN', {timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}); } catch (e) { fmt = null; }
    const layGio = () => {
      if (!fmt) { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`; }
      const p = fmt.formatToParts(new Date());
      const lay = (t) => ((p.find((x) => x.type === t) || {}).value || '00').padStart(2, '0');
      return `${lay('hour')}${lay('minute')}`;
    };
    const g = layGio();
    const cols = [];
    const nhom = (s, k0) => { const box = span('od'); [...s].forEach((c, i) => { const [col, dai] = cotSo(c, !giam(), k0 + i); box.append(col); cols.push(dai); }); return box; };
    o.replaceChildren(nhom(g.slice(0, 2), 0), span('dn-gio-hai', ':'), nhom(g.slice(2), 2));
    const dat = () => { [...layGio()].forEach((c, i) => cols[i].style.setProperty('--d', c)); };
    requestAnimationFrame(() => requestAnimationFrame(dat));
    setInterval(dat, 10000);
  };

  /* ---------- Màn mở đầu: rèm đỏ kéo lên (mỗi phiên một lần) ---------- */
  const mm = $('#mm');
  const choSau = [];
  let xongMoMan = !(mm && goc.classList.contains('mm-chay'));
  const ketThucMoMan = () => {
    if (xongMoMan) return;
    xongMoMan = true;
    choSau.splice(0).forEach(chay);
  };
  nhip.sauMoMan = (f) => { if (xongMoMan) chay(f); else choSau.push(f); };
  if (!xongMoMan) {
    try { sessionStorage.setItem('dn_mm', '1'); } catch (e) { /* bỏ qua */ }
    const rem = $('.mm-nen', mm);
    const an = rem && rem.getAnimations ? rem.getAnimations()[0] : null;
    const daQua = an && an.currentTime != null ? Number(an.currentTime) : 0;
    setTimeout(ketThucMoMan, Math.max(0, 1450 - daQua - 40));
    const go = () => { if (mm.isConnected) mm.remove(); goc.classList.remove('mm-chay'); goc.classList.add('mm-bo'); ketThucMoMan(); };
    if (an && an.finished) an.finished.then(go, go);
    setTimeout(go, 3400);
  } else if (mm) mm.remove();

  /* ---------- Khối nội dung trồi lên khi cuộn tới ---------- */
  const quanSat = () => {
    const ds = $$('.dn-sec .dn-card, .dn-sec .dn-mapcard, .dn-sec > .dn-sl, .dn-sec > .dn-scroll, .dn-foot');
    if (giam() || !('IntersectionObserver' in window)) { ds.forEach((x) => x.classList.add('da-vao')); return; }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('da-vao'); io.unobserve(e.target); } });
    }, {rootMargin: '0px 0px -4% 0px', threshold: 0.03});
    ds.forEach((x) => io.observe(x));
  };

  /* ---------- Chuyển phần bằng View Transitions khi bấm thanh chọn phần ---------- */
  const daHienH2 = new Set();
  const hienH2 = (id) => {
    if (daHienH2.has(id)) return;
    daHienH2.add(id);
    const sec = document.getElementById(id);
    const h2 = sec && $('.dn-h2', sec);
    if (h2) hienTu(h2, 140);
  };
  let vtLanSau = false;
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('.dn-tabs [data-tab]')) { vtLanSau = true; setTimeout(() => { vtLanSau = false; }, 0); }
  }, true);
  let soVtPhan = 0;
  /* Giữ chiều cao vùng nội dung trong lúc đổi phần: phần mới được vẽ ở khung hình kế tiếp,
     nếu không giữ thì trang ngắn lại tức thời, vị trí cuộn bị kéo lên rồi nhảy lại */
  const giuChieuCao = (cu, moi) => {
    if (!cu || !moi) return () => {};
    /* Giữ chỗ ngay trong phần mới bằng chiều cao phần cũ (không đặt cho khung ngoài, vì khung là lưới sẽ giãn các hàng khác) */
    moi.style.minHeight = `${cu.offsetHeight}px`;
    /* Tắt neo cuộn của trình duyệt trong lúc đổi phần, để trang không tự nhảy */
    goc.style.overflowAnchor = 'none';
    let da = false;
    return () => { if (da) return; da = true; moi.style.minHeight = ''; goc.style.overflowAnchor = ''; };
  };
  const thaSau = (tha) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(tha, 120)));
  const moTabTruoc = DN.moTab;
  if (typeof moTabTruoc === 'function') {
    DN.moTab = (id) => {
      const cu = $('.dn-sec:not([hidden])');
      const moi = document.getElementById(id);
      const dungVT = vtLanSau && xongMoMan && coVT() && cu && moi && cu !== moi;
      vtLanSau = false;
      if (!dungVT) {
        const tha = cu && moi && cu !== moi ? giuChieuCao(cu, moi) : () => {};
        moTabTruoc(id);
        if (!giam()) hienH2(id);
        thaSau(tha);
        return;
      }
      soVtPhan++;
      nhip.dangVT = true;
      goc.classList.add('vt-phan');
      let tha = () => {};
      const xong = () => { tha(); if (--soVtPhan <= 0) { soVtPhan = 0; goc.classList.remove('vt-phan'); nhip.dangVT = false; } };
      try {
        const caoCu = cu.offsetHeight;
        document.startViewTransition(() => {
          tha = giuChieuCao({offsetHeight: caoCu}, moi);
          moTabTruoc(id);
          moi.classList.remove('vao');
          hienH2(id);
        }).finished.then(xong, xong);
      } catch (e) {
        xong();
        moTabTruoc(id);
      }
    };
  }

  /* ---------- Đổi màu: hòa sắc toàn trang ---------- */
  let soVtMau = 0;
  nhip.doiMau = (lam) => {
    if (!coVT() || soVtPhan) { lam(); return; }
    soVtMau++;
    goc.classList.add('vt-mau');
    const xong = () => { if (--soVtMau <= 0) { soVtMau = 0; goc.classList.remove('vt-mau'); } };
    try { document.startViewTransition(lam).finished.then(xong, xong); } catch (e) { xong(); lam(); }
  };

  /* ---------- Gắn hiệu ứng ---------- */
  $$('.dn-tabs .tab-dai, .dn-tabs .tab-ngan').forEach(lanChu);
  ['#app-lam-moi', '#app-dang-xuat', '#app-dang-nhap', '#app-giao-dien'].forEach((s) => bocNut($(s)));
  $$('.dn-btn, .dn-phong-cuoi .app-btn').forEach(bocNut);
  $$('.dn-tile-mo').forEach((m) => {
    const s = m.querySelector('svg');
    if (!s || m.querySelector('.mo-2')) return;
    s.classList.add('mo-1');
    const s2 = s.cloneNode(true);
    s2.classList.replace('mo-1', 'mo-2');
    m.append(s2);
  });

  /* Tiêu đề, dòng mở đầu được tách chữ ngay (đang ẩn dưới màn mở đầu), trồi lên khi rèm kéo */
  tachTu($('.dn-kicker-chu'));
  tachTu($('.dn-title'));
  const cuaThe = $('.app-cua-the h2');
  tachTu(cuaThe);
  nhip.sauMoMan(() => {
    hienTu($('.dn-kicker-chu'), 0);
    hienTu($('.dn-title'), 110);
    const head = $('.dn-head');
    if (head) head.classList.add('da-vao');
    const ten = $('.app-name');
    if (ten && !giam()) ten.classList.add('anh-kim');
    const cua = $('#app-cua');
    if (cua && !cua.hidden) hienTu(cuaThe, 320);
    quanSat();
    datDongHo();
    const sec = $('.dn-sec:not([hidden])');
    if (sec) hienH2(sec.id);
  });
  /* Cửa đăng nhập mở lại (đăng xuất, hết phiên): chữ tiêu đề trồi lên lại */
  const cua = $('#app-cua');
  if (cua) new MutationObserver(() => { if (!cua.hidden && xongMoMan) hienTu(cuaThe, 200); }).observe(cua, {attributes: true, attributeFilter: ['hidden']});
  if (APP && APP.khiXong) APP.khiXong(() => { const sec = $('.dn-sec:not([hidden])'); if (sec) hienH2(sec.id); });
})();
