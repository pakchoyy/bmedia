/* Petak Umpet Kampung Ceria — mode Santai, 3 teman (prototipe: animasi jalan baru satu arah). Dunia 1672x941, titik pijak di kaki. */
(() => {
'use strict';
const W = 1672, H = 941, ATAS = 458, BAWAH = 926;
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
    im.onload = () => { A[n] = im; if (!--sisa) res(gagal); $('muatTeks').textContent = 'Memuat gambar… ' + (NAMA.length - sisa) + '/' + NAMA.length; };
    im.onerror = () => { gagal++; if (!--sisa) res(gagal); };
    im.src = 'assets/' + n + '.webp';
  }));
}

/* ---------- dunia ---------- */
// benda: gambar, kaki (x,y), lebar gambar di dunia; col = alas padat [x1,y1,x2,y2]
const BENDA = [
  { id:'rumahKiri', img:'house_left', x:330, y:505, w:470, col:[[112,440,548,505]] },
  { id:'rumahKanan', img:'house_right', x:1385, y:498, w:450, col:[[1178,430,1592,498]] },
  { id:'pagar1', img:'bamboo_fence', x:690, y:468, w:210, col:[[590,455,790,468]] },
  { id:'pagar2', img:'bamboo_fence', x:905, y:468, w:210, col:[[805,455,1005,468]] },
  { id:'pisang', img:'banana_cluster', x:1035, y:482, w:240, col:[[1010,464,1060,482]] },
  { id:'bangku', img:'bench', x:590, y:545, w:150, col:[[522,520,658,545]] },
  { id:'pot1', img:'plant_pot_flowering', x:470, y:540, w:62, col:[[448,526,492,540]] },
  { id:'pot2', img:'plant_pot_flowering', x:1165, y:522, w:58, col:[[1145,509,1185,522]] },
  { id:'sumur', img:'well_closed', x:850, y:600, w:150, col:[[782,556,918,600]] },
  { id:'batang', img:'tree_trunk', x:175, y:760, w:300, col:[[118,728,232,760]] },
  { id:'peti', img:'hiding_crate_closed', x:520, y:820, w:120, col:[[464,790,576,820]] },
  { id:'jemurB', img:'clothesline_back', x:1310, y:726, w:430, col:[[1106,714,1132,726],[1488,714,1514,726]], lunak:true },
];
// tempat sembunyi: cek = titik berdiri untuk memeriksa, umpet = kaki teman saat sembunyi, intip = geser x agar sedikit terlihat
const TEMPAT = [
  { id:'pohon', nama:'pohon besar', benda:'batang', cek:[268,778], umpet:[152,756], klip:[90,560,186,760], arah:'dekat pohon besar' },
  { id:'jemuran', nama:'jemuran', benda:'jemurB', cek:[1310,764], umpet:[1335,722], klip:[1150,480,1470,726], arah:'dekat jemuran' },
  { id:'sumur', nama:'sumur', benda:'sumur', cek:[850,636], umpet:[850,592], klip:[782,484,918,600], arah:'dekat tempat mengambil air' },
  { id:'peti', nama:'peti kayu', benda:'peti', cek:[520,854], umpet:[548,814], klip:[462,736,590,820], arah:'dekat peti kayu' },
  { id:'pagar', nama:'pagar bambu', benda:'pagar2', cek:[905,502], umpet:[905,464], klip:[805,318,1005,468], arah:'dekat pagar bambu' },
  { id:'bangku', nama:'bangku', benda:'bangku', cek:[590,582], umpet:[590,541], klip:[520,418,660,545], arah:'dekat bangku teras' },
];
const KUMPUL = [1000, 660];
const skala = y => 0.60 + 0.40 * (y - ATAS) / (BAWAH - ATAS);
const TINGGI = 215; // tinggi anak di skala 1

/* ---------- acak berbenih ---------- */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- keadaan ---------- */
const S = { main:false, jeda:true, benih:0, acak:null, p:{x:836,y:820,hadap:1,jarak:0,gerak:false}, teman:[], kosong:{}, kucing:null,
  dekat:null, bantuan:0, cekKosong:0, mulai:0, t:0, goyang:{}, bisu:false, vx:0, vy:0 };
