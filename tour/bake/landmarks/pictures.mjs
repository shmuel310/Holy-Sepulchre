// Portable picture archive for the nine registered views. Supply the original
// JPEG folder and the quality-checked ThreeRT output directories. The tour
// receives compact images. The companion can retain unmodified source JPEGs.
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {groups,study} from '../../src/landmarkData.mjs'

const root=dirname(fileURLToPath(import.meta.url)),tour=resolve(root,'../..')
const {values:args}=parseArgs({options:{
 photos:{type:'string'},renders:{type:'string'},out:{type:'string'},
 preview:{type:'boolean'},source:{type:'boolean'}
}})
if(!args.photos||!args.renders||!args.out)throw Error('Supply --photos, --renders and --out.')
const require=createRequire(join(tour,'rt/plates/package.json'))
const {createCanvas,ImageData,loadImage}=require('@napi-rs/canvas')
const sha=data=>createHash('sha256').update(data).digest('hex')
const input=file=>JSON.parse(readFileSync(join(root,file),'utf8'))
const evidence=input('evidence.json'),lens=input('rt-radial.json'),poses=input('rt-cameras.json')
const worker=sha(gunzipSync(readFileSync(join(tour,'dist/data/rt/indirect.bin'))))
const linear=Float64Array.from({length:256},(_,n)=>n<11?n/(255*12.92):((n/255+.055)/1.055)**2.4)
const gamma=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))

async function bitmap(data,w,h){
 const im=await loadImage(data)
 assert.deepEqual([im.width,im.height],[w,h])
 const image=createCanvas(w,h)
 image.getContext('2d').drawImage(im,0,0)
 return image
}
function reduce(source,long,q){
 const ratio=Math.min(1,long/Math.max(source.width,source.height))
 const w=Math.round(source.width*ratio),h=Math.round(source.height*ratio)
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(source,0,0,w,h)
 return canvas.toBuffer('image/webp',q)
}
// Transform only the rendered image. At each pixel, invert the original
// radial lens to find the four samples on the overscanned pinhole plate.
// The inverse must stay on its rising branch and keep all neighbours in bounds.
function match(camera,image){
 const {width:w,height:h,f,cx,cy,k,scale}=camera
 const {width:W,height:H}=image
 const source=image.getContext('2d').getImageData(0,0,W,H).data
 const bytes=new Uint8ClampedArray(w*h*4)
 const gain=H/(h*scale),rgb=new Float64Array(3)
 let maxError=0,margin=Infinity
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   rgb.fill(0)
   for(let m=0;m<4;m++){
     const a=x+.25+(m%2)*.5-cx,b=y+.25+(m>>1)*.5-cy
     const d=k*(a*a+b*b)/(f*f)
     let r=1
     for(let t=0;t<9;t++){
       const q=d*r*r
       if(1+3*q<=0)throw Error('Lens fold')
       r-=(r*(1+q)-1)/(1+3*q)
     }
     maxError=Math.max(maxError,Math.abs(r*(1+d*r*r)-1)*Math.hypot(a,b))
     const u=a*r*gain+(W-1)*.5,v=b*r*gain+(H-1)*.5
     margin=Math.min(margin,u,v,W-1-u,H-1-v)
     const U=Math.floor(u),V=Math.floor(v),i=4*(V*W+U),j=i+4*W
     const du=u-U,dv=v-V
     for(let c=0;c<3;c++){
       const top=(1-du)*linear[source[i+c]]+du*linear[source[i+c+4]]
       const below=(1-du)*linear[source[j+c]]+du*linear[source[j+c+4]]
       rgb[c]+=(1-dv)*top+dv*below
     }
   }
   const offset=4*(y*w+x)
   for(let c=0;c<3;c++)bytes[offset+c]=gamma(rgb[c]*.25)
   bytes[offset+3]=255
 }
 assert.ok(maxError<1e-6&&margin>0,'Invalid overscan margin '+margin)
 const canvas=createCanvas(w,h)
 canvas.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0)
 return {canvas,margin,maxError}
}

const images=[],reports={}
for(const k of groups)for(const camera of study(k).views){
 const rec=evidence[k].cameras[camera.id],id=rec.source[0]
 const view=poses.find(row=>row[0]===id),q=lens[id]
 const dir=join(args.renders,id)
 const report=JSON.parse(readFileSync(join(dir,'report.json'),'utf8'))
 const png=readFileSync(join(dir,'plate.png'))
 const jpeg=readFileSync(join(args.photos,id+'.jpg'))
 assert.equal(sha(jpeg),rec.sha)
 assert.equal(report.id,id)
 assert.equal(report.mode,args.preview?'preview':'study')
 assert.equal(report.level.reflected,true)
 assert.equal(report.script,worker)
 assert.equal(report.result.phase,'complete')
 assert.equal(report.result.frames,report.level.count)
 assert.equal(report.result.frames,args.preview?4:24)
 assert.equal(report.outputHash,sha(png))
 assert.deepEqual(report.camera,{id,...view[4],mood:view[1]})
 assert.deepEqual(rec.size,[q.width,q.height])
 assert.ok(Math.abs(2*q.f*Math.tan(view[4].fov*Math.PI/360)-q.scale*q.height)<1e-6)
 const {canvas,margin,maxError}=match(q,await bitmap(png,...report.dimensions))
 const raw=await bitmap(jpeg,...rec.size)
 images.push([id,raw,canvas,jpeg])
 reports[id]={...report,source:sha(jpeg),margin,maxError}
 console.log(id,report.dimensions.join(' × '),report.result.frames,'passes, margin',margin.toFixed(2))
}
function packet(size,quality){
 const header={},data=[]
 for(const [id,raw,render,jpeg]of images){
   const pictures=args.source?[jpeg,render.toBuffer('image/webp',94)]:[reduce(raw,size,quality),reduce(render,size,quality)]
   header[id]=pictures.map((p,i)=>[p.length,!i&&args.source?'jpeg':'webp'])
   data.push(...pictures)
   reports[id].output=pictures.map(p=>sha(p))
 }
 const index=Buffer.from(JSON.stringify(header))
 const len=Buffer.alloc(4)
 len.writeUInt32LE(index.length)
 return Buffer.concat([len,index,...data])
}
const cap=1500000
let size=args.source?Infinity:1100,quality=args.source?94:81
let data=packet(size,quality)
while(!args.source&&data.length>cap){
 if(quality<=73){size-=90;quality=80}else quality-=2
 if(size<740)throw Error('Review the picture budget')
 data=packet(size,quality)
}
const record={quality,size:args.source?'original':size,bytes:data.length,sha:sha(data),reports}
mkdirSync(dirname(args.out),{recursive:true})
for(const [file,body]of [[args.out,data],[args.out+'.json',JSON.stringify(record,null,1)+'\n']]){
 writeFileSync(file+'.part',body)
 renameSync(file+'.part',file)
}
console.log(data.length,'bytes at',record.size,quality,record.sha)
