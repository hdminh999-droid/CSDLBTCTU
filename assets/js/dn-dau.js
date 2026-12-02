/* Chạy sớm trong <head>, trước khi vẽ trang: đặt giao diện người xem đã chọn (tránh nháy màu),
   quyết định có chạy màn mở đầu hay không (mỗi phiên chỉ chạy một lần, tắt khi thiết bị đặt "giảm chuyển động"). */
(function () {
  var g = document.documentElement;
  try { if (localStorage.getItem('dn_gd') === 'dark') g.setAttribute('data-theme', 'dark'); } catch (e) { /* bỏ qua */ }
  var giam = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var daXem = false;
  try { daXem = sessionStorage.getItem('dn_mm') === '1'; } catch (e) { /* bỏ qua */ }
  if (!giam) g.classList.add('nhip');
  g.classList.add(giam || daXem ? 'mm-bo' : 'mm-chay');
  /* Lưới an toàn: nếu kịch bản chuyển động không chạy được thì sau 4 giây vẫn hiện đầy đủ nội dung */
  setTimeout(function () { if (!(window.DN && window.DN.nhip)) g.classList.add('nhip-an-toan'); }, 4000);
})();