const TEMAN_IMG = ['04_girl_pigtails_pink','03_boy_brick_red','02_girl_hijab_lavender','05_boy_curly_blue','06_girl_hijab_navy','07_boy_buzzcut_mustard','08_girl_bob_plum'];
const TEMAN_NAMA = ['Rani','Bimo','Sari','Dodi','Aisyah','Tegar','Lala'];
const JUMLAH = 3;

function rondeBaru(benih) {
  S.benih = benih || (Date.now() % 1000000); S.acak = mulberry(S.benih);
  const urut = TEMPAT.map((_, i) => i); for (let i = urut.length - 1; i > 0; i--) { const j = Math.floor(S.acak() * (i + 1)); [urut[i], urut[j]] = [urut[j], urut[i]]; }
  const siapa = Math.floor(S.acak() * TEMAN_IMG.length);
  S.teman = []; for (let k = 0; k < JUMLAH; k++) { const tp = TEMPAT[urut[k]], i = (siapa + k) % TEMAN_IMG.length;
    S.teman.push({ img:TEMAN_IMG[i], nama:TEMAN_NAMA[i], tempat:tp.id, x:tp.umpet[0], y:tp.umpet[1], ketemu:false, anim:0, tx:0, ty:0, bantu:0 }); }
  Object.assign(S.p, { x:836, y:820, hadap:1, jarak:0, gerak:false });
  S.tGeli = 0; S.kosong = {}; S.kucing = null; S.bantuan = 0; S.cekKosong = 0; S.goyang = {}; S.mulai = performance.now(); S.jedaTotal = 0;
  BENDA.find(b => b.id === 'peti').img = 'hiding_crate_closed';
  $('misi').textContent = 'Temukan ' + JUMLAH + ' teman'; perbaruiHitung(); pesan('Teman sudah bersembunyi. Yuk cari!', 3200);
  $('lMenang').hidden = true; window.__pu = S;
}
function perbaruiHitung(){ $('hitung').textContent = S.teman.filter(t => t.ketemu).length + ' / ' + S.teman.length; }

/* ---------- suara (efek pendek, mulai setelah sentuhan pertama) ---------- */
let ac = null;
function bunyi(f, d = .12, tipe = 'sine', v = .12, f2) { if (S.bisu) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
  const o = ac.createOscillator(), ga = ac.createGain(), t = ac.currentTime; o.type = tipe; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  ga.gain.setValueAtTime(v, t); ga.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(ga).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} }

/* ---------- pesan ---------- */
let tPesan = 0;
function pesan(teks, ms = 2600) { const el = $('petunjuk'); el.textContent = teks; el.hidden = false; clearTimeout(tPesan); tPesan = setTimeout(() => el.hidden = true, ms); }

/* ---------- input ---------- */
const kunci = {};
addEventListener('keydown', e => { if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault(); kunci[e.key.toLowerCase()] = true; if ((e.key === ' ' || e.key.toLowerCase() === 'e') && !e.repeat) periksa(); if (e.key === 'Escape') jeda(!S.jeda); });
addEventListener('keyup', e => { kunci[e.key.toLowerCase()] = false; });
const joy = $('joy'), knob = $('knob'); let jid = null, jx = 0, jy = 0;
function joySet(e) { const r = joy.getBoundingClientRect(), R = r.width / 2; let dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  jx = Math.abs(dx) < .12 && Math.abs(dy) < .12 ? 0 : dx; jy = Math.abs(dx) < .12 && Math.abs(dy) < .12 ? 0 : dy; knob.style.transform = `translate(${dx * R * .55}px,${dy * R * .55}px)`; }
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
function nabrak(x, y) { if (x < 40 || x > W - 40 || y < ATAS || y > BAWAH) return true;
  for (const b of BENDA) for (const c of b.col) { const nx = Math.max(c[0], Math.min(x, c[2])), ny = Math.max(c[1], Math.min(y, c[3])); if ((x - nx) ** 2 + (y - ny) ** 2 < RK * RK) return true; }
  return false; }

