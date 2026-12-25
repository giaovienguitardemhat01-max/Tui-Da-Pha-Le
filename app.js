{
const $ = id => document.getElementById(id), $$ = q => [...document.querySelectorAll(q)];
const ic = n => `<svg><use href="#i-${n}"/></svg>`;
const tien = n => n.toLocaleString('vi-VN') + 'đ';
const ten = t => 'Túi xách CHARMÉ ' + t.bst;
const tim = ma => TUI.find(t => t.ma === ma);
const doc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let gio = doc('charme-gio', []).filter(d => tim(d.ma) && d.sl > 0), thich = doc('charme-thich', []).filter(tim);
let hen;
function bao(s) { $('bao').textContent = s; $('bao').classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => $('bao').classList.remove('hien'), 2600); }

// ---------- Thẻ túi ----------
const theTui = t => `<article><a href="#tui-${t.ma}"><img src="images/${t.ma}-anh-800.webp" alt="${ten(t)}, màu ${t.mau.toLowerCase()}" loading="lazy"><b>${ten(t)}</b><span>${t.mau}</span><strong>${tien(t.gia)}</strong></a><button class="tron tha" data-thich="${t.ma}" aria-pressed="${thich.includes(t.ma)}" aria-label="Yêu thích ${ten(t)}">${ic('heart')}</button></article>`;
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
function veDs() {
  const q = $('o-tim').value.trim(), tu = boDau(q).split(/\s+/).filter(Boolean);
  const kq = TUI.filter(t => { const s = boDau(`${ten(t)} ${t.mau} ${t.mota}`); return tu.every(w => s.includes(w)); });
  $('sp-tieu-de').textContent = q ? `Kết quả cho “${q}”` : 'Tất cả túi';
  $('ds').innerHTML = kq.map(theTui).join('') || '<p>Chưa có túi khớp. Thử tìm theo màu: bạc, nâu, xanh, đen.</p>';
  $('bst').innerHTML = TUI.map(theTui).join('');
  $('ds-thich').innerHTML = thich.map(tim).map(theTui).join('') || '<p>Bạn chưa lưu túi nào. Bấm hình trái tim trên túi để lưu lại.</p>';
}
function doiThich(ma) {
  thich = thich.includes(ma) ? thich.filter(m => m !== ma) : [...thich, ma];
  ghi('charme-thich', thich); veDs(); veSo();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-thich]'); if (b) doiThich(b.dataset.thich); });
$('tim').addEventListener('submit', e => { e.preventDefault(); veDs(); if (location.hash === '#san-pham') hien(); else location.hash = 'san-pham'; });
$('o-tim').addEventListener('input', () => { if (location.hash === '#san-pham') veDs(); });
function veSo() {
  $('so-gio').textContent = gio.reduce((a, d) => a + d.sl, 0); $('so-thich').textContent = thich.length;
  $('tim-tui').setAttribute('aria-pressed', thich.includes(tui.ma));
}

// ---------- Xem túi ----------
const GOC = [['anh', 'Ảnh'], ['nghieng', 'Xoay 360°'], ['can', 'Cận đá'], ['ben', 'Cạnh bên'], ['video', 'Video']], SO_KHUNG = 24;
const nhoA = (t, g) => `images/${t.ma}-${g === 'video' ? 'truoc' : g}-800.webp`, toA = (t, g) => `images/${t.ma}-${g}.webp`;
const hop = $('hop'), hinh = $('hinh'), xoay = $('xoay'), phim = $('phim'), lup = $('lup'), soi = $('soi'), ban = $('ban'), anh = $('anh');
const chuot = matchMedia('(hover:hover) and (pointer:fine)').matches;
let tui = TUI[0], i = 0, khung = 0, khungAnh = [], sl = 1;
const loai = () => GOC[i][0], laXoay = () => loai() === 'nghieng', laPhim = () => loai() === 'video';
const anhNet = () => laXoay() && khung ? `images/xoay/${tui.ma}-${khung}.webp` : toA(tui, loai());
const nutGoc = ds => ds.map(([g, tn]) => `<button data-k="${GOC.findIndex(x => x[0] === g)}" aria-label="${tn}"><img src="${nhoA(tui, g)}" alt="">${g === 'video' ? ic('play') : ''}<span>${tn}</span></button>`).join('');

