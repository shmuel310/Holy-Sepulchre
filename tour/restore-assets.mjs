import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('./',import.meta.url))
let count=0
for (const k of JSON.parse(fs.readFileSync(path.join(root,'assets-to-restore.json'),'utf8'))) {
  if(k.split('/').includes('..')||path.isAbsolute(k))throw Error('Invalid asset '+k)
  const target=path.join(root,'assets',k)
  if(fs.existsSync(target))continue
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.copyFileSync(path.join(root,'dist/data',k),target,fs.constants.COPYFILE_EXCL)
  count++
}
console.log('Restored',count,'editable assets')
