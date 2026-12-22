const items=window.restaurantMenu.filter(row=>row[6])
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function photo(el,picture,hero=false){
 if(typeof picture==='string'){
  el.style.backgroundImage='url("'+encodeURI(picture).replaceAll('"','%22')+'")'
  el.style.backgroundSize='cover'
  el.style.backgroundPosition='center'
 }else{
  el.style.setProperty('--x',picture%3*50+'%')
  el.style.setProperty('--y',(picture<3?(hero?0:8):(hero?100:92))+'%')
 }
}
function feature(){
 const hero=document.querySelector('.hero')
 if(!items.length){hero.style.display='none';return}
 const [name,price,,desc,pic,id]=items[0]
 hero.querySelector('.price').textContent=money(price)
 hero.querySelector('p').textContent=desc
 const image=hero.querySelector('.feature')
 image.setAttribute('aria-label',name)
 photo(image,pic,true)
 if(id!=='item0'||name!=='Double Crunch'){
  const heading=hero.querySelector('h1')
  heading.textContent=name
  heading.style.cssText='max-width: min(440px,80vw);overflow-wrap:anywhere;font-size:clamp(40px,5vw,72px)'
 }
}
const phone='923064041346'
const website=location.protocol==='file:'?'https://crunch-n-cheese.patienthyssop64.chatgpt.site/':location.origin+location.pathname
const byId=id=>document.getElementById(id)
const popup=byId('popup')
const money=n=>'Rs. '+n.toLocaleString('en-US')
const cart=items.map(()=>0)
try{
 const saved=JSON.parse(localStorage.getItem('menuCart2'))
 cart.forEach((_,i)=>{if(Number.isSafeInteger(saved?.[items[i][5]])&&saved[items[i][5]]>0)cart[i]=saved[items[i][5]]})
}catch{}
function update(){
 byId('count').textContent=cart.reduce((a,b)=>a+b,0)
 try{localStorage.setItem('menuCart2',JSON.stringify(Object.fromEntries(items.map((row,i)=>[row[5],cart[i]]))))}catch{}
}
function menu(category='All'){
 const filters=byId('filters'),grid=byId('grid')
 filters.replaceChildren()
 grid.replaceChildren()
 if(!items.length){grid.textContent='Our menu is being updated. Please check back soon.';return}
 for(const c of new Set(['All',...items.map(i=>i[2])])){
  const button=document.createElement('button')
  button.textContent=c
  button.className=c===category?'selected':''
  button.setAttribute('aria-pressed',String(c===category))
  button.onclick=()=>menu(c)
  filters.append(button)
 }
 const order=items.map((_,i)=>i)
 order.push(order.shift())
 for(const i of order){
  const [name,price,type,description,pic]=items[i]
  if(category!=='All'&&category!==type)continue
  const article=document.createElement('article')
  article.innerHTML='<div class="photo"></div><div class="details"><h3></h3><p></p><div class="row"><strong></strong><button>Buy Now</button></div></div>'
  article.querySelector('h3').textContent=name
  article.querySelector('p').textContent=description
  article.querySelector('strong').textContent=money(price)
  article.querySelector('button').onclick=()=>add(i)
  photo(article.firstChild,pic)
  grid.append(article)
 }
}
function add(i,change=1){
 cart[i]=Math.max(0,cart[i]+change)
 update()
 showCart()
}
function showCart(checkout=false){
 const ids=items.map((_,i)=>i).filter(i=>cart[i])
 const total=money(ids.reduce((sum,i)=>sum+items[i][1]*cart[i],0))
 byId('heading').textContent=checkout?'Order on WhatsApp':'My Cart'
 const rows=ids.map(i=>{
 const [name,price]=items[i]
 return `<div class="line row"><div><b>${escapeText(name)}</b><br>${money(price*cart[i])}</div>${checkout?'× '+cart[i]:`<div class="row qty"><button aria-label="Decrease ${escapeText(name)}" onclick="add(${i},-1)">−</button>${cart[i]}<button aria-label="Increase ${escapeText(name)}" onclick="add(${i})">+</button></div>`}</div>`
 }).join('')
 const message=['Hi Crunch N Cheese! I’d like to order:',...ids.map(i=>cart[i]+' × '+items[i][0]+' — '+money(cart[i]*items[i][1])),'Total: '+total,website].join('\n')
 byId('contents').innerHTML=ids.length?rows+`<h3 class="row line">Total <span>${total}</span></h3>`+
 (checkout?`<p>Send your order in WhatsApp to confirm availability and delivery.</p><a id="url"></a><a class="btn wide green" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(message)}">Continue to WhatsApp ↗</a><button class="wide" onclick="showCart()">Edit Cart</button>`:
 '<button class="wide" onclick="showCart(true)">Order Now →</button><button class="wide" style="background:#fff5da" onclick="popup.close()">Keep browsing</button>'):
 '<p>Your cart is empty.</p><a class="btn wide" href="#menu" onclick="popup.close()">Explore Menu</a>'
 if(checkout&&ids.length){byId('url').href=website;byId('url').textContent=website}
 if(!popup.open)popup.showModal()
}
feature()
menu()
update()