function veTui() {
  $('vet').textContent = 'Bộ sưu tập ' + tui.bst;
  $('nhan').textContent = tui.nhan; $('nhan').hidden = !tui.nhan;
  $('ten').textContent = ten(tui); $('mau').textContent = tui.mau; $('mota').textContent = tui.mota;
  $('gia').textContent = tien(tui.gia);
  const giam = tui.giaCu > tui.gia; $('gia-cu').hidden = $('giam').hidden = !giam;
  $('gia-cu').textContent = tien(tui.giaCu); $('giam').textContent = giam ? `-${Math.round((1 - tui.gia / tui.giaCu) * 100)}%` : '';
  $('ds-mau').innerHTML = TUI.map(t => `<a href="#tui-${t.ma}" aria-label="Màu ${t.mau}" aria-current="${t === tui}"><img src="images/${t.ma}-anh-800.webp" alt=""></a>`).join('');
  $('goc').innerHTML = nutGoc(GOC); $('goc2').innerHTML = nutGoc(GOC.slice(0, 4));
  $('ds-phim').innerHTML = [['xoay', 'Xoay một vòng', 'truoc'], ['can', 'Cận cảnh chất liệu', 'can']].map(([f, c, p]) => `<figure><video src="video/${tui.ma}-${f}.mp4" poster="images/${tui.ma}-${p}-800.webp" controls muted loop playsinline preload="none"></video><figcaption>${c}</figcaption></figure>`).join('');
  khungAnh = []; sl = 1; $('sl').textContent = 1; veSo(); moTab('mota'); den(0);
}
function den(k) {
  i = Math.max(0, Math.min(GOC.length - 1, k));
  const g = loai();
  khung = 0; xoay.hidden = true; lup.hidden = true; hinh.hidden = laPhim(); phim.hidden = !laPhim(); $('mo').hidden = laPhim();
  if (laPhim()) { phim.src = `video/${tui.ma}-xoay.mp4`; phim.play().catch(() => {}); }
  else {
    phim.pause();
    hinh.sizes = '(max-width:800px) 100vw, 600px'; hinh.srcset = `${nhoA(tui, g)} 800w, ${toA(tui, g)} ${g === 'anh' ? 1200 : 2000}w`;
    hinh.src = nhoA(tui, g); hinh.alt = `${ten(tui)} màu ${tui.mau.toLowerCase()}, ${GOC[i][1].toLowerCase()}`;
  }
  hop.classList.toggle('quay', laXoay());
  $('meo').textContent = laXoay() ? 'Kéo ngang để xoay' : laPhim() ? '' : chuot ? 'Rê chuột để soi' : 'Chạm để phóng to';
  $$('.goc button').forEach(b => b.setAttribute('aria-current', +b.dataset.k === i));
  if (soi.open) napAnh();
}
function napKhung() {
  if (khungAnh.length) return;
  const t = tui;
  khungAnh = Array.from({ length: SO_KHUNG }, (_, k) => {
    const im = new Image();
    im.onload = () => { if (t === tui && k === khung) veKhung(); };
    im.src = k ? `images/xoay/${t.ma}-${k}.webp` : nhoA(t, 'nghieng');
    return im;
  });
}
function veKhung() {
  const im = khungAnh[khung];
  if (!laXoay() || !im || !im.complete || !im.naturalWidth) return;
  xoay.getContext('2d').drawImage(im, 0, 0, 1000, 1250); xoay.hidden = false;
}
function quay(k) { napKhung(); khung = ((k % SO_KHUNG) + SO_KHUNG) % SO_KHUNG; veKhung(); }

