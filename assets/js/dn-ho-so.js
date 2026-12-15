/* Hồ sơ đơn vị: tiến độ từng nội dung dạng thẻ dễ đọc (thanh tỷ lệ thực hiện so với chỉ tiêu, nhãn mức tạm tính,
   tiến độ, cảnh báo), lọc nhanh nhóm cần quan tâm. Trang theo dõi tiến độ theo tháng, quý, năm nên không hiển thị
   kết quả thẩm định; bảng số liệu đầy đủ để trong mục thu gọn. */
(function () {
  const DN = window.DN;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const MUC = {V: ['Vượt', 'v'], 'Đ': ['Đạt', 'd'], 'KĐ': ['Không đạt', 'kd']};
  const mucCua = (r) => r.muc_tam_tinh || r.muc_chot || r.muc_so_lieu || null;
  const coSo = (v) => v != null && v !== '' && !Number.isNaN(+v);
  const coSoLieu = (r) => coSo(r.ky) || coSo(r.gia_tri) || !!(r.ket_qua && String(r.ket_qua).trim()) || !!mucCua(r);
  const cham = (r) => /chậm/i.test(r.tien_do || '');

  /* Bối cảnh cùng điều kiện: so đơn vị với các đơn vị cùng cụm (hoặc cùng Nhóm khi chưa phân cụm), không tính chính nó.
     Nội dung “Không đạt” mà dưới một nửa nhóm đạt được là khó chung (xem lại chỉ tiêu giao, điều kiện địa bàn);
     từ 80% nhóm đã đạt mà đơn vị chưa đạt là việc riêng của đơn vị. Cần ít nhất 5 đơn vị đã có mức mới kết luận. */
  let bcMap = new Map();
  let dvHt = null;
  const napBc = () => {
    const b = dash.data('boi_canh');
    bcMap = b.status === 'ok' ? new Map(b.data.map((x) => [`${x.nhom_ss}|${x.ma_nd}`, x])) : new Map();
  };
  const boiCanh = (u, r) => {
    const x = u && bcMap.get(`${u.nhom_ss}|${r.ma_nd}`);
    if (!x) return null;
    const m = mucCua(r);
    const n = x.n_muc - (m === 'V' || m === 'Đ' || m === 'KĐ' ? 1 : 0);
    const dat = x.n_dat - (m === 'V' || m === 'Đ' ? 1 : 0);
    if (n < 5) return null;
    const ti = dat / n;
    return {n, dat, ti, tv: x.n_tl >= 5 ? x.tv_tl : null, loai: m !== 'KĐ' ? null : ti < 0.5 ? 'chung' : ti >= 0.8 ? 'rieng' : null};
  };
  const tenSs = (u) => (u.cum ? `cùng cụm ${u.cum}` : `cùng ${u.nhom}`);
  DN.boiCanh = (u, r) => { napBc(); return boiCanh(u, r); };
  const LOC = [
    ['tat_ca', 'Tất cả', () => true],
    ['can', 'Cần quan tâm', (r) => mucCua(r) === 'KĐ' || cham(r) || !!r.canh_bao],
    ['kd', 'Không đạt', (r) => mucCua(r) === 'KĐ'],
    ['cham', 'Chậm tiến độ', cham],
    ['dat', 'Đạt trở lên', (r) => mucCua(r) === 'V' || mucCua(r) === 'Đ'],
    ['chua', 'Chưa có số liệu', (r) => !coSoLieu(r)],
  ];
  if (!DN.st.hsLoc) DN.st.hsLoc = 'tat_ca';
  let maTruoc = null;

  let tcMap = new Map();
  const theNd = (r) => {
    const m = mucCua(r);
    const [tenMuc, k] = MUC[m] || ['Chưa có mức', '0'];
    const co = coSoLieu(r);
    const a = el('article', `hs-nd hs-nd-${co ? k : 'trong'}${cham(r) ? ' hs-nd-cham' : ''}`);
    a.dataset.nd = r.ma_nd;
    const dau = el('div', 'hs-dau');
    dau.append(el('span', 'hs-so', DN.so(r.stt, DN.f0)), el('h4', 'hs-ten', r.noi_dung || r.ma_nd), el('span', `hs-muc hs-muc-${k}`, co ? tenMuc : 'Chưa có số liệu'));
    a.append(dau);
    if (coSo(r.ty_le_th)) {
      const tl = +r.ty_le_th;
      const tien = el('div', 'hs-tien');
      const thanh = el('div', 'hs-thanh');
      thanh.setAttribute('role', 'img');
      thanh.setAttribute('aria-label', `Tỷ lệ thực hiện ${DN.so(tl)}% so với chỉ tiêu`);
      const dat = el('span', `hs-dat hs-dat-${cham(r) && k !== 'kd' ? 'cham' : k}`);
      dat.style.width = `${Math.max(1.5, Math.min(tl, 120) / 120 * 100)}%`;
      const moc = el('i', 'hs-moc');
      moc.title = '100% chỉ tiêu';
      thanh.append(dat, moc);
      tien.append(thanh, el('b', 'hs-pt', `${DN.so(tl)}%`));
      a.append(tien);
    } else if (coSo(r.gia_tri)) {
      const so = el('p', 'hs-giatri');
      so.append(el('b', null, DN.so(r.gia_tri)), el('span', null, coSo(r.chi_tieu) ? ` / chỉ tiêu ${DN.so(r.chi_tieu)}` : ' theo báo cáo'));
      a.append(so);
    }
    /* Ngưỡng của nội dung để so ngay với số liệu */
    const tc = tcMap.get(r.ma_nd);
    const ngan = (x) => !x || String(x).length <= 40;
    if (tc && (tc.muc_d || tc.muc_v) && coSo(r.gia_tri) && !coSo(r.chi_tieu) && ngan(tc.muc_v) && ngan(tc.muc_d) && ngan(tc.muc_kd)) {
      const ng = el('p', 'hs-nguong');
      if (tc.muc_v) ng.append(el('span', 'hs-ng-v', `Vượt: ${tc.muc_v}`));
      if (tc.muc_d) ng.append(el('span', 'hs-ng-d', `Đạt: ${tc.muc_d}`));
      if (tc.muc_kd) ng.append(el('span', 'hs-ng-kd', `Không đạt: ${tc.muc_kd}`));
      a.append(ng);
    }
    const phu = el('p', 'hs-phu');
    const them = (nodes) => { if (phu.childNodes.length) phu.append(el('span', 'hs-cham-ngan')); phu.append(...nodes); };
    if (coSo(r.ty_le_th) && coSo(r.gia_tri)) {
      const s = el('span');
      s.append('Số liệu ', el('b', null, DN.so(r.gia_tri)));
      if (coSo(r.chi_tieu)) s.append(' / chỉ tiêu ', el('b', null, DN.so(r.chi_tieu)));
      them([s]);
    }
    if (coSo(r.ky)) them([el('span', null, `Kỳ ${DN.ky(r.ky)}`)]);
    if (r.tien_do) them([el('span', `hs-td${cham(r) ? ' hs-td-cham' : ''}`, r.tien_do)]);
    if (coSo(r.he_so)) them([el('span', 'hs-hs', `Hệ số khó ${DN.so(r.he_so, DN.f0)}`)]);
    if (phu.childNodes.length) a.append(phu);
    const bc = co && dvHt ? boiCanh(dvHt, r) : null;
    if (bc) {
      const p = el('p', `hs-bc${bc.loai ? ` hs-bc-${bc.loai}` : ''}`);
      if (bc.loai === 'chung') p.append(el('b', null, 'Khó chung'), `${bc.n - bc.dat}/${bc.n} đơn vị ${tenSs(dvHt)} cũng chưa đạt`);
      else if (bc.loai === 'rieng') p.append(el('b', null, 'Riêng đơn vị'), `${bc.dat}/${bc.n} đơn vị ${tenSs(dvHt)} đã đạt`);
      else p.append(`${bc.dat}/${bc.n} đơn vị ${tenSs(dvHt)} đạt trở lên`);
      if (bc.tv != null && coSo(r.ty_le_th)) p.append(`; trung vị nhóm ${DN.so(bc.tv)}% chỉ tiêu`);
      a.append(p);
    }
    if (r.ket_qua && String(r.ket_qua).trim()) a.append(el('p', 'hs-kq', r.ket_qua));
    else if (!co) a.append(el('p', 'hs-kq hs-kq-trong', 'Đơn vị chưa báo cáo số liệu, kết quả của nội dung này.'));
    if (r.canh_bao) {
      const cb = el('p', 'hs-cb');
      cb.append(el('span', 'hs-cb-i', '!'), el('span', null, r.canh_bao));
      a.append(cb);
    }
    return a;
  };


  /* ---------- Tổng quan đơn vị: nhìn một lượt là nắm được tình hình ---------- */
  const XU_LOP = {'Hoàn thành xuất sắc nhiệm vụ': 'xs', 'Hoàn thành tốt nhiệm vụ': 'tot', 'Hoàn thành nhiệm vụ': 'ht', 'Không hoàn thành nhiệm vụ': 'kht'};
  const NS_SVG = 'http://www.w3.org/2000/svg';
  const vong = (ti) => {
    const s = document.createElementNS(NS_SVG, 'svg');
    s.setAttribute('viewBox', '0 0 44 44');
    s.setAttribute('class', 'tq-vong');
    s.setAttribute('aria-hidden', 'true');
    const c1 = document.createElementNS(NS_SVG, 'circle');
    c1.setAttribute('cx', 22); c1.setAttribute('cy', 22); c1.setAttribute('r', 18); c1.setAttribute('class', 'tq-vong-nen');
    const c2 = document.createElementNS(NS_SVG, 'circle');
    c2.setAttribute('cx', 22); c2.setAttribute('cy', 22); c2.setAttribute('r', 18); c2.setAttribute('class', 'tq-vong-gt');
    const L = 2 * Math.PI * 18;
    c2.setAttribute('stroke-dasharray', `${(L * Math.max(0, Math.min(1, ti))).toFixed(2)} ${L.toFixed(2)}`);
    s.append(c1, c2);
    return s;
  };
  const moChiTiet = (maNd) => {
    const ct = document.getElementById('ct-mo');
    if (ct) ct.open = true;
    DN.st.hsLoc = 'tat_ca';
    DN.ve('dv_hs');
    requestAnimationFrame(() => {
      const the = document.querySelector(`#sheet-dv .hs-nd[data-nd="${maNd}"]`);
      if (!the) return;
      the.scrollIntoView({behavior: document.documentElement.classList.contains('nhip') ? 'smooth' : 'auto', block: 'center'});
      the.classList.remove('hs-nd-sang');
      void the.offsetWidth;
      the.classList.add('hs-nd-sang');
    });
  };
  const o = (cls, nhan, so, phu, them) => {
    const t = el('div', `tq-o ${cls}`);
    if (them) t.append(them);
    const tx = el('div', 'tq-o-tx');
    tx.append(el('span', 'tq-o-n', nhan), el('b', 'tq-o-so', so));
    if (phu) tx.append(el('small', 'tq-o-phu', phu));
    t.append(tx);
    return t;
  };

  dash.draw('dv_tong', (e) => {
    const dvd = dash.data('don_vi');
    if (DN.baoLoi(e, dvd.status)) return;
    e.replaceChildren();
    if (!DN.st.sel) return;
    const u = dvd.data.find((x) => x.ma === DN.st.sel);
    if (!u) return;
    const d = dash.data('dg_ct');
    const rs = d.status === 'ok' ? d.data.filter((r) => r.ma === u.ma).sort((a, b) => (+a.stt || 0) - (+b.stt || 0)) : [];
    const nNd = rs.length || +u.so_nd || 0;
    const nCo = rs.length ? rs.filter(coSoLieu).length : +u.so_co_dl || 0;
    const dem = (m) => (rs.length ? rs.filter((r) => mucCua(r) === m).length : +({V: u.so_v, 'Đ': u.so_d, 'KĐ': u.so_kd}[m]) || 0);
    const nV = dem('V'); const nD = dem('Đ'); const nKD = dem('KĐ');
    const nCham = rs.length ? rs.filter(cham).length : +u.so_cham || 0;
    const nCB = rs.length ? rs.filter((r) => !!r.canh_bao).length : +u.so_canh_bao || 0;
    const cungNhom = dvd.data.filter((x) => x.nhom === u.nhom).length;
    napBc();
    dvHt = u;
    const loaiKd = rs.filter((r) => mucCua(r) === 'KĐ').map((r) => (boiCanh(u, r) || {}).loai);
    const nRieng = loaiKd.filter((x) => x === 'rieng').length;
    const nChung = loaiKd.filter((x) => x === 'chung').length;
    const hang = u.cum && coSo(u.hang_ss) ? `hạng ${DN.f0(+u.hang_ss)}/${u.n_ss_diem} trong cụm ${u.cum}`
      : coSo(u.xep_hang) ? `hạng ${DN.f0(+u.xep_hang)}/${cungNhom} trong ${u.nhom}` : 'chưa xếp hạng';
    const lech = !coSo(u.lech_tv) ? '' : +u.lech_tv === 0 ? '; bằng trung vị nhóm'
      : `; ${+u.lech_tv > 0 ? 'cao hơn' : 'thấp hơn'} trung vị nhóm ${DN.so(Math.abs(+u.lech_tv))} điểm`;

    /* Đầu: tên, nhóm, xu hướng, nút */
    const dau = el('header', 'tq-dau');
    const trai = el('div', 'tq-dau-t');
    trai.append(el('h3', 'tq-ten', DN.tenDv(u.ten)));
    const the = el('p', 'tq-the');
    the.append(el('span', 'tq-ma', u.ma), el('span', null, u.nhom || ''));
    if (u.cum) the.append(el('span', null, `Cụm ${u.cum}`));
    if (u.xu_huong) the.append(el('span', `tq-xu tq-xu-${XU_LOP[u.xu_huong] || 'chua'}`, `${u.xu_huong}${u.xu_huong === 'Chưa có mức' ? '' : ' (tạm tính)'}`));
    trai.append(the);
    const bd = dash.data('ban_do');
    const f = bd.status === 'ok' && Array.isArray(bd.data) ? bd.data.find((x) => x && x.ma === u.ma) : null;
    if (f && f.truoc_sap_xep) trai.append(el('p', 'tq-goc', `Hình thành từ: ${f.truoc_sap_xep}`));
    if (u.xep_loai_du_bao) trai.append(el('p', 'tq-goc', `Xếp loại dự báo theo Bộ tiêu chí: ${u.xep_loai_du_bao}`));
    const nut = el('div', 'tq-nut');
    const xuat = el('button', 'tq-xuat');
    xuat.type = 'button';
    xuat.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5"/><path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/></svg>';
    xuat.append(el('span', null, 'Xuất báo cáo đơn vị'), el('small', null, 'Word'));
    xuat.addEventListener('click', () => DN.xuatBaoCao && DN.xuatBaoCao.donVi(u.ma, xuat));
    nut.append(xuat);
    if (DN.coDiaBan(u.ma)) {
      const bdo = el('button', 'tq-phu', 'Xem trên bản đồ');
      bdo.type = 'button';
      bdo.addEventListener('click', () => DN.thuPhong('dv'));
      nut.append(bdo);
    }
    dau.append(trai, nut);
    e.append(dau);

    /* Các ô số liệu chính */
    const kpi = el('div', 'tq-kpi');
    kpi.append(
      o('tq-o-co', 'Có số liệu', `${nCo}/${nNd}`, `${nNd - nCo} nội dung chưa báo cáo`, vong(nNd ? nCo / nNd : 0)),
      o('tq-o-dat', 'Đạt trở lên', String(nV + nD), `Vượt ${nV}, Đạt ${nD}${nV + nD + nKD ? `; ${DN.f1(Math.round((nV + nD) / (nV + nD + nKD) * 1000) / 10)}% số đã có mức` : ''}`),
      o('tq-o-kd', 'Không đạt', String(nKD), !nKD ? 'không có' : nRieng || nChung ? [nRieng ? `${nRieng} riêng đơn vị` : '', nChung ? `${nChung} khó chung của nhóm` : ''].filter(Boolean).join(', ') : 'cần tập trung chỉ đạo'),
      o('tq-o-cham', 'Chậm tiến độ', String(nCham), `${nCB} nội dung có cảnh báo`),
      o('tq-o-diem', 'Điểm tạm tính', DN.so(u.diem), hang + (hang === 'chưa xếp hạng' ? '' : lech)),
    );
    e.append(kpi);

    if (!rs.length) return;
    const giua = el('div', 'tq-giua');

    /* Toàn cảnh 26 nội dung: mỗi ô một nội dung, màu theo mức, viền vàng là chậm tiến độ */
    const ma = el('section', 'tq-the-k tq-matran');
    const hm = el('div', 'tq-k-dau');
    hm.append(el('h4', null, `Toàn cảnh ${nNd} nội dung`));
    const cg = el('div', 'tq-cg');
    [['v', 'Vượt'], ['d', 'Đạt'], ['kd', 'Không đạt'], ['0', 'Chưa có số liệu'], ['cham', 'Chậm tiến độ']].forEach(([k, t]) => { const x = el('span', `tq-cg-i tq-cg-${k}`); x.append(el('i'), t); cg.append(x); });
    hm.append(cg);
    ma.append(hm);
    const nhom = new Map();
    rs.forEach((r) => { const g = r.nhom_lv || 'Nội dung khác'; if (!nhom.has(g)) nhom.set(g, []); nhom.get(g).push(r); });
    const luoi = el('div', 'tq-luoi');
    for (const [g, ds] of nhom) {
      const hang = el('div', 'tq-hang');
      const datN = ds.filter((r) => ['V', 'Đ'].includes(mucCua(r))).length;
      hang.append(el('span', 'tq-hang-t', DN.tenLv ? DN.tenLv(g) : g));
      const oo = el('div', 'tq-hang-o');
      ds.forEach((r) => {
        const m = mucCua(r);
        const k = coSoLieu(r) ? ((MUC[m] || [])[1] || '0') : 'trong';
        const b = el('button', `tq-nd tq-nd-${k}${cham(r) ? ' tq-nd-cham' : ''}`, DN.so(r.stt, DN.f0));
        b.type = 'button';
        const mo = [`${DN.so(r.stt, DN.f0)}. ${r.noi_dung}`, coSoLieu(r) ? ((MUC[m] || ['Chưa có mức'])[0]) : 'Chưa có số liệu'];
        if (coSo(r.ty_le_th)) mo.push(`${DN.so(r.ty_le_th)}% chỉ tiêu`);
        if (r.tien_do) mo.push(r.tien_do);
        b.title = mo.join(', ');
        b.setAttribute('aria-label', b.title);
        b.addEventListener('click', () => moChiTiet(r.ma_nd));
        oo.append(b);
      });
      hang.append(oo, el('span', 'tq-hang-s', `${datN}/${ds.length}`));
      luoi.append(hang);
    }
    ma.append(luoi, el('p', 'tq-ghi', 'Số trong ô là thứ tự nội dung; bấm vào ô để xem chi tiết. Số bên phải: nội dung đạt “Đạt” trở lên trên tổng số của lĩnh vực.'));

    /* Cần tập trung đôn đốc */
    const can = el('section', 'tq-the-k tq-can');
    const ds = rs.filter((r) => mucCua(r) === 'KĐ' || cham(r) || !!r.canh_bao)
      .map((r) => ({r, bc: mucCua(r) === 'KĐ' ? boiCanh(u, r) : null}))
      .sort((a, b) => (mucCua(b.r) === 'KĐ') - (mucCua(a.r) === 'KĐ')
        || ((b.bc && b.bc.loai === 'rieng') - (a.bc && a.bc.loai === 'rieng')) || (+a.r.stt || 0) - (+b.r.stt || 0));
    const hc = el('div', 'tq-k-dau');
    hc.append(el('h4', null, 'Cần tập trung đôn đốc'), el('span', 'tq-dem', String(ds.length)));
    can.append(hc);
    if (!ds.length) can.append(el('p', 'tq-tot', 'Không có nội dung chưa đạt, chậm tiến độ hoặc có cảnh báo.'));
    const ul = el('ul', 'tq-ds');
    ds.forEach(({r, bc}) => {
      const li = el('li');
      const b = el('button', 'tq-dong');
      b.type = 'button';
      const m = mucCua(r);
      const k = (MUC[m] || [])[1] || '0';
      const lydo = [];
      if (coSo(r.ty_le_th)) lydo.push(`${DN.so(r.ty_le_th)}% chỉ tiêu`);
      if (cham(r)) lydo.push('chậm tiến độ');
      else if (r.canh_bao) lydo.push(String(r.canh_bao).toLocaleLowerCase('vi'));
      if (bc && bc.loai === 'rieng') lydo.push(`riêng đơn vị, ${bc.dat}/${bc.n} đơn vị ${tenSs(u)} đã đạt`);
      else if (bc && bc.loai === 'chung') lydo.push(`khó chung, ${bc.n - bc.dat}/${bc.n} đơn vị ${tenSs(u)} cũng chưa đạt`);
      if (coSo(r.ky)) lydo.push(`kỳ ${DN.ky(r.ky)}`);
      const t = el('span', 'tq-dong-t');
      t.append(el('b', null, r.noi_dung), el('small', null, lydo.join(', ')));
      b.append(el('span', `tq-nd tq-nd-${k}${cham(r) ? ' tq-nd-cham' : ''}`, DN.so(r.stt, DN.f0)), t, el('span', `hs-muc hs-muc-${k}`, (MUC[m] || ['Chưa có mức'])[0]));
      b.addEventListener('click', () => moChiTiet(r.ma_nd));
      li.append(b);
      ul.append(li);
    });
    if (ds.length) can.append(ul);
    const chua = rs.filter((r) => !coSoLieu(r));
    if (chua.length) can.append(el('p', 'tq-chua', `Chưa có số liệu: nội dung ${chua.map((r) => DN.so(r.stt, DN.f0)).join(', ')}.`));
    giua.append(ma, can);
    e.append(giua);
  });

  const chonGoc = DN.chon;
  DN.chon = (...a) => { chonGoc(...a); const ct = document.getElementById('ct-mo'); if (ct) ct.open = false; DN.ve('dv_tong', 'dv_hs'); };

  dash.draw('dv_hs', (e) => {
    const d = dash.data('dg_ct');
    if (DN.baoLoi(e, d.status)) return;
    const tcs = dash.data('tieu_chi');
    tcMap = tcs.status === 'ok' ? new Map(tcs.data.map((t) => [t.ma_nd, t])) : new Map();
    e.replaceChildren();
    if (!DN.st.sel) return;
    if (maTruoc !== DN.st.sel) { maTruoc = DN.st.sel; DN.st.hsLoc = 'tat_ca'; }
    napBc();
    const dvs = dash.data('don_vi');
    dvHt = dvs.status === 'ok' ? dvs.data.find((x) => x.ma === DN.st.sel) || null : null;
    const rs = d.data.filter((r) => r.ma === DN.st.sel).sort((a, b) => (+a.stt || 0) - (+b.stt || 0));
    if (!rs.length) { e.append(el('p', 'dn-mo', 'Chưa có dòng đánh giá của đơn vị này trong CSDL.')); return; }

    /* Lọc nhanh */
    const loc = el('div', 'hs-loc');
    loc.setAttribute('role', 'group');
    loc.setAttribute('aria-label', 'Lọc nội dung');
    for (const [ma, ten, f] of LOC) {
      const n = rs.filter(f).length;
      if (!n && ma !== 'tat_ca') continue;
      const b = el('button', `hs-chip hs-chip-${ma}`);
      b.type = 'button';
      b.setAttribute('aria-pressed', DN.st.hsLoc === ma ? 'true' : 'false');
      b.append(el('span', null, ten), el('b', null, String(n)));
      b.addEventListener('click', () => { DN.st.hsLoc = ma; DN.ve('dv_hs'); });
      loc.append(b);
    }
    e.append(loc);

    const f = (LOC.find((x) => x[0] === DN.st.hsLoc) || LOC[0])[2];
    const chon = rs.filter(f);
    if (!chon.length) { e.append(el('p', 'dn-mo', 'Không có nội dung nào trong nhóm này.')); return; }
    const nhom = new Map();
    for (const r of chon) { const g = r.nhom_lv || 'Nội dung khác'; if (!nhom.has(g)) nhom.set(g, []); nhom.get(g).push(r); }
    for (const [g, ds] of nhom) {
      const tatCa = rs.filter((r) => (r.nhom_lv || 'Nội dung khác') === g);
      const dat = tatCa.filter((r) => ['V', 'Đ'].includes(mucCua(r))).length;
      const sec = el('section', 'hs-nhom');
      const h = el('h4', 'hs-nhom-t');
      h.append(el('span', null, DN.tenLv ? DN.tenLv(g) : g), el('small', null, `${dat}/${tatCa.length} nội dung đạt “Đạt” trở lên`));
      const luoi = el('div', 'hs-luoi');
      ds.forEach((r) => luoi.append(theNd(r)));
      sec.append(h, luoi);
      e.append(sec);
    }
  });
})();
