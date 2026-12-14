'use strict';
const KUNCI = 'infowarga';
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const SEHARI = 864e5;
const $ = id => document.getElementById(id);

/* ---------- Data ---------- */
const contoh = () => ({
  ketua: '',
  rutin: [
    { nama: 'Ronda malam', hari: [0, 1, 2, 3, 4, 5, 6], jam: '19:00', isi: 'Pengingat petugas ronda malam ini.' },
    { nama: 'Angkut sampah', hari: [1, 4], jam: '06:00', isi: 'Mohon letakkan sampah di depan rumah.' },
    { nama: 'Gotong royong', hari: [6], jam: '17:00', isi: 'Besok Minggu gotong royong, mohon hadir.' }
  ],
  khusus: [],
  selesai: {},
  dihapus: [] // jadwal rutin yang dihapus dari antrean: "waktu|nama"
});

const teks = v => (typeof v === 'string' ? v : '');

// Membersihkan data dari penyimpanan atau cadangan, termasuk format versi lama.
function rapikan(d) {
  if (!d || !Array.isArray(d.rutin) || !Array.isArray(d.khusus)) throw new Error('format');
  const hariDari = h => {
    if (Array.isArray(h)) return h.filter(n => Number.isInteger(n) && n >= 0 && n <= 6);
    if (h === 'Setiap hari') return [0, 1, 2, 3, 4, 5, 6];
    return HARI.includes(h) ? [HARI.indexOf(h)] : [];
  };
  const selesai = {};
  Object.entries(d.selesai || {}).forEach(([k, v]) => { if (typeof v === 'string') selesai[k] = v; });
  return {
    ketua: teks(d.ketua),
    rutin: d.rutin.filter(Boolean).map(r => ({ nama: teks(r.nama), hari: hariDari(r.hari), jam: teks(r.jam), isi: teks(r.isi) })),
    khusus: d.khusus.filter(k => k && Number.isFinite(k.w) && teks(k.teks)).map(k => ({ w: k.w, teks: k.teks, ...(teks(k.foto) && { foto: k.foto }) })),
    selesai,
    // Jadwal yang sudah lewat tidak perlu diingat lagi.
    dihapus: (Array.isArray(d.dihapus) ? d.dihapus : []).filter(k => typeof k === 'string' && parseInt(k, 10) > Date.now())
  };
}

function peringatkan(pesan) {
  $('peringatan').textContent = pesan;
  $('peringatan').hidden = false;
}

let S = contoh();
try {
  const lama = localStorage.getItem(KUNCI);
  if (lama) S = rapikan(JSON.parse(lama));
} catch (e) {
  peringatkan('Data lama tidak bisa dibaca. Pulihkan dari cadangan di menu Rutin.');
}

function simpan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(S));
  } catch (e) {
    peringatkan('Browser tidak mengizinkan penyimpanan. Data akan hilang saat halaman ditutup.');
  }
}

