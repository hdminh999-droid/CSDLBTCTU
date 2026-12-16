{
  /* Biểu so sánh: đơn vị làm tốt nhất và đơn vị cần quan tâm, theo tỷ lệ nội dung đạt "Đạt" trở lên
     (thanh chia ba phần Vượt / Đạt / Không đạt trên số nội dung đã có mức), theo điểm tạm tính, hoặc theo mức chênh
     với cụm cùng điều kiện (so công bằng giữa nơi thuận lợi và nơi khó khăn). */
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

  const giaTri = (r) => (st.theo === 'diem' ? (DN.coSo(r.diem) ? +r.diem : null) : st.theo === 'cum' ? r.lech : r.ty_le_dat);
  const soSanh = (a, b) => (giaTri(b) - giaTri(a))
    || ((b.ty_le_vuot || 0) - (a.ty_le_vuot || 0))
    || ((a.so_kd || 0) - (b.so_kd || 0))
    || ((b.so_co_muc || 0) - (a.so_co_muc || 0))
    || String(a.ma).localeCompare(String(b.ma));

  const dong = (r, hang, kieu, X) => {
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
    } else if (st.theo === 'cum') {
      /* Thanh hai phía: hơn cụm kéo sang phải, kém cụm kéo sang trái từ vạch giữa */
      thanh.classList.add('tt-thanh-2');
      const p = el('span', 'tt-p');
      const w = Math.min(1, Math.abs(r.lech) / X) * 50;
      p.style.width = `${Math.max(0.8, w)}%`;
      p.style.left = r.lech >= 0 ? '50%' : `${50 - w}%`;
      p.style.background = DN.lop('so_cum', r.lech).c;
      const vach = el('span', 'tt-vach');
      vach.style.left = '50%';
      thanh.append(p, vach);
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
    const so = el('span', 'tt-so', st.theo === 'diem' ? DN.so(v) : st.theo === 'cum' ? DN.dau(v) : pt(v));
    const phu = st.theo === 'diem'
      ? `${DN.f0(r.so_co_muc || 0)} nội dung đã có mức`
      : st.theo === 'cum' ? `${DN.chenh(r.lech, 'mức giữa của cụm')}, so trên ${DN.f0(r.n_lech)} nội dung; cụm ${r.nhom_ss}`
        : `${DN.f0(r.so_v || 0)} Vượt, ${DN.f0(r.so_d || 0)} Đạt, ${DN.f0(r.so_kd || 0)} Không đạt`;
    thanh.title = phu;
    b.append(ten, thanh, so);
    li.append(b);
    li.setAttribute('aria-label', `${hang}. ${DN.tenDv(r.ten)}: ${so.textContent} (${phu})`);
    return li;
  };

  const cot = (tieuDe, ghi, rs, kieu, hangDau, X) => {
    const c = el('div', `tt-cot tt-cot-${kieu}`);
    const h = el('div', 'tt-cot-dau');
    h.append(el('span', 'tt-cham'), el('h4', 'tt-cot-t', tieuDe), el('span', 'tt-cot-g', ghi));
    const ol = el('ol', 'tt-ds');
    rs.forEach((r, i) => ol.append(dong(r, hangDau(i), kieu, X)));
    c.append(h, ol);
    return c;
  };

  dash.draw('tot_te', (e) => {
    const d = dash.data('don_vi');
    if (DN.baoLoi(e, d.status)) return;
    e.replaceChildren();
    /* Đơn vị mới có mức ở ít nội dung thì tỷ lệ và điểm chưa nói lên điều gì: không đưa vào danh sách */
    const rs = d.data.filter((r) => (st.theo === 'cum' || r.du_muc) && giaTri(r) != null && NHOM[st.nhom](r)).sort(soSanh);
    if (!rs.length) {
      e.append(el('p', 'dn-trong', st.theo === 'cum' ? 'Chưa có đơn vị nào đủ số liệu để so với cụm cùng điều kiện.' : 'Chưa có đơn vị nào trong nhóm này có mức ở từ một nửa số nội dung.'));
      return;
    }
    const n = Math.min(SO_DONG, Math.max(1, Math.floor(rs.length / 2)));
    const tot = rs.slice(0, n);
    const te = rs.slice(-n).reverse();
    const datNguong = rs.filter((r) => (st.theo === 'cum' ? r.lech >= 1 : (r.ty_le_dat || 0) >= NGUONG)).length;
    const X = Math.max(5, ...[...tot, ...te].map((r) => Math.abs(r.lech || 0)));

    const tom = el('div', 'tt-tom');
    const thanhTom = el('span', 'tt-tom-thanh');
    const pTot = el('span', 'tt-tom-tot');
    pTot.style.width = `${(datNguong / rs.length) * 100}%`;
    if (st.theo === 'cum') {
      thanhTom.classList.add('tt-tom-3');
      for (const [n2, c] of [[datNguong, 'var(--m-xs)'], [rs.filter((r) => Math.abs(r.lech) < 1).length, 'var(--m-lime)'], [rs.filter((r) => r.lech <= -1).length, 'var(--m-cam)']]) {
        if (!n2) continue;
        const i = el('i');
        i.style.flex = `${n2} 1 0`;
        i.style.background = c;
        thanhTom.append(i);
      }
    } else thanhTom.append(pTot);
    const chuTom = el('p', 'tt-tom-chu');
    if (st.theo === 'cum') chuTom.append(el('b', null, `${DN.f0(datNguong)}/${DN.f0(rs.length)}`), ' đơn vị làm hơn mức giữa của cụm cùng điều kiện; ',
      el('b', null, DN.f0(rs.filter((r) => r.lech <= -1).length)), ' đơn vị làm kém hơn.');
    else chuTom.append(el('b', null, `${DN.f0(datNguong)}/${DN.f0(rs.length)}`), ` đơn vị có từ ${NGUONG}% nội dung đạt “Đạt” trở lên; `,
      el('b', null, DN.f0(rs.length - datNguong)), ' đơn vị dưới ngưỡng.');
    tom.append(chuTom, thanhTom);

    const luoi = el('div', 'tt-luoi');
    const ghi = st.theo === 'diem' ? 'điểm tạm tính' : st.theo === 'cum' ? 'chênh lệch với cụm, điểm %' : 'tỷ lệ đạt “Đạt” trở lên';
    luoi.append(
      cot('Làm tốt nhất', `${n} đơn vị cao nhất theo ${ghi}`, tot, 'tot', (i) => i + 1, X),
      cot('Cần quan tâm', `${n} đơn vị thấp nhất theo ${ghi}`, te, 'te', (i) => rs.length - i, X),
    );
    e.append(tom, luoi);
  });

  /* Bộ lọc: theo chỉ số và theo nhóm */
  document.querySelectorAll('[data-tt-theo]').forEach((b) => b.addEventListener('click', () => {
    st.theo = b.dataset.ttTheo;
    document.querySelectorAll('[data-tt-theo]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    document.querySelectorAll('[data-tt-chu]').forEach((x) => { x.hidden = x.dataset.ttChu !== st.theo; });
    DN.ve('tot_te');
  }));
  document.querySelectorAll('[data-tt-nhom]').forEach((b) => b.addEventListener('click', () => {
    st.nhom = b.dataset.ttNhom;
    document.querySelectorAll('[data-tt-nhom]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    DN.ve('tot_te');
  }));
}
