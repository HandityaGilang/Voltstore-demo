const guides=[
 ['stock','Impor CSV stok',/\b(csv|impor|import|ngimpor|mengimpor|unggah stok)\b/,[
 'Hanya Owner yang dapat melihat Impor CSV. Dalam mode Pegawai, tombol ini tidak muncul.',
 'Pilih Owner di bagian atas demo, lalu buka Stok barang → Unduh CSV untuk mendapatkan format contoh.',
 'Gunakan data fiktif, maksimal 500 produk dan 200 KB. SKU yang sama memperbarui stok.',
 'Klik Impor CSV, pilih file, lalu klik Impor data.']],
 ['returns','Tindak lanjut supplier',/tindak lanjut|potongan|retur.*supplier|supplier.*retur/,[
 'Hanya Owner yang bisa menindaklanjuti retur supplier. Pegawai bisa melihat Laporan retur.',
 'Buka Laporan retur → Tindak lanjut untuk barang yang belum diselesaikan.',
 'Pilih Barang baru diterima atau Potongan pembelian berikutnya. Untuk potongan, isi nominal.',
 'Klik Simpan penyelesaian. Gunakan Pakai potongan saat saldo dipakai.']],
 ['receipts','Arsip nota',/arsip|hapus nota/,[
 'Hanya Owner yang bisa mengarsipkan nota. Buka Nota → Buka → Arsipkan nota.',
 'Periksa dampaknya, centang konfirmasi lalu pilih Ya, arsipkan. Nilai nota dan retur terkait keluar dari ringkasan. Stok tidak kembali otomatis.']],
 ['returns','Retur pelanggan dari nota',/retur|tukar barang|pengembalian|refund|kembalikan barang/,[
 'Di Nota, pilih Buka pada transaksi yang belum diarsipkan, lalu Catat retur.',
 'Pilih Barang asal, isi Jumlah dikembalikan dan Alasan retur.',
 'Pilih Pengembalian uang atau Tukar barang. Untuk penukaran, pilih satu unit Barang pengganti.',
 'Klik Simpan retur. Barang masuk Laporan retur sesuai supplier dan tidak kembali ke stok jual.']],
 ['receipts','Membuka dan mencetak nota',/cetak|print|pdf|struk|nota/,[
 'Buka menu Nota dan cari nomor transaksi.',
 'Klik Buka, lalu pilih Cetak / PDF.',
 'Pilih printer atau Simpan sebagai PDF jika tersedia di dialog cetak browser.']],
 ['stock','Produk dan satuan jual',/satuan|tambah produk baru|buat produk|edit produk|produk cepat|belum lengkap/,[
 'Di Stok barang, Owner memilih + Produk atau membuka produk lalu Edit produk.',
 'Pilih Satuan jual atau isi + Satuan baru. Perubahan satuan tidak mengonversi jumlah atau harga.',
 'Isi kategori, supplier dan harga, lalu Simpan produk. Tandai Belum lengkap jika belum siap dijual.',
 'Pegawai dapat memilih + Produk cepat, mengisi nama dan harga lalu Kirim usulan untuk diperiksa Owner.']],
 ['stock','Menyesuaikan stok dan supplier',/stok|stock|supplier|persediaan/,[
 'Di Stok barang, cari produk lalu tekan baris atau kartunya.',
 'Pilih Tambah stok atau Kurangi stok dan isi Jumlah.',
 'Untuk stok masuk, centang Ganti supplier untuk stok tambahan jika perlu. Hanya Owner dapat mengisi harga jual baru untuk seluruh stok.',
 'Periksa jumlah lalu klik Simpan stok.']],
 ['sale','Penjualan dan pembayaran',/jual|keranjang|harga manual|tambah produk|transaksi|belanjaan|barang (yang |yg )?dibeli|kasir|checkout|masuk(in|kan) barang/,[
 'Buka Penjualan → + Tambah produk. Pilih barang dan atur jumlah di Keranjang.',
 'Pilih Cash, Transfer atau QRIS. Jika memakai Gunakan harga manual, isi nama pembeli.',
 'Klik Simpan & buka nota. Untuk harga manual, isi harga per unit lalu klik Simpan transaksi.']]
];
const payments=['Cash','Transfer','QRIS'];
for(const method of payments){
 guides.push(['sale','Pembayaran dengan '+method,new RegExp(method==='Cash'?'cash|tunai':method.toLowerCase()),[
  'Di Penjualan, pilih '+method+' pada bagian Pembayaran.',
  'Pastikan barang dan jumlah di Keranjang sudah benar. Demo hanya mencatat metode pembayaran.',
  'Klik Simpan & buka nota. Jika memakai harga manual, isi harga per unit lalu Simpan transaksi.'
 ]]);
}
guides.push(['sale','Memilih metode pembayaran',/bayar|pembayaran|metode/,[
 'Di Penjualan, lihat bagian Pembayaran setelah mengisi Keranjang.',
 'Pilih Cash untuk tunai, Transfer untuk transfer bank, atau QRIS untuk pembayaran QR.',
 'Klik Simpan & buka nota. Jika memakai harga manual, isi nama pembeli dahulu, lalu isi harga dan pilih Simpan transaksi.'
]]);
const contextual=new Map([['sale',guides[7]],['stock',guides[6]],['receipts',guides[4]],['returns',guides[3]]]);
const vagueWords=new Set('yang yg terus lalu nah trus ini itu di sini disini halaman menu tombol cara caranya pakai pake gimana gmn bagaimana ya nih dong buat menggunakan bantu panduan pilih dipilih mana selanjutnya setelah lanjut apa klik saya harus kalo kalau kok aja'.split(' '));
export const missing='Saya belum menemukan panduan untuk pertanyaan itu.';
export const clarify='Mau dibantu soal penjualan, pembayaran, nota, stok, impor CSV, atau retur?';
export const welcome={
 mode:'welcome',
 answer:'Hai! 👋 Tenang, saya bantu pelan-pelan. Kamu sedang ingin melakukan apa?',
 choices:['🛒 Melakukan penjualan','📦 Memasukkan stok barang','🧾 Mencetak nota','💳 Mencatat pembayaran','🔄 Melakukan retur'],
 closing:'Kamu juga boleh langsung ceritakan kesulitannya.'
};
function needsOrientation(q){
 const words=q.normalize('NFKC').replace(/(.)\1{2,}/gu,'$1').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 const greeting=/^(?:ha+i+|ha+lo+|he+llo*|hi+|hey+|hei|p|permisi|assalamualaikum|selamat|pagi|siang|sore|malam|min|admin|kak|bang|bot|voltstore|dong|tes|test|ada|orang|di|sini)$/;
 const lost=/\b(?:bingung|binggung|bngung|bngng|kebingungan|blank|awam|pemula|gaptek|tersesat|kesulitan|stuck|buntu|ribet|pusing|help|tolong|bantu\w*|ajarin|ajari|panduin|tuntun\w*|bingungin|lost|confused)\b/;
 const uncertain=/\b(?:belum|blm|tidak|tak|g+a+k*|g|gk|ngg?a+k*|ngk|engg?a+k*|ndak|kurang|gak|ga)\s*(?:(?:begitu|terlalu|paham banget|pernah|bisa|tau|tahu)\s+)?(?:ngerti|mengerti|mudeng|paham|faham|tau|tahu|bisa|kenal|ngeh|pake|pakai|mengenal|berpengalaman|dipahami|dipake|pahaminnya)/;
 const starting=/baru (?:pertama|di sini|disini|coba|mencoba|pakai|pake|gunain|belajar|masuk)|pertama kali|mulai (?:nya )?(?:dari|di|gimana)|dari mana|cara (?:pakai|pake|menggunakan|gunain)|cara kerja|harus (?:apa|ngapain)|bisa apa|apa aja|apa saja|ini (?:apaan|buat apa)|gimana (?:pake|pakai|caranya)/;
 return words.split(' ').every(word=>greeting.test(word))||lost.test(words)||uncertain.test(words)||starting.test(words);
}
export function findGuide(question,page,role,history=[]){
 const q=question.toLowerCase().replace(/[?!.,]/g,' ').trim().replace(/\s+/g,' ');
 const last=history.findLast(m=>m.role==='assistant');
 const prior=guides.find(g=>g[1]===last?.topic)||
  (!last&&guides.find(g=>g[2].test(history.findLast(m=>m.role==='user')?.text.toLowerCase()||'')));
 const here=contextual.get(page);
 const payment=guides.slice(8).find(g=>g[2].test(q));
 let match=guides.find(g=>g[2].test(q));
 if(payment&&(!match||match[0]==='sale')&&!q.includes('harga manual'))match=payment;
 if(!match&&/^(bantu|tolong|help|bantu dong|bantu saya|bantu aku)$/.test(q))return welcome;
 if(!match&&q&&q.split(' ').every(word=>vagueWords.has(word))){
  match=(/di sini|disini|halaman ini|menu ini/.test(q)?here:prior)||here;
  if(!match)return {clarify:true};
  if(match===contextual.get('sale')&&/pilih|mana|selanjutnya|lanjut|terus/.test(q))match=guides.at(-1);
 }
 if(!match&&needsOrientation(q))return welcome;
 if(!match)return null;
 return guideFor(match,role);
}
export const titles=guides.map(g=>g[1]);
export function fromTitle(title,role){
 const match=guides.find(g=>g[1]===title);
 return match?guideFor(match,role):null;
}
function guideFor(match,role){
 const [,title,,steps]=match;
 const text=role==='employee'&&guides.indexOf(match)<3?[steps[0].split(' Buka Nota')[0],'Minta Owner melakukannya atau pilih Owner di bagian atas untuk mencoba mode tersebut.']:steps;
 return {title,steps:text,quote:text[0]};
}
