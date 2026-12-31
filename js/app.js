'use strict';
const mark='<img src="assets/logos/logo.png" alt="RT Shoes">';
const brands=Object.keys(BR);
const brandLinks=brands.map(b=>`<a href="#shop?brand=${b}">${b}</a>`).join('');
const categoryLinks=['Men','Women','Kids'].map(g=>`<a href="#shop?gender=${g}">${g}</a>`).join('');
const sale='<a href="#offers" class="sale">Offers</a>';
const nav=`<a href="#home">Home</a>${categoryLinks}<details id="brands"><summary>Brands ${icon('down')}</summary><div>${brandLinks}</div></details><a href="#shop?edit=new">New Arrivals</a>${sale}`;
$('#header').innerHTML=`<div class="wrap headerbar">
  <div class="mobile-nav">${iconButton('menu','Open navigation','menu')}</div>
  <a class="logo" href="#home">${mark}</a>
  <nav aria-label="Store">${nav}</nav>
  <div class="utility">
    <button data-action="search" class="search" aria-label="Search shoes">${icon('search')}<span>Search shoes</span></button>
    <button class="icon" data-action="account" aria-label="My account">${icon('user')}</button>
    <a class="icon" href="#wishlist" aria-label="Wishlist">${icon('heart')}<b id="wishCount" hidden></b></a>
    <button class="icon" data-action="bag" aria-label="Shopping bag">${icon('bag')}<b id="bagCount" hidden></b></button>
  </div>
</div>`;
$('#footer').innerHTML=`<div class="wrap">
  <div class="foot-main"><div class="signature"><a href="#home">${mark}</a><p>Running shoes, daily sneakers and weekend pairs for the whole family.</p></div>
  <div><h3>Shop</h3><a href="#shop">All shoes</a>${categoryLinks}${sale}</div>
  <div><h3>Brands</h3>${brandLinks}</div>
  <div><h3>Help</h3><a href="#orders">Track order</a><button data-action="fit">Size guide</button><button data-action="help">Delivery &amp; returns</button><button data-action="account">My account</button><a href="#wishlist">Wishlist</a></div></div>
  <div class="credits"><p>© ${new Date().getFullYear()} RT Shoes<span>Demo store · Orders stay in this browser</span></p>
    <a class="maker" href="https://rishabh-shah-portfolio.netlify.app/" target="_blank" rel="noopener noreferrer">Designed &amp; developed by <span><img src="assets/logos/rishabh-shah.webp" alt="Rishabh Shah"></span></a>
  </div></div>`;
