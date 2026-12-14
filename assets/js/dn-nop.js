/* Nộp báo cáo của đơn vị.
   Bên trái là các ô nhập (đơn vị, mã nộp do Ban cấp, loại, kỳ, số ký hiệu, tệp); bên phải là "phiếu nộp" hiện đúng
   những gì sẽ được lưu, kể cả tên tệp theo quy ước. Nộp xong, phiếu thành biên nhận có dấu "Đã tiếp nhận".
   Tệp gửi tới ứng dụng web Google Apps Script của Ban (apps-script/NopBaoCao.gs), chạy dưới quyền chủ thư mục.
   Trang không lưu mã nộp, không lưu tệp. */
(function () {
  const CH = window.DN_CAU_HINH || {};
  const URL_NOP = String(CH.nopBaoCao || '').trim();
  const coNop = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(URL_NOP);
  document.querySelectorAll('[data-mo-nop]').forEach((b) => { b.hidden = !coNop; });
  if (!coNop) return;

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const TOI_DA = 20 * 1024 * 1024;
  const KIEU = {pdf: ['PDF', 'pdf'], doc: ['Word', 'doc'], docx: ['Word', 'doc'], xls: ['Excel', 'xls'], xlsx: ['Excel', 'xls']};
  /* Kỳ theo loại: chọn tháng, chọn quý, hoặc cố định tháng cuối kỳ */
  const KY = {Thang: 'thang', Quy: 'quy', '6Thang': '06', '9Thang': '09', Nam: '12', KiemDiem: '12', ChuyenDe: 'thang', ChiTieu: 'thang'};
  const NHAN_KY = {Thang: 'Tháng báo cáo', Quy: 'Quý báo cáo', ChuyenDe: 'Tháng ban hành văn bản', ChiTieu: 'Tháng ban hành văn bản'};
  const KY_CO_DINH = {'6Thang': 'Sáu tháng đầu năm', '9Thang': 'Chín tháng', Nam: 'Cả năm', KiemDiem: 'Cả năm'};
  const TEN_NHOM = {'Nhóm 1': 'Đảng bộ phường', 'Nhóm 2': 'Đảng bộ xã', 'Nhóm 3': 'Công an, Quân sự', 'Nhóm 4': 'Khối thành phố'};
  const QUY = {'03': 'I', '06': 'II', '09': 'III', '12': 'IV'};

  const sheet = $('sheet-nop');
  const form = $('nop-form');
  const xong = $('nop-xong');
  const oDvO = $('nop-dv-o');
  const oDv = $('nop-dv');
  const dsDv = $('nop-dv-ds');
  const theMa = $('nop-dv-ma');
  const oMa = $('nop-ma');
  const nutHien = $('nop-ma-hien');
  const oSo = $('nop-so');
  const oChon = $('nop-chon');
  const tha = $('nop-tha');
  const ds = $('nop-ds');
  const oMat = $('nop-mat');
  const loi = $('nop-loi');
  const tt = $('nop-tt');
  const nutChu = $('nop-gui-chu');
  const LOI_O = {};
  form.querySelectorAll('[data-loi]').forEach((p) => { LOI_O[p.dataset.loi] = p; });
  const O_LOI = {dv: oDvO, ma: oMa, tep: oChon, mat: oMat};

  let donVi = [];
  let tep = [];
  let dangGui = false;
  let daTai = false;
  let dangTai = false;

  const boDau = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const tenDv = (t) => { const s = String(t || '').replace(/^Đảng bộ\s+/i, ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  const chuanSo = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/^\s*s[oố]\s*:?\s*/i, '').replace(/[/\\\s]+/g, '-').replace(/[^A-Za-z0-9.-]/g, '')
    .replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 40);
  const duoiCua = (f) => String(f.name).split('.').pop().toLowerCase();
  const coKb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  const gt = (ten) => { const r = form.elements[ten]; return r ? r.value : ''; };
  const dvChon = () => donVi.find((d) => d.ma === oDv.value) || null;

  /* ---------- Ô chọn tháng, năm (dựng theo ngày hôm nay; mặc định là tháng trước) ---------- */
  const nay = new Date();
  const namNay = nay.getFullYear();
  const thangTruoc = nay.getMonth() === 0 ? 12 : nay.getMonth();
  const namMacDinh = nay.getMonth() === 0 ? namNay - 1 : namNay;
  const taoChip = (host, ten, luaChon, chon) => {
    host.replaceChildren(...luaChon.map(([v, chu, doc]) => {
      const l = el('label', 'nop-c');
      const i = el('input');
      i.type = 'radio'; i.name = ten; i.value = v; i.checked = v === chon;
      if (doc) i.setAttribute('aria-label', doc);
      l.append(i, el('span', null, chu));
      return l;
    }));
  };
  taoChip($('nop-thang'), 'nop-thang', Array.from({length: 12}, (_, i) => [String(i + 1).padStart(2, '0'), String(i + 1), `Tháng ${i + 1}`]), String(thangTruoc).padStart(2, '0'));
  taoChip($('nop-nam'), 'nop-nam', [[String(namNay), String(namNay), `Năm ${namNay}`], [String(namNay - 1), String(namNay - 1), `Năm ${namNay - 1}`]], String(namMacDinh));
  const quyMacDinh = String(Math.ceil(thangTruoc / 3) * 3).padStart(2, '0');
  form.querySelectorAll('input[name="nop-quy"]').forEach((i) => { i.checked = i.value === quyMacDinh; });

  const ky = () => {
    const k = KY[gt('nop-loai')];
    return `${gt('nop-nam')}${k === 'thang' ? gt('nop-thang') : k === 'quy' ? gt('nop-quy') : k}`;
  };
  const kyChu = () => {
    const n = gt('nop-nam');
    const t = +gt('nop-thang');
    switch (gt('nop-loai')) {
      case 'Thang': return `Báo cáo tháng ${t}/${n}`;
      case 'Quy': return `Báo cáo quý ${QUY[gt('nop-quy')]}/${n}`;
      case '6Thang': return `Báo cáo 6 tháng đầu năm ${n}`;
      case '9Thang': return `Báo cáo 9 tháng năm ${n}`;
      case 'Nam': return `Báo cáo năm ${n}`;
      case 'KiemDiem': return `Báo cáo kiểm điểm năm ${n}`;
      case 'ChuyenDe': return `Báo cáo chuyên đề, tháng ${t}/${n}`;
      default: return `Văn bản giao chỉ tiêu, tháng ${t}/${n}`;
    }
  };
  const doiLoai = () => {
    const l = gt('nop-loai');
    const k = KY[l];
    $('nop-thang').hidden = k !== 'thang';
    $('nop-quy').hidden = k !== 'quy';
    const cd = $('nop-ky-cd');
    cd.hidden = !KY_CO_DINH[l];
    cd.textContent = KY_CO_DINH[l] ? `${KY_CO_DINH[l]}. Chỉ cần chọn năm.` : '';
    $('nop-ky-t').textContent = NHAN_KY[l] || 'Kỳ báo cáo';
  };

  /* ---------- Tên tệp sẽ lưu (máy chủ đặt lại đúng quy ước; trùng tên trong thư mục thì thêm _v2) ---------- */
  const danhSo = () => { let n = 0; tep.forEach((x) => { x.stt = x.vaiTro === 'pl' && !x.loi ? ++n : 0; }); };
  const tenLuu = (x) => {
    const so = chuanSo(oSo.value);
    return `${oDv.value || '[mã đơn vị]'}_${ky()}_${gt('nop-loai')}${so ? `_${so}` : ''}${x.vaiTro === 'pl' ? `_PL${x.stt}` : ''}.${duoiCua(x.f)}`;
  };

  /* ---------- Báo lỗi ngay tại ô ---------- */
  const baoLoiO = (k, s, vaoO) => {
    const p = LOI_O[k];
    if (!p) return;
    p.textContent = s || '';
    p.hidden = !s;
    const o = O_LOI[k];
    if (o) { if (s) o.setAttribute('aria-invalid', 'true'); else o.removeAttribute('aria-invalid'); }
    if (k === 'tep') tha.classList.toggle('nop-tha-loi', !!s);
    if (s && vaoO !== false && o && o.focus) {
      o.focus({preventScroll: true});
      (p.closest('.nop-truong') || p).scrollIntoView({block: 'nearest'});
    }
  };
  const baoLoiChung = (s) => { loi.textContent = s || ''; loi.hidden = !s; if (s) loi.scrollIntoView({block: 'nearest'}); };
  const xoaLoi = () => { Object.keys(LOI_O).forEach((k) => baoLoiO(k, '')); baoLoiChung(''); };

  /* ---------- Danh sách tệp đã chọn và phiếu nộp ---------- */
  const veTep = () => {
    ds.replaceChildren();
    tep.forEach((x, i) => {
      const k = KIEU[duoiCua(x.f)];
      const li = el('li', `nop-mc${x.loi ? ' nop-mc-loi' : ''}`);
      const kieu = el('span', `nop-kieu nop-kieu-${x.loi || !k ? 'loi' : k[1]}`, k ? k[0] : 'Tệp');
      const t = el('div', 'nop-mc-t');
      t.append(el('b', null, x.f.name), el('small', null, x.loi || coKb(x.f.size)));
      li.append(kieu, t);
      if (!x.loi) {
        const vt = el('select', 'dash-select nop-vt');
        vt.setAttribute('aria-label', `Tệp ${x.f.name} là`);
        vt.append(new Option('Báo cáo', 'chinh'), new Option('Phụ lục', 'pl'));
        vt.value = x.vaiTro;
        vt.disabled = dangGui;
        vt.addEventListener('change', () => { x.vaiTro = vt.value; baoLoiO('tep', ''); capNhat(); });
        li.append(vt);
      } else li.append(el('span'));
      const bo = el('button', 'nop-bo');
      bo.type = 'button';
      bo.disabled = dangGui;
      bo.setAttribute('aria-label', `Bỏ tệp ${x.f.name}`);
      bo.title = 'Bỏ tệp này';
      bo.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      bo.addEventListener('click', () => { tep.splice(i, 1); baoLoiO('tep', ''); capNhat(); });
      li.append(bo);
      ds.append(li);
    });
  };
  const TINH = {dang: 'đang gửi', xong: 'đã lưu', loi: 'chưa gửi được'};
  const dongPhieu = (ten, tinh) => {
    const li = el('li', 'nop-p-tep');
    if (tinh) li.dataset.tinh = tinh;
    const i = el('span', 'nop-p-i');
    i.setAttribute('aria-hidden', 'true');
    li.append(i, el('span', 'nop-p-ten', ten));
    if (TINH[tinh]) li.append(el('span', 'cl-sr', `(${TINH[tinh]})`));
    return li;
  };
  const vePhieu = () => {
    const d = dvChon();
    const pDv = $('nop-p-dv');
    pDv.textContent = d ? `${d.ten} (${d.ma})` : 'Chưa chọn';
    pDv.classList.toggle('nop-trong', !d);
    $('nop-p-bc').textContent = kyChu();
    const so = oSo.value.trim();
    const pSo = $('nop-p-so');
    pSo.textContent = so || 'Chưa có số';
    pSo.classList.toggle('nop-trong', !so);
    const hop = tep.filter((x) => !x.loi);
    $('nop-p-tep-t').textContent = hop.length ? `Tệp sẽ lưu (${hop.length})` : 'Tệp sẽ lưu';
    $('nop-p-ds').replaceChildren(...hop.map((x) => dongPhieu(tenLuu(x), x.tinh)));
    $('nop-p-trong').hidden = !!hop.length;
  };
  const capNhat = () => { danhSo(); veTep(); vePhieu(); };

  const themTep = (files) => {
    for (const f of files) {
      if (tep.some((x) => x.f.name === f.name && x.f.size === f.size)) continue;
      const d = duoiCua(f);
      let l = '';
      if (!KIEU[d]) l = 'Không nhận loại tệp này. Chỉ nhận PDF, Word, Excel.';
      else if (f.size > TOI_DA) l = `Tệp ${coKb(f.size)}, lớn hơn 20 MB.`;
      else if (!f.size) l = 'Tệp rỗng.';
      /* Tệp đầu tiên là báo cáo. Bản Word đi kèm bản PDF (hoặc ngược lại) cũng là báo cáo. Còn lại là phụ lục */
      const chinh = tep.filter((x) => !x.loi && x.vaiTro === 'chinh').map((x) => KIEU[duoiCua(x.f)][1]);
      const k = KIEU[d] ? KIEU[d][1] : '';
      const vaiTro = !chinh.length || (k !== 'xls' && !chinh.includes(k) && !tep.some((x) => !x.loi && x.vaiTro === 'pl')) ? 'chinh' : 'pl';
      tep.push({f, vaiTro, loi: l});
    }
    baoLoiO('tep', '');
    capNhat();
  };

  /* ---------- Ô tìm đơn vị: gõ tên hoặc mã, không cần dấu ---------- */
  const cb = {muc: [], i: -1};
  const dongCb = () => {
    dsDv.hidden = true;
    cb.i = -1;
    oDvO.setAttribute('aria-expanded', 'false');
    oDvO.removeAttribute('aria-activedescendant');
  };
  const danhCb = (i) => {
    cb.i = i;
    cb.muc.forEach((li, j) => li.classList.toggle('nop-cb-tro', j === i));
    const li = cb.muc[i];
    if (li) { oDvO.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({block: 'nearest'}); } else oDvO.removeAttribute('aria-activedescendant');
  };
  const datDv = (d) => {
    oDv.value = d ? d.ma : '';
    theMa.textContent = d ? d.ma : '';
    theMa.hidden = !d;
    if (d) { oDvO.value = d.ten; baoLoiO('dv', ''); }
    capNhat();
  };
  const moCb = (loc) => {
    if (!donVi.length) return;
    const q = loc ? boDau(oDvO.value.trim()) : '';
    const hop = donVi.filter((d) => !q || d.khoa.includes(q));
    dsDv.replaceChildren();
    cb.muc = [];
    if (!hop.length) dsDv.append(el('li', 'nop-cb-rong', `Không có đơn vị nào khớp “${oDvO.value.trim()}”.`));
    let nhom = null;
    for (const d of hop) {
      if (d.nhom !== nhom) {
        nhom = d.nhom;
        const g = el('li', 'nop-cb-nhom', TEN_NHOM[nhom] || nhom || 'Khác');
        g.setAttribute('role', 'presentation');
        dsDv.append(g);
      }
      const li = el('li', 'nop-cb-mc');
      li.id = `nop-dv-${d.ma}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', d.ma === oDv.value ? 'true' : 'false');
      li.append(el('span', null, d.ten), el('small', null, d.ma));
      li.addEventListener('pointerdown', (e) => e.preventDefault());
      li.addEventListener('click', () => { datDv(d); dongCb(); oMa.focus(); });
      dsDv.append(li);
      cb.muc.push(li);
    }
    dsDv.hidden = false;
    oDvO.setAttribute('aria-expanded', 'true');
    const chon = cb.muc.findIndex((li) => li.getAttribute('aria-selected') === 'true');
    danhCb(q && cb.muc.length ? 0 : chon);
  };
  oDvO.addEventListener('focus', () => { oDvO.select(); moCb(false); });
  oDvO.addEventListener('click', () => { if (dsDv.hidden) moCb(false); });
  oDvO.addEventListener('input', () => {
    if (oDv.value) { oDv.value = ''; theMa.hidden = true; capNhat(); }
    moCb(true);
  });
  oDvO.addEventListener('blur', () => setTimeout(() => {
    dongCb();
    const d = dvChon();
    if (d) { oDvO.value = d.ten; return; }
    const q = boDau(oDvO.value.trim());
    if (!q) return;
    const khop = donVi.filter((x) => boDau(x.ten) === q || boDau(x.ma) === q);
    const gan = khop.length === 1 ? khop : donVi.filter((x) => x.khoa.includes(q));
    if (gan.length === 1) datDv(gan[0]);
  }, 120));
  oDvO.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (dsDv.hidden) { moCb(!oDv.value); return; }
      const n = cb.muc.length;
      if (n) danhCb(e.key === 'ArrowDown' ? (cb.i + 1) % n : (cb.i - 1 + n) % n);
    } else if (e.key === 'Enter') {
      if (dsDv.hidden) return;
      e.preventDefault();
      const li = cb.muc[cb.i] || (cb.muc.length === 1 ? cb.muc[0] : null);
      if (li) { datDv(donVi.find((d) => `nop-dv-${d.ma}` === li.id)); dongCb(); oMa.focus(); }
    } else if (e.key === 'Escape' && !dsDv.hidden) {
      e.stopPropagation();
      dongCb();
    }
  });

  /* Danh sách đơn vị lấy từ CSDL qua ứng dụng nhận báo cáo (chỉ mã, tên, nhóm) */
  const taiDs = async () => {
    if (daTai || dangTai) return;
    dangTai = true;
    oDvO.disabled = true;
    oDvO.placeholder = 'Đang tải danh sách đơn vị…';
    baoLoiO('dv', '');
    try {
      const r = await fetch(`${URL_NOP}?action=ds`, {cache: 'no-store'});
      const j = await r.json();
      if (!j.ok || !Array.isArray(j.donVi) || !j.donVi.length) throw new Error('rỗng');
      donVi = j.donVi.map((d) => { const ten = tenDv(d.ten); return {ma: String(d.ma), nhom: d.nhom, ten, khoa: `${boDau(ten)} ${boDau(d.ma)}`}; });
      daTai = true;
      oDvO.disabled = false;
      oDvO.placeholder = 'Gõ tên đơn vị, ví dụ: Long Hà';
      let cu = '';
      try { cu = localStorage.getItem('dn_nop_dv') || ''; } catch (e) { /* bỏ qua */ }
      const d = donVi.find((x) => x.ma === cu);
      if (d && !oDv.value) datDv(d);
    } catch (e) {
      oDvO.placeholder = 'Chưa tải được danh sách đơn vị';
      baoLoiO('dv', 'Chưa kết nối được tới nơi nhận báo cáo. Kiểm tra mạng rồi đóng và mở lại khung này.', false);
    }
    dangTai = false;
  };

  /* ---------- Gửi ---------- */
  const docTep = (f) => new Promise((ok, hong) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] || '');
    r.onerror = () => hong(new Error('Không đọc được tệp.'));
    r.readAsDataURL(f);
  });
  /* Người dùng đóng khung khi đang gửi: việc gửi vẫn chạy; xong thì mở lại khung để thấy biên nhận hoặc lỗi */
  const moLai = () => { if (sheet.hidden && window.DN && DN.moSheet) DN.moSheet('sheet-nop'); };
  const khoa = (b) => {
    dangGui = b;
    form.querySelectorAll('input, select, button').forEach((x) => { if (x !== oDvO || daTai) x.disabled = b; });
    form.classList.toggle('nop-dang-gui', b);
    if (!b) nutChu.textContent = 'Nộp báo cáo';
    capNhat();
  };
  const gui = async (e) => {
    e.preventDefault();
    if (dangGui) return;
    xoaLoi();
    const hop = tep.filter((x) => !x.loi);
    const chinh = hop.filter((x) => x.vaiTro === 'chinh');
    const trung = chinh.map((x) => KIEU[duoiCua(x.f)][0]).find((k, i, a) => a.indexOf(k) !== i);
    if (!oDv.value) return baoLoiO('dv', daTai ? 'Chọn đơn vị trong danh sách.' : 'Chưa tải được danh sách đơn vị.');
    if (!oMa.value.trim()) return baoLoiO('ma', 'Nhập mã nộp báo cáo của đơn vị.');
    if (!hop.length) return baoLoiO('tep', tep.length ? 'Các tệp đã chọn đều không nộp được. Chọn tệp khác.' : 'Chọn tệp báo cáo.');
    if (!chinh.length) return baoLoiO('tep', 'Cần ít nhất một tệp là báo cáo, không phải phụ lục.');
    if (trung) return baoLoiO('tep', `Có hai tệp báo cáo cùng là tệp ${trung}. Đặt một tệp là phụ lục hoặc bỏ bớt.`);
    if (!oMat.checked) return baoLoiO('mat', 'Đánh dấu xác nhận văn bản không có độ mật.');
    try { localStorage.setItem('dn_nop_dv', oDv.value); } catch (x) { /* bỏ qua */ }
    const d = dvChon();
    const goi = {ma: oDv.value, maNop: oMa.value.trim(), loai: gt('nop-loai'), ky: ky(), so: oSo.value.trim()};
    const moTa = kyChu();
    khoa(true);
    const daLuu = [];
    let hong = null;
    for (let i = 0; i < hop.length; i++) {
      const x = hop[i];
      x.tinh = 'dang';
      vePhieu();
      nutChu.textContent = `Đang gửi tệp ${i + 1}/${hop.length}`;
      tt.textContent = `Đang gửi ${x.f.name}. Giữ nguyên trang này đến khi gửi xong.`;
      try {
        const duLieu = await docTep(x.f);
        const r = await fetch(URL_NOP, {method: 'POST', body: JSON.stringify({...goi, vaiTro: x.vaiTro, stt: x.stt, tenGoc: x.f.name, duLieu})});
        const j = await r.json();
        if (!j.ok) { hong = j; x.tinh = 'loi'; break; }
        x.tinh = 'xong';
        daLuu.push(j);
      } catch (er) {
        hong = {loi: 'Mất kết nối khi gửi tệp. Kiểm tra mạng rồi bấm Nộp báo cáo lại.'};
        x.tinh = 'loi';
        break;
      }
    }
    tt.textContent = '';
    if (hong) {
      tep = tep.filter((x) => x.tinh !== 'xong');
      tep.forEach((x) => { delete x.tinh; });
      khoa(false);
      const da = daLuu.length ? ` Đã lưu ${daLuu.length} tệp (${daLuu.map((x) => x.ten).join(', ')}); các tệp này không cần gửi lại.` : '';
      const k = {maNop: 'ma', ma: 'dv', tep: 'tep'}[hong.o];
      if (k && !da) baoLoiO(k, hong.loi || 'Chưa nộp được.');
      else baoLoiChung(`${hong.loi || 'Chưa nộp được.'}${da}`);
      moLai();
      return;
    }
    khoa(false);
    /* Biên nhận */
    const luc = daLuu[daLuu.length - 1].luc || '';
    $('nop-xong-p').textContent = `${daLuu.length} tệp đã được lưu vào thư mục báo cáo của đơn vị.`;
    $('nop-dau-luc').textContent = luc;
    const dl = $('nop-bn-dl');
    dl.replaceChildren();
    for (const [n, v] of [['Đơn vị', d ? `${d.ten} (${d.ma})` : oDv.value], ['Báo cáo', moTa], ['Số, ký hiệu', goi.so || 'Chưa có số'], ['Thời gian tiếp nhận', luc]]) {
      const w = el('div');
      w.append(el('dt', null, n), el('dd', null, v));
      dl.append(w);
    }
    $('nop-bn-tep-t').textContent = `Tệp đã lưu (${daLuu.length})`;
    $('nop-xong-ds').replaceChildren(...daLuu.map((x) => dongPhieu(x.ten, 'xong')));
    form.hidden = true;
    xong.hidden = false;
    sheet.querySelector('.app-sheet-than').scrollTop = 0;
    moLai();
    xong.focus({preventScroll: true});
  };

  const datLai = (giuMa) => {
    tep = [];
    oSo.value = '';
    oMat.checked = false;
    if (!giuMa) {
      oMa.value = '';
      oMa.type = 'password';
      nutHien.textContent = 'Hiện';
      nutHien.setAttribute('aria-pressed', 'false');
      nutHien.setAttribute('aria-label', 'Hiện mã nộp báo cáo');
    }
    xoaLoi();
    form.hidden = false;
    xong.hidden = true;
    capNhat();
  };

  /* ---------- Sự kiện ---------- */
  form.addEventListener('change', (e) => {
    const ten = e.target.name || '';
    if (ten === 'nop-loai') doiLoai();
    if (/^nop-(loai|thang|quy|nam)$/.test(ten)) capNhat();
    if (e.target === oMat && oMat.checked) baoLoiO('mat', '');
  });
  oSo.addEventListener('input', vePhieu);
  oMa.addEventListener('input', () => { oMa.value = oMa.value.toUpperCase().replace(/\s+/g, ''); if (oMa.value) baoLoiO('ma', ''); });
  nutHien.addEventListener('click', () => {
    const hien = oMa.type === 'password';
    oMa.type = hien ? 'text' : 'password';
    nutHien.textContent = hien ? 'Ẩn' : 'Hiện';
    nutHien.setAttribute('aria-pressed', hien ? 'true' : 'false');
    nutHien.setAttribute('aria-label', hien ? 'Ẩn mã nộp báo cáo' : 'Hiện mã nộp báo cáo');
    oMa.focus();
  });
  oChon.addEventListener('change', () => { themTep([...oChon.files]); oChon.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => tha.addEventListener(t, (e) => { e.preventDefault(); if (!dangGui) tha.classList.add('nop-tha-vao'); }));
  ['dragleave', 'drop'].forEach((t) => tha.addEventListener(t, (e) => { e.preventDefault(); tha.classList.remove('nop-tha-vao'); }));
  tha.addEventListener('drop', (e) => { if (!dangGui && e.dataTransfer) themTep([...e.dataTransfer.files]); });
  form.addEventListener('submit', gui);
  /* Đang gửi mà đóng thẻ hoặc tải lại trang thì trình duyệt hỏi lại, tránh mất tệp đang gửi dở */
  window.addEventListener('beforeunload', (e) => { if (dangGui) { e.preventDefault(); e.returnValue = ''; } });
  $('nop-tiep').addEventListener('click', () => { datLai(true); (oDv.value ? oSo : oDvO).focus(); });
  doiLoai();
  capNhat();

  document.querySelectorAll('[data-mo-nop]').forEach((b) => b.addEventListener('click', () => {
    if (!xong.hidden) datLai(true);
    if (window.DN && DN.moSheet) DN.moSheet('sheet-nop');
    taiDs();
  }));
  /* Đóng khung thì quên mã nộp và tệp đã chọn */
  new MutationObserver(() => { if (sheet.hidden && !dangGui) datLai(false); })
    .observe(sheet, {attributes: true, attributeFilter: ['hidden']});
})();
