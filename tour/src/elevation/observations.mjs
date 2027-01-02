// Read the calibrated image measurements from the two source solutions.
// Column names and file keys are unchanged. The low and high track IDs
// belong to different reconstructions, even when the image is shared.
export function observations(bytes){
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let head=0
 const u=()=>data.getUint8(head++)
 const i=()=>{head+=4;return data.getUint32(head-4,true)}
 const f=()=>{head+=4;return data.getFloat32(head-4,true)}
 const d=()=>{head+=8;return data.getFloat64(head-8,true)}
 const str=n=>{head+=n;return String.fromCharCode(...bytes.subarray(head-n,head))}
 if(str(4)!=='EEF1')throw Error('Unknown Edicule camera records')
 const n=i(),size=i(),total=i()
 if(n>32||!n||size>3000||!size||total>9500)throw Error('Unexpected camera set')
 const names=Array.from({length:n},u).map(str)
 if(new Set(names).size!==n||names.some(k=>!/^(?:fac\d+|edc2)$/.test(k)))throw Error('Unrecognised photo')
 const tracks=[],byPhoto=new Map(names.map(k=>[k,[]]))
 let count=0,last=-1
 for(let j=0;j<size;j++){
    const id=i(),point=[d(),d(),d()],colour=[u(),u(),u()],error=f()
    const pairs=[],s=u()
    if(id<=last||s<2||![...point,error].every(Number.isFinite))throw Error('Incorrect camera track')
    last=id
    for(let a=0;a<s;a++){
       const key=names[u()],index=i(),xy=[f(),f()]
       if(!key||!xy.every(Number.isFinite))throw Error('Invalid image observation')
       const p={key,index,xy,j}
       count++
       pairs.push(p)
       byPhoto.get(key).push(p)
    }
    tracks.push({id,point,colour,error,pairs})
 }
 if(head!==bytes.length||count!==total)throw Error('Incomplete camera observations')
 return {tracks,names,byPhoto,total}
}
export function orient(point,info){
 const [x,y]=point
 const xy=info.clockwise?[info.sourceHeight-y,x]:point
 return xy.map(n=>n/info.divisor)
}
