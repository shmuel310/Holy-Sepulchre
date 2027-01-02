// Render a ThreeRT plate through the original lens. The photograph never changes.
// Run from atlas/rotunda. Install the tour/rt/plates dependencies beforehand.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'

const {values:args,positionals:keys}=parseArgs({options:{
 tour:{type:'string',default:'../../tour'},architecture:{type:'boolean',default:false},
 elevation:{type:'boolean',default:false},gallery:{type:'boolean',default:false},
 input:{type:'string',default:'rt'},out:{type:'string',default:'assets'},record:{type:'string',default:'rt.json'}
},allowPositionals:true})
if(!keys.length)throw Error('Provide at least one camera name')
if((args.elevation||args.gallery)&&!args.architecture)throw Error('Use these presets with --architecture')
if(args.elevation&&args.gallery)throw Error('Choose one preset')
const tour=path.resolve(args.tour)
const require=createRequire(path.join(tour,'rt/plates/package.json'))
const {createCanvas,ImageData,loadImage}=require('@napi-rs/canvas')
const digest=b=>createHash('sha256').update(b).digest('hex')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const put=(p,b)=>{
 fs.writeFileSync(p+'.tmp',b)
 fs.renameSync(p+'.tmp',p)
}
const poses=read('rt-cameras.json')
const lens=read('rt-radial.json')
const record=fs.existsSync(args.record)?read(args.record):{}
fs.mkdirSync(args.out,{recursive:true})
const workerName=args.architecture?'architecture':'worker'
const worker=digest(gunzipSync(fs.readFileSync(path.join(tour,'dist/data/rt',workerName+'.bin'))))
const linear=Float64Array.from({length:256},(_,i)=>i<11?i/(255*12.92):((i/255+.055)/1.055)**2.4)
function sRGB(n){return Math.round(255*(n<=.0031308?12.92*n:1.055*Math.pow(n,1/2.4)-.055))}
// Resolve subpixel samples in linear light. Optical centres use pixel edges.
// Test the round-trip error and valid focal domain over the complete image.
async function project(key){
 const info=lens[key],pose=poses.find(q=>q[0]===key)
 assert.ok(pose&&info)
 const root=path.join(args.input,key)
 const report=read(path.join(root,'report.json'))
 assert.equal(report.id,key)
 assert.equal(report.mode,args.gallery?'gallery':args.elevation?'elevation':args.architecture?'4k':'study')
 if(args.architecture)assert.ok(report.level.architecture&&report.level.reflected)
 if(args.gallery){
   const {long,pixels,tilePixels,lights,budget,packets}=report.level
   assert.deepEqual([long,pixels,tilePixels,lights,budget,packets],[1920,2116800,2250000,84,720000,3])
 }
 if(args.elevation){
   const {long,pixels,tilePixels,lights,budget,packets}=report.level
   assert.deepEqual([long,pixels,tilePixels,lights,budget,packets],[2774,5017600,1850000,84,720000,3])
 }
 assert.equal(report.script,worker)
 assert.deepEqual(report.camera,{...pose[4],id:key,mood:pose[1]})
 assert.equal(report.result.phase,'complete')
 assert.equal(report.result.frames,report.level.count)
 assert.equal(report.result.frames,args.gallery?4:24)
 assert.ok(report.result.faces>100000&&report.result.faces<=report.level.budget)
 const png=fs.readFileSync(path.join(root,'plate.png'))
 assert.equal(digest(png),report.outputHash)
 const picture=await loadImage(png)
 const W=picture.width,H=picture.height
 assert.deepEqual([W,H],report.dimensions)
 const canvas=createCanvas(W,H),context=canvas.getContext('2d')
 context.drawImage(picture,0,0)
 const source=context.getImageData(0,0,W,H).data
 const {width:w,height:h,cx,cy,k,f,scale}=info
 const gain=H/(h*scale)
 assert.ok(Math.abs(Math.tan(report.camera.fov*Math.PI/360)*2*f-h*scale)<.000001)
 const bytes=new Uint8ClampedArray(4*w*h)
 let margin=Infinity,maxError=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let red=0,green=0,blue=0
  for(let sub=0;sub<4;sub++){
   const a=x+.25+(sub&1)*.5-cx,b=y+.25+(sub>>1)*.5-cy
   const d=k*((a*a+b*b)/(f*f))
   let t=1
   for(let i=0;i<6;i++){
    const q=d*t*t
    if(1+3*q<.01)throw Error('Lens inversion left monotonic branch')
    t-=(t*(1+q)-1)/(1+3*q)
   }
   maxError=Math.max(maxError,Math.abs(t*(1+d*t*t)-1)*Math.sqrt(a*a+b*b))
   const u=a*t*gain+(W-1)*.5,v=b*t*gain+(H-1)*.5
   margin=Math.min(margin,u,v,W-1-u,H-1-v)
   const U=Math.floor(u),V=Math.floor(v),i=4*(V*W+U),j=i+4*W
   const du=u-U,dv=v-V
   const p=(1-du)*(1-dv),q=du*(1-dv),r=(1-du)*dv,s=du*dv
   red+=p*linear[source[i]]+q*linear[source[i+4]]+r*linear[source[j]]+s*linear[source[j+4]]
   green+=p*linear[source[i+1]]+q*linear[source[i+5]]+r*linear[source[j+1]]+s*linear[source[j+5]]
   blue+=p*linear[source[i+2]]+q*linear[source[i+6]]+r*linear[source[j+2]]+s*linear[source[j+6]]
  }
  const index=4*(y*w+x)
  bytes[index]=sRGB(red*.25);bytes[index+1]=sRGB(green*.25);bytes[index+2]=sRGB(blue*.25);bytes[index+3]=255
 }
 assert.ok(maxError<.000001&&margin>.5)
 const result=createCanvas(w,h)
 result.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0)
 const webp=result.toBuffer('image/webp',94)
 put(path.join(args.out,key+'-rt.webp'),webp)
 record[key]={...report,margin,maxError,output:digest(webp),outputDimensions:[w,h]}
 put(args.record,JSON.stringify(record,null,1)+'\n')
 console.log(key,W,H,'to',w,h,report.result.faces,'triangles,',webp.length,'bytes. Margin',margin.toFixed(2),'px, max inverse error',maxError)
}
for(const key of keys)await project(key)