const LUP = 2.4;
function soiLup(e) {
  const r = hop.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  if (!chuot || laPhim() || e.target.closest('button') || px < 0 || py < 0 || px > r.width || py > r.height) { lup.hidden = true; return; }
  const src = `url("${anhNet()}")`;
  if (lup.dataset.src !== src) { lup.dataset.src = src; lup.style.backgroundImage = src; }
  lup.style.left = px + 'px'; lup.style.top = py + 'px';
  lup.style.backgroundSize = `${r.width * LUP}px ${r.height * LUP}px`;
  lup.style.backgroundPosition = `${100 - px * LUP}px ${100 - py * LUP}px`;
  lup.hidden = false;
}
let nam = null;
hop.addEventListener('pointerenter', () => { if (laXoay()) napKhung(); });
hop.addEventListener('pointerdown', e => {
  if (e.button || laPhim() || e.target.closest('button')) return;
  nam = { x: e.clientX, k: khung, keo: false }; hop.setPointerCapture(e.pointerId);
  if (laXoay()) napKhung();
});
hop.addEventListener('pointermove', e => {
  if (!nam) { if (e.pointerType === 'mouse') soiLup(e); return; }
  const dx = e.clientX - nam.x;
  if (Math.abs(dx) > 5) nam.keo = true;
  if (!nam.keo || !laXoay()) return;
  lup.hidden = true; hop.classList.add('dang'); quay(nam.k + Math.round(dx / 14));
});
const buong = e => {
  if (!nam) return;
  const { keo, x } = nam; nam = null; hop.classList.remove('dang');
  if (e.type === 'pointercancel') return;
  if (!keo) return moSoi();
  if (!laXoay() && Math.abs(e.clientX - x) > 50) den(i - Math.sign(e.clientX - x));
};
hop.addEventListener('pointerup', buong); hop.addEventListener('pointercancel', buong);
hop.addEventListener('pointerleave', () => { lup.hidden = true; });
hop.addEventListener('keydown', e => {
  if (e.target !== hop) return;
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); laXoay() ? quay(khung + d) : den(i + d); } else if (e.key === 'Enter' && !laPhim()) moSoi();
});
const bamGoc = e => { const b = e.target.closest('button'); if (b) den(+b.dataset.k); };
$('goc').onclick = $('goc2').onclick = bamGoc;

