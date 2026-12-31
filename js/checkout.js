'use strict';
let payMethod='';
const payLabels={card:'Credit or debit card',upi:'UPI',cod:'Cash on delivery'};
const date=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
function codes(apply){
  return SHOP.coupons.map(c=>`<button class="coupon" data-code="${c.code}" data-action="${apply?'apply':'copy'}">
    <b>${icon('tag')}${c.code}</b><span>${c.desc}</span><small>${apply?'Apply code':'Copy code'} ${icon(apply?'plus':'copy')}</small></button>`).join('');
}
function summary(t){
  const row=(label,n,cls='')=>`<div class="${cls}"><dt>${label}</dt><dd>${n}</dd></div>`;
  return `<dl class="bill">${row('MRP ('+t.n+(t.n===1?' pair)':' pairs)'),money(t.mrp))}
    ${row('Discount','−'+money(t.disc),'saving')}
    ${t.cdisc?row('Coupon '+esc(t.code),'−'+money(t.cdisc),'saving'):''}
    ${row('Delivery',t.del?money(t.del):'Free')}
    ${t.cod?row('Cash on delivery',money(t.cod)):''}
    ${row('Total',money(t.total),'total')}</dl>`;
}
function checkoutTotals(){
  const step=page==='checkout',method=step?payMethod:'';
  const t=totals(method);
  const result=coupon?evaluate(coupon,method):null;
  return `<h2>Order summary</h2>
    ${step?bag.map((i,k)=>item(i,k,true)).join(''):''}
    <div class="promo">
      <form id="coupon"><input aria-label="Coupon code" name="code" placeholder="Coupon code" maxlength="32" value="${esc(coupon)}" ${coupon?'readonly':''}>
      ${coupon?'<button class="under" data-action="removeCode" type="button">Remove</button>':'<button class="under">Apply</button>'}</form>
      <small id="codeStatus" role="status">${result?esc(result.error||result.note):''}</small>
      <button class="under" data-action="moreCodes">View available coupons</button>
    </div>${summary(t)}
    ${step?'':`<a href="#checkout" class="button full">Checkout · ${money(t.total)}</a>`}
    <p class="hint">${t.del?'Add '+money(SHOP.freeShipAbove-t.pay)+' more for free delivery.':'You qualify for free delivery.'}</p>`;
}
function refreshBill(){
  if(!$('#bill'))return;
  $('#bill').innerHTML=checkoutTotals();
  $('#coupon').onsubmit=e=>{e.preventDefault();applyCode(e.currentTarget.elements.code.value.trim().toUpperCase());};
  if($('#place'))$('#place').textContent='Place demo order · '+money(totals(payMethod).total);
}
function applyCode(code){
  const result=evaluate(code,page==='checkout'?payMethod:'');
  if(result.error){
    if(layer.open)toast(result.error);
    else $('#codeStatus').textContent=result.error;
    return;
  }
  coupon=code;write('coupon',coupon);dismiss();refreshBill();toast(code+' applied');
}
function item(i,index,readonly=false){
  const p=product(i.id);
  return `<article class="line" data-line="${index}">
    <a class="mini" href="${url(p)}" tabindex="-1">${photo(p)}</a>
    <div><a href="${url(p)}"><b>${p.brand} ${p.name}</b></a>
      <small>UK ${Number(i.size)} · ${esc(i.color||p.colors[0])}${readonly?' · Qty '+Number(i.qty):''}</small>
      ${readonly?'':`<div class="lineEdit"><div class="qty">${iconButton('minus','Decrease quantity','dec',i.qty===1?'disabled':'')}${Number(i.qty)}${iconButton('plus','Increase quantity','inc')}</div><button class="under" data-action="remove">Remove</button></div>`}
    </div><strong>${money((i.price||p.price)*i.qty)}</strong></article>`;
}
const emptyBag=()=>empty('Your bag is empty','Choose a pair and select your UK size to get started.');
function bagPanel(added=false){
  const t=totals();
  panel(added?'Added to bag':'Shopping bag ('+t.n+')',!bag.length?emptyBag():`<div class="drawerItems">${bag.map((i,k)=>item(i,k)).join('')}</div>
    <div class="drawer-total"><div><b>Subtotal</b><b>${money(t.pay)}</b></div><small>Coupons and delivery are calculated in your bag.</small>
    <a href="#bag" class="button full">View bag &amp; checkout</a><button class="under" data-action="close">Continue shopping</button></div>`,'drawer bag-drawer');
}
function bagPage(){
  main.innerHTML=`<section class="wrap inner"><div class="page-title"><h1>Shopping bag</h1><a class="under" href="#shop">Continue shopping</a></div>
    ${bag.length?`<div class="two"><div>${bag.map((i,k)=>item(i,k)).join('')}</div><aside class="box" id="bill"></aside></div>`:emptyBag()}</section>`;
  refreshBill();
}
function editLine(button,delta){
  const i=Number(button.closest('[data-line]').dataset.line);
  if(delta)changeLine(i,delta);
  else {bag.splice(i,1);saveBag();}
  if(page==='bag')bagPage();
  if(layer.open)bagPanel();
}
Object.assign(actions,{
  bag:()=>page==='checkout'?go('#bag'):bagPanel(),
  dec:b=>editLine(b,-1),inc:b=>editLine(b,1),remove:b=>editLine(b,0),
  offers:()=>panel('Offer codes',`<div class="codeList">${codes(false)}</div>`),
  moreCodes:()=>panel('Choose a coupon',`<div class="codeList">${codes(true)}</div>`),
  copy:async b=>{
    const code=b.dataset.code;
    try{await navigator.clipboard.writeText(code);toast(code+' copied');}
    catch{
      panel('Copy coupon',`<label>Coupon code<input value="${esc(code)}" readonly></label>`,'popup');
      $('input',layer).select();
    }
  },
  apply:b=>applyCode(b.dataset.code),
  removeCode:()=>{coupon='';write('coupon','');refreshBill();}
});
  const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'];

