'use strict';
const match=(p,q)=>q.toLowerCase().trim().replace(/[’']s\b/g,'').split(/\s+/).every(w=>{
  if(['men','women','kids'].includes(w))return p.gender.toLowerCase()===w;
  return [p.brand,p.name,p.category,p.gender,...p.colors,...p.groups].join(' ').toLowerCase().includes(w);
});
const simpleRow=p=>`<a class="result" href="${url(p)}"><span class="mini">${photo(p)}</span><div><b>${p.brand} ${p.name}</b><small>${p.gender} · ${p.category}</small></div><strong>${money(p.price)}</strong></a>`;
function search(){
  panel('Find your pair',`<form id="searchForm" class="searchbox">${icon('search')}<input type="search" aria-label="Search shoes, brands or colours" placeholder="Search shoes, brands or colours" maxlength="80" autofocus><button class="button sm">Search</button></form>
    <div class="results"></div>`,'popup searchPanel');
  const input=$('#searchForm input');
  input.focus();
  function refresh(){
    const q=input.value.trim(),list=q?PRODUCTS.filter(p=>match(p,q)):[37,14,28,13].map(product);
    $('.results').innerHTML=`<small>${q?list.length+' results':'Popular searches'}</small>${list.slice(0,5).map(simpleRow).join('')}
    ${!list.length?'<p>Try a different name, colour or brand.</p>':`<a class="under" href="#shop?q=${encodeURIComponent(q)}">See all ${q?'results':'shoes'}</a>`}`;
  }
  input.oninput=refresh;
  $('#searchForm').onsubmit=e=>{e.preventDefault();go('#shop?q='+encodeURIComponent(input.value.trim()));};
  refresh();
}
const unique=seq=>[...new Set(seq)];
const sorters={
  featured:(a,b)=>(b.flag==='hot')-(a.flag==='hot')||(b.rating||0)-(a.rating||0),
  new:(a,b)=>(b.flag==='new')-(a.flag==='new')||b.id-a.id,
  off:(a,b)=>b.discount-a.discount,
  low:(a,b)=>a.price-b.price,
  high:(a,b)=>b.price-a.price,
  rated:(a,b)=>(b.rating||0)-(a.rating||0)
};
function selectField(key,label,values,chosen=''){
  return `<label>${label}<select name="${key}">${values.map(v=>{
    const [id,text]=Array.isArray(v)?v:[v,v];
    return `<option value="${esc(id)}" ${String(id)===String(chosen)?'selected':''}>${esc(text)}</option>`;
  }).join('')}</select></label>`;
}
function catalogue(){
  const offer=page==='offers',edit=params.get('edit'),newArrivals=edit==='new',hot=edit==='hot';
  const base=PRODUCTS.filter(p=>(!hot&&!newArrivals)||p.flag===edit||(hot&&[28,13].includes(p.id)));
  const options={
    gender:['Collection',['Men','Women','Kids']],brand:['Brand',brands],
    type:['Style',unique(PRODUCTS.map(p=>p.category))],color:['Colour',COLOR_GROUPS],
    size:['Size (UK)',unique(PRODUCTS.flatMap(p=>p.sizes)).sort((a,b)=>a-b)],
    rating:['Rating',[[4,'4 stars & up'],[4.5,'4.5 stars & up']]]
  };
  const max=Math.ceil(Math.max(...PRODUCTS.map(p=>p.price))/500)*500;
  const sortOptions=[['featured','Featured'],['new','Newest first'],['low','Price low to high'],['high','Price high to low'],['rated','Highest rated'],['off','Biggest discount']];
  const value=k=>params.get(k)||'';
  const sort=value('sort')||(offer?'off':'featured');
  const gender=value('gender'),brand=value('brand');
  const title=offer?'Offers':hot?'Trending now':newArrivals?'New arrivals':value('q')?'Search results':brands.includes(brand)?brand:options.gender[1].includes(gender)?gender+'’ shoes'.replace('’',gender==='Kids'?'’':'’s'):'All shoes';
  document.title=title+' | RT Shoes';
  main.innerHTML=`<section class="wrap inner">
    <div class="page-title"><h1>${title}</h1>${offer?'<button class="button outline sm" data-action="offers">View all codes</button>':''}</div>
    ${offer?`<div class="couponRail">${codes(false)}</div>`:''}
    <form id="filters">
      <div class="tools"><label class="query">${icon('search')}<input type="search" name="q" placeholder="Search this collection" aria-label="Search collection" maxlength="80" value="${esc(value('q'))}"></label>
        <button id="toggleFilters" class="button outline sm" type="button" aria-expanded="false" aria-controls="facet">${icon('sliders')}<span>Filters</span></button>
        ${selectField('sort','Sort by',sortOptions,sort)}
      </div>
      <div id="facet" hidden>${Object.entries(options).map(([key,[name,choices]])=>selectField(key,name,[['','Any'],...choices],value(key))).join('')}
        <label class="max">Max. price <b id="amount"></b><input type="range" name="max" min="500" max="${max}" step="100" value="${esc(value('max')||max)}"></label></div>
      <div class="filterStatus"><span id="number" role="status"></span><div id="chips"></div><button type="reset" class="under">Clear all</button></div>
    </form>
    <div class="grid" id="results"></div></section>`;
  const f=$('#filters'),facets=$('#facet'),toggle=$('#toggleFilters');
  toggle.onclick=()=>{facets.hidden=!facets.hidden;toggle.setAttribute('aria-expanded',!facets.hidden);};
  const draw=()=>{
    const v=Object.fromEntries(new FormData(f));
    const list=base.filter(p=>match(p,v.q)&&(!v.gender||p.gender===v.gender)&&(!v.brand||p.brand===v.brand)&&
      (!v.type||p.category===v.type)&&(!v.size||p.sizes.includes(+v.size))&&(!v.color||p.groups.includes(v.color))&&
      (!+v.rating||p.rating>=+v.rating)&&p.price<=+v.max).sort(sorters[v.sort]);
    const active=Object.keys(options).filter(k=>v[k]);
    if(+v.max!==max)active.push('max');
    $('#amount').textContent=money(v.max);
    $('#chips').innerHTML=active.map(k=>`<button type="button" data-key="${k}">${esc(k==='max'?'Up to '+money(v.max):k==='size'?'UK '+v.size:k==='rating'?v.rating+'★ & up':v[k])} ${icon('close')}</button>`).join('');
    $('#number').textContent=list.length+' '+(list.length===1?'pair':'pairs');
    $('#results').innerHTML=list.length?list.map(card).join(''):'<section class="empty"><h2>No matching shoes</h2><p>Try another colour, size or brand.</p><button id="again" class="button">Clear filters</button></section>';
    if($('#again'))$('#again').onclick=reset;
    if(!newArrivals&&!hot&&!offer){
      const name=v.q?'Search results':v.brand||(v.gender?v.gender+(v.gender==='Kids'?'’':'’s')+' shoes':'All shoes');
      $('.page-title h1').textContent=name;document.title=name+' | RT Shoes';
    }
    const urlParams=new URLSearchParams();
    if(hot||newArrivals)urlParams.set('edit',edit);
    for(const [k,data] of Object.entries(v)){
      if(!data||k==='max'&&+data===max||k==='sort'&&data===(offer?'off':'featured'))continue;
      urlParams.set(k,data);
    }
    history.replaceState(null,'','#'+page+(urlParams.size?'?'+urlParams:''));
  };
  function reset(){
    for(const k of Object.keys(options))f.elements[k].value='';
    f.elements.max.value=max;f.elements.q.value='';f.elements.sort.value=offer?'off':'featured';draw();
  }
  $('#chips').onclick=e=>{
    const k=e.target.closest('button')?.dataset.key;if(!k)return;
    f.elements[k].value=k==='max'?max:'';draw();
  };
  f.oninput=draw;f.onsubmit=e=>{e.preventDefault();draw();};
  f.onreset=e=>{e.preventDefault();reset();};
  draw();
}
function wishlist(){
  main.innerHTML=`<section class="wrap inner"><div class="page-title"><h1>My wishlist</h1><a class="under" href="#shop">Shop all</a></div>${saved.length?`<div class="grid">${saved.map(i=>card(product(i))).join('')}</div>`:empty('No favourites yet','Tap the heart on a pair to save it here.')}</section>`;
}
function sizeGuide(){
  return `<div class="stack guide"><p>Measure from your heel to your longest toe. Use the larger foot and allow some room at the front.</p>
  ${Object.entries(SIZES).map(([group,sizes])=>`<p><b>${group} · UK sizes</b><br>${sizes.join(' &nbsp; ')}</p>`).join('')}
  <p class="hint">Kids’ sizes start again at 1 after 13. For exact measurements, check the size chart for your chosen brand.</p></div>`;
}
function buyUI(p,quick){
  return `<div class="buyUI" data-product="${p.id}">
    <div class="gallery">
      <button class="large" data-action="zoom" aria-label="Enlarge product" type="button">${photo(p)}${icon('zoom')}</button>
      ${p.views.length>1?`<div class="thumbs">${p.views.map((v,i)=>`<button data-index="${i}" aria-pressed="${!i}" aria-label="Image ${i+1}">${photo(p,v)}</button>`).join('')}</div>`:''}
    </div>
    <div class="spec">
      <div class="meta"><span>${p.gender} · ${p.category}</span>${rating(p)}</div>
      <${quick?'h3':'h1'}>${p.brand} ${p.name}</${quick?'h3':'h1'}>${price(p)}
      ${quick?'':`<p>${esc(p.description)}</p>`}
      <fieldset><legend>Colour <span class="colourLabel">${p.colors[0]}</span></legend>
        <div class="swatches">${p.colors.map((c,i)=>`<label title="${esc(c)}"><input type="radio" name="colour-${quick}" value="${esc(c)}" aria-label="${esc(c)}" ${i?'':'checked'}><span style="background:${swatchBG(c)}"></span></label>`).join('')}</div>
        <small class="note" hidden>Photo shows ${p.colors[0]}. This colour has no separate photo.</small>
      </fieldset>
      <fieldset><legend>UK size</legend>
        <details class="sizeGuide"><summary>Size guide</summary>${sizeGuide()}</details>
        <div class="sizes">${p.sizes.map(s=>`<label><input type="radio" name="size-${quick}" value="${s}"><span>${s}</span></label>`).join('')}</div>
        <small class="sizeError" role="alert"></small>
      </fieldset>
      <div class="buy-actions"><div class="qty">${iconButton('minus','Decrease quantity','less')}<output>1</output>${iconButton('plus','Increase quantity','more')}</div>
      <button class="button add">${icon('bag')} Add to bag</button>${saveButton(p)}</div>
      ${quick?`<a class="under" href="${url(p)}">View full details</a>`:`<button class="button outline full buy">Buy now</button>
        <details class="delivery"><summary>${icon('truck')} Delivery &amp; returns ${icon('down')}</summary>
        <p>Free delivery from ${money(SHOP.freeShipAbove)}, otherwise ${money(SHOP.shipFee)}. Allow 3–5 working days. Seven-day returns and exchanges.</p></details>
        ${p.link?`<a class="under source" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">View original listing</a>`:''}`}
    </div>
  </div>`;
}
function bindBuy(root,p){
  let qty=1;
  const q=s=>$(s,root);
  const change=delta=>{
    qty=Math.min(10,Math.max(1,qty+delta));
    q('output').textContent=qty;q('[data-action="less"]').disabled=qty===1;q('[data-action="more"]').disabled=qty===10;
  };
  change(0);
  q('[data-action="less"]').onclick=()=>change(-1);
  q('[data-action="more"]').onclick=()=>change(1);
  q('.swatches').onchange=e=>{q('.colourLabel').textContent=e.target.value;q('.note').hidden=e.target.value===p.colors[0];};
  q('.sizes').onchange=()=>q('.sizeError').textContent='';
  $$('.thumbs button',root).forEach((b,i)=>b.onclick=()=>{
    $$('.thumbs button',root).forEach(el=>el.setAttribute('aria-pressed',b===el));
    q('.large .photo').outerHTML=photo(p,p.views[i]);
  });
  function add(now){
    const size=q('.sizes input:checked');
    if(!size){q('.sizeError').textContent='Select your UK size first.';q('.sizes input').focus();return;}
    addPair(p.id,+size.value,q('.swatches input:checked').value,qty);
    if(now)go('#checkout');else bagPanel(true);
  }
  q('.add').onclick=()=>add(false);
  if(q('.buy'))q('.buy').onclick=()=>add(true);
}
function quickShop(p){
  panel('Quick shop',buyUI(p,true),'popup quickPanel');bindBuy($('.buyUI',layer),p);
}
function detail(){
  const p=product(params.get('id'));
  if(!p){main.innerHTML=empty('Pair unavailable','Browse our collection to find a different pair.');return;}
  document.title=p.brand+' '+p.name+' | RT Shoes';
  const related=PRODUCTS.filter(o=>o.id!==p.id&&o.gender===p.gender).sort((a,b)=>(b.category===p.category)-(a.category===p.category)||(b.brand===p.brand)-(a.brand===p.brand)).slice(0,4);
  main.innerHTML=`<section class="wrap inner detail"><nav class="crumb" aria-label="Breadcrumb"><a href="#home">Home</a> / <a href="#shop?brand=${p.brand}">${p.brand}</a> / ${p.name}</nav>
   ${buyUI(p,false)}
   <div class="section"><div class="rowTitle"><h2>You might also like</h2></div><div class="grid">${related.map(card).join('')}</div></div></section>`;
  bindBuy($('.buyUI',main),p);
}
Object.assign(actions,{search,zoom:b=>{
  const p=product(b.closest('.buyUI').dataset.product);
  const src=$('img',b).getAttribute('src');
  const dialog=document.createElement('dialog');dialog.className='zoom';
  dialog.setAttribute('aria-label',p.brand+' '+p.name);
  dialog.innerHTML=`<div>${icon('close')}${photo(p,src)}</div>`;
  document.body.append(dialog);dialog.showModal();
  dialog.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
}});
