/* Paket Guru: simpan lokal, validasi, editor, ekspor/impor JSON (format versi 1).
   Paket hanya tersimpan di browser ini. Tidak ada server, jadi tidak ada berbagi lewat kode. */
(() => {
'use strict';
const KUNCI = 'pu.paket.v1';
const BATAS = { soal:100, tanya:500, pilihan:150, hint:300, bahas:800, berkas:1048576, judul:80 };
const idBaru = p => p + Math.random().toString(36).slice(2, 9);
const salin = o => JSON.parse(JSON.stringify(o));
let mem = null, simpanGagal = false;

function muat() { if (mem) return mem; mem = { versi:1, aktif:null, paket:[] };
  try { const t = localStorage.getItem(KUNCI); if (t) { const d = JSON.parse(t); if (d && Array.isArray(d.paket)) mem = { versi:1, aktif:d.aktif || null, paket:d.paket.filter(p => p && typeof p === 'object' && Array.isArray(p.soal)) }; } }
  catch (e) { /* data rusak atau penyimpanan tidak tersedia: mulai dari daftar kosong, data lama tidak ditimpa sampai guru menyimpan */ }
  return mem; }
function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(mem)); simpanGagal = false; return true; } catch (e) { simpanGagal = true; return false; } }
function aktif() { const d = muat(), p = d.paket.find(x => x.id === d.aktif); return p && validasi(p).soalSah.length ? p : window.PAKET_CONTOH; }

const teks = v => typeof v === 'string' ? v.trim() : '';
function validasiSoal(q, semua) { const g = [];
  if (!teks(q.tanya)) g.push('Pertanyaan masih kosong.'); else if (q.tanya.length > BATAS.tanya) g.push('Pertanyaan terlalu panjang (maksimal ' + BATAS.tanya + ' huruf).');
  const pl = Array.isArray(q.pilihan) ? q.pilihan : [];
  if (pl.length < 2 || pl.length > 4) g.push('Jumlah pilihan harus 2 sampai 4.');
  if (pl.some(p => !teks(p.teks))) g.push('Ada pilihan jawaban yang masih kosong.');
  if (pl.some(p => (p.teks || '').length > BATAS.pilihan)) g.push('Ada pilihan yang terlalu panjang (maksimal ' + BATAS.pilihan + ' huruf).');
  const isi = pl.map(p => teks(p.teks).toLowerCase()).filter(Boolean); if (new Set(isi).size !== isi.length) g.push('Ada dua pilihan yang isinya sama.');
  if (new Set(pl.map(p => p.id)).size !== pl.length || pl.some(p => !p.id)) g.push('ID pilihan ada yang kosong atau kembar.');
  if (!pl.some(p => p.id === q.benar)) g.push('Jawaban benar belum dipilih.');
  if (!teks(q.bahas)) g.push('Pembahasan wajib diisi.'); else if (q.bahas.length > BATAS.bahas) g.push('Pembahasan terlalu panjang (maksimal ' + BATAS.bahas + ' huruf).');
  if ((q.hint || '').length > BATAS.hint) g.push('Petunjuk terlalu panjang (maksimal ' + BATAS.hint + ' huruf).');
  if (q.penguat) { const t = semua.find(x => x.id === q.penguat); if (!t) g.push('Soal penguat yang dipilih sudah tidak ada.'); else if (t.id === q.id) g.push('Soal penguat tidak boleh soal itu sendiri.');
    else { const lihat = new Set([q.id]); let c = t; while (c && c.penguat) { if (lihat.has(c.id)) { g.push('Soal penguat saling menunjuk (melingkar).'); break; } lihat.add(c.id); c = semua.find(x => x.id === c.penguat); } } }
  return g; }
