import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const photos=JSON.parse(fs.readFileSync('src/photos.json'))
fs.mkdirSync('assets/thumb',{recursive:true})
let total=0
for(const [k,p] of Object.entries(photos)){
 if(!p.terms&&!p.asset)continue
 const src='assets/'+(p.asset||'photos/'+k)+'.webp',dest='assets/thumb/'+k+'.webp'
 if(!fs.existsSync(dest)||fs.statSync(dest).mtimeMs<fs.statSync(src).mtimeMs){
  const temp=dest+'.tmp.webp'
  execFileSync('magick',[src,'-resize','392x290^','-gravity','center','-extent','392x290','-strip','-quality','73',temp])
  fs.renameSync(temp,dest)
  total++
 }
}
console.log('Created',total,'photograph thumbnails.')
