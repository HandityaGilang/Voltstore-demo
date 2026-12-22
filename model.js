export const money=n=>'Rp'+Number(n).toLocaleString('id-ID');
export const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
const assert=(value,message)=>{if(!value)throw Error(message);};
const positive=n=>Number.isFinite(n)&&n>0;
export function origins(p){return p.origins??(p.stock?[{supplier:p.supplier,qty:p.stock}]:[]);}
export function receive(p,qty,supplier){
 assert(positive(qty)&&(p.unit==='meter'||Number.isInteger(qty)),'Jumlah tidak valid.');
 p.origins=[...origins(p),{supplier,qty}];p.stock=+(p.stock+qty).toFixed(3);
}
export function withdraw(p,qty){
 assert(positive(qty)&&qty<=p.stock&&(p.unit==='meter'||Number.isInteger(qty)),'Periksa jumlah dan stok tersedia.');
 const taken=[],rest=[];let left=qty;
 for(const b of origins(p)){const n=Math.min(left,b.qty);if(n>0)taken.push({...b,qty:n});if(b.qty>n)rest.push({...b,qty:+(b.qty-n).toFixed(3)});left=+(left-n).toFixed(3);}
 p.origins=rest;p.stock=+(p.stock-qty).toFixed(3);return taken;
}
export function forecast(s,days,unit='',limit=10){
 const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
 const start=Date.parse(today+'T00:00:00+07:00')-(days-1)*86400000;
 const active=s.sales.filter(x=>!x.archived),ids=new Set(active.map(x=>x.id));
 const rows=new Map(s.products.map(p=>[p.id,{p,qty:0,value:0}]));
 for(const x of active)if(Date.parse(x.date)>=start)for(const i of x.items){const r=rows.get(i.id);if(r){r.qty+=i.qty;r.value+=i.price*i.qty;}}
 for(const x of s.returns)if(ids.has(x.saleId)&&Date.parse(x.date)>=start){const r=rows.get(x.productId);if(r){r.qty-=x.qty;r.value-=x.amount;}}
 return [...rows.values()].filter(r=>r.qty>0&&r.value>0&&(!unit||r.p.unit===unit)).sort((a,b)=>b.value-a.value||b.qty-a.qty).slice(0,limit||Infinity);
}
export function seed(){
 const catalog=[['Lampu LED 12W','Lampu','Philips',32000,48],['Saklar tunggal','Aksesori','BROCO',18000,32],['Stop kontak tanam','Aksesori','BROCO',24000,7],['MCB 6A','Proteksi','Schneider',55000,22],['Kabel NYM 2 × 1.5','Kabel','Supreme',6500,250],['Lampu downlight 12W','Lampu','Philips',65000,18],['Terminal 4 lubang','Aksesori','Panasonic',42000,12],['Isolasi listrik','Instalasi','3M',9000,60],['Pipa conduit 20mm','Instalasi','Clipsal',12000,35],['Lampu sorot 30W','Lampu','Hannochs',125000,4],['Steker bulat','Aksesori','BROCO',7000,45],['Klem pipa','Instalasi','Clipsal',1000,120]];
 const products=catalog.map((x,i)=>({id:i+1,name:x[0],sku:'VS-'+String(i+1).padStart(3,'0'),categories:[x[1]],brand:x[2],price:x[3],cost:Math.round(x[3]*.67),min:8,stock:i===11?0:x[4],unit:i===4?'meter':'pcs',supplier:i%2?'Cahaya Sentosa':'Nusantara Supply',incomplete:false}));
 const sales=[];for(let i=0;i<22;i++){const p=products[i%12],date=new Date();date.setDate(date.getDate()-Math.floor(i/3));const qty=1+i%3;sales.push({id:'VS-'+String(i+1).padStart(4,'0'),date:date.toISOString(),customer:['Pelanggan umum','Rani','Bengkel Sinar'][i%3],employee:'Dina',payment:['Cash','Transfer','QRIS'][i%3],items:[{id:p.id,name:p.name,unit:p.unit,price:p.price,qty,supplier:p.supplier}],total:p.price*qty,archived:false});}
 const r={id:'RT-0001',saleId:'VS-0001',productId:1,name:products[0].name,qty:1,amount:32000,date:new Date().toISOString(),supplier:products[0].supplier,reason:'Lampu tidak menyala',kind:'refund',condition:'Rusak',settlement:null};
 return {products,sales,returns:[r],categories:['Lampu','Aksesori','Proteksi','Kabel','Instalasi'],brands:['Philips','BROCO','Schneider','Supreme','Panasonic','3M','Clipsal','Hannochs'],staff:['Dina','Arif','Sari'],attendance:{},notifications:[{id:1,name:'Adaptor lampu E27',price:15000,status:'pending'}],activity:[{text:'Produk baru menunggu persetujuan',at:new Date().toISOString()}],sequence:22};
}
export function log(s,text){s.activity.unshift({text,at:new Date().toISOString()});}
export function sale(s,cart,{customer='',payment='Cash',manual=false}={}){
 assert(cart.length,'Tambahkan barang terlebih dahulu.');assert(['Cash','Transfer','QRIS'].includes(payment),'Metode pembayaran tidak valid.');assert(!manual||customer.trim(),'Harga manual memerlukan nama pembeli.');
 const totals=new Map();const items=cart.map(row=>{const p=s.products.find(p=>p.id===row.id);assert(p&&!p.incomplete,'Produk belum siap dijual.');assert(positive(row.qty)&&(p.unit==='meter'||Number.isInteger(row.qty)),'Jumlah tidak valid.');const price=manual?Number(row.price):p.price;assert(positive(price)&&price<=1e12,'Isi harga jual yang valid.');totals.set(p.id,(totals.get(p.id)||0)+row.qty);return {id:p.id,name:p.name,qty:row.qty,price,unit:p.unit,supplier:p.supplier};});
 totals.forEach((qty,id)=>assert(qty<=s.products.find(p=>p.id===id).stock,'Jumlah melebihi stok tersedia.'));
 const total=items.reduce((n,i)=>n+i.qty*i.price,0);assert(total<=1e12,'Total terlalu besar.');for(const i of items){i.origins=withdraw(s.products.find(p=>p.id===i.id),i.qty);i.supplier=i.origins[0].supplier;}
 const result={id:'VS-'+String(++s.sequence).padStart(4,'0'),date:new Date().toISOString(),customer:customer.trim()||'Pelanggan umum',payment,employee:'Dina',items,total,archived:false};s.sales.unshift(result);log(s,'Penjualan '+result.id+' disimpan');return result;
}
export function returnItem(s,{saleId,index,qty,reason,kind='refund',replacementId}){
 const invoice=s.sales.find(x=>x.id===saleId);assert(invoice&&!invoice.archived,'Nota tidak tersedia.');const item=invoice.items[index];assert(item&&positive(qty)&&(item.unit==='meter'||Number.isInteger(qty))&&reason.trim(),'Isi jumlah dan alasan retur.');
 const returned=s.returns.filter(r=>r.saleId===saleId&&r.productId===item.id).reduce((n,r)=>n+r.qty,0);assert(qty+returned<=item.qty,'Jumlah retur melebihi pembelian.');
 let replacement=null;if(kind==='exchange'){const p=s.products.find(p=>p.id===replacementId);assert(p&&!p.incomplete&&p.stock>=1&&p.price>0,'Barang pengganti tidak tersedia.');replacement=sale(s,[{id:p.id,qty:1}],{customer:invoice.customer,payment:invoice.payment});}
 const r={id:'RT-'+String(s.returns.length+1).padStart(4,'0'),saleId,productId:item.id,name:item.name,qty,amount:qty*item.price,date:new Date().toISOString(),reason,condition:'Dikirim ke supplier',supplier:item.supplier,kind,settlement:null,replacementId:replacement?.id,difference:(replacement?.total||0)-qty*item.price};let skip=returned,left=qty;
 const parts=[];
 for(const batch of item.origins||[{supplier:item.supplier,qty:item.qty}]){
  const count=Math.min(left,Math.max(0,batch.qty-skip));skip=Math.max(0,skip-batch.qty);
  if(count>0){parts.push({...r,id:'RT-'+String(s.returns.length+parts.length+1).padStart(4,'0'),unit:item.unit,supplier:batch.supplier,qty:count,amount:count*item.price,difference:(parts.length?0:replacement?.total||0)-count*item.price});left-=count;}
 }
 s.returns.unshift(...parts);log(s,'Retur '+r.id+' dipisahkan dari stok jual');return parts[0];
}
export function settle(s,id,type,amount=0){const r=s.returns.find(r=>r.id===id);assert(r&&!r.settlement,'Retur sudah ditindaklanjuti.');assert(['goods','credit'].includes(type),'Pilih penyelesaian.');if(type==='credit')assert(positive(amount)&&amount<=1e12,'Isi nilai potongan.');if(type==='goods'){const p=s.products.find(p=>p.id===r.productId);assert(p,'Produk tidak ditemukan.');assert(!r.unit||p.unit===r.unit,'Periksa kembali satuan produk.');receive(p,r.qty,r.supplier);}r.settlement={type,amount:type==='credit'?amount:0,used:0};log(s,'Supplier memberi '+(type==='credit'?'potongan pembelian':'barang pengganti'));}
export function useCredit(s,id,amount){const r=s.returns.find(r=>r.id===id),credit=r?.settlement;assert(credit?.type==='credit'&&positive(amount)&&amount<=credit.amount-credit.used,'Nominal melebihi sisa potongan.');credit.used+=amount;log(s,'Potongan supplier dipakai '+money(amount));}
export function metrics(s,days=7){const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);const sales=s.sales.filter(x=>!x.archived&&new Date(x.date)>=start),ret=s.returns.filter(r=>new Date(r.date)>=start&&s.sales.some(x=>x.id===r.saleId&&!x.archived));const gross=sales.reduce((n,x)=>n+x.total,0),credit=ret.reduce((n,r)=>n+r.amount,0);return {gross,credit,net:gross-credit,count:sales.length};}
export function attend(s,type,{store,reason}={}){const key='Dina-'+day(),r=s.attendance[key];if(type==='in'||type==='leave'){assert(!r,'Kehadiran hari ini sudah dicatat.');assert(store,'Pilih toko bertugas.');assert(type!=='leave'||reason?.trim(),'Isi alasan izin.');s.attendance[key]={employee:'Dina',date:day(),store,status:type==='in'?'Hadir':'Izin',in:type==='in'?new Date().toISOString():null,reason:reason||''};}else{assert(r?.in&&!r.out,'Absen masuk diperlukan.');if(type==='overtime'){assert(!r.overtime,'Lembur sudah dicatat.');r.overtime=new Date().toISOString();r.status='Lembur';}else{r.out=new Date().toISOString();r.status='Selesai';}}log(s,'Kehadiran: '+type);}

