/* Đăng nhập Google, nút làm mới, giao diện sáng/tối */
(function () {
  const CH = window.DN_CAU_HINH || {};
  const APP = window.DN_APP;
  const PHAM_VI_CHINH = ['https://www.googleapis.com/auth/spreadsheets.readonly'];
  if (CH.dungDrive !== false) PHAM_VI_CHINH.push('https://www.googleapis.com/auth/drive.metadata.readonly');
  const PHAM_VI = [...PHAM_VI_CHINH, 'https://www.googleapis.com/auth/userinfo.email'].join(' ');
  const KHOA = 'dn_phien';
  const $ = (id) => document.getElementById(id);
  const cua = $('app-cua');
  const loi = $('app-loi');
  const nutVao = $('app-dang-nhap');
  const nutMoi = $('app-lam-moi');
  const tk = $('app-tai-khoan');
  const cap = $('app-cap-nhat');
  /* Nút tài khoản: chữ cái đầu của email, email đầy đủ nằm trong menu thả xuống */
  const datEmail = (s) => {
    $('app-email').textContent = s || 'Đã đăng nhập';
    const a = $('app-tk-anh');
    if (a) a.textContent = ((s || '').trim().charAt(0) || '•').toUpperCase();
    const n = tk.querySelector('summary');
    if (n) n.title = s ? `Tài khoản: ${s}` : 'Tài khoản';
  };
  document.addEventListener('click', (ev) => { if (tk.open && !tk.contains(ev.target)) tk.open = false; });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !tk.open) return;
    tk.open = false;
    const n = tk.querySelector('summary');
    if (n) n.focus();
  });
  const thongBao = $('app-thong-bao');
  let tokenClient = null;
  let phien = null;
  let email = '';

  const daCauHinh = () => /\.apps\.googleusercontent\.com$/.test(CH.clientId || '') && !/^DIEN_/.test(CH.clientId || '');

  /* ---------- Giao diện: mặc định giao diện màu cho mọi người, không theo cài đặt của trình duyệt; người xem có thể tự đảo sang tối.
     Đổi màu hòa sắc toàn trang (View Transitions) như trang mẫu; trình duyệt chưa hỗ trợ thì đổi ngay. ---------- */
  const goc = document.documentElement;
  const nutGd = $('app-giao-dien');
  const datGd = (g) => {
    const toi = g === 'dark';
    goc.setAttribute('data-theme', toi ? 'dark' : 'light');
    nutGd.setAttribute('aria-pressed', toi ? 'true' : 'false');
    nutGd.setAttribute('aria-label', toi ? 'Đang dùng giao diện tối. Bấm để về giao diện sáng' : 'Đang dùng giao diện sáng. Bấm để đảo sang giao diện tối');
    nutGd.title = toi ? 'Về giao diện sáng' : 'Đảo sang giao diện tối';
    const mt = document.querySelector('meta[name="theme-color"]');
    if (mt) mt.content = toi ? '#0a1b36' : '#10305f';
    const cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.content = toi ? 'dark' : 'light';
    try { localStorage.setItem('dn_gd', toi ? 'dark' : 'light'); } catch (e) { /* bỏ qua */ }
  };
  /* Màu của bản đồ, biểu đồ đều lấy từ biến CSS nên đổi giao diện không cần vẽ lại */
  const doiGd = (g) => {
    const lam = () => datGd(g);
    if (window.DN && DN.nhip && DN.nhip.doiMau) DN.nhip.doiMau(lam); else lam();
  };
  datGd(goc.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  nutGd.addEventListener('click', () => doiGd(goc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* ---------- Cửa đăng nhập ---------- */
  const moCua = (chu) => {
    cua.hidden = false;
    loi.hidden = !chu;
    loi.textContent = chu || '';
    if (!daCauHinh()) {
      nutVao.disabled = true;
      loi.hidden = false;
      loi.textContent = 'Trang chưa được cấu hình Client ID. Người quản trị cần điền Client ID vào tệp assets/js/config.js theo hướng dẫn trong README.md.';
    }
    setTimeout(() => { if (!nutVao.disabled) nutVao.focus(); }, 30);
  };
  const dongCua = () => { cua.hidden = true; };
  const baoTam = (chu, kieu) => {
    thongBao.textContent = chu;
    thongBao.dataset.kieu = kieu || '';
    thongBao.hidden = !chu;
  };

  const luuPhien = (p) => { try { sessionStorage.setItem(KHOA, JSON.stringify(p)); } catch (e) { /* bỏ qua */ } };
  const docPhien = () => {
    try {
      const p = JSON.parse(sessionStorage.getItem(KHOA) || 'null');
      return p && p.t && p.het > Date.now() + 60000 ? p : null;
    } catch (e) { return null; }
  };
  const xoaPhien = () => { try { sessionStorage.removeItem(KHOA); } catch (e) { /* bỏ qua */ } };

  const vaoPhien = async (p) => {
    phien = p;
    APP.datToken(p.t);
    dongCua();
    tk.hidden = false;
    nutMoi.hidden = false;
    datEmail(p.email);
    baoTam('');
    cap.textContent = 'Đang tải số liệu…';
    nutMoi.classList.add('dang-quay');
    if (!p.email) {
      try {
        const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {headers: {Authorization: `Bearer ${p.t}`}});
        if (r.ok) { const j = await r.json(); p.email = j.email || ''; luuPhien(p); datEmail(p.email); }
      } catch (e) { /* bỏ qua */ }
    }
    email = p.email || '';
    APP.nap();
  };
  const thoatPhien = (chu) => {
    phien = null;
    xoaPhien();
    APP.xoa();
    tk.open = false;
    tk.hidden = true;
    nutMoi.hidden = true;
    cap.textContent = '';
    moCua(chu);
  };

  const choGoogle = () => new Promise((ok, hong) => {
    const t0 = Date.now();
    const thu = () => {
      if (window.google && google.accounts && google.accounts.oauth2) ok();
      else if (Date.now() - t0 > 15000) hong(new Error('Không tải được thư viện đăng nhập của Google.'));
      else setTimeout(thu, 150);
    };
    thu();
  });

  nutVao.addEventListener('click', async () => {
    loi.hidden = true;
    try {
      await choGoogle();
    } catch (e) {
      moCua(`${e.message} Kiểm tra kết nối mạng hoặc trình chặn quảng cáo rồi tải lại trang.`);
      return;
    }
    if (!tokenClient) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CH.clientId,
        scope: PHAM_VI,
        callback: (r) => {
          if (!r || r.error || !r.access_token) { moCua('Chưa đăng nhập được. Vui lòng thử lại.'); return; }
          if (!google.accounts.oauth2.hasGrantedAllScopes(r, ...PHAM_VI_CHINH)) {
            moCua(CH.dungDrive === false ? 'Cần đồng ý quyền chỉ đọc Google Sheets để trang hiển thị số liệu.' : 'Cần đồng ý cả hai quyền chỉ đọc (Google Sheets và danh sách tệp Google Drive) để trang hiển thị số liệu.');
            return;
          }
          const p = {t: r.access_token, het: Date.now() + (Number(r.expires_in) || 3600) * 1000, email: ''};
          luuPhien(p);
          vaoPhien(p);
        },
        error_callback: (e) => {
          moCua(e && e.type === 'popup_closed' ? 'Cửa sổ đăng nhập đã đóng trước khi hoàn tất.' : 'Trình duyệt chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi thử lại.');
        },
      });
    }
    tokenClient.requestAccessToken({prompt: phien ? '' : 'select_account', hint: email || undefined});
  });

  $('app-dang-xuat').addEventListener('click', () => {
    const t = phien && phien.t;
    if (t && window.google && google.accounts && google.accounts.oauth2) google.accounts.oauth2.revoke(t, () => {});
    email = '';
    thoatPhien('Đã đăng xuất.');
  });

  nutMoi.addEventListener('click', () => {
    if (!phien || phien.het < Date.now() + 30000) { thoatPhien('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'); return; }
    cap.textContent = 'Đang làm mới…';
    nutMoi.classList.add('dang-quay');
    APP.nap();
  });

  APP.khiXong((t) => {
    cap.textContent = `Cập nhật lúc ${t.toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit'})}`;
    nutMoi.classList.remove('dang-quay');
    baoTam('');
  });
  APP.khiLoi((e) => {
    nutMoi.classList.remove('dang-quay');
    if (e.ma === 401) { thoatPhien('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'); return; }
    if (e.ma === 403 || e.ma === 404) {
      thoatPhien(`Tài khoản ${email || 'vừa đăng nhập'} chưa được chia sẻ cơ sở dữ liệu hoặc thư mục báo cáo. Liên hệ người quản trị để được chia sẻ đích danh.`);
      console.warn(e.message);
      return;
    }
    cap.textContent = '';
    baoTam(`Chưa tải đủ số liệu: ${e.message}`, 'loi');
  });

  /* Phiên còn hạn trong thẻ trình duyệt này thì vào thẳng */
  const p = docPhien();
  if (p && daCauHinh()) vaoPhien(p);
  else moCua('');

  /* Hết hạn khi đang mở trang */
  setInterval(() => {
    if (phien && phien.het < Date.now() + 30000) thoatPhien('Phiên đăng nhập đã hết hạn (khoảng 1 giờ), vui lòng đăng nhập lại.');
  }, 30000);
})();
