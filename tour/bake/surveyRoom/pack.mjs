import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {decodeReader,roomFile} from '../../src/surveyRoom/bundle.mjs'
import release from '../../src/surveyRoom/release.json' with {type:'json'}
const tour=fileURLToPath(new URL('../../',import.meta.url))
const [source,outDir]=process.argv.slice(2)
if(!source)throw Error('Specify scratch directory containing mask.bin, release.json and inspect.wasm')
const dest=outDir&&!outDir.startsWith('-')?outDir:join(tour,'dist')
const hash=b=>createHash('sha256').update(b).digest('hex')
const read=k=>fs.readFileSync(join(source,k))
const check=process.argv.includes('--check')
const mask=read('mask.bin')
assert.deepEqual(JSON.parse(read('release.json')),release)
assert.equal(mask.length,release.faces)
assert.equal(hash(mask),release.mask)
for(const [k,sha] of Object.entries(release.digests))
  assert.equal(hash(fs.readFileSync(join(tour,'dist/data',k))),sha,k)
const js=await build({entryPoints:[join(tour,'src/surveyRoom/worker.js')],bundle:true,write:false,format:'iife',minify:true,target:'es2020'})
const compress=b=>gzipSync(b,{level:9})
const pieces=[read('inspect.wasm'),compress(mask),compress(js.outputFiles[0].contents)]
const header=Buffer.alloc(16)
header.write('HSL1','ascii')
pieces.forEach((b,i)=>header.writeUInt32LE(b.length,4+4*i))
const packet=Buffer.concat([header,...pieces])
const reader=decodeReader(packet)
assert.ok(WebAssembly.validate(reader.binary))
const target=join(dest,roomFile)
if(check)assert.equal(hash(fs.readFileSync(target)),hash(packet),target)
else{
 fs.mkdirSync(join(dest,'data'),{recursive:true})
 const tmp=target+'.tmp'
 fs.writeFileSync(tmp,packet)
 fs.renameSync(tmp,target)
}
console.log(hash(packet),packet.length,roomFile)