function checkout(){
  if(!bag.length){main.innerHTML=emptyBag();return;}
  let address=read('address',null)||read('addr',null)||profile||{};
  payMethod='card';
  main.innerHTML=`<section class="wrap inner"><div class="page-title"><h1>Checkout</h1><a class="under" href="#bag">Edit bag</a></div>
    <p class="disclaimer">Demo checkout. Use sample details. No payment is taken or order shipped. Your order stays on this device.</p>
    <div class="two"><div class="box" id="step"></div><aside class="box" id="bill"></aside></div></section>`;
  function delivery(){
    const input=(key,label,attrs,full=false)=>`<label class="${full?'wide':''}">${label}
      <input required name="${key}" value="${esc(address[key])}" ${attrs}></label>`;
    $('#step').innerHTML=`<h2>Delivery details</h2><form class="formgrid" id="address" autocomplete="off">
      ${input('name','Full name','maxlength="70" pattern=".*\\S.*\\S.*" title="Please enter a name with at least two letters."')}
      ${input('phone','Mobile number','type="tel" maxlength="10" inputmode="numeric" pattern="[6-9][0-9]{9}" placeholder="10 digits" title="Enter a 10-digit Indian mobile number."')}
      ${input('email','Email address','type="email" maxlength="100"',true)}
      ${input('address','House number, street and area','minlength="6" maxlength="150" pattern=".*\\S.*" ',true)}
      ${input('city','City','maxlength="60" minlength="2" pattern=".*\\S.*"')}
      <label>State or union territory<select required name="state"><option value="">Select state or territory</option>${STATES.map(s=>`<option ${s===address.state?'selected':''}>${s}</option>`).join('')}</select></label>
      ${input('pin','PIN code','maxlength="6" inputmode="numeric" pattern="[1-9][0-9]{5}" title="Enter a six-digit PIN code."')}
      <div class="wide"><button class="button full">Continue to payment</button></div>
    </form>`;
    $('#address').onsubmit=e=>{
      e.preventDefault();
      address=Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,v.trim()]));
      write('address',address);payment();
    };
    refreshBill();
  }
  function payment(){
    $('#step').innerHTML=`<h2>Payment method</h2><p>${esc(address.name)} · ${esc(address.city)} ${esc(address.pin)} <button id="back" class="under">Edit</button></p>
      <form id="pay" class="stack">
      ${Object.entries(payLabels).map(([value,label])=>`<label class="method"><input type="radio" value="${value}" name="method" ${payMethod===value?'checked':''}>${label}${value==='cod'?' (+'+money(SHOP.codFee)+')':''}</label>`).join('')}
      <p id="methodText" class="hint"></p><button id="place" class="button"></button></form>`;
    $('#back').onclick=delivery;
    const method=()=>{
      payMethod=$('#pay').elements.method.value;
      $('#methodText').textContent={card:'Sample card selected. No card details are required.',upi:'Simulated UPI approval. No money will be transferred.',cod:'This option adds the sample delivery collection fee.'}[payMethod];
      refreshBill();
    };
    $('#pay').onchange=method;method();window.scrollTo(0,0);
    $('#pay').onsubmit=e=>{
      e.preventDefault();if(!bag.length)return;
      if(coupon&&evaluate(coupon,payMethod).error){toast('Remove the prepaid coupon or select card or UPI.');return;}
      $('#place').disabled=true;
      const order={id:'RT'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase(),ts:Date.now(),
        customer:address,items:bag.map(i=>({...i,name:product(i.id).name,brand:product(i.id).brand,price:product(i.id).price})),
        payment:{method:payMethod,label:payLabels[payMethod],status:payMethod==='cod'?'Pay on delivery (demo)':'Paid (demo)'},totals:totals(payMethod)};
      orders.unshift(order);write('orders',orders);
      bag=[];saveBag();go('#order?id='+order.id+'&new=1');
    };
  }
  delivery();
}
const stages=['Order placed','Confirmed','Packed','Shipped','Out for delivery','Delivered'];
const stage=o=>Math.max(0,Math.min(stages.length-1,Math.floor((Date.now()-o.ts)/(SHOP.trackStepSeconds*1000))));
function orderList(){
  main.innerHTML=`<section class="wrap inner"><div class="page-title"><h1>My orders</h1></div>
    <form id="track" class="tools"><label>Order ID<input name="id" required maxlength="40" placeholder="RT order number"></label>
    <label>Mobile number<input name="phone" type="tel" inputmode="numeric" required maxlength="10" placeholder="Used at checkout"></label>
    <button class="button">Track order</button></form><p id="trackError" role="alert"></p>
    <p class="hint">Demo orders are saved in this browser only.</p>
    <div class="orderList">${orders.length?orders.map((o,k)=>`<article class="box"><div><h3>${esc(o.id)}</h3>
      <small>${date(o.ts)} · ${money(o.totals.total)} · <b class="stageName">${stages[stage(o)]}</b></small></div>
      <div><a class="button sm" href="#order?id=${encodeURIComponent(o.id)}">View order</a>
      <button class="button outline sm" data-action="pdf" data-index="${k}">Invoice PDF</button></div></article>`).join(''):empty('No orders yet','Your purchases will show here once you finish checkout.')}</div></section>`;
  $('#track').onsubmit=e=>{
    e.preventDefault();const data=new FormData(e.currentTarget);
    const o=orders.find(order=>order.id===data.get('id').trim().toUpperCase()&&order.customer.phone===data.get('phone').trim());
    if(o)go('#order?id='+o.id);else $('#trackError').textContent='No order in this browser matches those details.';
  };
  const id=setInterval(()=>$$('.stageName').forEach((el,k)=>el.textContent=stages[stage(orders[k])]),3000);
  disposal=()=>clearInterval(id);
}
function orderPage(){
  const k=orders.findIndex(o=>o.id===params.get('id')),o=orders[k];
  if(!o){main.innerHTML=empty('Order not found','This order isn’t available on this device.','#orders','My orders');return;}
  const c=o.customer;
  main.innerHTML=`<section class="wrap inner"><div class="page-title"><h1>${params.get('new')?'Thank you, '+esc(c.name.split(' ')[0])+'!':'Order details'}</h1><a class="under" href="#orders">My orders</a></div>
    <p class="disclaimer">Demo order ${esc(o.id)} · ${date(o.ts)}. Tracking advances every ${SHOP.trackStepSeconds} seconds.</p>
    <div class="two"><div><div class="box"><h2 id="orderStage"></h2><ol class="timeline"></ol></div>
    ${o.items.map((i,j)=>item(i,j,true)).join('')}</div>
    <aside class="box"><h2>Order summary</h2>${summary(o.totals)}
    <p class="hint">${esc(o.payment.label)} · ${esc(o.payment.status)}</p>
    <div class="stack"><button class="button" data-action="pdf" data-index="${k}">Download PDF invoice</button>
    <button class="button outline" data-action="print" data-index="${k}">Print invoice</button>
    <button class="under" data-action="share" data-index="${k}">Share invoice</button>
    <h3>Delivery address</h3><p>${esc(c.name)}<br>${esc(c.address)}<br>${esc(c.city)}, ${esc(c.state)} ${esc(c.pin)}</p></div></aside></div></section>`;
  let previous=-1;
  function refresh(){
    const now=stage(o);if(now===previous)return;previous=now;
    $('#orderStage').textContent=stages[now];
    $('.timeline').innerHTML=stages.map((s,i)=>`<li class="${i<=now?'done':''}">${icon(i<=now?'check':'box')}${s}</li>`).join('');
  }
  refresh();const id=setInterval(refresh,1000);disposal=()=>clearInterval(id);
}

