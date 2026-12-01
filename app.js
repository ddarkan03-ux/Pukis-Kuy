/* Kue Pukis Kuy — logika aplikasi kasir.
   Di luar Claude, data otomatis disimpan di localStorage browser. */
/* ===== Utils ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp'+Math.round(Number(n)||0).toLocaleString('id-ID');
const num=v=>{const n=Number(String(v).replace(/[^\d.-]/g,''));return isFinite(n)?n:0};
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const parseKey=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const HARI=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const fmtDate=k=>{const d=parseKey(k);return `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`};
const fmtTime=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const METHODS=['Tunai','QRIS','Transfer'];
const EMOJI=['🥞','🍫','🧀','🌿','🍓','🥥','🍌','🍯','📦','🧋','🥤','☕'];
const LOGO='<svg width="26" height="26" viewBox="0 0 32 32"><path d="M3 21a13 13 0 0 1 26 0z" fill="#E9A54B"/><path d="M3 21a13 13 0 0 1 26 0" fill="none" stroke="#B5651D" stroke-width="2"/><path d="M9 21c0-4 3-8 7-9M16 21c0-4 2-7 6-8" stroke="#B5651D" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="2" y="21" width="28" height="3" rx="1.5" fill="#B5651D"/></svg>';
const IC={
 kasir:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4M7 8h4"/></svg>',
 produk:'<svg viewBox="0 0 24 24"><path d="M3 15a9 9 0 0 1 18 0z"/><path d="M2 15h20v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/></svg>',
 riwayat:'<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
 kas:'<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20"/><circle cx="16" cy="14.5" r="1.5"/><path d="M6 6V4h12v2"/></svg>',
 laporan:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 setelan:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};
const VIEWS=[['kasir','Kasir'],['produk','Produk'],['riwayat','Riwayat'],['kas','Kas'],['laporan','Laporan'],['setelan','Setelan']];
const BAHAN='Belanja bahan';
const EXP_CATS=[[BAHAN,'🛒'],['Gas','🔥'],['Kemasan','📦'],['Gaji','👥'],['Sewa','🏠'],['Listrik & Air','💡'],['Transport','🛵'],['Lainnya','📝']];

function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('on'),2200)}
function openModal(html){$('#mbox').innerHTML=html;$('#modal').classList.add('on')}
function closeModal(){$('#modal').classList.remove('on');$('#mbox').innerHTML=''}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
function ask(msg,ok='Ya',danger=false){return new Promise(res=>{
  openModal(`<h3 style="margin-bottom:8px">Konfirmasi</h3><p class="muted" style="margin-bottom:18px">${esc(msg)}</p>
  <div class="row"><button class="btn" id="aNo" style="flex:1">Batal</button><button class="btn ${danger?'danger':'primary'}" id="aOk" style="flex:1">${esc(ok)}</button></div>`);
  $('#aNo').onclick=()=>{closeModal();res(false)};$('#aOk').onclick=()=>{closeModal();res(true)};
})}
async function copyText(txt){try{await navigator.clipboard.writeText(txt);toast('Tersalin ✓')}catch(e){toast('Gagal menyalin — blok & salin manual')}}

/* ===== Store (cloud db / local fallback) ===== */
const S={products:{},days:{},stock:{},config:{shopName:'Kue Pukis Kuy',footer:'Terima kasih, kuy datang lagi!',paperWidth:'58'}};
let mode='connecting', db=null, readyRes; const ready=new Promise(r=>readyRes=r);
const LS='pukiskuy_v1';
function lsLoad(){try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j){S.products=j.products||{};S.days=j.days||{};S.stock=j.stock||{};S.config={...S.config,...(j.config||{})}}}catch(e){}}
function lsSave(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function setMode(m){mode=m;document.querySelectorAll('[data-mode]').forEach(el=>{el.textContent=m==='cloud'?'☁ Tersimpan di cloud':m==='local'?'Mode lokal (perangkat ini)':'Menyambung…';el.classList.toggle('cloud',m==='cloud')})}
function useLocal(){if(mode!=='connecting')return;lsLoad();setMode('local');readyRes();refresh()}
async function initStore(){
  const fallback=setTimeout(useLocal,6000);
  let ns=null;
  try{ns=window.claude&&window.claude.use?await window.claude.use('db'):null}catch(e){ns=null}
  clearTimeout(fallback);
  if(!ns){useLocal();return}
  if(mode!=='connecting')return; // sudah lokal
  db=ns;setMode('cloud');readyRes();
  const onErr=e=>{console.warn(e);if(e&&e.code==='revoked')toast('Akses data dicabut')};
  db.collection('products').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]={...d.data(),id:d.id});S.products=o;refresh()},onErr);
  db.collection('days').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());S.days=o;refresh()},onErr);
  db.collection('stock').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]={...d.data(),id:d.id});S.stock=o;refresh()},onErr);
  db.doc('config/shop').onSnapshot(d=>{if(d.exists)S.config={...S.config,...d.data()};refresh()},onErr);
}
async function saveProduct(p){await ready;S.products[p.id]=p;
  if(mode==='cloud'){const {id,...b}=p;await db.collection('products').doc(id).set(b)}else lsSave();refresh()}
async function delProduct(id){await ready;delete S.products[id];
  if(mode==='cloud')await db.collection('products').doc(id).delete();else lsSave();refresh()}
async function addTrx(t){await ready;const k=t.date;
  S.days[k]=S.days[k]||{date:k,trx:{}};S.days[k]={...S.days[k],trx:{...S.days[k].trx,[t.id]:t}};
  if(mode==='cloud'){const ref=db.doc('days/'+k);const snap=await ref.get();
    // Gunakan field path agar transaksi lama pada hari yang sama tidak tertimpa.
    if(snap.exists)await ref.update({['trx.'+t.id]:t});else await ref.set({date:k,trx:{[t.id]:t}})}
  else lsSave();refresh()}
async function voidTrx(k,id){await ready;const t=S.days[k]?.trx?.[id];if(!t||t.status==='void')return false;
  const voidAt=Date.now();
  // Tulis ke cloud lebih dulu agar kegagalan jaringan tidak menandai transaksi lokal sebagai batal.
  if(mode==='cloud')await db.doc('days/'+k).update({['trx.'+id+'.status']:'void',['trx.'+id+'.voidAt']:voidAt});
  S.days[k]={...S.days[k],trx:{...S.days[k].trx,[id]:{...t,status:'void',voidAt}}};
  if(mode!=='cloud')lsSave();refresh();return true}
function deepMerge(a,b){const o={...(a||{})};for(const[k,v] of Object.entries(b)){o[k]=(v&&typeof v==='object'&&!Array.isArray(v)&&o[k]&&typeof o[k]==='object')?deepMerge(o[k],v):v}return o}
function flattenPatch(patch,prefix='',out={}){for(const[k,v] of Object.entries(patch||{})){const path=prefix?prefix+'.'+k:k;
  if(v&&typeof v==='object'&&!Array.isArray(v)&&!(v instanceof Date))flattenPatch(v,path,out);else out[path]=v}return out}
async function dayPatch(k,patch){await ready;S.days[k]=deepMerge(S.days[k]||{date:k},patch);
  if(mode==='cloud'){const ref=db.doc('days/'+k);const snap=await ref.get();if(snap.exists)await ref.update(flattenPatch(patch));else await ref.set({date:k,...patch})}
  else lsSave();refresh()}
async function saveConfig(c){await ready;S.config={...S.config,...c};
  if(mode==='cloud')await db.doc('config/shop').set(S.config);else lsSave();refresh()}

/* ===== UI state ===== */
const U={view:'kasir',cart:{},disc:0,method:'Tunai',paid:'',cat:'Semua',q:'',hist:dkey(new Date()),rp:'today',from:dkey(new Date()),to:dkey(new Date()),kasDate:dkey(new Date()),kasTab:'harian',prodTab:'menu'};
const prodList=()=>Object.values(S.products).sort((a,b)=>(a.order??0)-(b.order??0)||String(a.name).localeCompare(b.name));
const activeProds=()=>prodList().filter(p=>p.active!==false);

/* ===== Nav ===== */
function renderNav(){
  const lowN=lowStock().length;const h=VIEWS.map(([k,l])=>`<button data-go="${k}" class="${U.view===k?'on':''}" style="position:relative">${IC[k]}<span>${l}</span>${k==='produk'&&lowN?`<em class="nbadge">${lowN}</em>`:''}</button>`).join('');
  $('#sideNav').innerHTML=h;$('#bNav').innerHTML=h;
  const su=$('#sideUser');if(su&&me)su.innerHTML=`<span class="av">${esc(initials(me.name))}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700">${esc(me.name)}</span><button class="btn ghost" data-act="logout" style="padding:6px 8px;font-size:13px">Keluar</button>`;
}
function go(v){U.view=v;document.body.classList.remove('sheet');try{history.replaceState(null,'','#'+v)}catch(e){}mount()}
function topBar(title,right=''){return `<div class="top"><div class="brand"><div class="logo">${LOGO}</div><div><b>${esc(S.config.shopName||'Kue Pukis Kuy')}</b><small>${esc(title)}</small></div></div><h2 class="dt-title" style="display:none">${esc(title)}</h2><div class="inl">${right}<span class="mode ${mode==='cloud'?'cloud':''}" data-mode>${mode==='cloud'?'☁ Tersimpan di cloud':mode==='local'?'Mode lokal (perangkat ini)':'Menyambung…'}</span>${me?`<button class="av top-av" data-go="setelan" title="${esc(me.name)}" aria-label="Akun ${esc(me.name)}">${esc(initials(me.name))}</button>`:''}</div></div>`}

function mount(){renderNav();const m=$('#main');
  const fn={kasir:mKasir,produk:mProduk,riwayat:mRiwayat,kas:mKas,laporan:mLaporan,setelan:mSetelan}[U.view]||mKasir;
  m.innerHTML=fn();after[U.view]&&after[U.view]();
  document.querySelectorAll('.dt-title').forEach(e=>e.style.display=innerWidth>=1024?'block':'none');
}
function refresh(){ // dipanggil saat data berubah
  if(!me)return;
  if(U.view==='kasir'){renderCats();renderGrid();renderCart()}
  else if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#main input,#main textarea')){/* jangan ganggu ketikan */}
  else mount();
}
const after={};