function validasi(p) { const g = [], soal = Array.isArray(p && p.soal) ? p.soal : [];
  if (!p || typeof p !== 'object') return { galat:['Isi berkas bukan paket soal.'], soalSah:[], perSoal:[] };
  if (!teks(p.judul)) g.push('Judul paket masih kosong.'); else if (p.judul.length > BATAS.judul) g.push('Judul paket terlalu panjang.');
  if (soal.length > BATAS.soal) g.push('Paket berisi lebih dari ' + BATAS.soal + ' soal.');
  const ids = soal.map(q => q && q.id); if (ids.some(i => !i) || new Set(ids).size !== ids.length) g.push('Ada soal tanpa ID atau dengan ID kembar.');
  const perSoal = soal.map(q => q && typeof q === 'object' ? validasiSoal(q, soal) : ['Bentuk soal tidak dikenali.']);
  const soalSah = soal.filter((q, i) => !perSoal[i].length);
  if (!soalSah.length) g.push('Paket harus punya sedikitnya satu soal yang lengkap.');
  return { galat:g, soalSah, perSoal }; }
// hanya ambil kolom yang dikenal, semuanya sebagai teks biasa
function bersihkan(p) { const s = v => typeof v === 'string' ? v : v == null ? '' : String(v);
  return { id:s(p.id) || idBaru('p'), versi:1, judul:s(p.judul).slice(0, 200), kelas:s(p.kelas).slice(0, 40), mapel:s(p.mapel).slice(0, 60), deskripsi:s(p.deskripsi).slice(0, 300), bahasa:s(p.bahasa) || 'id',
    soal:(Array.isArray(p.soal) ? p.soal : []).slice(0, 200).filter(q => q && typeof q === 'object').map(q => ({ id:s(q.id) || idBaru('s'), topik:s(q.topik).slice(0, 80), tanya:s(q.tanya), pilihan:(Array.isArray(q.pilihan) ? q.pilihan : []).slice(0, 6).map(o => ({ id:s(o && o.id) || idBaru('o'), teks:s(o && o.teks) })), benar:s(q.benar), hint:s(q.hint), bahas:s(q.bahas), sulit:s(q.sulit).slice(0, 20), penguat:s(q.penguat) })) }; }
function impor(str) { if (str.length > BATAS.berkas) return { galat:['Berkas terlalu besar (maksimal 1 MB).'] };
  let d; try { d = JSON.parse(str); } catch (e) { return { galat:['Berkas tidak bisa dibaca. Pastikan ini berkas JSON hasil ekspor paket.'] }; }
  if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.soal)) return { galat:['Isi berkas bukan paket soal (tidak ada daftar soal).'] };
  if (d.versi && d.versi !== 1) return { galat:['Versi format paket (' + d.versi + ') belum didukung.'] };
  const p = bersihkan(d), v = validasi(p), g = v.galat.slice(); v.perSoal.forEach((x, i) => x.forEach(m => g.push('Soal ' + (i + 1) + ': ' + m)));
  if (g.length) return { galat:g.slice(0, 8).concat(g.length > 8 ? ['…dan ' + (g.length - 8) + ' masalah lain.'] : []) };
  const data = muat(); if (data.paket.some(x => x.id === p.id)) p.id = idBaru('p'); return { paket:p }; }

/* ---------- editor ---------- */
function el(tag, attr, ...anak) { const e = document.createElement(tag); for (const k in attr || {}) { const v = attr[k]; if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } for (const a of anak.flat()) if (a != null && a !== false) e.append(a); return e; }
let akar, tutupCb, layar = { n:'daftar' }, kotor = false, info = '';
function buka(cb) { tutupCb = cb; akar = document.getElementById('lGuru'); akar.hidden = false; document.body.classList.add('guru'); layar = { n:'daftar' }; kotor = false; info = ''; gambar(); }
function tutup() { if (kotor) return tanya('Perubahan belum disimpan. Tetap keluar?', 'Keluar tanpa menyimpan', () => { kotor = false; tutup(); }); akar.hidden = true; document.body.classList.remove('guru'); if (tutupCb) tutupCb(); }
function tanya(pesan, ya, aksi) { const d = el('div', { class:'g-dialog' }, el('div', { class:'g-kartu' }, el('p', { text:pesan }), el('div', { class:'g-baris' }, el('button', { class:'tmb sek kecil', text:'Batal', onclick:() => d.remove() }), el('button', { class:'tmb kecil bahaya', text:ya, onclick:() => { d.remove(); aksi(); } })))); akar.append(d); }
function catat(ok, pesan) { info = ok ? pesan : 'Gagal menyimpan di browser ini (penyimpanan penuh atau dimatikan). Ekspor paket supaya tidak hilang.'; }
function unduh(p) { const str = JSON.stringify(p, null, 1), nama = (p.judul || 'paket').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() + '.json';
  try { const a = el('a', { href:URL.createObjectURL(new Blob([str], { type:'application/json' })), download:nama }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); } catch (e) {}
  layar = { n:'ekspor', str, nama, dari:layar }; gambar(); }
