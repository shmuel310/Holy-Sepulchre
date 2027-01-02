// Castings were studied separately. This variant fits their backs around
// the stone and silver panel of the church without changing those surfaces.
// Work along the ray of the July 2018 detail. The fitted picture centres
// are the same, and the original photograph retains its registration.
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const step=(a,b,x)=>smooth((x-a)/(b-a))
// Carry the arch ends clear of the reveals. Ease the crest forward where
// the backing meets the two turned edges of the high silver relief.
export function clearance([x,y,z],tag){
 const side=Math.abs(x+.043)
 const heel=step(.47,.93,side)
 let near=.004+.042*heel
 const apron=.284*(1-(Math.min(.896,side)/.896)**2)
 const lower=2.642+apron
 let relief=step(lower-.082,lower+.003,y)
 const face=.096+.022*step(.58,.84,side)
 near+=Math.max(0,face-near)*relief
 if(tag===20||tag>=31&&tag<=36)near+=.010*heel*(1-relief)
 if(tag===43||tag===44)near=Math.max(near,.198)
 // Softly seat every rear surface past the clearance envelope.
 const u=near-z
 const b=.64
 return b*(u<=-.006?0:u>=.006?u:(u+.006)**2/.024)
}
export function mount(p,n,eye,tag){
 const d=clearance(p,tag)
 if(!d)return {p,n,d}
 const a=eye[2]-p[2],s=(a-d)/a,v=p.map((x,j)=>(x-eye[j])/a)
 const q=p.map((x,j)=>x-v[j]*d)
 const grad=[0,1,2].map(j=>{
    const w=p.slice(),h=.00001
    w[j]+=h
    const upper=clearance(w,tag)
    w[j]-=2*h
    return ((upper-clearance(w,tag))/(2*h)+(j===2?d/a:0))/a
 })
 // Dq = sI - (p-eye) grad^T. Transport normals by the cofactor.
 const dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2]
 const det=s-a*dot(v,grad)
 const b=a*dot(n,v)
 const norm=n.map((x,j)=>x*det+b*grad[j])
 const l=Math.hypot(...norm)||1
 return {p:q,n:norm.map(x=>x/l),d}
}
