# Website JChicken Jimbaran

Situs statis satu halaman: menu, lokasi, big order, dan ajakan memesan lewat aplikasi MyJCK.

## Mengubah isi

| Yang diubah | Berkas |
| --- | --- |
| Alamat, telepon, jam buka, nomor WhatsApp, tautan GoFood / GrabFood / ShopeeFood, pengumuman | `data/toko.json` |
| Menu dan harga (sebelum pajak) | `data/menu.json` |

- `ojekOnline[].url`: isi dengan tautan halaman outlet Jimbaran. Selama kosong, tombol membuka beranda layanan.
- `jamBuka`: jam buka dan tutup, format `"08:00"`. Isi `null` bila belum pasti.
- `pengumuman`: bila diisi, tampil sebagai pita di atas halaman.

## Menjalankan

```
node build.mjs
```

Hasilnya ada di `dist/`. Butuh Node 18 ke atas, tanpa dependensi. Di Vercel, `vercel.json` sudah mengatur semuanya.
Untuk hosting lain, setel `SITE_URL` (contoh `https://domain-anda.com`) agar gambar pratinjau tautan ikut aktif.

Foto di `src/foto` dan logo berasal dari materi resmi JChicken (MyJCK). `member` pada menu adalah harga anggota Ayam King.

Setelah menambah atau mengganti foto, jalankan `python3 skrip/kecilkan-foto.py` (butuh Pillow) untuk membuat ukuran kecilnya.

Berkas di `dist/aset` disimpan browser selama setahun. Namanya berubah otomatis bila isinya berubah, jadi pengunjung selalu mendapat versi terbaru.

Ikon di `src/ikon` memakai logo resmi tiap layanan (sumber: simple-icons dan gilbarbara/logos). GoFood dan ShopeeFood memakai logo induknya, Gojek dan Shopee.

Kode QR (`src/qr-*.svg`) memuat tautan App Store dan Google Play; buat ulang bila tautan aplikasinya berubah.
Font Poppins berlisensi OFL (`src/font/LICENSE`).
