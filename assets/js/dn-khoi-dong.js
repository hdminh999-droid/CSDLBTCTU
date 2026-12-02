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
  /* Đăng nhập bằng email công vụ: email phải là tài khoản Google tạo bằng địa chỉ @dongnai.gov.vn
     (Google cho tạo tài khoản bằng email sẵn có). Trang gợi ý đúng tài khoản cho Google và kiểm tra lại sau khi đăng nhập. */
  const DUOI_CV = '@dongnai.gov.vn';
  const KHOA_CV = 'dn_email_cv';
  const formCv = $('cua-form');
  const oCv = $('cua-email');
  const nutCv = $('cua-vao');
  let muonCv = '';
  const nutMoi = $('app-lam-moi');
  const tk = $('app-tai-khoan');
  const cap = $('app-cap-nhat');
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
    nutGd.setAttribute('aria-label', toi ? 'Đang dùng giao diện tối. Bấm để về giao diện màu' : 'Đang dùng giao diện màu. Bấm để đảo sang giao diện tối');
    nutGd.title = toi ? 'Về giao diện màu' : 'Đảo sang giao diện tối';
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
      if (nutCv) nutCv.disabled = true;
      loi.hidden = false;
      loi.textContent = 'Trang chưa được cấu hình Client ID. Người quản trị cần điền Client ID vào tệp assets/js/config.js theo hướng dẫn trong README.md.';
    }
    if (oCv && !oCv.value) { try { oCv.value = localStorage.getItem(KHOA_CV) || ''; } catch (e) { /* bỏ qua */ } }
    setTimeout(() => {
      if (oCv && !nutVao.disabled && window.matchMedia('(pointer: fine)').matches) oCv.focus();
      else if (!nutVao.disabled) nutVao.focus();
    }, 30);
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
    $('app-email').textContent = p.email || 'Đã đăng nhập';
    baoTam('');
    cap.textContent = 'Đang tải số liệu…';
    if (!p.email) {
      try {
        const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {headers: {Authorization: `Bearer ${p.t}`}});
        if (r.ok) { const j = await r.json(); p.email = j.email || ''; luuPhien(p); $('app-email').textContent = p.email || 'Đã đăng nhập'; }
      } catch (e) { /* bỏ qua */ }
    }
    email = p.email || '';
    APP.nap();
  };
  const thoatPhien = (chu) => {
    phien = null;
    xoaPhien();
    APP.xoa();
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

  const dangNhap = async () => {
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
          const muon = muonCv;
          if (!muon) { luuPhien(p); vaoPhien(p); return; }
          /* Đăng nhập bằng email công vụ: tài khoản vừa chọn phải đúng địa chỉ đã nhập */
          fetch('https://www.googleapis.com/oauth2/v3/userinfo', {headers: {Authorization: `Bearer ${p.t}`}})
            .then((x) => (x.ok ? x.json() : {}))
            .catch(() => ({}))
            .then((j) => {
              const thuc = String(j.email || '').toLowerCase();
              if (thuc !== muon) {
                google.accounts.oauth2.revoke(p.t, () => {});
                moCua(thuc
                  ? `Bạn vừa chọn tài khoản ${thuc}, không phải ${muon}. Vui lòng chọn đúng tài khoản email công vụ.`
                  : 'Chưa xác nhận được email của tài khoản vừa đăng nhập. Vui lòng thử lại.');
                return;
              }
              p.email = thuc;
              luuPhien(p);
              vaoPhien(p);
            });
        },
        error_callback: (e) => {
          moCua(e && e.type === 'popup_closed' ? 'Cửa sổ đăng nhập đã đóng trước khi hoàn tất.' : 'Trình duyệt chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi thử lại.');
        },
      });
    }
    if (muonCv) tokenClient.requestAccessToken({prompt: '', hint: muonCv});
    else tokenClient.requestAccessToken({prompt: phien ? '' : 'select_account', hint: email || undefined});
  };

  nutVao.addEventListener('click', () => { muonCv = ''; dangNhap(); });

  if (formCv) {
    const oVien = oCv.closest('.cua-o');
    oCv.addEventListener('input', () => { oVien.removeAttribute('data-loi'); });
    formCv.addEventListener('submit', (ev) => {
      ev.preventDefault();
      let ten = oCv.value.trim().toLowerCase();
      if (ten.endsWith(DUOI_CV)) ten = ten.slice(0, -DUOI_CV.length);
      const sai = (chu) => { oVien.setAttribute('data-loi', ''); loi.hidden = false; loi.textContent = chu; oCv.focus(); };
      if (!ten) { sai('Nhập tên email công vụ, ví dụ: ten.donvi'); return; }
      if (ten.includes('@')) { sai(`Chỉ nhận email công vụ có đuôi ${DUOI_CV}. Tài khoản khác dùng nút Đăng nhập bằng Google.`); return; }
      if (!/^[a-z0-9][a-z0-9._-]*$/.test(ten)) { sai('Tên email chỉ gồm chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.'); return; }
      oCv.value = ten;
      try { localStorage.setItem(KHOA_CV, ten); } catch (e) { /* bỏ qua */ }
      muonCv = ten + DUOI_CV;
      dangNhap();
    });
  }

  $('app-dang-xuat').addEventListener('click', () => {
    const t = phien && phien.t;
    if (t && window.google && google.accounts && google.accounts.oauth2) google.accounts.oauth2.revoke(t, () => {});
    email = '';
    thoatPhien('Đã đăng xuất.');
  });

  nutMoi.addEventListener('click', () => {
    if (!phien || phien.het < Date.now() + 30000) { thoatPhien('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'); return; }
    cap.textContent = 'Đang làm mới…';
    APP.nap();
  });

  APP.khiXong((t) => {
    cap.textContent = `Cập nhật lúc ${t.toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit'})}`;
    baoTam('');
  });
  APP.khiLoi((e) => {
    if (e.ma === 401) { thoatPhien('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'); return; }
    if (e.ma === 403 || e.ma === 404) {
      thoatPhien(`Tài khoản ${email || 'vừa đăng nhập'} chưa được chia sẻ CSDL hoặc thư mục báo cáo (${e.message}). Liên hệ người quản trị để được chia sẻ đích danh.`);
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
