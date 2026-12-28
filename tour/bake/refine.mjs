// Keep small surfaces that occupy a meaningful area of a guided shot.
// Each patch uses a subset of the original positions, colours and normals.
// The high geometry, UV charts, lighting and camera paths stay unchanged.
import fs from 'node:fs'
const src=process.env.MOVEMENT||'bake/scene'
const report=process.argv[2]||'bake/guided'
const dest=process.argv[3]||'bake/motion'
const load=(path,T=Uint32Array)=>{
 const b=fs.readFileSync(path)
 return new T(b.buffer,b.byteOffset,b.length/T.BYTES_PER_ELEMENT)
}
const {min,max,ceil,floor,sqrt,abs,round}=Math
const data=JSON.parse(fs.readFileSync(src+'.json'))
const v=load('bake/scene.vert',Float32Array),tri=load('bake/scene.tri')
const lod=load(src+'.lod'),ids=load(src+'.ids'),vis=load(src+'.vis')
const score=load(report+'.coverage')
if(score.length!==vis.length*3||ids.length!==vis.length*2)throw Error('Regenerate camera samples and depth report')
const output=fs.openSync(dest+'.lod','w'),ranges=ids.slice()
const density=Number(process.env.SAMPLES||1)
let touched=0,changed=0,missing=0,size=0
const budget=Number(process.env.PRECISION||1)
const steps=(p,stride,n,rows,rowStep,tol)=>{
 // Detect curvature and abrupt changes of normal along either parametric
 // axis. A narrow, flat strip needs just its ends. A cylindrical spindle
 // or a profiled moulding still needs its cross section.
 let u=1
 if(n===1)return u
 let variation=0
 for(let l=0;l<=2;l++){
  const base=p+round(l*.5*rows)*rowStep
  let prev=base,edge=base+stride*n,len=0
  const length=(i,j)=>sqrt((v[i]-v[j])**2+(v[i+1]-v[j+1])**2+(v[i+2]-v[j+2])**2)
  for(let j=1;j<=n;j++){
   const pos=base+stride*j
   len+=length(pos,prev)
   variation+=length(pos+3,prev+3)
   prev=pos
  }
  const diff=len-length(base,edge)
  if(diff>tol)u=max(u,ceil(sqrt(diff/tol)))
  u=max(u,ceil(len/1.35))
 }
 u=max(u,round(variation/(3*.83)))
 return min(n,u)
}
function enhance(t,h,detail,peak,base,out,keep){
 const len=3*h
 const add=()=>{for(let i=t;i<t+len;i++)out.push(tri[i]-base)}
 if(h<=4){if(h>keep){add();return true}return false}
 const origin=tri[t],flip=tri[t+2]===origin+1,stride=tri[t+(flip?1:2)]-origin
 const w=stride-1,d=h/(2*w)
 // Only replace grids that can be reconstructed without guessing the
 // surface topology. Special hand-triangulated patches retain their LOD.
 if(w<1||!Number.isInteger(d)||d<1||tri[t+len-(flip?1:2)]!==origin+stride*(d+1)-1||tri[t+(flip?2:1)]!==origin+1||tri[t+4]!==origin+stride+(flip?0:1)){
    if((!keep&&(h<160||peak>39))||(keep&&h<6250&&peak>77&&keep<h)){add();return true}
    return false
 }
 const n=(origin*12)
 const tol=(peak>36||detail>151?.002:peak>5||detail>40?.0085:.015)*budget
 let u=steps(n,12,w,d,12*stride,tol),v=steps(n,12*stride,d,w,12,tol)
 if(!keep&&peak<=4&&detail<54){
   u=min(u,6);v=min(v,4)
   if(u*v>12){u=min(u,5);v=min(v,3)}
 }
 if(keep){
    const fraction=(peak>68||detail>720)?1.53:(peak>14||detail>96)?2.28:3
    u=max(u,min(w,ceil(w/fraction)))
    v=max(v,min(d,ceil(d/fraction)))
 }
 // A dense imported relief may already have a tailored reduction. Avoid
 // promoting a whole panel for a few edge disagreements.
 if(keep&&h>2600&&u*v*2>keep+1600&&peak<92)return false
 if(u*v*2<=keep)return false
 for(let r=0;r<v;r++){
  const p=origin-base+round(r*d/v)*stride,q=origin-base+round((r+1)*d/v)*stride
  for(let j=0;j<u;j++){
    let a=round(j*w/u),b=round((j+1)*w/u)
    if(flip)out.push(p+a,q+a,p+b,p+b,q+a,q+b)
    else out.push(p+a,p+b,q+a,p+b,q+b,q+a)
  }
 }
 return true
}
for(let g of data.groups){
 const out=[]
 g.li=size
 for(let i=g.ri;i<g.ri+g.rc;i++){
    const start=ids[i*2],end=i+1<vis.length?ids[i*2+2]:tri.length/3
    const a=ids[i*2+1],b=i+1<vis.length?ids[i*2+3]:lod.length/3
    const [mask,count,peak]=[score[i*3],score[i*3+1]/density,score[i*3+2]/density]
    ranges[2*i+1]=(size+out.length)/3
    const lc=b-a
    if(mask&~vis[i])touched++
    vis[i]|=mask
    // Barrel vaults laid in courses use small separate intrados grids.
    // Include all stones in these courses even between camera samples.
    // Holes there expose the dark masonry behind a bright inner skin.
    let soffit=false
    if(g.area==='north'&&end>start&&/^(bondsAsh|bondsFace|ntBand|ntLight|bondsWalls|bondsShoe|bondsPale|bondsPoros)$/.test(g.m)){
      const k=tri[start*3]*12
      const x=v[k],y=v[k+1],z=v[k+2]
      const centre=tri[((start+end)>>1)*3]*12
      const inside=x>38.25&&x<44.41&&y>.679&&y<2.971&&z>-21.22&&z< -15.377
      const overhead=x>33.64&&x<44.174&&y>1.008&&y<4.61&&z>-21.19&&z< -15.24&&(v[k+4]<-.017||v[centre+4]<-.017)
      if(inside||overhead){
        soffit=true
        vis[i]|=1<<15
      }
    }
    const keep=lc?(count>=46||peak>=9):(count>=5||peak>=2||(count>=3&&end-start<=8))
    if(soffit){
       for(let j=start*3;j<end*3;j++)out.push(tri[j]-g.v)
       if(!lc)missing++
       if(lc!==end-start)changed++
    }else if(keep&&g.part!=='context'&&enhance(start*3,end-start,count,peak,g.v,out,lc)){
       if(!lc)missing++
       changed++
    }else for(let j=a*3;j<b*3;j++)out.push(lod[j])
 }
 g.lc=out.length;size+=g.lc
 for(let n of out)if(n<0||n>=g.vc)throw Error('Motion vertex outside group '+g.m)
 fs.writeSync(output,Buffer.from(Uint32Array.from(out).buffer))
}
fs.closeSync(output)
fs.writeFileSync(dest+'.json',JSON.stringify(data))
for(const [k,obj] of Object.entries({ids:ranges,vis}))fs.writeFileSync(dest+'.'+k,Buffer.from(obj.buffer,obj.byteOffset,obj.byteLength))
console.log('Visibility additions',touched,'revised patches',changed,'including',missing,'reinstated.',lod.length/3,'→',size/3,'motion triangles')