function kepala(judul, kembali) { return el('div', { class:'g-kepala' }, el('button', { class:'tmb sek kecil', text:kembali ? 'Kembali' : 'Tutup', onclick:kembali || tutup }), el('h2', { text:judul })); }
function gambar() { const y = akar.scrollTop; akar.textContent = ''; const isi = el('div', { class:'g-isi' }); akar.append(isi); ({ daftar:lDaftar, paket:lPaket, soal:lSoal, ekspor:lEkspor, impor:lImpor, pratinjau:lPratinjau })[layar.n](isi); if (info) { isi.prepend(el('div', { class:'g-info' + (simpanGagal ? ' galat' : ''), text:info })); info = ''; } akar.scrollTop = layar.gulir ? y : 0; layar.gulir = false; }

function lDaftar(isi) { const d = muat(), pakai = aktif();
  isi.append(kepala('Paket guru'), el('p', { class:'g-ket', text:'Paket soal untuk mode Misi belajar. Paket hanya tersimpan di browser ini dan bisa hilang kalau data browser dibersihkan. Ekspor paket sebagai cadangan atau untuk dibagikan ke HP lain.' }),
    el('div', { class:'g-baris' }, el('button', { class:'tmb kecil', text:'Paket baru', onclick:() => { const p = { id:idBaru('p'), versi:1, judul:'Paket baru', kelas:'', mapel:'', deskripsi:'', bahasa:'id', soal:[] }; d.paket.push(p); catat(simpan(), 'Paket baru dibuat. Tambahkan soalnya.'); layar = { n:'paket', id:p.id }; gambar(); } }),
      el('button', { class:'tmb sek kecil', text:'Impor JSON', onclick:() => { layar = { n:'impor' }; gambar(); } })));
  const kartu = (p, bawaan) => { const v = validasi(p), dipakai = pakai === p || pakai.id === p.id;
    return el('div', { class:'g-paket' + (dipakai ? ' pakai' : '') }, el('b', { text:p.judul || '(tanpa judul)' }), el('span', { class:'g-ket', text:(bawaan ? 'Bawaan · ' : '') + v.soalSah.length + ' soal siap' + (p.soal.length - v.soalSah.length ? ' · ' + (p.soal.length - v.soalSah.length) + ' belum lengkap' : '') + (dipakai ? ' · sedang dipakai' : '') }),
      el('div', { class:'g-baris' }, !dipakai && v.soalSah.length ? el('button', { class:'tmb kecil', text:'Pakai', onclick:() => { d.aktif = bawaan ? null : p.id; catat(simpan(), 'Paket "' + p.judul + '" dipakai untuk Misi belajar.'); gambar(); } }) : null,
        !bawaan ? el('button', { class:'tmb sek kecil', text:'Edit', onclick:() => { layar = { n:'paket', id:p.id }; gambar(); } }) : null,
        el('button', { class:'tmb sek kecil', text:'Duplikat', onclick:() => { const c = bersihkan(salin(p)); c.id = idBaru('p'); c.judul = (p.judul + ' (salinan)').slice(0, BATAS.judul); d.paket.push(c); catat(simpan(), 'Salinan dibuat.'); gambar(); } }),
        el('button', { class:'tmb sek kecil', text:'Ekspor', onclick:() => unduh(p) }),
        !bawaan ? el('button', { class:'tmb sek kecil bahaya', text:'Hapus', onclick:() => tanya('Hapus paket "' + p.judul + '" beserta ' + p.soal.length + ' soalnya? Tindakan ini tidak bisa dibatalkan.', 'Hapus paket', () => { d.paket = d.paket.filter(x => x !== p); if (d.aktif === p.id) d.aktif = null; catat(simpan(), 'Paket dihapus.'); gambar(); }) }) : null)); };
  isi.append(kartu(window.PAKET_CONTOH, true), ...d.paket.map(p => kartu(p, false))); }