/* ===== KASIR ===== */
function mKasir(){return topBar('Kasir')+`
<div class="kasir">
  <section class="pwrap">
    <input class="search" id="q" placeholder="Cari menu…" value="${esc(U.q)}">
    <div class="chips" id="cats"></div>
    <div class="pgrid" id="pgrid"></div>
  </section>
  <aside class="cart card" id="cart">
    <div class="cart-head row"><h3>Pesanan</h3><div class="inl"><button class="btn ghost" data-act="clear" style="padding:6px 8px">Kosongkan</button><button class="btn close-sheet" data-act="sheet-close" style="padding:6px 10px">✕</button></div></div>
    <div class="cart-items" id="cartItems"></div>
    <div class="pay">
      <div class="row"><span class="muted">Subtotal</span><b id="sub">Rp0</b></div>
      <div class="inl"><label for="disc">Diskon (Rp)</label><input id="disc" type="number" inputmode="numeric" min="0" placeholder="0" value="${U.disc||''}"></div>
      <div class="row"><span style="font-weight:700">Total</span><span class="tot" id="tot">Rp0</span></div>
      <div class="chips" id="methods"></div>
      <div id="cashBox" style="display:flex;flex-direction:column;gap:8px">
        <div class="inl"><label for="paid">Uang diterima</label><input id="paid" type="number" inputmode="numeric" min="0" placeholder="0" value="${esc(U.paid)}"></div>
        <div class="quick" id="quick"></div>
        <div class="row"><span class="muted">Kembalian</span><span class="chg" id="chg">Rp0</span></div>
      </div>
      <button class="btn primary block" id="payBtn" data-act="pay">Bayar & Simpan</button>
    </div>
  </aside>
  <button class="cartbar hide" id="cartbar" data-act="sheet-open"><span id="cbL">0 item</span><span id="cbR">Lihat pesanan →</span></button>
</div>`}
after.kasir=()=>{
  renderCats();renderGrid();renderCart();
  $('#q').oninput=e=>{U.q=e.target.value;renderGrid()};
  $('#disc').oninput=e=>{U.disc=Math.max(0,num(e.target.value));calc()};
  $('#paid').oninput=e=>{U.paid=e.target.value;calc()};
};
function renderCats(){const el=$('#cats');if(!el)return;
  const cats=['Semua',...new Set(activeProds().map(p=>p.cat).filter(Boolean))];
  if(!cats.includes(U.cat))U.cat='Semua';
  el.innerHTML=cats.length>2?cats.map(c=>`<button class="chip ${U.cat===c?'on':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join(''):'';
}
function renderGrid(){const el=$('#pgrid');if(!el)return;
  const q=U.q.trim().toLowerCase();
  const ps=activeProds().filter(p=>(U.cat==='Semua'||p.cat===U.cat)&&(!q||String(p.name).toLowerCase().includes(q)));
  if(!Object.keys(S.products).length){el.outerHTML=`<div id="pgrid" class="card empty" style="margin-top:10px"><div class="big">🥞</div><p style="margin-bottom:14px">Belum ada menu. Tambahkan produk dulu.</p><button class="btn primary" data-go="produk">Kelola Produk</button></div>`;return}
  if(!ps.length){el.className='';el.innerHTML='<p class="empty">Menu tidak ditemukan.</p>';return}
  el.className='pgrid';
  el.innerHTML=ps.map(p=>{const q=U.cart[p.id]||0;return `<button class="pcard card ${q?'sel':''}" data-add="${esc(p.id)}">
    ${q?`<span class="qb">${q}</span>`:''}<span class="ic">${esc(p.emoji||'🥞')}</span><span class="nm">${esc(p.name)}</span><span class="pr">${rp(p.price)}</span>${(()=>{const n=canMake(p);return n!==null&&n<=20?`<span class="sisa ${n<=0?'habis':''}">${n<=0?'Bahan habis':'Sisa ±'+n}</span>`:''})()}</button>`}).join('');
}
function cartLines(){return Object.entries(U.cart).map(([id,q])=>({p:S.products[id],q})).filter(x=>x.p&&x.q>0)}
function totals(){const ls=cartLines();const sub=ls.reduce((s,x)=>s+num(x.p.price)*x.q,0);
  const cost=ls.reduce((s,x)=>s+num(x.p.cost)*x.q,0);const disc=Math.min(U.disc||0,sub);
  return {ls,sub,disc,total:sub-disc,cost,items:ls.reduce((s,x)=>s+x.q,0)}}
function renderCart(){const el=$('#cartItems');if(!el)return;
  // bersihkan item yg produknya terhapus
  Object.keys(U.cart).forEach(id=>{if(!S.products[id])delete U.cart[id]});
  const {ls}=totals();
  el.innerHTML=ls.length?ls.map(({p,q})=>`<div class="ci"><div style="flex:1;min-width:0"><div class="nm">${esc(p.name)}</div><div class="sm">${rp(p.price)} × ${q} = <b style="color:var(--ink)">${rp(p.price*q)}</b></div></div>
    <div class="qty"><button data-dec="${esc(p.id)}" aria-label="Kurangi">−</button><span>${q}</span><button data-inc="${esc(p.id)}" aria-label="Tambah">+</button></div></div>`).join('')
    :'<p class="empty" style="padding:24px 0">Ketuk menu untuk menambah pesanan</p>';
  $('#methods').innerHTML=METHODS.map(m=>`<button class="chip ${U.method===m?'on':''}" data-method="${m}">${m}</button>`).join('');
  const d=$('#disc');if(d&&document.activeElement!==d)d.value=U.disc||'';
  const pd=$('#paid');if(pd&&document.activeElement!==pd)pd.value=U.paid;
  calc();
}
function calc(){const t=totals();if(!$('#tot'))return;
  $('#sub').textContent=rp(t.sub);$('#tot').textContent=rp(t.total);
  const cash=U.method==='Tunai';$('#cashBox').style.display=cash?'flex':'none';
  const paid=num(U.paid),chg=paid-t.total;
  const c=$('#chg');c.textContent=U.paid===''?'—':(chg<0?'Kurang '+rp(-chg):rp(chg));c.classList.toggle('neg',U.paid!==''&&chg<0);
  // tombol uang cepat
  const opts=[];if(t.total>0){opts.push(['Uang pas',t.total]);[5000,10000,20000,50000,100000].forEach(n=>{const v=Math.ceil(t.total/n)*n;if(v>t.total&&!opts.some(o=>o[1]===v))opts.push([rp(v),v])})}
  $('#quick').innerHTML=opts.slice(0,5).map(([l,v])=>`<button data-paid="${v}">${l}</button>`).join('');
  const cb=$('#cartbar');if(cb){cb.classList.toggle('hide',!t.items);$('#cbL').textContent=`${t.items} item · ${rp(t.total)}`}
}
async function doPay(){
  const t=totals();if(!t.ls.length)return toast('Pesanan masih kosong');
  const cash=U.method==='Tunai';const paid=cash?(U.paid===''?t.total:num(U.paid)):t.total;
  if(cash&&paid<t.total)return toast('Uang diterima kurang dari total');
  const now=new Date();
  const trx={id:uid(),date:dkey(now),t:now.getTime(),status:'ok',method:U.method,by:me?me.name:'',
    items:t.ls.map(({p,q})=>({pid:p.id,name:p.name,price:num(p.price),cost:num(p.cost),qty:q})),
    subtotal:t.sub,discount:t.disc,total:t.total,cost:t.cost,paid,change:paid-t.total};
  trx.stk=recipeDeltas(trx.items);
  const btn=$('#payBtn');btn.disabled=true;btn.textContent=mode==='connecting'?'Menyambung…':'Menyimpan…';
  try{await addTrx(trx)}catch(e){console.error(e);btn.disabled=false;btn.textContent='Bayar & Simpan';return toast(e&&e.code==='quota_exceeded'?'Penyimpanan penuh':'Gagal menyimpan, coba lagi')}
  if(Object.keys(trx.stk).length){try{await adjustStock(trx.stk)}catch(e){console.warn(e)}}
  U.cart={};U.disc=0;U.paid='';U.method='Tunai';document.body.classList.remove('sheet');
  btn.disabled=false;btn.textContent='Bayar & Simpan';renderGrid();renderCart();
  showReceipt(trx,true);
}
function receiptText(t){const W=String(S.config.paperWidth||'58')==='80'?48:32,line='-'.repeat(W);
  const lr=(l,r)=>{l=String(l);r=String(r);const sp=Math.max(1,W-l.length-r.length);return l+' '.repeat(sp)+r};
  const c=s=>{s=String(s);const p=Math.max(0,Math.floor((W-s.length)/2));return ' '.repeat(p)+s};
  const nb=n=>Math.round(n).toLocaleString('id-ID');
  let o=[c(S.config.shopName||'Kue Pukis Kuy')];if(S.config.address)o.push(c(S.config.address));
  o.push(line,lr(fmtDate(t.date).replace(/^\w+, /,''),fmtTime(t.t)),lr('No.',t.id.slice(-6).toUpperCase()));if(t.by)o.push(lr('Kasir',t.by));o.push(line);
  t.items.forEach(i=>{o.push(i.name);o.push(lr(`  ${i.qty} x ${nb(i.price)}`,nb(i.qty*i.price)))});
  o.push(line,lr('Subtotal',nb(t.subtotal)));if(t.discount)o.push(lr('Diskon','-'+nb(t.discount)));
  o.push(lr('TOTAL',nb(t.total)),lr(t.method,nb(t.paid)));if(t.method==='Tunai')o.push(lr('Kembali',nb(t.change)));
  if(t.status==='void')o.push(line,c('*** DIBATALKAN ***'));
  o.push(line);if(S.config.footer)o.push(c(S.config.footer));return o.join('\n')}
function showReceipt(t,fresh=false){
  openModal(`<div class="row" style="margin-bottom:12px"><h3>${fresh?'✅ Transaksi tersimpan':'Detail transaksi'}</h3>${t.status==='void'?'<span class="tag void">Dibatalkan</span>':''}</div>
  ${fresh&&t.method==='Tunai'?`<div class="card" style="padding:14px;margin-bottom:12px;text-align:center;background:#E3F4EC;border-color:#CDEBDD"><div class="muted" style="font-size:12px;font-weight:600">Kembalian</div><div style="font-size:28px;font-weight:800;color:#1F7A50">${rp(t.change)}</div></div>`:''}
  <div class="receipt" id="rcpt">${esc(receiptText(t))}</div>
  <div class="f2" style="margin-top:14px"><button class="btn" id="rCopy">Salin struk</button><button class="btn" id="rPrint">🖨 Cetak struk</button>
  ${fresh?'<button class="btn primary" id="rDone">Transaksi baru</button>':(t.status!=='void'?'<button class="btn danger" id="rVoid">Batalkan</button>':'<button class="btn" id="rDone">Tutup</button>')}</div>
  ${!fresh&&t.status!=='void'?'<button class="btn ghost block" id="rDone" style="margin-top:6px;font-size:14px">Tutup</button>':''}`);
  $('#rCopy').onclick=()=>copyText(receiptText(t));
  $('#rPrint').onclick=()=>{document.documentElement.style.setProperty('--receipt-width',(String(S.config.paperWidth||'58')==='80'?'80mm':'58mm'));window.print()};
  $('#rDone')&&($('#rDone').onclick=closeModal);
  $('#rVoid')&&($('#rVoid').onclick=async()=>{const b=$('#rVoid');if(!await ask('Batalkan transaksi ini? Omset & modalnya tidak akan dihitung lagi.','Batalkan',true))return;
    b.disabled=true;let changed=false;try{changed=await voidTrx(t.date,t.id);if(!changed){closeModal();toast('Transaksi sudah dibatalkan sebelumnya');return}
      if(t.stk&&Object.keys(t.stk).length){const back={};Object.entries(t.stk).forEach(([k,v])=>back[k]=-v);await adjustStock(back)}
      closeModal();toast('Transaksi dibatalkan'+(t.stk&&Object.keys(t.stk).length?', stok dikembalikan':''))
    }catch(e){console.error(e);if(changed){closeModal();toast('Transaksi batal tersimpan, tetapi stok mungkin belum kembali. Periksa stok bahan.')}else{b.disabled=false;toast('Gagal membatalkan transaksi; periksa koneksi dan coba lagi')}}});
}

/* ===== PRODUK ===== */
function mProduk(){const ps=prodList();const lowN=lowStock().length;
  const tabs=`<div class="chips" style="margin-bottom:12px"><button class="chip ${U.prodTab==='menu'?'on':''}" data-ptab="menu">Menu</button><button class="chip ${U.prodTab==='stok'?'on':''}" data-ptab="stok">Bahan & Stok${lowN?' ⚠ '+lowN:''}</button></div>`;
  if(U.prodTab==='stok')return topBar('Bahan & Stok',`<button class="btn primary" data-act="snew">+ Bahan</button>`)+tabs+stokView();
  return topBar('Produk',`<button class="btn primary" data-act="pnew">+ Produk</button>`)+tabs+(ps.length?`
  <div class="card list">${ps.map(p=>{const m=num(p.price)-num(p.cost);const pct=num(p.price)?Math.round(m/num(p.price)*100):0;
   return `<div class="it"><span class="logo" style="font-size:22px">${esc(p.emoji||'🥞')}</span>
   <div class="grow"><div class="t">${esc(p.name)} ${p.active===false?'<span class="tag off">Nonaktif</span>':''}</div>
   <div class="s">Jual ${rp(p.price)} · Modal ${rp(p.cost)} · <span class="ok">Untung ${rp(m)} (${pct}%)</span>${p.cat?' · '+esc(p.cat):''}${p.recipe&&p.recipe.length?' · 🧺 '+p.recipe.length+' bahan':''}</div></div>
   <button class="btn" data-pedit="${esc(p.id)}" style="padding:8px 12px">Ubah</button></div>`}).join('')}</div>
  <p class="muted" style="font-size:12.5px;margin-top:10px">“Modal” = biaya bahan per item (HPP). Dipakai untuk menghitung laba di Laporan.</p>`
  :`<div class="card empty"><div class="big">🥞</div><p style="margin-bottom:6px;color:var(--ink);font-weight:700">Belum ada produk</p><p style="margin-bottom:16px">Tambah manual, atau isi contoh menu pukis lalu sesuaikan harganya.</p>
   <div class="inl" style="justify-content:center;flex-wrap:wrap"><button class="btn primary" data-act="pnew">+ Tambah produk</button><button class="btn" data-act="seed">Isi contoh menu</button></div></div>`)}
function productForm(p){p=p||{id:'',name:'',price:'',cost:'',cat:'',emoji:'🥞',active:true};
  openModal(`<h3 style="margin-bottom:14px">${p.id?'Ubah produk':'Produk baru'}</h3>
  <div class="field"><label>Nama</label><input id="fN" value="${esc(p.name)}" placeholder="mis. Pukis Cokelat"></div>
  <div class="f2"><div class="field"><label>Harga jual (Rp)</label><input id="fP" type="number" inputmode="numeric" value="${esc(p.price)}"></div>
  <div class="field"><label>Modal / HPP (Rp)</label><input id="fC" type="number" inputmode="numeric" value="${esc(p.cost)}"></div></div>
  <p class="muted" id="fM" style="font-size:12.5px;margin:-4px 0 12px"></p>
  <div class="field"><label>Kategori (opsional)</label><input id="fK" value="${esc(p.cat)}" placeholder="mis. Satuan, Box, Minuman" list="catList"><datalist id="catList">${[...new Set(prodList().map(x=>x.cat).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
  <div class="field"><label>Ikon</label><div class="emo" id="fE">${EMOJI.map(e=>`<button type="button" class="${e===p.emoji?'on':''}" data-e="${e}">${e}</button>`).join('')}</div></div>
  <div class="field"><label>Resep per 1 item (opsional) — untuk potong stok otomatis</label><div id="fR"></div>
    ${Object.keys(S.stock).length?'<button type="button" class="btn" id="fRadd" style="padding:7px 12px;font-size:13px;margin-top:6px">+ Tambah bahan</button>':'<p class="muted" style="font-size:12.5px">Belum ada bahan. Tambahkan dulu di tab <b>Bahan & Stok</b>.</p>'}
    <p class="muted" id="fRc" style="font-size:12.5px;margin-top:6px"></p></div>
  <div class="row field" style="margin-top:4px"><span style="font-weight:600">Tampil di kasir</span><button type="button" class="sw ${p.active!==false?'on':''}" id="fA" aria-label="Aktif"></button></div>
  <div class="f2" style="margin-top:8px">${p.id?'<button class="btn danger" id="fDel">Hapus</button>':'<button class="btn" id="fCancel">Batal</button>'}<button class="btn primary" id="fSave">Simpan</button></div>`);
  let emo=p.emoji||'🥞',act=p.active!==false;let rec=(p.recipe||[]).map(r=>({...r}));
  const sl=stockList();
  const drawR=()=>{$('#fR').innerHTML=rec.map((r,i)=>`<div class="inl" style="margin-bottom:6px"><select data-ri="${i}" class="rS" style="flex:1">${sl.map(s=>`<option value="${esc(s.id)}" ${s.id===r.sid?'selected':''}>${esc(s.name)}</option>`).join('')}</select>
      <input data-ri="${i}" class="rQ" type="number" inputmode="decimal" value="${esc(r.qty)}" placeholder="jml" style="width:84px;flex:none"><span class="muted" style="font-size:12px;width:44px">${esc(S.stock[r.sid]?.unit||'')}</span><button type="button" class="btn ghost" data-rdel="${i}" style="padding:6px 8px" aria-label="Hapus">✕</button></div>`).join('');rc()};
  const rc=()=>{const {c,ok}=recipeCost(rec.filter(r=>num(r.qty)>0));const el=$('#fRc');if(!el)return;
    el.innerHTML=rec.length?(ok?`HPP dari resep: <b>${rp(c)}</b> <button type="button" class="btn" id="fRuse" style="padding:4px 10px;font-size:12px;margin-left:6px">Pakai sebagai modal</button>`:'Isi harga per satuan semua bahan untuk menghitung HPP otomatis.'):'';
    const u=$('#fRuse');if(u)u.onclick=()=>{$('#fC').value=c;upd()}};
  setTimeout(()=>{drawR();
    $('#fRadd')&&($('#fRadd').onclick=()=>{rec.push({sid:sl[0].id,qty:''});drawR()});
    $('#fR').oninput=e=>{const i=+e.target.dataset.ri;if(e.target.classList.contains('rQ'))rec[i].qty=e.target.value;rc()};
    $('#fR').onchange=e=>{const i=+e.target.dataset.ri;if(e.target.classList.contains('rS')){rec[i].sid=e.target.value;drawR()}};
    $('#fR').onclick=e=>{const b=e.target.closest('[data-rdel]');if(b){rec.splice(+b.dataset.rdel,1);drawR()}};
  },0);
  const upd=()=>{const pr=num($('#fP').value),c=num($('#fC').value);$('#fM').innerHTML=pr?`Untung per item: <b class="ok">${rp(pr-c)}</b> (${Math.round((pr-c)/pr*100)}%)`:''};upd();
  $('#fP').oninput=upd;$('#fC').oninput=upd;
  $('#fE').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;emo=b.dataset.e;$('#fE').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  $('#fA').onclick=()=>{act=!act;$('#fA').classList.toggle('on',act)};
  $('#fCancel')&&($('#fCancel').onclick=closeModal);
  $('#fDel')&&($('#fDel').onclick=async()=>{if(await ask(`Hapus "${p.name}"? Riwayat transaksi lama tetap aman.`,'Hapus',true)){try{await delProduct(p.id);toast('Produk dihapus')}catch(e){toast('Gagal menghapus')}}});
  $('#fSave').onclick=async()=>{const name=$('#fN').value.trim();if(!name)return toast('Nama produk wajib diisi');
    const price=num($('#fP').value);if(price<=0)return toast('Harga jual harus diisi');
    const np={id:p.id||uid(),name,price,cost:Math.max(0,num($('#fC').value)),cat:$('#fK').value.trim(),emoji:emo,active:act,order:p.order??Object.keys(S.products).length,recipe:rec.filter(r=>S.stock[r.sid]&&num(r.qty)>0).map(r=>({sid:r.sid,qty:num(r.qty)}))};
    $('#fSave').disabled=true;try{await saveProduct(np);closeModal();toast('Produk disimpan')}catch(e){$('#fSave').disabled=false;toast('Gagal menyimpan')}};
}
async function seed(){
  const list=[['Pukis Original',2500,1100,'Satuan','🥞'],['Pukis Cokelat',3000,1400,'Satuan','🍫'],['Pukis Keju',3500,1700,'Satuan','🧀'],['Pukis Pandan',3000,1300,'Satuan','🌿'],['Pukis Cokelat Keju',4000,2000,'Satuan','🍯'],['Box Mix isi 10',30000,14500,'Box','📦'],['Es Teh',5000,1500,'Minuman','🧋']];
  for(let i=0;i<list.length;i++){const[name,price,cost,cat,emoji]=list[i];await saveProduct({id:uid()+i,name,price,cost,cat,emoji,active:true,order:i})}
  toast('Contoh menu ditambahkan — sesuaikan harganya ya');
}

/* ===== STOK BAHAN ===== */
const UNITS=['gram','kg','ml','liter','butir','pcs','pack','sachet'];
const fq=n=>(Math.round((Number(n)||0)*100)/100).toLocaleString('id-ID');
const stockList=()=>Object.values(S.stock).sort((a,b)=>String(a.name).localeCompare(b.name));
const lowStock=()=>stockList().filter(s=>num(s.qty)<=num(s.min));
function stockState(s){const q=num(s.qty),m=num(s.min);return q<=0?['Habis','void']:q<=m?['Menipis','warn']:['Aman','okt']}
function canMake(p){if(!p||!p.recipe||!p.recipe.length)return null;let n=Infinity;
  p.recipe.forEach(r=>{const s=S.stock[r.sid];if(s&&num(r.qty)>0)n=Math.min(n,Math.floor(num(s.qty)/num(r.qty)))});return n===Infinity?null:Math.max(0,n)}
function recipeCost(rec){let c=0,ok=true;(rec||[]).forEach(r=>{const s=S.stock[r.sid];if(!s||!num(s.cost))ok=false;else c+=num(s.cost)*num(r.qty)});return {c:Math.round(c),ok:ok&&(rec||[]).length>0}}
function recipeDeltas(items){const d={};items.forEach(i=>{const p=S.products[i.pid];(p?.recipe||[]).forEach(r=>{if(S.stock[r.sid])d[r.sid]=(d[r.sid]||0)-num(r.qty)*i.qty})});return d}
async function saveStock(s){await ready;S.stock[s.id]=s;if(mode==='cloud'){const {id,...b}=s;await db.collection('stock').doc(id).set(b)}else lsSave();refresh()}
async function delStock(id){await ready;delete S.stock[id];if(mode==='cloud')await db.collection('stock').doc(id).delete();else lsSave();refresh()}
async function adjustStock(deltas){await ready;
  for(const [sid,d] of Object.entries(deltas||{})){const s=S.stock[sid];if(!s||!d)continue;const q=Math.round((num(s.qty)+d)*1000)/1000;S.stock[sid]={...s,qty:q};
    if(mode==='cloud')await db.collection('stock').doc(sid).update({qty:q})}
  if(mode!=='cloud')lsSave();refresh()}
async function logMove(s,delta,type,note,extra={}){const now=new Date(),k=dkey(now),id=uid();
  await dayPatch(k,{stk:{[id]:{id,sid:s.id,name:s.name,unit:s.unit,delta,type,note:note||'',t:now.getTime(),by:me?me.name:'',...extra}}})}
function movesOf(sid,lim=8){const out=[];Object.keys(S.days).sort().reverse().some(k=>{Object.values(S.days[k].stk||{}).forEach(m=>{if(m.sid===sid)out.push(m)});return out.length>=lim*3});
  return out.sort((a,b)=>b.t-a.t).slice(0,lim)}
const MOVE={masuk:['Masuk','okt'],keluar:['Terpakai/terbuang','warn'],koreksi:['Koreksi','']};

function stokView(){const ls=stockList(),low=lowStock();
  return (low.length?`<div class="card" style="padding:14px 16px;margin-bottom:12px;background:#FFF6E5;border-color:#F5DDB0"><b>⚠ ${low.length} bahan perlu dibeli:</b> <span class="muted">${low.map(s=>esc(s.name)+' ('+fq(s.qty)+' '+esc(s.unit)+')').join(', ')}</span></div>`:'')
  +(ls.length?`<div class="card list">${ls.map(s=>{const [st,cl]=stockState(s);const pc=num(s.min)?Math.min(100,Math.round(num(s.qty)/(num(s.min)*3)*100)):100;
    return `<button class="it" style="width:100%;text-align:left" data-stk="${esc(s.id)}"><div class="grow"><div class="t">${esc(s.name)} <span class="tag ${cl}">${st}</span></div>
    <div class="s">Min. ${fq(s.min)} ${esc(s.unit)}${num(s.cost)?' · '+rp(s.cost)+'/'+esc(s.unit):''}</div>
    <div style="height:5px;background:#F3ECE2;border-radius:99px;margin-top:6px;max-width:220px"><div style="height:100%;width:${Math.max(0,pc)}%;background:${cl==='okt'?'var(--ok)':cl==='warn'?'#E0A030':'var(--bad)'};border-radius:99px"></div></div></div>
    <div style="text-align:right"><div style="font-weight:800;font-size:16px">${fq(s.qty)}</div><div class="muted" style="font-size:12px">${esc(s.unit)}</div></div></button>`}).join('')}</div>
    <p class="muted" style="font-size:12.5px;margin-top:10px">Isi <b>resep</b> di tiap produk (menu Produk → Ubah) supaya stok berkurang otomatis setiap ada penjualan.</p>`
  :`<div class="card empty"><div class="big">🧺</div><p style="margin-bottom:6px;color:var(--ink);font-weight:700">Belum ada bahan</p><p style="margin-bottom:16px">Catat bahan seperti tepung, telur, santan, dan topping untuk memantau stok.</p>
    <div class="inl" style="justify-content:center;flex-wrap:wrap"><button class="btn primary" data-act="snew">+ Tambah bahan</button><button class="btn" data-act="sseed">Isi contoh bahan</button></div></div>`)}
function stockForm(s){const edit=!!s;s=s||{name:'',unit:'gram',qty:'',min:'',cost:''};
  openModal(`<h3 style="margin-bottom:14px">${edit?'Ubah bahan':'Bahan baru'}</h3>
  <div class="field"><label>Nama bahan</label><input id="sN2" value="${esc(s.name)}" placeholder="mis. Tepung terigu"></div>
  <div class="f2"><div class="field"><label>Satuan</label><select id="sU">${UNITS.map(u=>`<option ${u===s.unit?'selected':''}>${u}</option>`).join('')}</select></div>
  ${edit?`<div class="field"><label>Stok sekarang</label><input value="${fq(s.qty)} ${esc(s.unit)}" disabled></div>`:'<div class="field"><label>Stok awal</label><input id="sQ" type="number" inputmode="decimal" placeholder="0"></div>'}</div>
  <div class="f2"><div class="field"><label>Batas minimum</label><input id="sM" type="number" inputmode="decimal" value="${esc(s.min)}" placeholder="Peringatan jika di bawah ini"></div>
  <div class="field"><label>Harga per satuan (Rp)</label><input id="sC" type="number" inputmode="decimal" value="${esc(s.cost)}" placeholder="opsional"></div></div>
  <p class="muted" style="font-size:12px;margin:-4px 0 12px">Harga per satuan dipakai untuk menghitung HPP dari resep, dan otomatis diperbarui setiap stok masuk.</p>
  <div class="f2">${edit?'<button class="btn danger" id="sDel">Hapus</button>':'<button class="btn" id="sX">Batal</button>'}<button class="btn primary" id="sS">Simpan</button></div>`);
  $('#sX')&&($('#sX').onclick=closeModal);
  $('#sDel')&&($('#sDel').onclick=async()=>{const used=prodList().filter(p=>(p.recipe||[]).some(r=>r.sid===s.id));
    if(await ask(`Hapus bahan "${s.name}"?${used.length?' Bahan ini dipakai di resep: '+used.map(p=>p.name).join(', ')+'.':''}`,'Hapus',true)){try{await delStock(s.id);toast('Bahan dihapus')}catch(e){toast('Gagal menghapus')}}});
  $('#sS').onclick=async()=>{const name=$('#sN2').value.trim();if(!name)return toast('Nama bahan wajib diisi');
    const ns={id:edit?s.id:uid(),name,unit:$('#sU').value,qty:edit?num(s.qty):Math.max(0,num($('#sQ').value)),min:Math.max(0,num($('#sM').value)),cost:Math.max(0,num($('#sC').value))};
    $('#sS').disabled=true;try{await saveStock(ns);if(!edit&&ns.qty>0)await logMove(ns,ns.qty,'koreksi','Stok awal');closeModal();toast('Bahan disimpan')}catch(e){$('#sS').disabled=false;toast('Gagal menyimpan')}};
}
function stockDetail(s){const [st,cl]=stockState(s);const mv=movesOf(s.id);
  const used=prodList().filter(p=>(p.recipe||[]).some(r=>r.sid===s.id));
  openModal(`<div class="row" style="margin-bottom:4px"><h3>${esc(s.name)}</h3><span class="tag ${cl}">${st}</span></div>
  <div style="font-size:30px;font-weight:800;letter-spacing:-.5px">${fq(s.qty)} <span style="font-size:15px" class="muted">${esc(s.unit)}</span></div>
  <p class="muted" style="font-size:12.5px;margin-bottom:14px">Min. ${fq(s.min)} ${esc(s.unit)}${num(s.cost)?' · '+rp(s.cost)+'/'+esc(s.unit):''}${used.length?' · Dipakai di: '+esc(used.map(p=>p.name).join(', ')):''}</p>
  <div class="f2" style="margin-bottom:8px"><button class="btn primary" id="dIn">+ Stok masuk</button><button class="btn" id="dOut">− Pakai/terbuang</button></div>
  <div class="f2"><button class="btn" id="dFix">Koreksi (hitung fisik)</button><button class="btn" id="dEdit">Ubah data</button></div>
  <h3 style="font-size:14px;margin:18px 0 4px">Riwayat stok</h3>
  ${mv.length?`<div class="list">${mv.map(m=>`<div class="it" style="padding:9px 0"><div class="grow"><div class="t" style="font-size:13.5px">${MOVE[m.type]?.[0]||m.type}${m.note?' · <span class="muted" style="font-weight:500">'+esc(m.note)+'</span>':''}</div><div class="s">${esc(fmtDate(dkey(new Date(m.t))))} ${fmtTime(m.t)}${m.by?' · '+esc(m.by):''}</div></div><b class="${m.delta>0?'ok':''}">${m.delta>0?'+':''}${fq(m.delta)}</b></div>`).join('')}</div>`:'<p class="muted" style="font-size:13px">Belum ada catatan. Pemakaian dari penjualan dipotong otomatis dan tidak dicatat satu per satu.</p>'}
  <button class="btn ghost block" id="dX" style="margin-top:8px;font-size:14px">Tutup</button>`);
  $('#dX').onclick=closeModal;$('#dEdit').onclick=()=>stockForm(s);
  $('#dIn').onclick=()=>stockMove(s,'masuk');$('#dOut').onclick=()=>stockMove(s,'keluar');$('#dFix').onclick=()=>stockMove(s,'koreksi');
}
function stockMove(s,type){const T={masuk:'Stok masuk',keluar:'Pakai / terbuang',koreksi:'Koreksi stok'}[type];let src='Laci',rec=true;
  openModal(`<h3 style="margin-bottom:4px">${T} — ${esc(s.name)}</h3><p class="muted" style="font-size:13px;margin-bottom:14px">Stok sekarang ${fq(s.qty)} ${esc(s.unit)}</p>
  <div class="field"><label>${type==='koreksi'?'Jumlah sebenarnya ('+esc(s.unit)+')':'Jumlah ('+esc(s.unit)+')'}</label><input id="mQ" type="number" inputmode="decimal" placeholder="0"></div>
  ${type==='masuk'?`<div class="field"><label>Total harga beli (Rp, opsional)</label><input id="mP" type="number" inputmode="numeric" placeholder="mis. 60000"></div>
    <div class="row field"><span style="font-size:13.5px;font-weight:600">Catat juga sebagai pengeluaran “Belanja bahan”</span><button type="button" class="sw on" id="mRec" aria-label="Catat pengeluaran"></button></div>
    <div class="field" id="mSrcBox"><label>Dibayar dari</label><div class="chips" id="mSrc"><button type="button" class="chip on" data-s="Laci">💵 Uang laci</button><button type="button" class="chip" data-s="Transfer">🏦 Transfer / lainnya</button></div></div>`:''}
  <div class="field"><label>Catatan (opsional)</label><input id="mN" placeholder="${type==='keluar'?'mis. adonan gagal':type==='koreksi'?'mis. hitung stok mingguan':'mis. beli di pasar'}"></div>
  <div class="f2"><button class="btn" id="mX">Batal</button><button class="btn primary" id="mS">Simpan</button></div>`);
  $('#mX').onclick=()=>stockDetail(S.stock[s.id]||s);
  if(type==='masuk'){$('#mRec').onclick=()=>{rec=!rec;$('#mRec').classList.toggle('on',rec);$('#mSrcBox').style.display=rec?'':'none'};
    $('#mSrc').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;src=b.dataset.s;$('#mSrc').querySelectorAll('.chip').forEach(z=>z.classList.toggle('on',z===b))}}
  setTimeout(()=>$('#mQ')&&$('#mQ').focus(),50);
  $('#mS').onclick=async()=>{const v=$('#mQ').value;const q=num(v);if(v===''||q<0||(type!=='koreksi'&&q===0))return toast('Isi jumlahnya');
    const note=$('#mN').value.trim();const cur=num((S.stock[s.id]||s).qty);
    const delta=type==='masuk'?q:type==='keluar'?-q:Math.round((q-cur)*1000)/1000;
    $('#mS').disabled=true;
    try{
      await adjustStock({[s.id]:delta});
      const price=type==='masuk'?num($('#mP').value):0;
      if(price>0)await saveStock({...S.stock[s.id],cost:Math.round(price/q*100)/100});
      await logMove(s,delta,type,note,price?{price}:{});
      if(type==='masuk'&&price>0&&rec){const now=new Date(),k=dkey(now),id=uid();
        await dayPatch(k,{exp:{[id]:{id,date:k,t:now.getTime(),cat:BAHAN,amount:price,note:`${s.name} ${fq(q)} ${s.unit}${note?' · '+note:''}`,src,by:me?me.name:''}}})}
      toast(type==='masuk'?'Stok ditambah':type==='keluar'?'Stok dikurangi':'Stok dikoreksi');stockDetail(S.stock[s.id]);
    }catch(e){console.error(e);$('#mS').disabled=false;toast('Gagal menyimpan')}};
}
async function seedStock(){
  const L=[['Tepung terigu','gram',5000,1000,12],['Telur','butir',30,10,2000],['Gula pasir','gram',3000,500,16],['Santan','ml',2000,500,40],['Ragi instan','gram',100,20,110],['Meses cokelat','gram',1000,200,55],['Keju parut','gram',500,150,120],['Box kemasan','pcs',50,20,1500]];
  for(let i=0;i<L.length;i++){const[name,unit,qty,min,cost]=L[i];const s={id:uid()+i,name,unit,qty,min,cost};await saveStock(s);await logMove(s,qty,'koreksi','Stok awal (contoh)')}
  toast('Contoh bahan ditambahkan — sesuaikan jumlah & harganya');
}

/* ===== RIWAYAT ===== */
function trxOf(k){return Object.values(S.days[k]?.trx||{}).sort((a,b)=>b.t-a.t)}
function mRiwayat(){const k=U.hist,ts=trxOf(k),ok=ts.filter(t=>t.status!=='void');
  const om=ok.reduce((s,t)=>s+t.total,0),md=ok.reduce((s,t)=>s+t.cost,0);
  return topBar('Riwayat')+`
  <div class="inl" style="margin-bottom:12px"><button class="btn" data-hd="-1" aria-label="Hari sebelumnya">‹</button><input type="date" id="hd" value="${k}" style="flex:1"><button class="btn" data-hd="1" aria-label="Hari berikutnya">›</button></div>
  <div class="kpis" style="margin-bottom:14px">
    <div class="card kpi"><div class="l">Omset</div><div class="v">${rp(om)}</div><div class="h">${ok.length} transaksi</div></div>
    <div class="card kpi"><div class="l">Laba kotor</div><div class="v ok">${rp(om-md)}</div><div class="h">Modal ${rp(md)}</div></div>
  </div>
  ${ts.length?`<div class="card list">${ts.map(t=>`<button class="it" style="width:100%;text-align:left" data-trx="${esc(t.id)}">
    <div style="font-weight:700;width:46px">${fmtTime(t.t)}</div>
    <div class="grow"><div class="t">${rp(t.total)} ${t.status==='void'?'<span class="tag void">Batal</span>':''}</div>
    <div class="s">${t.by?esc(t.by)+' · ':''}${esc(t.items.map(i=>i.qty+'× '+i.name).join(', '))}</div></div><span class="tag">${esc(t.method)}</span></button>`).join('')}</div>`
  :`<div class="card empty"><div class="big">🧾</div>Belum ada transaksi pada ${esc(fmtDate(k))}.</div>`}`}
after.riwayat=()=>{$('#hd').onchange=e=>{if(e.target.value){U.hist=e.target.value;mount()}}};

/* ===== LAPORAN ===== */
function setPreset(p){const t=new Date();let f=t,to=t;
  if(p==='yest'){f=to=addDays(t,-1)}else if(p==='7d'){f=addDays(t,-6)}else if(p==='month'){f=new Date(t.getFullYear(),t.getMonth(),1)}
  else if(p==='lmonth'){f=new Date(t.getFullYear(),t.getMonth()-1,1);to=new Date(t.getFullYear(),t.getMonth(),0)}
  U.rp=p;U.from=dkey(f);U.to=dkey(to)}
function report(from,to){let om=0,md=0,disc=0,n=0,items=0,voids=0,opex=0,bahan=0,cashIn=0;const byP={},byM={},byDay={},byHour={},byCat={};
  Object.keys(S.days).forEach(k=>{if(k<from||k>to)return;const D=S.days[k];
    Object.values(D.trx||{}).forEach(t=>{
    if(t.status==='void'){voids++;return}
    n++;om+=t.total;md+=t.cost;disc+=t.discount||0;
    byM[t.method]=(byM[t.method]||0)+t.total;byDay[k]=(byDay[k]||0)+t.total;const h=new Date(t.t).getHours();byHour[h]=(byHour[h]||0)+t.total;
    const itemSubtotal=(t.items||[]).reduce((sum,i)=>sum+num(i.qty)*num(i.price),0);
    (t.items||[]).forEach(i=>{items+=i.qty;const b=byP[i.name]=byP[i.name]||{name:i.name,qty:0,om:0,md:0};
      const lineGross=num(i.qty)*num(i.price),lineDiscount=itemSubtotal>0?(num(t.discount)*lineGross/itemSubtotal):0;
      b.qty+=i.qty;b.om+=lineGross-lineDiscount;b.md+=num(i.qty)*num(i.cost)})});
    Object.values(D.exp||{}).forEach(x=>{if(x.del)return;byCat[x.cat]=(byCat[x.cat]||0)+x.amount;if(x.cat===BAHAN)bahan+=x.amount;else opex+=x.amount})});
  return {om,md,disc,n,items,voids,byP,byM,byDay,byHour,opex,bahan,byCat,lk:om-md,lb:om-md-opex,kasNet:om-opex-bahan}}
function barChart(pts){const max=Math.max(1,...pts.map(p=>p.v));const every=Math.ceil(pts.length/12);
  return `<div class="chart" role="img" aria-label="Grafik omset">${pts.map(p=>`<div class="bar"><i style="height:${p.v?Math.max(2,p.v/max*100):0}%"></i><span class="tip">${esc(p.full)}<br><b>${rp(p.v)}</b></span></div>`).join('')}</div>
  <div class="xl">${pts.map((p,i)=>`<span>${i%every===0?esc(p.l):''}</span>`).join('')}</div>`}
const hbar=(label,v,tot)=>{const pc=tot?Math.round(v/tot*100):0;return `<div style="margin:10px 0"><div class="row" style="font-size:13.5px"><span>${label}</span><b>${rp(v)} <span class="muted" style="font-weight:500">${pc}%</span></b></div><div style="height:6px;background:#F3ECE2;border-radius:99px;margin-top:6px"><div style="height:100%;width:${pc}%;background:var(--brand);border-radius:99px"></div></div></div>`};
const sline=(l,v,cls='',strong=false)=>`<div class="row" style="padding:7px 0;${strong?'border-top:1px solid var(--line);margin-top:4px;padding-top:10px;font-weight:800':''}"><span class="${strong?'':'muted'}">${l}</span><span class="${cls}" style="font-weight:${strong?800:600}">${v}</span></div>`;
function mLaporan(){const r=report(U.from,U.to),mg=r.om?Math.round(r.lb/r.om*100):0;
  const P=[['today','Hari ini'],['yest','Kemarin'],['7d','7 hari'],['month','Bulan ini'],['lmonth','Bulan lalu'],['custom','Pilih tanggal']];
  let pts=[],ctitle='';
  if(U.from===U.to){ctitle='Omset per jam';const hs=Object.keys(r.byHour).map(Number);const a=Math.min(7,...hs),b=Math.max(21,...hs);for(let h=a;h<=b;h++)pts.push({l:pad(h),full:`${pad(h)}:00–${pad(h)}:59`,v:r.byHour[h]||0})}
  else{ctitle='Omset per hari';let d=parseKey(U.from),e=parseKey(U.to),g=0;while(d<=e&&g<92){const k=dkey(d);pts.push({l:String(d.getDate()),full:fmtDate(k),v:r.byDay[k]||0});d=addDays(d,1);g++}}
  const prods=Object.values(r.byP).sort((a,b)=>b.qty-a.qty);
  const bestQty=prods.slice(0,5);
  const bestProfit=[...prods].sort((a,b)=>(b.om-b.md)-(a.om-a.md)).slice(0,5);
  const maxQty=Math.max(1,...bestQty.map(p=>p.qty));
  const maxProfit=Math.max(1,...bestProfit.map(p=>p.om-p.md));
  const label=U.from===U.to?fmtDate(U.from):`${fmtDate(U.from)} – ${fmtDate(U.to)}`;
  const cats=EXP_CATS.filter(([c])=>r.byCat[c]);const expTot=r.opex+r.bahan;
  return topBar('Laporan')+`
  <div class="chips" style="margin-bottom:10px">${P.map(([k,l])=>`<button class="chip ${U.rp===k?'on':''}" data-rp="${k}">${l}</button>`).join('')}</div>
  ${U.rp==='custom'?`<div class="f2" style="margin-bottom:10px"><input type="date" id="rf" value="${U.from}"><input type="date" id="rt" value="${U.to}"></div>`:''}
  <p class="muted" style="font-size:13px;margin-bottom:12px">${esc(label)}</p>
  <div class="inl" style="margin-bottom:12px;flex-wrap:wrap"><button class="btn primary" data-act="printreport">🖨 Cetak periode dipilih</button><button class="btn" data-act="printdaily">Cetak harian</button><button class="btn" data-act="printweekly">Cetak mingguan</button><button class="btn" data-act="printmonthly">Cetak bulanan</button><button class="btn" data-act="printprofit">📈 Laporan laba</button><button class="btn" data-act="exportcsv">⬇ Ekspor Excel / CSV</button><button class="btn" data-act="exportdetail">⬇ Detail transaksi CSV</button></div>
  <div class="kpis k3">
    <div class="card kpi hero"><div class="l">Laba bersih</div><div class="v" style="${r.lb<0?'color:#FFB4A8':''}">${r.lb<0?'−':''}${rp(Math.abs(r.lb))}</div><div class="h">Omset − HPP − biaya operasional · margin ${mg}%</div></div>
    <div class="card kpi"><div class="l">Omset</div><div class="v">${rp(r.om)}</div><div class="h">${r.disc?'Setelah diskon '+rp(r.disc):'Total penjualan'}</div></div>
    <div class="card kpi"><div class="l">Laba kotor</div><div class="v">${rp(r.lk)}</div><div class="h">Omset − HPP ${rp(r.md)}</div></div>
    <div class="card kpi"><div class="l">Biaya operasional</div><div class="v">${rp(r.opex)}</div><div class="h">Gas, gaji, sewa, dll.</div></div>
    <div class="card kpi"><div class="l">Transaksi</div><div class="v">${r.n}</div><div class="h">${r.items} item${r.voids?' · '+r.voids+' batal':''} · rata² ${rp(r.n?r.om/r.n:0)}</div></div>
  </div>
  <div class="grid2 sec">
    <div class="card" style="padding:16px"><div class="row" style="margin-bottom:6px"><h3>${ctitle}</h3></div>${r.n?barChart(pts):'<p class="empty">Belum ada penjualan di periode ini.</p>'}</div>
    <div class="card" style="padding:16px"><h3 style="margin-bottom:6px">Rincian laba</h3>
      ${sline('Omset',rp(r.om))}${sline('− Modal bahan (HPP)',rp(r.md))}${sline('= Laba kotor',rp(r.lk),'',true)}
      ${sline('− Biaya operasional',rp(r.opex))}${sline('= Laba bersih',(r.lb<0?'−':'')+rp(Math.abs(r.lb)),r.lb<0?'neg-t':'ok',true)}
    </div>
  </div>
  <div class="grid2 sec">
    <div class="card" style="padding:16px"><h3 style="margin-bottom:2px">Pengeluaran per kategori</h3><p class="muted" style="font-size:12.5px">Total ${rp(expTot)}</p>
      ${cats.length?cats.map(([c,ic])=>hbar(ic+' '+c,r.byCat[c],expTot)).join(''):'<p class="empty" style="padding:24px">Belum ada pengeluaran dicatat.</p>'}</div>
    <div class="card" style="padding:16px"><h3 style="margin-bottom:6px">Arus kas (uang nyata)</h3>
      ${sline('Uang masuk (penjualan)',rp(r.om),'ok')}${sline('Uang keluar: belanja bahan',rp(r.bahan))}${sline('Uang keluar: operasional',rp(r.opex))}
      ${sline('Selisih kas',(r.kasNet<0?'−':'')+rp(Math.abs(r.kasNet)),r.kasNet<0?'neg-t':'ok',true)}
      <p class="muted" style="font-size:12px;margin-top:8px">Belanja bahan tidak dikurangkan dari laba bersih karena sudah dihitung lewat HPP. Di sini terlihat sebagai uang yang benar-benar keluar.</p>
      <h3 style="margin:14px 0 2px;font-size:14px">Metode bayar</h3>${METHODS.map(m=>hbar(m,r.byM[m]||0,r.om)).join('')}
    </div>
  </div>
  <div class="grid2 sec">
    <div class="card" style="padding:16px"><h3 style="margin-bottom:4px">🏆 5 produk paling laris</h3><p class="muted" style="font-size:12px;margin-bottom:10px">Diurutkan berdasarkan jumlah item terjual</p>
      ${bestQty.length?bestQty.map((p,i)=>`<div style="margin:12px 0"><div class="row" style="font-size:13px"><span><b>${i+1}.</b> ${esc(p.name)}</span><b>${p.qty} pcs</b></div><div style="height:7px;background:#F3ECE2;border-radius:99px;margin-top:6px"><div style="height:100%;width:${Math.round(p.qty/maxQty*100)}%;background:var(--brand);border-radius:99px"></div></div></div>`).join(''):'<p class="empty">Belum ada penjualan.</p>'}
    </div>
    <div class="card" style="padding:16px"><h3 style="margin-bottom:4px">💰 5 produk paling menguntungkan</h3><p class="muted" style="font-size:12px;margin-bottom:10px">Diurutkan berdasarkan total laba kotor per produk</p>
      ${bestProfit.length?bestProfit.map((p,i)=>`<div style="margin:12px 0"><div class="row" style="font-size:13px"><span><b>${i+1}.</b> ${esc(p.name)}</span><b class="ok">${rp(p.om-p.md)}</b></div><div style="height:7px;background:#F3ECE2;border-radius:99px;margin-top:6px"><div style="height:100%;width:${Math.round((p.om-p.md)/maxProfit*100)}%;background:var(--brand);border-radius:99px"></div></div></div>`).join(''):'<p class="empty">Belum ada penjualan.</p>'}
    </div>
  </div>
  <div class="card sec" style="padding:6px 6px 2px;overflow-x:auto"><h3 style="padding:10px 10px 4px">Penjualan per produk</h3>
   ${prods.length?`<table><thead><tr><th>Produk</th><th class="n">Qty</th><th class="n">Omset</th><th class="n">Modal</th><th class="n">Laba kotor</th></tr></thead><tbody>
   ${prods.map(p=>`<tr><td>${esc(p.name)}</td><td class="n">${p.qty}</td><td class="n">${rp(p.om)}</td><td class="n">${rp(p.md)}</td><td class="n ok">${rp(p.om-p.md)}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Belum ada penjualan.</p>'}
  </div>`}

/* ===== KAS: pengeluaran, kas laci, modal usaha ===== */
function dayCash(k){const D=S.days[k]||{};let sales=0,exp=0,expAll=0;
  Object.values(D.trx||{}).forEach(t=>{if(t.status!=='void'&&t.method==='Tunai')sales+=t.total});
  Object.values(D.exp||{}).forEach(x=>{if(x.del)return;expAll+=x.amount;if(x.src!=='Transfer')exp+=x.amount});
  const open=D.kas?.open,close=D.kas?.close;const expected=(open?open.amount:0)+sales-exp;
  return {D,sales,exp,expAll,open,close,expected}}
function mKas(){const tabs=`<div class="chips" style="margin-bottom:12px"><button class="chip ${U.kasTab==='harian'?'on':''}" data-kastab="harian">Kas harian</button><button class="chip ${U.kasTab==='modal'?'on':''}" data-kastab="modal">Modal usaha</button></div>`;
  return topBar('Kas & Biaya',U.kasTab==='harian'?`<button class="btn primary" data-act="enew">+ Pengeluaran</button>`:'')+tabs+(U.kasTab==='modal'?kasModal():kasHarian())}
function kasHarian(){const k=U.kasDate,c=dayCash(k);const exps=Object.values(c.D.exp||{}).filter(x=>!x.del).sort((a,b)=>b.t-a.t);
  const diff=c.close?c.close.amount-c.close.expected:0;
  return `<div class="inl" style="margin-bottom:12px"><button class="btn" data-kd="-1" aria-label="Hari sebelumnya">‹</button><input type="date" id="kd" value="${k}" style="flex:1"><button class="btn" data-kd="1" aria-label="Hari berikutnya">›</button></div>
  <div class="grid2">
  <div class="card" style="padding:16px">
    <div class="row" style="margin-bottom:6px"><h3>💵 Kas laci</h3>${c.close?`<span class="tag ${diff===0?'okt':diff>0?'':'void'}">${diff===0?'Pas':diff>0?'Lebih '+rp(diff):'Kurang '+rp(-diff)}</span>`:c.open?'<span class="tag okt">Buka</span>':'<span class="tag">Belum dibuka</span>'}</div>
    ${!c.open?`<p class="muted" style="font-size:13.5px;margin-bottom:12px">Isi uang yang ada di laci saat toko buka (uang kembalian/modal receh).</p>
      <div class="inl"><input id="kOpen" type="number" inputmode="numeric" placeholder="Saldo awal, mis. 100000"><button class="btn primary" data-act="kopen">Buka kas</button></div>`
    :`${sline('Saldo awal'+(c.open.by?' · '+esc(c.open.by):''),rp(c.open.amount))}${sline('+ Penjualan tunai',rp(c.sales),'ok')}${sline('− Pengeluaran tunai',rp(c.exp))}${sline('Seharusnya di laci',rp(c.expected),'',true)}
      ${c.close?`${sline('Uang fisik dihitung'+(c.close.by?' · '+esc(c.close.by):''),rp(c.close.amount))}${sline('Selisih',(diff<0?'−':diff>0?'+':'')+rp(Math.abs(diff)),diff<0?'neg-t':'ok')}
        <div class="inl" style="margin-top:10px"><button class="btn" data-act="kreopen" style="flex:1">Buka ulang</button><button class="btn" data-act="keditopen" style="flex:1">Ubah saldo awal</button></div>`
      :`<p class="muted" style="font-size:13px;margin:10px 0 8px">Saat tutup toko, hitung uang di laci lalu isi di sini.</p>
        <div class="inl"><input id="kClose" type="number" inputmode="numeric" placeholder="Uang fisik di laci"><button class="btn primary" data-act="kclose">Tutup kas</button></div>
        <button class="btn ghost" data-act="keditopen" style="margin-top:6px;font-size:13px;padding:6px 0">Ubah saldo awal</button>`}`}
  </div>
  <div class="card" style="padding:16px">
    <div class="row" style="margin-bottom:4px"><h3>🧾 Pengeluaran</h3><b>${rp(c.expAll)}</b></div>
    ${exps.length?`<div class="list" style="margin:0 -16px">${exps.map(x=>{const ic=(EXP_CATS.find(e=>e[0]===x.cat)||[,'📝'])[1];return `<button class="it" style="width:100%;text-align:left" data-exp="${esc(x.id)}">
      <span class="logo" style="font-size:20px">${ic}</span><div class="grow"><div class="t">${rp(x.amount)}</div><div class="s">${esc(x.cat)}${x.note?' · '+esc(x.note):''} · ${fmtTime(x.t)}${x.by?' · '+esc(x.by):''}</div></div><span class="tag">${x.src==='Transfer'?'Transfer':'Laci'}</span></button>`}).join('')}</div>`
    :'<p class="empty" style="padding:26px 10px">Belum ada pengeluaran hari ini.</p>'}
  </div></div>`}
function expForm(x){const edit=!!x;x=x||{cat:BAHAN,amount:'',note:'',src:'Laci'};let cat=x.cat,src=x.src==='Transfer'?'Transfer':'Laci';
  openModal(`<h3 style="margin-bottom:14px">${edit?'Ubah pengeluaran':'Catat pengeluaran'}</h3>
  <div class="field"><label>Kategori</label><div class="chips" id="eCat" style="flex-wrap:wrap">${EXP_CATS.map(([c,ic])=>`<button type="button" class="chip ${c===cat?'on':''}" data-c="${esc(c)}">${ic} ${esc(c)}</button>`).join('')}</div></div>
  <p class="muted" id="eHint" style="font-size:12px;margin:-4px 0 12px"></p>
  <div class="field"><label>Nominal (Rp)</label><input id="eA" type="number" inputmode="numeric" value="${esc(x.amount)}" placeholder="mis. 50000"></div>
  <div class="field"><label>Catatan (opsional)</label><input id="eN" value="${esc(x.note)}" placeholder="mis. tepung 5 kg, telur 2 kg"></div>
  <div class="field"><label>Dibayar dari</label><div class="chips" id="eSrc"><button type="button" class="chip ${src==='Laci'?'on':''}" data-s="Laci">💵 Uang laci</button><button type="button" class="chip ${src==='Transfer'?'on':''}" data-s="Transfer">🏦 Transfer / lainnya</button></div></div>
  <div class="f2" style="margin-top:8px">${edit?'<button class="btn danger" id="eDel">Hapus</button>':'<button class="btn" id="eX">Batal</button>'}<button class="btn primary" id="eS">Simpan</button></div>`);
  const hint=()=>{$('#eHint').textContent=cat===BAHAN?'Belanja bahan tercatat sebagai uang keluar, tapi tidak mengurangi laba bersih (sudah dihitung lewat HPP produk).':'Mengurangi laba bersih.'};hint();
  $('#eCat').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;cat=b.dataset.c;$('#eCat').querySelectorAll('.chip').forEach(z=>z.classList.toggle('on',z===b));hint()};
  $('#eSrc').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;src=b.dataset.s;$('#eSrc').querySelectorAll('.chip').forEach(z=>z.classList.toggle('on',z===b))};
  $('#eX')&&($('#eX').onclick=closeModal);
  $('#eDel')&&($('#eDel').onclick=async()=>{if(await ask('Hapus pengeluaran ini?','Hapus',true)){try{await dayPatch(x.date,{exp:{[x.id]:{del:true}}});toast('Pengeluaran dihapus')}catch(e){toast('Gagal menghapus')}}});
  $('#eS').onclick=async()=>{const amount=num($('#eA').value);if(amount<=0)return toast('Nominal harus diisi');
    const now=new Date();const k=edit?x.date:U.kasDate;const t=edit?x.t:(k===dkey(now)?now.getTime():parseKey(k).getTime()+12*3600e3);
    const ne={id:edit?x.id:uid(),date:k,t,cat,amount,note:$('#eN').value.trim(),src,by:edit?x.by:(me?me.name:'')};
    $('#eS').disabled=true;try{await dayPatch(k,{exp:{[ne.id]:ne}});closeModal();toast('Pengeluaran dicatat')}catch(e){$('#eS').disabled=false;toast('Gagal menyimpan')}};
  setTimeout(()=>$('#eA')&&$('#eA').focus(),50);
}
function allTimeProfit(){let lb=0;const last30={};const cut=dkey(addDays(new Date(),-29));
  Object.keys(S.days).forEach(k=>{const r=report(k,k);lb+=r.lb;if(k>=cut)last30[k]=r.lb});
  const v=Object.values(last30);const avg=v.length?v.reduce((a,b)=>a+b,0)/30:0;return {lb,avg}}
function kasModal(){const inv=(S.config.invest||[]).slice().sort((a,b)=>String(a.date).localeCompare(b.date));const tot=inv.reduce((s,x)=>s+num(x.amount),0);
  const {lb,avg}=allTimeProfit();const pc=tot?Math.max(0,Math.min(100,Math.round(lb/tot*100))):0;const sisa=Math.max(0,tot-lb);
  const est=sisa<=0?'':avg>0?`Perkiraan balik modal ±${Math.ceil(sisa/avg)} hari lagi (rata-rata laba bersih 30 hari terakhir ${rp(avg)}/hari).`:'Belum bisa diperkirakan: laba bersih 30 hari terakhir belum positif.';
  return `<div class="grid2"><div class="card" style="padding:16px">
    <h3 style="margin-bottom:2px">🎯 Balik modal</h3><p class="muted" style="font-size:12.5px;margin-bottom:12px">Total laba bersih sejak awal dibanding total modal usaha</p>
    ${tot?`<div class="row" style="align-items:flex-end"><div><div style="font-size:26px;font-weight:800">${pc}%</div><div class="muted" style="font-size:12.5px">${rp(Math.max(0,lb))} dari ${rp(tot)}</div></div>${sisa<=0?'<span class="tag okt">🎉 Sudah balik modal</span>':`<div style="text-align:right"><div class="muted" style="font-size:12px">Sisa</div><b>${rp(sisa)}</b></div>`}</div>
      <div style="height:10px;background:#F3ECE2;border-radius:99px;margin:12px 0 10px"><div style="height:100%;width:${pc}%;background:var(--ok);border-radius:99px"></div></div>
      <p class="muted" style="font-size:12.5px">${est}</p>`:'<p class="empty" style="padding:20px 6px">Catat modal usaha (peralatan, cetakan, gerobak, dll.) untuk melihat kapan usaha balik modal.</p>'}
  </div>
  <div class="card" style="padding:16px"><div class="row" style="margin-bottom:4px"><h3>🧰 Modal usaha</h3><button class="btn" data-act="inew" style="padding:7px 12px">+ Tambah</button></div>
    ${inv.length?`<div class="list" style="margin:0 -16px">${inv.map(x=>`<button class="it" style="width:100%;text-align:left" data-inv="${esc(x.id)}"><div class="grow"><div class="t">${esc(x.name)}</div><div class="s">${esc(fmtDate(x.date))}</div></div><b>${rp(x.amount)}</b></button>`).join('')}</div>
      ${sline('Total modal',rp(tot),'',true)}`:'<p class="empty" style="padding:20px 6px">Belum ada.</p>'}
  </div></div>`}
function invForm(x){const edit=!!x;x=x||{name:'',amount:'',date:dkey(new Date())};
  openModal(`<h3 style="margin-bottom:14px">${edit?'Ubah modal usaha':'Tambah modal usaha'}</h3>
  <div class="field"><label>Nama</label><input id="iN" value="${esc(x.name)}" placeholder="mis. Cetakan pukis 2 buah, gerobak"></div>
  <div class="f2"><div class="field"><label>Nominal (Rp)</label><input id="iA" type="number" inputmode="numeric" value="${esc(x.amount)}"></div>
  <div class="field"><label>Tanggal</label><input id="iD" type="date" value="${esc(x.date)}"></div></div>
  <div class="f2" style="margin-top:8px">${edit?'<button class="btn danger" id="iDel">Hapus</button>':'<button class="btn" id="iX">Batal</button>'}<button class="btn primary" id="iS">Simpan</button></div>`);
  $('#iX')&&($('#iX').onclick=closeModal);
  const list=()=>(S.config.invest||[]).slice();
  $('#iDel')&&($('#iDel').onclick=async()=>{if(await ask(`Hapus "${x.name}"?`,'Hapus',true)){try{await saveConfig({invest:list().filter(z=>z.id!==x.id)});toast('Dihapus')}catch(e){toast('Gagal menghapus')}}});
  $('#iS').onclick=async()=>{const name=$('#iN').value.trim(),amount=num($('#iA').value),date=$('#iD').value||dkey(new Date());
    if(!name)return toast('Nama wajib diisi');if(amount<=0)return toast('Nominal harus diisi');
    const it={id:edit?x.id:uid(),name,amount,date};const l=list();const i=l.findIndex(z=>z.id===it.id);if(i>=0)l[i]=it;else l.push(it);
    $('#iS').disabled=true;try{await saveConfig({invest:l});closeModal();toast('Modal usaha disimpan')}catch(e){$('#iS').disabled=false;toast('Gagal menyimpan')}};
}
after.kas=()=>{const kd=$('#kd');if(kd)kd.onchange=e=>{if(e.target.value){U.kasDate=e.target.value;mount()}}};
after.laporan=()=>{const f=$('#rf'),t=$('#rt');if(f){const ch=()=>{if(f.value&&t.value){U.from=f.value<=t.value?f.value:t.value;U.to=f.value<=t.value?t.value:f.value;mount()}};f.onchange=ch;t.onchange=ch}};

/* ===== SETELAN ===== */
function mSetelan(){return topBar('Setelan')+`
  <div class="card" style="padding:18px;max-width:560px">
    <h3 style="margin-bottom:12px">Info toko & struk</h3>
    <div class="field"><label>Nama toko</label><input id="sN" value="${esc(S.config.shopName)}"></div>
    <div class="field"><label>Alamat / no. HP (opsional)</label><input id="sA" value="${esc(S.config.address||'')}"></div>
    <div class="field"><label>Pesan bawah struk</label><input id="sF" value="${esc(S.config.footer||'')}"></div>
    <div class="field"><label>Ukuran kertas printer thermal</label><select id="sW"><option value="58" ${String(S.config.paperWidth||'58')==='58'?'selected':''}>58 mm (disarankan)</option><option value="80" ${String(S.config.paperWidth||'58')==='80'?'selected':''}>80 mm</option></select><small class="muted">Profil awal Kue Pukis Kuy menggunakan kertas 58 mm dengan area cetak sekitar 48 mm.</small></div>
    <div class="card" style="padding:12px;margin:10px 0 14px;background:#FFFCF7;box-shadow:none"><b style="font-size:13px">Profil printer yang disarankan</b><p class="muted" style="font-size:12.5px;margin-top:5px">Bluetooth + USB · ESC/POS · Android dan Windows. Saat mencetak, pilih printer pada dialog cetak perangkat. Aplikasi belum memasangkan atau menghubungkan Bluetooth secara otomatis.</p></div>
    <button class="btn primary" data-act="scfg">Simpan</button>
  </div>
  <div class="card sec" style="padding:18px;max-width:560px">
    <h3 style="margin-bottom:6px">Penyimpanan data</h3>
    <p class="muted" style="font-size:13.5px;margin-bottom:12px">${mode==='cloud'?'Data tersimpan di cloud — aman walau halaman ditutup, dan sama di HP, tablet, maupun laptop yang membuka aplikasi ini dengan akun Anda.':'Data tersimpan di browser perangkat ini saja. Rutin salin cadangan supaya tidak hilang.'}</p>
    <div class="inl" style="flex-wrap:wrap"><button class="btn" data-act="download">⬇ Unduh cadangan</button><button class="btn" data-act="backup">Salin cadangan</button>
    <label class="btn" style="cursor:pointer;font-size:15px;color:inherit;width:auto">⬆ Pulihkan<input type="file" id="restoreFile" accept=".json,application/json" hidden></label></div>
  </div>
  <div class="card sec" style="padding:18px;max-width:560px">
    <div class="row" style="margin-bottom:10px"><h3>Akun</h3><button class="btn" data-act="unew" style="padding:8px 12px">+ Tambah akun</button></div>
    <div class="list" style="margin:0 -14px">${users.map(u=>`<div class="it"><span class="av">${esc(initials(u.name))}</span>
      <div class="grow"><div class="t">${esc(u.name)} ${me&&u.id===me.id?'<span class="tag">Anda</span>':''}</div><div class="s">PIN ${u.pinLen||'?'} angka</div></div>
      <button class="btn" data-upin="${esc(u.id)}" style="padding:7px 10px;font-size:13px">Ganti PIN</button>
      ${me&&u.id!==me.id?`<button class="btn danger" data-udel="${esc(u.id)}" style="padding:7px 10px;font-size:13px">Hapus</button>`:''}</div>`).join('')}</div>
    <p class="muted" style="font-size:12.5px;margin-top:8px">Akun & PIN tersimpan di perangkat ini saja. Buat minimal 2 akun supaya ada yang bisa mengganti PIN kalau lupa.</p>
    <button class="btn danger" data-act="logout" style="margin-top:12px">Keluar dari akun</button>
  </div>
  <div class="card sec" style="padding:18px;max-width:560px">
    <h3 style="margin-bottom:6px">Pasang aplikasi</h3>
    ${isStandalone()?'<p class="ok" style="font-weight:600">✓ Sudah berjalan sebagai aplikasi terpasang.</p>'
      :installEvt?'<p class="muted" style="font-size:13.5px;margin-bottom:12px">Pasang Kue Pukis Kuy di perangkat ini: ada ikon di layar, buka layar penuh, dan tetap jalan saat offline.</p><button class="btn primary" data-act="install">📲 Pasang aplikasi</button>'
      :`<p class="muted" style="font-size:13.5px">${installHelp()}</p>`}
  </div>`}
after.setelan=()=>{const f=$('#restoreFile');if(f)f.onchange=()=>{if(f.files[0])restoreFrom(f.files[0]);f.value=''}};

/* ===== Events ===== */
document.addEventListener('click',async e=>{
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
  const a=e.target.closest('[data-add]');if(a){const id=a.dataset.add;U.cart[id]=(U.cart[id]||0)+1;renderGrid();renderCart();return}
  const inc=e.target.closest('[data-inc]');if(inc){U.cart[inc.dataset.inc]++;renderGrid();renderCart();return}
  const dec=e.target.closest('[data-dec]');if(dec){const id=dec.dataset.dec;U.cart[id]--;if(U.cart[id]<=0)delete U.cart[id];renderGrid();renderCart();return}
  const m=e.target.closest('[data-method]');if(m){U.method=m.dataset.method;renderCart();return}
  const pq=e.target.closest('[data-paid]');if(pq){U.paid=pq.dataset.paid;$('#paid').value=U.paid;calc();return}
  const c=e.target.closest('[data-cat]');if(c){U.cat=c.dataset.cat;renderCats();renderGrid();return}
  const pt=e.target.closest('[data-ptab]');if(pt){U.prodTab=pt.dataset.ptab;mount();return}
  const sk=e.target.closest('[data-stk]');if(sk){const st=S.stock[sk.dataset.stk];if(st)stockDetail(st);return}
  const pe=e.target.closest('[data-pedit]');if(pe){productForm(S.products[pe.dataset.pedit]);return}
  const tr=e.target.closest('[data-trx]');if(tr){const t=S.days[U.hist]?.trx?.[tr.dataset.trx];if(t)showReceipt(t);return}
  const hd=e.target.closest('[data-hd]');if(hd){U.hist=dkey(addDays(parseKey(U.hist),+hd.dataset.hd));mount();return}
  const up=e.target.closest('[data-upin]');if(up){userForm(users.find(u=>u.id===up.dataset.upin));return}
  const ud=e.target.closest('[data-udel]');if(ud){const u=users.find(x=>x.id===ud.dataset.udel);if(u&&await ask(`Hapus akun "${u.name}"? Riwayat transaksinya tetap tersimpan.`,'Hapus',true)){users=users.filter(x=>x.id!==u.id);saveUsers();mount();toast('Akun dihapus')}return}
  const kt=e.target.closest('[data-kastab]');if(kt){U.kasTab=kt.dataset.kastab;mount();return}
  const kd=e.target.closest('[data-kd]');if(kd){U.kasDate=dkey(addDays(parseKey(U.kasDate),+kd.dataset.kd));mount();return}
  const ex=e.target.closest('[data-exp]');if(ex){const x=S.days[U.kasDate]?.exp?.[ex.dataset.exp];if(x)expForm({...x,date:x.date||U.kasDate});return}
  const iv=e.target.closest('[data-inv]');if(iv){invForm((S.config.invest||[]).find(z=>z.id===iv.dataset.inv));return}
  const r=e.target.closest('[data-rp]');if(r){if(r.dataset.rp==='custom'){U.rp='custom'}else setPreset(r.dataset.rp);mount();return}
  const act=e.target.closest('[data-act]');if(!act)return;
  switch(act.dataset.act){
    case 'pay':doPay();break;
    case 'clear':if(Object.keys(U.cart).length&&await ask('Kosongkan semua pesanan?','Kosongkan',true)){U.cart={};U.disc=0;U.paid='';renderGrid();renderCart()}break;
    case 'sheet-open':document.body.classList.add('sheet');break;
    case 'sheet-close':document.body.classList.remove('sheet');break;
    case 'pnew':productForm();break;
    case 'snew':stockForm();break;
    case 'sseed':act.disabled=true;try{await seedStock()}catch(e){toast('Gagal menambah contoh')}break;
    case 'seed':act.disabled=true;try{await seed()}catch(e){toast('Gagal menambah contoh')}break;
    case 'scfg':try{await saveConfig({shopName:$('#sN').value.trim()||'Kue Pukis Kuy',address:$('#sA').value.trim(),footer:$('#sF').value.trim(),paperWidth:$('#sW').value});toast('Setelan disimpan')}catch(e){toast('Gagal menyimpan')}break;
    case 'printreport':printReport(U.from,U.to);break;
    case 'printdaily':{const k=dkey(new Date());printReport(k,k);break}
    case 'printweekly':{const now=new Date(),monday=addDays(now,-((now.getDay()+6)%7));printReport(dkey(monday),dkey(addDays(monday,6)));break}
    case 'printmonthly':{const now=new Date(),first=new Date(now.getFullYear(),now.getMonth(),1),last=new Date(now.getFullYear(),now.getMonth()+1,0);printReport(dkey(first),dkey(last));break}
    case 'printprofit':printProfitReport(U.from,U.to);break;
    case 'exportcsv':downloadReportCSV(U.from,U.to,false);break;
    case 'exportdetail':downloadReportCSV(U.from,U.to,true);break;
    case 'backup':copyText(backupJSON());break;
    case 'download':downloadBackup();break;
    case 'unew':userForm();break;
    case 'logout':logout();break;
    case 'install':doInstall();break;
    case 'enew':expForm();break;
    case 'inew':invForm();break;
    case 'kopen':{const v=$('#kOpen').value;if(v===''||num(v)<0)return toast('Isi saldo awal (boleh 0)');try{await dayPatch(U.kasDate,{kas:{open:{amount:num(v),by:me?me.name:'',t:Date.now()}}});toast('Kas dibuka')}catch(e){toast('Gagal menyimpan')}break}
    case 'kclose':{const v=$('#kClose').value;if(v===''||num(v)<0)return toast('Isi jumlah uang di laci');const c=dayCash(U.kasDate);
      try{await dayPatch(U.kasDate,{kas:{close:{amount:num(v),expected:c.expected,by:me?me.name:'',t:Date.now()}}});const d=num(v)-c.expected;toast(d===0?'Kas pas ✓':d>0?'Kas lebih '+rp(d):'Kas kurang '+rp(-d))}catch(e){toast('Gagal menyimpan')}break}
    case 'kreopen':if(await ask('Buka ulang kas? Hasil hitung tutup kas akan dihapus.','Buka ulang')){try{await dayPatch(U.kasDate,{kas:{close:null}});}catch(e){toast('Gagal')}}break;
    case 'keditopen':{const c=dayCash(U.kasDate);openModal(`<h3 style="margin-bottom:12px">Ubah saldo awal</h3><div class="field"><input id="kE" type="number" inputmode="numeric" value="${c.open?c.open.amount:0}"></div><div class="f2"><button class="btn" id="kEx">Batal</button><button class="btn primary" id="kEs">Simpan</button></div>`);
      $('#kEx').onclick=closeModal;$('#kEs').onclick=async()=>{try{await dayPatch(U.kasDate,{kas:{open:{...(c.open||{}),amount:Math.max(0,num($('#kE').value)),t:c.open?.t||Date.now()}}});closeModal();toast('Saldo awal diubah')}catch(e){toast('Gagal')}};break}
  }
});
$('#scrim').onclick=()=>document.body.classList.remove('sheet');
addEventListener('resize',()=>document.querySelectorAll('.dt-title').forEach(e=>e.style.display=innerWidth>=1024?'block':'none'));
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VIEWS.some(v=>v[0]===h)&&h!==U.view)go(h)});

/* ===== Akun (login PIN lokal) ===== */
const AK='pukiskuy_users',SK='pukiskuy_session';
let users=[],me=null,pinBuf='',pickId=null,fails=0,lockUntil=0;
function loadUsers(){try{users=JSON.parse(localStorage.getItem(AK)||'[]')}catch(e){users=[]}}
function saveUsers(){try{localStorage.setItem(AK,JSON.stringify(users))}catch(e){toast('Gagal menyimpan akun di perangkat ini')}}
async function hashPin(pin,salt){const txt=salt+':'+pin;
  try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  catch(e){let h=5381;for(const ch of txt)h=((h<<5)+h+ch.charCodeAt(0))|0;return 'd'+(h>>>0).toString(16)}}
async function makeUser(name,pin){const id=uid();const salt=uid();return {id,name,salt,pinLen:pin.length,pin:await hashPin(pin,salt),created:Date.now()}}
const validPin=p=>/^\d{4,6}$/.test(p);
function setSession(u){me=u;try{u?localStorage.setItem(SK,u.id):localStorage.removeItem(SK)}catch(e){}}
function initials(n){return String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()}

function showAuth(){document.body.classList.add('locked');closeModal();const a=$('#auth');pinBuf='';
  if(!users.length){
    a.innerHTML=`<div class="abox card">
      <div class="logo big-logo">${LOGO}</div><h2>Selamat datang 👋</h2>
      <p class="muted" style="margin:4px 0 18px">Buat akun pertama untuk membuka kasir Kue Pukis Kuy.</p>
      <div class="field"><label>Nama</label><input id="uN" placeholder="mis. Rina" autocomplete="off"></div>
      <div class="f2"><div class="field"><label>PIN (4–6 angka)</label><input id="uP" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div>
      <div class="field"><label>Ulangi PIN</label><input id="uP2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div></div>
      <button class="btn primary block" id="uGo">Buat akun & masuk</button>
      <p class="muted" style="font-size:12px;margin-top:12px">Akun & PIN tersimpan di perangkat ini. Ingat PIN Anda baik-baik.</p></div>`;
    $('#uGo').onclick=async()=>{const name=$('#uN').value.trim(),p=$('#uP').value,p2=$('#uP2').value;
      if(!name)return toast('Nama wajib diisi');if(!validPin(p))return toast('PIN harus 4–6 angka');if(p!==p2)return toast('PIN tidak sama');
      const u=await makeUser(name,p);users.push(u);saveUsers();setSession(u);unlock();toast('Halo '+name+'!')};
    setTimeout(()=>$('#uN')&&$('#uN').focus(),50);return;
  }
  if(!pickId||!users.some(u=>u.id===pickId))pickId=(users.find(u=>u.id===lastUser())||users[0]).id;
  renderLogin();
}
function lastUser(){try{return localStorage.getItem(SK+'_last')}catch(e){return null}}
function renderLogin(){const u=users.find(x=>x.id===pickId);const a=$('#auth');
  a.innerHTML=`<div class="abox card">
    <div class="logo big-logo">${LOGO}</div><h2>${esc(S.config.shopName||'Kue Pukis Kuy')}</h2>
    <p class="muted" style="margin:2px 0 16px">Pilih akun lalu masukkan PIN</p>
    ${users.length>1?`<div class="ulist">${users.map(x=>`<button class="ubtn ${x.id===pickId?'on':''}" data-pick="${esc(x.id)}"><span class="av">${esc(initials(x.name))}</span><span>${esc(x.name)}</span></button>`).join('')}</div>`
      :`<div class="ulist"><div class="ubtn on"><span class="av">${esc(initials(u.name))}</span><span>${esc(u.name)}</span></div></div>`}
    <div class="dots" id="dots">${Array.from({length:u.pinLen||6},(_,i)=>`<i class="${i<pinBuf.length?'f':''}"></i>`).join('')}</div>
    <div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-key="${n}">${n}</button>`).join('')}<button data-key="del" aria-label="Hapus">⌫</button><button data-key="0">0</button><button data-key="ok" class="kok" aria-label="Masuk">→</button></div>
    <p class="muted" style="font-size:12px;margin-top:14px">Lupa PIN? Minta pengguna lain menggantinya lewat Setelan → Akun.</p></div>`;
}
function updDots(){const u=users.find(x=>x.id===pickId);$('#dots').innerHTML=Array.from({length:u.pinLen||6},(_,i)=>`<i class="${i<pinBuf.length?'f':''}"></i>`).join('')}
async function tryLogin(){const u=users.find(x=>x.id===pickId);if(!u||!pinBuf)return;
  if(Date.now()<lockUntil){pinBuf='';updDots();return toast(`Terlalu banyak salah. Tunggu ${Math.ceil((lockUntil-Date.now())/1000)} detik`)}
  if(await hashPin(pinBuf,u.salt)===u.pin){fails=0;setSession(u);try{localStorage.setItem(SK+'_last',u.id)}catch(e){}unlock();toast('Halo '+u.name+'!')}
  else{fails++;pinBuf='';updDots();const d=$('#dots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');
    if(fails>=5){lockUntil=Date.now()+30000;fails=0;toast('5x salah. Coba lagi 30 detik lagi')}else toast('PIN salah')}}
function keyPress(k){if(!$('#dots'))return;const u=users.find(x=>x.id===pickId);
  if(k==='del')pinBuf=pinBuf.slice(0,-1);else if(k==='ok'){tryLogin();return}else if(pinBuf.length<6)pinBuf+=k;
  updDots();if(pinBuf.length===(u.pinLen||6))setTimeout(tryLogin,80)}
function unlock(){document.body.classList.remove('locked');$('#auth').innerHTML='';mount()}
async function logout(){if(!await ask('Keluar dari akun '+(me?me.name:'')+'?','Keluar'))return;setSession(null);document.body.classList.remove('sheet');showAuth()}
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('locked')||!$('#dots'))return;
  if(/^\d$/.test(e.key))keyPress(e.key);else if(e.key==='Backspace')keyPress('del');else if(e.key==='Enter')keyPress('ok')});
$('#auth').addEventListener('click',e=>{const k=e.target.closest('[data-key]');if(k){keyPress(k.dataset.key);return}
  const p=e.target.closest('[data-pick]');if(p){pickId=p.dataset.pick;pinBuf='';renderLogin()}});

function userForm(u){const edit=!!u;
  openModal(`<h3 style="margin-bottom:14px">${edit?'Ganti PIN — '+esc(u.name):'Tambah akun'}</h3>
  ${edit?'':'<div class="field"><label>Nama</label><input id="aN" autocomplete="off"></div>'}
  <div class="f2"><div class="field"><label>PIN baru (4–6 angka)</label><input id="aP" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div>
  <div class="field"><label>Ulangi PIN</label><input id="aP2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></div></div>
  <div class="f2" style="margin-top:6px"><button class="btn" id="aX">Batal</button><button class="btn primary" id="aS">Simpan</button></div>`);
  $('#aX').onclick=closeModal;
  $('#aS').onclick=async()=>{const p=$('#aP').value,p2=$('#aP2').value;
    if(!validPin(p))return toast('PIN harus 4–6 angka');if(p!==p2)return toast('PIN tidak sama');
    if(edit){const salt=uid();Object.assign(u,{salt,pinLen:p.length,pin:await hashPin(p,salt)});saveUsers();closeModal();toast('PIN diganti')}
    else{const name=$('#aN').value.trim();if(!name)return toast('Nama wajib diisi');if(users.some(x=>x.name.toLowerCase()===name.toLowerCase()))return toast('Nama sudah dipakai');
      users.push(await makeUser(name,p));saveUsers();closeModal();toast('Akun ditambahkan')}
    mount()};
}

/* ===== Instal aplikasi (PWA) ===== */
let installEvt=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(U.view==='setelan'&&me)mount()});
addEventListener('appinstalled',()=>{installEvt=null;toast('Aplikasi terpasang ✓');if(U.view==='setelan'&&me)mount()});
async function doInstall(){if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;mount()}
function installHelp(){const ua=navigator.userAgent;
  if(/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document))return 'Di Safari: ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) → <b>Tambah ke Layar Utama</b>.';
  if(/Android/.test(ua))return 'Di Chrome: ketuk menu <b>⋮</b> (kanan atas) → <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>.';
  return 'Di Chrome atau Edge: klik ikon <b>Instal</b> (⊕ / monitor dengan panah) di ujung kanan kolom alamat, atau menu <b>⋮</b> → <b>Instal Kue Pukis Kuy</b>.'}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}

