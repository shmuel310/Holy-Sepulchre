// A neutral chased metal finish only in the occluded part of the
// relief. The source photograph also shows the old row of lamps and
// several faces which now have their own geometry in front of it.
// Leave every other decoded texel of the church chart untouched.
// From the root after npm ci --prefix tour/rt/plates, run
// node tour/bake/fittings/back.mjs [output.webp | --check]
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {loadImage,createCanvas}=createRequire(resolve('tour/rt/plates/render.mjs'))('@napi-rs/canvas')
const digest=b=>createHash('sha256').update(b).digest('hex')
const src=readFileSync('tour/dist/data/surface/medallions.webp')
assert.equal(digest(src),'3a5e71cdde7bf7be6bf5798c9b139e80bd84a8049bdd78e1714082e0be386142')
const target='tour/dist/data/elevation/relief.webp'
const key=process.argv[2]||'--check'
const [w,h]=[1738,1334]
const canvas=createCanvas(w,h),g=canvas.getContext('2d')
async function decode(bytes){
 const im=await loadImage(bytes)
 assert.equal(im.width,w)
 assert.equal(im.height,h)
 g.drawImage(im,0,0)
 return g.getImageData(0,0,w,h)
}
const input=await decode(src),pixels=input.data,original=pixels.slice()
// Approximate upper contour of the objects present in the 2018 source.
// Relative to (10,640) in the distributed 1738 x 1334 texture.
// The extra width includes the outer tapers and a few pixels of gutter.
const mask=[
 [-8,316],[22,286],[34,261],[46,257],[52,234],[71,230],[78,242],[97,230],
 [118,226],[125,207],[139,195],[175,191],[185,186],[190,172],[221,166],
 [247,157],[257,148],[291,142],[300,147],[306,131],[314,126],[358,127],
 [365,117],[383,114],[400,115],[402,113],[433,114],[444,112],[449,100],
 [477,94],[503,95],[517,100],[529,91],[641,91],[665,98],[703,101],
 [718,95],[733,105],[735,112],[777,114],[790,107],[802,115],[811,126],
 [834,129],[853,126],[871,129],[881,147],[904,150],[925,143],[938,163],
 [944,168],[981,175],[994,186],[1007,190],[1031,192],[1049,198],
 [1055,212],[1076,223],[1099,224],[1113,226],[1120,246],[1133,252],
 [1159,257],[1168,276],[1196,284],[1223,307]
]
const {floor,min,max,exp}=Math
const mix=(a,b,u)=>a+(b-a)*u
const clamp=x=>max(0,min(x,1))
function step(x){x=clamp(x);return x*x*(3-2*x)}
const seed=(i,j)=>{
 const hash=Math.imul(i,1566083941)^Math.imul(j,73856093)
 const z=Math.imul(hash^(hash>>>16),0x45d9f3b)
 return ((z^(z>>>16))&65535)/65535-.5
}
function wave(x,y,s,t){
 x/=s;y/=t
 const i=floor(x),j=floor(y),u=step(x-i),v=step(y-j)
 return mix(mix(seed(i,j),seed(i+1,j),u),mix(seed(i,j+1),seed(i+1,j+1),u),v)
}
function edge(x){
 const i=mask.findIndex(pt=>pt[0]>x)
 const [a,b]=mask[i-1],[c,d]=mask[i]
 return mix(b,d,(x-a)/(c-a))
}
const at=(x,y)=>4*((y+640)*w+x+10)
const rgb=(x,y,k)=>original[at(x,y)+k]
const count=[0,0,0]
let changed=0
// Continue only the colour of the exposed silver. Vary broad highlights
// along the contour, darkening towards the recess. Carry a little of the
// local surface grain through the inferred area. No picture or text is
// used to fill a hidden gap.
for(let x=0;x<=1219;x++){
 const y0=edge(x),u=clamp((x-4)/1209)
 // silverPanel in model/shrine.mjs. Its chart ends before row 970.
 const last=min(320,331-105*4*u*(1-u))
 const ambient=[0,0,0]
 for(let dx=-17;dx<=17;dx++){
    const a=min(1219,max(0,x+dx)),b=floor(edge(a))
    for(let k=0;k<3;k++)for(let y=b-15;y<b-3;y++)ambient[k]+=rgb(a,y,k)/(35*12)
 }
 for(let y=floor(y0);y<=last;y++){
    const v=y-y0,r=at(x,y)
    const alpha=step((v+1)/6)
    if(!alpha)continue
    const jiggle=wave(x,y,27,18),skew=wave(x,y,55,46)
    const gleam=wave(x+8*skew,y+3*jiggle,10,29)
    const fog=exp(-max(0,v)/34)
    const shade=104-28*step((v-8)/63)+22*skew+12*jiggle+10*gleam
    const grain=9*wave(x,y,4,3)+6*wave(x,y,2,2)+7*seed(x,y)
    for(let k=0;k<3;k++){
      const mean=shade+[8,0,-6][k]
      // Contrast falls rapidly where the arch screens incoming light.
      const finish=mix(mean,min(213,ambient[k]),fog)+grain
      pixels[r+k]=mix(pixels[r+k],finish,alpha)
      count[k]+=pixels[r+k]
    }
    changed++
 }
}
g.putImageData(input,0,0)
const image=canvas.encodeSync('webp',100)
assert.ok(image.indexOf('VP8L')>0)
const result=await decode(image)
assert.deepEqual(result.data,pixels)
let differences=0
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const r=(j*w+i)*4
 assert.equal(pixels[r+3],original[r+3])
 if(pixels[r]===original[r]&&pixels[r+1]===original[r+1]&&pixels[r+2]===original[r+2])continue
 assert.ok(i>=10&&i<=1229&&j>=730&&j<=960)
 assert.ok(j-640>=floor(edge(i-10)))
 differences++
}
assert.equal(changed,124726)
assert.equal(differences,124152)
console.log(changed,differences,count.map(c=>Math.round(c/changed)),image.length,digest(image))
if(key==='--check')assert.ok(readFileSync(target).equals(image),'Changed relief material')
else {
 writeFileSync(key+'.pending',image)
 renameSync(key+'.pending',key)
}
