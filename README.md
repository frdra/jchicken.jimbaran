# Website JChicken Jimbaran

Situs statis satu halaman: menu, lokasi, big order, dan ajakan memesan lewat aplikasi MyJCK.

## Mengubah isi

| Yang diubah | Berkas |
| --- | --- |
| Alamat, telepon, jam buka, nomor WhatsApp, tautan GoFood / GrabFood / ShopeeFood, pengumuman | `data/toko.json` |
| Menu dan harga (sebelum pajak) | `data/menu.json` |

- `ojekOnline[].url`: isi dengan tautan halaman outlet Jimbaran. Selama kosong, tombol membuka beranda layanan.
- `jamBuka`: contoh `"setiap hari, 10.00 sampai 22.00"`. Selama kosong, situs meminta pengunjung menghubungi outlet.
- `pengumuman`: bila diisi, tampil sebagai pita di atas halaman.

## Menjalankan

```
node build.mjs
```

Hasilnya ada di `dist/`. Butuh Node 18 ke atas, tanpa dependensi. Di Vercel, `vercel.json` sudah mengatur semuanya.
Untuk hosting lain, setel `SITE_URL` (contoh `https://domain-anda.com`) agar gambar pratinjau tautan ikut aktif.

Kode QR (`src/qr-*.svg`) memuat tautan App Store dan Google Play; buat ulang bila tautan aplikasinya berubah.
Font Poppins berlisensi OFL (`src/font/LICENSE`).
