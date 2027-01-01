// Test the reversible relationship between every packet record and its
// entry in the measurement atlas, including both preview selections.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {meta,methods} from '../../src/surveyRoom/geometry.mjs'
import {scanIndex} from '../../src/surveyRoom/index.mjs'
import {chapelAtlas,indexFile,atlasLink} from '../../src/surveyRoom/atlas.mjs'
const tour=fileURLToPath(new URL('../../',import.meta.url))
const root=process.argv[2]||join(tour,'../atlas')
const records=JSON.parse(readFileSync(join(root,'packed/register.json')))
const read=p=>readFileSync(join(tour,'dist',p))
const encode=chapelAtlas(read)
let count=0
for(const k of methods){
 const {low,blocks,count:n}=records[k]
 const bytes=gunzipSync(read(indexFile(k)))
 assert.equal(bytes.length,low)
 assert.equal(meta[k].count,n)
 const table=scanIndex(k,n,bytes)
 const seen=new Uint8Array(n)
 let selected=0
 for(const [name,length]of blocks){
   let prev=-1
   for(let j=0;j<length;j++){
     const ordinal=table.decode(name,j)
     assert.equal(seen[ordinal],0)
     assert.equal(table.encode(ordinal),name+'.'+j)
     if(name===k+'0')assert.equal(ordinal,Math.floor(j*n/low)+bytes[j])
     assert.ok(ordinal>prev)
     seen[ordinal]=1
     prev=ordinal
     count++
     if(ordinal<meta[k].sample)selected++
   }
 }
 assert.ok(seen.every(Boolean))
 assert.equal(selected,meta[k].sample)
 const pairs=[0,1,meta[k].sample-1,meta[k].sample,n-1].map(ordinal=>({kind:k,ordinal,xyz:[1,-1,.01]}))
 const ids=await encode(pairs)
 for(const [i,p]of pairs.entries()){
   const code=table.encode(p.ordinal)
   assert.equal(code,ids[i])
   assert.ok(atlasLink([p],[code]).endsWith('measure='+code))
 }
 assert.throws(()=>table.encode(n))
 assert.throws(()=>table.decode(k+'0',low))
 console.log(n,k,blocks.length,'blocks',selected,'quick samples')
}
assert.equal(count,5711072)
console.log('All record IDs reversed exactly')
