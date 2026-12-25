/* Petak Umpet Kampung Ceria — mode Santai dan Ingat Tempatnya (prototipe: animasi jalan baru satu arah).
   Dunia 3344x941 (dua layar), kamera mengikuti pemain. Semua posisi memakai titik pijak di kaki. */
(() => {
'use strict';
const VW = 1672, H = 941, WD = 3344, ATAS = 458, BAWAH = 926;
const $ = id => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d');

/* ---------- aset ---------- */
const NAMA = ['village_ground','village_backdrop','foreground_foliage','house_left','house_right','tree_trunk','tree_canopy',
 'clothesline_back','clothesline_front','well_closed','bench','bamboo_fence','plant_pot_flowering','banana_cluster',
 'hiding_crate_closed','hiding_crate_open','small_cat','player_walk','01_boy_teal',
 '02_girl_hijab_lavender','03_boy_brick_red','04_girl_pigtails_pink','05_boy_curly_blue','06_girl_hijab_navy','07_boy_buzzcut_mustard','08_girl_bob_plum'];
const A = {};
function muat() {
  $('muatTeks').textContent = 'Memuat gambar…'; $('bUlangMuat').hidden = true; let sisa = NAMA.length, gagal = 0;
  return new Promise(res => NAMA.forEach(n => {
    const im = new Image();
    im.onload = () => { A[n] = im; $('muatTeks').textContent = 'Memuat gambar… ' + (NAMA.length - sisa + 1) + '/' + NAMA.length; if (!--sisa) res(gagal); };
    im.onerror = () => { gagal++; if (!--sisa) res(gagal); };
    im.src = 'assets/' + n + '.webp';
  }));
}

/* ---------- dunia ---------- */
// benda: gambar, kaki (x,y), lebar di dunia; col = alas padat [x1,y1,x2,y2]; balik = dicerminkan
const JX = 1450, JY = 740; // jemuran
const BENDA = [
  { id:'rumahKiri', img:'house_left', x:330, y:505, w:470, col:[[112,440,548,505]] },
  { id:'bangkuKiri', img:'bench', x:590, y:545, w:150, col:[[522,520,658,545]] },
  { id:'pot1', img:'plant_pot_flowering', x:470, y:540, w:62, col:[[448,526,492,540]] },
  { id:'pagar1', img:'bamboo_fence', x:690, y:468, w:210, col:[[590,455,790,468]] },
  { id:'pagar2', img:'bamboo_fence', x:905, y:468, w:210, col:[[805,455,1005,468]] },
  { id:'pisang1', img:'banana_cluster', x:1035, y:482, w:240, col:[[1010,464,1060,482]] },
  { id:'sumur', img:'well_closed', x:850, y:600, w:150, col:[[782,556,918,600]] },
  { id:'batangKiri', img:'tree_trunk', x:175, y:760, w:300, col:[[118,728,232,760]] },
  { id:'petiKiri', img:'hiding_crate_closed', x:520, y:820, w:120, col:[[464,790,576,820]], peti:true },
  { id:'pot2', img:'plant_pot_flowering', x:1230, y:524, w:58, col:[[1210,511,1250,524]] },
  { id:'jemurB', img:'clothesline_back', x:JX, y:JY, w:430, col:[[JX-204,JY-12,JX-178,JY],[JX+178,JY-12,JX+204,JY]], lunak:true },
  { id:'pisang3', img:'banana_cluster', x:1640, y:480, w:230, col:[[1616,462,1664,480]], balik:-1 },
  { id:'pagar3', img:'bamboo_fence', x:1900, y:468, w:210, col:[[1800,455,2000,468]] },
  { id:'pagar4', img:'bamboo_fence', x:2115, y:468, w:210, col:[[2015,455,2215,468]] },
  { id:'pisang2', img:'banana_cluster', x:2330, y:482, w:240, col:[[2305,464,2355,482]] },
  { id:'petiKanan', img:'hiding_crate_closed', x:2260, y:800, w:120, col:[[2204,770,2316,800]], peti:true },
  { id:'pot3', img:'plant_pot_flowering', x:1990, y:640, w:64, col:[[1968,626,2012,640]] },
  { id:'bangkuKanan', img:'bench', x:2640, y:548, w:150, col:[[2572,523,2708,548]], balik:-1 },
  { id:'rumahKanan', img:'house_right', x:2960, y:498, w:450, col:[[2753,430,3167,498]] },
  { id:'pot4', img:'plant_pot_flowering', x:2800, y:536, w:60, col:[[2779,522,2821,536]] },
  { id:'batangKanan', img:'tree_trunk', x:3170, y:760, w:300, col:[[3113,728,3227,760]], balik:-1 },
];
const KANOPI = [[215, 250, 1], [3130, 250, -1]];
// tempat sembunyi: cek = titik berdiri untuk memeriksa; umpet = kaki teman; klip = bagian teman yang boleh terlihat (mode santai)
const TEMPAT = [
  { id:'pohonKiri', nama:'pohon kiri', benda:'batangKiri', cek:[268,778], umpet:[118,756], klip:[78,560,143,760], arah:'dekat pohon besar di kiri' },
  { id:'bangkuKiri', nama:'bangku kiri', benda:'bangkuKiri', cek:[590,582], umpet:[590,541], klip:[520,436,660,545], arah:'dekat bangku di rumah kiri' },
  { id:'pagarKiri', nama:'pagar kiri', benda:'pagar2', cek:[905,502], umpet:[905,464], klip:[805,340,1005,468], arah:'dekat pagar bambu di kiri' },
  { id:'sumur', nama:'sumur', benda:'sumur', cek:[850,636], umpet:[850,592], klip:[782,496,918,600], arah:'dekat tempat mengambil air' },
  { id:'petiKiri', nama:'peti kiri', benda:'petiKiri', cek:[520,854], umpet:[546,814], klip:[462,742,586,820], arah:'dekat peti kayu di kiri' },
  { id:'jemuran', nama:'jemuran', benda:'jemurB', cek:[JX,JY+38], umpet:[JX+25,JY-6], klip:[JX-160,JY-246,JX+160,JY], arah:'dekat jemuran' },
  { id:'pagarKanan', nama:'pagar kanan', benda:'pagar4', cek:[2115,502], umpet:[2115,464], klip:[2015,340,2215,468], arah:'dekat pagar bambu di kanan' },
  { id:'petiKanan', nama:'peti kanan', benda:'petiKanan', cek:[2260,834], umpet:[2234,794], klip:[2194,722,2318,800], arah:'dekat peti kayu di kanan' },
  { id:'bangkuKanan', nama:'bangku kanan', benda:'bangkuKanan', cek:[2640,585], umpet:[2640,544], klip:[2570,439,2710,548], arah:'dekat bangku di rumah kanan' },
  { id:'pohonKanan', nama:'pohon kanan', benda:'batangKanan', cek:[3077,778], umpet:[3227,756], klip:[3202,560,3267,760], arah:'dekat pohon besar di kanan' },
];
const bendaId = id => BENDA.find(b => b.id === id), tempatId = id => TEMPAT.find(t => t.id === id);
const skala = y => 0.60 + 0.40 * (y - ATAS) / (BAWAH - ATAS);
const TINGGI = 215;
const PRESET = { mudah:{ n:2, dtk:12 }, normal:{ n:3, dtk:10 }, tantangan:{ n:4, dtk:8 } };

function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- keadaan ---------- */
const S = { siap:false, main:false, jeda:true, mode:'santai', preset:'normal', bebas:false, fase:'cari', benih:0, acak:null,
  p:{x:1100,y:820,hadap:1,jarak:0,gerak:false,vx:0,vy:0}, cam:0, teman:[], kucing:null, dekat:null, bantuan:0, cekKosong:0, t:0, goyang:{}, bisu:false,
  target:0, salah:0, tepat:0, intip:0, tAmati:0, tIntip:0, tGeli:0, main0:0 };
const TEMAN_IMG = ['04_girl_pigtails_pink','03_boy_brick_red','02_girl_hijab_lavender','05_boy_curly_blue','06_girl_hijab_navy','07_boy_buzzcut_mustard','08_girl_bob_plum'];
const TEMAN_NAMA = ['Rani','Bimo','Sari','Dodi','Aisyah','Tegar','Lala'];

function rondeBaru(benih) {
  S.benih = benih || (Date.now() % 1000000); S.acak = mulberry(S.benih);
  const n = S.mode === 'ingat' ? PRESET[S.preset].n : 3;
  const urut = TEMPAT.map((_, i) => i); for (let i = urut.length - 1; i > 0; i--) { const j = Math.floor(S.acak() * (i + 1)); [urut[i], urut[j]] = [urut[j], urut[i]]; }
  const siapa = Math.floor(S.acak() * TEMAN_IMG.length);
  S.teman = []; for (let k = 0; k < n; k++) { const tp = TEMPAT[urut[k]], i = (siapa + k) % TEMAN_IMG.length;
    S.teman.push({ img:TEMAN_IMG[i], nama:TEMAN_NAMA[i], tempat:tp.id, x:tp.umpet[0], y:tp.umpet[1], ketemu:false, anim:0, tx:0, ty:0, bantu:0 }); }
  Object.assign(S.p, { x:1100, y:820, hadap:1, jarak:0, gerak:false, vx:0, vy:0 }); S.cam = Math.max(0, Math.min(WD - VW, S.p.x - VW / 2));
  S.kucing = null; S.bantuan = 0; S.cekKosong = 0; S.goyang = {}; S.tanda = null; S.t = 0; S.tGeli = 0; S.main0 = 0;
  S.target = 0; S.salah = 0; S.tepat = 0; S.intip = 0; S.salahTotal = 0;
  for (const b of BENDA) if (b.peti) b.img = 'hiding_crate_closed';
  $('lMenang').hidden = true; $('bIntip').hidden = true; document.body.classList.toggle('ingat', S.mode === 'ingat');
  if (S.mode === 'ingat') { fase('amati'); S.tAmati = PRESET[S.preset].dtk; }
  else { fase('cari'); $('misi').textContent = 'Temukan ' + n + ' teman'; pesan('Teman sudah bersembunyi. Yuk cari!', 3200); }
  perbaruiHitung(); window.__pu = S;
}
function fase(f) { S.fase = f; const am = f === 'amati' || f === 'intip'; document.body.classList.toggle('amati', am); $('amati').hidden = !am; $('bHafal').hidden = f !== 'amati'; lepasSemua();
  if (f === 'cari' && S.mode === 'ingat') misiIngat(); if (f === 'amati') $('misi').textContent = 'Amati dan ingat'; }
function misiIngat() { const tm = S.teman[S.target]; if (tm) { $('misi').textContent = 'Temukan ' + tm.nama; pesan('Sekarang cari ' + tm.nama + '. Di mana tadi tempatnya?', 3400); } }
function perbaruiHitung(){ $('hitung').textContent = S.teman.filter(t => t.ketemu).length + ' / ' + S.teman.length; }

/* ---------- suara ---------- */
let ac = null;
function bunyi(f, d = .12, tipe = 'sine', v = .12, f2) { if (S.bisu) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
  const o = ac.createOscillator(), ga = ac.createGain(), t = ac.currentTime; o.type = tipe; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  ga.gain.setValueAtTime(v, t); ga.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(ga).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} }
const nada = (...n) => n.forEach((f, i) => setTimeout(() => bunyi(f, .16, 'sine', .13), i * 110));

/* ---------- pesan ---------- */
let tPesan = 0;
function pesan(teks, ms = 2600) { const el = $('petunjuk'); el.textContent = teks; el.hidden = false; clearTimeout(tPesan); tPesan = setTimeout(() => el.hidden = true, ms); }

/* ---------- input ---------- */
const kunci = {};
addEventListener('keydown', e => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault(); kunci[e.key.toLowerCase()] = true; if ((e.key === ' ' || e.key.toLowerCase() === 'e') && !e.repeat) periksa(); if (e.key === 'Escape') jeda(!S.jeda); });
addEventListener('keyup', e => { kunci[e.key.toLowerCase()] = false; });
const joy = $('joy'), knob = $('knob'); let jid = null, jx = 0, jy = 0;
function joySet(e) { const r = joy.getBoundingClientRect(), R = r.width / 2; let dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  const mati = Math.hypot(dx, dy) < .14; jx = mati ? 0 : dx; jy = mati ? 0 : dy; knob.style.transform = `translate(${dx * R * .55}px,${dy * R * .55}px)`; }
function joyLepas() { jid = null; jx = jy = 0; knob.style.transform = ''; }
joy.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; joy.setPointerCapture(jid); joySet(e); });
joy.addEventListener('pointermove', e => { if (e.pointerId === jid) joySet(e); });
['pointerup','pointercancel','lostpointercapture'].forEach(n => joy.addEventListener(n, e => { if (e.pointerId === jid) joyLepas(); }));
$('periksa').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); periksa(); });
function lepasSemua() { joyLepas(); for (const k in kunci) kunci[k] = false; }
addEventListener('blur', () => { lepasSemua(); if (S.main) jeda(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { lepasSemua(); if (S.main) jeda(true); } });
document.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- tabrakan: lingkaran kaki vs kotak alas ---------- */
const RK = 15;
function nabrak(x, y) { if (x < 40 || x > WD - 40 || y < ATAS || y > BAWAH) return true;
  for (const b of BENDA) for (const c of b.col) { const nx = Math.max(c[0], Math.min(x, c[2])), ny = Math.max(c[1], Math.min(y, c[3])); if ((x - nx) ** 2 + (y - ny) ** 2 < RK * RK) return true; }
  return false; }

/* ---------- periksa ---------- */
function tempatDekat() { let best = null, bd = 78; for (const t of TEMPAT) { const d = Math.hypot(S.p.x - t.cek[0], S.p.y - t.cek[1]); if (d < bd) { bd = d; best = t; } } return best; }
function temukan(tm, tp) { tm.ketemu = true; tm.anim = S.t; tm.sx = tm.x; tm.sy = tm.y; tm.tx = tp.cek[0] + 46; tm.ty = tp.cek[1] + 6; nada(660, 880, 1175); perbaruiHitung(); }
function periksa() { if (!S.main || S.jeda || S.fase !== 'cari') return; const tp = S.dekat; if (!tp) { bunyi(180, .08, 'triangle', .06); pesan('Dekati dulu tempat yang mau diperiksa.', 1800); return; }
  S.goyang[tp.benda] = S.t; const diSini = S.teman.find(t => t.tempat === tp.id && !t.ketemu), semua = () => S.teman.every(t => t.ketemu);
  if (S.mode === 'ingat') { const tm = S.teman[S.target]; if (!tm) return;
    if (diSini === tm) { temukan(tm, tp); if (S.salah === 0) S.tepat++; S.salah = 0; $('bIntip').hidden = true; S.target++;
      pesan('Tepat! ' + tm.nama + ' memang di ' + tp.nama + '.', 2200); if (semua()) setTimeout(menang, 2200); else setTimeout(() => { if (S.fase === 'cari') misiIngat(); }, 2300); }
    else { S.salah++; S.salahTotal++; bunyi(300, .14, 'triangle', .08, 180); pesan('Belum tepat. Coba ingat tempat ' + tm.nama + '.', 2600); if (S.salah >= 2) $('bIntip').hidden = false; }
    return; }
  if (diSini) { temukan(diSini, tp); const sisa = S.teman.filter(t => !t.ketemu).length; pesan('Ketemu! ' + diSini.nama + ' sembunyi di ' + tp.nama + '.' + (sisa ? ' Tinggal ' + sisa + ' teman lagi.' : ''), 2800); if (semua()) setTimeout(menang, 2900); return; }
  S.cekKosong++; bunyi(300, .14, 'triangle', .08, 180); const b = bendaId(tp.benda);
  if (b.peti && !S.kucing) { b.img = 'hiding_crate_open'; S.kucing = { x:tp.cek[0] - 70, y:tp.cek[1] + 4, t:S.t }; bunyi(900, .25, 'sawtooth', .05, 500); pesan('Eh, isinya kucing! Bukan di sini.', 2400); }
  else pesan(['Kosong. Cuma angin lewat.','Tidak ada siapa-siapa di sini.','Hmm, bukan di sini.'][S.cekKosong % 3], 2000); }

$('bBantu').onclick = () => { if (!S.main || S.jeda || S.mode !== 'santai') return; const sisa = S.teman.filter(t => !t.ketemu); if (!sisa.length) return;
  const jarak = t => { const c = tempatId(t.tempat).cek; return Math.hypot(S.p.x - c[0], S.p.y - c[1]); };
  const tm = sisa.sort((a, b) => b.bantu - a.bantu || jarak(a) - jarak(b))[0], tp = tempatId(tm.tempat); tm.bantu++; S.bantuan++;
  if (tm.bantu === 1) pesan('Petunjuk: perhatikan benda yang bergoyang sendiri.', 3600);
  else if (tm.bantu === 2) pesan('Petunjuk: ada yang sembunyi di sebelah ' + (tp.cek[0] < S.p.x ? 'kiri' : 'kanan') + 'mu.', 3600);
  else { pesan('Petunjuk: cari ' + tp.arah + '.', 4200); S.tanda = { tp, t:S.t }; } bunyi(520, .1); };
$('bIntip').onclick = () => { if (S.fase !== 'cari' || S.jeda) return; S.intip++; S.tIntip = 3; fase('intip'); bunyi(520, .1); };
$('bHafal').onclick = () => { if (S.fase === 'amati' && !S.jeda) { fase('cari'); bunyi(520, .1); } };
$('bSuara').onclick = () => { S.bisu = !S.bisu; $('gel').style.display = S.bisu ? 'none' : ''; $('bSuara').style.opacity = S.bisu ? .55 : 1; if (!S.bisu) bunyi(520, .1); };
function jeda(v) { if (!S.main) return; S.jeda = v; lepasSemua(); $('lJeda').hidden = !v; $('benih').textContent = 'Kode ronde: ' + S.benih; last = 0; }
$('bJeda').onclick = () => jeda(true); $('bLanjut').onclick = () => jeda(false);
function mulai(mode) { S.mode = mode; S.bebas = $('cBebas').checked; S.main = true; rondeBaru(+new URLSearchParams(location.search).get('benih') || 0); S.jeda = false; $('lMuat').hidden = true; $('lJeda').hidden = true; last = 0; bunyi(520, .1); }
function keMenu() { S.main = false; S.jeda = true; document.body.classList.remove('amati'); $('amati').hidden = true; $('bIntip').hidden = true; $('lJeda').hidden = true; $('lMenang').hidden = true; $('lMuat').hidden = false; }
$('bSantai').onclick = () => mulai('santai'); $('bIngat').onclick = () => mulai('ingat');
document.querySelectorAll('#preset button').forEach(b => b.onclick = () => { S.preset = b.dataset.p; document.querySelectorAll('#preset button').forEach(x => x.classList.toggle('pilih', x === b)); });
$('bBaru').onclick = $('bLagi').onclick = () => { rondeBaru(); S.jeda = false; $('lJeda').hidden = true; last = 0; };
$('bMode1').onclick = $('bMode2').onclick = keMenu;
$('bPaksa').onclick = () => document.body.classList.add('paksa');
function menang() { if (!S.main) return; S.jeda = true; const n = S.teman.length;
  $('hasil').textContent = S.mode === 'ingat'
    ? n + ' teman ditemukan. Tepat pada pemeriksaan pertama: ' + S.tepat + ' dari ' + n + '. Intip lagi dipakai ' + S.intip + ' kali.'
    : n + ' teman ditemukan dalam ' + Math.round(S.main0) + ' detik' + (S.bantuan ? ', memakai ' + S.bantuan + ' petunjuk.' : ', tanpa petunjuk.');
  $('lMenang').hidden = false; bunyi(784, .3, 'sine', .12); }

/* ---------- langkah ---------- */
let last = 0, tLangkah = 0;
function langkah(dt) {
  S.t += dt; const p = S.p;
  if (S.fase === 'amati') { if (!S.bebas) { S.tAmati -= dt; if (S.tAmati <= 0) fase('cari'); } $('amatiTeks').textContent = 'Ingat tempat mereka' + (S.bebas ? '' : ' · ' + Math.max(0, Math.ceil(S.tAmati)) + ' detik'); return; }
  if (S.fase === 'intip') { S.tIntip -= dt; $('amatiTeks').textContent = 'Intip tempat ' + S.teman[S.target].nama; if (S.tIntip <= 0) fase('cari'); return; }
  S.main0 += dt; let dx = jx, dy = jy;
  if (kunci['arrowleft'] || kunci['a']) dx -= 1; if (kunci['arrowright'] || kunci['d']) dx += 1; if (kunci['arrowup'] || kunci['w']) dy -= 1; if (kunci['arrowdown'] || kunci['s']) dy += 1;
  const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  // kecepatan dihaluskan supaya mulai dan berhenti tidak kaku
  const v = 300 * skala(p.y), k = Math.min(1, dt * (m > .05 ? 9 : 13)); p.vx += (dx * v - p.vx) * k; p.vy += (dy * v * .74 - p.vy) * k;
  const sx = p.vx * dt, sy = p.vy * dt, laju = Math.hypot(p.vx, p.vy); p.gerak = laju > 24;
  if (laju > 1) { let gx = false, gy = false; if (!nabrak(p.x + sx, p.y)) { p.x += sx; gx = true; } else p.vx = 0; if (!nabrak(p.x, p.y + sy)) { p.y += sy; gy = true; } else p.vy = 0;
    if (Math.abs(p.vx) > 30) p.hadap = p.vx > 0 ? 1 : -1; if (gx || gy) p.jarak += Math.hypot(gx ? sx : 0, gy ? sy : 0) / skala(p.y);
    if (p.gerak && S.t - tLangkah > .29) { tLangkah = S.t; bunyi(110 + Math.random() * 30, .05, 'triangle', .035); } }
  const camT = Math.max(0, Math.min(WD - VW, p.x + p.vx * .45 - VW / 2)); S.cam += (camT - S.cam) * Math.min(1, dt * 4.5);
  S.dekat = tempatDekat();
  if (S.mode === 'santai' && S.t - S.tGeli > 8) { S.tGeli = S.t; const sisa = S.teman.filter(t => !t.ketemu); if (sisa.length) { const tm = sisa[Math.floor(Math.random() * sisa.length)], tp = tempatId(tm.tempat);
    if (Math.hypot(p.x - tp.cek[0], p.y - tp.cek[1]) < 520) { S.goyang[tp.benda] = S.t; nada(950, 1100, 1000); } } }
  for (const t of S.teman) { if (!t.ketemu) continue; if (!t.jalan && S.t - t.anim > 1.5) { t.jalan = S.t; t.sx = t.tx; t.sy = t.ty; const i = S.teman.filter(o => o.jalan).length; t.tx = S.p.x < WD / 2 ? 960 + i * 75 : 2360 + i * 75; t.ty = 690; }
    const awal = t.jalan || t.anim, lama = t.jalan ? 1.4 : .45, q = Math.min(1, (S.t - awal) / lama), e = q * q * (3 - 2 * q); t.x = t.sx + (t.tx - t.sx) * e; t.y = t.sy + (t.ty - t.sy) * e; }
}

/* ---------- gambar ---------- */
function gbrKaki(img, x, y, w, alpha = 1, balik = 1, sx = 0, sw = 0, lompat = 0, miring = 0, regang = 1) { const im = A[img]; if (!im) return; const fw = sw || im.width, h = w * im.height / fw;
  g.save(); g.globalAlpha = alpha; g.translate(x, y - lompat); if (miring) g.rotate(miring); g.scale(balik, regang); g.drawImage(im, sx, 0, fw, im.height, -w / 2, -h, w, h); g.restore(); return h; }
function bayang(x, y, r) { g.save(); g.fillStyle = 'rgba(40,25,5,.28)'; g.beginPath(); g.ellipse(x, y, r, r * .32, 0, 0, 7); g.fill(); g.restore(); }
function tinggiBenda(b) { const im = A[b.img]; return b.w * im.height / im.width; }
function latar() { for (const n of ['village_ground','village_backdrop']) { g.drawImage(A[n], 0, 0, VW, H); g.save(); g.translate(WD, 0); g.scale(-1, 1); g.drawImage(A[n], 0, 0, VW, H); g.restore(); } }
function papanNama(x, y, teks) { g.save(); g.font = '700 44px system-ui,sans-serif'; const w = g.measureText(teks).width + 44; x = Math.max(w / 2 + 10, Math.min(VW - w / 2 - 10, x)); g.fillStyle = '#fff6df'; g.strokeStyle = '#2f6f6a'; g.lineWidth = 5; g.beginPath(); g.roundRect(x - w / 2, y - 62, w, 62, 22); g.fill(); g.stroke(); g.fillStyle = '#3b2a14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, x, y - 30); g.restore(); }

function gambar() {
  const ringkas = S.fase === 'amati' || S.fase === 'intip', ingat = S.mode === 'ingat';
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#31401f'; g.fillRect(0, 0, VW, H);
  // tampilan ringkas: seluruh kampung terlihat sekaligus, tanpa perjalanan kamera
  if (ringkas) g.setTransform(.5, 0, 0, .5, 0, H * .25); else g.setTransform(1, 0, 0, 1, -Math.round(S.cam), 0);
  latar();
  const p = S.p, sp = skala(p.y), hp = TINGGI * sp, daftar = [], jb = bendaId('jemurB');
  for (const b of BENDA) daftar.push({ y:b.y, b }); daftar.push({ y:jb.y + 1, kain:true });
  for (const t of S.teman) { if (!t.ketemu && (ringkas || ingat)) continue; daftar.push({ y:t.ketemu ? t.y : bendaId(tempatId(t.tempat).benda).y - 0.5, t }); }
  if (S.kucing) daftar.push({ y:S.kucing.y, kucing:true });
  if (!ringkas) daftar.push({ y:p.y, p:true }); daftar.sort((a, b) => a.y - b.y);
  for (const d of daftar) {
    if (d.b) { const b = d.b, h = tinggiBenda(b); let al = 1;
      if (!ringkas && p.y < b.y && p.x > b.x - b.w * .42 && p.x < b.x + b.w * .42 && p.y > b.y - h * .9 && h > 120) al = .55;
      const gy = S.goyang[b.id], mir = gy != null && S.t - gy < .5 ? Math.sin((S.t - gy) * 40) * .018 * (1 - (S.t - gy) / .5) : 0;
      if (!b.lunak && !b.id.startsWith('batang')) bayang(b.x, b.y - 2, b.w * .42);
      gbrKaki(b.img, b.x, b.y, b.w, al, b.balik || 1, 0, 0, 0, mir); }
    else if (d.kain) { const tutup = !ringkas && p.y < jb.y && Math.abs(p.x - jb.x) < 170 && p.y > jb.y - 120; const gy = S.goyang.jemurB, mir = gy != null && S.t - gy < .6 ? Math.sin((S.t - gy) * 30) * .03 * (1 - (S.t - gy) / .6) : Math.sin(S.t * 1.3) * .006;
      const im = A.clothesline_front, w = 330, h = w * im.height / im.width; g.save(); g.globalAlpha = tutup ? .55 : 1; g.translate(jb.x, jb.y - 232); g.rotate(mir); g.drawImage(im, -w / 2, 0, w, h); g.restore(); }
    else if (d.t) { const t = d.t, s = skala(t.y), w = TINGGI * s * A[t.img].width / A[t.img].height; let lom = 0;
      if (!t.ketemu) { const k = tempatId(t.tempat).klip; g.save(); g.beginPath(); g.rect(k[0], k[1], k[2] - k[0], k[3] - k[1]); g.clip(); gbrKaki(t.img, t.x, t.y, w); g.restore(); }
      else { const k = S.t - t.anim; lom = k < .9 ? Math.abs(Math.sin(k * 7)) * 26 * s * (1 - k / .9) : 0; bayang(t.x, t.y, 30 * s); gbrKaki(t.img, t.x, t.y, w, 1, t.tx < t.x - 4 ? -1 : 1, 0, 0, lom, 0, 1 + Math.sin(S.t * 2.2 + t.tx) * .012); } }
    else if (d.kucing) { const k = S.kucing, s = skala(k.y), up = Math.min(1, (S.t - k.t) / .3); bayang(k.x, k.y, 22 * s); gbrKaki('small_cat', k.x, k.y, 70 * s, up, 1, 0, 0, (1 - up) * -20); }
    else if (d.p) { bayang(p.x, p.y, 34 * sp); g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y, 44 * sp, 15 * sp, 0, 0, 7); g.stroke(); g.restore();
      if (p.gerak) { const im = A.player_walk, fw = im.width / 6, f = Math.floor(p.jarak / 24) % 6; gbrKaki('player_walk', p.x, p.y, hp * fw / im.height, 1, p.hadap, f * fw, fw, Math.abs(Math.sin(p.jarak / 24 * Math.PI)) * 3 * sp); }
      else gbrKaki('01_boy_teal', p.x, p.y, hp * A['01_boy_teal'].width / A['01_boy_teal'].height, 1, p.hadap, 0, 0, 0, 0, 1 + Math.sin(S.t * 2.4) * .012); }
  }
  for (const [kx, ky, kb] of KANOPI) { g.save(); g.translate(kx, ky); g.rotate(Math.sin(S.t * .9 + kx) * .008); g.scale(kb, 1); g.globalAlpha = !ringkas && p.y < 520 && Math.abs(p.x - kx) < 330 ? .6 : 1; g.drawImage(A.tree_canopy, -360, -190, 700, 700 * A.tree_canopy.height / A.tree_canopy.width); g.restore(); }
  const lab = $('label');
  if (ringkas) { // teman digambar besar di ruang layar supaya terbaca di HP, tepat di atas tempatnya
    g.setTransform(1, 0, 0, 1, 0, 0);
    const siapa = (S.fase === 'intip' ? [S.teman[S.target]] : S.teman.filter(t => !t.ketemu)).filter(Boolean).sort((a, b) => tempatId(a.tempat).cek[0] - tempatId(b.tempat).cek[0]); let xl = -999, naik = 0;
    for (const t of siapa) { const c = tempatId(t.tempat).cek, x = c[0] * .5, y = Math.min(H * .25 + c[1] * .5 + 70, H * .75 + 40), tg = 250, w = tg * A[t.img].width / A[t.img].height;
      g.save(); g.strokeStyle = 'rgba(255,236,150,.95)'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, H * .25 + c[1] * .5, 40, 14, 0, 0, 7); g.stroke(); g.restore();
      bayang(x, y, 50); gbrKaki(t.img, x, y, w, 1, 1, 0, 0, Math.abs(Math.sin(S.t * 3 + c[0])) * 8); naik = x - xl < 330 ? (naik ? 0 : 72) : 0; xl = x; papanNama(x, y - tg - 8 - naik, t.nama + ' · ' + tempatId(t.tempat).nama); }
    lab.hidden = true; $('periksa').classList.remove('siap'); return; }
  if (S.dekat && S.main && !S.jeda) { const b = bendaId(S.dekat.benda), k = (Math.sin(S.t * 6) + 1) / 2;
    g.save(); g.translate(b.x, b.y - tinggiBenda(b) * .55); g.fillStyle = `rgba(255,236,150,${.55 + k * .4})`; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(3, -3, 20 + k * 8, 0); g.quadraticCurveTo(3, 3, 0, 4); g.fill(); } g.restore();
    lab.hidden = false; lab.textContent = 'Periksa ' + S.dekat.nama; lab.style.left = Math.max(8, Math.min(92, (b.x - S.cam) / VW * 100)) + '%'; lab.style.top = Math.max(12, (b.y - tinggiBenda(b)) / H * 100 - 1) + '%'; $('periksa').classList.add('siap'); }
  else { lab.hidden = true; $('periksa').classList.remove('siap'); }
  if (S.tanda && S.t - S.tanda.t < 6 && S.teman.some(t => t.tempat === S.tanda.tp.id && !t.ketemu)) { const c = S.tanda.tp.cek, k = (S.t * 1.6) % 1; g.save(); g.strokeStyle = `rgba(255,220,90,${1 - k})`; g.lineWidth = 5; g.beginPath(); g.ellipse(c[0], c[1], 30 + k * 50, (30 + k * 50) * .34, 0, 0, 7); g.stroke(); g.restore(); }
  if (window.__debug) { g.save(); g.lineWidth = 2; g.strokeStyle = 'red'; for (const b of BENDA) for (const c of b.col) g.strokeRect(c[0], c[1], c[2] - c[0], c[3] - c[1]); g.strokeStyle = 'lime'; for (const t of TEMPAT) g.strokeRect(t.klip[0], t.klip[1], t.klip[2] - t.klip[0], t.klip[3] - t.klip[1]); g.strokeStyle = 'blue'; for (const t of TEMPAT) { g.beginPath(); g.arc(t.cek[0], t.cek[1], 8, 0, 7); g.stroke(); } g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A.foreground_foliage, 0, 0, VW, H);
}
function putar(ts) { requestAnimationFrame(putar); if (!S.siap) return; const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts; if (S.main && !S.jeda) langkah(dt); gambar(); }

/* ---------- mulai ---------- */
async function awal() { const gagal = await muat(); if (gagal) { $('muatTeks').textContent = gagal + ' gambar gagal dimuat. Periksa koneksi, lalu coba lagi.'; $('bUlangMuat').hidden = false; return; }
  $('muatTeks').textContent = 'Pilih cara main:'; $('menu').hidden = false; rondeBaru(1); S.siap = true; fase('cari'); $('petunjuk').hidden = true; }
$('bUlangMuat').onclick = awal;
window.__paksa = (id, i = 0) => { const tp = tempatId(id), t = S.teman[i]; if (S.teman.some(o => o !== t && o.tempat === id)) return; t.tempat = id; t.x = tp.umpet[0]; t.y = tp.umpet[1]; t.ketemu = false; };
window.__nabrak = nabrak; window.__langkah = langkah; window.__gambar = gambar; window.__TEMPAT = TEMPAT;
awal(); requestAnimationFrame(putar);
})();
