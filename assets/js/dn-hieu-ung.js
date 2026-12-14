/* Khung phóng to các ô tổng quan; điều hướng và chuyển động khác ở dn-giao-dien.js */
(function () {
  const DN = window.DN;
  const APP = window.DN_APP;
  const giamDong = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  const $ = (s, g) => (g || document).querySelector(s);
  const $$ = (s, g) => [...(g || document).querySelectorAll(s)];
  const goc = document.documentElement;

  /* ---------- Bản vẽ trong khung phóng to: đơn vị có số liệu theo nhóm ---------- */
  const TEN_DAI = {'Nhóm 1': 'Nhóm 1 – Đảng bộ phường', 'Nhóm 2': 'Nhóm 2 – Đảng bộ xã', 'Nhóm 3': 'Nhóm 3 – Công an, Quân sự', 'Nhóm 4': 'Nhóm 4 – Khối thành phố'};
  const TEN_GON = {'Nhóm 1': 'Đảng bộ phường', 'Nhóm 2': 'Đảng bộ xã', 'Nhóm 3': 'Công an, Quân sự', 'Nhóm 4': 'Khối thành phố'};
  dash.draw('phu_nhom', (e) => {
    const TEN_NHOM = e.dataset.gon ? TEN_GON : TEN_DAI;
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const g = new Map();
    for (const r of d.data) { const k = r.nhom || 'Khác'; if (!g.has(k)) g.set(k, [0, 0]); const v = g.get(k); v[0] += (r.so_co_dl || 0) > 0 ? 1 : 0; v[1] += 1; }
    const box = document.createElement('div');
    box.className = 'dn-lv dn-lv-to';
    for (const [k, [co, tong]] of g) {
      const row = document.createElement('div');
      row.className = 'dn-lv-r';
      const t = document.createElement('span'); t.className = 'dn-lv-t'; t.textContent = TEN_NHOM[k] || k;
      const bar = document.createElement('div'); bar.className = 'dn-seg';
      bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `${TEN_NHOM[k] || k}: ${co} trên ${tong} đảng bộ đã có số liệu`);
      if (co) { const a = document.createElement('span'); a.style.flex = `${co} 1 0`; a.style.background = 'var(--c1)'; bar.append(a); }
      if (tong - co) { const b = document.createElement('span'); b.style.flex = `${tong - co} 1 0`; b.style.background = 'var(--dn-track)'; bar.append(b); }
      const s = document.createElement('span'); s.className = 'dn-lv-s'; s.textContent = `${co}/${tong}`;
      row.append(t, bar, s);
      box.append(row);
    }
    e.append(box);
  });

  /* ---------- Đổi phần thì đóng khung phóng to (thanh trượt, hiệu ứng đổi phần do dn-giao-dien.js lo) ---------- */
  const moTabGoc = DN.moTab;
  DN.moTab = (id) => {
    if (phong.mo) dongPhong(true);
    moTabGoc(id);
  };

  /* ---------- Phóng to ô tổng quan ---------- */
  const lop = $('#dn-phong');
  const the = $('.dn-phong-the', lop);
  const nen = $('.dn-phong-nen', lop);
  const phong = {mo: null};
  const TIEU_DE = {
    'o-du-lieu': ['Tổng quan', 'Đảng bộ đã có số liệu theo nhóm'],
    'o-muc': ['Tổng quan', 'Mức đạt của các nội dung'],
    'o-xep-loai': ['Tổng quan', 'Xu hướng xếp loại và điểm từng đảng bộ'],
    'o-bao-cao': ['Tổng quan', 'Báo cáo theo từng tháng'],
  };
  const moPhong = (tile) => {
    if (!lop || phong.mo) return;
    const k = tile.id;
    phong.mo = tile;
    $$('[data-phong]', lop).forEach((x) => { x.hidden = x.dataset.phong !== k; });
    $('#dn-phong-k').textContent = TIEU_DE[k][0];
    $('#dn-phong-t').textContent = TIEU_DE[k][1];
    lop.hidden = false;
    lop.setAttribute('aria-hidden', 'false');
    goc.classList.add('dn-khoa-cuon');
    tile.classList.add('dn-tile-dang-mo');
    const noi = $('.dn-phong-noi', lop);
    if (!giamDong()) { noi.classList.remove('lan-dau'); void noi.offsetWidth; noi.classList.add('lan-dau'); clearTimeout(noi.__t); noi.__t = setTimeout(() => noi.classList.remove('lan-dau'), 1800); }
    if (!giamDong()) {
      const a = tile.getBoundingClientRect();
      const b = the.getBoundingClientRect();
      the.animate([
        {transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`, borderRadius: '18px', opacity: 0.7},
        {transform: 'none', borderRadius: '26px', opacity: 1},
      ], {duration: 620, easing: EASE, fill: 'none'});
      $('.dn-phong-noi', lop).animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 360, delay: 220, easing: EASE, fill: 'backwards'});
      nen.animate([{opacity: 0}, {opacity: 1}], {duration: 320, easing: 'ease-out'});
    }
    setTimeout(() => { const x = $('.dn-phong-x', lop); if (x) x.focus({preventScroll: true}); }, 60);
  };
  const dongPhong = (nhanh) => {
    const tile = phong.mo;
    if (!tile) return;
    phong.mo = null;
    const xong = () => {
      lop.hidden = true;
      lop.setAttribute('aria-hidden', 'true');
      $$('[data-phong]', lop).forEach((x) => { x.hidden = true; });
      goc.classList.remove('dn-khoa-cuon');
      tile.classList.remove('dn-tile-dang-mo');
      if (!nhanh) tile.focus({preventScroll: true});
    };
    if (nhanh || giamDong()) { xong(); return; }
    const a = tile.getBoundingClientRect();
    const b = the.getBoundingClientRect();
    nen.animate([{opacity: 1}, {opacity: 0}], {duration: 300, easing: 'ease-in', fill: 'forwards'});
    $('.dn-phong-noi', lop).animate([{opacity: 1}, {opacity: 0}], {duration: 160, fill: 'forwards'});
    const an = the.animate([
      {transform: 'none', opacity: 1},
      {transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`, borderRadius: '18px', opacity: 0.4},
    ], {duration: 420, easing: EASE, fill: 'forwards'});
    an.onfinish = () => { xong(); the.getAnimations().forEach((x) => x.cancel()); nen.getAnimations().forEach((x) => x.cancel()); $('.dn-phong-noi', lop).getAnimations().forEach((x) => x.cancel()); };
  };
  if (lop) {
    $$('[data-dong]', lop).forEach((x) => x.addEventListener('click', () => dongPhong(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && phong.mo) dongPhong(false); });
    $$('[data-mo-tab]', lop).forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.moTab;
      const cs = b.dataset.chiSo;
      dongPhong(true);
      if (cs) {
        DN.st.metric = cs;
        $$('#chon-chi-so').forEach((s) => { s.value = cs; s.dispatchEvent(new Event('change')); });
      }
      DN.moTab(t);
      window.scrollTo(0, 0);
    }));
  }
  $$('.dn-tile[data-phong-o]').forEach((t) => {
    t.addEventListener('click', (e) => { if (!e.target.closest('a, button:not(.dn-tile-mo)')) moPhong(t); });
    t.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === t) { e.preventDefault(); moPhong(t); } });
  });

  /* Chọn một nội dung từ khung phóng to: đóng khung rồi mở thẻ chi tiết nội dung */
  if (DN.chonNd) {
    const chonNdGoc = DN.chonNd;
    DN.chonNd = (ma, cuon) => {
      if (phong.mo) dongPhong(true);
      chonNdGoc(ma, cuon);
    };
  }


  /* ---------- Đốm sáng nhẹ chạy theo con trỏ trên các ô tổng quan (ô bấm được) ----------
     Một đốm sáng chung phủ lên thẻ đang rê chuột và chỉ dời bằng transform. Cách cũ đặt biến --mx, --my cho cả thẻ,
     nên mỗi khung hình trình duyệt phải tính lại kiểu chữ và vẽ lại toàn bộ nội dung thẻ (bảng, bảng màu hàng nghìn ô).
     Gom về một lần mỗi khung hình; bỏ khung bản đồ (vùng lớn, đã có chú thích nổi). */
  if (!window.matchMedia || window.matchMedia('(hover: hover)').matches) {
    const khung = document.createElement('div');
    khung.className = 'dn-sang-khung';
    khung.setAttribute('aria-hidden', 'true');
    const dom = document.createElement('div');
    dom.className = 'dn-sang';
    khung.append(dom);
    document.body.append(khung);
    let the = null;
    let hop = '';
    let henSang = 0;
    let cuoi = null;
    /* Tắt thì mờ dần rồi thu khung về 0, để khung nằm lại chỗ cũ không làm trang rộng ra khi bố cục đổi */
    let henTat = 0;
    const thuGon = () => { khung.style.cssText = ''; hop = ''; };
    const tat = () => {
      if (!the) return;
      the = null;
      khung.classList.remove('bat');
      clearTimeout(henTat);
      henTat = setTimeout(() => { if (!the) thuGon(); }, 400);
    };
    window.addEventListener('resize', () => { tat(); thuGon(); });
    const capNhat = () => {
      henSang = 0;
      const t = cuoi.target && cuoi.target.closest && cuoi.target.closest('.dn-tile');
      if (!t || t.closest('#dn-phong, .app-sheet, .app-cua')) { tat(); return; }
      const r = t.getBoundingClientRect();
      const x = window.scrollX + r.left;
      const y = window.scrollY + r.top;
      const h = `${x}|${y}|${r.width}|${r.height}`;
      if (h !== hop) {
        hop = h;
        khung.style.cssText = `left:${x}px;top:${y}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(t).borderRadius}`;
        /* Thẻ còn đang nhấc lên hay đổi cỡ: bám theo ở khung hình sau cho tới khi đứng yên */
        henSang = requestAnimationFrame(capNhat);
      }
      dom.style.transform = `translate(${cuoi.clientX - r.left}px, ${cuoi.clientY - r.top}px)`;
      if (the !== t) { the = t; khung.classList.add('bat'); }
    };
    document.addEventListener('pointermove', (e) => {
      cuoi = e;
      if (!henSang) henSang = requestAnimationFrame(capNhat);
    }, {passive: true});
    document.documentElement.addEventListener('mouseleave', tat);
    window.addEventListener('blur', tat);
  }

})();