/* ---------- periksa ---------- */
function tempatDekat() { let best = null, bd = 78; for (const t of TEMPAT) { const d = Math.hypot(S.p.x - t.cek[0], S.p.y - t.cek[1]); if (d < bd) { bd = d; best = t; } } return best; }
function periksa() { if (!S.main || S.jeda) return; const tp = S.dekat; if (!tp) { bunyi(180, .08, 'triangle', .06); pesan('Dekati dulu tempat yang mau diperiksa.', 1800); return; }
  S.goyang[tp.benda] = S.t; const tm = S.teman.find(t => t.tempat === tp.id && !t.ketemu);
  if (tm) { tm.ketemu = true; tm.anim = S.t; tm.sx = tm.x; tm.sy = tm.y; tm.tx = tp.cek[0] + 46; tm.ty = tp.cek[1] + 6; bunyi(660, .12, 'sine', .14); setTimeout(() => bunyi(880, .18, 'sine', .14), 110); setTimeout(() => bunyi(1175, .25, 'sine', .12), 230);
    const sisa = S.teman.filter(t => !t.ketemu).length; pesan('Ketemu! ' + tm.nama + ' sembunyi di ' + tp.nama + '.' + (sisa ? ' Tinggal ' + sisa + ' teman lagi.' : ''), 2800); perbaruiHitung();
    const i = S.teman.filter(t => t.ketemu).length; setTimeout(() => { tm.jalan = S.t; tm.sx = tm.tx; tm.sy = tm.ty; tm.tx = KUMPUL[0] - 150 + i * 75; tm.ty = KUMPUL[1]; }, 1500);
    if (S.teman.every(t => t.ketemu)) setTimeout(menang, 2900); return; }
  S.cekKosong++; bunyi(300, .14, 'triangle', .08, 180);
  if (tp.id === 'peti' && !S.kucing) { BENDA.find(b => b.id === 'peti').img = 'hiding_crate_open'; S.kucing = { x:tp.cek[0] - 70, y:tp.cek[1] + 4, t:S.t }; bunyi(900, .25, 'sawtooth', .05, 500); pesan('Eh, isinya kucing! Bukan di sini.', 2400); }
  else pesan(['Kosong. Cuma angin lewat.','Tidak ada siapa-siapa di sini.','Hmm, bukan di sini.'][S.cekKosong % 3], 2000); }

$('bBantu').onclick = () => { if (!S.main || S.jeda) return; const sisa = S.teman.filter(t => !t.ketemu); if (!sisa.length) return;
  // bantu teman yang paling dekat dulu; tiap teman punya tahap petunjuknya sendiri
  const jarak = t => { const c = TEMPAT.find(x => x.id === t.tempat).cek; return Math.hypot(S.p.x - c[0], S.p.y - c[1]); };
  const tm = sisa.sort((a, b) => b.bantu - a.bantu || jarak(a) - jarak(b))[0], tp = TEMPAT.find(t => t.id === tm.tempat); tm.bantu++; S.bantuan++;
  if (tm.bantu === 1) pesan('Petunjuk: perhatikan ujung baju atau sepatu yang sedikit terlihat.', 3600);
  else if (tm.bantu === 2) pesan('Petunjuk: ada yang sembunyi di sisi ' + (tp.cek[0] < 560 ? 'kiri' : tp.cek[0] > 1100 ? 'kanan' : 'tengah') + ' halaman.', 3600);
  else { pesan('Petunjuk: cari ' + tp.arah + '.', 4200); S.tanda = { tp, t:S.t }; } bunyi(520, .1); };