function isian(label, nilai, maks, onubah, banyak) { const hit = el('small', { class:'g-hit' }), f = el(banyak ? 'textarea' : 'input', { class:'g-input', maxlength:maks, rows:banyak ? banyak : null }); f.value = nilai || ''; const upd = () => { hit.textContent = f.value.length + '/' + maks; }; upd(); f.oninput = () => { upd(); onubah(f.value); };
  return el('label', { class:'g-label' }, el('span', { text:label }), f, hit); }
function lPaket(isi) { const d = muat(), p = d.paket.find(x => x.id === layar.id); if (!p) { layar = { n:'daftar' }; return gambar(); } const v = validasi(p);
  const simpanMeta = () => { catat(simpan(), 'Tersimpan.'); kotor = false; gambar(); };
  isi.append(kepala('Edit paket', () => { if (kotor) return tanya('Judul atau keterangan belum disimpan. Tetap kembali?', 'Kembali tanpa menyimpan', () => { kotor = false; mem = null; layar = { n:'daftar' }; gambar(); }); layar = { n:'daftar' }; gambar(); }),
    isian('Judul paket', p.judul, BATAS.judul, x => { p.judul = x; kotor = true; tanda(); }), el('div', { class:'g-dua' }, isian('Kelas', p.kelas, 40, x => { p.kelas = x; kotor = true; tanda(); }), isian('Mapel', p.mapel, 60, x => { p.mapel = x; kotor = true; tanda(); })), isian('Keterangan (boleh kosong)', p.deskripsi, 300, x => { p.deskripsi = x; kotor = true; tanda(); }, 2));
  const tb = el('button', { class:'tmb kecil', text:'Simpan judul dan keterangan', onclick:simpanMeta }), ts = el('span', { class:'g-belum', text:'Belum disimpan', hidden:true }); function tanda() { ts.hidden = !kotor; }
  isi.append(el('div', { class:'g-baris' }, tb, ts), el('h3', { text:'Soal (' + p.soal.length + ')' }));
  const dirujuk = new Set(v.soalSah.map(x => x.penguat).filter(Boolean)), utama = v.soalSah.filter(x => !dirujuk.has(x.id)).length || v.soalSah.length;
  if (v.soalSah.length && utama < 3) isi.append(el('div', { class:'g-info', text:'Paket ini punya ' + utama + ' soal utama yang siap' + (dirujuk.size ? ' (soal penguat tidak dihitung)' : '') + ', jadi Misi belajar hanya berisi ' + utama + ' misi. Tambah sampai 3 soal utama untuk ronde penuh.' }));
  p.soal.forEach((q, i) => isi.append(el('div', { class:'g-soal' + (v.perSoal[i].length ? ' kurang' : '') }, el('div', {}, el('b', { text:(i + 1) + '. ' + (q.topik || 'Tanpa topik') }), el('div', { class:'g-ket', text:(q.tanya || '(pertanyaan kosong)').slice(0, 90) + (v.perSoal[i].length ? ' · ' + v.perSoal[i][0] : '') })),
    el('div', { class:'g-baris' }, el('button', { class:'tmb sek kecil', text:'Edit', onclick:() => { layar = { n:'soal', id:p.id, q:salin(q), baru:false }; gambar(); } }), el('button', { class:'tmb sek kecil bahaya', text:'Hapus', onclick:() => tanya('Hapus soal nomor ' + (i + 1) + '?', 'Hapus soal', () => { p.soal.splice(i, 1); for (const o of p.soal) if (o.penguat === q.id) o.penguat = ''; catat(simpan(), 'Soal dihapus.'); layar.gulir = true; gambar(); }) })))));
  isi.append(el('div', { class:'g-baris' }, p.soal.length < BATAS.soal ? el('button', { class:'tmb kecil', text:'Tambah soal', onclick:() => { layar = { n:'soal', id:p.id, baru:true, q:{ id:idBaru('s'), topik:'', tanya:'', pilihan:[{ id:idBaru('o'), teks:'' }, { id:idBaru('o'), teks:'' }, { id:idBaru('o'), teks:'' }, { id:idBaru('o'), teks:'' }], benar:'', hint:'', bahas:'', sulit:'', penguat:'' } }; gambar(); } }) : el('span', { class:'g-ket', text:'Sudah mencapai batas ' + BATAS.soal + ' soal.' }),
    el('button', { class:'tmb sek kecil', text:'Ekspor paket ini', onclick:() => unduh(p) }))); }