/* ===== Cetak laporan A4 ===== */
function printReport(from,to){
  const r=report(from,to);
  const shop=esc(S.config.shopName||'Kue Pukis Kuy');
  const address=esc(S.config.address||'');
  const period=from===to?fmtDate(from):`${fmtDate(from)} – ${fmtDate(to)}`;
  const products=Object.values(r.byP).sort((a,b)=>b.qty-a.qty);
  const expenses=[];
  Object.keys(S.days).sort().forEach(k=>{
    if(k<from||k>to)return;
    Object.values(S.days[k].exp||{}).filter(x=>!x.del).sort((a,b)=>a.t-b.t)
      .forEach(x=>expenses.push({...x,date:k}));
  });
  const transactions=[];
  Object.keys(S.days).sort().forEach(k=>{
    if(k<from||k>to)return;
    Object.values(S.days[k].trx||{}).sort((a,b)=>a.t-b.t)
      .forEach(t=>transactions.push({...t,date:k}));
  });
  const money=v=>'Rp '+Number(v||0).toLocaleString('id-ID');
  const rows=(items,fn,empty,cols)=>items.length?items.map(fn).join(''):`<tr><td colspan="${cols}" class="empty">${empty}</td></tr>`;
  const productRows=rows(products,p=>`<tr><td>${esc(p.name)}</td><td class="num">${p.qty}</td><td class="num">${money(p.om)}</td><td class="num">${money(p.md)}</td><td class="num">${money(p.om-p.md)}</td></tr>`,'Tidak ada penjualan pada periode ini',5);
  const expenseRows=rows(expenses,x=>`<tr><td>${esc(fmtDate(x.date))}</td><td>${esc(x.cat||'-')}</td><td>${esc(x.note||'-')}</td><td>${esc(x.src||'Laci')}</td><td class="num">${money(x.amount)}</td></tr>`,'Tidak ada pengeluaran pada periode ini',5);
  const transactionRows=rows(transactions,t=>`<tr class="${t.status==='void'?'void':''}"><td>${esc(fmtDate(t.date))}</td><td>${esc(fmtTime(t.t))}</td><td>${esc(t.id)}</td><td>${esc(t.by||'-')}</td><td>${esc(t.method||'-')}</td><td>${t.status==='void'?'Dibatalkan':'Selesai'}</td><td class="num">${money(t.total)}</td></tr>`,'Tidak ada transaksi pada periode ini',7);
  const categoryRows=rows(Object.entries(r.byCat),x=>`<tr><td>${esc(x[0])}</td><td class="num">${money(x[1])}</td></tr>`,'Tidak ada pengeluaran tercatat',2);
  const win=window.open('','_blank');
  if(!win){toast('Popup diblokir. Izinkan popup untuk mencetak laporan.');return}
  win.document.open();
  win.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Laporan ${shop}</title>
  <style>
  *{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#222;margin:24px}
  h1{font-size:21px;margin:0 0 4px}h2{font-size:14px;margin:22px 0 8px}
  p{margin:3px 0}.muted{color:#666}.head{border-bottom:2px solid #333;padding-bottom:12px}
  .summary{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
  .metric{border:1px solid #bbb;padding:9px}.metric span{display:block;color:#555;font-size:10px;margin-bottom:5px}.metric b{font-size:14px}
  table{width:100%;border-collapse:collapse;margin-top:6px}th,td{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}
  th{background:#f1f1f1}.num{text-align:right;white-space:nowrap}.empty{text-align:center;color:#777;padding:12px}
  .void{color:#888;text-decoration:line-through}.note{font-size:10px;color:#555;margin-top:7px}
  .sign{display:flex;justify-content:flex-end;margin-top:42px}.sign div{width:190px;text-align:center}
  @page{size:A4 portrait;margin:14mm}
  @media print{body{margin:0}.no-print{display:none}}
  </style></head><body>
  <div class="head"><h1>${shop}</h1>${address?`<p>${address}</p>`:''}<p><b>LAPORAN PENJUALAN & KEUANGAN</b></p><p>Periode: ${esc(period)}</p><p class="muted">Dicetak: ${esc(new Date().toLocaleString('id-ID'))}</p></div>
  <div class="summary">
    <div class="metric"><span>Omset penjualan</span><b>${money(r.om)}</b></div>
    <div class="metric"><span>HPP / modal produk</span><b>${money(r.md)}</b></div>
    <div class="metric"><span>Laba kotor</span><b>${money(r.lk)}</b></div>
    <div class="metric"><span>Biaya operasional</span><b>${money(r.opex)}</b></div>
    <div class="metric"><span>Laba bersih</span><b>${money(r.lb)}</b></div>
    <div class="metric"><span>Selisih kas</span><b>${money(r.kasNet)}</b></div>
    <div class="metric"><span>Diskon</span><b>${money(r.disc)}</b></div>
    <div class="metric"><span>Transaksi berhasil</span><b>${r.n}</b></div>
    <div class="metric"><span>Jumlah item terjual</span><b>${r.items}</b></div>
  </div>
  <h2>Penjualan per Produk</h2><table><thead><tr><th>Produk</th><th class="num">Qty</th><th class="num">Omset</th><th class="num">HPP</th><th class="num">Laba kotor</th></tr></thead><tbody>${productRows}</tbody></table>
  <h2>Pengeluaran per Kategori</h2><table><thead><tr><th>Kategori</th><th class="num">Nominal</th></tr></thead><tbody>${categoryRows}</tbody></table>
  <h2>Rincian Pengeluaran</h2><table><thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th>Sumber dana</th><th class="num">Nominal</th></tr></thead><tbody>${expenseRows}</tbody></table>
  <h2>Detail Transaksi</h2><table><thead><tr><th>Tanggal</th><th>Waktu</th><th>No. transaksi</th><th>Kasir</th><th>Metode bayar</th><th>Status</th><th class="num">Total</th></tr></thead><tbody>${transactionRows}</tbody></table>
  <p class="note">Catatan: transaksi yang dibatalkan tetap ditampilkan pada detail, tetapi tidak dihitung dalam omset, laba, dan jumlah transaksi berhasil. Belanja bahan ditampilkan sebagai arus kas dan tidak dikurangkan lagi dari laba bersih karena HPP sudah dihitung dari produk terjual.</p>
  <div class="sign"><div>Mengetahui,<br><br><br><br>(____________________)</div></div>
  <script>window.onload=()=>setTimeout(()=>window.print(),300);window.onafterprint=()=>window.close();<\/script>
  </body></html>`);
  win.document.close();
}

/* ===== Cetak rekap keuntungan usaha ===== */
function printProfitReport(from,to){
  const r=report(from,to);
  const shop=esc(S.config.shopName||'Kue Pukis Kuy');
  const address=esc(S.config.address||'');
  const period=from===to?fmtDate(from):`${fmtDate(from)} – ${fmtDate(to)}`;
  const money=v=>'Rp '+Number(v||0).toLocaleString('id-ID');
  const products=Object.values(r.byP).sort((a,b)=>(b.om-b.md)-(a.om-a.md));
  const productRows=products.length?products.map(p=>`<tr><td>${esc(p.name)}</td><td class="n">${p.qty}</td><td class="n">${money(p.om)}</td><td class="n">${money(p.md)}</td><td class="n">${money(p.om-p.md)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">Belum ada penjualan pada periode ini</td></tr>';
  const margin=r.om?((r.lb/r.om)*100):0;
  const win=window.open('','_blank');
  if(!win){toast('Popup diblokir. Izinkan popup untuk mencetak laporan.');return}
  win.document.open();
  win.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rekap Keuntungan ${shop}</title>
  <style>
  *{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#222;margin:24px}
  h1{font-size:21px;margin:0 0 4px}h2{font-size:14px;margin:22px 0 8px}
  p{margin:3px 0}.muted{color:#666}.head{border-bottom:2px solid #333;padding-bottom:12px}
  .summary{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:16px}
  .metric{border:1px solid #bbb;padding:12px}.metric span{display:block;color:#555;font-size:11px;margin-bottom:6px}.metric b{font-size:16px}
  table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #bbb;padding:7px;text-align:left}
  th{background:#f1f1f1}.n{text-align:right;white-space:nowrap}.empty{text-align:center;color:#777;padding:14px}
  .positive{color:#176b36}.negative{color:#a32222}.formula{margin-top:16px;padding:12px;border:1px solid #bbb}
  .sign{display:flex;justify-content:flex-end;margin-top:48px}.sign div{width:190px;text-align:center}
  @page{size:A4 portrait;margin:14mm}@media print{body{margin:0}}
  </style></head><body>
  <div class="head"><h1>${shop}</h1>${address?`<p>${address}</p>`:''}<p><b>REKAP KEUNTUNGAN USAHA</b></p><p>Periode: ${esc(period)}</p><p class="muted">Dicetak: ${esc(new Date().toLocaleString('id-ID'))}</p></div>
  <div class="summary">
    <div class="metric"><span>Total omzet penjualan</span><b>${money(r.om)}</b></div>
    <div class="metric"><span>Total HPP produk terjual</span><b>${money(r.md)}</b></div>
    <div class="metric"><span>Laba kotor</span><b>${money(r.lk)}</b></div>
    <div class="metric"><span>Biaya operasional</span><b>${money(r.opex)}</b></div>
    <div class="metric"><span>Laba bersih</span><b class="${r.lb<0?'negative':'positive'}">${r.lb<0?'−':''}${money(Math.abs(r.lb))}</b></div>
    <div class="metric"><span>Margin laba bersih</span><b class="${margin<0?'negative':'positive'}">${margin.toFixed(1).replace('.',',')}%</b></div>
    <div class="metric"><span>Diskon penjualan</span><b>${money(r.disc)}</b></div>
    <div class="metric"><span>Transaksi berhasil</span><b>${r.n}</b></div>
  </div>
  <h2>Kontribusi keuntungan per produk</h2>
  <table><thead><tr><th>Produk</th><th class="n">Qty</th><th class="n">Omzet</th><th class="n">HPP</th><th class="n">Laba kotor</th></tr></thead><tbody>${productRows}</tbody></table>
  <div class="formula"><b>Perhitungan laba</b><p>Omzet penjualan: ${money(r.om)}</p><p>− HPP produk terjual: ${money(r.md)}</p><p><b>= Laba kotor: ${money(r.lk)}</b></p><p>− Biaya operasional: ${money(r.opex)}</p><p><b>= Laba bersih: ${r.lb<0?'−':''}${money(Math.abs(r.lb))}</b></p></div>
  <p class="muted" style="font-size:10px;margin-top:10px">Catatan: laba bersih dihitung dari omzet dikurangi HPP produk terjual dan biaya operasional. Belanja bahan ditampilkan terpisah sebagai arus kas dan tidak dikurangkan lagi agar tidak terjadi penghitungan ganda. Transaksi batal tidak dihitung.</p>
  <div class="sign"><div>Mengetahui,<br><br><br><br>(____________________)</div></div>
  <script>window.onload=()=>setTimeout(()=>window.print(),300);window.onafterprint=()=>window.close();<\/script>
  </body></html>`);
  win.document.close();
}

/* ===== Ekspor laporan Excel/CSV ===== */
function csvCell(v){
  let x=String(v??'');
  if(typeof v!=='number'&&/^[\s]*[=+\-@]/.test(x))x="'"+x;
  return '"'+x.replace(/"/g,'""')+'"';
}
function downloadCSVFile(rows,name){
  const csv='\uFEFF'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  toast('File CSV berhasil diunduh');
}
function downloadReportCSV(from,to,detailOnly=false){
  const r=report(from,to),rows=[],range=from===to?from:from+'_sampai_'+to;
  if(!detailOnly){
    rows.push(['LAPORAN KEUANGAN KUE PUKIS KUY'],['Periode',from,to],[],
      ['RINGKASAN','NILAI (RUPIAH)'],['Omzet penjualan',r.om],['Diskon',r.disc],
      ['HPP produk terjual',r.md],['Laba kotor',r.lk],['Pengeluaran operasional',r.opex],
      ['Laba bersih',r.lb],['Belanja bahan (arus kas)',r.bahan],
      ['Selisih kas periode (penjualan - semua pengeluaran)',r.kasNet],
      ['Jumlah transaksi',r.n],['Jumlah produk terjual',r.items],[],
      ['PENJUALAN PER PRODUK','QTY','OMZET','HPP','LABA KOTOR']);
    Object.values(r.byP).sort((a,b)=>b.qty-a.qty).forEach(x=>rows.push([x.name,x.qty,x.om,x.md,x.om-x.md]));
    rows.push([],['PENGELUARAN PER KATEGORI','NILAI']);
    Object.entries(r.byCat).forEach(([k,v])=>rows.push([k,v]));
  }
  rows.push([],['DETAIL TRANSAKSI','TANGGAL','WAKTU','NO TRANSAKSI','KASIR','METODE BAYAR','STATUS','TOTAL','DISKON','HPP']);
  Object.keys(S.days).sort().forEach(k=>{
    if(k<from||k>to)return;
    Object.values(S.days[k].trx||{}).sort((a,b)=>a.t-b.t).forEach(t=>{
      rows.push(['',k,fmtTime(t.t),t.id,t.by||'',t.method||'',t.status||'selesai',t.total||0,t.discount||0,t.cost||0]);
    });
  });
  rows.push([],['DETAIL ITEM PENJUALAN','TANGGAL','NO TRANSAKSI','PRODUK','QTY','HARGA SATUAN','TOTAL ITEM']);
  Object.keys(S.days).sort().forEach(k=>{
    if(k<from||k>to)return;
    Object.values(S.days[k].trx||{}).filter(t=>t.status!=='void').forEach(t=>{
      (t.items||[]).forEach(it=>rows.push(['',k,t.id,it.name,it.qty,it.price,it.qty*it.price]));
    });
  });
  if(!detailOnly){
    rows.push([],['DETAIL PENGELUARAN','TANGGAL','WAKTU','KATEGORI','CATATAN','SUMBER DANA','NOMINAL']);
    Object.keys(S.days).sort().forEach(k=>{
      if(k<from||k>to)return;
      Object.values(S.days[k].exp||{}).filter(x=>!x.del).sort((a,b)=>a.t-b.t).forEach(x=>rows.push(['',k,fmtTime(x.t),x.cat,x.note||'',x.src||'Laci',x.amount]));
    });
  }
  downloadCSVFile(rows,`kue-pukis-kuy-${detailOnly?'detail-transaksi-':'laporan-'}${range}.csv`);
}

/* ===== Cadangan: unduh & pulihkan ===== */
function isRecord(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
function isValidBackup(j){
  if(!isRecord(j)||j.app!=='kue-pukis-kuy'||!isRecord(j.products)||!isRecord(j.days))return false;
  if(j.stock!==undefined&&!isRecord(j.stock))return false;
  if(j.config!==undefined&&!isRecord(j.config))return false;
  if(!Object.values(j.products).every(isRecord)||!Object.values(j.stock||{}).every(isRecord))return false;
  return Object.values(j.days).every(d=>isRecord(d)&&(!d.trx||isRecord(d.trx))&&(!d.exp||isRecord(d.exp))&&(!d.stk||isRecord(d.stk)));
}
function backupJSON(){return JSON.stringify({app:'kue-pukis-kuy',exportedAt:new Date().toISOString(),products:S.products,days:S.days,stock:S.stock,config:S.config},null,1)}
function downloadBackup(){try{const blob=new Blob([backupJSON()],{type:'application/json'});const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=`pukiskuy-cadangan-${dkey(new Date())}.json`;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Cadangan diunduh')}catch(e){toast('Tidak bisa mengunduh di sini — pakai Salin')}}
async function restoreFrom(file){let j;try{j=JSON.parse(await file.text())}catch(e){return toast('File cadangan tidak valid')}
  if(!isValidBackup(j))return toast('File ini bukan cadangan Kue Pukis Kuy atau strukturnya rusak');
  const n=Object.values(j.days).reduce((s,d)=>s+Object.keys(d.trx||{}).length,0);
  if(!await ask(`Pulihkan ${Object.keys(j.products).length} produk & ${n} transaksi? Data yang ada sekarang akan diganti.`,'Pulihkan',true))return;
  await ready;
  try{
    if(mode==='cloud'){
      for(const id of Object.keys(S.products))if(!j.products[id])await db.collection('products').doc(id).delete();
      for(const [id,p] of Object.entries(j.products)){const {id:_,...b}=p;await db.collection('products').doc(id).set(b)}
      for(const k of Object.keys(S.days))if(!j.days[k])await db.doc('days/'+k).delete();
      for(const [k,d] of Object.entries(j.days))await db.doc('days/'+k).set({...d,date:k});
      const js=j.stock||{};for(const id of Object.keys(S.stock))if(!js[id])await db.collection('stock').doc(id).delete();
      for(const [id,x] of Object.entries(js)){const {id:_,...b}=x;await db.collection('stock').doc(id).set(b)}
      if(j.config)await db.doc('config/shop').set({...S.config,...j.config});
    }
    S.products=j.products;S.days=j.days;S.stock=j.stock||{};S.config={...S.config,...(j.config||{})};if(mode!=='cloud')lsSave();
    toast('Data dipulihkan ✓');mount();
  }catch(e){console.error(e);toast('Gagal memulihkan sebagian data')}}

/* ===== Boot ===== */
document.querySelectorAll('[data-logo]').forEach(e=>e.innerHTML=LOGO);
{const h=location.hash.slice(1);if(VIEWS.some(v=>v[0]===h))U.view=h}
setPreset('today');initStore();loadUsers();
{let sid=null;try{sid=localStorage.getItem(SK)}catch(e){}me=users.find(u=>u.id===sid)||null}
if(me)mount();else showAuth();
