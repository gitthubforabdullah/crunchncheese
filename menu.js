const items=window.restaurantMenu.filter(row=>row[6])
const sizes=['Small','Medium','Large','X-Large']
const pizzaSizes=row=>row[7]?.length===1?sizes.slice(1,3):row[7]?.length===2?sizes.slice(0,3):sizes
const pizza=row=>/^pizzas?$/i.test(row[2].trim())
const lines=items.slice()
const variants=items.map((row,i)=>{
 if(!pizza(row))return [i]
 return pizzaSizes(row).map((size,j)=>{
  const line=[row[0]+' ('+size+')',j?row[7]?.[j-1]??row[1]:row[1],,,,row[5]+':'+sizes.indexOf(size)]
  if(j===0){lines[i]=line;return i}
  return lines.push(line)-1
 })
})
function sizePicker(container,i,priceLabel,buy){
 const prices=variants[i].map(id=>lines[id][1])
 if(new Set(prices).size>1)priceLabel.textContent='From '+money(Math.min(...prices))
 buy.onclick=()=>choose(true)
 container.querySelector('.basket').onclick=()=>choose(false)
 function choose(now){
  if(!pizza(items[i]))return purchase(i,now)
  const dialog=byId('sizes'),options=byId('options')
  byId('pizzaName').textContent=items[i][0]
  byId('sizeAction').textContent=now?'Choose a size to check out.':'Choose a size to add to your cart.'
  options.replaceChildren()
  variants[i].forEach((id,j)=>{
   const button=document.createElement('button')
   const price=document.createElement('strong')
   button.textContent=pizzaSizes(items[i])[j]
   price.textContent=money(prices[j])
   button.append(price)
   button.onclick=()=>{
    dialog.close()
    purchase(id,now)
   }
   options.append(button)
  })
  dialog.showModal()
 }
}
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
 sizePicker(hero.querySelector('.actions'),0,hero.querySelector('.price'),hero.querySelector('button'))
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
const cart=lines.map(()=>0)
try{
 const saved=JSON.parse(localStorage.getItem('menuCart2'))
 lines.forEach((row,i)=>{const qty=saved?.[row[5]];if(Number.isSafeInteger(qty)&&qty>0)cart[i]=qty})
}catch{}
function update(){
 byId('count').textContent=cart.reduce((a,b)=>a+b,0)
 try{localStorage.setItem('menuCart2',JSON.stringify(Object.fromEntries(lines.map((row,i)=>[row[5],cart[i]]))))}catch{}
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
  article.innerHTML='<div class="photo"></div><div class="details"><h3></h3><p></p><div class="row"><strong></strong></div><div class="purchase"><button>Buy Now</button><button class="basket">Add to Cart</button></div></div>'
  article.querySelector('h3').textContent=name
  article.querySelector('p').textContent=description
  article.querySelector('strong').textContent=money(price)

  sizePicker(article.querySelector('.purchase'),i,article.querySelector('strong'),article.querySelector('button'))
  photo(article.firstChild,pic)
  grid.append(article)
 }
}
let noticeTimer
function purchase(i,now){
 cart[i]++
 update()
 if(now)return showCart(true)
 const notice=byId('notice')
 notice.textContent=lines[i][0]+' added · View Cart'
 notice.hidden=false
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.hidden=true,3000)
}
function add(i,change=1){
 cart[i]=Math.max(0,cart[i]+change)
 update()
 showCart()
}
function showCart(checkout=false){
 const ids=lines.map((_,i)=>i).filter(i=>cart[i])
 const subtotal=ids.reduce((sum,i)=>sum+lines[i][1]*cart[i],0)
 checkout=checkout&&ids.length>0
 byId('notice').hidden=true
 byId('checkout').hidden=!checkout
 byId('heading').textContent=checkout?'Order on WhatsApp':'My Cart'
 const rows=ids.map(i=>{
 const [name,price]=lines[i]
 return `<div class="line row"><div><b>${escapeText(name)}</b><br>${money(price*cart[i])}</div>${checkout?'× '+cart[i]:`<div class="row qty"><button aria-label="Decrease ${escapeText(name)}" onclick="add(${i},-1)">−</button>${cart[i]}<button aria-label="Increase ${escapeText(name)}" onclick="add(${i})">+</button></div>`}</div>`
 }).join('')

 byId('contents').innerHTML=ids.length?rows+
 '<div class="row line"><b>'+(checkout?'Subtotal':'Total')+'</b><strong>'+money(subtotal)+'</strong></div>'+
 (checkout?'':'<button class="wide" onclick="showCart(true)">Order Now →</button><button class="wide" style="background:#fff5da" onclick="popup.close()">Add More</button>'):
 '<p>Your cart is empty.</p><a class="btn wide" href="./" data-scroll="menu" onclick="popup.close()">Explore Menu</a>'
 if(checkout)setupCheckout(ids,subtotal)
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
}
function setupCheckout(ids,subtotal){
 const form=byId('checkout'),method=byId('method'),address=byId('address')
 const customer=byId('customer'),mobile=byId('mobile')
 byId('url').href=website
 byId('url').textContent=website
 const delivery=()=>method.value==='Delivery'
 const total=()=>money(subtotal+(delivery()?50:0))
 method.onchange=()=>{
  byId('destination').hidden=byId('fee').hidden=!delivery()
  address.required=delivery()
  address.disabled=!delivery()
  byId('grand').textContent=total()
 }
 method.onchange()
 for(const field of [mobile,address,customer])field.oninput=()=>field.setCustomValidity('')
 form.onsubmit=event=>{
  event.preventDefault()
  const number=mobile.value.trim()
  const digits=number.replace(/[^0-9]/g,'')
  mobile.setCustomValidity(/^[+]?[0-9 ()-]+$/.test(number)&&digits.length>=7&&digits.length<=15?'':'Enter a valid phone number.')
  customer.setCustomValidity(customer.value.trim()?'':'Enter your name.')
  address.setCustomValidity(delivery()&&!address.value.trim()?'Enter your delivery address.':'')
  if(!form.reportValidity())return
  const message=['Hi Crunch N Cheese! I’d like to order:',...ids.map(i=>cart[i]+' × '+lines[i][0]+' — '+money(cart[i]*lines[i][1])),
   '', 'Order type: '+method.value,'Subtotal: '+money(subtotal),
   ...(delivery()?['Delivery fee: '+money(50)]:[]),'Total: '+total(),
   '', 'Name: '+customer.value.trim(),'Phone: '+number,
   ...(delivery()?['Address: '+address.value.trim()]:[]),'','Order source: Crunch N Cheese website'].join('\n')
  window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
 }
}
feature()
menu()
update()
