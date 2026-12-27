const $=id=>document.getElementById(id), icon=id=>icons[id], main=$('main')
const all=[...services,...guides,...tools]
let saved=[],timer
try{let s=JSON.parse(localStorage.getItem('ap-bookmarks'));if(Array.isArray(s))saved=guides.filter(g=>s.includes(g[0])).map(g=>g[0])}catch{}
const route=()=>current
function setupDirectory(s){
 $('service').value=s?s[0]:'wash';$('town').value='San Fernando'
 function update(){
 const r=services.find(a=>a[0]===$('service').value)
 $('maps').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(({battery:'Car battery dealer',aircon:'Car aircon repair',tires:'Tire shop',detailing:'Car detailing'}[r[0]]||r[1])+' '+$('town').value+', Pampanga, Philippines')
 $('tips').innerHTML='<h2>Before you book</h2><p>“'+r[4]+'”</p><p>'+r[5]+'</p>'+(r[0]==='detailing'?'<a class="more" href="'+paths.compare+'">Compare three quotes</a>':'')
 }
 $('service').onchange=()=>{location.assign(paths[$('service').value]+'?town='+encodeURIComponent($('town').value))}
 $('town').onchange=()=>{lastTown=$('town').value;update()}
 $('town').value=lastTown;update()
}
let lastTown=new URLSearchParams(location.search).get('town');if(!towns.includes(lastTown))lastTown='San Fernando'
function setupForms(){
 const f=$('calc')||$('quotes')
 if(!f)return
 f.oninput=()=>$('cost').textContent='Submit the updated details to refresh your result.'
 f.onsubmit=e=>{
 e.preventDefault()
 let a=[...f.querySelectorAll('input,select')].map(i=>i.value)
 if(f.id==='calc'){
 let [d,n,k,p,t,s]=a.map(Number),liters=d*n/k
 $('cost').textContent=amount(liters*p+t+s)+' estimated total · '+(d*n).toFixed(1)+' km · '+liters.toFixed(2)+' L · '+amount(liters*p)+' fuel · '+amount(t+s)+' fees'
 }else{
 let prices=[0,4,8].map(i=>Number(a[i])),times=[2,6,10].map(i=>Number(a[i]))
 $('cost').textContent=new Set([a[1],a[5],a[9]]).size>1?'Seat coverage differs. Request equivalent packages before comparing prices.':'Price difference between highest and lowest is '+amount(Math.max(...prices)-Math.min(...prices))+'. Earliest pickup in '+Math.min(...times)+' hours. Check all exclusions before choosing.'
 }
 }
}
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
function count(){$('total').textContent=saved.length;$('total').classList.toggle('on',saved.length>0)}
 setupForms()
 if($('find'))$('find').onsubmit=e=>{e.preventDefault();$('term').value=$('find').querySelector('input').value;results();$('search').showModal();$('term').focus()}
function results(){
 let query=$('term').value.trim().toLowerCase().replace('air conditioning','aircon').replace('batteries','battery').replace('carwash','wash').split(/\s+/).filter(x=>!['near','me','in','pampanga','car','cars','auto'].includes(x))
 let hits=all.filter(row=>query.every(word=>row.slice(1,4).join(' ').toLowerCase().includes(word)))
 $('matches').innerHTML=hits.map(([id,n,i])=>'<a href="'+paths[id]+'">'+icon(icons[i]?i:'book-open')+n+'</a>').join('')||'<p>No matching results. Try “tires”, “battery” or “fuel”.</p>'
}
$('term').oninput=results
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.onclick=e=>{
 const b=e.target.closest('[data-save]'),a=e.target.closest('a')
 if(a){menu(false);$('search').close();if(a.hash===location.hash&&a.hash!=='#main')window.scrollTo(0,0)}
 if(!b)return
 const id=b.dataset.save
 saved=saved.includes(id)?saved.filter(v=>v!==id):saved.concat(id)
 let msg=saved.includes(id)?'Guide saved':'Bookmark removed'
 try{localStorage.setItem('ap-bookmarks',JSON.stringify(saved))}catch{msg+=' for this session'}
 count();b.classList.toggle('active',saved.includes(id));b.setAttribute('aria-pressed',saved.includes(id))
 if(route()==='saved')refresh()
 clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',2300)
}
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))

function refresh(){
 count()
 document.querySelectorAll('[data-save]').forEach(b=>{
 const on=saved.includes(b.dataset.save)
 b.classList.toggle('active',on)
 b.setAttribute('aria-pressed',on)
 if(current==='saved')b.closest('article').hidden=!on
 })
 if(current==='saved')document.querySelector('.intro').textContent=saved.length?'Saved on this device.':'Bookmark a guide to see it here.'
}
refresh()
if($('service'))setupDirectory(services.find(s=>s[0]===current))
window.addEventListener('pageshow',()=>{try{const a=JSON.parse(localStorage.getItem('ap-bookmarks'));if(Array.isArray(a))saved=guides.map(g=>g[0]).filter(id=>a.includes(id))}catch{}refresh()})
document.querySelectorAll('[data-offer]').forEach(a=>{
 if(a.dataset.until<new Date(Date.now()+28800000).toISOString().slice(0,10))a.remove()
 else a.addEventListener('click',()=>{(window.dataLayer ||= []).push({event:'affiliate_click',offer_id:a.dataset.offer,page_id:current})})
})
document.querySelectorAll('aside[data-until]').forEach(n=>{if(n.dataset.until<new Date(Date.now()+28800000).toISOString().slice(0,10))n.remove()})
const amount=x=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'}).format(x)
if($('category')){
 const filter=()=>document.querySelectorAll('[data-category]').forEach(el=>el.hidden=!!$('category').value&&el.dataset.category!==$('category').value)
 $('category').onchange=filter
 window.addEventListener('pageshow',filter)
}
