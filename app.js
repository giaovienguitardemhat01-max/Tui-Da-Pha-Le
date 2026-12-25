{
// ===== SỬA TÚI Ở ĐÂY =====
// Mỗi túi có 4 ảnh trong thư mục images/, mỗi ảnh 2 cỡ (tỉ lệ 4:5):
//   <ma>-<goc>.webp      2000 x 2500, dùng khi soi kỹ
//   <ma>-<goc>-800.webp   800 x 1000, dùng khi xem thường
// Để trống gia thì trang hiện "Nhắn tin để hỏi giá".
const TUI = [
  { ma: 'vuong',  ten: 'Túi hộp quai đá',     mau: 'Bạc',   gia: '' },
  { ma: 'trang',  ten: 'Túi bán nguyệt',      mau: 'Hồng',  gia: '' },
  { ma: 'xo',     ten: 'Túi xô quai đá',      mau: 'Đen',   gia: '' },
  { ma: 'clutch', ten: 'Túi chữ nhật dáng dài', mau: 'Vàng', gia: '' },
];
const GOC = [['nghieng', 'Nghiêng'], ['truoc', 'Mặt trước'], ['ben', 'Cạnh bên'], ['can', 'Cận đá']];
// =========================

const $ = id => document.getElementById(id);
const nho = (t, g) => `images/${t.ma}-${g}-800.webp`, to = (t, g) => `images/${t.ma}-${g}.webp`;
const track = $('track'), soi = $('soi'), ban = $('ban'), anh = $('anh');
let tui = TUI[0], i = 0;

const nutGoc = () => GOC.map(([g, ten], k) =>
  `<button data-k="${k}" aria-label="${ten}"><img src="${nho(tui, g)}" alt=""><span>${ten}</span></button>`).join('');

function danhDau() {
  document.querySelectorAll('.goc button').forEach(b => b.setAttribute('aria-current', +b.dataset.k === i));
  $('truoc').disabled = i === 0;
  $('sau').disabled = i === GOC.length - 1;
}

function veTui() {
  $('ten').textContent = tui.ten;
  $('mau').textContent = 'Màu ' + tui.mau.toLowerCase();
  $('gia').textContent = tui.gia || 'Nhắn tin để hỏi giá';
  track.innerHTML = GOC.map(([g, ten], k) =>
    `<button class="o${g === 'can' ? ' phu' : ''}" data-k="${k}" aria-label="Soi kỹ: ${ten}"><img src="${nho(tui, g)}" srcset="${nho(tui, g)} 800w, ${to(tui, g)} 2000w" sizes="(max-width:760px) 100vw, 60vw" alt="${tui.ten} màu ${tui.mau.toLowerCase()}, ${ten.toLowerCase()}"${k ? ' loading="lazy"' : ''}></button>`).join('');
  $('goc').innerHTML = $('goc2').innerHTML = nutGoc();
  i = 0; track.scrollLeft = 0; danhDau();
}

function den(k, muot = true) {
  i = Math.max(0, Math.min(GOC.length - 1, k));
  const em = muot && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  track.scrollTo({ left: i * track.clientWidth, behavior: em ? 'smooth' : 'instant' });
  danhDau();
  if (soi.open) napAnh();
}

// Khung xem chính
let dung;
track.addEventListener('scroll', () => {
  clearTimeout(dung);
  dung = setTimeout(() => { if (!soi.open) { i = Math.round(track.scrollLeft / track.clientWidth); danhDau(); } }, 90);
});
addEventListener('resize', () => { track.scrollTo({ left: i * track.clientWidth, behavior: 'instant' }); if (soi.open) dat(1, 0, 0); });
$('truoc').onclick = () => den(i - 1);
$('sau').onclick = () => den(i + 1);
track.addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); den(i + d); }
});
$('goc').onclick = e => { const b = e.target.closest('button'); if (b) den(+b.dataset.k); };

// Rê chuột trên ảnh để phóng to ngay tại chỗ
track.addEventListener('pointermove', e => {
  const o = e.target.closest('.o');
  if (!o || e.pointerType !== 'mouse') return;
  const r = o.getBoundingClientRect(), im = o.firstElementChild;
  im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
  im.style.transform = 'scale(2.2)';
});
track.addEventListener('pointerout', e => {
  const o = e.target.closest('.o');
  if (o && !o.contains(e.relatedTarget)) o.firstElementChild.style.transform = '';
});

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
  const [g, ten] = GOC[i], src = to(tui, g);
  anh.src = nho(tui, g); anh.alt = `${tui.ten}, ${ten.toLowerCase()}`;
  const lon = new Image();
  lon.onload = () => { if (tui && GOC[i][0] === g && to(tui, g) === src) anh.src = src; };
  lon.src = src;
  dat(1, 0, 0);
}
function moSoi(k) { i = k; soi.showModal(); danhDau(); napAnh(); }

track.addEventListener('click', e => { const o = e.target.closest('.o'); if (o) moSoi(+o.dataset.k); });
$('mo').onclick = () => moSoi(i);
$('dong').onclick = () => soi.close();
soi.addEventListener('close', () => { tay.clear(); den(i, false); });
$('goc2').onclick = e => { const b = e.target.closest('button'); if (b) den(+b.dataset.k, false); };
$('to').onclick = () => phong(s * 1.6);
$('nho').onclick = () => phong(s / 1.6);
ban.addEventListener('wheel', e => { e.preventDefault(); phong(s * Math.exp(-e.deltaY * .0022), e.clientX, e.clientY); }, { passive: false });
soi.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') phong(s * 1.6);
  else if (e.key === '-') phong(s / 1.6);
  else if (e.key === 'ArrowLeft') den(i - 1, false);
  else if (e.key === 'ArrowRight') den(i + 1, false);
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
    if (s === 1 && dau.s === 1 && Math.abs(dx) > 60) den(i - Math.sign(dx), false);
    return;
  }
  const luc = performance.now(), chuot = e.pointerType === 'mouse';
  if (chuot || luc - chamCuoi < 320) { phong(s > 1 ? 1 : 3, e.clientX, e.clientY); chamCuoi = 0; }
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
