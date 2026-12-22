const items = [
 ['Double Crunch',799,'Burgers','Double crispy chicken, cheddar and house sauce.'],
 ['Crunch Burger',549,'Burgers','Crispy chicken, lettuce, cheddar and mayo.'],
 ['Chicken Tikka',999,'Pizza','Tikka chicken, peppers, olives and mozzarella.'],
 ['Chicken Wrap',449,'Wraps','Grilled chicken, fresh salad and creamy sauce.'],
 ['Loaded Fries',499,'Fries','Golden fries, chicken and melted cheese.'],
 ['Hot Wings',599,'Wings','Spicy glazed chicken wings with garlic dip.']
]
const phone='923064041346'
const website=location.protocol==='file:'?'https://crunch-n-cheese.patienthyssop64.chatgpt.site/':location.origin+location.pathname
const byId=id=>document.getElementById(id)
const popup=byId('popup')
const money=n=>'Rs. '+n.toLocaleString('en-US')
const cart=items.map(()=>0)
try{
 const saved=JSON.parse(localStorage.getItem('crunchCart'))
 cart.forEach((_,i)=>{if(Number.isSafeInteger(saved?.[i])&&saved[i]>0)cart[i]=saved[i]})
}catch{}
function update(){
 byId('count').textContent=cart.reduce((a,b)=>a+b,0)
 try{localStorage.setItem('crunchCart',JSON.stringify(cart))}catch{}
}
function menu(category='All'){
 byId('filters').innerHTML=['All',...new Set(items.map(i=>i[2]))].map(c=>
 `<button aria-pressed="${c===category}" class="${c===category?'selected':''}" onclick="menu('${c}')">${c}</button>`).join('')
 byId('grid').innerHTML=[1,2,3,4,5,0].map(i=>{
 const [name,price,type,description]=items[i]
 if(category!=='All'&&category!==type)return ''
 return `<article><div class="photo" style="--x:${i%3*50}%;--y:${i<3?8:92}%"></div>
 <div class="details"><h3>${name}</h3><p>${description}</p><div class="row"><strong>${money(price)}</strong><button onclick="add(${i})">Buy Now</button></div></div></article>`
 }).join('')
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
 return `<div class="line row"><div><b>${name}</b><br>${money(price*cart[i])}</div>${checkout?'× '+cart[i]:`<div class="row qty"><button aria-label="Decrease ${name}" onclick="add(${i},-1)">−</button>${cart[i]}<button aria-label="Increase ${name}" onclick="add(${i})">+</button></div>`}</div>`
 }).join('')
 const message=['Hi Crunch N Cheese! I’d like to order:',...ids.map(i=>cart[i]+' × '+items[i][0]+' — '+money(cart[i]*items[i][1])),'Total: '+total,website].join('\n')
 byId('contents').innerHTML=ids.length?rows+`<h3 class="row line">Total <span>${total}</span></h3>`+
 (checkout?`<p>Send your order in WhatsApp to confirm availability and delivery.</p><a id="url"></a><a class="btn wide green" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(message)}">Continue to WhatsApp ↗</a><button class="wide" onclick="showCart()">Edit Cart</button>`:
 '<button class="wide" onclick="showCart(true)">Order Now →</button><button class="wide" style="background:#fff5da" onclick="popup.close()">Keep browsing</button>'):
 '<p>Your cart is empty.</p><a class="btn wide" href="#menu" onclick="popup.close()">Explore Menu</a>'
 if(checkout&&ids.length){byId('url').href=website;byId('url').textContent=website}
 if(!popup.open)popup.showModal()
}
menu()
update()