function lSoal(isi) { const d = muat(), p = d.paket.find(x => x.id === layar.id), q = layar.q; if (!p) { layar = { n:'daftar' }; return gambar(); }
  const ubah = () => { kotor = true; ts.hidden = false; }, ts = el('span', { class:'g-belum', text:'Belum disimpan', hidden:!kotor });
  const kembali = () => { const pergi = () => { kotor = false; layar = { n:'paket', id:p.id }; gambar(); }; kotor ? tanya('Soal ini belum disimpan. Tetap kembali?', 'Kembali tanpa menyimpan', pergi) : pergi(); };
  isi.append(kepala(layar.baru ? 'Soal baru' : 'Edit soal', kembali), isian('Topik atau tujuan belajar (boleh kosong)', q.topik, 80, x => { q.topik = x; ubah(); }), isian('Pertanyaan', q.tanya, BATAS.tanya, x => { q.tanya = x; ubah(); }, 3), el('h3', { text:'Pilihan jawaban' }), el('p', { class:'g-ket', text:'Tandai satu jawaban yang benar. Urutan pilihan diacak saat anak bermain.' }));
  q.pilihan.forEach((o, i) => { const f = el('input', { class:'g-input', maxlength:BATAS.pilihan, placeholder:'Pilihan ' + (i + 1) }); f.value = o.teks; f.oninput = () => { o.teks = f.value; ubah(); };
    const r = el('input', { type:'radio', name:'benar', class:'g-radio', 'aria-label':'Jawaban benar' }); r.checked = q.benar === o.id; r.onchange = () => { q.benar = o.id; ubah(); };
    isi.append(el('div', { class:'g-pilihan' }, el('label', { class:'g-tanda' }, r, el('span', { text:'Benar' })), f, q.pilihan.length > 2 ? el('button', { class:'tmb sek kecil bahaya', text:'Buang', onclick:() => { q.pilihan.splice(i, 1); if (q.benar === o.id) q.benar = ''; kotor = true; layar.gulir = true; gambar(); } }) : null)); });
  if (q.pilihan.length < 4) isi.append(el('button', { class:'tmb sek kecil', text:'Tambah pilihan', onclick:() => { q.pilihan.push({ id:idBaru('o'), teks:'' }); kotor = true; layar.gulir = true; gambar(); } }));
  const sel = el('select', { class:'g-input' }, el('option', { value:'', text:'Tidak ada' }), p.soal.filter(x => x.id !== q.id).map(x => el('option', { value:x.id, text:(x.topik ? x.topik + ': ' : '') + (x.tanya || '').slice(0, 50) }))); sel.value = q.penguat || ''; sel.onchange = () => { q.penguat = sel.value; ubah(); };
  isi.append(isian('Petunjuk saat salah pertama (boleh kosong)', q.hint, BATAS.hint, x => { q.hint = x; ubah(); }, 2), isian('Pembahasan (wajib)', q.bahas, BATAS.bahas, x => { q.bahas = x; ubah(); }, 3),
    el('label', { class:'g-label' }, el('span', { text:'Soal penguat, ditawarkan sekali kalau anak salah dua kali (boleh kosong)' }), sel));
  const galat = el('div', { class:'g-info galat', hidden:true });
  const cek = () => { const semua = p.soal.filter(x => x.id !== q.id).concat([q]), g = validasiSoal(q, semua); galat.hidden = !g.length; galat.textContent = g.length ? 'Belum bisa disimpan: ' + g.join(' ') : ''; return !g.length; };
  isi.append(galat, el('div', { class:'g-baris' }, el('button', { class:'tmb kecil', text:'Simpan soal', onclick:() => { if (!cek()) return; const i = p.soal.findIndex(x => x.id === q.id); if (i >= 0) p.soal[i] = q; else p.soal.push(q); kotor = false; catat(simpan(), 'Soal tersimpan.'); layar = { n:'paket', id:p.id }; gambar(); } }),
    el('button', { class:'tmb sek kecil', text:'Pratinjau', onclick:() => { layar = { n:'pratinjau', q, dari:layar }; gambar(); } }), ts)); }

