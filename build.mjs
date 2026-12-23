// Membangun situs statis ke folder dist/. Jalankan: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';

const baca = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const toko = JSON.parse(baca('data/toko.json'));
const menu = JSON.parse(baca('data/menu.json'));
const situs = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || '';

const dist = new URL('dist/', import.meta.url);
rmSync(dist, { recursive: true, force: true });
mkdirSync(new URL('aset/', dist), { recursive: true });

// Nama berkas memuat sidik isinya, jadi browser boleh menyimpannya setahun (lihat vercel.json):
// begitu isinya berubah, namanya ikut berubah dan pengunjung langsung mendapat yang baru.
const aset = (p) => {
  const isi = readFileSync(new URL(`src/${p}`, import.meta.url));
  const nama = `aset/${basename(p).replace(/(\.\w+)$/, `-${createHash('sha256').update(isi).digest('hex').slice(0, 10)}$1`)}`;
  writeFileSync(new URL(nama, dist), isi);
  return nama;
};
const srcset = (n, lebar, penuh) => [
  ...lebar.map((l) => [`foto/kecil/${n}-${l}.webp`, l]).filter(([p]) => existsSync(new URL(`src/${p}`, import.meta.url))),
  [`foto/${n}.webp`, penuh],
].map(([p, l]) => `${aset(p)} ${l}w`).join(', ');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const angka = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const rp = (n) => `Rp${angka(n)}`;
const balon = (n, kelas = '') => {
  const [a, b] = angka(n).split('.');
  return `<span class="balon ${kelas}"><span class="sr">${rp(n)}</span><span aria-hidden="true">${a}<sup>.${b}</sup></span></span>`;
};
const suka = (x) => (x.favorit ? ' <span class="suka">Favorit</span>' : '');
// Lebar tampil tiap jenis foto, supaya browser memilih berkas terkecil yang masih tajam.
const lebarFoto = {
  utuh: '(max-width: 900px) 45vw, 278px',
  rasa: '78px',
  keluarga: '(max-width: 640px) 112px, 220px',
  sampul: '(max-width: 640px) 92vw, (max-width: 1200px) 46vw, 552px',
  acara: '(max-width: 900px) 92vw, 526px',
};
const foto = (n, alt, jenis) => `<img${jenis === 'sampul' ? ' class="sampul"' : ''} src="${aset(`foto/${n}.webp`)}" srcset="${srcset(n, [160, 320], 640)}" sizes="${lebarFoto[jenis]}" alt="${esc(alt)}" width="640" height="528" loading="lazy" decoding="async">`;
const ikon = (n) => `<img class="ikon" src="${aset(`ikon/${n}.svg`)}" alt="" width="40" height="40" loading="lazy">`;
const member = (x) => (x.member ? `Member Ayam King ${rp(x.member)}` : '');
const jam = toko.jamBuka && `${toko.jamBuka.buka}–${toko.jamBuka.tutup}`.replaceAll(':', '.');
const luar = 'target="_blank" rel="noopener"';

const a = toko.alamat;
const alamat = `${a.jalan}, ${a.wilayah}, ${a.kota}, ${a.provinsi} ${a.kodePos}`;
const telp = toko.telepon.replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3');
const { lat, lng } = toko.koordinat;
const deskripsi = `Menu dan harga ${toko.nama}, lokasi outlet di ${a.jalan}, dan pesanan besar untuk acara. Pesan lewat aplikasi MyJCK tanpa markup ojek online.`;

const utuh = menu.utuh.map((m) => `<li class="utuh">
  ${foto(m.foto, `${m.nama}, ayam goreng utuh`, 'utuh')}
  <h4>${esc(m.nama)}${suka(m)}</h4>
  ${balon(m.harga, 'besar')}
  <p>${m.setengah ? `Setengah ekor ${rp(m.setengah)}` : member(m) || 'Satu ekor utuh'}</p>
</li>`).join('');