$('bSuara').onclick = () => { S.bisu = !S.bisu; $('gel').style.display = S.bisu ? 'none' : ''; $('bSuara').style.opacity = S.bisu ? .55 : 1; if (!S.bisu) bunyi(520, .1); };
function jeda(v) { if (!S.main) return; if (v && !S.jeda) S.tJeda = performance.now(); if (!v && S.jeda && S.tJeda) S.jedaTotal += performance.now() - S.tJeda; S.jeda = v; lepasSemua(); $('lJeda').hidden = !v; $('benih').textContent = 'Kode ronde: ' + S.benih; last = 0; }
$('bJeda').onclick = () => jeda(true); $('bLanjut').onclick = () => jeda(false);
$('bBaru').onclick = () => { rondeBaru(); S.jeda = false; $('lJeda').hidden = true; last = 0; };
$('bLagi').onclick = () => { rondeBaru(); S.jeda = false; last = 0; };
$('bPaksa').onclick = () => document.body.classList.add('paksa');
function menang() { S.jeda = true; const d = Math.round((performance.now() - S.mulai - S.jedaTotal) / 1000);
  $('hasil').textContent = S.teman.length + ' teman ditemukan dalam ' + d + ' detik' + (S.bantuan ? ', memakai ' + S.bantuan + ' petunjuk.' : ', tanpa petunjuk.'); $('lMenang').hidden = false; bunyi(784, .3, 'sine', .12); }

/* ---------- langkah ---------- */
let last = 0, tLangkah = 0;
function langkah(dt) {
  S.t += dt; let dx = jx, dy = jy;
  if (kunci['arrowleft'] || kunci['a']) dx -= 1; if (kunci['arrowright'] || kunci['d']) dx += 1; if (kunci['arrowup'] || kunci['w']) dy -= 1; if (kunci['arrowdown'] || kunci['s']) dy += 1;
  const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  const p = S.p, v = 250 * skala(p.y); p.gerak = m > .05;
  if (p.gerak) { const sx = dx * v * dt, sy = dy * v * .72 * dt; if (!nabrak(p.x + sx, p.y)) p.x += sx; if (!nabrak(p.x, p.y + sy)) p.y += sy; if (Math.abs(dx) > .1) p.hadap = dx > 0 ? 1 : -1; p.jarak += Math.hypot(sx, sy) / skala(p.y);
    if (S.t - tLangkah > .3) { tLangkah = S.t; bunyi(110 + Math.random() * 30, .05, 'triangle', .035); } }
  S.dekat = tempatDekat();
  // tanda lingkungan: sesekali tempat sembunyi bergoyang pelan dan terdengar cekikikan
  if (S.t - S.tGeli > 6.5) { S.tGeli = S.t; const sisa = S.teman.filter(t => !t.ketemu); if (sisa.length) { const tm = sisa[Math.floor(Math.random() * sisa.length)], tp = TEMPAT.find(x => x.id === tm.tempat);
    if (Math.hypot(p.x - tp.cek[0], p.y - tp.cek[1]) < 420) { S.goyang[tp.benda] = S.t; bunyi(950, .07, 'sine', .04); setTimeout(() => bunyi(1100, .07, 'sine', .04), 90); setTimeout(() => bunyi(1000, .09, 'sine', .04), 180); } } }
  for (const t of S.teman) { if (!t.ketemu) continue; const awal = t.jalan || t.anim, lama = t.jalan ? 1.4 : .45, k = Math.min(1, (S.t - awal) / lama), e = k * k * (3 - 2 * k); t.x = t.sx + (t.tx - t.sx) * e; t.y = t.sy + (t.ty - t.sy) * e; }
}

/* ---------- gambar ---------- */
function gbrKaki(img, x, y, w, alpha = 1, balik = 1, sx = 0, sw = 0, lompat = 0, miring = 0) { const im = A[img]; if (!im) return; const fw = sw || im.width, h = w * im.height / fw;
  g.save(); g.globalAlpha = alpha; g.translate(x, y - lompat); if (miring) g.rotate(miring); g.scale(balik, 1); g.drawImage(im, sx, 0, fw, im.height, -w / 2, -h, w, h); g.restore(); return h; }
function bayang(x, y, r) { g.save(); g.fillStyle = 'rgba(40,25,5,.28)'; g.beginPath(); g.ellipse(x, y, r, r * .32, 0, 0, 7); g.fill(); g.restore(); }
function tinggiBenda(b) { const im = A[b.img]; return b.w * im.height / im.width; }

