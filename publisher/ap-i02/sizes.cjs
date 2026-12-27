const fs=require('fs'),run=require('child_process').execFileSync
for(const {src} of Object.values(require('../photos.json'))){
 const small='.'+src.replace('.jpg','-640.jpg')
 if(!fs.existsSync(small))run('sips',['--resampleWidth','640','-s','formatOptions','75','.'+src,'--out',small])
}