const t = menu.turbo;
const turbo = `<div class="gulir" tabindex="0" role="region" aria-label="Tabel harga Turbo Chicken"><table>
<thead><tr><th scope="col">Rasa</th>${t.paket.map((p) => `<th scope="col">Paket ${p.kode}<small>${esc(p.isi)}</small></th>`).join('')}<th scope="col">Satuan<small>paha bawah / sayap</small></th><th scope="col">Satuan<small>paha atas / dada</small></th></tr></thead>
<tbody>${t.rasa.map((r) => `<tr><th scope="row"><span class="rasa">${foto(r.foto, '', 'rasa')}<span>${esc(r.nama)}${suka(r)}</span></span></th>${['A', 'B', 'C', 'kecil', 'besar'].map((k) => `<td>${rp(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const keluarga = menu.keluarga.map((k) => `<li class="keluarga${k.favorit ? ' utama' : ''}">
  ${foto(k.foto, k.nama, 'keluarga')}
  <div><h4>${esc(k.nama)}${suka(k)}</h4><p class="untuk">Nasi dan teh untuk ${k.orang} orang</p><p>${k.isi.map(esc).join(', ')}</p></div>
  <div class="harga">${balon(k.harga)}<small>${member(k)}</small></div>
</li>`).join('');

const kategori = menu.kategori.map((k) => `<section class="kat" id="${k.id}" aria-labelledby="j-${k.id}">
  <h3 id="j-${k.id}">${esc(k.nama)}</h3>
  ${k.foto ? foto(k.foto, k.nama, 'sampul') : ''}<ul class="daftar">${k.item.map((i) => `<li><span class="nm">${esc(i.nama)}${suka(i)}${i.ket ? `<small>${esc(i.ket)}</small>` : ''}${i.member ? `<small>${member(i)}</small>` : ''}</span><span class="hr">${rp(i.harga)}</span></li>`).join('')}</ul>
</section>`).join('');

const chip = [['utuh', 'Ayam utuh'], ['turbo', 'Turbo Chicken'], ['keluarga', 'Paket keluarga'], ...menu.kategori.map((k) => [k.id, k.nama])]
  .map(([id, n]) => `<li><a href="#${id}">${esc(n)}</a></li>`).join('');

const ojek = toko.ojekOnline.map((o) => `<li><a href="${esc(o.url || o.beranda)}" ${luar}>${ikon(o.nama.toLowerCase())}<b>${esc(o.nama)}</b><span>${o.url ? 'Buka halaman outlet' : `Cari “${esc(toko.nama)}”`}</span></a></li>`).join('');

const paket = [
  ...menu.keluarga.map((k) => ({ id: k.id, nama: k.nama, orang: k.orang, harga: k.harga, ket: `untuk ${k.orang} orang` })),
  { id: 'boxA', nama: 'Box Original A', orang: 1, harga: t.rasa[0].A, ket: t.paket[0].isi },
  { id: 'boxB', nama: 'Box Original B', orang: 1, harga: t.rasa[0].B, ket: t.paket[1].isi },
];
const langkah = paket.map((p) => `<li class="langkah"><div><b>${esc(p.nama)}</b><small>${rp(p.harga)}, ${esc(p.ket)}</small></div>
  <div class="hitung"><button type="button" data-ubah="-1" data-id="${p.id}" aria-label="Kurangi ${esc(p.nama)}">−</button><output id="q-${p.id}">0</output><button type="button" data-ubah="1" data-id="${p.id}" aria-label="Tambah ${esc(p.nama)}">+</button></div></li>`).join('');

const qr = (k) => baca(`src/qr-${k}.svg`).replace(/<\?xml.*?\?>|<!DOCTYPE.*?>/g, '').replace('<svg ', '<svg aria-hidden="true" ');

const skema = {
  '@context': 'https://schema.org', '@type': 'FastFoodRestaurant', name: toko.nama, servesCuisine: 'Ayam goreng',
  telephone: `+62${toko.telepon.slice(1)}`, hasMap: toko.maps, priceRange: 'Rp',
  address: { '@type': 'PostalAddress', streetAddress: a.jalan, addressLocality: 'Jimbaran', addressRegion: a.provinsi, postalCode: a.kodePos, addressCountry: 'ID' },
  geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng },
  ...(toko.jamBuka && { openingHours: `Mo-Su ${toko.jamBuka.buka}-${toko.jamBuka.tutup}` }),
  ...(situs && { url: situs, hasMenu: `${situs}/#menu` }),
};
const gaya = baca('src/style.css').replace(/url\(([^)]+)\)/g, (_, p) => `url(${aset(p)})`);
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(toko.nama)}: menu, lokasi, dan big order</title>
<meta name="description" content="${esc(deskripsi)}">
<meta name="theme-color" content="#c63d70">
<meta property="og:type" content="website"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(toko.nama)}"><meta property="og:description" content="${esc(deskripsi)}">
${situs ? `<link rel="canonical" href="${situs}/"><meta property="og:url" content="${situs}/"><meta property="og:image" content="${situs}/og.jpg"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
${[800, 400, 600].map((b) => `<link rel="preload" href="${aset(`font/poppins-latin-${b}-normal.woff2`)}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<style>${gaya}</style>
<script type="application/ld+json">${json(skema)}</script>
</head>
<body>
<a class="lewati" href="#menu">Langsung ke menu</a>
${toko.pengumuman ? `<p class="pengumuman">${esc(toko.pengumuman)}</p>` : ''}
<header class="atas"><div class="lebar">
  <a class="merek" href="#awal"><i role="img" aria-label="J.Chicken"></i><span>Jimbaran</span></a>
  <nav aria-label="Utama"><a href="#menu">Menu</a><a href="#lokasi">Lokasi</a><a href="#big-order">Big order</a></nav>
  <a class="tombol biru" href="#pesan" data-app>Pesan di MyJCK</a>
</div></header>
<main>
<section class="hero" id="awal"><div class="lebar">
  <div class="kata">
    <h1>Ayam goreng J.Chicken di Jimbaran</h1>
    <p>Pesan lewat aplikasi MyJCK dan bayar harga menu JChicken, tanpa markup ojek online.${jam ? ` Buka ${jam}.` : ''}</p>
    <div class="aksi"><a class="tombol biru" href="#pesan" data-app>Pesan di aplikasi MyJCK</a><a class="tombol garis" href="#menu">Lihat menu</a></div>
  </div></div>
  <div class="gambar"><img src="${aset('foto/hero.webp')}" srcset="${srcset('hero', [640, 960, 1280], 1600)}" sizes="(max-width: 900px) 80vw, 54vw" alt="Paket ayam goreng J.Chicken dengan nasi dan es teh" width="1600" height="1351" fetchpriority="high"></div>
</section>

<section class="pesan" id="pesan" aria-labelledby="j-pesan"><div class="lebar">
  <div class="app">
    <div><h2 id="j-pesan">Paling hemat lewat MyJCK</h2>
    <p>Harga di GoFood, GrabFood, dan ShopeeFood biasanya sudah dinaikkan. Di aplikasi MyJCK kamu memesan langsung ke JChicken, bayar di aplikasi, dan bisa memakai voucher yang sedang berlaku.</p></div>
    <ul class="unduh">
      <li><div class="qr">${qr('ios')}</div><a class="tombol putih" href="${esc(toko.aplikasi.ios)}" ${luar}>${ikon('app-store')}<span><small>Untuk iPhone</small>App Store</span></a></li>
      <li><div class="qr">${qr('android')}</div><a class="tombol putih" href="${esc(toko.aplikasi.android)}" ${luar}>${ikon('google-play')}<span><small>Untuk Android</small>Google Play</span></a></li>
    </ul>
  </div>
  <div class="ojek"><h3>Sudah nyaman pakai ojek online?</h3><p>Silakan, pesananmu tetap kami layani. Harga mengikuti masing-masing aplikasi.</p><ul>${ojek}</ul></div>
</div></section>

<section class="menu" id="menu" aria-labelledby="j-menu"><div class="lebar">
  <h2 id="j-menu">Menu dan harga</h2>
  <p class="catatan">Harga belum termasuk pajak dan bisa berubah. Harga member berlaku untuk anggota Ayam King di aplikasi MyJCK, tempat harga terbaru selalu ditampilkan.</p>
</div>
<nav class="chip" aria-label="Kategori menu"><ul class="lebar">${chip}</ul></nav>
<div class="lebar">
  <section class="kat" id="utuh" aria-labelledby="j-utuh"><h3 id="j-utuh">King Whole Chicken</h3><p class="ket">Satu ekor ayam goreng renyah, pilih rasanya.</p><ul class="baris-utuh">${utuh}</ul></section>
  <section class="kat" id="turbo" aria-labelledby="j-turbo"><h3 id="j-turbo">Turbo Chicken</h3><p class="ket">Paket ayam dan nasi untuk satu orang.</p>${turbo}</section>
  <section class="kat" id="keluarga" aria-labelledby="j-keluarga"><h3 id="j-keluarga">Paket keluarga</h3><ul class="baris-keluarga">${keluarga}</ul></section>
  <div class="kolom">${kategori}</div>
</div></section>

<section class="big" id="big-order" aria-labelledby="j-big"><div class="lebar">
  <div class="kata"><h2 id="j-big">Big order untuk acara</h2>
    <p>Untuk ulang tahun, kantor, sekolah, atau arisan. Isi jumlah orang, kami susunkan paketnya, lalu kirim ke admin lewat WhatsApp.</p>${foto('berempat', 'Ayam goreng, nasi, dan es teh untuk makan bareng', 'acara')}</div>
  <form id="form-big">
    <div class="dua"><label>Jumlah orang<input type="number" name="orang" min="1" max="2000" value="30" inputmode="numeric" required></label>
    <label>Nama<input name="nama" autocomplete="name" required></label></div>
    <div class="dua"><label>Tanggal<input type="date" name="tanggal" required></label><label>Jam<input type="time" name="jam" ${toko.jamBuka ? `min="${toko.jamBuka.buka}" max="${toko.jamBuka.tutup}" ` : ''}required></label></div>
    <fieldset><legend>Cara makan</legend><label class="pil"><input type="radio" name="gaya" value="bareng" checked><span>Makan bareng</span></label><label class="pil"><input type="radio" name="gaya" value="box"><span>Box per orang</span></label></fieldset>
    <fieldset><legend>Pengambilan</legend><label class="pil"><input type="radio" name="ambil" value="Ambil di outlet" checked><span>Ambil di outlet</span></label><label class="pil"><input type="radio" name="ambil" value="Mau tanya opsi diantar"><span>Tanya opsi diantar</span></label></fieldset>
    <ul class="paket" aria-label="Pilihan paket">${langkah}</ul>
    <label>Catatan<textarea name="catatan" rows="2" placeholder="Contoh: tambah sambal, alamat antar"></textarea></label>
    <div class="total" aria-live="polite"><span id="cukup"></span><strong id="total"></strong><small>Perkiraan sebelum pajak. Harga akhir dikonfirmasi admin.</small></div>
    <button class="tombol biru penuh" type="submit">Kirim lewat WhatsApp</button>
    <p class="galat" id="galat" role="alert"></p>
  </form>
</div></section>

<section class="lokasi" id="lokasi" aria-labelledby="j-lokasi"><div class="lebar">
  <div><h2 id="j-lokasi">Lokasi outlet Jimbaran</h2>
    <address>${esc(a.jalan)}<br>${esc(a.wilayah)}<br>${esc(a.kota)}, ${esc(a.provinsi)} ${a.kodePos}</address>
    <p>${jam ? `Buka ${jam} WITA` : 'Hubungi outlet untuk memastikan jam buka sebelum datang.'}</p>
    <div class="aksi"><a class="tombol biru" href="${esc(toko.maps)}" ${luar}>Buka di Google Maps</a><a class="tombol tepi" href="tel:+62${toko.telepon.slice(1)}">Telepon ${telp}</a></div>
  </div>
  <iframe title="Peta lokasi ${esc(toko.nama)}" src="https://www.google.com/maps?q=${lat},${lng}&amp;z=17&amp;hl=id&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
</div></section>
</main>
<footer><div class="lebar"><p><b>${esc(toko.nama)}</b><br>${esc(alamat)}</p><p><a href="${esc(toko.instagram)}" ${luar}>Instagram @jchicken.id</a><a href="${esc(toko.tiktok)}" ${luar}>TikTok @jchicken.id</a></p></div></footer>
<div class="bawah"><a class="tombol biru" href="#pesan" data-app>Pesan di MyJCK</a><a class="tombol tepi" href="#big-order">Big order</a></div>
<script id="data" type="application/json">${json({ paket, wa: toko.whatsappBigOrder, app: toko.aplikasi, nama: toko.nama })}</script>
<script src="${aset('app.js')}" defer></script>
</body></html>`;

writeFileSync(new URL('index.html', dist), html);
for (const f of ['favicon.png', 'apple-touch-icon.png', 'og.jpg']) cpSync(new URL(`src/${f}`, import.meta.url), new URL(f, dist));
writeFileSync(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n`);
console.log(`Selesai: dist/index.html (${Math.round(html.length / 1024)} KB)`);
