const fs=require('fs'),a=require('assert'),photos=require('../photos.json'),db=require('../content.json'),logs=[...require('../ap-i01/image-log.json'),...require('../ap-i02.json')],seen=new Set(),report=[]
for(let {id,slug} of db.guides){
let photo=photos[id];if(!photo)continue
let page=fs.readFileSync('out/guides/'+slug+'/index.html','utf8'),src=logs.find(x=>x.guide==id),file=fs.readFileSync('out'+photo.src)
a(src&&src.source_url.startsWith('https://unsplash.com/photos/')&&src.licence.includes('Unsplash License'))
a(page.includes(photo.src)&&page.includes(photo.alt)&&page.includes(photo.credit)&&page.includes('noindex')&&file.equals(fs.readFileSync('.'+photo.src)))
let sha=require('crypto').createHash('sha256').update(file).digest('hex')
a(!seen.has(sha));seen.add(sha);report.push({id,slug,...photo,source:src.source_url,license:'https://unsplash.com/license',sha,bytes:file.length})
}
console.log(report.length,'verified');fs.writeFileSync('ap-i02/verified.json',JSON.stringify(report,null,2))