function feature(){
  const slides=[37,38,39].map(product);
  const lines=['Lightweight cushioning for your daily run.','Midnight mesh meets an electric lime sole.','A soft landing in bold violet and blue.'];
  let current=0;
  main.innerHTML=`<section id="feature" class="hero" aria-label="Featured footwear" aria-roledescription="carousel">
    <div class="brush"></div><div class="wrap stage">
      <div class="copy">
        <div class="eyebrow">${stripes} New arrival</div>
        <div id="featureInfo" aria-live="polite" aria-atomic="true"></div>
      </div>
      <div id="scene">
        ${slides.map((p,i)=>`<a class="flying f${i}" href="${url(p)}" aria-label="View Nike ${p.name}"><img width="${i?610:1536}" height="${i?640:1024}" src="${p.image}" alt="Nike ${p.name}" fetchpriority="${i?'low':'high'}" draggable="false"></a>`).join('')}
      </div>
      <div class="slideTools">
        <div class="pager">
          ${iconButton('left','Previous featured shoe','previous')}${iconButton('right','Next featured shoe','next')}
          <div class="counter"><b id="which">01</b><i></i><span>03</span></div>
        </div>
        <div class="variants">${slides.map((p,i)=>`<button aria-label="Show Nike ${p.name}" data-slide="${i}">${photo(p)}</button>`).join('')}</div>
      </div>
    </div></section>
    ${rail('Trending now','hot',[14,28,6,13,17,11,27,33])}
    <section class="wrap section"><div class="rowTitle"><h2>Shop by category</h2></div>
      <div class="categories">${['Men','Women','Kids'].map((name,i)=>`<a class="category" href="#shop?gender=${name}" style="--pos:${50*i}%"><strong>${name}</strong><span>Shop ${name.toLowerCase()}</span></a>`).join('')}</div>
    </section>
    ${rail('New arrivals','new',[15,16,24,8,34,31,1,12,39])}
    <section id="brandRow" class="wrap section"><div class="rowTitle"><h2>Shop by brand</h2></div>
      <div class="brandLinks">${brandLinks}</div></section>
    <section class="wrap section"><div class="signup"><div><h2>10% off your first order</h2><p>Save your email in this browser to reveal your welcome code.</p></div><form id="join"><input type="email" required name="email" aria-label="Your email address" placeholder="Email address"><button class="button">Get code</button></form></div></section>`;
  function setSlide(index){
    current=(index+slides.length)%slides.length;
    const p=slides[current],hero=$('.hero');
    hero.dataset.slide=current;
    hero.style.setProperty('--slide',current);
    $$('.flying').forEach((a,i)=>{a.classList.toggle('active',i===current);a.inert=i!==current;});
    $$('.variants button').forEach((b,i)=>b.setAttribute('aria-pressed',i===current));
    $('#which').textContent='0'+(current+1);
    $('#featureInfo').innerHTML=`<div class="copy-in"><h1 class="display">Nike <br>${p.name}<i>.</i></h1>
      <p>${lines[current]}</p>
      <div class="buy-row"><a href="${url(p)}" class="button">${icon('bag')} Shop now</a><strong>${money(p.price)}</strong><s>${money(p.mrp)}</s></div></div>`;
  }
  setSlide(0);
  actions.previous=()=>setSlide(current-1);actions.next=()=>setSlide(current+1);
  $$('.variants button').forEach((b,i)=>b.onclick=()=>setSlide(i));
  const scene=$('#scene');
  let start;
  scene.addEventListener('touchstart',e=>{start=e.changedTouches[0];},{passive:true});
  scene.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(40,Math.abs(dy)))setSlide(current+(dx>0?-1:1));
    start=null;
  },{passive:true});
  scene.onpointermove=e=>{
    if(reduceMotion.matches||e.pointerType!=='mouse')return;
    const box=scene.getBoundingClientRect();
    scene.style.setProperty('--offset',((e.clientX-box.left)/box.width-.5)*16+'px');
    scene.style.setProperty('--turn',((e.clientY-box.top)/box.height-.5)*4+'deg');
  };
  scene.onpointerleave=()=>{scene.style.removeProperty('--offset');scene.style.removeProperty('--turn');};
  $('#join').onsubmit=e=>{
    e.preventDefault();write('news',e.currentTarget.email.value.trim());
    e.currentTarget.innerHTML='<strong>RTWELCOME</strong><button type="button" class="button" data-action="copy" data-code="RTWELCOME">Copy code</button>';
    $('.signup p').textContent='Use at checkout for up to ₹500 off your first order.';
  };
  if(location.hash==='#brands'||location.hash==='#latest')requestAnimationFrame(()=>$(location.hash==='#brands'?'#brandRow':'#new').scrollIntoView());
}
function rail(title,filter,ids){
  return `<section id="${filter}" class="wrap section">
    <div class="rowTitle"><h2>${title}</h2>
    <div class="rowTools"><a class="under" href="#shop?edit=${filter}">View all</a>
    ${iconButton('left','Previous '+title,'rail','data-dir="-1"')}${iconButton('right','Next '+title,'rail','data-dir="1"')}</div></div>
    <div class="rail">${ids.map(i=>card(product(i))).join('')}</div></section>`;
}
function account(){
  if(profile){
    panel('My account',`<div class="stack"><h3>${esc(profile.name)}</h3><p>${esc(profile.email)}</p>
      <a class="button" href="#orders">My orders</a><a class="button outline" href="#wishlist">My wishlist</a><button data-action="logout" class="under">Log out</button>
      <p class="hint">This profile and your demo orders are stored in this browser.</p></div>`,'popup');
  }else{
    panel('My account',`<form class="stack" id="profile"><h3>Save a shopping profile</h3>
      <p class="hint">Autofill checkout on this device. Demo profiles are local to this browser.</p>
      <label>Full name<input name="name" autocomplete="name" maxlength="70" required pattern=".*\\S.*"></label>
      <label>Email address<input type="email" autocomplete="email" name="email" maxlength="120" required></label>
      <button class="button">Save profile</button><a class="under" href="#orders">Track an order</a></form>`,'popup');
    $('#profile').onsubmit=e=>{
      e.preventDefault();profile=Object.fromEntries(new FormData(e.currentTarget));write('user',profile);dismiss();toast('Profile saved');
    };
  }
}
Object.assign(actions,{
  account,
  logout:()=>{profile=null;write('user',null);write('address',null);dismiss();toast('Logged out');},
  rail:b=>{
    const rail=$('.rail',b.closest('section')),dir=Number(b.dataset.dir);
    const width=$('.card',rail).getBoundingClientRect().width+parseFloat(getComputedStyle(rail).gap);
    let next=rail.scrollLeft+dir*width;
    if(dir>0&&rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3)next=0;
    if(dir<0&&rail.scrollLeft<3)next=rail.scrollWidth;
    rail.scrollTo({left:next,behavior:reduceMotion.matches?'auto':'smooth'});
  },
  menu:()=>panel('Menu',`<nav class="menu"><a href="#home">Home</a><a href="#shop">Shop all</a>${categoryLinks}<a href="#shop?edit=new">New arrivals</a>${sale}
    <details><summary>Brands ${icon('down')}</summary>${brandLinks}</details><a href="#orders">Track order</a><button data-action="account">My account</button></nav>`,'drawer from-left'),
  help:()=>panel('Delivery & returns',`<div class="stack"><h3>Delivery in India</h3><p>Free on orders of ${money(SHOP.freeShipAbove)} or more. Otherwise, delivery costs ${money(SHOP.shipFee)}. Cash on delivery adds ${money(SHOP.codFee)}.</p><h3>Returns</h3><p>The sample store allows returns and exchanges within seven days of delivery.</p><p class="hint">This is a shopping demo. No orders ship or payments go through.</p><a class="button" href="#orders">Track a demo order</a></div>`,'popup'),
  fit:()=>panel('UK size guide',sizeGuide(),'popup')
});
function render(){
  disposal();disposal=()=>{};dismiss();
  const [route,query]=location.hash.slice(1).split('?');
  page=route||'home';params=new URLSearchParams(query);
  document.title=(page==='home'?'Running shoes & sneakers':page[0].toUpperCase()+page.slice(1))+' | RT Shoes';
  $('#brands').open=false;
  $$('#header nav a').forEach(a=>{
    const active=a.hash===location.hash||(page==='home'&&a.hash==='#home');
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  counts();
  const views={home:feature,brands:feature,latest:feature,shop:catalogue,offers:catalogue,wishlist,product:detail,bag:bagPage,checkout,order:orderPage,orders:orderList};
  (Object.hasOwn(views,page)?views[page]:feature)();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  if(!e.target.closest('#brands'))$('#brands').open=false;
  const button=e.target.closest('[data-action]');
  if(button){e.preventDefault();actions[button.dataset.action]?.(button);return;}
  const link=e.target.closest('a');
  if(link&&link.getAttribute('href')?.startsWith('#')&&!e.ctrlKey&&!e.metaKey){
    if(link.classList.contains('skip')){e.preventDefault();main.focus();return;}
    dismiss();
    if(location.hash===link.hash){e.preventDefault();render();}
  }
});
window.addEventListener('hashchange',render);
layer.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
layer.addEventListener('click',e=>{
  if(e.target!==layer)return;
  const r=layer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')$('#brands').open=false;
  if(e.key==='/'&&!layer.open&&!e.target.closest('input, textarea, select')){e.preventDefault();actions.search();}
});
window.addEventListener('storage',e=>{
  if(!e.key?.startsWith('rt_'))return;
  cache.delete(e.key);
  if(e.key==='rt_cart')bag=read('cart',[]);
  if(e.key==='rt_wish')saved=read('wish',[]);
  if(e.key==='rt_orders')orders=read('orders',[]);
  if(e.key==='rt_coupon')coupon=read('coupon','')||'';
  if(e.key==='rt_user')profile=read('user',null);
  if(page==='checkout'&&e.key==='rt_cart'){go('#bag');return;}
  counts();
  if(page==='bag')bagPage();
  if(page==='wishlist')wishlist();
  if(layer.classList.contains('bag-drawer')&&layer.open)bagPanel();
  $$('[data-action="save"]').forEach(b=>b.setAttribute('aria-pressed',saved.includes(+b.dataset.id)));
});
render();
