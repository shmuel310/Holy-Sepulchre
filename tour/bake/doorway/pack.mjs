import {build} from 'esbuild'
import {realpathSync,readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {join,resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {detailPacket,workerSource,textures} from '../../src/doorway/packets.mjs'
import {sectionsOf} from '../../src/doorway/cutaway.mjs'
import {unpackSupport} from '../../src/doorway/marble.mjs'
export const dir=fileURLToPath(new URL('./',import.meta.url)),tour=resolve(dir,'../..')
export const data=join(tour,'dist/data'),published=join(data,'doorway')
export const sha=b=>createHash('sha256').update(b).digest('hex')
export const json=file=>JSON.parse(readFileSync(file))
export function packet(id,...parts){
 const header=Buffer.alloc(4+4*parts.length)
 assert.equal(header.write(id,'ascii'),4)
 parts.forEach((b,i)=>header.writeUInt32LE(b.byteLength,4+4*i))
 return Buffer.concat([header,...parts])
}
export function publish(target,bytes,check){
 const b=typeof bytes==='string'?Buffer.from(bytes):bytes
 if(check){
   const prior=readFileSync(target)
   assert.equal(sha(prior),sha(b),target)
   return
 }
 const tmp=target+'.pending'
 writeFileSync(tmp,b)
 renameSync(tmp,target)
}
async function detail(){
 const [work,destination]=process.argv.slice(2)
 if(!work)throw Error('Use --check or give a directory containing the prepared doorway')
 const check=work==='--check',out=resolve(destination||published)
 if(!check)mkdirSync(out,{recursive:true})
 const target=join(out,'detail.bin')
 const result=await build({entryPoints:[join(tour,'src/doorway/render.js')],bundle:true,write:false,
   format:'iife',minify:true,platform:'browser',target:'es2020'})
 const source=result.outputFiles[0].contents
 const read=name=>readFileSync(join(work,name))
 let info,geometry,support,wasm,summary,worker,sections
 if(check){
   ;({info,geometry,support,wasm,worker,sections}=detailPacket(readFileSync(target)))
   summary=json(join(dir,'detail.json')).statistics
   assert.equal(sha(new Uint8Array(await (await workerSource(worker)).arrayBuffer())),sha(source),'Rebuild the worker')
 }else{
   info=JSON.parse(read('detail.json'))
   geometry=read('detail.bin')
   support=read('support.bin')
   sections=read('sections.bin')
   wasm=read('marble.wasm')
   summary=JSON.parse(read('support.json'))
   worker=gzipSync(source,{level:9})
 }
 const head=JSON.stringify(info)
 const bytes=packet('DOR2',Buffer.from(head),geometry,support,wasm,worker,sections)
 const section=await sectionsOf(sections)
 const mask=new Uint8Array(1520*1448),proof=createHash('sha256')
 for(let mm=960;mm<=1310;mm+=5)proof.update(section(mm,mask))
 const fills=proof.digest('hex')
 if(!check)assert.equal(fills,read('sections.sha').toString().trim())
 detailPacket(bytes)
 assert.equal(sha(support),summary.sha256)
 assert.deepEqual(info.sources,summary.mesh)
 const hash=name=>sha(readFileSync(join(data,name)))
 for(const [file,digest] of Object.entries(summary.mesh))assert.equal(hash(file+'.bin'),digest,file)
 for(const [id,digest] of Object.entries(summary.clouds))
   assert.equal(sha(readFileSync(join(tour,'../studies/edicule/inner/lens'+id+'/cloud.npz'))),digest)
 assert.equal(info.groups.reduce((s,g)=>s+g.count,0),190699)
 assert.equal(info.groups.reduce((s,g)=>s+g.faces,0),332534)
 const layers=await unpackSupport(support)
 const samples=[0,0,0,0],counts=[0,0,0,0,0],delta=[]
 for(const [i,b]of layers.kind.entries()){
   const n=b>>3
   counts[b&7]++
   if(n){
     samples[n-2]++
     delta.push(Math.abs(layers.front[i]-layers.observed[i])/10)
   }
 }
 assert.deepEqual(samples,summary.support)
 assert.deepEqual(counts.slice(1),[summary.inferred,summary.symmetry,summary.retained-summary.strong,summary.strong])
 delta.sort((a,b)=>a-b)
 for(const [q,key]of [[.5,'medianMM'],[.95,'p95MM']]){
   const i=q*(delta.length-1),f=Math.floor(i)
   const value=delta[f]+(delta[f+1]-delta[f])*(i-f)
   assert.ok(Math.abs(value-summary.residuals.front[key])<.101)
 }
 const report={version:2,fills,bytes:bytes.length,sha256:sha(bytes),model:sha(geometry),
   wasm:sha(wasm),javascript:sha(source),images:Object.fromEntries(textures.map(k=>[k,hash(k+'.webp')])),
   layers:Object.fromEntries(Object.entries(layers).map(([name,b])=>[name,sha(b)])),statistics:summary}
 publish(target,bytes,check)
 publish(check?join(dir,'detail.json'):destination?join(out,'detail.json'):join(dir,'detail.json'),
   JSON.stringify(report,null,1)+'\n',check)
 console.log(bytes.length,'bytes ·',delta.length,'retained photo samples ·',report.sha256)
}
if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url))await detail()
