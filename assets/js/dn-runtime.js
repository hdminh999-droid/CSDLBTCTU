/*
 * Lớp dữ liệu của trang: đọc Google Sheets, Google Drive bằng quyền của người đăng nhập,
 * chạy các bộ đọc (loader), phép tính (calc) và bản vẽ (draw) do các tệp dn-*.js khai báo.
 * Không ghi, không lưu số liệu ở trình duyệt hay máy chủ nào.
 */
(function () {
  const CH = window.DN_CAU_HINH || {};
  const VUNG = CH.vung || {};
  const GOOGLE = new Set([...Object.keys(VUNG), 'drive_tep']);
  const loaders = {};
  const calcs = {};
  const draws = {};
  const onDatas = [];
  const state = {};
  const memo = {};
  let token = null;
  let dangTai = false;
  const ngheLoi = [];
  const ngheXong = [];

  /* ---------- Lập lịch vẽ lại ----------
     "Đời" (doi) tăng mỗi khi số liệu hay lựa chọn đổi. Mỗi khối nhớ đời và bề ngang lúc được vẽ; một lượt vẽ
     chỉ vẽ những khối đang hiện mà đã cũ (vẽ ở đời trước, hoặc bề ngang đã khác). Nhờ vậy chuyển qua lại các phần,
     mở menu, hiện thông báo… không còn vẽ lại cả trang (nhất là bản đồ nhiều nét). */
  let doi = 1;
  const daVe = new WeakMap();
  let henVe = 0;
  const datHen = (muc) => {
    if (henVe) { if (muc > henVe) henVe = muc; return; }
    henVe = muc;
    requestAnimationFrame(() => { const m = henVe; henVe = 0; veLai(m > 1); });
  };
  /* Số liệu đổi: mọi khối thành cũ */
  const lich = () => { doi++; datHen(2); };
  /* Chỉ ẩn, hiện hay đổi kích thước: vẽ các khối đang hiện mà còn cũ */
  const lichCu = () => datHen(1);
  /* Một lần DN.ve(a, b, c) chỉ tăng đời một lần */
  let daTang = false;
  const tangDoi = () => { if (daTang) return; daTang = true; doi++; queueMicrotask(() => { daTang = false; }); };
  const hien = (el) => { for (let e = el; e; e = e.parentElement) if (e.hidden) return false; return true; };
  /* Bề ngang khối đổi (khung bên cạnh hiện ra, thanh cuộn xuất hiện…) thì vẽ lại khối đó, gom sau 120ms */
  let henCo = 0;
  let henDoi = false;
  const henSau = (doiMoi) => {
    if (doiMoi) henDoi = true;
    clearTimeout(henCo);
    henCo = setTimeout(() => { const t = henDoi; henDoi = false; if (t) lich(); else lichCu(); }, 120);
  };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => {
    for (const x of es) {
      const c = daVe.get(x.target);
      if (c && x.target.clientWidth !== c[1] && hien(x.target)) { henSau(false); return; }
    }
  }) : null;
  const theoDoi = new WeakSet();
  const veMot = (ten, el, r) => {
    const d = draws[ten];
    daVe.set(el, [doi, r]);
    if (ro && !theoDoi.has(el)) { theoDoi.add(el); ro.observe(el); }
    try {
      if (typeof d.fn === 'function') d.fn(el);
      else {
        let made = d.els.get(el);
        if (!d.els.has(el)) { el.replaceChildren(); made = d.fn.mount ? d.fn.mount(el) : undefined; d.els.set(el, made); }
        if (d.fn.update) d.fn.update(el, made);
      }
    } catch (e) {
      console.error(`Lỗi khi vẽ "${ten}"`, e);
    }
  };
  /* Vẽ ngay một bản vẽ (DN.ve gọi khi lựa chọn đổi); các khối khác thành cũ, sẽ vẽ khi lộ ra */
  const chayVe = (ten) => {
    if (!draws[ten]) return;
    tangDoi();
    const ds = [...document.querySelectorAll(`[data-draw="${ten}"]`)].filter(hien);
    const rs = ds.map((el) => el.clientWidth);
    ds.forEach((el, i) => veMot(ten, el, rs[i]));
  };
  const veLai = (tatCa) => {
    if (tatCa) for (const f of onDatas) { try { f(); } catch (e) { console.error(e); } }
    /* Đọc hết kích thước trước rồi mới vẽ, để trình duyệt chỉ tính bố cục một lần */
    const viec = [];
    for (const ten of Object.keys(draws)) {
      document.querySelectorAll(`[data-draw="${ten}"]`).forEach((el) => {
        if (!hien(el)) return;
        const r = el.clientWidth;
        const c = daVe.get(el);
        if (c && c[0] === doi && c[1] === r) return;
        viec.push([ten, el, r]);
      });
    }
    for (const [ten, el, r] of viec) veMot(ten, el, r);
  };

  /* ---------- Trạng thái nguồn dữ liệu ---------- */
  const datOk = (id, out) => {
    if (out && Array.isArray(out.rows)) state[id] = {status: 'ok', data: out.rows, columns: out.columns || [], truncated: !!out.truncated};
    else if (Array.isArray(out)) state[id] = {status: 'ok', data: out, columns: Object.keys(out[0] || {})};
    else state[id] = {status: 'ok', data: out, columns: []};
  };
  const datLoi = (id, msg) => {
    const cu = state[id];
    state[id] = cu && cu.status === 'ok' ? {...cu, refreshing: false, stale: true, message: msg} : {status: 'error', data: [], columns: [], message: msg};
  };
  const chayLoader = async (id, answer, call) => {
    try {
      const l = loaders[id];
      const out = l ? await l.fn({answer, items: [answer], call: call || (async () => ({})), args: {}, read: {}}) : answer;
      datOk(id, out);
    } catch (e) {
      console.error(`Lỗi đọc nguồn "${id}"`, e);
      datLoi(id, String(e && e.message ? e.message : e));
    }
  };
  const trangThaiGoc = (id) => {
    if (state[id]) return state[id];
    if (GOOGLE.has(id)) return {status: token ? 'loading' : 'connect', data: [], columns: []};
    return {status: 'missing', data: [], columns: []};
  };
  const dataOf = (id) => {
    const c = calcs[id];
    if (!c) return trangThaiGoc(id);
    const ins = c.inputs.map(dataOf);
    const xau = ins.find((x) => x.status !== 'ok');
    if (xau) return {status: xau.status, data: null, refreshing: false};
    const key = ins.map((x) => x.data);
    const m = memo[id];
    if (m && m.key.length === key.length && m.key.every((k, i) => k === key[i])) return m.res;
    let res;
    try {
      const v = c.fn(...key);
      res = {status: 'ok', data: v, columns: Array.isArray(v) && v[0] ? Object.keys(v[0]) : [], refreshing: ins.some((x) => x.refreshing)};
    } catch (e) {
      console.error(`Lỗi phép tính "${id}"`, e);
      res = {status: 'error', data: null, message: String(e)};
    }
    memo[id] = {key, res};
    return res;
  };

  /* ---------- Gọi Google API ---------- */
  class LoiApi extends Error {
    constructor(ma, msg) { super(msg); this.ma = ma; }
  }
  const goi = async (url) => {
    let r;
    try {
      r = await fetch(url, {headers: {Authorization: `Bearer ${token}`}, cache: 'no-store'});
    } catch (e) {
      throw new LoiApi(0, 'Không kết nối được tới Google. Kiểm tra mạng rồi bấm Làm mới.');
    }
    if (r.ok) return r.json();
    let msg = `Lỗi ${r.status}`;
    try { const j = await r.json(); if (j && j.error && j.error.message) msg = j.error.message; } catch (e) { /* bỏ qua */ }
    throw new LoiApi(r.status, msg);
  };
  const docBang = async () => {
    const ids = Object.keys(VUNG);
    const u = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(CH.spreadsheetId)}/values:batchGet`);
    ids.forEach((id) => u.searchParams.append('ranges', VUNG[id]));
    u.searchParams.set('valueRenderOption', 'FORMATTED_VALUE');
    u.searchParams.set('majorDimension', 'ROWS');
    const j = await goi(u);
    const vr = j.valueRanges || [];
    const out = {};
    ids.forEach((id, i) => { out[id] = vr[i] || {range: VUNG[id], values: []}; });
    return out;
  };
  const THU_MUC = 'application/vnd.google-apps.folder';
  const chia = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
  const timDrive = async (q, fields) => {
    const out = [];
    let pt = '';
    for (let trang = 0; trang < 30; trang++) {
      const u = new URL('https://www.googleapis.com/drive/v3/files');
      u.searchParams.set('q', q);
      u.searchParams.set('fields', `nextPageToken,files(${fields})`);
      u.searchParams.set('pageSize', '1000');
      u.searchParams.set('supportsAllDrives', 'true');
      u.searchParams.set('includeItemsFromAllDrives', 'true');
      if (pt) u.searchParams.set('pageToken', pt);
      const j = await goi(u);
      out.push(...(j.files || []));
      pt = j.nextPageToken;
      if (!pt) break;
    }
    return out;
  };
  const cha = (ps) => `(${ps.map((p) => `'${p.replace(/'/g, "\\'")}' in parents`).join(' or ')})`;
  const docDrive = async () => {
    const goc = CH.thuMucBaoCao;
    const da = new Set([goc]);
    let tang = [goc];
    for (let sau = 0; sau < 5 && tang.length; sau++) {
      const kq = await Promise.all(chia(tang, 25).map((ps) => timDrive(`${cha(ps)} and mimeType = '${THU_MUC}' and trashed = false`, 'id')));
      tang = kq.flat().map((f) => f.id).filter((id) => !da.has(id));
      tang.forEach((id) => da.add(id));
    }
    const tuNgay = String(CH.tuNgay || '2000-01-01T00:00:00Z').replace(/'/g, '');
    const kq = await Promise.all(chia([...da], 25).map((ps) => timDrive(`${cha(ps)} and mimeType != '${THU_MUC}' and trashed = false and createdTime >= '${tuNgay}'`, 'id,name,createdTime,webViewLink')));
    return {files: kq.flat().map((f) => ({id: f.id, title: f.name, createdTime: f.createdTime, viewUrl: f.webViewLink}))};
  };

  /* ---------- Nạp toàn bộ số liệu ---------- */
  const napGoogle = async () => {
    if (!token || dangTai) return;
    dangTai = true;
    for (const id of GOOGLE) { if (state[id] && state[id].status === 'ok') state[id] = {...state[id], refreshing: true}; }
    lich();
    let loi = null;
    await Promise.all([
      docBang().then(async (bang) => {
        for (const id of Object.keys(bang)) await chayLoader(id, bang[id]);
      }).catch((e) => { loi = loi || e; Object.keys(VUNG).forEach((id) => datLoi(id, e.message)); }),
      (CH.dungDrive === false ? Promise.resolve({files: []}) : docDrive()).then((ans) => chayLoader('drive_tep', ans)).catch((e) => { loi = loi || e; datLoi('drive_tep', e.message); }),
    ]);
    dangTai = false;
    lich();
    if (loi) ngheLoi.forEach((f) => f(loi));
    else ngheXong.forEach((f) => f(new Date()));
  };
  const napBanDo = async () => {
    try {
      const r = await fetch('data/dong_nai_ban_do.json', {cache: 'force-cache'});
      if (!r.ok) throw new Error(`Lỗi ${r.status}`);
      await chayLoader('ban_do', await r.json());
    } catch (e) {
      datLoi('ban_do', `Không tải được tệp bản đồ: ${e.message}`);
    }
    lich();
  };

  window.dash = {
    data: (id) => dataOf(id),
    loader: (id, spec) => { loaders[id] = spec; },
    calc: (id, spec) => { calcs[id] = spec; },
    draw: (ten, fn) => {
      if (fn === undefined) { chayVe(ten); return; }
      draws[ten] = {fn, els: new Map()};
    },
    onData: (fn) => { onDatas.push(fn); try { fn(); } catch (e) { console.error(e); } },
    colors: ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'],
    setLink: (id) => { try { history.replaceState(null, '', `#${id}`); } catch (e) { /* bỏ qua */ } },
    params: () => ({}),
    setParams: () => {},
    refresh: () => napGoogle(),
  };

  window.DN_APP = {
    datToken: (t) => { token = t; },
    nap: () => napGoogle(),
    dangTai: () => dangTai,
    khiLoi: (f) => ngheLoi.push(f),
    khiXong: (f) => ngheXong.push(f),
    xoa: () => {
      token = null;
      for (const id of GOOGLE) delete state[id];
      Object.keys(memo).forEach((k) => delete memo[k]);
      lich();
    },
    veLai: lich,
    veNgay: () => { doi++; try { veLai(true); } catch (e) { console.error(e); } },
  };

  window.addEventListener('DOMContentLoaded', () => {
    napBanDo();
    lich();
    /* Chỉ ẩn, hiện những vùng có chứa bản vẽ mới cần một lượt vẽ (và lượt đó chỉ vẽ khối còn cũ) */
    new MutationObserver((ms) => {
      if (ms.some((m) => m.oldValue !== m.target.getAttribute('hidden') && !m.target.closest('[data-draw]') && m.target.querySelector('[data-draw]'))) lichCu();
    }).observe(document.body, {attributes: true, subtree: true, attributeFilter: ['hidden'], attributeOldValue: true});
    let w = document.documentElement.clientWidth;
    new ResizeObserver(() => {
      const w2 = document.documentElement.clientWidth;
      if (w2 === w) return;
      w = w2;
      henSau(true);
    }).observe(document.documentElement);
  });
})();
