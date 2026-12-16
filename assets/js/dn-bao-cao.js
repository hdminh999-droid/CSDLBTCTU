/* Xuất báo cáo tiến độ ra tệp Word (.docx) ngay trên trình duyệt, không gửi số liệu đi đâu:
   báo cáo của từng đảng bộ và báo cáo toàn thành phố. Thể thức văn bản Đảng: khổ A4, phông Times New Roman,
   lề trên, dưới 2 cm, trái 3 cm, phải 1,5 cm; số trang ở giữa đầu trang từ trang 2. Người dùng mở bằng Word để
   chỉnh sửa, bổ sung số ký hiệu, nơi nhận, chữ ký trước khi ban hành. */
(function () {
  const DN = window.DN;

  /* ---------- Gói ZIP (lưu nguyên, không nén) ---------- */
  const BANG_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = BANG_CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const goiZip = (tep) => {
    const enc = new TextEncoder();
    const d = new Date();
    const gio = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const ngay = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const phan = [];
    const muc = [];
    let vt = 0;
    for (const f of tep) {
      const ten = enc.encode(f.ten);
      const du = enc.encode(f.noi);
      const crc = crc32(du);
      const a = new DataView(new ArrayBuffer(30));
      a.setUint32(0, 0x04034b50, true); a.setUint16(4, 20, true); a.setUint16(6, 0x0800, true); a.setUint16(8, 0, true);
      a.setUint16(10, gio, true); a.setUint16(12, ngay, true); a.setUint32(14, crc, true); a.setUint32(18, du.length, true);
      a.setUint32(22, du.length, true); a.setUint16(26, ten.length, true); a.setUint16(28, 0, true);
      phan.push(new Uint8Array(a.buffer), ten, du);
      const b = new DataView(new ArrayBuffer(46));
      b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true); b.setUint16(6, 20, true); b.setUint16(8, 0x0800, true); b.setUint16(10, 0, true);
      b.setUint16(12, gio, true); b.setUint16(14, ngay, true); b.setUint32(16, crc, true); b.setUint32(20, du.length, true); b.setUint32(24, du.length, true);
      b.setUint16(28, ten.length, true); b.setUint16(30, 0, true); b.setUint16(32, 0, true); b.setUint16(34, 0, true); b.setUint16(36, 0, true);
      b.setUint32(38, 0, true); b.setUint32(42, vt, true);
      muc.push(new Uint8Array(b.buffer), ten);
      vt += 30 + ten.length + du.length;
    }
    const coMuc = muc.reduce((s, x) => s + x.length, 0);
    const z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, tep.length, true); z.setUint16(10, tep.length, true);
    z.setUint32(12, coMuc, true); z.setUint32(16, vt, true);
    return new Blob([...phan, ...muc, new Uint8Array(z.buffer)], {type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  };

  /* ---------- Dựng WordprocessingML ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const r = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/><w:bCs/>' : ''}${o.i ? '<w:i/><w:iCs/>' : ''}${o.u ? '<w:u w:val="single"/>' : ''}${o.sz ? `<w:sz w:val="${o.sz * 2}"/><w:szCs w:val="${o.sz * 2}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
  const p = (noi, o = {}) => {
    const chay = Array.isArray(noi) ? noi.join('') : r(noi, o);
    return `<w:p><w:pPr>${o.giu ? '<w:keepNext/>' : ''}<w:spacing w:before="${o.truoc ?? 0}" w:after="${o.sau ?? 120}" w:line="${o.dong ?? 276}" w:lineRule="auto"/>${o.thut ? `<w:ind w:firstLine="${o.thut}"/>` : ''}<w:jc w:val="${o.can || 'both'}"/>${o.sz ? `<w:rPr><w:sz w:val="${o.sz * 2}"/><w:szCs w:val="${o.sz * 2}"/></w:rPr>` : ''}</w:pPr>${chay}</w:p>`;
  };
  /* Trong câu văn chỉ gọi tên nội dung, phần giải thích trong ngoặc đã có ở bảng chi tiết */
  const goiNd = (t) => String(t || '').replace(/\s*\(.*$/, '').trim();
  const doan = (t, o = {}) => p(Array.isArray(t) ? t : [r(t, o)], {thut: 567, ...o});
  const muc = (t) => p([r(t, {b: true})], {thut: 567, truoc: 120, giu: true});
  const VIEN = '<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>';
  const KHONG_VIEN = '<w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/>';
  /* o: {o: [{t | runs, b, i, can, nen, gop}], dau: bool, sz} */
  const bang = (rong, dong, opt = {}) => {
    const sz = opt.sz || 12;
    const tr = dong.map((d) => {
      let k = 0;
      const tc = d.o.map((c) => {
        const gop = c.gop || 1;
        const w = rong.slice(k, k + gop).reduce((s, x) => s + x, 0);
        k += gop;
        const noi = c.runs ? c.runs : [r(c.t == null || c.t === '' ? '' : c.t, {b: c.b || d.dau, i: c.i, sz})];
        const doanCo = Array.isArray(noi[0]) ? noi : [noi];
        const ps = doanCo.map((x) => p(x, {can: c.can || (d.dau ? 'center' : 'left'), sau: 0, dong: 252, sz, giu: d.giu})).join('');
        return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${gop > 1 ? `<w:gridSpan w:val="${gop}"/>` : ''}${c.nen || d.nen ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.nen || d.nen}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>${ps}</w:tc>`;
      }).join('');
      return `<w:tr><w:trPr><w:cantSplit/>${d.dau ? '<w:tblHeader/>' : ''}</w:trPr>${tc}</w:tr>`;
    }).join('');
    const tong = rong.reduce((s, x) => s + x, 0);
    return `<w:tbl><w:tblPr><w:tblW w:w="${tong}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${opt.khongVien ? KHONG_VIEN : VIEN}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="45" w:type="dxa"/><w:left w:w="85" w:type="dxa"/><w:bottom w:w="45" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${rong.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${tr}</w:tbl>${p('', {sau: 60})}`;
  };
  const RONG_DOC = 11906 - 1701 - 851;
  const trang = (ngang, dauTrang) => ngang
    ? `<w:sectPr><w:headerReference w:type="default" r:id="rIdDau"/><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>`
    : `<w:sectPr><w:headerReference w:type="default" r:id="rIdDau"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="851" w:bottom="1134" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/>${dauTrang ? '<w:titlePg/>' : ''}</w:sectPr>`;
  const ngatTrang = (ngang, dauTrang) => `<w:p><w:pPr>${trang(ngang, dauTrang)}</w:pPr></w:p>`;

  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const taoDocx = (than, tieuDe) => goiZip([
    {ten: '[Content_Types].xml', noi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'},
    {ten: '_rels/.rels', noi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'},
    {ten: 'docProps/core.xml', noi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(tieuDe)}</dc:title><dc:creator>Ban Tổ chức Thành ủy Đồng Nai</dc:creator><dc:language>vi-VN</dc:language><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</dcterms:created></cp:coreProperties>`},
    {ten: 'word/_rels/document.xml.rels', noi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdKieu" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdCaiDat" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdDau" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>'},
    {ten: 'word/settings.xml', noi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings ${NS}><w:defaultTabStop w:val="567"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`},
    {ten: 'word/styles.xml', noi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="vi-VN" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`},
    {ten: 'word/header1.xml', noi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${NS}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="26"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="26"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="26"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="26"/></w:rPr><w:t>2</w:t></w:r><w:r><w:rPr><w:sz w:val="26"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:hdr>`},
    {ten: 'word/document.xml', noi: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${than}</w:body></w:document>`},
  ]);

  /* ---------- Phần chung của văn bản ---------- */
  const homNay = () => { const d = new Date(); return {d, chu: `Đồng Nai, ngày ${String(d.getDate()).padStart(2, '0')} tháng ${String(d.getMonth() + 1).padStart(2, '0')} năm ${d.getFullYear()}`}; };
  const dauVanBan = (trichYeu, phuDe) => {
    const dau = bang([4100, RONG_DOC - 4100], [{o: [
      {runs: [[r('THÀNH ỦY ĐỒNG NAI', {sz: 14})], [r('BAN TỔ CHỨC', {b: true, sz: 14})], [r('*', {sz: 14})], [r('Số        -BC/BTCTU', {sz: 14})]], can: 'center'},
      {runs: [[r('ĐẢNG CỘNG SẢN VIỆT NAM', {b: true, u: true, sz: 15})], [r('')], [r(homNay().chu, {i: true, sz: 14})]], can: 'center'},
    ]}], {khongVien: true, sz: 14});
    return dau + p([r('BÁO CÁO', {b: true, sz: 15})], {can: 'center', truoc: 240, sau: 0})
      + p([r(trichYeu, {b: true, sz: 14})], {can: 'center', sau: 0})
      + (phuDe ? p([r(phuDe, {i: true, sz: 14})], {can: 'center', sau: 0}) : '')
      + p([r('-----', {sz: 14})], {can: 'center', sau: 240});
  };
  const cuoiVanBan = (noiNhan) => bang([4100, RONG_DOC - 4100], [{o: [
    {runs: [[r('Nơi nhận:', {b: true, i: true, sz: 12})], ...noiNhan.map((x) => [r(x, {sz: 11})])], can: 'left'},
    {runs: [[r('BAN TỔ CHỨC THÀNH ỦY', {b: true, sz: 14})], [r('')], [r('')], [r('')]], can: 'center'},
  ]}], {khongVien: true});
  const ghiChu = (ky) => doan([r(`Ghi chú: số liệu tạm tính theo báo cáo của các đơn vị đã cập nhật vào cơ sở dữ liệu theo dõi, đánh giá chất lượng${ky ? ` (kỳ gần nhất ${ky})` : ''}; phục vụ theo dõi, đôn đốc tiến độ thực hiện. Kết quả đánh giá, xếp loại chính thức do cấp có thẩm quyền quyết định.`, {i: true, sz: 13})]);

  const mucCua = (x) => x.muc_tam_tinh || x.muc_chot || x.muc_so_lieu || null;
  const coSo = (v) => v != null && v !== '' && !Number.isNaN(+v);
  const so = (v, f) => (coSo(v) ? DN.so(v, f) : '—');
  const pt = (a, b) => (b ? `${DN.f1(Math.round(a / b * 1000) / 10)}%` : '—');
  const cham = (x) => /chậm/i.test(x.tien_do || '');
  const coSL = (x) => coSo(x.ky) || coSo(x.gia_tri) || !!(x.ket_qua && String(x.ket_qua).trim()) || !!mucCua(x);
  const khongDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
  /* “hơn mức giữa của cụm 1,4 điểm phần trăm” */
  const chenh = (v, hon, kem, ngang) => (Math.abs(v) < 1 ? ngang : `${v > 0 ? hon : kem} ${DN.so(Math.abs(v))} điểm phần trăm`);
  const ngayTep = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
  const tai = (blob, ten) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = ten;
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  };
  const can = (...ids) => { for (const id of ids) { const s = dash.data(id); if (s.status !== 'ok') throw new Error('Số liệu chưa tải xong, vui lòng thử lại sau ít giây.'); } };
  const namDG = () => { const t = dash.data('tong_quan'); return t.status === 'ok' && t.data[0] && t.data[0].nam ? t.data[0].nam : new Date().getFullYear(); };

  /* ---------- Báo cáo của một đảng bộ ---------- */
  const baoCaoDonVi = (ma) => {
    can('don_vi', 'dg_ct');
    const dv = dash.data('don_vi').data;
    const u = dv.find((x) => x.ma === ma);
    if (!u) throw new Error('Chưa chọn đơn vị.');
    const rs = dash.data('dg_ct').data.filter((x) => x.ma === ma).sort((a, b) => (+a.stt || 0) - (+b.stt || 0));
    const ten = String(u.ten || '').replace(/^đảng bộ/i, 'Đảng bộ');
    const tenNgan = DN.tenDv(u.ten);
    const nam = namDG();
    const ky = DN.ky(u.ky_moi_nhat);
    const nNd = rs.length || +u.so_nd || 0;
    const nCo = rs.filter(coSL).length;
    const nV = rs.filter((x) => mucCua(x) === 'V').length;
    const nD = rs.filter((x) => mucCua(x) === 'Đ').length;
    const nKD = rs.filter((x) => mucCua(x) === 'KĐ').length;
    const nCham = rs.filter(cham).length;
    const nCB = rs.filter((x) => !!x.canh_bao).length;
    const cungNhom = dv.filter((x) => x.nhom === u.nhom).length;
    let b = dauVanBan(`tiến độ thực hiện Bộ tiêu chí đánh giá, xếp loại chất lượng năm ${nam} của ${ten}`, ky !== '—' ? `(số liệu đến kỳ ${ky})` : '');

    b += muc('I. TÌNH HÌNH CHUNG');
    b += doan(`Theo báo cáo của ${ten} đã cập nhật vào cơ sở dữ liệu theo dõi, đánh giá chất lượng năm ${nam}${ky !== '—' ? ` (kỳ gần nhất tháng ${ky})` : ''}, kết quả thực hiện ${nNd} nội dung theo Bộ tiêu chí đánh giá như sau:`);
    b += doan(`- Về số liệu: có số liệu ${nCo}/${nNd} nội dung (${pt(nCo, nNd)}); chưa có số liệu ${nNd - nCo} nội dung.`);
    b += doan(`- Về mức tạm tính: ${nV + nD} nội dung đạt mức “Đạt” trở lên (Vượt ${nV}; Đạt ${nD}${u.so_dung_td ? `, trong đó ${u.so_dung_td} nội dung tính cả năm đang đúng tiến độ` : ''}), chiếm ${pt(nV + nD, nV + nD + nKD)} số nội dung đã có mức; ${nKD} nội dung chưa đạt.`);
    if (u.th != null) b += doan(`- So với yêu cầu tính đến kỳ: bình quân làm được ${so(u.th)}%; ${u.so_du}/${u.so_do_co} nội dung đo được bằng số đã đủ yêu cầu.`);
    if (u.lech != null) b += doan(`- So với các đảng bộ ${u.cum ? `cùng cụm điều kiện (${u.cum})` : `cùng ${u.nhom}`}: ${chenh(u.lech, 'hơn mức giữa', 'kém mức giữa', 'ngang mức giữa')}${u.hang_cum ? `, xếp thứ ${u.hang_cum}/${u.n_cum}` : ''}, tính trên ${u.n_lech} nội dung cả hai bên cùng có số liệu.`);
    if (u.tien_bo != null) b += doan(`- So với kỳ trước của chính đơn vị: ${chenh(u.tien_bo, 'tiến', 'lùi', 'giữ nguyên')} (${u.n_tang} nội dung tiến, ${u.n_giam} nội dung lùi).`);
    const tinhHuong = DN.TINH_HUONG.find((x) => x.k === u.tinh_huong);
    if (tinhHuong) b += doan(`- Nhận định: ${tinhHuong.l.toLocaleLowerCase('vi')}; ${tinhHuong.goi}.`);
    b += doan(`- Về tiến độ: ${nCham} nội dung chậm so với tiến độ thời gian; ${nCB} nội dung có cảnh báo cần theo dõi.`);
    b += doan(`- Điểm tạm tính ${so(u.diem)}/100${!u.du_muc ? ', chưa đủ số liệu để xếp hạng' : u.cum && coSo(u.hang_ss) ? `, xếp thứ ${DN.f0(+u.hang_ss)}/${u.n_ss_diem} trong cụm` : coSo(u.xep_hang) ? `, xếp thứ ${DN.f0(+u.xep_hang)}/${cungNhom} trong ${u.nhom}` : ''}; xu hướng xếp loại (tạm tính): ${(u.xu_huong || 'Chưa đủ số liệu').toLocaleLowerCase('vi')}.`);

    b += muc('II. KẾT QUẢ THEO LĨNH VỰC');
    const lv = new Map();
    rs.forEach((x) => { const k = x.nhom_lv || 'Nội dung khác'; if (!lv.has(k)) lv.set(k, []); lv.get(k).push(x); });
    const RLV = [600, 3955, 950, 950, 950, 950, 999];
    const dongLv = [{dau: true, nen: 'F2F2F2', o: [{t: 'TT'}, {t: 'Lĩnh vực'}, {t: 'Số nội dung'}, {t: 'Vượt'}, {t: 'Đạt'}, {t: 'Chưa đạt'}, {t: 'Chưa có mức'}]}];
    [...lv].forEach(([k, xs], i) => {
      const dm = (m) => xs.filter((x) => mucCua(x) === m).length;
      const co = dm('V') + dm('Đ') + dm('KĐ');
      dongLv.push({o: [{t: i + 1, can: 'center'}, {t: DN.tenLv ? DN.tenLv(k).replace(/^[IVXLC]+\.\s*/, '') : k}, {t: xs.length, can: 'center'}, {t: dm('V'), can: 'center'}, {t: dm('Đ'), can: 'center'}, {t: dm('KĐ'), can: 'center'}, {t: xs.length - co, can: 'center'}]});
    });
    dongLv.push({nen: 'F2F2F2', o: [{t: 'Cộng', b: true, gop: 2, can: 'center'}, {t: nNd, b: true, can: 'center'}, {t: nV, b: true, can: 'center'}, {t: nD, b: true, can: 'center'}, {t: nKD, b: true, can: 'center'}, {t: nNd - nV - nD - nKD, b: true, can: 'center'}]});
    b += bang(RLV, dongLv);

    b += muc('III. NỘI DUNG CẦN TẬP TRUNG CHỈ ĐẠO, ĐÔN ĐỐC');
    const canQT = rs.filter((x) => mucCua(x) === 'KĐ' || cham(x) || x.canh_bao);
    if (!canQT.length) b += doan('Không có nội dung chưa đạt, chậm tiến độ hoặc có cảnh báo.');
    canQT.forEach((x) => {
      const y = [];
      if (x.th != null) y.push(`làm được ${so(x.th)}% yêu cầu đến kỳ (số liệu ${so(x.gia_tri)}${coSo(x.chi_tieu) ? `, chỉ tiêu ${so(x.chi_tieu)}` : ''})`);
      else if (coSo(x.gia_tri)) y.push(`số liệu ${so(x.gia_tri)}`);
      if (coSo(x.ky)) y.push(`kỳ ${DN.ky(x.ky)}`);
      if (mucCua(x)) y.push(`mức tạm tính: ${DN.tenMuc(x).toLocaleLowerCase('vi')}`);
      if (cham(x)) y.push('chậm so với tiến độ thời gian');
      if (x.canh_bao && !cham(x)) y.push(`cảnh báo: ${String(x.canh_bao).toLocaleLowerCase('vi')}`);
      const bc = mucCua(x) === 'KĐ' && DN.boiCanh ? DN.boiCanh(u, x) : null;
      if (bc && bc.loai === 'chung') y.push(`khó chung: ${bc.n - bc.dat}/${bc.n} đơn vị ${u.cum ? 'cùng cụm' : `cùng ${u.nhom}`} cũng chưa đáp ứng`);
      if (bc && bc.loai === 'rieng') y.push(`việc riêng của đơn vị: ${bc.dat}/${bc.n} đơn vị ${u.cum ? 'cùng cụm' : `cùng ${u.nhom}`} đã đáp ứng`);
      const them = DN.cauCanThem ? DN.cauCanThem(x) : '';
      b += doan([r(`- Nội dung ${so(x.stt, DN.f0)}, ${goiNd(x.noi_dung)}: `, {b: true}), r(`${y.join('; ')}.${them ? ` ${them}` : ''}`)]);
    });
    const chua = rs.filter((x) => !coSL(x));
    if (chua.length) b += doan(`- Chưa có số liệu (${chua.length} nội dung): nội dung ${chua.map((x) => so(x.stt, DN.f0)).join(', ')}; đề nghị đơn vị bổ sung trong báo cáo kỳ tới.`);

    b += muc('IV. KẾT QUẢ TỪNG NỘI DUNG');
    const RCT = [550, 3555, 1000, 1350, 1000, 950, 950];
    const dongCt = [{dau: true, nen: 'F2F2F2', o: [{t: 'TT'}, {t: 'Nội dung; kết quả, cách làm'}, {t: 'Kỳ số liệu'}, {t: 'Số liệu / chỉ tiêu'}, {t: 'So với yêu cầu đến kỳ (%)'}, {t: 'Tiến độ'}, {t: 'Mức tạm tính'}]}];
    let nhom = null;
    rs.forEach((x) => {
      if (x.nhom_lv && x.nhom_lv !== nhom) { nhom = x.nhom_lv; dongCt.push({nen: 'EAF1F9', giu: true, o: [{t: DN.tenLv ? DN.tenLv(nhom) : nhom, b: true, gop: 7}]}); }
      const ndRuns = [[r(x.noi_dung || '', {b: true, sz: 12})]];
      if (x.ket_qua && String(x.ket_qua).trim()) ndRuns.push([r(String(x.ket_qua), {i: true, sz: 11})]);
      dongCt.push({o: [
        {t: so(x.stt, DN.f0), can: 'center'}, {runs: ndRuns},
        {t: coSo(x.ky) ? DN.ky(x.ky) : '—', can: 'center'},
        {t: coSo(x.gia_tri) ? `${so(x.gia_tri)}${coSo(x.chi_tieu) ? ` / ${so(x.chi_tieu)}` : ''}` : '—', can: 'center'},
        {t: so(x.th), can: 'center'}, {t: x.tien_do || '—', can: 'center'},
        {t: coSL(x) ? DN.tenMuc(x) : 'Chưa có số liệu', can: 'center', b: mucCua(x) === 'KĐ'},
      ]});
    });
    b += bang(RCT, dongCt);
    b += ghiChu(ky !== '—' ? ky : '');
    b += cuoiVanBan(['- Thường trực Thành ủy (để báo cáo);', `- ${ten.replace(/^Đảng bộ/, 'Đảng ủy')} (để thực hiện);`, '- Lưu Ban Tổ chức Thành ủy.']);
    b += trang(false, true);
    tai(taoDocx(b, `Báo cáo tiến độ – ${tenNgan}`), `BC_tien_do_${u.ma}_${khongDau(tenNgan)}_${ngayTep()}.docx`);
  };

  /* ---------- Báo cáo toàn thành phố ---------- */
  const XU = ['Hoàn thành xuất sắc nhiệm vụ', 'Hoàn thành tốt nhiệm vụ', 'Hoàn thành nhiệm vụ', 'Không hoàn thành nhiệm vụ', 'Chưa đủ số liệu'];
  const XU_TAT = {'Hoàn thành xuất sắc nhiệm vụ': 'HTXS', 'Hoàn thành tốt nhiệm vụ': 'HTT', 'Hoàn thành nhiệm vụ': 'HT', 'Không hoàn thành nhiệm vụ': 'KHT'};
  const baoCaoThanhPho = () => {
    can('don_vi', 'tong_quan', 'theo_nd', 'theo_thang', 'tiep_nhan', 'cum', 'nd_cum');
    const dv = dash.data('don_vi').data;
    const tq = dash.data('tong_quan').data[0] || {};
    const nd = dash.data('theo_nd').data;
    const th = dash.data('theo_thang').data;
    const tn = dash.data('tiep_nhan').data;
    const nam = tq.nam || namDG();
    const ky = DN.ky(tq.ky_moi_nhat);
    const tong = (k) => dv.reduce((s, x) => s + (+x[k] || 0), 0);
    const nNd = tong('so_nd');
    const v = tong('so_v');
    const d = tong('so_d');
    const kd = tong('so_kd');
    const demXu = (x, ds = dv) => ds.filter((y) => y.xu_huong === x).length;
    let b = dauVanBan(`tiến độ thực hiện Bộ tiêu chí đánh giá, xếp loại chất lượng năm ${nam} của các đảng bộ trực thuộc Thành ủy`, ky !== '—' ? `(số liệu đến kỳ ${ky})` : '');

    b += muc('I. TÌNH HÌNH CHUNG');
    b += doan(`Ban Tổ chức Thành ủy tổng hợp tiến độ thực hiện Bộ tiêu chí đánh giá, xếp loại chất lượng năm ${nam} của ${dv.length} đảng bộ trực thuộc từ báo cáo của các đơn vị đã cập nhật vào cơ sở dữ liệu theo dõi${ky !== '—' ? ` (kỳ gần nhất tháng ${ky})` : ''} như sau:`);
    b += doan(`- Về số liệu: ${so(tq.co_du_lieu, DN.f0)}/${dv.length} đảng bộ đã có số liệu; cơ sở dữ liệu đã xử lý ${so(tq.so_bao_cao, DN.f0)} báo cáo của các đơn vị trong năm.`);
    b += doan(`- Về mức tạm tính: trên tổng số ${DN.f0(nNd)} nội dung của các đảng bộ, có ${DN.f0(v + d + kd)} nội dung đã có mức (Vượt ${DN.f0(v)}; Đạt ${DN.f0(d)}; Không đạt ${DN.f0(kd)}), tỷ lệ đạt mức “Đạt” trở lên ${pt(v + d, v + d + kd)}; ${DN.f0(Math.max(0, nNd - v - d - kd))} nội dung chưa có số liệu, chưa có mức.`);
    b += doan(`- Về tiến độ: ${DN.f0(tong('so_cham'))} nội dung chậm so với tiến độ thời gian; ${DN.f0(tong('so_canh_bao'))} nội dung có cảnh báo cần theo dõi.`);
    b += doan(`- Xu hướng xếp loại (tạm tính trên các nội dung đã có mức): Hoàn thành xuất sắc nhiệm vụ ${demXu(XU[0])} đảng bộ; Hoàn thành tốt nhiệm vụ ${demXu(XU[1])}; Hoàn thành nhiệm vụ ${demXu(XU[2])}; Không hoàn thành nhiệm vụ ${demXu(XU[3])}; chưa đủ số liệu ${demXu(XU[4])}.`);
    const thDv = dv.filter((x) => x.tinh_huong);
    if (thDv.length) b += doan(`- So yêu cầu chung với mức của cụm cùng điều kiện (${thDv.length} đảng bộ đủ số liệu): ${DN.TINH_HUONG.map((t) => `${t.l.toLocaleLowerCase('vi')} ${thDv.filter((x) => x.tinh_huong === t.k).length} đảng bộ (${t.goi})`).join('; ')}.`);

    b += muc('II. TIẾP NHẬN BÁO CÁO THEO THÁNG');
    const RTH = [2155].concat(Array(12).fill(600));
    b += bang(RTH, [
      {dau: true, nen: 'F2F2F2', o: [{t: 'Tháng'}, ...th.map((x) => ({t: x.thang}))]},
      {o: [{t: 'Đã xử lý vào CSDL'}, ...th.map((x) => ({t: x.da_xu_ly, can: 'center'}))]},
      {o: [{t: 'Có tệp, chờ xử lý'}, ...th.map((x) => ({t: x.cho_xu_ly, can: 'center'}))]},
      {o: [{t: 'Chưa có báo cáo'}, ...th.map((x) => ({t: x.chua_co, can: 'center'}))]},
    ], {sz: 11});
    const thangTruoc = DN.st && DN.st.tnThang ? DN.st.tnThang : null;
    if (thangTruoc) {
      const chuaCo = tn.filter((x) => !x[`t${thangTruoc}`]);
      b += doan(`Báo cáo tháng ${thangTruoc}/${nam}: còn ${chuaCo.length} đảng bộ chưa có báo cáo${chuaCo.length && chuaCo.length <= 30 ? ` (${chuaCo.map((x) => DN.tenDv(x.ten)).join('; ')})` : ''}.`);
    }

    b += muc('III. KẾT QUẢ THEO CỤM ĐẢNG BỘ CÙNG ĐIỀU KIỆN');
    const cums = dash.data('cum').data.slice().sort((a, c) => DN.sapNhom(a.cum, c.cum));
    const RN = [2465, 750, 950, 1200, 1050, 880, 720, 600, 740];
    const dongN = [{dau: true, nen: 'F2F2F2', o: [{t: 'Cụm'}, {t: 'Số đảng bộ'}, {t: 'Điểm bình quân'}, {t: 'Mức thực hiện giữa cụm (%)'}, {t: 'Đủ yêu cầu đến kỳ'}, {t: 'HTXS'}, {t: 'HTT'}, {t: 'HT'}, {t: 'KHT'}]}];
    cums.forEach((c) => {
      const ds = dv.filter((x) => x.nhom_ss === c.cum);
      const diem = ds.filter((x) => coSo(x.diem) && x.du_muc);
      dongN.push({o: [{t: DN.tenNhom(c.cum)}, {t: ds.length, can: 'center'},
        {t: diem.length ? DN.f1(diem.reduce((s, x) => s + +x.diem, 0) / diem.length) : '—', can: 'center'},
        {t: c.du ? so(c.tv) : '—', can: 'center'}, {t: c.n_th ? `${c.n_du}/${c.n_th}` : '—', can: 'center'},
        ...XU.slice(0, 4).map((x) => ({t: demXu(x, ds), can: 'center'}))]});
    });
    b += bang(RN, dongN, {sz: 12});
    b += doan([r('Mức thực hiện: số liệu báo cáo so với yêu cầu tính đến kỳ, bình quân các nội dung đo được bằng số, 100% là vừa đủ yêu cầu.', {i: true, sz: 12})]);
    b += doan([r('HTXS: Hoàn thành xuất sắc nhiệm vụ; HTT: Hoàn thành tốt nhiệm vụ; HT: Hoàn thành nhiệm vụ; KHT: Không hoàn thành nhiệm vụ (xu hướng tạm tính).', {i: true, sz: 12})]);

    b += muc('IV. KẾT QUẢ 26 NỘI DUNG CỦA ĐẢNG BỘ XÃ, PHƯỜNG');
    const RND = [500, 3555, 750, 750, 850, 900, 850, 1200];
    const dongNd = [{dau: true, nen: 'F2F2F2', o: [{t: 'TT'}, {t: 'Nội dung'}, {t: 'Vượt'}, {t: 'Đạt'}, {t: 'Không đạt'}, {t: 'Chưa có mức'}, {t: 'Chậm tiến độ'}, {t: 'Tỷ lệ đạt “Đạt” trở lên (%)'}]}];
    let nhomLv = null;
    nd.forEach((x) => {
      if (x.nhom_lv && x.nhom_lv !== nhomLv) { nhomLv = x.nhom_lv; dongNd.push({nen: 'EAF1F9', giu: true, o: [{t: DN.tenLv ? DN.tenLv(nhomLv) : nhomLv, b: true, gop: 8}]}); }
      dongNd.push({o: [{t: so(x.stt, DN.f0), can: 'center'}, {t: x.noi_dung}, {t: x.n_v, can: 'center'}, {t: x.n_d, can: 'center'}, {t: x.n_kd, can: 'center'}, {t: x.n_chua, can: 'center'}, {t: x.n_cham, can: 'center'}, {t: so(x.ty_le_dat), can: 'center'}]});
    });
    b += bang(RND, dongNd, {sz: 11});
    const yeu = nd.filter((x) => coSo(x.ty_le_dat)).sort((a, c) => a.ty_le_dat - c.ty_le_dat).slice(0, 3);
    if (yeu.length) b += doan(`Các nội dung có tỷ lệ đạt thấp nhất: ${yeu.map((x) => `nội dung ${so(x.stt, DN.f0)}, ${goiNd(x.noi_dung)} (${so(x.ty_le_dat)}%)`).join('; ')}.`);

    const ndc = dash.data('nd_cum').data;
    const tenNd = (x) => `nội dung ${so(x.stt, DN.f0)}, ${goiNd(x.noi_dung)}`;
    const dk = ndc.filter((x) => x.nhan_dinh === 'dieu_kien');
    const chung = ndc.filter((x) => x.nhan_dinh === 'chung');
    if (dk.length) {
      b += doan('Các nội dung chênh rõ theo điều kiện địa bàn, nên xem xét giao chỉ tiêu riêng cho từng cụm (tính theo tỷ lệ đơn vị đáp ứng yêu cầu đến kỳ):');
      const tl = (x, c) => `${so(x.theo_cum.get(c).ty_le_du)}% ở cụm ${c}`;
      for (const x of dk) b += doan(`- N${tenNd(x).slice(1)}: thấp nhất ${tl(x, x.cum_thap)}; cao nhất ${tl(x, x.cum_cao)}.`);
    }
    if (chung.length) b += doan(`Các nội dung khó chung, dưới một nửa số đơn vị đáp ứng yêu cầu đến kỳ: ${chung.map((x) => `${tenNd(x)} (${so(x.ty_le_du)}%)`).join('; ')}.`);

    b += muc('V. ĐẢNG BỘ CẦN TẬP TRUNG CHỈ ĐẠO, ĐÔN ĐỐC');
    const canDv = dv.filter((x) => x.xu_huong === XU[3] || (+x.so_kd || 0) > 0 || (+x.so_cham || 0) > 0)
      .sort((a, c) => (XU.indexOf(c.xu_huong) === 3) - (XU.indexOf(a.xu_huong) === 3) || (+c.so_canh_bao || 0) - (+a.so_canh_bao || 0)).slice(0, 20);
    if (!canDv.length) b += doan('Không có đảng bộ có nội dung chưa đạt hoặc chậm tiến độ.');
    else {
      const RC = [550, 2755, 2200, 850, 850, 1000, 1150];
      b += bang(RC, [{dau: true, nen: 'F2F2F2', o: [{t: 'TT'}, {t: 'Đảng bộ'}, {t: 'Cụm'}, {t: 'Chưa đạt'}, {t: 'Chậm tiến độ'}, {t: 'Mức thực hiện (%)'}, {t: 'So với cụm (điểm %)'}]},
        ...canDv.map((x, i) => ({o: [{t: i + 1, can: 'center'}, {t: DN.tenDv(x.ten)}, {t: x.cum || DN.tenNhom(x.nhom)}, {t: x.so_kd || 0, can: 'center'}, {t: x.so_cham || 0, can: 'center'}, {t: so(x.th), can: 'center'}, {t: DN.dau(x.lech), can: 'center'}]}))], {sz: 12});
      b += doan(`Danh sách gồm tối đa 20 đảng bộ có xu hướng không hoàn thành nhiệm vụ, có nội dung chưa đạt hoặc chậm tiến độ, sắp theo số cảnh báo. Đơn vị kém cụm cùng điều kiện cần được ưu tiên đôn đốc; đơn vị bằng hoặc hơn cụm mà vẫn chưa đủ yêu cầu là vướng mắc chung của cụm.`, {i: true, sz: 12});
    }
    b += ghiChu(ky !== '—' ? ky : '');
    b += cuoiVanBan(['- Thường trực Thành ủy (để báo cáo);', '- Các đảng ủy trực thuộc Thành ủy (để thực hiện);', '- Lưu Ban Tổ chức Thành ủy.']);
    b += ngatTrang(false, true);

    /* Phụ lục khổ ngang: toàn bộ đảng bộ */
    b += p([r('Phụ lục', {b: true, sz: 14})], {can: 'center', sau: 0});
    b += p([r(`TIẾN ĐỘ THỰC HIỆN BỘ TIÊU CHÍ NĂM ${nam} CỦA CÁC ĐẢNG BỘ TRỰC THUỘC THÀNH ỦY`, {b: true, sz: 14})], {can: 'center', sau: 0});
    b += p([r(`(Kèm theo Báo cáo của Ban Tổ chức Thành ủy${ky !== '—' ? `; số liệu đến kỳ ${ky}` : ''})`, {i: true, sz: 13})], {can: 'center', sau: 200});
    const RPL = [500, 750, 3000, 1000, 750, 750, 850, 900, 900, 800, 1000, 1000, 900, 1400];
    const dongPl = [{dau: true, nen: 'F2F2F2', o: [{t: 'TT'}, {t: 'Mã'}, {t: 'Đảng bộ'}, {t: 'Có số liệu'}, {t: 'Vượt'}, {t: 'Đạt'}, {t: 'Chưa đạt'}, {t: 'Chậm tiến độ'}, {t: 'Cảnh báo'}, {t: 'Điểm'}, {t: 'Hạng theo điểm trong cụm'}, {t: 'Mức thực hiện (%)'}, {t: 'So với cụm (điểm %)'}, {t: 'Xu hướng (tạm tính)'}]}];
    const sx = [...dv].sort((a, c) => DN.sapNhom(a.nhom_ss, c.nhom_ss) || (+a.hang_ss || 999) - (+c.hang_ss || 999) || String(a.ma).localeCompare(String(c.ma)));
    let nh = null;
    let tt = 0;
    sx.forEach((x) => {
      if (x.nhom_ss !== nh) { nh = x.nhom_ss; dongPl.push({nen: 'EAF1F9', giu: true, o: [{t: DN.tenNhom(nh), b: true, gop: 14}]}); }
      tt += 1;
      dongPl.push({o: [{t: tt, can: 'center'}, {t: x.ma, can: 'center'}, {t: DN.tenDv(x.ten)}, {t: `${x.so_co_dl || 0}/${x.so_nd || 0}`, can: 'center'},
        {t: x.so_v || 0, can: 'center'}, {t: x.so_d || 0, can: 'center'}, {t: x.so_kd || 0, can: 'center'}, {t: x.so_cham || 0, can: 'center'}, {t: x.so_canh_bao || 0, can: 'center'},
        {t: so(x.diem), can: 'center'}, {t: so(x.hang_ss, DN.f0), can: 'center'}, {t: so(x.th), can: 'center'}, {t: DN.dau(x.lech), can: 'center'}, {t: XU_TAT[x.xu_huong] || x.xu_huong, can: 'center'}]});
    });
    b += bang(RPL, dongPl, {sz: 11});
    b += trang(true);
    tai(taoDocx(b, `Báo cáo tiến độ toàn thành phố năm ${nam}`), `BC_tien_do_toan_thanh_pho_${nam}_${ngayTep()}.docx`);
  };

  const chayAnToan = (f, nut) => {
    try { f(); if (nut) { nut.dataset.xong = '1'; setTimeout(() => { delete nut.dataset.xong; }, 2500); } } catch (e) { console.error(e); window.alert(/^(TypeError|ReferenceError|RangeError)$/.test(e.name) ? 'Chưa xuất được báo cáo. Hãy bấm “Làm mới số liệu” rồi thử lại.' : e.message); }
  };
  DN.xuatBaoCao = {donVi: (ma, nut) => chayAnToan(() => baoCaoDonVi(ma || DN.st.sel), nut), thanhPho: (nut) => chayAnToan(baoCaoThanhPho, nut)};
  document.querySelectorAll('[data-xuat="thanh-pho"]').forEach((b) => b.addEventListener('click', () => DN.xuatBaoCao.thanhPho(b)));
})();
