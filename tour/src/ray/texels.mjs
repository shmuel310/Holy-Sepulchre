// Fine stills can show a small part of a much larger source. Allocate
// unused texture space by the projected size of that part, including
// perspective. Preserve the ordinary set of requests and normal maps.
import dimensions from '../mapSizes.json' with {type:'json'}
const {min,max,round,sqrt}=Math

function area(key,side){
 const [w,h]=dimensions[key]
 const k=min(1,side/max(w,h))
 return max(1,round(k*w))*max(1,round(k*h))
}

// Aggregate visible samples sharing one source image across mesh groups.
export function collectDensity(e,it){
 if(!it.weight||!it.density)return
 e.density??=new Uint32Array(17)
 for(let i=0;i<it.density.length;i++)e.density[i]+=it.density[i]
}

export function texturePlan(sorted,chosen,palette,limit){
 const {model:{names,tile},width,height}=chosen
 const aspect=width/height
 const output=min(limit.long,limit.long/aspect,sqrt(limit.pixels/aspect))
 const scale=output/height
 const ceiling=limit.long>2400?4096:2048
 let available=limit.texels||0,tiles=0
 const maps=[]
 for(const e of sorted){
   const {key,mat,pixels}=e
   e.side=e.normal=0
   const target=min(limit.side||0,pixels>10000?1024:pixels>1600?512:pixels>225?256:128)
   if(target<=128||target*target>available){
     if(names.includes(key))tiles+=tile*tile
     continue
   }
   available-=area(key,target)
   e.side=target
   if(limit.normals&&available>=target*target*.5&&(palette[key]||mat.relief)&&names.includes(key+'N')){
     e.normal=min(512,target)
     available-=area(key+'N',e.normal)
   }
   if(limit.side<1024||limit.long<=1024||!e.density)continue
   const end=min(ceiling,max(...dimensions[key]))
   if(end<=target)continue
   const samples=[]
   // A bin spans a half octave. Size for its upper edge so that
   // photographs just above a boundary are not visibly undersampled.
   for(let i=1;i<e.density.length;i++){
     const need=min(end,64*2**((i+.5)/2)*scale)
     if(need>target&&e.density[i])samples.push([need,e.density[i]])
   }
   if(samples.length)maps.push({e,samples,end})
 }
 // Include all fallback tiles in the charge before spending any surplus.
 // Maximise covered linear resolution per extra texel. Smaller steps
 // avoid committing the budget to a single exceptionally large chart.
 available-=tiles
 while(available>0){
   let best,score=0
   for(const m of maps){
     const {e,samples,end}=m
     const a=e.side,b=min(end,a+64)
     if(a===b)continue
     const cost=area(e.key,b)-area(e.key,a)
     if(cost>available||cost<=0)continue
     let gain=0
     for(const [need,count] of samples)if(a<need)gain+=count*(min(b,need)-a)/need
     const rate=gain/cost
     if(rate>score){best={e,b,cost};score=rate}
   }
   if(!best)break
   best.e.side=best.b
   available-=best.cost
 }
 return sorted
}
