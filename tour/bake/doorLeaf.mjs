// Build a lighter textured rendering of the scanned west leaf at the threshold.
// This uses a single uniform scale. Only the third-party source's location
// in the model and rotation are inferred. No imperial or metric glTF
// units are assumed in establishing the scale.
import fs from 'node:fs'
import {MeshoptEncoder as E,MeshoptSimplifier as S} from 'meshoptimizer'
import {execFileSync} from 'node:child_process'
await Promise.all([E.ready,S.ready])
const base=process.argv[2]||'../scratch/objects'
const data=(f,T)=>{let x=fs.readFileSync(base+'/'+f);return new T(x.buffer,x.byteOffset,x.length/T.BYTES_PER_ELEMENT)}
const pts=data('door0.v',Float32Array),triangles=data('door0.i',Uint32Array)
const N=pts.length/5
const R=fs.readFileSync(base+'/basis.dat','utf8').trim().split(/\s+/).map(Number)
if(R.length!==9)throw Error('Run doorAlign.py first')
const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
const P=new Float32Array(3*N),uv=new Float32Array(2*N)
for(let i=0;i<N;i++){
 const x=pts[5*i],y=pts[5*i+1],z=pts[5*i+2]
 for(let j=0;j<3;j++){
  const q=R[3*j]*x+R[3*j+1]*y+R[3*j+2]*z
  P[3*i+j]=q;low[j]=Math.min(q,low[j]);high[j]=Math.max(q,high[j])
 }
 uv[2*i]=pts[5*i+3]
 uv[2*i+1]=1-pts[5*i+4]
}
// The leaf is about 1.42 m wide and the sampled registers rise about
// 2.07 m. Fit their proportions at once. The scan does not encompass
// the upper three registers. The modelled door skin ends at z=.0725.
const extent=high.map((v,i)=>v-low[i])
const scale=(1.406*extent[0]+2.063*extent[1])/(extent[0]**2+extent[1]**2)
const target=[.714,1.079,.154]
const T=target.map((v,j)=>v-(high[j]+low[j])*.5*scale)
for(let i=0;i<3*N;i++)P[i]=P[i]*scale+T[i%3]
// Reduce the in-scene version while preserving the original photographic UVs.
// A separate object inspector holds all 714,679 source triangles.
const faces=new Uint32Array(triangles)
const [mesh,detailError]=S.simplifyWithAttributes(faces,P,3,uv,2,[.033,.033],null,3*159000,.0037)
const [motion,coarseError]=S.simplify(mesh,P,3,3*16900,.013)
const [order,kept]=E.reorderMesh(mesh,true,true)
for(let i=0;i<motion.length;i++){
 const j=order[motion[i]]
 if(j>=kept)throw Error('missing motion vertex')
 motion[i]=j
}
const V=new Float32Array(kept*5)
for(let i=0;i<order.length;i++){
 let j=order[i]
 if(j>=kept)continue
 V.set(P.subarray(i*3,i*3+3),5*j);V.set(uv.subarray(i*2,i*2+2),5*j+3)
}
if(mesh[0]!==0)throw Error('Unexpected vertex order')
let header=new Uint32Array([kept,mesh.length/3,motion.length/3])
let out=Buffer.concat([header,V,mesh,motion].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)))
fs.writeFileSync('model/doorLeaf.bin',out)
execFileSync('magick',[base+'/door0.texture','-quality','97','-define','webp:method=5','assets/doorLeaf.webp'])
const stats={R,T,scale,source:'https://doi.org/10.5281/zenodo.10317639',title:'Door of Church of the Holy Sepulchre Jerusalem',author:'Moshe Caine',license:'https://creativecommons.org/licenses/by/4.0/',original:[N,faces.length/3],bounds:[low,high].map(a=>a.map((x,i)=>x*scale+T[i])),size:extent.map(v=>v*scale),kept,faces:mesh.length/3,motion:motion.length/3,detailError,coarseError}
console.log(stats)
fs.writeFileSync(base+'/leaf-frame.json',JSON.stringify(stats,null,1)+'\n')