function lPratinjau(isi) { const q = layar.q; isi.append(kepala('Pratinjau soal', () => { layar = layar.dari; gambar(); }), el('p', { class:'g-ket', text:'Begini soal terlihat di layar anak. Jawaban benar ditandai hijau.' }),
  el('div', { class:'kartu g-pratinjau' }, el('div', { id:'sTopik', text:q.topik || 'Tantangan' }), el('div', { id:'sTanya', text:q.tanya || '(pertanyaan kosong)' }), el('div', { id:'sPilihan' }, q.pilihan.map(o => el('button', { class:o.id === q.benar ? 'benar' : '', text:o.teks || '(kosong)', disabled:true }))), q.hint ? el('div', { id:'sUmpan', text:'Belum tepat. Petunjuk: ' + q.hint }) : null, el('div', { id:'sUmpan', text:'Benar! ' + (q.bahas || '(pembahasan kosong)') }))); }
function lEkspor(isi) { const ta = el('textarea', { class:'g-input', rows:8, readonly:true }); ta.value = layar.str; const st = el('span', { class:'g-ket' });
  isi.append(kepala('Ekspor paket', () => { layar = layar.dari; gambar(); }), el('p', { class:'g-ket', text:'Berkas "' + layar.nama + '" diunduh kalau browser mengizinkan. Kalau unduhan tidak muncul, salin teks di bawah lalu simpan atau kirim lewat WhatsApp. Di HP lain, buka Paket guru lalu pilih Impor JSON.' }), ta,
    el('div', { class:'g-baris' }, el('button', { class:'tmb kecil', text:'Salin teks', onclick:async () => { try { await navigator.clipboard.writeText(layar.str); st.textContent = 'Tersalin.'; } catch (e) { ta.focus(); ta.select(); st.textContent = 'Tekan lama pada teks, lalu pilih Salin.'; } } }), st)); }
function lImpor(isi) { const ta = el('textarea', { class:'g-input', rows:6, placeholder:'Tempel teks JSON paket di sini' }), galat = el('div', { class:'g-info galat', hidden:true }), berkas = el('input', { type:'file', accept:'.json,application/json', class:'g-input' });
  const proses = str => { const h = impor(str); if (h.galat) { galat.hidden = false; galat.textContent = ''; galat.append(el('b', { text:'Paket tidak bisa diimpor:' }), el('ul', {}, h.galat.map(g => el('li', { text:g })))); return; } const d = muat(); d.paket.push(h.paket); catat(simpan(), 'Paket "' + h.paket.judul + '" berhasil diimpor (' + h.paket.soal.length + ' soal).'); layar = { n:'daftar' }; gambar(); };
  berkas.onchange = () => { const f = berkas.files[0]; if (!f) return; if (f.size > BATAS.berkas) { galat.hidden = false; galat.textContent = 'Berkas terlalu besar (maksimal 1 MB).'; return; } const r = new FileReader(); r.onload = () => proses(String(r.result)); r.onerror = () => { galat.hidden = false; galat.textContent = 'Berkas tidak bisa dibaca.'; }; r.readAsText(f); };
  isi.append(kepala('Impor paket', () => { layar = { n:'daftar' }; gambar(); }), el('label', { class:'g-label' }, el('span', { text:'Pilih berkas JSON hasil ekspor' }), berkas), el('label', { class:'g-label' }, el('span', { text:'Atau tempel teksnya' }), ta), galat, el('button', { class:'tmb kecil', text:'Impor teks ini', onclick:() => proses(ta.value) })); }

window.Paket = { aktif, validasi, impor, buka, muat, simpan, BATAS, _reset:() => { mem = null; } };
})();
