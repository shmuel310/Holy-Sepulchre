// Check the ray field through the compact ThreeRT worker's actual camera.
// No device, extension, downloads, or rasterisation needed.
import {strict as assert} from 'node:assert'
import {Vector3,Quaternion,Euler} from 'three'
import {frameCamera} from '../src/ray/choose.js'
import {detailBox,detailLens,studyCrop,nestDetail} from '../src/studyCrop.mjs'

const eye=[28.513,1.704,12.109]
const quat=new Quaternion().setFromEuler(new Euler(.74,2.13,0,'YXZ')).toArray()
const vector=(cam,u,v)=>new Vector3(u*2-1,1-v*2,.5).unproject(cam).sub(cam.position).normalize()
const cases=[[1670,902],[320,640],[854,480],[455,796],[300,1830],[1496,340],[2160,1080],[252,900],[1424,400]]
let worst=0,n=0,minFov=180
for(const [w,h]of cases)for(const fov of [3,29,56,87,106]){
 const aspect=w/h
 const full=studyCrop({eye,quat,fov,aspect},w,h)
 const original=frameCamera(full.spec,full.spec.aspect)
 for(const mag of [1.05,1.63,2.25,8,20,32])for(const pan of [.0,.23,.5,.68,1]){
  const W=Math.round(w*.8),H=Math.round(h*.95)
  const ww=full.w*Math.min(W/full.w,H/full.h)*mag
  const hh=ww/full.spec.aspect,x=(W-ww)*pan,y=(H-hh)*(1-pan)
  const box=detailBox(x,y,ww,hh,W,H)
  assert.ok(box)
  assert.deepEqual(nestDetail(null,box),box)
  const {side,u,v}=box
  const lens=detailLens(fov,aspect,box)
  const crop=studyCrop({eye,quat,fov:lens.viewFov,aspect},w,h)
  const reference=frameCamera({eye,quat,offset:[lens.dx,lens.dy],fov:lens.viewFov},aspect)
  const worker=frameCamera({...crop.spec,offset:lens.offset},crop.spec.aspect)
  minFov=Math.min(minFov,crop.spec.fov)
  for(const i of [0,.125,.5,.731,1])for(const j of [0,.21,.5,.907,1]){
    const U=u+(i-.5)*side,V=v+(j-.5)*side
    assert.ok(U>=-1e-9&&V>=-1e-9&&U<=1+1e-9&&V<=1+1e-9)
    const target=vector(original,U,V)
    const a=vector(reference,(crop.x+crop.w*i)/w,(crop.y+crop.h*j)/h)
    const b=vector(worker,i,j)
    worst=Math.max(worst,target.distanceTo(a),target.distanceTo(b))
    n++
  }
 }
}
// Verify successive framings through a chain with the centre moving in
// both directions, including the fully clamped extreme portrait lens.
let nested=0
for(const [width,height]of cases){
 const aspect=width/height
 const spec=studyCrop({eye,quat,fov:77,aspect},width,height).spec
 const original=frameCamera(spec,spec.aspect)
 const chain=[]
 let box=null
 for(let i=0;i<5;i++){
   const child={side:.5,u:i%2?.27:.75,v:i%3?.25:.69}
   chain.unshift(child)
   box=nestDetail(box,child)
   assert.ok(box)
   const lens=detailLens(77,aspect,box)
   const crop=studyCrop({eye,quat,fov:lens.viewFov,aspect},width,height)
   const worker=frameCamera({...crop.spec,offset:lens.offset},crop.spec.aspect)
   for(const u of [0,.1,.5,.93,1])for(const v of [0,.4,.6,.8,1]){
     let U=u,V=v
     for(const sub of chain){
       U=sub.u+(U-.5)*sub.side
       V=sub.v+(V-.5)*sub.side
     }
     const target=vector(original,U,V)
     worst=Math.max(worst,target.distanceTo(vector(worker,u,v)))
     nested++
   }
 }
 assert.equal(box.side,1/32)
 assert.equal(nestDetail(box,{u:.5,v:.5,side:.95}),null)
}
assert.equal(nestDetail(null,{u:.1,v:.5,side:.5}),null)
assert.equal(nestDetail(null,{u:.5,v:.5,side:NaN}),null)
assert.equal(detailBox(0,0,800,600,800,600),null)
assert.equal(detailBox(-810,0,800,600,800,600),null)
assert.ok(worst<1e-10)
console.log({rays:n,nested,maxUnitVectorError:worst,minFov})