/* ---------- Alat bantu ---------- */
function el(tag, props = {}, ...anak) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...anak);
  return e;
}
const dua = n => String(n).padStart(2, '0');
const tanggal = d => `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
const jamDari = d => `${dua(d.getHours())}:${dua(d.getMinutes())}`;
const tautanWA = t => 'https://wa.me/?text=' + encodeURIComponent(t);

function salin(isi, tombol) {
  const asal = tombol.dataset.asal || (tombol.dataset.asal = tombol.textContent);
  const beres = label => {
    tombol.textContent = label;
    setTimeout(() => { tombol.textContent = asal; }, 2500);
  };
  const manual = () => {
    const kotak = el('textarea', { value: isi, rows: 6, readOnly: true });
    const induk = tombol.parentNode;
    if (induk.nextElementSibling && induk.nextElementSibling.readOnly) induk.nextElementSibling.remove();
    induk.after(kotak);
    kotak.select();
    const ok = document.execCommand('copy');
    if (ok) kotak.remove();
    beres(ok ? 'Tersalin' : 'Salin manual di bawah');
  };
  if (navigator.clipboard) navigator.clipboard.writeText(isi).then(() => beres('Tersalin'), manual);
  else manual();
}

// Tombol hapus perlu ditekan dua kali agar tidak terhapus tanpa sengaja.
function tombolHapus(aksi) {
  const b = el('button', { type: 'button', className: 'danger', textContent: 'Hapus' });
  b.onclick = () => {
    if (b.dataset.yakin) return aksi();
    b.dataset.yakin = '1';
    b.textContent = 'Tekan lagi untuk hapus';
    setTimeout(() => { delete b.dataset.yakin; b.textContent = 'Hapus'; }, 3000);
  };
  return b;
}

/* ---------- Tulis pesan ---------- */
let diubahManual = false;

const isian = () => ({
  judul: $('judul').value.trim() || $('jenis').value,
  tgl: $('tgl').value ? tanggal(new Date($('tgl').value + 'T00:00')) : '',
  jam: $('jam').value ? $('jam').value + ' WITA' : '',
  tempat: $('tempat').value.trim(),
  ket: $('ket').value.trim()
});

// Ikon judul mengikuti jenis kegiatan.
const IKON = [[/duka/i, '🕊️'], [/darurat/i, '🚨'], [/rapat/i, '🤝'], [/gotong/i, '🧹'], [/ronda/i, '🔦'], [/sampah/i, '🗑️']];

// Tata letak pesan WhatsApp: *tebal*, _miring_, dan "> " untuk kutipan.
function formatPesan(p) {
  const garis = '━━━━━━━━━━━━';
  const ikon = (IKON.find(([pola]) => pola.test(p.judul)) || [null, '📢'])[1];
  const rincian = [['🗓️', 'Hari/Tanggal', p.tgl], ['⏰', 'Waktu', p.jam], ['📍', 'Tempat', p.tempat]]
    .filter(x => x[2])
    .map(([i, label, isi]) => `${i} *${label}*\n${isi}`);
  const bagian = [`${ikon} *${p.judul.replace(/\*/g, '').trim().toUpperCase()}*\n_Griya Sekar Sandat_\n${garis}`];
  if (rincian.length) bagian.push(rincian.join('\n\n'));
  if (p.ket) bagian.push(p.ket.split('\n').map(b => (b.trim() ? '> ' + b.trim() : '')).join('\n'));
  const nama = S.ketua.trim();
  bagian.push(`${garis}\nSuksma 🙏\n` + (nama ? `*${nama}*\n_Ketua Pengurus_` : '*Pengurus*'));
  return bagian.join('\n\n');
}

function susun() {
  $('pesan').value = formatPesan(isian());
  diubahManual = false;
  perbaruiTautan();
}
const perbaruiTautan = () => { $('wa').href = tautanWA($('pesan').value); };
const susunBilaAsli = () => { if (!diubahManual) susun(); };

['jenis', 'judul', 'tgl', 'jam', 'tempat', 'ket'].forEach(id => $(id).addEventListener('input', () => { susunBilaAsli(); jadwalkanPoster(); }));
$('pesan').addEventListener('input', () => { diubahManual = true; perbaruiTautan(); });
$('ulang').onclick = susun;
$('kosong').onclick = () => {
  ['judul', 'tgl', 'jam', 'tempat', 'ket', 'kirim'].forEach(id => { $(id).value = ''; });
  $('jenis').selectedIndex = 0;
  $('info').textContent = '';
  buangFoto();
};
$('ketua').addEventListener('input', () => {
  S.ketua = $('ketua').value;
  simpan();
  susunBilaAsli();
  jadwalkanPoster();
  gambarAntrean();
});
$('salin').onclick = () => salin($('pesan').value, $('salin'));
$('tambah').onclick = async () => {
  const w = new Date($('kirim').value).getTime();
  const isi = $('pesan').value.trim();
  const info = t => { $('info').textContent = t; };
  if (!isi) return info('Pesan masih kosong.');
  if (Number.isNaN(w)) return info('Isi dulu waktu kirim ke grup.');
  if (w - Date.now() < 6e5) return info('Waktu kirim minimal 10 menit dari sekarang.');
  if (S.khusus.some(k => k.w === w && k.teks === isi)) return info('Pesan ini sudah ada di antrean.');
  const item = { w, teks: isi };
  if (fotoAsli) {
    $('tambah').disabled = true;
    try {
      const gambar = await perbaruiPoster();
      item.foto = `f${Date.now()}`;
      await gudang('readwrite', t => t.put(gambar, item.foto));
    } catch (e) {
      return info('Foto tidak bisa disimpan di perangkat ini. Pesan belum masuk antrean.');
    } finally {
      $('tambah').disabled = false;
    }
  }
  S.khusus.push(item);
  simpan();
  gambarAntrean();
  info(w - Date.now() > 14 * SEHARI
    ? 'Disimpan. Muncul di antrean saat sudah masuk rentang 14 hari.'
    : 'Sudah masuk antrean.');
};

/* ---------- Foto & poster ---------- */
// Foto disimpan di IndexedDB karena terlalu besar untuk localStorage.
let dbFoto;
function gudang(mode, aksi) {
  dbFoto = dbFoto || new Promise((ya, gagal) => {
    const buka = indexedDB.open(KUNCI, 1);
    buka.onupgradeneeded = () => buka.result.createObjectStore('foto');
    buka.onsuccess = () => ya(buka.result);
    buka.onerror = () => gagal(buka.error);
  });
  return dbFoto.then(db => new Promise((ya, gagal) => {
    const tx = db.transaction('foto', mode);
    const minta = aksi(tx.objectStore('foto'));
    tx.oncomplete = () => ya(minta.result);
    tx.onerror = tx.onabort = () => gagal(tx.error);
  }));
}
// Buang foto milik pesan yang sudah dihapus atau sudah lama lewat.
function bersihkanFoto() {
  const dipakai = new Set(S.khusus.filter(k => k.w > Date.now() - SEHARI).map(k => k.foto));
  gudang('readonly', t => t.getAllKeys())
    .then(kunci => kunci.filter(k => !dipakai.has(k)).forEach(k => gudang('readwrite', t => t.delete(k))))
    .catch(() => {});
}

let fotoAsli = null; // HTMLImageElement
let berkasPoster = null; // File siap kirim
let urlPoster = '';
let urutan = 0;
let tunda;

const muatGambar = src => new Promise((ya, gagal) => {
  const img = new Image();
  img.onload = () => ya(img);
  img.onerror = gagal;
  img.src = src;
});
const logo = muatGambar('logo.png').catch(() => null);

function baris(ctx, isi, lebar) {
  const hasil = [];
  isi.split('\n').forEach(paragraf => {
    let kini = '';
    paragraf.split(/\s+/).forEach(kata => {
      const coba = kini ? kini + ' ' + kata : kata;
      if (ctx.measureText(coba).width <= lebar) { kini = coba; return; }
      if (kini) hasil.push(kini);
      kini = '';
      for (const huruf of kata) { // kata yang lebih lebar dari poster
        if (ctx.measureText(kini + huruf).width > lebar) { hasil.push(kini); kini = ''; }
        kini += huruf;
      }
    });
    hasil.push(kini);
  });
  return hasil;
}

const kanvasKeBerkas = c => new Promise((ya, gagal) => c.toBlob(
  b => (b ? ya(new File([b], 'info-warga.jpg', { type: 'image/jpeg' })) : gagal(new Error('gambar'))),
  'image/jpeg', 0.88));

async function gambarPoster(foto, p, ketua) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  if (!$('pakai-poster').checked) { // hanya diperkecil
    const s = Math.min(1, 1600 / Math.max(foto.naturalWidth, foto.naturalHeight));
    c.width = Math.round(foto.naturalWidth * s);
    c.height = Math.round(foto.naturalHeight * s);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(foto, 0, 0, c.width, c.height);
    return kanvasKeBerkas(c);
  }
  const gbrLogo = await logo;
  const huruf = (tebal, ukuran) => `${tebal} ${ukuran}px Poppins, system-ui, sans-serif`;
  if (document.fonts) await Promise.all([400, 500, 700].map(t => document.fonts.load(huruf(t, 32)))).catch(() => {});

  const L = 1080, tepi = 64, isiL = L - 2 * tepi;
  const atas = 230;
  const tinggiFoto = Math.round(Math.min(1350, Math.max(540, L * foto.naturalHeight / foto.naturalWidth)));

  x.font = huruf(700, 60);
  const judul = baris(x, p.judul.toUpperCase(), isiL);
  x.font = huruf(500, 38);
  const rincian = [['TANGGAL', p.tgl], ['WAKTU', p.jam], ['TEMPAT', p.tempat]]
    .filter(r => r[1]).map(([label, isi]) => ({ label, isi: baris(x, isi, isiL - 56) }));
  x.font = huruf(400, 34);
  const ket = p.ket ? baris(x, p.ket, isiL) : [];

  const tinggiJudul = 70 + judul.length * 78;
  const tinggiRincian = rincian.reduce((n, r) => n + 66 + r.isi.length * 52, 0);
  const tinggiKet = ket.length ? ket.length * 52 + 30 : 0;
  c.width = L;
  c.height = atas + tinggiFoto + tinggiJudul + 40 + tinggiRincian + tinggiKet + 190;

  x.fillStyle = '#FFF';
  x.fillRect(0, 0, L, c.height);
  x.textBaseline = 'top';

  // Kepala: logo di tengah
  if (gbrLogo) {
    const t = 170, lbr = t * gbrLogo.naturalWidth / gbrLogo.naturalHeight;
    x.drawImage(gbrLogo, (L - lbr) / 2, 30, lbr, t);
  }

  // Foto utuh (tidak dipotong), sisa ruang diberi latar lembut
  x.fillStyle = '#F2F5FF';
  x.fillRect(0, atas, L, tinggiFoto);
  const s = Math.min(L / foto.naturalWidth, tinggiFoto / foto.naturalHeight);
  const fl = foto.naturalWidth * s, ft = foto.naturalHeight * s;
  x.drawImage(foto, (L - fl) / 2, atas + (tinggiFoto - ft) / 2, fl, ft);

  // Pita judul
  let y = atas + tinggiFoto;
  x.fillStyle = '#2C3D8F';
  x.fillRect(0, y, L, tinggiJudul);
  x.fillStyle = '#FFF';
  x.font = huruf(700, 60);
  judul.forEach((b, i) => x.fillText(b, tepi, y + 38 + i * 78));
  y += tinggiJudul + 40;

  rincian.forEach(r => {
    x.fillStyle = '#4A6FE8';
    x.fillRect(tepi, y + 4, 8, 32 + r.isi.length * 52);
    x.font = huruf(700, 24);
    x.fillText(r.label, tepi + 32, y);
    x.fillStyle = '#1F1F1F';
    x.font = huruf(500, 38);
    r.isi.forEach((b, i) => x.fillText(b, tepi + 32, y + 36 + i * 52));
    y += 66 + r.isi.length * 52;
  });

  if (ket.length) {
    x.fillStyle = '#3D4052';
    x.font = huruf(400, 34);
    ket.forEach((b, i) => x.fillText(b, tepi, y + 6 + i * 52));
    y += tinggiKet;
  }

  // Kaki
  x.fillStyle = '#F2F5FF';
  x.fillRect(0, c.height - 160, L, 160);
  x.textAlign = 'center';
  x.fillStyle = '#2C3D8F';
  x.font = huruf(700, 34);
  x.fillText(ketua || 'Pengurus', L / 2, c.height - 122, isiL);
  x.fillStyle = '#6A6E83';
  x.font = huruf(400, 26);
  x.fillText((ketua ? 'Ketua Pengurus · ' : '') + 'Griya Sekar Sandat', L / 2, c.height - 70, isiL);
  return kanvasKeBerkas(c);
}

const bisaBagikan = berkas => Boolean(navigator.canShare && navigator.canShare({ files: [berkas] }));

// Teks disalin juga karena sebagian WhatsApp tidak membawa keterangan saat menerima gambar.
function bagikan(berkas, isi) {
  if (navigator.clipboard) navigator.clipboard.writeText(isi).catch(() => {});
  navigator.share({ files: [berkas], text: isi }).catch(e => {
    if (e.name !== 'AbortError') tutupModal(true), peringatkan('Tidak bisa membagikan. Unduh foto lalu lampirkan di WhatsApp.');
  });
}

function tampilkanTombolFoto() {
  const ada = Boolean(berkasPoster);
  $('pratinjau').hidden = !ada;
  $('ket-poster').hidden = !$('pakai-poster').checked;
  $('unduh').hidden = !ada;
  $('bagikan').hidden = !ada || !bisaBagikan(berkasPoster);
  // Tautan wa.me hanya membawa teks, jadi disembunyikan bila foto bisa dibagikan langsung.
  $('wa').hidden = !$('bagikan').hidden;
  $('bagikan').className = 'p';
}

async function perbaruiPoster() {
  clearTimeout(tunda);
  const no = ++urutan;
  const berkas = fotoAsli ? await gambarPoster(fotoAsli, isian(), S.ketua.trim()) : null;
  if (no !== urutan) return berkas;
  if (urlPoster) URL.revokeObjectURL(urlPoster);
  berkasPoster = berkas;
  urlPoster = berkas ? URL.createObjectURL(berkas) : '';
  if (berkas) {
    $('poster').src = urlPoster;
    $('unduh').href = urlPoster;
    $('unduh').download = berkas.name;
  }
  tampilkanTombolFoto();
  return berkas;
}
function jadwalkanPoster() {
  if (!fotoAsli) return;
  clearTimeout(tunda);
  // Sembunyikan tombol kirim agar poster lama tidak terkirim.
  $('bagikan').hidden = $('unduh').hidden = true;
  tunda = setTimeout(() => perbaruiPoster().catch(() => { $('info').textContent = 'Poster gagal dibuat.'; }), 300);
}

function buangFoto() {
  fotoAsli = null;
  $('foto').value = '';
  $('opsi-foto').hidden = true;
  perbaruiPoster();
  susun();
}

$('foto').addEventListener('change', async () => {
  const berkas = $('foto').files[0];
  if (!berkas) return;
  const url = URL.createObjectURL(berkas);
  try {
    fotoAsli = await muatGambar(url);
    $('opsi-foto').hidden = false;
    $('info').textContent = '';
    susunBilaAsli();
    await perbaruiPoster();
  } catch (e) {
    $('info').textContent = 'Gambar tidak bisa dibuka. Coba format JPG atau PNG.';
    $('foto').value = '';
  } finally {
    URL.revokeObjectURL(url);
  }
});
$('pakai-poster').addEventListener('change', jadwalkanPoster);
$('hapus-foto').onclick = buangFoto;
$('bagikan').onclick = () => bagikan(berkasPoster, $('pesan').value);

const urlFoto = new Map(); // satu URL per foto agar tidak menumpuk di memori
const ambilFoto = kunci => gudang('readonly', t => t.get(kunci)).then(berkas => {
  if (!berkas) throw new Error('hilang');
  if (!urlFoto.has(kunci)) urlFoto.set(kunci, URL.createObjectURL(berkas));
  return { berkas, url: urlFoto.get(kunci) };
});

function bagianFoto(x) {
  const kotak = el('div', { className: 'foto' });
  ambilFoto(x.khusus.foto).then(({ berkas, url }) => {
    const tombol = el('div', { className: 'btns' });
    if (bisaBagikan(berkas)) {
      tombol.append(el('button', { type: 'button', className: 'p', textContent: 'Kirim foto + pesan', onclick: () => bagikan(berkas, x.teks) }));
    }
    tombol.append(el('a', { className: 'btn', textContent: 'Unduh foto', href: url, download: 'info-warga.jpg' }));
    kotak.append(el('img', { src: url, alt: 'Foto pengumuman' }), tombol);
  }).catch(() => {
    kotak.append(el('p', { className: 'warn', textContent: 'Foto tidak ditemukan di perangkat ini. Hapus pesan ini lalu buat ulang.' }));
  });
  return kotak;
}

/* ---------- Kartu modal ---------- */
const modal = $('modal');
let kartuAsal = ''; // data-id kartu yang sedang dibuka
const tanpaGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cariKartu = id => [...document.querySelectorAll('.tile')].find(t => t.dataset.id === id && t.offsetParent);

function sampul(judul, foto) {
  const jenis = IKON.findIndex(([pola]) => pola.test(judul));
  const kotak = el('span', { className: `sampul s${jenis < 0 ? 'x' : jenis}` },
    el('span', { textContent: jenis < 0 ? '📢' : IKON[jenis][1] }));
  if (foto) {
    ambilFoto(foto).then(({ url }) => kotak.replaceChildren(el('img', { src: url, alt: '' }))).catch(() => {});
  }
  return kotak;
}

function kartu({ id, judul, keterangan, label, foto, redup, buka }) {
  const t = el('button', { type: 'button', className: 'tile' + (redup ? ' done' : '') },
    sampul(judul, foto),
    el('span', { className: 'tile-isi' },
      el('strong', { textContent: judul }),
      el('span', { className: 'mut', textContent: keterangan }),
      ...(label ? [el('span', { className: 'chip', textContent: label })] : [])));
  t.dataset.id = id;
  t.onclick = buka;
  return t;
}

// Gerakan dari posisi kartu ke posisi jendela (dan sebaliknya).
function gerak(asal) {
  if (!asal) return { opacity: 0, transform: 'scale(.92)' };
  const k = asal.getBoundingClientRect();
  const m = modal.getBoundingClientRect();
  return {
    opacity: 0.3,
    transform: `translate(${k.left + k.width / 2 - m.left - m.width / 2}px, ${k.top + k.height / 2 - m.top - m.height / 2}px) scale(${k.width / m.width}, ${k.height / m.height})`
  };
}

function bukaModal(id, judul, foto, ...isi) {
  kartuAsal = id;
  const tutup = el('button', { type: 'button', className: 'tutup', textContent: '×', onclick: () => tutupModal() });
  tutup.setAttribute('aria-label', 'Tutup');
  modal.setAttribute('aria-label', judul);
  modal.replaceChildren(sampul(judul, foto), tutup, el('div', { className: 'modal-isi card' }, ...isi));
  modal.showModal();
  modal.scrollTop = 0;
  if (!tanpaGerak()) {
    modal.animate([gerak(cariKartu(id)), { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1.08)' });
  }
}

let menutup = false;
function tutupModal(langsung) {
  if (!modal.open) return;
  if (langsung || tanpaGerak()) return modal.close();
  if (menutup) return;
  menutup = true;
  modal.animate([{ opacity: 1, transform: 'none' }, gerak(cariKartu(kartuAsal))], { duration: 220, easing: 'ease-in' })
    .finished.finally(() => { menutup = false; modal.close(); });
}
modal.addEventListener('cancel', e => { e.preventDefault(); tutupModal(); });
let tekanDiLuar = false;
modal.addEventListener('pointerdown', e => { tekanDiLuar = e.target === modal; });
modal.addEventListener('click', e => { if (tekanDiLuar && e.target === modal) tutupModal(); });

/* ---------- Antrean ---------- */
function hitungAntrean() {
  const kini = Date.now();
  const daftar = [];
  for (let i = 0; i <= 14; i++) {
    const hari = new Date();
    hari.setDate(hari.getDate() + i);
    S.rutin.forEach((r, no) => {
      const cocok = /^(\d{2}):(\d{2})$/.exec(r.jam);
      if (!cocok || !r.nama.trim() || !r.hari.includes(hari.getDay())) return;
      const w = new Date(hari);
      w.setHours(Number(cocok[1]), Number(cocok[2]), 0, 0);
      const isi = formatPesan({ judul: r.nama.trim(), tgl: tanggal(w), jam: '', tempat: '', ket: r.isi.trim() });
      const lewati = `${w.getTime()}|${r.nama.trim()}`;
      if (S.dihapus.includes(lewati)) return;
      daftar.push({ w: w.getTime(), lewati, nama: r.nama.trim(), teks: isi, id: `${w.getTime()}|r${no}|${r.nama.trim()}` });
    });
  }
  S.khusus.forEach(k => {
    const judul = /\*(.+?)\*/.exec(k.teks);
    daftar.push({ w: k.w, teks: k.teks, nama: judul ? judul[1] : 'Pengumuman', id: `${k.w}|k|${k.teks}`, khusus: k });
  });
  return daftar
    .filter(x => x.w >= kini + 6e5 && x.w <= kini + 14 * SEHARI)
    .sort((a, b) => a.w - b.w);
}

function gambarBeranda(daftar) {
  const n = daftar.find(x => S.selesai[x.id] !== x.teks);
  $('next').textContent = n ? n.nama : (daftar.length ? 'Semua sudah dijadwalkan' : 'Belum ada pesan');
  $('nextw').textContent = n ? `${tanggal(new Date(n.w))}, ${jamDari(new Date(n.w))}` : '';

  const kini = new Date();
  $('bulan').textContent = `${BULAN[kini.getMonth()]} ${kini.getFullYear()}`;
  $('minggu').replaceChildren(...[...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (d.getDay() + 6) % 7 + i);
    return el('div', { className: d.toDateString() === kini.toDateString() ? 'now' : '' },
      HARI[d.getDay()].slice(0, 3), el('b', { textContent: d.getDate() }));
  }));
}

function detailAntrean(x) {
  const lama = S.selesai[x.id];
  const cek = el('input', { type: 'checkbox', checked: lama === x.teks });
  const status = el('p', { className: 'warn', textContent: 'Pesan berubah. Hapus jadwal lama di WhatsApp, lalu jadwalkan ulang.' });
  status.hidden = !lama || lama === x.teks;

  const tombolSalin = el('button', { type: 'button', className: 'p', textContent: 'Salin' });
  tombolSalin.onclick = () => salin(x.teks, tombolSalin);
  const tombol = el('div', { className: 'btns' }, tombolSalin,
    el('a', { className: 'btn', textContent: 'Buka WhatsApp', target: '_blank', rel: 'noopener', href: tautanWA(x.teks) }));
  // Kegiatan rutin: hanya jadwal ini yang dihapus, jadwal berikutnya tetap ada.
  tombol.append(tombolHapus(() => {
    if (x.khusus) {
      S.khusus.splice(S.khusus.indexOf(x.khusus), 1);
      if (x.khusus.foto) gudang('readwrite', t => t.delete(x.khusus.foto)).catch(() => {});
    } else {
      S.dihapus.push(x.lewati);
    }
    delete S.selesai[x.id];
    simpan();
    tutupModal(true);
    gambarAntrean();
  }));

  cek.onchange = () => {
    if (cek.checked) S.selesai[x.id] = x.teks;
    else delete S.selesai[x.id];
    status.hidden = true;
    simpan();
    gambarAntrean();
  };

  bukaModal(x.id, x.nama, x.khusus && x.khusus.foto,
    el('h2', { textContent: x.nama }),
    el('strong', { textContent: `${tanggal(new Date(x.w))}, ${jamDari(new Date(x.w))}` }),
    status,
    ...(x.khusus && x.khusus.foto ? [bagianFoto(x)] : []),
    el('pre', { textContent: x.teks }),
    tombol,
    el('label', { className: 'check' }, cek, 'Sudah dijadwalkan'));
}

function kartuAntrean(x) {
  const lama = S.selesai[x.id];
  return kartu({
    id: x.id,
    judul: x.nama,
    keterangan: `${tanggal(new Date(x.w))}, ${jamDari(new Date(x.w))}`,
    label: lama ? (lama === x.teks ? '✓ Sudah dijadwalkan' : 'Pesan berubah') : '',
    foto: x.khusus && x.khusus.foto,
    redup: lama === x.teks,
    buka: () => detailAntrean(x)
  });
}

function gambarAntrean() {
  const daftar = hitungAntrean();
  $('daftar-antrean').replaceChildren(...(daftar.length
    ? daftar.map(kartuAntrean)
    : [el('p', { className: 'card', textContent: 'Belum ada pesan. Tulis pengumuman atau tambah kegiatan rutin.' })]));
  $('kembalikan').hidden = !S.dihapus.some(k => parseInt(k, 10) > Date.now());
  gambarBeranda(daftar);
}
$('kembalikan').onclick = () => {
  S.dihapus = [];
  simpan();
  gambarAntrean();
};

/* ---------- Kegiatan rutin ---------- */
const ringkasRutin = r => {
  const hari = r.hari.length === 7 ? 'Setiap hari'
    : [1, 2, 3, 4, 5, 6, 0].filter(n => r.hari.includes(n)).map(n => HARI[n].slice(0, 3)).join(', ') || 'Belum pilih hari';
  return `${hari} · ${r.jam || 'belum ada jam'}`;
};

function detailRutin(r, no) {
  const ubah = () => { simpan(); gambarRutin(); gambarAntrean(); };
  const isian = (label, kunci, node) => {
    node.value = r[kunci];
    node.addEventListener('input', () => { r[kunci] = node.value; ubah(); });
    return el('label', {}, label, node);
  };
  const hari = el('fieldset', { className: 'days' }, el('legend', { textContent: 'Hari' }));
  [1, 2, 3, 4, 5, 6, 0].forEach(n => {
    const c = el('input', { type: 'checkbox', checked: r.hari.includes(n) });
    c.onchange = () => {
      r.hari = c.checked ? [...r.hari, n] : r.hari.filter(h => h !== n);
      ubah();
    };
    hari.append(el('label', {}, c, el('span', { textContent: HARI[n].slice(0, 3) })));
  });
  bukaModal(`r${no}`, r.nama || 'Kegiatan', '',
    isian('Nama kegiatan', 'nama', el('input', { maxLength: 80 })),
    hari,
    isian('Jam kirim', 'jam', el('input', { type: 'time' })),
    isian('Isi pesan', 'isi', el('textarea', { rows: 3, maxLength: 1000 })),
    el('div', { className: 'btns' },
      el('button', { type: 'button', className: 'p', textContent: 'Selesai', onclick: () => tutupModal() }),
      tombolHapus(() => {
        S.rutin.splice(S.rutin.indexOf(r), 1);
        tutupModal(true);
        ubah();
      })));
}

function gambarRutin() {
  $('daftar-rutin').replaceChildren(...S.rutin.map((r, no) => kartu({
    id: `r${no}`,
    judul: r.nama || 'Kegiatan',
    keterangan: ringkasRutin(r),
    buka: () => detailRutin(r, no)
  })));
}
$('baru').onclick = () => {
  S.rutin.push({ nama: 'Kegiatan baru', hari: [0], jam: '07:00', isi: '' });
  simpan();
  gambarRutin();
  gambarAntrean();
  detailRutin(S.rutin[S.rutin.length - 1], S.rutin.length - 1);
  modal.querySelector('input').select();
};

/* ---------- Cadangan ---------- */
$('buat').onclick = () => {
  $('cad').value = JSON.stringify(S);
  $('cad').select();
  salin($('cad').value, $('buat'));
};
$('pulih').onclick = () => {
  try {
    S = rapikan(JSON.parse($('cad').value));
    simpan();
    $('ketua').value = S.ketua;
    gambarRutin();
    gambarAntrean();
    susunBilaAsli();
    $('info-cad').textContent = 'Data dipulihkan.';
  } catch (e) {
    $('info-cad').textContent = 'Teks cadangan tidak valid. Data tidak diubah.';
  }
};

/* ---------- Navigasi ---------- */
const JUDUL = { beranda: 'Beranda', tulis: 'Tulis pengumuman', antrean: 'Antrean 14 hari', rutin: 'Kegiatan rutin' };
function buka() {
  const nama = Object.hasOwn(JUDUL, location.hash.slice(1)) ? location.hash.slice(1) : 'beranda';
  document.querySelectorAll('[data-page]').forEach(p => { p.hidden = p.dataset.page !== nama; });
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + nama) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('judul-halaman').textContent = JUDUL[nama];
  gambarAntrean();
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { tutupModal(true); buka(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) gambarAntrean(); });
// Perubahan dari tab lain di browser yang sama.
addEventListener('storage', e => {
  if (e.key !== KUNCI || !e.newValue) return;
  try { S = rapikan(JSON.parse(e.newValue)); tutupModal(true); gambarRutin(); gambarAntrean(); $('ketua').value = S.ketua; } catch (x) { /* abaikan */ }
});

/* ---------- Mulai ---------- */
if (new Date().getTimezoneOffset() !== -480) {
  peringatkan('Zona waktu perangkat bukan WITA. Jam antrean mengikuti jam perangkat ini.');
}
$('ketua').value = S.ketua;
susun();
bersihkanFoto();
gambarRutin();
buka();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
