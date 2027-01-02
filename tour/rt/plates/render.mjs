// Offline renderer for the same ThreeRT workers, camera records and assets
// as the church tour. The WebGPU surfaces use Dawn and a Node canvas.
// This tool runs only local, trusted project code. No network is needed.
import fs from 'node:fs'
import {frameFile,photoFile,openMount,backFile,fittedFile} from '../../src/mount.mjs'
import {printLevel} from '../../src/ray/print.mjs'
import {renderingLevel} from '../../src/ray/detail.mjs'
import path from 'node:path'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'

const here=path.dirname(fileURLToPath(import.meta.url))
const tour=path.resolve(here,'../..'),dist=path.join(tour,'dist')
const {values:args}=parseArgs({options:{
  cameras:{type:'string'},id:{type:'string'},out:{type:'string'},mode:{type:'string',default:'preview'},
  passes:{type:'string'},backend:{type:'string'},list:{type:'boolean'},
  'test-bands':{type:'boolean'},reflected:{type:'boolean'},architecture:{type:'boolean'},fittings:{type:'boolean'},help:{type:'boolean'}
}})
const source=args.cameras?path.resolve(args.cameras):path.join(tour,'src/proofs.json')
const plates=JSON.parse(fs.readFileSync(source,'utf8'))
if(args.help||args.list||!args.id||!args.out){
 console.log('Run node render.mjs --id courtyard --out /new/directory [--mode preview|plate|study|gallery|elevation|4k|full|cpu|cpu-fine|cpu-match|cpu-study|cpu-4k] [--cameras poses.json] [--passes N] [--reflected] [--architecture] [--fittings] [--backend vulkan]')
 console.table(plates.map(([id,m,title])=>({id,title,light:['Daylight','Low sun','Lamplight'][m]})))
 process.exit(args.help||args.list?0:2)
}
const plate=plates.find(row=>row[0]===args.id)
if(!plate)throw Error('Unknown viewpoint. Use --list to see the names.')
const [key,mood,title,note,geometry]=plate
if(args.cameras&&args.mode==='plate')throw Error('Historic plates use the archived camera list.')
if(args.fittings&&args.mode==='plate')throw Error('The historic plate requires the original lamp work.')
const spec={id:key,...geometry,mood}
if(args.fittings)spec.fittings=true
else delete spec.fittings
if(args.cameras){
 // Explicitly default to unadjusted exposure. An omitted adjustment
 // would otherwise propagate NaN to the shader and produce black frames.
 spec.adjust??=0
 const finite=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
 if(spec.id!==key||!finite(spec.eye,3)||!finite(spec.quat,4)||Math.abs(Math.hypot(...spec.quat)-1)>.00001||
   !Number.isFinite(spec.ev)||spec.ev<=0||!Number.isFinite(spec.adjust)||Math.abs(spec.adjust)>1.5||
   ![0,1,2].includes(mood)||!Number.isFinite(spec.fov)||spec.fov<=1||spec.fov>=165||
   !Number.isFinite(spec.aspect)||spec.aspect<.28||spec.aspect>3.56)throw Error('Invalid camera geometry')
}
const detail={long:1440,pixels:1382400,count:32,side:1024,budget:400000,lights:66,texels:12800000,extra:320000,normals:true,skySize:2048,packets:2}
const print4K={...detail,long:3840,pixels:11059200,tilePixels:2250000,count:64,budget:720000,extra:640000,packets:3,texels:16900000,lights:84}
const choices={
 preview:{...detail,long:450,pixels:135000,count:4},
 cpu:{mode:'cpu',long:480,pixels:155000,count:4,side:512,budget:110000,lights:18,texels:1950000,extra:0,normals:true,skySize:1024},
 'cpu-fine':{mode:'cpu',long:1600,pixels:1760000,count:24,side:1024,budget:320000,lights:54,texels:8300000,extra:258000,packets:2,normals:true,skySize:2048},
 'cpu-study':{...detail,mode:'cpu',long:2048,pixels:2120000,count:24,budget:360000,extra:278000,texels:9800000},
 'cpu-4k':printLevel,
 'cpu-match':{...detail,mode:'cpu',long:450,pixels:135000,count:4},
 plate:detail,
 study:{...detail,long:2198,pixels:3225000,tilePixels:1690000,count:24,side:1280,budget:550000,extra:460000,packets:3,texels:15500000,lights:72},
 gallery:{...print4K,long:1920,pixels:2116800,tilePixels:2250000,count:4},
 elevation:{...print4K,long:2774,pixels:5017600,tilePixels:1850000,count:24},
 '4k':print4K,
 full:{long:384,pixels:98304,count:12,side:768,budget:128000,lights:24,texels:3500000,extra:0,normals:true,skySize:1024,mode:'full'}
}
if(!Object.hasOwn(choices,args.mode))throw Error('Choose a supported rendering mode.')
const level={...choices[args.mode]}
const cpu=level.mode==='cpu'
if(args.architecture){
 if(['full','plate','cpu'].includes(args.mode))throw Error('Use --architecture with a detailed still or a matched preview.')
 Object.assign(level,renderingLevel({key:cpu?'fine':'detail',level},true,false))
}
if(args.reflected){
 if(['full','plate'].includes(args.mode))throw Error('Select the compact renderer for --reflected.')
 level.reflected=true
}
if(cpu&&args.backend)throw Error('Omit --backend when rendering with the CPU')
if(args.passes){
 const count=Number(args.passes)
 const cap=cpu?64:256
 if(!Number.isInteger(count)||count<1||count>cap)throw Error('Choose 1 to '+cap+' passes')
 level.count=count
}
if(args['test-bands']){
 if(!['preview','cpu-match','cpu'].includes(args.mode))throw Error('--test-bands requires preview, cpu or cpu-match mode')
 if(cpu)level.strips=true
 level.tilePixels=29300
}
const out=path.resolve(args.out)
if(fs.existsSync(out))throw Error('Choose a fresh output directory')
const layer=args.fittings?fs.readFileSync(path.join(dist,frameFile)):null
const mount=layer&&await openMount(gunzipSync(layer))
const worker=args.mode==='plate'?
 Buffer.from(await (await import('./archive.mjs')).archived(key==='roofscape'?'roofscape':'standard')):
 gunzipSync(fs.readFileSync(path.join(dist,args.architecture?(mount?'data/rt/lamplight.bin':'data/rt/architecture.bin'):level.strips?'data/rt/print.bin':cpu?'data/rt/processor.bin':args.reflected?'data/rt/indirect.bin':'data/rt/worker.bin')))
