{
  /* Biểu so sánh: đơn vị làm tốt nhất và đơn vị cần quan tâm, theo tỷ lệ nội dung đạt "Đạt" trở lên
     (thanh chia ba phần Vượt / Đạt / Không đạt trên số nội dung đã có mức) hoặc theo điểm tạm tính. */
  const DN = window.DN;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  };
  const SO_DONG = 10;
  const NGUONG = 70;
  const NHOM = {
    tat_ca: () => true,
    phuong: (r) => r.nhom === 'Nhóm 1',
    xa: (r) => r.nhom === 'Nhóm 2',
    khac: (r) => r.nhom !== 'Nhóm 1' && r.nhom !== 'Nhóm 2',
  };
  const st = {theo: 'ty_le', nhom: 'tat_ca'};
  const mauMuc = () => { const L = DN.M.noi_dung.lop; return {v: L[0].c, d: L[1].c, kd: L[2].c}; };
  const pt = (v) => `${DN.f1(v).replace(/,0$/, '')}%`;

  const giaTri = (r) => (st.theo === 'diem' ? (DN.coSo(r.diem) ? +r.diem : null) : r.ty_le_dat);
  const soSanh = (a, b) => (giaTri(b) - giaTri(a))
    || ((b.ty_le_vuot || 0) - (a.ty_le_vuot || 0))
    || ((a.so_kd || 0) - (b.so_kd || 0))
    || ((b.so_co_muc || 0) - (a.so_co_muc || 0))
    || String(a.ma).localeCompare(String(b.ma));

  const dong = (r, hang, kieu) => {
    const li = el('li', `tt-dong tt-${kieu}`);
    const b = el('button', 'tt-bam');
    b.type = 'button';
    b.title = `Mở hồ sơ ${DN.tenDv(r.ten)}`;
    b.addEventListener('click', () => DN.chon(r.ma, true));
    const ten = el('span', 'tt-ten');
    ten.append(el('b', 'tt-hang', hang), el('span', 'tt-ten-c', DN.tenNgan(r.ma, r.ten)), el('small', 'tt-ma', r.ma));
    const thanh = el('span', 'tt-thanh');
    const m = mauMuc();
    if (st.theo === 'diem') {
      const p = el('span', 'tt-p');
      p.style.width = `${Math.max(0, Math.min(100, +r.diem))}%`;
      p.style.background = kieu === 'tot' ? m.v : m.kd;
      thanh.append(p);
    } else {
      const co = r.so_co_muc || 0;
      for (const [k, n] of [['v', r.so_v], ['d', r.so_d], ['kd', r.so_kd]]) {
        if (!n || !co) continue;
        const p = el('span', 'tt-p');
        p.style.width = `${(n / co) * 100}%`;
        p.style.background = m[k];
        thanh.append(p);
      }
      const vach = el('span', 'tt-vach');
      vach.style.left = `${NGUONG}%`;
      thanh.append(vach);
    }
    const v = giaTri(r);
    const so = el('span', 'tt-so', st.theo === 'diem' ? DN.so(v) : pt(v));
    const phu = st.theo === 'diem'
      ? `${DN.f0(r.so_co_muc || 0)} nội dung đã có mức`
      : `${DN.f0(r.so_v || 0)} Vượt · ${DN.f0(r.so_d || 0)} Đạt · ${DN.f0(r.so_kd || 0)} Không đạt`;
    thanh.title = phu;
    b.append(ten, thanh, so);
    li.append(b);
    li.setAttribute('aria-label', `${hang}. ${DN.tenDv(r.ten)}: ${so.textContent} (${phu})`);
    return li;
  };

  const cot = (tieuDe, ghi, rs, kieu, hangDau) => {
    const c = el('div', `tt-cot tt-cot-${kieu}`);
    const h = el('div', 'tt-cot-dau');
    h.append(el('span', 'tt-cham'), el('h4', 'tt-cot-t', tieuDe), el('span', 'tt-cot-g', ghi));
    const ol = el('ol', 'tt-ds');
    rs.forEach((r, i) => ol.append(dong(r, hangDau(i), kieu)));
    c.append(h, ol);
    return c;
  };

  dash.draw('tot_te', (e) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    const rs = d.data.filter((r) => (r.so_co_muc || 0) > 0 && giaTri(r) != null && NHOM[st.nhom](r)).sort(soSanh);
    if (!rs.length) {
      e.append(el('p', 'dn-trong', 'Chưa có đơn vị nào có nội dung đã có mức trong nhóm này.'));
      return;
    }
    const n = Math.min(SO_DONG, Math.max(1, Math.floor(rs.length / 2)));
    const tot = rs.slice(0, n);
    const te = rs.slice(-n).reverse();
    const datNguong = rs.filter((r) => (r.ty_le_dat || 0) >= NGUONG).length;

    const tom = el('div', 'tt-tom');
    const thanhTom = el('span', 'tt-tom-thanh');
    const pTot = el('span', 'tt-tom-tot');
    pTot.style.width = `${(datNguong / rs.length) * 100}%`;
    thanhTom.append(pTot);
    const chuTom = el('p', 'tt-tom-chu');
    chuTom.append(el('b', null, `${DN.f0(datNguong)}/${DN.f0(rs.length)}`), ` đơn vị có từ ${NGUONG}% nội dung đạt “Đạt” trở lên; `,
      el('b', null, DN.f0(rs.length - datNguong)), ' đơn vị dưới ngưỡng.');
    tom.append(chuTom, thanhTom);

    const luoi = el('div', 'tt-luoi');
    const ghi = st.theo === 'diem' ? 'điểm tạm tính' : 'tỷ lệ đạt “Đạt” trở lên';
    luoi.append(
      cot('Làm tốt nhất', `${n} đơn vị cao nhất theo ${ghi}`, tot, 'tot', (i) => i + 1),
      cot('Cần quan tâm', `${n} đơn vị thấp nhất theo ${ghi}`, te, 'te', (i) => rs.length - i),
    );
    e.append(tom, luoi);
  });

  /* Bộ lọc: theo chỉ số và theo nhóm */
  document.querySelectorAll('[data-tt-theo]').forEach((b) => b.addEventListener('click', () => {
    st.theo = b.dataset.ttTheo;
    document.querySelectorAll('[data-tt-theo]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    DN.ve('tot_te');
  }));
  document.querySelectorAll('[data-tt-nhom]').forEach((b) => b.addEventListener('click', () => {
    st.nhom = b.dataset.ttNhom;
    document.querySelectorAll('[data-tt-nhom]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    DN.ve('tot_te');
  }));
}
