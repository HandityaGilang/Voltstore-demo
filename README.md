# VoltStore — demo portofolio

Demo mandiri dengan data fiktif di localStorage browser. Tidak terhubung ke aplikasi MJE atau database toko.

## Preview

```powershell
cd 'D:\Projek\Voltstore demo'
npm.cmd start
```

Buka http://127.0.0.1:18820/. Tidak perlu npm install. Node.js 20+ hanya dibutuhkan untuk server preview. Ctrl+C menghentikan server yang dijalankan di terminal.

Pilih Desktop/Mobile pada bingkai, lalu Owner/Pegawai pada aplikasi. Setiap halaman memiliki petunjuk. Tombol panah melingkar mereset data contoh.

## Simulasi tersedia

Penjualan, harga manual, Cash/Transfer/QRIS, nota, cetak/PDF, stok bersama, multikategori, merek, produk belum lengkap, produk cepat, CSV stok, retur pelanggan, barang pengganti/potongan supplier, ringkasan 7/14/30 hari, produk terlaris, absensi, tim contoh, pemberitahuan, aktivitas, tema gelap.

## Fitur stok dan Forecast

- Pilih Stok barang untuk mencoba tabel, daftar, kartu, ikon gambar, tab ketersediaan, Filter dan Sort. Produk terbaru mengikuti urutan pembuatan.
- Owner dapat menambah satuan saat menyimpan produk, mengoreksi satuan tanpa konversi, dan mengimpor CSV dari Unduh CSV demo. Maksimal 500 baris, 200 KB. Gunakan data fiktif saja.
- Buka produk dan tambah stok dengan supplier lain. Harga jual baru opsional untuk owner. Stok lama keluar lebih dulu dan retur mengikuti asal barang. Data sebelum pembaruan menggunakan supplier yang tercatat.
- Forecast penjualan menampilkan 10 terlaris atau semua produk dengan penjualan bersih positif selama 1, 7, 14, 30 atau 90 hari kalender WIB. Urutan berdasarkan nilai penjualan setelah retur. Pilih satuan untuk membandingkan produk sejenis.

## Batas demo

Tidak ada login, pembayaran nyata, sinkronisasi, server toko, atau faktur pembelian. Jam berasal dari perangkat. Tim hanya daftar nama. Forecast berupa peringkat historis. Tukar barang memakai satu unit pengganti. Arsip nota mengeluarkan transaksi dari ringkasan tanpa mengembalikan stok. CSV untuk demo, bukan format impor produksi. Fitur tidak mencakup seluruh aplikasi produksi. Jangan masukkan data pribadi/asli.

Data tersimpan hanya pada browser dan alamat yang sama. Tombol reset atau penghapusan data browser menghapus percobaan.

## Hosting statis

Unggah index.html, app.html, app.js, chat.js, chat.css, guides.js, model.js, portfolio.js, portfolio.css, app.css, shared.css dan folder assets ke hosting statis. Tidak membutuhkan database/API produksi. serve.mjs, demo.test.mjs, package.json dan README.md untuk pengembangan saja. Demo belum dipublikasikan.

## Uji logika

Jalankan npm.cmd test pada folder ini.


## Tanya VoltStore

Jalankan `npm.cmd start` di folder demo dan buka http://127.0.0.1:18820/app.html. Pilih peran dan halaman lalu tekan Tanya VoltStore. Tanpa kunci, server langsung mengembalikan langkah panduan lokal. Jika endpoint tidak tersedia, halaman memakai panduan yang sama di browser. Chat hanya memberikan instruksi. Percakapan tidak ditulis ke penyimpanan aplikasi dan direset saat berganti peran, memuat ulang, atau memilih Chat baru. Riwayat tetap terlihat saat berpindah menu. Tombol bergambar balon percakapan bertanda tanya membuka panel.

Untuk ringkasan Gemini, atur GEMINI_API_KEY sebagai rahasia di lingkungan proses server lalu jalankan ulang server. Model bawaan gemini-3.1-flash-lite bisa diganti melalui GEMINI_MODEL. Alternatif lokal dengan Node 20.6+ di PowerShell, saat server berhenti:

```powershell
Copy-Item .env.example .env -NoClobber
notepad .env
node --env-file=.env serve.mjs
```

Isi nilai kunci di .env secara lokal. Node 20.12+ otomatis membaca .env saat npm.cmd start. Jangan unggah .env. Server menggunakan pertanyaan dan maksimal tiga pasang pesan terakhir untuk memilih panduan. Jika topik belum jelas, pertanyaan bantuan yang disaring dan judul topik sebelumnya dikirim ke Gemini untuk klasifikasi. Untuk merangkum, Gemini menerima pertanyaan baku dan langkah panduan. Penyaringan tidak menjamin semua data pribadi tersamarkan. Jangan ketik identitas atau detail transaksi. Server mengambil judul dan kutipan dari guides.js. Jika Gemini gagal atau lewat 8 detik, server mengembalikan panduan langsung.

### Publikasi

Hosting statis saja menjalankan panduan lokal. Untuk Gemini, sediakan backend Node dengan serve.mjs, help.mjs dan guides.js atau petakan fungsi server ke POST /api/help pada origin yang sama melalui HTTPS. Server lokal mendengarkan 127.0.0.1 dan PORT (default 18820), cocok di belakang reverse proxy pada mesin yang sama. Atur rahasia di hosting backend dan batasi laju permintaan serta kuota Gemini sebelum membuka akses publik. Jangan masukkan kunci ke JavaScript browser atau konfigurasi build publik.

Body JSON berisi question (1-500 karakter), page (misalnya sale, receipts, stock, returns), role (owner atau employee), dan history opsional (maksimal enam pesan berisi role user/assistant, text, dan topic berupa judul panduan untuk jawaban). Mode demo hanya menentukan panduan. Respons berisi mode, answer, dan source bila ada panduan. Untuk pengujian manual buka help-ui.test.html hanya di localhost dengan mode panduan tanpa kunci. Halaman uji memakai iframe 1200 dan 375 piksel, tidak menyimpan transaksi. Jangan sertakan halaman pengujian dalam unggahan statis.
