const fs=require('node:fs'),assert=require('node:assert/strict'),icons=require('./icons.cjs')
const read=f=>fs.readFileSync(f,'utf8'),write=(f,v)=>fs.writeFileSync('out/'+f,v)
const db=JSON.parse(read('content.json')),cfg=db.site
const live=process.argv.includes('--live'),origin=live?cfg.origin:''
const today=new Date(Date.now()+28800000).toISOString().slice(0,10)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const date=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&new Date(d).toISOString().startsWith(d)
const slug=s=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
function url(s){const u=new URL(s);assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.port,'Expected public HTTPS URL');return u}
if(live){
 assert(cfg.launchApproved===true,'Live launch disabled')
 assert(url(origin).origin===origin&&/^[a-z0-9.-]+\.[a-z]+$/.test(url(origin).hostname),'Set a bare HTTPS origin')
 assert(/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(cfg.contact),'Set a contact email')
}
const paths={home:'/',services:'/services/',tools:'/tools/',guides:'/guides/',privacy:'/privacy/',about:'/about/',saved:'/saved/',fuel:'/tools/trip-cost/',compare:'/tools/compare-detailing/'}
const services=db.services.map(s=>{
 assert(slug(s.id)&&!(s.id in paths)&&Object.hasOwn(icons,s.icon))
 paths[s.id]='/services/'+s.id+'/'
 return [s.id,s.name,s.icon,s.keywords,s.question,s.tip].map(esc)
})
const tools=db.tools.map(t=>t.map(esc)),towns=db.towns.map(esc)
const visible=[],notes=[],keys=new Set(Object.keys(paths))
function unique(x){assert(slug(x.id)&&!keys.has(x.id),'Invalid or duplicate ID '+x.id);keys.add(x.id)}
for(const g of db.guides){
 unique(g)
 if(g.status!=='approved')continue
 assert(date(g.publishOn)&&date(g.updated)&&slug(g.slug)&&[0,1,2].includes(g.photo),'Invalid guide dates, slug or photo')
 if(g.publishOn>today){notes.push(g.id+' scheduled '+g.publishOn);continue}
 assert(g.updated<=today&&g.title.trim()&&g.description.trim()&&g.category.trim()&&g.sections.length>=2&&g.sections.every(p=>p.length===2&&p.every(x=>x.trim())),'Incomplete guide '+g.id)
 assert(['compare','fuel',...services.map(s=>s[0])].includes(g.next))
 g.sources.forEach(url)
 paths[g.id]='/guides/'+g.slug+'/'
 visible.push(g)
}
assert(visible.length&&new Set(Object.values(paths)).size===Object.keys(paths).length,'Missing guides or duplicate URLs')
const guides=visible.map(g=>[g.id,esc(g.title),esc(g.category),esc(g.keywords),g.sections.map(p=>p.map(esc)),g.next,g.photo,g.updated,esc(g.description)])
const offers=[],listings=[]
for(const [type,items] of [['offer',db.offers],['listing',db.listings]])for(const x of items){
 unique(x)
 if(x.status!=='approved')continue
 assert(date(x.expires)&&date(x.checked)&&x.checked<=today)
 if(x.expires<today){notes.push('Excluded expired '+type+' '+x.id);continue}
 if(Date.parse(x.expires)-Date.parse(today)<=604800000)notes.push('Review soon '+x.id)
 assert(x.evidence.trim(),'Private approval reference required')
 const u=url(x.url)
 if(type==='offer'){
  assert(cfg.affiliateHosts.includes(u.hostname)&&x.label.trim()&&x.partner.trim()&&x.channelApproved===true,'Unapproved merchant, host or channel')
  if(!visible.some(g=>x.guide===g.id)){notes.push('No visible guide for '+x.id);continue}
  offers.push(x)
 }else{
  assert(x.consent===true&&x.name.trim()&&db.towns.includes(x.town)&&services.some(s=>s[0]===x.service)&&Date.parse(x.expires)-Date.parse(x.checked)<=90*86400000,'Listing permission, term or location invalid')
  listings.push(x)
 }
}
for(const o of offers)assert(!/\bno (affiliate|shopping|sponsored) links\b/i.test(JSON.stringify(visible.find(g=>g.id===o.guide))),'Offer '+o.id+' conflicts with the no affiliate links text in guide '+o.guide)
const sourceLabels=JSON.parse(read('sources.json'))
function extras(id){
 const a=offers.filter(x=>x.guide===id),g=visible.find(v=>v.id===id)
 const related=(g.related||[]).map(k=>visible.find(a=>a.id===k)).filter(Boolean)
 return (g.sources.length?'<section class="refs"><h2>Sources</h2>'+g.sources.map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s)+'">'+esc(sourceLabels[s]||url(s).hostname)+' ↗</a>').join('')+'</section>':'')+
 (related.length?'<section class="refs"><h2>Related guides</h2>'+related.map(x=>'<a href="'+paths[x.id]+'">'+esc(x.title)+'</a>').join('')+'</section>':'')+
 (a.length?'<aside class="box"><strong>Shopping links</strong><p>AutoPampanga may earn a commission if you purchase through these links. Confirm price and compatibility with the seller.</p>'+a.map(x=>'<a class="btn" data-offer="'+x.id+'" data-until="'+x.expires+'" rel="sponsored nofollow noopener" target="_blank" href="'+esc(x.url)+'">'+esc(x.label)+' · '+esc(x.partner)+'</a>').join('')+'</aside>':'')
}
const contact=live?'<a href="mailto:'+cfg.contact+'">Send a correction to '+cfg.contact+'</a>':'Share corrections privately with the person who sent this preview.'
const {screens,guide,directory,pages}=require('./templates.cjs')({services,tools,towns,guides,extras,contact,icon:i=>icons[i]})
const desc={home:'Find local auto services in Pampanga, compare detailing quotes and estimate your trip expenses.',services:'Choose a Pampanga town and service to find nearby shops and prepare questions before calling.',guides:'Read buying checklists, car care advice and trip planning guides for Pampanga drivers.',tools:'Use free fuel and detailing calculators to plan a drive or compare service quotes.',about:'Learn how AutoPampanga reviews local information, discloses commercial relationships and handles corrections.',privacy:'See how bookmarks, maps, forms and partner referrals work on AutoPampanga.',saved:'Return to your locally saved AutoPampanga articles.',fuel:'Estimate fuel, tolls and parking for a one-way or return drive in Philippine pesos.',compare:'Compare three sedan detailing quotes by total price, seat extraction and pickup time.'}
const layout=read('layout.html'),titles=new Set(),descriptions=new Set()
fs.rmSync('out',{recursive:true,force:true});fs.mkdirSync('out');fs.cpSync('assets','out/assets',{recursive:true})
write('style.css',read('style.css'))
write('client.js','const icons='+safe(icons)+',paths='+safe(paths)+',towns='+safe(towns)+',services='+safe(services)+',tools='+safe(tools)+',guides='+safe(guides.map(g=>g.slice(0,4)))+',current=document.body.dataset.page;\n'+read('client.js'))
for(const [id,path] of Object.entries(paths)){
 const g=guides.find(x=>x[0]===id),s=services.find(x=>x[0]===id),article=visible.find(a=>a.id===id)
 const section=g?'guides':s?'services':['fuel','compare'].includes(id)?'tools':id
 let body=s?directory(s):g?guide(g):screens[id]()
 if(s){
  body=body.replace('id="tips" class="box"></div>','id="tips" class="box"><h2>Before you book</h2><p>'+s[4]+'</p><p>'+s[5]+'</p></div>').replace('value="'+id+'"','selected value="'+id+'"')
  for(const l of listings.filter(l=>l.service===id))body+='<aside class="box" data-until="'+l.expires+'"><h2>'+esc(l.name)+'</h2><p>'+esc(l.town)+' · Details checked '+l.checked+'</p><a class="more" href="'+esc(l.url)+'">Contact shop</a></aside>'
 }
 const label=id==='home'?'Pampanga auto services, guides &amp; driving tools':body.match(/<h1>(.*?)<\/h1>/)[1]
 const description=esc(article?.description|| (s?'Find '+s[1]+' options in Pampanga. '+s[4]:desc[id]))
 assert(!titles.has(label)&&!descriptions.has(description),'Duplicate metadata');titles.add(label);descriptions.add(description)
 const nav=Object.entries(pages).map(([k,v])=>'<a href="'+paths[k]+'" '+(k===section?'aria-current="page"':'')+'>'+v+'</a>').join('')
 if(g)body=body.replace('<article class="prose">',()=>'<article class="prose"><p class="summary">'+description+'</p>')
 const indexable=live&&id!=='saved',head=['<meta name="description" content="'+description+'">','<meta name="robots" content="'+(indexable?'index,follow':'noindex,nofollow')+'">']
 if(indexable){
  const canonical=origin+path
  const schema={'@context':'https://schema.org','@type':g?'Article':id==='home'?'WebSite':'WebPage',name:article?.title||label.replaceAll('&amp;','&'),url:canonical,inLanguage:'en-PH'}
  if(g)Object.assign(schema,{headline:article.title,description:article.description,articleSection:article.category,citation:article.sources,mainEntityOfPage:canonical,datePublished:article.publishOn,dateModified:article.updated,author:{'@type':'Organization',name:'AutoPampanga',url:origin+'/about/'}})
  head.push('<link rel="canonical" href="'+canonical+'">','<script type="application/ld+json">'+safe(schema)+'</script>')
  for(const [property,value] of Object.entries({title:label,description,url:canonical,type:g?'article':'website',image:origin+'/assets/drive.webp'}))head.push('<meta property="og:'+property+'" content="'+value+'">')
 }
 let html=layout.replace('<title>AutoPampanga','<title>'+label+' | AutoPampanga').replace('<meta name="robots" content="noindex,nofollow">',()=>head.join('\n')).replace('<body>','<body data-page="'+id+'">').replace('<nav id="nav"></nav>','<nav id="nav">'+nav+'</nav>').replace('</main>',()=>body+'</main>').replace('Private preview · ',live?'':'Private preview · ').replace('<script src="icons.js"></script><script src="app.js">','<script src="/client.js">').replaceAll('href="assets/','href="/assets/').replaceAll('src="assets/','src="/assets/').replace('href="style.css"','href="/style.css"').replace(/href="#([\w-]+)"/g,(m,k)=>{if(k==='main')return m;assert(paths[k],k);return 'href="'+paths[k]+'"'})
 fs.mkdirSync('out'+path,{recursive:true});write(path.slice(1)+'index.html',html)
}
write('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found</title><link rel="stylesheet" href="/style.css"><main class="wrap"><h1>Page not found</h1><a href="/">Return to AutoPampanga</a></main></html>')
if(live)write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.entries(paths).filter(([k])=>k!=='saved').map(([,p])=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>')
write('robots.txt',live?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
write('_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src \'self\'; object-src \'none\'; base-uri \'none\'; frame-ancestors \'none\'\n'+(live?'':'  X-Robots-Tag: noindex, nofollow\n'))
console.log({today,live,pages:titles.size,guides:guides.length,offers:offers.length,listings:listings.length,notes})
fs.writeFileSync('report.json',JSON.stringify({today,live,notes,offers:offers.map(o=>o.id),listings:listings.map(x=>x.id)},null,2))
