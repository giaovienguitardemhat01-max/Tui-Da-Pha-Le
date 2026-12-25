// ===== SỬA NỘI DUNG SHOP Ở ĐÂY =====
// Giá tính bằng đồng. giaCu để 0 nếu không giảm giá. nhan để '' nếu không cần nhãn.
const TUI = [
  { ma: 'classic', bst: 'Classic', mau: 'Bạc khói',     gia: 1290000, giaCu: 1490000, nhan: '',         mota: 'Túi xách tay đan từ hạt pha lê cắt cạnh màu bạc khói, bắt sáng rõ dưới đèn tiệc và dễ phối với mọi trang phục.' },
  { ma: 'luxury',  bst: 'Luxury',  mau: 'Nâu ánh kim',  gia: 1290000, giaCu: 1490000, nhan: 'Bán chạy', mota: 'Hạt pha lê nâu ánh kim đổi sắc từ vàng đồng sang hồng tím tuỳ góc sáng.' },
  { ma: 'trendy',  bst: 'Trendy',  mau: 'Xanh lục bảo', gia: 1290000, giaCu: 1490000, nhan: '',         mota: 'Hạt pha lê xanh lục bảo đậm, nổi bật trên nền váy trơn.' },
  { ma: 'premium', bst: 'Premium', mau: 'Đen khói',     gia: 1290000, giaCu: 1490000, nhan: '',         mota: 'Hạt pha lê đen khói xen hạt trong, sang và dễ dùng từ công sở đến tiệc tối.' },
];
// Buổi live sắp tới, giờ Việt Nam. Qua giờ này trang tự báo đang chờ lịch mới.
const LIVE = { batDau: '2026-12-26T10:00:00+07:00', phut: 120, mota: 'Nhiều ưu đãi và quà tặng hấp dẫn' };
const FB = 'https://www.facebook.com/tuidaphalecharme', MESS = 'https://m.me/tuidaphalecharme';