// Draw the invoice locally so the original print, PDF and share flows work offline.
function invoicePages(o){
  const pages=[];let ctx,y;
  const text=(t,x,top,size=21,bold=false,right=false,limit=900)=>{
    ctx.font=`${bold?'bold ':''}${size}px "DM Sans",sans-serif`;
    ctx.textAlign=right?'right':'left';ctx.fillStyle='#171717';ctx.fillText(String(t),x,top,limit);
  };
  function next(){
    const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684;pages.push(canvas);
    ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1190,1684);
    ctx.fillStyle='#ff491b';ctx.fillRect(0,0,1190,20);
    text('RT SHOES',72,113,48,true);text('DEMO INVOICE',1118,110,32,true,true);
    text(o.id+'   /   '+date(o.ts),72,172);text('Page '+pages.length,1118,172,20,false,true);
    const c=o.customer;
    text('Bill to',72,239,23,true);text(c.name,72,275,22,false,false,940);
    text(c.address,72,308,20,false,false,1040);
    text(c.city+', '+c.state+' '+c.pin,72,341);text(c.email+'   /   '+c.phone,72,374,20,false,false,1040);
    text('Item',72,458,22,true);text('Size',685,458,22,true);text('Qty',815,458,22,true);text('Amount',1118,458,22,true,true);
    text('Demo store   ·   No real payment or shipment   ·   '+o.payment.label,72,1600,20);
    y=510;
  }
  next();
  for(const i of o.items){
    if(y>1440)next();
    text(i.brand+' '+i.name,72,y,22,true,false,570);text(i.color||'',72,y+28,18,false,false,570);
    text('UK '+i.size,685,y);text(i.qty,825,y);text(money(i.price*i.qty),1118,y,22,false,true);y+=76;
  }
  if(y>1240)next();
  y+=32;
  const t=o.totals;
  for(const [label,amount] of [['MRP',t.mrp],['Discount',-t.disc],['Coupon '+(t.code||''),-t.cdisc],['Delivery',t.del],['COD fee',t.cod],['Total',t.total]]){
    if(!amount&&!['Delivery','Total'].includes(label))continue;
    const big=label==='Total';text(label,646,y,big?29:21,big);text(amount<0?'−'+money(-amount):money(amount),1118,y,big?29:21,big,true);y+=45;
  }
  return pages;
}
function makePDF(o){
  const pages=invoicePages(o);
  const chunks=[],offsets=[0];let length=0;
  function push(data){const bytes=typeof data==='string'?new TextEncoder().encode(data):data;chunks.push(bytes);length+=bytes.length;}
  function obj(n,txt){offsets[n]=length;push(n+' 0 obj\n'+txt);}
  push('%PDF-1.4\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] >>\nendobj\n`);
  pages.forEach((canvas,i)=>{
    const id=3+i*3;
    const jpg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),c=>c.charCodeAt(0));
    const paint='q\n595 0 0 842 0 0 cm\n/Invoice Do\nQ\n';
    obj(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${id+1} 0 R /Resources << /XObject << /Invoice ${id+2} 0 R >> >> >>\nendobj\n`);
    obj(id+1,`<< /Length ${paint.length} >>\nstream\n${paint}endstream\nendobj\n`);
    obj(id+2,`<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
    push(jpg);push('\nendstream\nendobj\n');
  });
  const table=length;
  push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(v=>push(String(v).padStart(10,'0')+' 00000 n \n'));
  push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new File(chunks,`RT-Invoice-${o.id}.pdf`,{type:'application/pdf'});
}
function download(file){
  const a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(file);document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
Object.assign(actions,{
  pdf:b=>download(makePDF(orders[b.dataset.index])),
  print:b=>{$('#print').replaceChildren(...invoicePages(orders[b.dataset.index]));window.print();},
  share:async b=>{
    const file=makePDF(orders[b.dataset.index]);
    if(navigator.canShare?.({files:[file]})){
      try{await navigator.share({files:[file],title:'RT Shoes invoice'});return;}catch(e){if(e.name==='AbortError')return;}
    }
    panel('Share invoice',`<div class="stack"><p>File sharing is unavailable in this browser. Download the PDF to attach it to a message.</p><button data-action="pdf" data-index="${b.dataset.index}" class="button">Download PDF</button></div>`,'popup');
  }
});