// Soi kỹ toàn màn hình: lăn chuột, chụm hai ngón, chạm đúp, kéo
const MAX = 6;
let s = 1, x = 0, y = 0, tay = new Map(), dau = null, keo = false, chamCuoi = 0;
function dat(ns, nx, ny) {
  s = Math.max(1, Math.min(MAX, ns));
  const w = ban.clientWidth, h = ban.clientHeight, r = Math.min(w / 4, h / 5), iw = r * 4, ih = r * 5, ox = (w - iw) / 2, oy = (h - ih) / 2;
  const kep = (v, kh, a, le) => a * s <= kh ? (kh - a * s) / 2 - le * s : Math.max(kh - (le + a) * s, Math.min(-le * s, v));
  x = kep(nx, w, iw, ox); y = kep(ny, h, ih, oy);
  anh.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  ban.classList.toggle('lon', s > 1);
  $('muc').textContent = s.toLocaleString('vi', { maximumFractionDigits: 1 }) + '×';
  $('nho').disabled = s <= 1; $('to').disabled = s >= MAX;
}
function phong(ns, cx = ban.clientWidth / 2, cy = ban.clientHeight / 2) {
  ns = Math.max(1, Math.min(MAX, ns)); dat(ns, cx - (cx - x) * ns / s, cy - (cy - y) * ns / s);
}
function napAnh() {
  const src = anhNet();
  anh.src = khung ? src : nhoA(tui, loai()); anh.alt = hinh.alt;
  const lon = new Image(); lon.onload = () => { if (!laPhim() && anhNet() === src) anh.src = src; }; lon.src = src;
  dat(1, 0, 0);
}
function moSoi() { lup.hidden = true; soi.showModal(); napAnh(); }
$('mo').onclick = moSoi; $('dong').onclick = () => soi.close();
addEventListener('resize', () => { if (soi.open) dat(1, 0, 0); });
soi.addEventListener('close', () => tay.clear());
$('to').onclick = () => phong(s * 1.6); $('nho').onclick = () => phong(s / 1.6);
ban.addEventListener('wheel', e => { e.preventDefault(); phong(s * Math.exp(-e.deltaY * .0022), e.clientX, e.clientY); }, { passive: false });
soi.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') phong(s * 1.6); else if (e.key === '-') phong(s / 1.6);
  else if (e.key === 'ArrowLeft') den(i - 1); else if (e.key === 'ArrowRight') den(Math.min(3, i + 1));
});
const chup = () => { const p = [...tay.values()], a = p[0], b = p[1] || a; return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), s, x, y }; };
ban.addEventListener('pointerdown', e => {
  if (e.button) return;
  ban.setPointerCapture(e.pointerId); if (!tay.size) keo = false;
  tay.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (tay.size > 1) keo = true; dau = chup();
});
ban.addEventListener('pointermove', e => {
  if (!tay.has(e.pointerId)) return;
  tay.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const n = chup(); if (Math.hypot(n.cx - dau.cx, n.cy - dau.cy) > 6) keo = true;
  if (!keo) return;
  const ns = tay.size > 1 && dau.d ? Math.max(1, Math.min(MAX, dau.s * n.d / dau.d)) : dau.s;
  dat(ns, n.cx - (dau.cx - dau.x) * ns / dau.s, n.cy - (dau.cy - dau.y) * ns / dau.s);
});
const tha = e => {
  if (!tay.delete(e.pointerId)) return;
  if (tay.size) { dau = chup(); return; }
  if (e.type === 'pointercancel') return;
  if (keo) { const dx = e.clientX - dau.cx; if (s === 1 && dau.s === 1 && Math.abs(dx) > 60) den(Math.min(3, i - Math.sign(dx))); return; }
  const luc = performance.now();
  if (e.pointerType === 'mouse' || luc - chamCuoi < 320) { phong(s > 1 ? 1 : 3, e.clientX, e.clientY); chamCuoi = 0; } else chamCuoi = luc;
};
ban.addEventListener('pointerup', tha); ban.addEventListener('pointercancel', tha);

