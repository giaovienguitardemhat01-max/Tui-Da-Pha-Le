{
// ===== SỬA TÚI Ở ĐÂY =====
// Mỗi túi có 4 ảnh trong thư mục images/, mỗi ảnh 2 cỡ (tỉ lệ 4:5):
//   <ma>-<goc>.webp      2000 x 2500, dùng khi soi kỹ
//   <ma>-<goc>-800.webp   800 x 1000, dùng khi xem thường
//   xoay/<ma>-1.webp ... <ma>-23.webp  1000 x 1250, mỗi ảnh xoay thêm 15 độ, bắt đầu từ góc nghieng
// Để trống gia thì trang hiện "Nhắn tin để hỏi giá".
const TUI = [
  { ma: 'vuong',  ten: 'Túi hộp quai đá',     mau: 'Bạc',   gia: '' },
  { ma: 'trang',  ten: 'Túi bán nguyệt',      mau: 'Hồng',  gia: '' },
  { ma: 'xo',     ten: 'Túi xô quai đá',      mau: 'Đen',   gia: '' },
  { ma: 'clutch', ten: 'Túi chữ nhật dáng dài', mau: 'Vàng', gia: '' },
];
const GOC = [['nghieng', 'Xoay 360°'], ['truoc', 'Mặt trước'], ['ben', 'Cạnh bên'], ['can', 'Cận đá']];
const SO_KHUNG = 24;
// =========================

const $ = id => document.getElementById(id);
const nho = (t, g) => `images/${t.ma}-${g}-800.webp`, to = (t, g) => `images/${t.ma}-${g}.webp`;
const hop = $('hop'), hinh = $('hinh'), xoay = $('xoay'), lup = $('lup'), soi = $('soi'), ban = $('ban'), anh = $('anh');
const chuot = matchMedia('(hover:hover) and (pointer:fine)').matches;
let tui = TUI[0], i = 0, khung = 0, khungAnh = [];

const nutGoc = () => GOC.map(([g, ten], k) =>
  `<button data-k="${k}" aria-label="${ten}"><img src="${nho(tui, g)}" alt=""><span>${ten}</span></button>`).join('');
const anhNet = () => i === 0 && khung ? `images/xoay/${tui.ma}-${khung}.webp` : to(tui, GOC[i][0]);

function veTui() {
  $('ten').textContent = tui.ten;
  $('mau').textContent = 'Màu ' + tui.mau.toLowerCase();
  $('gia').textContent = tui.gia || 'Nhắn tin để hỏi giá';
  $('goc').innerHTML = $('goc2').innerHTML = nutGoc();
  $('hat').innerHTML = TUI.map(t => `<a href="#${t.ma}" aria-label="${t.ten}, màu ${t.mau.toLowerCase()}" title="${t.ten}" aria-current="${t === tui}" style="background-image:url(${nho(t, 'can')})"></a>`).join('');
  khungAnh = [];
  den(0);
}

function den(k) {
  i = Math.max(0, Math.min(GOC.length - 1, k));
  const [g, ten] = GOC[i];
  khung = 0; xoay.hidden = true; lup.hidden = true;
  hinh.sizes = '(max-width:600px) 100vw, 640px';
  hinh.srcset = `${nho(tui, g)} 800w, ${to(tui, g)} 2000w`;
  hinh.src = nho(tui, g);
  hinh.alt = `${tui.ten} màu ${tui.mau.toLowerCase()}, ${i ? ten.toLowerCase() : 'góc nghiêng'}`;
  hop.classList.toggle('quay', i === 0);
  hop.classList.toggle('can', g === 'can');
  $('meo').textContent = i === 0 ? 'Kéo ngang để xoay túi' : chuot ? 'Rê chuột để soi đá' : 'Chạm ảnh để phóng to';
  document.querySelectorAll('.goc button').forEach(b => b.setAttribute('aria-current', +b.dataset.k === i));
  if (soi.open) napAnh();
}

// Xoay 360°: khung 0 là ảnh góc nghiêng, các khung sau vẽ lên canvas để không nháy
function napKhung() {
  if (khungAnh.length) return;
  const t = tui;
  khungAnh = Array.from({ length: SO_KHUNG }, (_, k) => {
    const im = new Image();
    im.onload = () => { if (t === tui && k === khung) veKhung(); };
    im.src = k ? `images/xoay/${t.ma}-${k}.webp` : nho(t, 'nghieng');
    return im;
  });
}
function veKhung() {
  const im = khungAnh[khung];
  if (i !== 0 || !im || !im.complete || !im.naturalWidth) return;
  xoay.getContext('2d').drawImage(im, 0, 0, 1000, 1250);
  xoay.hidden = false;
}
function quay(k) {
  napKhung();
  khung = ((k % SO_KHUNG) + SO_KHUNG) % SO_KHUNG;
  veKhung();
}

// Kính lúp theo chuột
const LUP = 2.6;
function soiLup(e) {
  const r = hop.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  if (!chuot || px < 0 || py < 0 || px > r.width || py > r.height) { lup.hidden = true; return; }
  const src = `url("${anhNet()}")`;
  if (lup.dataset.src !== src) { lup.dataset.src = src; lup.style.backgroundImage = src; }
  lup.style.left = px + 'px'; lup.style.top = py + 'px';
  lup.style.backgroundSize = `${r.width * LUP}px ${r.height * LUP}px`;
  lup.style.backgroundPosition = `${100 - px * LUP}px ${100 - py * LUP}px`;
  lup.hidden = false;
}

let nam = null;
hop.addEventListener('pointerenter', () => { if (i === 0) napKhung(); });
hop.addEventListener('pointerdown', e => {
  if (e.button) return;
  nam = { x: e.clientX, k: khung, keo: false };
  hop.setPointerCapture(e.pointerId);
  if (i === 0) napKhung();
});
hop.addEventListener('pointermove', e => {
  if (!nam) { if (e.pointerType === 'mouse') soiLup(e); return; }
  const dx = e.clientX - nam.x;
  if (Math.abs(dx) > 5) nam.keo = true;
  if (!nam.keo || i !== 0) return;
  lup.hidden = true; hop.classList.add('dang');
  quay(nam.k + Math.round(dx / 14));
});
const buong = e => {
  if (!nam) return;
  const { keo, x } = nam;
  nam = null; hop.classList.remove('dang');
  if (e.type === 'pointercancel') return;
  if (!keo) { moSoi(); return; }
  if (i && Math.abs(e.clientX - x) > 50) den(i - Math.sign(e.clientX - x));
};
hop.addEventListener('pointerup', buong);
hop.addEventListener('pointercancel', buong);
hop.addEventListener('pointerleave', () => { lup.hidden = true; });
hop.addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); i === 0 ? quay(khung + d) : den(i + d); }
  else if (e.key === 'Enter') moSoi();
});
$('goc').onclick = e => { const b = e.target.closest('button'); if (b) den(+b.dataset.k); };

