/* Liên kết tới bảng tính và thư mục, lấy từ cấu hình */
(function () {
  const CH = window.DN_CAU_HINH || {};
  const url = {
    bang: CH.spreadsheetId ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(CH.spreadsheetId)}/edit` : '',
    'thu-muc': CH.thuMucBaoCao ? `https://drive.google.com/drive/folders/${encodeURIComponent(CH.thuMucBaoCao)}` : '',
  };
  document.querySelectorAll('[data-lien-ket]').forEach((a) => {
    const u = url[a.dataset.lienKet];
    if (u) a.href = u; else a.removeAttribute('href');
  });
})();