function moTab(t) {
  $$('.tab button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  $$('[data-tab]').forEach(d => { d.hidden = d.dataset.tab !== t; if (d.hidden) d.querySelectorAll('video').forEach(v => v.pause()); });
}
$$('.tab button').forEach(b => { b.onclick = () => moTab(b.dataset.t); });
const doiSl = n => { sl = Math.max(1, Math.min(20, n)); $('sl').textContent = sl; };
$('tru').onclick = () => doiSl(sl - 1); $('cong').onclick = () => doiSl(sl + 1);
$('tim-tui').onclick = () => doiThich(tui.ma);

// ---------- Giỏ hàng ----------
const luuGio = () => { ghi('charme-gio', gio); veSo(); veGio(); veTong(); };
$('them').onclick = () => {
  const d = gio.find(d => d.ma === tui.ma); if (d) d.sl = Math.min(20, d.sl + sl); else gio.push({ ma: tui.ma, sl });
  luuGio(); bao(`Đã thêm ${sl} túi ${tui.bst} vào giỏ`);
};
const muaNgay = tra => { // đưa túi này vào giỏ với đúng số lượng đang chọn, rồi sang trang đặt hàng
  const d = gio.find(d => d.ma === tui.ma); if (d) d.sl = sl; else gio.push({ ma: tui.ma, sl });
  $('g-thuong').checked = true; $(tra).checked = true; luuGio(); location.hash = 'dat-hang';
};
$('mua-coc').onclick = () => muaNgay('t-coc'); $('mua-full').onclick = () => muaNgay('t-full');
const tongTien = () => gio.reduce((a, d) => a + tim(d.ma).gia * d.sl, 0);
const trong = '<p>Giỏ hàng đang trống.</p><p><a class="nut nau" href="#san-pham">Xem túi</a></p>';
function veGio() {
  $('gio').innerHTML = !gio.length ? trong : gio.map(d => { const t = tim(d.ma); return `<div class="dong-gio"><a href="#tui-${t.ma}"><img src="images/${t.ma}-anh-800.webp" alt=""></a><div><a href="#tui-${t.ma}"><b>${ten(t)}</b></a><span>${t.mau}</span><strong>${tien(t.gia * d.sl)}</strong></div><div class="buoc"><button data-gio="${t.ma}" data-d="-1" aria-label="Bớt một ${ten(t)}">${ic('minus')}</button><output>${d.sl}</output><button data-gio="${t.ma}" data-d="1" aria-label="Thêm một ${ten(t)}">${ic('plus')}</button></div></div>`; }).join('') + `<p class="cong"><span>Tạm tính</span><strong>${tien(tongTien())}</strong></p><a class="nut do" href="#dat-hang">Đặt hàng</a>`;
}
$('gio').onclick = e => {
  const b = e.target.closest('[data-gio]'); if (!b) return;
  const d = gio.find(d => d.ma === b.dataset.gio); d.sl = Math.min(20, d.sl + +b.dataset.d);
  gio = gio.filter(d => d.sl > 0); luuGio();
};

// ---------- Đặt hàng ----------
// Chuyển khoản 100%: miễn phí vận chuyển. Cọc 50%: trả nốt khi nhận + phí vận chuyển. Hoả tốc: trả 100% trước.
function tinh() {
  const hoaToc = $('g-hoatoc').checked;
  $('t-coc').disabled = hoaToc; if (hoaToc) $('t-full').checked = true;
  const coc = $('t-coc').checked, t = tongTien(), truoc = coc ? Math.round(t / 2) : t;
  return { hoaToc, coc, t, truoc, sau: t - truoc, ship: hoaToc ? 'CHARMÉ báo khi xác nhận' : coc ? 'Trả khi nhận hàng' : 'Miễn phí' };
}
function veTong() {
  const k = tinh();
  $('mo-full').textContent = k.hoaToc ? 'Bắt buộc với giao hoả tốc' : 'Miễn phí vận chuyển';
  $('mo-coc').textContent = k.hoaToc ? 'Không áp dụng cho giao hoả tốc' : 'Trả 50% còn lại khi nhận hàng, cộng phí vận chuyển';
  $('don').hidden = !gio.length;
  $('tong').innerHTML = !gio.length ? trong : gio.map(d => { const t = tim(d.ma); return `<p><span>${ten(t)} × ${d.sl}</span><span>${tien(t.gia * d.sl)}</span></p>`; }).join('') +
    `<p><span>Phí vận chuyển</span><span>${k.ship}</span></p><p class="to"><span>Chuyển khoản trước</span><strong>${tien(k.truoc)}</strong></p>${k.coc ? `<p><span>Trả khi nhận hàng</span><span>${tien(k.sau)} + phí ship</span></p>` : ''}<a href="#gio-hang">Sửa giỏ hàng</a>`;
}
const O = ['f-ten', 'f-sdt', 'f-dc', 'f-ghi'];
try { const n = JSON.parse(sessionStorage.getItem('charme-don') || '{}'); O.forEach(k => { if (n[k]) $(k).value = n[k]; }); } catch {}
$('don').addEventListener('input', () => { try { sessionStorage.setItem('charme-don', JSON.stringify(Object.fromEntries(O.map(k => [k, $(k).value])))); } catch {} });
$('don').addEventListener('change', veTong);
$('don').addEventListener('submit', e => {
  e.preventDefault();
  const sdt = $('f-sdt').value.replace(/[\s.\-]/g, '');
  const sai = !$('f-ten').value.trim() ? ['f-ten', 'Bạn điền họ tên người nhận nhé.'] : !/^(0|\+84)\d{9}$/.test(sdt) ? ['f-sdt', 'Số điện thoại cần đủ 10 số, ví dụ 0901234567.'] : !$('f-dc').value.trim() ? ['f-dc', 'Bạn điền địa chỉ giao hàng nhé.'] : null;
  O.forEach(k => $(k).removeAttribute('aria-invalid'));
  $('loi').textContent = sai ? sai[1] : '';
  if (sai) { $(sai[0]).setAttribute('aria-invalid', 'true'); $(sai[0]).focus(); return; }
  const k = tinh();
  const tin = ['ĐƠN HÀNG CHARMÉ', ...gio.map(d => `- ${ten(tim(d.ma))}, màu ${tim(d.ma).mau.toLowerCase()} x${d.sl}: ${tien(tim(d.ma).gia * d.sl)}`),
    `Giao hàng: ${k.hoaToc ? 'Hoả tốc' : 'Thường'}`, `Thanh toán: ${k.coc ? 'Đặt cọc 50%' : 'Chuyển khoản 100%'}`, `Chuyển khoản trước: ${tien(k.truoc)}`,
    ...(k.coc ? [`Trả khi nhận: ${tien(k.sau)} + phí vận chuyển`] : [`Phí vận chuyển: ${k.ship}`]),
    `Người nhận: ${$('f-ten').value.trim()}, ${sdt}`, `Địa chỉ: ${$('f-dc').value.trim()}`, ...($('f-ghi').value.trim() ? [`Ghi chú: ${$('f-ghi').value.trim()}`] : [])].join('\n');
  $('tin').textContent = tin; $('gui').href = `${MESS}?text=${encodeURIComponent(tin)}`;
  $('dat').hidden = true; $('xong').hidden = false; $('xong-td').focus(); scrollTo(0, 0);
});
const veDon = () => { $('dat').hidden = false; $('xong').hidden = true; };
$('chep').onclick = async () => {
  try { await navigator.clipboard.writeText($('tin').textContent); bao('Đã sao chép đơn'); }
  catch { getSelection().selectAllChildren($('tin')); bao('Đã chọn nội dung, bạn bấm sao chép nhé'); }
};
$('sua').onclick = veDon;
$('xoa-gio').onclick = () => { gio = []; luuGio(); location.hash = 'trang-chu'; };

// ---------- Livestream ----------
{
  const d = new Date(LIVE.batDau), het = new Date(+d + LIVE.phut * 6e4), nay = new Date(), VN = { timeZone: 'Asia/Ho_Chi_Minh' };
  const dang = nay >= d && nay < het, qua = nay >= het;
  const g = d.toLocaleTimeString('vi-VN', { ...VN, hour: '2-digit', minute: '2-digit' }), n = d.toLocaleDateString('vi-VN', { ...VN, day: '2-digit', month: '2-digit' }).replace('-', '/');
  $$('.live-ten').forEach(e => { e.textContent = dang ? 'Đang livestream' : qua ? 'Chờ lịch live mới' : 'Livestream sắp tới'; });
  $$('.gio').forEach(e => { e.innerHTML = qua ? '' : `${ic('cal')}<b>${g}</b><span>Ngày ${n}</span>`; });
  $$('.live-phu').forEach(e => { e.textContent = qua ? 'Theo dõi Facebook để biết buổi tiếp theo.' : LIVE.mota; });
  const z = t => t.toISOString().replace(/[-:]|\.\d+/g, '');
  $$('.nhac').forEach(e => {
    if (qua || dang) { e.href = FB; e.textContent = dang ? 'Vào xem ngay' : 'Theo dõi Facebook'; }
    else e.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Livestream CHARMÉ')}&dates=${z(d)}/${z(het)}&details=${encodeURIComponent(FB)}`;
  });
}

// ---------- Thành viên ----------
$$('.loi-ich').forEach(u => { u.innerHTML = [['cart', 'Mua hàng tích điểm'], ['ticket', 'Đổi điểm nhận voucher'], ['cake', 'Quà sinh nhật đặc biệt'], ['crown', 'Ưu đãi thành viên']].map(([a, b]) => `<li>${ic(a)}${b}</li>`).join(''); });

// ---------- Vòng quay ----------
const MAUQ = ['#fff3df', '#f0b9bd', '#fbe0b8', '#d9606f'];
function veBanh(svg, ds, hop) {
  const n = ds.length, p = (a, r) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
  svg.innerHTML = `<circle r="99" fill="#b27a35"/><g class="q">${ds.map((t, k) => {
    const a = k / n * 2 * Math.PI, b = (k + 1) / n * 2 * Math.PI, m = (a + b) / 2, c = MAUQ[n % 4 === 1 && k === n - 1 ? 1 : k % 4];
    const o = n === 1 ? `<circle r="92" fill="${c}"/>` : `<path d="M0 0L${p(a, 92)}A92 92 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b, 92)}z" fill="${c}"/>`;
    return o + (hop ? `<use href="#i-gift" x="-10" y="-76" width="20" height="20" transform="rotate(${m * 180 / Math.PI})" class="qua"/>` : n <= 30 ? `<text transform="rotate(${m * 180 / Math.PI - 90})" x="87" dy=".35em" text-anchor="end" font-size="${n > 16 ? 5 : 7}">${esc(t.length > 14 ? t.slice(0, 13) + '…' : t)}</text>` : '');
  }).join('')}</g>`;
}
veBanh($('banh-nho'), Array(8).fill(''), true);
let goc = 0, dangQuay = false, nguoiTrung = null;
$('ten-choi').value = Array.from({ length: 8 }, (_, k) => 'Khách mẫu ' + (k + 1)).join('\n');
const dsTen = () => $('ten-choi').value.split('\n').map(t => t.trim()).filter(Boolean);
function veQuay() { const d = dsTen(); $('dem').textContent = `(${d.length} người)`; veBanh($('banh'), d.length ? d : [''], false); goc = 0; $('bat').disabled = d.length < 2; }
$('ten-choi').addEventListener('input', veQuay);
function chonNgau(n) { const m = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; }
$('bat').onclick = () => {
  const d = dsTen(); if (dangQuay || d.length < 2) return;
  dangQuay = true; $('bat').disabled = $('ten-choi').disabled = true; $('bo').hidden = true; $('trung').textContent = 'Đang quay...';
  const k = chonNgau(d.length), g = $('banh').querySelector('.q'), nhanh = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dich = 360 * 6 - (k + .5) * 360 / d.length, tu = goc % 360;
  const a = g.animate([{ transform: `rotate(${tu}deg)` }, { transform: `rotate(${dich}deg)` }], { duration: nhanh ? 1 : 5200, easing: 'cubic-bezier(.12,.7,.1,1)', fill: 'forwards' });
  a.onfinish = () => { goc = dich; dangQuay = false; $('bat').disabled = $('ten-choi').disabled = false; nguoiTrung = k; $('trung').innerHTML = `Chúc mừng <b>${esc(d[k])}</b>!`; $('bo').hidden = d.length < 3; };
};
$('bo').onclick = () => { const d = dsTen(); d.splice(nguoiTrung, 1); $('ten-choi').value = d.join('\n'); $('bo').hidden = true; veQuay(); $('bat').click(); };
veQuay();

// ---------- Chuyển trang ----------
$('mo-menu').onclick = () => { const m = $('menu').classList.toggle('mo'); $('mo-menu').setAttribute('aria-expanded', m); };
function hien() {
  const h = location.hash.slice(1) || 'trang-chu', t = h.startsWith('tui-') && tim(h.slice(4));
  const v = t ? 'tui' : $$('[data-v]').some(d => d.dataset.v === h && h !== 'tui') ? h : 'trang-chu';
  if (soi.open) soi.close();
  $$('[data-v]').forEach(d => { d.hidden = d.dataset.v !== v; });
  $$('video').forEach(p => p.pause());
  if (t) { tui = t; veTui(); }
  if (v === 'dat-hang') { veDon(); veTong(); }
  if (v !== 'san-pham' && $('o-tim').value) { $('o-tim').value = ''; veDs(); }
  $$('#menu a, .day a').forEach(a => { if (a.hash === '#' + (t ? 'san-pham' : v)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('menu').classList.remove('mo'); $('mo-menu').setAttribute('aria-expanded', 'false');
  scrollTo({ top: 0, behavior: 'instant' });
}
veDs(); veSo(); veGio(); veTong(); hien();
addEventListener('hashchange', hien);
}
