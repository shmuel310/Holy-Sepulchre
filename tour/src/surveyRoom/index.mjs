// Shared by the evidence atlas and the orthographic study. The atlas
// places one point of each stratum in its quick block. The remaining
// points retain their packet order. No table of millions of IDs needed.
export function scanIndex(kind,total,gaps,blockSize=225000){
 const low=gaps.length,preview=new Uint32Array(low)
 if(!total||!low||low>total||!blockSize)throw Error('Invalid point record counts')
 for(let i=0;i<low;i++){
   const p=Math.floor(i*total/low)+gaps[i]
   if(p>=Math.floor((i+1)*total/low))throw Error('Invalid sample order')
   preview[i]=p
 }
 function encode(id){
   if(!Number.isInteger(id)||id<0||id>=total)throw Error('Unknown scan position')
   const group=Math.floor(((id+1)*low-1)/total),sample=preview[group]
   if(id===sample)return kind+'0.'+group
   const offset=id-group-Number(id>sample)
   return kind+(1+Math.floor(offset/blockSize))+'.'+offset%blockSize
 }
 function decode(name,row){
   const block=Number(name.slice(kind.length))
   if(!Number.isInteger(row)||row<0||!Number.isInteger(block)||block<0||
      kind+block!==name)throw Error('Unknown atlas point')
   if(!block){
     if(row>=low)throw Error('Unknown preview point')
     return preview[row]
   }
   const target=(block-1)*blockSize+row
   if(row>=blockSize||target>=total-low)throw Error('Invalid point index')
   // At preview[j] there are exactly preview[j]-j unselected samples
   // before that point. Count the omitted entries up to this record.
   let a=0,b=low
   while(a<b){
     const j=(a+b)>>1
     if(preview[j]-j<=target)a=j+1
     else b=j
   }
   return target+a
 }
 return {encode,decode,preview}
}
