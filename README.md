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

## Batas demo

Tidak ada login, pembayaran nyata, sinkronisasi, server toko, atau faktur pembelian. Jam berasal dari perangkat. Tim hanya daftar nama. Forecast berupa peringkat historis. Tukar barang memakai satu unit pengganti. Arsip nota mengeluarkan transaksi dari ringkasan tanpa mengembalikan stok. CSV untuk demo, bukan format impor produksi. Fitur tidak mencakup seluruh aplikasi produksi. Jangan masukkan data pribadi/asli.

Data tersimpan hanya pada browser dan alamat yang sama. Tombol reset atau penghapusan data browser menghapus percobaan.

## Hosting statis

Unggah index.html, app.html, app.js, model.js, portfolio.js, portfolio.css, app.css, shared.css dan folder assets ke hosting statis. Tidak membutuhkan database/API produksi. serve.mjs, demo.test.mjs, package.json dan README.md untuk pengembangan saja. Demo belum dipublikasikan.

## Uji logika

Jalankan npm.cmd test pada folder ini.