const checksum=b=>createHash('sha256').update(b).digest('hex')
const script=new TextDecoder().decode(worker)
const {createCanvas,ImageData,loadImage}=await import('@napi-rs/canvas')
const begin=performance.now()
const print=(...a)=>console.log(Math.round(performance.now()-begin)/1000,...a)
let f
if(!cpu){
const {create,globals}=await import('webgpu')
const backend=args.backend
if(backend&&!['vulkan','metal','d3d12'].includes(backend))throw Error('Choose vulkan, metal or d3d12')
const gpu=create(backend?['backend='+backend]:[])
Object.assign(globalThis,globals)
Object.defineProperty(navigator,'gpu',{value:gpu})
const adapter=await gpu.requestAdapter()
if(!adapter)throw Error('WebGPU adapter unavailable')
f=adapter.features
console.log('Adapter',adapter.info.description)
}else console.log('Portable ThreeRT worker · CPU')
fs.mkdirSync(out,{recursive:true})
const setup={id:key,title,mode:args.mode,script:checksum(worker),camera:spec,level}
if(mount)setup.fittings={study:checksum(layer),photo:checksum(fs.readFileSync(path.join(dist,photoFile))),
  relief:checksum(fs.readFileSync(path.join(dist,backFile))),level:level.budget>=400000?'fine':'motion'}
