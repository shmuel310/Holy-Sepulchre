import {execFileSync as run} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
const {min,max,ceil,floor,sqrt,round}=Math
const src=id=>'assets/'+id+'.webp'
const pad=12
export function dim(head){
 if(head.toString('ascii',0,4)!=='RIFF')throw new Error('expecting WebP')
 let word=head.toString('ascii',12,16)
 if(word==='VP8 ')return [head.readUInt16LE(26)&16383,head.readUInt16LE(28)&16383]
 if(word==='VP8X')return [head.readUIntLE(24,3)+1,head.readUIntLE(27,3)+1]
 if(word==='VP8L')return [(head.readUInt16LE(21)&16383)+1,(head.readUIntLE(22,3)>>6&16383)+1]
 throw new Error('invalid texture '+word)
}
function chart(data,p,q,w,h){
 let x=w,y=h,r=0,b=0
 for(let i=p*12+6;i<q*12;i+=12){
   let u=data[i]*w,v=h*(1-data[i+1])
   x=min(x,floor(u));y=min(y,floor(v));r=max(r,ceil(u));b=max(b,ceil(v))
 }
 // Retain one bin past the extreme texels before the 12-texel gutter.
 x=2*floor((x-1)*.5);y=2*floor((y-1)*.5)
 r=2*ceil((r+1)*.5);b=2*ceil((b+1)*.5)
 return {x,y,r,b,blocks:[p,q]}
}
function union(a,b){
 return {x:min(a.x,b.x),y:min(a.y,b.y),r:max(a.r,b.r),b:max(a.b,b.b)}
}
const weight=a=>(a.r-a.x+pad*2)*(a.b-a.y+pad*2)
// Combine overlapping pieces when it saves space. A single grille,
// medallion or length of cornice may contain hundreds of surface patches.
function add(list,a){
 for(;;){
   let index=-1,value=0,box
   for(let i=0;i<list.length;i++){
    let b=list[i],m=union(a,b),saved=weight(a)+weight(b)-weight(m)
    if(saved>value){index=i;value=saved;box=m}
   }
   if(index<0)break
   a={...box,blocks:a.blocks.concat(list.splice(index,1)[0].blocks)}
 }
 list.push(a)
}
function layout(list){
 // Use a skyline, with alternate widths and patch orderings. Preserve the
 // local scale and orientation of a photograph on every disjoint surface.
 let W=0,H=0,A=0
 for(let q of list){
   q.w=q.r-q.x+2*pad;q.h=q.b-q.y+2*pad
   W=max(W,q.w);H=max(H,q.h);A+=q.w*q.h
 }
 let best=Infinity,result
 let widths=new Set([W,...Array.from({length:31},(_,i)=>max(W,ceil(sqrt(A)*(.69+i*.051)/8)*8))])
 for(let cmp of [(a,b)=>b.h-a.h,(a,b)=>weight(b)-weight(a),(a,b)=>b.w-a.w]){
  let sorted=list.slice().sort(cmp)
  for(let width of widths){
    let skyline=new Uint16Array(width/2),places=[],h=0,w=0
    for(let q of sorted){
      let x=0,y=1e9,r=q.w/2
      for(let start=0;start<=width/2-r;start++){
        if(start>0&&skyline[start]>=skyline[start-1])continue
        let top=0
        for(let i=0;i<r;i++)top=max(top,skyline[start+i])
        if(top<y){y=top;x=start}
      }
      skyline.fill(y+q.h,x,x+r);h=max(h,y+q.h);w=max(w,2*x+q.w)
      places.push({...q,X:2*x+pad,Y:y+pad})
    }
    const cost=w*h*(1+.092*max(0,max(w,h)/max(min(w,h),64)-2.25))
    if(cost<best&&w<=4048&&h<=4048){best=cost;result={w,h,places}}
  }
 }
 return result
}
export function layoutCharts({groups,textures},vertices,indices,ranges,build='dist'){
 const dest=id=>build+'/data/surface/'+id+'.webp'
 const sets={},out={}
 for(let g of groups){
   let t=textures[g.m]
   if(!t.art||t.relief)continue
   let k=t.texture
   sets[k]??={charts:[],dim:dim(fs.readFileSync(src(k))),materials:new Set()}
   let {dim:[w,h],charts,materials}=sets[k]
   materials.add(g.m)
   let start=g.v
   for(let i=g.ri;i<g.ri+g.rc;i++){
     let q=i+1<g.ri+g.rc?indices[ranges[2*i+2]*3]:g.v+g.vc
     // The first vertex of each new grid is the first index in the raw
     // triangle list. Both windings follow the same convention.
     if(q<=start||q>g.v+g.vc)throw Error('noncontiguous UVs '+g.m+': '+start+' to '+q)
     add(charts,chart(vertices,start,q,w,h))
     start=q
   }
 }
 let total=0,packed=0,rows=[],pending=[]
 fs.mkdirSync(build+'/data/surface',{recursive:true})
 for(let [k,{dim:[w,h],charts,materials}] of Object.entries(sets)){
   let fit=layout(charts)
   total+=w*h
   let keep=!fit||fit.w*fit.h>w*h*.93
   if(keep){
     packed+=w*h;out[k]={source:[w,h],original:true}
     continue
   }
   let {w:W,h:H,places}=fit
   packed+=W*H
   for(let m of materials)textures[m].chart='surface/'+k
   let rects=[]
   for(let q of places){
     let {x,y,X,Y,r,b,blocks}=q
     rects.push([x,y,X,Y,r-x,b-y])
     for(let j=0;j<blocks.length;j+=2){
      for(let i=blocks[j]*12+6;i<blocks[j+1]*12;i+=12){
        let u=(vertices[i]*w+X-x)/W,v=1-((1-vertices[i+1])*h+Y-y)/H
        if(!(u>0&&u<1&&v>0&&v<1))throw Error('bad atlas '+k)
        vertices[i]=u;vertices[i+1]=v
      }
     }
   }
   let row=[src(k),dest(k),w,h,W,H,pad,places.length,...rects.flat()].join(' ')
   let digest=createHash('sha256').update(row.replace(dest(k),'dist/data/surface/'+k+'.webp')).update(fs.readFileSync(src(k))).digest('hex')
   out[k]={source:[w,h],size:[W,H],rects,pad,digest}
   let cache='bake/chart-cache/'+digest+'.webp'
   if(fs.existsSync(cache))fs.copyFileSync(cache,dest(k))
   else{rows.push(row);pending.push([dest(k),cache])}
 }
 if(rows.length){
   fs.writeFileSync('bake/surfaces.txt',rows.join('\n')+'\nEND\n')
   run(path.resolve('bake/chart'),['bake/surfaces.txt'],{stdio:'inherit',timeout:180000})
   fs.mkdirSync('bake/chart-cache',{recursive:true})
   for(let [src,cache] of pending)fs.copyFileSync(src,cache)
 }
 fs.writeFileSync(build+'/data/surface/placement.json',JSON.stringify(out,null,1))
 console.log(Object.keys(out).length,'photo textures',round(total/1e4)/100,'→',round(packed/1e4)/100,'million texels',rows.length,'encoded')
 return out
}