export function parseCsv(text){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell='';}else cell+=c;}
 assert(!quoted,'CSV memiliki kutip yang belum ditutup');if(cell||row.length){row.push(cell);rows.push(row);}return rows;
}

export function importDemo(state,text){
 const [header,...rows]=parseCsv(text.replace(/^\uFEFF/,''));
 assert(header?.join(',')==='SKU,Nama,Merek,Kategori,Stok,Satuan,Harga jual,Belum lengkap'&&rows.length&&rows.length<=500,'Gunakan CSV demo berisi 1-500 produk.');
 const copy=structuredClone(state),seen=new Set();
 for(const [i,row] of rows.entries()){
  const [sku,name,brand,cat,count,unit,value,flag]=row.map(x=>x.trim()),stock=Number(count),price=Number(value);
  const error='Periksa baris '+(i+2);
  assert(row.length===8&&sku&&!seen.has(sku)&&name&&brand&&cat&&count&&value&&/^[a-z][a-z0-9 .-]{0,23}$/.test(unit)&&!['dus','semua'].includes(unit)&&['Ya','Tidak'].includes(flag)&&stock>=0&&stock<=1e9&&(unit==='meter'||Number.isInteger(stock))&&price>=0&&price<=1e12&&(price||flag==='Ya'),error);
  seen.add(sku);
  let p=copy.products.find(x=>x.sku===sku);
  if(!p){p={id:Math.max(0,...copy.products.map(x=>x.id))+1,sku,unit,stock:0,min:8,cost:0,supplier:'Supplier demo'};copy.products.push(p);}
  assert(p.unit===unit,error+' - ubah satuan lewat editor produk.');
  if(stock>p.stock)receive(p,stock-p.stock,p.supplier);else if(stock<p.stock)withdraw(p,p.stock-stock);
  Object.assign(p,{name,brand,price,categories:cat.split('|').map(c=>c.trim()).filter(Boolean),incomplete:flag==='Ya'});
  assert(p.categories.length,error);
  for(const c of p.categories)if(!copy.categories.includes(c))copy.categories.push(c);
  if(!copy.brands.includes(brand))copy.brands.push(brand);
 }
 log(copy,rows.length+' produk diimpor dari CSV demo');return copy;
}
