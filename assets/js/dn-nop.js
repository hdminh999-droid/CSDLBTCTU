/* Nộp báo cáo của đơn vị: chọn đơn vị, nhập mã nộp do Ban cấp, chọn loại, kỳ, số ký hiệu và tệp.
   Tệp gửi tới ứng dụng web Google Apps Script của Ban (apps-script/NopBaoCao.gs), chạy dưới quyền chủ thư mục:
   tệp được lưu vào thư mục của đơn vị, đặt tên theo quy ước. Trang không lưu mã nộp, không lưu tệp. */
(function () {
  const CH = window.DN_CAU_HINH || {};
  const URL_NOP = String(CH.nopBaoCao || '').trim();
  const coNop = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(URL_NOP);
  document.querySelectorAll('[data-mo-nop]').forEach((b) => { b.hidden = !coNop; });
  if (!coNop) return;

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const TOI_DA = 20 * 1024 * 1024;
  const DUOI = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];
  /* Kỳ theo loại: tháng (chọn tháng), quý (chọn quý), hoặc cố định tháng cuối kỳ */
  const KY = {Thang: 'thang', Quy: 'quy', '6Thang': '06', '9Thang': '09', Nam: '12', KiemDiem: '12', ChuyenDe: 'thang', ChiTieu: 'thang'};
  const TEN_NHOM = {'Nhóm 1': 'Đảng bộ phường', 'Nhóm 2': 'Đảng bộ xã', 'Nhóm 3': 'Công an, Quân sự', 'Nhóm 4': 'Khối thành phố'};

  const form = $('nop-form');
  const oDv = $('nop-dv');
  const oMa = $('nop-ma');
  const oLoai = $('nop-loai');
  const oThang = $('nop-thang');
  const oQuy = $('nop-quy');
  const oNam = $('nop-nam');
  const oSo = $('nop-so');
  const oChon = $('nop-chon');
  const tha = $('nop-tha');
  const ds = $('nop-ds');
  const oMat = $('nop-mat');
  const loi = $('nop-loi');
  const tt = $('nop-tt');
  const nut = $('nop-gui');
  const xong = $('nop-xong');
  let tep = [];
  let dangGui = false;
  let daTai = false;

  /* Năm, tháng mặc định: tháng trước của năm nay */
  const nay = new Date();
  const namNay = nay.getFullYear();
  [namNay, namNay - 1].forEach((n) => oNam.append(new Option(String(n), String(n))));
  for (let t = 1; t <= 12; t++) oThang.append(new Option(`Tháng ${t}`, String(t).padStart(2, '0')));
  const thangTruoc = nay.getMonth() === 0 ? 12 : nay.getMonth();
  oThang.value = String(thangTruoc).padStart(2, '0');
  if (nay.getMonth() === 0) oNam.value = String(namNay - 1);
  oQuy.value = String(Math.max(1, Math.ceil(thangTruoc / 3)) * 3).padStart(2, '0');

  const chuanSo = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/^\s*s[oố]\s*:?\s*/i, '').replace(/[/\\\s]+/g, '-').replace(/[^A-Za-z0-9.-]/g, '')
    .replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 40);
  const ky = () => {
    const k = KY[oLoai.value];
    const t = k === 'thang' ? oThang.value : k === 'quy' ? oQuy.value : k;
    return `${oNam.value}${t}`;
  };
  const duoiCua = (f) => String(f.name).split('.').pop().toLowerCase();
  const coKb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

  /* Tên tệp sẽ lưu (máy chủ đặt lại đúng theo quy ước, thêm _v2 nếu thư mục đã có tệp cùng tên) */
  const tenLuu = (x) => {
    const so = chuanSo(oSo.value);
    const g = `${oDv.value || 'Mã'}_${ky()}_${oLoai.value}${so ? `_${so}` : ''}${x.vaiTro === 'pl' ? `_PL${x.stt}` : ''}`;
    return `${g}.${duoiCua(x.f)}`;
  };
  const danhSo = () => { let n = 0; tep.forEach((x) => { x.stt = x.vaiTro === 'pl' ? ++n : 0; }); };

  const veDs = () => {
    danhSo();
    ds.replaceChildren();
    tep.forEach((x, i) => {
      const li = el('li', `nop-mc${x.loi ? ' nop-mc-loi' : ''}`);
      const t = el('div', 'nop-mc-t');
      t.append(el('b', null, x.f.name), el('small', null, x.loi || `${coKb(x.f.size)}, lưu thành ${tenLuu(x)}`));
      const vt = el('select', 'dash-select nop-vt');
      vt.setAttribute('aria-label', `Vai trò của tệp ${x.f.name}`);
      vt.append(new Option('Báo cáo', 'chinh'), new Option('Phụ lục', 'pl'));
      vt.value = x.vaiTro;
      vt.disabled = dangGui || !!x.loi;
      vt.addEventListener('change', () => { x.vaiTro = vt.value; veDs(); });
      const bo = el('button', 'nop-bo');
      bo.type = 'button';
      bo.disabled = dangGui;
      bo.setAttribute('aria-label', `Bỏ tệp ${x.f.name}`);
      bo.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      bo.addEventListener('click', () => { tep.splice(i, 1); veDs(); });
      if (x.tinh) li.dataset.tinh = x.tinh;
      if (x.loi) vt.hidden = true;
      li.append(t, vt, bo);
      ds.append(li);
    });
  };
  const themTep = (files) => {
    for (const f of files) {
      if (tep.some((x) => x.f.name === f.name && x.f.size === f.size)) continue;
      const d = duoiCua(f);
      let l = '';
      if (!DUOI.includes(d)) l = 'Không nhận loại tệp này; chỉ nhận PDF, Word, Excel.';
      else if (f.size > TOI_DA) l = `Tệp ${coKb(f.size)}, lớn hơn 20 MB.`;
      else if (!f.size) l = 'Tệp rỗng.';
      /* Tệp đầu tiên là báo cáo; bản Word, Excel cùng báo cáo cũng là báo cáo nếu chưa có báo cáo cùng định dạng; còn lại là phụ lục */
      const daCo = tep.filter((x) => !x.loi && x.vaiTro === 'chinh').map((x) => duoiCua(x.f));
      const vaiTro = !daCo.length || (!daCo.includes(d) && tep.filter((x) => !x.loi).length === daCo.length && d !== 'xls' && d !== 'xlsx') ? 'chinh' : 'pl';
      tep.push({f, vaiTro, loi: l});
    }
    baoLoi('');
    veDs();
  };

  const baoLoi = (s, o) => {
    loi.textContent = s;
    loi.hidden = !s;
    [oDv, oMa, oMat, tha].forEach((x) => x.removeAttribute('aria-invalid'));
    if (s && o) { o.setAttribute('aria-invalid', 'true'); if (o.focus) o.focus(); }
  };

  /* Danh sách đơn vị lấy từ CSDL qua ứng dụng nhận báo cáo (chỉ mã, tên, nhóm) */
  const taiDs = async () => {
    if (daTai) return;
    oDv.replaceChildren(new Option('Đang tải danh sách đơn vị…', ''));
    try {
      const r = await fetch(`${URL_NOP}?action=ds`, {cache: 'no-store'});
      const j = await r.json();
      if (!j.ok || !Array.isArray(j.donVi) || !j.donVi.length) throw new Error('rỗng');
      oDv.replaceChildren(new Option('Chọn đơn vị…', ''));
      const nhom = new Map();
      for (const d of j.donVi) { if (!nhom.has(d.nhom)) nhom.set(d.nhom, []); nhom.get(d.nhom).push(d); }
      for (const [k, rs] of nhom) {
        const g = document.createElement('optgroup');
        g.label = TEN_NHOM[k] || k || 'Khác';
        rs.forEach((d) => g.append(new Option(`${d.ma} – ${String(d.ten).replace(/^Đảng bộ\s+/i, '')}`, d.ma)));
        oDv.append(g);
      }
      daTai = true;
      let cu = '';
      try { cu = localStorage.getItem('dn_nop_dv') || ''; } catch (e) { /* bỏ qua */ }
      if (cu && j.donVi.some((d) => d.ma === cu)) oDv.value = cu;
      veDs();
    } catch (e) {
      oDv.replaceChildren(new Option('Chưa tải được danh sách đơn vị', ''));
      baoLoi('Chưa kết nối được tới nơi nhận báo cáo. Kiểm tra mạng rồi đóng, mở lại khung này.');
    }
  };

  const docTep = (f) => new Promise((ok, hong) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] || '');
    r.onerror = () => hong(new Error('Không đọc được tệp.'));
    r.readAsDataURL(f);
  });

  const khoa = (b) => {
    dangGui = b;
    form.querySelectorAll('input, select, button').forEach((x) => { x.disabled = b; });
    tha.classList.toggle('nop-tha-khoa', b);
    veDs();
  };

  const gui = async (e) => {
    e.preventDefault();
    if (dangGui) return;
    const hop = tep.filter((x) => !x.loi);
    if (!oDv.value) return baoLoi('Chọn đơn vị.', oDv);
    if (!oMa.value.trim()) return baoLoi('Nhập mã nộp báo cáo của đơn vị.', oMa);
    if (!hop.length) return baoLoi(tep.length ? 'Các tệp đã chọn đều không nộp được; chọn tệp khác.' : 'Chọn tệp báo cáo.', tha);
    if (!hop.some((x) => x.vaiTro === 'chinh')) return baoLoi('Cần ít nhất một tệp là báo cáo (không phải phụ lục).', ds.querySelector('select'));
    const trung = hop.filter((x) => x.vaiTro === 'chinh').map((x) => duoiCua(x.f)).find((d, i, a) => a.indexOf(d) !== i);
    if (trung) return baoLoi(`Có hai tệp báo cáo cùng định dạng .${trung}; đặt một tệp là phụ lục hoặc bỏ bớt.`, ds.querySelector('select'));
    if (!oMat.checked) return baoLoi('Xác nhận văn bản gửi lên không có độ mật.', oMat);
    baoLoi('');
    try { localStorage.setItem('dn_nop_dv', oDv.value); } catch (x) { /* bỏ qua */ }
    danhSo();
    khoa(true);
    const daLuu = [];
    let hong = null;
    for (let i = 0; i < hop.length; i++) {
      const x = hop[i];
      x.tinh = 'dang';
      veDs();
      tt.textContent = `Đang gửi tệp ${i + 1}/${hop.length}…`;
      try {
        const duLieu = await docTep(x.f);
        const r = await fetch(URL_NOP, {method: 'POST', body: JSON.stringify({
          ma: oDv.value, maNop: oMa.value.trim(), loai: oLoai.value, ky: ky(), so: oSo.value.trim(),
          vaiTro: x.vaiTro, stt: x.stt, tenGoc: x.f.name, duLieu,
        })});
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
    khoa(false);
    if (hong) {
      const o = {maNop: oMa, ma: oDv, tep: tha, loai: oLoai, ky: oThang}[hong.o];
      const da = daLuu.length ? ` Đã lưu ${daLuu.length} tệp: ${daLuu.map((d) => d.ten).join(', ')}; các tệp này không cần gửi lại.` : '';
      tep = tep.filter((x) => x.tinh !== 'xong');
      tep.forEach((x) => { delete x.tinh; });
      veDs();
      baoLoi(`${hong.loi || 'Chưa nộp được.'}${da}`, o);
      return;
    }
    /* Xong: hiện danh sách tệp đã lưu */
    const ten = oDv.options[oDv.selectedIndex] ? oDv.options[oDv.selectedIndex].textContent : oDv.value;
    $('nop-xong-p').textContent = `${ten}: đã lưu ${daLuu.length} tệp vào thư mục báo cáo của đơn vị lúc ${daLuu[daLuu.length - 1].luc}.`;
    const ul = $('nop-xong-ds');
    ul.replaceChildren(...daLuu.map((d) => { const li = el('li', 'nop-mc'); const t = el('div', 'nop-mc-t'); t.append(el('b', null, d.ten)); li.append(t); return li; }));
    form.hidden = true;
    xong.hidden = false;
    xong.focus();
  };

  const datLai = (giuMa) => {
    tep = [];
    oSo.value = '';
    oMat.checked = false;
    if (!giuMa) oMa.value = '';
    baoLoi('');
    form.hidden = false;
    xong.hidden = true;
    veDs();
  };

  /* Kỳ: hiện ô theo loại báo cáo */
  const doiLoai = () => {
    const k = KY[oLoai.value];
    oThang.hidden = k !== 'thang';
    oQuy.hidden = k !== 'quy';
    veDs();
  };
  oLoai.addEventListener('change', doiLoai);
  [oThang, oQuy, oNam, oDv].forEach((o) => o.addEventListener('change', veDs));
  oSo.addEventListener('input', veDs);
  oMa.addEventListener('input', () => { oMa.value = oMa.value.toUpperCase().replace(/\s+/g, ''); });
  oChon.addEventListener('change', () => { themTep([...oChon.files]); oChon.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => tha.addEventListener(t, (e) => { e.preventDefault(); if (!dangGui) tha.classList.add('nop-tha-vao'); }));
  ['dragleave', 'drop'].forEach((t) => tha.addEventListener(t, (e) => { e.preventDefault(); tha.classList.remove('nop-tha-vao'); }));
  tha.addEventListener('drop', (e) => { if (!dangGui && e.dataTransfer) themTep([...e.dataTransfer.files]); });
  form.addEventListener('submit', gui);
  $('nop-tiep').addEventListener('click', () => { datLai(true); oLoai.focus(); });
  doiLoai();

  document.querySelectorAll('[data-mo-nop]').forEach((b) => b.addEventListener('click', () => {
    if (xong.hidden === false) datLai(true);
    if (window.DN && DN.moSheet) DN.moSheet('sheet-nop');
    taiDs();
  }));
  /* Đóng khung thì quên mã nộp và tệp đã chọn */
  new MutationObserver(() => { if ($('sheet-nop').hidden && !dangGui) datLai(false); })
    .observe($('sheet-nop'), {attributes: true, attributeFilter: ['hidden']});
})();
