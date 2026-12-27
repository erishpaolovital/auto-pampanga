const fs=require('fs'),run=require('child_process').execFileSync,photos=require('../photos.json'),d=process.env.HOME+'/Downloads/',crypto=require('crypto')
for(let g of require('../ap-i02.json')){
let key=g.guide,id=g.source_url.slice(-11)
if(!require('../content.json').guides.some(x=>x.id===key)||photos[key]||!g.source_url.startsWith('https://unsplash.com/photos/')||!g.licence.includes('Unsplash License')||g.licence.includes('+'))continue
let f=fs.readdirSync(d).find(n=>n.endsWith(id+'-unsplash.jpg'));if(!f)continue
let folder=d+'AutoPampanga Photos/'+key+'/',file='assets/'+key+'.jpg'
fs.mkdirSync(folder,{recursive:true})
run('sips',['-Z','1280','-s','format','jpeg','-s','formatOptions','74',d+f,'--out',file])
run('sips',['-Z','135',file,'--out','ap-i02/'+key+'.jpg'])
let [w,h]=run('sips',['-g','pixelWidth','-g','pixelHeight',file],{encoding:'utf8'}).match(/(?<=pixel(?:Width|Height): )\d+/g)
let esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
photos[key]={src:'/'+file,w,h,alt:esc(g.alt),credit:'Photo by '+esc(g.creator)+' on Unsplash'}
fs.writeFileSync(folder+'source.json',JSON.stringify(g,null,2))
fs.writeFileSync('photos.json',JSON.stringify(photos,null,2))
if(!fs.existsSync(folder+f))fs.renameSync(d+f,folder+f)
console.log(key,w,h)
}
console.log(Object.keys(photos).length)
