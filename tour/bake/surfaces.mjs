// Protect thin finishes and the profiles that otherwise hide them.
// The baseline is the depth-tested motion geometry from refine.mjs.
// Reuse only original vertices. The static and survey meshes are untouched.
import fs from 'node:fs'
const src=process.env.MOVEMENT||'bake/walk'
const report=process.argv[2]||'bake/tuned'
const dst=process.argv[3]||'bake/stroll'
function read(f,T=Uint32Array){
 const b=fs.readFileSync(f)
 return new T(b.buffer,b.byteOffset,b.length/T.BYTES_PER_ELEMENT)
}
const data=JSON.parse(fs.readFileSync(src+'.json'))
const id=read(src+'.ids'),mask=read(src+'.vis'),lod=read(src+'.lod')
const tri=read('bake/scene.tri'),v=read('bake/scene.vert',Float32Array)
const skin=read(report+'.skin'),gap=read(report+'.coverage'),oc=read(report+'.front')
if(id.length!==2*mask.length||[skin,gap,oc].some(a=>a.length!==3*mask.length))throw Error('Rebuild the motion comparison')
if(src===dst)throw Error('Keep original motion layer')
const out=fs.openSync(dst+'.lod','w'),pairs=id.slice()
let n=0,changes=0,restored=0
for(const g of data.groups){
 g.li=n
 const list=[]
 for(let i=g.ri;i<g.ri+g.rc;i++){
   const [start,a]=[id[2*i],id[2*i+1]],end=i+1<mask.length?id[2*i+2]:tri.length/3
   const b=i+1<mask.length?id[2*i+3]:lod.length/3
   const high=end-start,low=b-a,extra=high-low
   const r=i*3,hits=skin[r+1],peak=skin[r+2]
   // The square support blocks were simplified to a plane in front
   // of the facing. Keep the joints around all four columns together.
   const y=v[tri[3*start]*12+1]
   const bearing=g.area==='helena'&&g.part==='shell'&&
       ((g.m==='dressing'&&y>-1.36&&y<2.54)||
        (y>-1.16&&y<.52&&/^(carving|dressed)$/.test(g.m)&&high<=88))
   // A ray sample can fall between every point of an eight-pointed star.
   // Restore the complete twelve sets and the curved folds of the rays.
   const lining=g.area==='rotunda'&&g.part==='roof'&&
       (g.m==='goldray'||g.m==='radiant'||g.m==='pearl'&&y>25.35)
   const railing=g.area==='helena'&&/^(varIron|varWire|varBlack|varBronze|varSilver)$/.test(g.m)
   const passage=g.area==='passage'&&/^(angel(Rail|Nickel|Glass|Bulb|Chain|Jewel|Lens|Lamp|Leaf|Mirror|Crystal|Roundel|Relief)|tetra.*|mikael.*)$/.test(g.m)
   const west=g.area==='westgroup'&&/^(jordanScreen|wellRelief|johnVault|west.*|james(Icons|Carvings|Lamp|Wire|Fire|Opal)|martyrsScreen|mantleForty|ch(Rail|Iron|Steel)|towerMilk)$/.test(g.m)
   if(west)mask[i]|=1<<18
   if(passage)mask[i]|=1<<17
   if(railing)mask[i]|=1<<11
   if(lining)mask[i]|=1<<5
   if(bearing)mask[i]|=1<<11
   const surface=(high<=1024&&peak>2&&extra<.154*(hits+6*peak))
   const overhang=(high<=880&&oc[r+2]>15&&extra<.31*(oc[r+1]+oc[r+2]*3))
   const edge=high<=192&&gap[r+2]>=6&&extra<.34*(gap[r+1]+gap[r+2]*5)
   pairs[2*i+1]=(n+list.length)/3
   if(extra>0&&g.part!=='context'&&(bearing||railing||lining||passage||west||surface||overhang||edge)){
     mask[i]|=skin[r]|gap[r]|oc[r]
     for(let j=3*start;j<3*end;j++)list.push(tri[j]-g.v)
     changes++
     restored+=hits
   }else for(let j=a*3;j<b*3;j++)list.push(lod[j])
 }
 g.lc=list.length
 if(g.lc>g.ic)throw Error(g.m+' invalid motion element count')
 for(let i of list)if(i<0||i>=g.vc)throw Error('Invalid vertex')
 fs.writeSync(out,Buffer.from(Uint32Array.from(list).buffer))
 n+=g.lc
}
fs.closeSync(out)
for(const [k,b] of Object.entries({ids:pairs,vis:mask}))fs.writeFileSync(dst+'.'+k,Buffer.from(b.buffer,b.byteOffset,b.byteLength))
fs.writeFileSync(dst+'.json',JSON.stringify(data))
console.log('Restored '+changes+' patches with '+restored+' sampled finish discrepancies. '+lod.length/3+' → '+n/3+' movement triangles.')
