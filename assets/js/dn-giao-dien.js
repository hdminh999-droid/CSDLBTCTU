/* Điều hướng: khung nổi (hồ sơ đơn vị, chi tiết nội dung), thanh chọn phần có vạch trượt, danh sách cần quan tâm, số liệu hiện lần đầu */
(function () {
  const DN = window.DN;
  const APP = window.DN_APP;
  const giam = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dienThoai = () => window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const goc = document.documentElement;

  /* ---------- Hiệu ứng lần đầu hiện (chỉ chạy một lần cho mỗi phần) ---------- */
  const lanDau = (node, ms) => {
    if (!node || giam()) return;
    node.classList.remove('lan-dau');
    void node.offsetWidth;
    node.classList.add('lan-dau');
    clearTimeout(node.__lanDau);
    node.__lanDau = setTimeout(() => node.classList.remove('lan-dau'), ms || 1800);
  };

  let daCoSoLieu = false;

  /* ---------- Thẻ trượt ---------- */
  let dangMo = null;
  let truocDo = null;
  const thucMo = (id) => {
    const sh = document.getElementById(id);
    if (!sh) return;
    if (dangMo && dangMo !== sh) thucDong(dangMo.id, true);
    if (dangMo === sh) { lanDau(sh.querySelector('.app-sheet-than'), 1400); sh.querySelector('.app-sheet-than').scrollTop = 0; return; }
    truocDo = document.activeElement;
    dangMo = sh;
    sh.hidden = false;
    goc.classList.add('co-sheet');
    requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('mo')));
    lanDau(sh.querySelector('.app-sheet-than'), 1400);
    sh.querySelector('.app-sheet-than').scrollTop = 0;
    setTimeout(() => { const x = sh.querySelector('.app-sheet-x'); if (x) x.focus({preventScroll: true}); }, 60);
  };
  const thucDong = (id, ngay) => {
    const sh = document.getElementById(id);
    if (!sh || sh.hidden) return;
    sh.classList.remove('mo');
    const khung = sh.querySelector('.app-sheet-khung');
    khung.style.transform = '';
    khung.style.translate = '';
    if (dangMo === sh) dangMo = null;
    if (!dangMo) goc.classList.remove('co-sheet');
    const xong = () => { if (!sh.classList.contains('mo')) sh.hidden = true; };
    if (ngay || giam()) xong(); else setTimeout(xong, 420);
    if (id === 'sheet-dv' && DN.st.sel) boChon();
    if (truocDo && truocDo.focus && document.contains(truocDo)) truocDo.focus({preventScroll: true});
  };
  DN.moSheet = (id) => {
    const moi = !dangMo;
    thucMo(id);
    if (moi) { try { history.pushState({dnSheet: id}, ''); } catch (e) { /* bỏ qua */ } }
  };
  DN.dongSheet = () => {
    if (!dangMo) return;
    if (history.state && history.state.dnSheet) history.back();
    else thucDong(dangMo.id);
  };
  window.addEventListener('popstate', () => { if (dangMo) thucDong(dangMo.id); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dangMo) DN.dongSheet(); });
  document.querySelectorAll('.app-sheet [data-dong]').forEach((b) => b.addEventListener('click', () => DN.dongSheet()));

  /* Kéo xuống để đóng trên điện thoại */
  document.querySelectorAll('.app-sheet').forEach((sh) => {
    const dau = sh.querySelector('.app-sheet-dau');
    const khung = sh.querySelector('.app-sheet-khung');
    let y0 = null;
    let t0 = 0;
    let dy = 0;
    dau.addEventListener('pointerdown', (e) => {
      if (!dienThoai() || e.target.closest('button')) return;
      y0 = e.clientY; t0 = performance.now(); dy = 0;
      khung.classList.add('dang-keo');
      dau.setPointerCapture(e.pointerId);
    });
    dau.addEventListener('pointermove', (e) => {
      if (y0 == null) return;
      dy = Math.max(0, e.clientY - y0);
      khung.style.translate = `0 ${dy}px`;
    });
    const tha = () => {
      if (y0 == null) return;
      const v = dy / Math.max(1, performance.now() - t0);
      y0 = null;
      khung.classList.remove('dang-keo');
      khung.style.translate = '';
      if (dy > 120 || v > 0.6) DN.dongSheet();
    };
    dau.addEventListener('pointerup', tha);
    dau.addEventListener('pointercancel', tha);
  });

  /* ---------- Chọn đơn vị: mở hồ sơ ngay tại chỗ, không chuyển phần ---------- */
  const chonGoc = DN.chon;
  let dangBo = false;
  const banDoDangHien = () => { const b = document.getElementById('ban-do'); return b && !b.hidden; };
  const boChon = () => { if (dangBo) return; dangBo = true; chonGoc(null); DN.ve('dv_bieu', 'xh_bieu', 'can_quan_tam'); dangBo = false; };
  DN.chon = (ma, phong) => {
    if (!ma) { if (dangMo && dangMo.id === 'sheet-dv') DN.dongSheet(); else boChon(); return; }
    chonGoc(ma, !!phong && banDoDangHien() && !dienThoai());
    DN.ve('dv_bieu', 'xh_bieu', 'can_quan_tam');
    DN.moSheet('sheet-dv');
  };
  const phongGoc = DN.thuPhong;
  DN.thuPhong = (kieu) => {
    if (kieu === 'dv' && dangMo) {
      const ma = DN.st.sel;
      const sh = dangMo.id;
      DN.moTab('ban-do');
      thucDong(sh);
      setTimeout(() => { DN.st.sel = ma; DN.ve('ban_do'); phongGoc('dv'); }, giam() ? 0 : 360);
      return;
    }
    phongGoc(kieu);
  };

  /* Danh sách đơn vị cần quan tâm ở cột bên bản đồ */
  dash.draw('can_quan_tam', (e) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const can = d.data.filter((x) => (x.so_canh_bao || 0) > 0 || x.xu_huong === 'Không hoàn thành nhiệm vụ')
      .sort((a, b) => (b.so_canh_bao || 0) - (a.so_canh_bao || 0) || String(a.ma).localeCompare(String(b.ma))).slice(0, 6);
    const dau = el('div', 'app-ds-dau');
    dau.append(el('h3', 'dn-h3', 'Cần quan tâm'));
    if (can.length) dau.append(el('span', 'app-ds-chu', 'số nội dung có cảnh báo'));
    e.append(dau);
    if (!can.length) { e.append(el('p', 'dn-mo', 'Chưa có đảng bộ nào có cảnh báo hoặc xu hướng không hoàn thành nhiệm vụ.')); return; }
    const ul = el('ul', 'app-ds');
    for (const x of can) {
      const li = el('li');
      const b = el('button', 'app-ds-b');
      b.type = 'button';
      const t = el('span', 'app-ds-t');
      const kht = x.xu_huong === 'Không hoàn thành nhiệm vụ';
      t.append(el('b', null, DN.tenDv(x.ten)), el('small', null, x.xu_huong || 'Chưa đủ số liệu'));
      const so = el('span', kht ? 'app-ds-so app-ds-so-kht' : 'app-ds-so', String(x.so_canh_bao || 0));
      so.title = 'Số nội dung có cảnh báo';
      b.setAttribute('aria-label', `${DN.tenDv(x.ten)}, ${x.xu_huong || 'chưa có mức'}, ${x.so_canh_bao || 0} nội dung có cảnh báo`);
      b.append(t, so);
      b.addEventListener('click', () => DN.chon(x.ma, true));
      li.append(b);
      ul.append(li);
    }
    e.append(ul);
  });

  /* ---------- Thanh chọn phần: vạch trượt, chuyển phần mượt ---------- */
  const nav = document.querySelector('.dn-tabs');
  const vach = nav && nav.querySelector('.app-tab-chi');
  const datVach = (tucThi) => {
    if (!vach) return;
    const b = nav.querySelector('[aria-selected="true"]');
    if (!b) return;
    if (tucThi) vach.classList.add('khong-truot');
    const le = Math.min(16, b.offsetWidth / 4);
    vach.style.width = `${Math.max(0, b.offsetWidth - 2 * le)}px`;
    vach.style.transform = `translateX(${b.offsetLeft + le}px)`;
    if (tucThi) requestAnimationFrame(() => vach.classList.remove('khong-truot'));
  };
  /* Bấm một phần: ô trắng và chữ nhún xuống rồi bật lại */
  let choNhun = false;
  const nhun = () => {
    if (giam()) return;
    const b = nav.querySelector('[aria-selected="true"]');
    [vach, b].forEach((x) => { if (!x) return; x.classList.remove('nhun'); void x.offsetWidth; x.classList.add('nhun'); });
  };
  if (nav) {
    nav.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[role="tab"]')) choNhun = true; }, true);
    nav.addEventListener('animationend', (e) => { if (e.animationName && e.animationName.startsWith('tab-nhun')) e.target.classList.remove('nhun'); });
  }
  const daXem = new Set();
  const moTabGoc = DN.moTab;
  DN.moTab = (id) => {
    if (dangMo) thucDong(dangMo.id, true);
    const cu = document.querySelector('.dn-sec:not([hidden])');
    moTabGoc(id);
    const moi = document.getElementById(id);
    datVach(false);
    if (choNhun) { choNhun = false; nhun(); }
    if (moi && moi !== cu) {
      if (!giam()) { moi.classList.remove('vao'); void moi.offsetWidth; moi.classList.add('vao'); }
      if (!daXem.has(id) && APP && daCoSoLieu) lanDau(moi);
      daXem.add(id);
      /* Mỗi phần là một trang: đổi phần thì về đầu trang */
      window.scrollTo(0, 0);
    }
  };
  window.addEventListener('resize', () => datVach(true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => datVach(true));
  requestAnimationFrame(() => datVach(true));

  /* ---------- Lần đầu có số liệu: hiệu ứng vào trang, số chạy ---------- */
  const chaySo = () => {
    if (giam()) return;
    document.querySelectorAll('.dn-tile-v b, .dn-ring-v b, .dn-lgi b, .san-so-o b > [data-draw], .san-chinh-so b > [data-draw]').forEach((b) => {
      if (DN.nhip && DN.nhip.cuonSo) { DN.nhip.cuonSo(b); return; }
      const goc0 = b.textContent.trim();
      if (!/^\d{1,3}(\.\d{3})*$/.test(goc0)) return;
      const dich = Number(goc0.replace(/\./g, ''));
      if (!dich) return;
      const t0 = performance.now();
      const T = 900;
      const buoc = (t) => {
        if (b.textContent.trim() !== goc0 && b.__dem == null) return;
        const k = Math.min(1, (t - t0) / T);
        const e = 1 - Math.pow(1 - k, 3);
        b.__dem = k < 1 ? 1 : null;
        b.textContent = Math.round(dich * e).toLocaleString('vi-VN');
        if (k < 1) requestAnimationFrame(buoc); else b.textContent = goc0;
      };
      b.__dem = 1;
      requestAnimationFrame(buoc);
    });
  };
  APP.khiXong(() => {
    if (daCoSoLieu) return;
    daCoSoLieu = true;
    const vao = () => {
      const sec = document.querySelector('.dn-sec:not([hidden])');
      if (sec) daXem.add(sec.id);
      lanDau(sec, 2000);
      requestAnimationFrame(() => requestAnimationFrame(chaySo));
    };
    /* Có màn mở đầu thì chờ rèm kéo lên, để các ô lớn dần xong mới chạy số */
    if (DN.nhip && DN.nhip.sauMoMan) DN.nhip.sauMoMan(() => setTimeout(vao, giam() ? 0 : 260)); else vao();
  });
})();