function gambar() {
  g.clearRect(0, 0, W, H); g.drawImage(A.village_ground, 0, 0, W, H); g.drawImage(A.village_backdrop, 0, 0, W, H);
  const p = S.p, sp = skala(p.y), hp = TINGGI * sp, daftar = [];
  for (const b of BENDA) daftar.push({ y:b.y, b });
  // kain jemuran: di depan teman yang sembunyi, tapi ikut urutan kaki terhadap pemain
  const jb = BENDA.find(b => b.id === 'jemurB'); daftar.push({ y:jb.y + 1, kain:true });
  for (const t of S.teman) { const tb = BENDA.find(b => b.id === TEMPAT.find(x => x.id === t.tempat).benda); daftar.push({ y:t.ketemu ? t.y : tb.y - 0.5, t }); }
  if (S.kucing) daftar.push({ y:S.kucing.y, kucing:true });
  daftar.push({ y:p.y, p:true }); daftar.sort((a, b) => a.y - b.y);
  for (const d of daftar) {
    if (d.b) { const b = d.b, h = tinggiBenda(b); let al = 1;
      // pemain tertutup benda besar di depannya: benda jadi tembus sebagian
      if (p.y < b.y && p.x > b.x - b.w * .42 && p.x < b.x + b.w * .42 && p.y > b.y - h * .9 && h > 120) al = .55;
      const gy = S.goyang[b.id], mir = gy != null && S.t - gy < .5 ? Math.sin((S.t - gy) * 40) * .018 * (1 - (S.t - gy) / .5) : 0;
      if (!b.lunak && b.id !== 'batang') bayang(b.x, b.y - 2, b.w * .42);
      gbrKaki(b.img, b.x, b.y, b.w, al, 1, 0, 0, 0, mir); }
    else if (d.kain) { const tutup = p.y < jb.y && Math.abs(p.x - jb.x) < 170 && p.y > jb.y - 120; const gy = S.goyang.jemurB, mir = gy != null && S.t - gy < .6 ? Math.sin((S.t - gy) * 30) * .03 * (1 - (S.t - gy) / .6) : Math.sin(S.t * 1.3) * .006;
      const im = A.clothesline_front, w = 330, h = w * im.height / im.width; g.save(); g.globalAlpha = tutup ? .55 : 1; g.translate(jb.x, jb.y - 232); g.rotate(mir); g.drawImage(im, -w / 2, 0, w, h); g.restore(); }
    else if (d.t) { const t = d.t, s = skala(t.y), w = TINGGI * s * A[t.img].width / A[t.img].height; let lom = 0;
      if (t.ketemu) { const k = S.t - t.anim; lom = k < .9 ? Math.abs(Math.sin(k * 7)) * 26 * s * (1 - k / .9) : 0; bayang(t.x, t.y, 30 * s); }
      if (!t.ketemu) { const k = TEMPAT.find(x => x.id === t.tempat).klip; g.save(); g.beginPath(); g.rect(k[0], k[1], k[2] - k[0], k[3] - k[1]); g.clip(); gbrKaki(t.img, t.x, t.y, w); g.restore(); }
      else gbrKaki(t.img, t.x, t.y, w, 1, t.tx < t.x - 4 ? -1 : 1, 0, 0, lom); }
    else if (d.kucing) { const k = S.kucing, s = skala(k.y), up = Math.min(1, (S.t - k.t) / .3); bayang(k.x, k.y, 22 * s); gbrKaki('small_cat', k.x, k.y, 70 * s, up, 1, 0, 0, (1 - up) * -20); }
    else if (d.p) { bayang(p.x, p.y, 34 * sp); g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y, 44 * sp, 15 * sp, 0, 0, 7); g.stroke(); g.restore();
      if (p.gerak) { const im = A.player_walk, fw = im.width / 6, f = Math.floor(p.jarak / 26) % 6; gbrKaki('player_walk', p.x, p.y, hp * fw / im.height, 1, p.hadap, f * fw, fw); }
      else gbrKaki('01_boy_teal', p.x, p.y, hp * A['01_boy_teal'].width / A['01_boy_teal'].height, 1, p.hadap); }
  }
  // kanopi pohon dan daun depan selalu di atas
  const cg = Math.sin(S.t * .9) * .008; g.save(); g.translate(215, 250); g.rotate(cg); g.globalAlpha = p.y < 520 && p.x < 520 ? .6 : 1; g.drawImage(A.tree_canopy, -360, -190, 700, 700 * A.tree_canopy.height / A.tree_canopy.width); g.restore();
  g.drawImage(A.foreground_foliage, 0, 0, W, H);
  // kilau di tempat yang bisa diperiksa + tanda bantuan
  const lab = $('label');
  if (S.dekat && S.main && !S.jeda) { const c = S.dekat.cek, b = BENDA.find(x => x.id === S.dekat.benda), k = (Math.sin(S.t * 6) + 1) / 2;
    g.save(); g.translate(b.x, b.y - tinggiBenda(b) * .55); g.fillStyle = `rgba(255,236,150,${.55 + k * .4})`; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(3, -3, 20 + k * 8, 0); g.quadraticCurveTo(3, 3, 0, 4); g.fill(); } g.restore();
    lab.hidden = false; lab.textContent = 'Periksa ' + S.dekat.nama; lab.style.left = (b.x / W * 100) + '%'; lab.style.top = Math.max(12, (b.y - tinggiBenda(b)) / H * 100 - 1) + '%'; $('periksa').classList.add('siap'); }
  else { lab.hidden = true; $('periksa').classList.remove('siap'); }
  if (S.tanda && S.t - S.tanda.t < 6 && S.teman.some(t => t.tempat === S.tanda.tp.id && !t.ketemu)) { const c = S.tanda.tp.cek, k = (S.t * 1.6) % 1; g.save(); g.strokeStyle = `rgba(255,220,90,${1 - k})`; g.lineWidth = 5; g.beginPath(); g.ellipse(c[0], c[1], 30 + k * 50, (30 + k * 50) * .34, 0, 0, 7); g.stroke(); g.restore(); }
  if (window.__debug) { g.strokeStyle='lime'; for (const t of TEMPAT) g.strokeRect(t.klip[0],t.klip[1],t.klip[2]-t.klip[0],t.klip[3]-t.klip[1]); g.save(); g.strokeStyle = 'red'; g.lineWidth = 2; for (const b of BENDA) for (const c of b.col) g.strokeRect(c[0], c[1], c[2] - c[0], c[3] - c[1]); g.strokeStyle = 'blue'; for (const t of TEMPAT) { g.beginPath(); g.arc(t.cek[0], t.cek[1], 8, 0, 7); g.stroke(); } g.strokeRect(40, ATAS, W - 80, BAWAH - ATAS); g.restore(); }
}
function putar(ts) { requestAnimationFrame(putar); if (!S.main) return; const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts; if (!S.jeda) langkah(dt); gambar(); }

/* ---------- mulai ---------- */
async function awal() { const gagal = await muat(); if (gagal) { $('muatTeks').textContent = gagal + ' gambar gagal dimuat. Periksa koneksi, lalu coba lagi.'; $('bUlangMuat').hidden = false; return; }
  $('muatTeks').textContent = 'Gerak dengan tuas kiri. Dekati tempat sembunyi, lalu tekan Periksa.'; $('bMulai').hidden = false; S.main = true; S.jeda = true; rondeBaru(+new URLSearchParams(location.search).get('benih') || 0); gambar(); }
$('bUlangMuat').onclick = awal;
$('bMulai').onclick = () => { $('lMuat').hidden = true; S.jeda = false; S.mulai = performance.now(); last = 0; bunyi(520, .1); };
window.__paksa = id => { const tp = TEMPAT.find(t => t.id === id), t = S.teman[0]; if (S.teman.some(o => o !== t && o.tempat === id)) return; t.tempat = id; t.x = tp.umpet[0]; t.y = tp.umpet[1]; t.ketemu = false; };
window.__nabrak = nabrak; window.__langkah = langkah; window.__gambar = gambar; window.__TEMPAT = TEMPAT;
awal(); requestAnimationFrame(putar);
})();
