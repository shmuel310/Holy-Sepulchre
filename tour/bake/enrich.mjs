// Produce an intermediate motion index for rooms that have already
// arrived. Both levels address the original vertices. No additional
// vertices, normals, colours or texture coordinates are streamed.
import fs from 'node:fs'
const src=process.env.MOVEMENT||'bake/walk'
const report=process.argv[2]||'bake/tuned'
const dst=process.argv[3]||src+'-rich'
const load=p=>{
 const b=fs.readFileSync(p)
 return new Uint32Array(b.buffer,b.byteOffset,b.length/4)
}
const data=JSON.parse(fs.readFileSync(src+'.json'))
const v=load('bake/scene.tri'),l=load(src+'.lod')
const ids=load(src+'.ids'),vis=load(src+'.vis')
const gap=load(report+'.coverage'),front=load(report+'.front')
const ranges=ids.slice(),size=vis.length
const skin=load(report+'.skin')
if(skin.length!==gap.length)throw Error('Rebuild surface tests')
if(gap.length!==size*3||front.length!==gap.length||ids.length!==size*2)
 throw Error('Regenerate movement comparisons first')
const output=fs.openSync(dst+'.lod','w')
let n=0,up=0,avoided=0,blocked=0
for(const g of data.groups){
 const enhanced=[]
 g.li=n
 for(let i=g.ri;i<g.ri+g.rc;i++){
  const start=ids[2*i],end=i+1<size?ids[2*i+2]:v.length/3
  const a=ids[2*i+1],b=i+1<size?ids[2*i+3]:l.length/3
  const hi=end-start,lo=b-a
  const [seen,count,peak]=[gap[3*i],gap[3*i+1],gap[3*i+2]]
  const [near,occluded]=[front[3*i+1],front[3*i+2]]
  const cost=hi-lo
  const priority=peak*3+count+near*4+occluded*8
  const finish=skin[3*i+1]+skin[3*i+2]*4
  const refine=g.part!=='context'&&cost>0&&(
     (hi<=220&&cost<=finish*1.27&&(skin[3*i+2]>=2||skin[3*i+1]>=8))||
     (hi<=960&&cost<finish*.72)||(hi<=6400&&cost<finish*.29)||
     (hi<=64&&count>0)||(hi<=108&&count>1)||(hi<=172&&peak>=2)||
     (hi<=960&&cost<=priority*11)||
     (hi<=6400&&cost<=priority*5.8)||
     (hi<=9200&&(occluded>=132||peak>=16))||
     (hi<=16500&&peak>=14)||
     (g.m==='bondsIron'&&hi<=5800&&count>=30)
  )
  ranges[2*i+1]=(n+enhanced.length)/3
  if(refine){
    vis[i]|=seen|skin[3*i]
    for(let k=start*3;k<3*end;k++)enhanced.push(v[k]-g.v)
    up++;avoided+=count;blocked+=near
  }else{
    for(let k=3*a;k<3*b;k++)enhanced.push(l[k])
  }
 }
 g.lc=enhanced.length
 if(g.lc>g.ic)throw Error(g.m+' motion index exceeds full model')
 n+=g.lc
 const list=Uint32Array.from(enhanced)
 for(const i of list)if(i>=g.vc)throw Error('vertex out of bounds')
 fs.writeSync(output,Buffer.from(list.buffer))
}
fs.closeSync(output)
for(const [k,obj] of Object.entries({ids:ranges,vis}))fs.writeFileSync(dst+'.'+k,Buffer.from(obj.buffer,obj.byteOffset,obj.byteLength))
fs.writeFileSync(dst+'.json',JSON.stringify(data))
console.log('Retain original surfaces in '+up+' patches. '+l.length/3+' → '+n/3+' motion triangles after room load. Targeted '+avoided+' gaps and '+blocked+' overhangs.')
