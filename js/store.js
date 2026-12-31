'use strict';
// Local data and the store's pricing rules. Every view uses the same totals.
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const product=id=>PRODUCTS.find(p=>p.id===Number(id));
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const main=$('#main'), layer=$('#layer');
let page='', params=new URLSearchParams(), disposal=()=>{}, timer;
const actions=Object.create(null);
let ephemeral=false;
const cache=new Map();
function read(key,fallback){
  if(cache.has(key)) return cache.get(key);
  try{return JSON.parse(localStorage.getItem('rt_'+key))??fallback;}catch{return fallback;}
}
function write(key,value){
  cache.set(key,value);
  try{localStorage.setItem('rt_'+key,JSON.stringify(value));}catch{ephemeral=true;}
}
let bag=read('cart',[]).filter(i=>product(i.id)&&i.qty>0).map(i=>({...i,color:i.color||product(i.id).colors[0]}));
let saved=read('wish',[]).filter(product);
let profile=read('user',null);
let coupon=read('coupon','')||'';
let orders=read('orders',[]);

function evaluate(code,method='',items=bag,history=orders){
  const rule=SHOP.coupons.find(c=>c.code===code);
  if(!rule)return {error:'Check the code and try again.'};
  if(rule.first&&history.length)return {error:'This code is for your first order only.'};
  const eligible=items.filter(i=>{
    const p=product(i.id);
    return (!rule.brands||rule.brands.includes(p.brand))&&(!rule.genders||rule.genders.includes(p.gender));
  });
  if(!eligible.length)return {error:'Your bag has no eligible pairs for this code.'};
  const cost=rows=>rows.reduce((sum,i)=>sum+product(i.id).price*i.qty,0);
  const base=cost(eligible);
  if(rule.min&&cost(items)<rule.min)return {error:`Add ${money(rule.min-cost(items))} more to use ${code}.`};
  if(rule.pay==='prepaid'&&!['card','upi'].includes(method)){
    return method==='cod'?{error:'Choose card or UPI to use this code.'}:{amount:0, note:'Discount applies at checkout with card or UPI.'};
  }
  if(rule.type==='ship')return {amount:0,ship:true,note:'Delivery is free.'};
  const amount=Math.min(base,rule.max||Infinity,Math.round(rule.type==='percent'?base*rule.value/100:rule.value));
  return {amount,note:`You save ${money(amount)}.`};
}
function totals(method='',items=bag,code=coupon,history=orders){
  let mrp=0,pay=0,n=0;
  for(const i of items){
    const p=product(i.id);
    mrp+=p.mrp*i.qty;pay+=p.price*i.qty;n+=i.qty;
  }
  const rule=code?evaluate(code,method,items,history):{};
  const del=pay&&!rule.ship&&pay<SHOP.freeShipAbove?SHOP.shipFee:0;
  const cod=pay&&method==='cod'?SHOP.codFee:0;
  const cdisc=rule.amount||0;
  return {n,mrp,pay,disc:mrp-pay,cdisc,del,cod,code:rule.error?'':code,total:pay+del+cod-cdisc};
}
function saveBag(){
  write('cart',bag);
  if(!bag.length||evaluate(coupon).error){coupon='';write('coupon','');}
  counts();
}
function addPair(id,size,color,qty){
  const line=bag.find(i=>i.id===id&&i.size===size&&i.color===color);
  if(line)line.qty+=qty;
  else bag.push({id,size,color,qty});
  saveBag();
}
function changeLine(i,delta){
  if(!bag[i]||bag[i].qty+delta<1)return;
  bag[i].qty+=delta;
  saveBag();
}
function toggleSave(id){
  const active=!saved.includes(id);
  saved=active?[...saved,id]:saved.filter(x=>x!==id);
  write('wish',saved);counts();
  $$(`[data-action="save"][data-id="${id}"]`).forEach(b=>{
    b.setAttribute('aria-pressed',String(active));
    if(!reduceMotion.matches)b.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:300});
  });
  if(page==='wishlist')wishlist();
  toast(active?'Saved to wishlist':'Removed from wishlist');
}
function toast(message){
  const notice=$('#notice');
  (layer.open?layer:document.body).append(notice);
  notice.textContent=ephemeral?'Browser storage is disabled. Changes last for this visit.':message;
  notice.classList.add('show');clearTimeout(timer);
  timer=setTimeout(()=>notice.classList.remove('show'),2500);
}
function dismiss(){
  if(layer.contains($('#notice')))document.body.append($('#notice'));
  if(layer.open)layer.close();
  document.body.classList.remove('locked');
}
function panel(label,content,kind='drawer'){
  if(layer.contains($('#notice')))document.body.append($('#notice'));
  layer.className=kind;
  layer.setAttribute('aria-label',label);
  layer.innerHTML=`<div class="panelbar"><h2>${label}</h2>${iconButton('close','Close','close')}</div>${content}`;
  document.body.classList.add('locked');
  if(!layer.open)layer.showModal();
  layer.scrollTop=0;
  return layer;
}
function go(target){
  dismiss();
  if(location.hash===target)render();
  else location.hash=target;
}
const paths={
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5.3 5.3"/>',
  bag:'<path d="M5 7.2h14l1.2 12.6a1.3 1.3 0 0 1-1.4 1.4H5.2a1.3 1.3 0 0 1-1.4-1.4Z"/><path d="M8.6 9V6a3.4 3.4 0 1 1 6.8 0v3"/>',
  heart:'<path d="M12 20.6 3.9 13A5.95 5.95 0 0 1 12 4.3 5.95 5.95 0 0 1 20.1 13Z"/>',
  user:'<circle cx="12" cy="7.4" r="4.2"/><path d="M4.5 21v-1.3a5.2 5.2 0 0 1 5.2-5.2h4.6a5.2 5.2 0 0 1 5.2 5.2V21"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  menu:'<path d="M2 5h20M2 12h20M2 19h20"/>',
  left:'<path d="m14.7 5.4-6.6 6.6 6.6 6.6"/>',
  right:'<path d="m9.3 5.4 6.6 6.6-6.6 6.6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  truck:'<path d="M2 17V5h12v12H8m6-9h4l4 5v4h-2m-4 0h-2M4 17H2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
  box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5V7zm0 0 9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
  sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  tag:'<path d="M3 4h9l9 9-8 8-10-10z"/><circle cx="8" cy="8.5" r="1"/>',
  zoom:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M7 10.5h7M10.5 7v7"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 4v-1H3v12h1"/>',
  star:'<path fill="currentColor" stroke="none" d="M12 1l3.4 7 7.6 1-5.5 5.5 1.3 7.5-6.8-3.6L5.2 22l1.3-7.5L1 9l7.6-1z"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[n]}</svg>`;
const iconButton=(name,label,act,attr='')=>`<button type="button" class="icon" aria-label="${esc(label)}" data-action="${act}" ${attr}>${icon(name)}</button>`;
const stripes='<i class="stripes" aria-hidden="true"></i>';
const price=p=>`<div class="price"><strong>${money(p.price)}</strong> <s>${money(p.mrp)}</s> <span>${p.discount}% off</span></div>`;
const rating=p=>p.rating?`<span class="rating">${icon('star')} ${p.rating.toFixed(1)}</span>`:'';
const saveButton=p=>iconButton('heart','Save '+p.brand+' '+p.name+' to wishlist','save',`data-id="${p.id}" aria-pressed="${saved.includes(p.id)}"`);
const empty=(title,text,link='#shop',action='Shop all shoes')=>`<section class="empty"><h2>${title}</h2><p>${text}</p><a class="button" href="${link}">${action}</a></section>`;
const url=p=>'#product?id='+p.id;
function photo(p,src=p.image){
  const [w,x,y]=src===p.image?(imageFit[p.id]||[100,50,50]):[95,50,44];
  return `<span class="photo shoe-${p.id}"><img src="${src}" alt="${esc(p.brand+' '+p.name)}" style="width:${w}%;transform:translate(-${x}%,-${y}%)"></span>`;
}
function card(p){
  return `<article class="card">
    <div class="tile"><a href="${url(p)}" class="tile-link" tabindex="-1">${photo(p)}</a>
      <span class="flag">${p.discount}% off</span>${saveButton(p)}
      <button class="quick" data-action="quick" data-id="${p.id}" aria-label="Quick shop ${esc(p.name)}">${icon('plus')}<span>Quick shop</span></button>
    </div>
    <div class="meta"><span>${p.gender} · ${p.category}</span>${rating(p)}</div>
    <h3><a href="${url(p)}">${p.brand} ${p.name}</a></h3>
    ${price(p)}
  </article>`;
}
function counts(){
  const count=totals().n;
  for(const [id,n] of [['bagCount',count],['wishCount',saved.length]]){
    const el=$('#'+id); if(el){el.textContent=n||'';el.hidden=!n;}
  }
}
Object.assign(actions,{
  close:dismiss,save:b=>toggleSave(+b.dataset.id),quick:b=>quickShop(product(b.dataset.id))
});
