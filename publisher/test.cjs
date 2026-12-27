const fs=require('node:fs'),a=require('node:assert/strict'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ap-test-'))
try{
 for(const file of ['build.cjs','sources.json','photos.json','templates.cjs','layout.html','client.js','icons.cjs','assets','style.css'])fs.cpSync(file,path.join(dir,file),{recursive:true})
 const db=JSON.parse(fs.readFileSync('content.json'))
 process.chdir(dir)
 function run(live=false,pass=true){
 fs.writeFileSync('content.json',JSON.stringify(db))
 const r=cp.spawnSync(process.execPath,['build.cjs',...(live?['--live']:[])],{encoding:'utf8'})
 a.equal(r.status===0,pass,r.stderr)
 }
 const html=p=>fs.readFileSync('out/'+p+'/index.html','utf8')
 function check(live){
 const routes=fs.readdirSync('out',{recursive:true}).filter(p=>p.endsWith('index.html'))
 for(const route of routes){
 const h=fs.readFileSync('out/'+route,'utf8')
 a.equal(h.match(/<h1>/g)?.length,1)
 a(h.includes('name="description"'))
 for(const [,target] of h.matchAll(/(?:href|src)="(\/[^"]*)"/g))a(fs.existsSync('out'+target),route+' broken '+target)
 if(live&&!route.startsWith('saved/')){
 a(h.includes('rel="canonical"'));JSON.parse(h.match(/application\/ld\+json">(.*?)<\/script>/)[1])
 }else a(h.includes('noindex'))
 }
 console.log(routes.length,'pages checked')
 }
 run();check(false);a(!fs.existsSync('out/sitemap.xml'))
 db.site={launchApproved:false,origin:'https://preview.example.org',contact:'admin@example.org',affiliateHosts:['shop.example.org']}
 run(true,false);db.site.launchApproved=true
 db.offers=[];db.listings=[]
 const today=new Date(Date.now()+28800000).toISOString().slice(0,10)
 const g=db.guides.find(x=>x.status==='approved'&&x.publishOn<=today)
 db.guides.push({...g,id:'test-future',slug:'future',publishOn:'2099-01-01'})
 const o={id:'test-offer',guide:g.id,label:'Test offer',status:'approved',url:'https://shop.example.org/item?a=1&b=2',checked:today,expires:today,partner:'Example',channelApproved:true,evidence:'private-approval-key'}
 db.offers.push(o)
 db.listings.push({id:'test-listing',status:'approved',service:'wash',town:'Mexico',name:'Test Listing',url:'https://example.org',consent:true,checked:today,expires:today,evidence:'private-approval-key'})
 run(true);check(true)
 const article=()=>html('guides/'+g.slug)
 a(article().includes('rel="sponsored'));a(!article().includes('private-approval-key'))
 a(html('services/wash').includes('Test Listing'))
 const xml=fs.readFileSync('out/sitemap.xml','utf8');a(!xml.includes('/saved/')&&!xml.includes('/future/'))
 g.sections.push(['Disclosure','This guide has no affiliate links today.']);run(true,false);g.sections.pop();run(true)
 o.url='https://wrong.example.org';run(true,false);o.url='https://shop.example.org'
 o.expires='2020-01-01';run(true);a(!article().includes('rel="sponsored'))
 db.listings[0].consent=false;run(true,false)
 console.log('Launch controls, structured data, links, scheduling, sponsorship, consent and expiry checks passed')
}finally{process.chdir(os.tmpdir());fs.rmSync(dir,{recursive:true,force:true})}