// Soi kỹ toàn màn hình: lăn chuột, chụm hai ngón, chạm đúp, kéo
const MAX = 6;
let s = 1, x = 0, y = 0, tay = new Map(), dau = null, keo = false, chamCuoi = 0;

function dat(ns, nx, ny) {
  s = Math.max(1, Math.min(MAX, ns));
  const w = ban.clientWidth, h = ban.clientHeight;
  // Ảnh vừa khung thì canh giữa, lớn hơn khung thì không kéo lố mép ảnh
  const r = Math.min(w / 4, h / 5), iw = r * 4, ih = r * 5, ox = (w - iw) / 2, oy = (h - ih) / 2;
  const kep = (v, khung, a, le) => a * s <= khung ? (khung - a * s) / 2 - le * s : Math.max(khung - (le + a) * s, Math.min(-le * s, v));
  x = kep(nx, w, iw, ox); y = kep(ny, h, ih, oy);
  anh.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  ban.classList.toggle('lon', s > 1);
  $('muc').textContent = s.toLocaleString('vi', { maximumFractionDigits: 1 }) + '×';
  $('nho').disabled = s <= 1; $('to').disabled = s >= MAX;
}
function phong(ns, cx = ban.clientWidth / 2, cy = ban.clientHeight / 2) {
  ns = Math.max(1, Math.min(MAX, ns));
  dat(ns, cx - (cx - x) * ns / s, cy - (cy - y) * ns / s);
}
function napAnh() {
  const src = anhNet();
  anh.src = khung ? src : nho(tui, GOC[i][0]); anh.alt = hinh.alt;
  const lon = new Image();
  lon.onload = () => { if (anhNet() === src) anh.src = src; };
  lon.src = src;
  dat(1, 0, 0);
}
function moSoi() { lup.hidden = true; soi.showModal(); napAnh(); }

