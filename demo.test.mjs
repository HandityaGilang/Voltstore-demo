import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,sale,returnItem,settle,useCredit,metrics,attend,day} from './model.js';
test('penjualan dan nomor unik',()=>{const s=seed(),stock=s.products[0].stock,a=sale(s,[{id:1,qty:2}],{payment:'QRIS'}),b=sale(s,[{id:1,qty:1}]);assert.equal(s.products[0].stock,stock-3);assert.notEqual(a.id,b.id);assert.equal(a.total,64000);});
test('validasi tidak mengubah data',()=>{const s=seed(),before=JSON.stringify(s);assert.throws(()=>sale(s,[{id:1,qty:999}]));assert.throws(()=>sale(s,[{id:1,qty:1}],{manual:true}));assert.equal(JSON.stringify(s),before);});
test('harga manual dan status belum lengkap',()=>{const s=seed();assert.equal(sale(s,[{id:1,qty:2,price:25000}],{manual:true,customer:'Budi'}).total,50000);s.products[0].incomplete=true;assert.throws(()=>sale(s,[{id:1,qty:1}]));});
test('retur tanpa stok jual',()=>{const s=seed(),x=sale(s,[{id:2,qty:2}]),stock=s.products[1].stock,m=metrics(s);returnItem(s,{saleId:x.id,index:0,qty:1,reason:'Rusak'});assert.equal(s.products[1].stock,stock);assert.equal(metrics(s).net,m.net-18000);assert.throws(()=>returnItem(s,{saleId:x.id,index:0,qty:2,reason:'Rusak'}));});
test('tukar barang dan selisih',()=>{const s=seed(),x=sale(s,[{id:2,qty:1}]),stock=s.products[0].stock,r=returnItem(s,{saleId:x.id,index:0,qty:1,reason:'Rusak',kind:'exchange',replacementId:1});assert.equal(r.difference,14000);assert.ok(r.replacementId);assert.equal(s.products[0].stock,stock-1);});
test('barang supplier diterima sekali',()=>{const s=seed(),stock=s.products[0].stock;settle(s,'RT-0001','goods');assert.equal(s.products[0].stock,stock+1);assert.throws(()=>settle(s,'RT-0001','goods'));});
test('potongan bukan omzet',()=>{const s=seed(),m=metrics(s);settle(s,'RT-0001','credit',30000);useCredit(s,'RT-0001',10000);assert.deepEqual(metrics(s),m);assert.throws(()=>useCredit(s,'RT-0001',21000));});
test('arsip mempengaruhi ringkasan',()=>{const s=seed(),x=sale(s,[{id:2,qty:1}]),m=metrics(s);x.archived=true;assert.equal(metrics(s).net,m.net-x.total);});
test('urutan kehadiran',()=>{const s=seed();assert.throws(()=>attend(s,'out'));attend(s,'in',{store:'Gebang'});attend(s,'overtime');attend(s,'out');assert.equal(s.attendance['Dina-'+day()].status,'Selesai');assert.throws(()=>attend(s,'in',{store:'Gebang'}));});
test('izin memerlukan alasan dan data serializable',()=>{const s=seed();assert.throws(()=>attend(s,'leave',{store:'Gebang'}));attend(s,'leave',{store:'Gebang',reason:'Sakit'});assert.deepEqual(JSON.parse(JSON.stringify(s)),s);});

import {receive,forecast,importDemo} from './model.js';
test('FIFO, harga lama dan dua supplier pada satu retur',()=>{
 const s=seed(),p=s.products[0];p.stock=1;const old=p.supplier;
 const note=sale(s,[{id:p.id,qty:1}]);receive(p,1,old);receive(p,3,'Baru');p.supplier='Baru';p.price=42000;
 assert.equal(note.total,32000);
 const x=sale(s,[{id:p.id,qty:3}]);returnItem(s,{saleId:x.id,index:0,qty:3,reason:'Rusak'});
 assert.deepEqual(s.returns.slice(0,2).map(r=>[r.supplier,r.qty]),[[old,1],['Baru',2]]);assert.equal(p.stock,1);
});
test('Forecast bersih, batas sepuluh, satuan, arsip',()=>{
 const s=seed();s.sales=[];s.returns=[];
 for(const p of s.products){p.stock=4;sale(s,[{id:p.id,qty:2}]);}
 assert.equal(forecast(s,7).length,10);assert.equal(forecast(s,7,'',0).length,12);
 const x=s.sales.find(x=>x.items[0].unit==='meter');returnItem(s,{saleId:x.id,index:0,qty:1,reason:'Rusak'});
 assert.equal(forecast(s,7,'meter')[0].value,x.total/2);x.archived=true;assert.equal(forecast(s,7,'meter').length,0);
});
test('CSV satuan baru dan pembatalan impor jika ada kesalahan',()=>{
 const s=seed(),csv='SKU,Nama,Merek,Kategori,Stok,Satuan,Harga jual,Belum lengkap\nAA,Contoh,Demo,Lampu,5,pack,15000,Tidak';
 assert.equal(importDemo(s,csv).products.at(-1).unit,'pack');assert.throws(()=>importDemo(s,csv+'\nAA'));assert.equal(s.products.length,12);
});