if(level.strips)setup.portable=checksum(fs.readFileSync(path.join(dist,'data/rt/studio.bin')))
else if(cpu&&args.reflected)setup.portable=checksum(fs.readFileSync(path.join(dist,'data/rt/reflected.bin')))
fs.writeFileSync(path.join(out,'setup.json'),JSON.stringify(setup,null,2)+'\n')
if(!cpu&&!f.values){
 Object.defineProperty(Object.getPrototypeOf(f),'values',{value:function(){return this[Symbol.iterator]()}})
}
globalThis.self=globalThis
globalThis.WorkerGlobalScope=Object
globalThis.location={href:'http://localhost:3000/'}
globalThis.addEventListener=()=>{}
globalThis.ImageData=ImageData
globalThis.createImageBitmap=async input=>{
 if(input?.data&&input.width&&input.height)return input
 const image=await loadImage(Buffer.from(await input.arrayBuffer()))
 image.close=()=>{}
 return image
}
class Output {
 constructor(canvas){this.canvas=canvas}
 configure({device,format,usage}){
    if(this.tex)this.tex.destroy()
    const size=[this.canvas.width,this.canvas.height]
    this.tex=device.createTexture({format,usage,size})
    print('canvas',size,format)
 }
 getCurrentTexture(){return this.tex}
 unconfigure(){this.tex?.destroy()}
}
globalThis.OffscreenCanvas=class{
 constructor(w,h){this.width=w;this.height=h}
 getContext(type){
    if(type==='webgpu')return this.ctx??=new Output(this)
    if(type==='2d'){
      if(!this.sheet)this.sheet=createCanvas(this.width,this.height)
      return this.sheet.getContext('2d')
    }
 }
 get width(){return this.sheet?.width??this.w}
 get height(){return this.sheet?.height??this.h}
 set width(v){if(this.sheet)this.sheet.width=v;this.w=v}
 set height(v){if(this.sheet)this.sheet.height=v;this.h=v}
}
let frames=0,outputHash,dimensions
const get=k=>{
 if(cpu&&!level.strips&&args.reflected&&k==='data/rt/still.bin')k='data/rt/reflected.bin'
 if(!/^data\/[a-zA-Z0-9_.\/-]+$/.test(k)||k.includes('..'))throw Error('invalid '+k)
 const bytes=fs.readFileSync(path.join(dist,mount?fittedFile(k):k))
 const source=new Uint8Array(bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes)
 return mount?mount.replace(k,source,level.budget>=400000):source
}
let bytes=0,read=0
self.postMessage=m=>{
 if(m.phase==='asset'){
   let buffer
   try{buffer=get(m.name);bytes+=buffer.length;read++}catch(e){console.warn(e.message)}
   setImmediate(()=>self.onmessage({data:{phase:'asset',i:m.i,buffer}}))
   return
 }
 if(m.phase==='show'){
   const {width,height,data}=m.rgba?{width:m.width,height:m.height,data:m.rgba}:m.bitmap
   const img=createCanvas(width,height)
   img.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),width,height),0,0)
   const png=img.toBuffer('image/png')
   const name=path.join(out,'plate.png')
   fs.writeFileSync(name+'.part',png)
   fs.renameSync(name+'.part',name)
   outputHash=checksum(png);dimensions=[width,height]
   print('Saved',width,height,++frames)
   return
 }
 print(m.text||m.detail||m.phase)
 if(m.phase==='complete'||m.phase==='error'){
   const ok=m.phase==='complete'&&frames>0&&m.frames===level.count
   const record={...setup,result:m,dimensions,outputHash,assets:read,bytes,elapsedSeconds:(performance.now()-begin)/1000}
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(record,null,2)+'\n')
   setImmediate(()=>process.exit(ok?0:1))
 }
}
;(0,eval)(script)
self.onmessage({data:{phase:'start',spec,level}})