$('mo').onclick = moSoi;
addEventListener('resize', () => { if (soi.open) dat(1, 0, 0); });
$('dong').onclick = () => soi.close();
soi.addEventListener('close', () => tay.clear());
$('goc2').onclick = e => { const b = e.target.closest('button'); if (b) den(+b.dataset.k); };
$('to').onclick = () => phong(s * 1.6);
$('nho').onclick = () => phong(s / 1.6);
ban.addEventListener('wheel', e => { e.preventDefault(); phong(s * Math.exp(-e.deltaY * .0022), e.clientX, e.clientY); }, { passive: false });
soi.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') phong(s * 1.6);
  else if (e.key === '-') phong(s / 1.6);
  else if (e.key === 'ArrowLeft') den(i - 1);
  else if (e.key === 'ArrowRight') den(i + 1);
});

const chup = () => {
  const p = [...tay.values()], a = p[0], b = p[1] || a;
  return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), s, x, y };
};
ban.addEventListener('pointerdown', e => {
  if (e.button) return;
  ban.setPointerCapture(e.pointerId);
  if (!tay.size) keo = false;
  tay.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (tay.size > 1) keo = true;
  dau = chup();
});
ban.addEventListener('pointermove', e => {
  if (!tay.has(e.pointerId)) return;
  tay.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const n = chup();
  if (Math.hypot(n.cx - dau.cx, n.cy - dau.cy) > 6) keo = true;
  if (!keo) return;
  ban.classList.add('keo');
  const ns = tay.size > 1 && dau.d ? Math.max(1, Math.min(MAX, dau.s * n.d / dau.d)) : dau.s;
  dat(ns, n.cx - (dau.cx - dau.x) * ns / dau.s, n.cy - (dau.cy - dau.y) * ns / dau.s);
});
const tha = e => {
  if (!tay.delete(e.pointerId)) return;
  if (tay.size) { dau = chup(); return; }
  ban.classList.remove('keo');
  if (e.type === 'pointercancel') return;
  if (keo) {
    // Vuốt ngang khi chưa phóng to: đổi góc
    const dx = e.clientX - dau.cx;
    if (s === 1 && dau.s === 1 && Math.abs(dx) > 60) den(i - Math.sign(dx));
    return;
  }
  const luc = performance.now(), laChuot = e.pointerType === 'mouse';
  if (laChuot || luc - chamCuoi < 320) { phong(s > 1 ? 1 : 3, e.clientX, e.clientY); chamCuoi = 0; }
  else chamCuoi = luc;
};
ban.addEventListener('pointerup', tha);
ban.addEventListener('pointercancel', tha);

// Lưới túi và liên kết từng túi (#vuong, #trang, ...)
$('luoi').innerHTML = TUI.map(t =>
  `<a href="#${t.ma}"><figure><img src="${nho(t, 'nghieng')}" alt="${t.ten} màu ${t.mau.toLowerCase()}" loading="lazy"><img src="${nho(t, 'can')}" alt="" loading="lazy"></figure><b>${t.ten}</b><span>${t.mau}</span></a>`).join('');

function theoHash() {
  const t = TUI.find(t => '#' + t.ma === location.hash);
  if (!t) return;
  if (soi.open) soi.close();
  tui = t; veTui(); scrollTo({ top: 0 });
}
$('luoi').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) scrollTo({ top: 0 }); });
veTui();
theoHash();
addEventListener('hashchange', theoHash);
}
