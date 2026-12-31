// Calibrated photo pairs and orthographic cuts for the Edicule.
// Run in tour. The input tables come from the published studies. Save a
// little-endian group mask to omit fittings in the chamber sections.
import fs from 'node:fs'
import {Vector3, Euler, Quaternion} from 'three'
import {register120,register130,shrineWest,chapelDatum} from '../model/measures.mjs'
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const root='bake/',out=process.argv[2]||root+'survey.plates'
const ring=json(process.env.ARCADE_TABLE||root+'arcade.json')
const vault=json('src/vault.json')
const south=json('src/portico.json')
const chamber=json('src/lowdoor.json')
const shrine=json('src/eastface.json')
const images=[]
const put=(key,a)=>{
 const v=a.flat(Infinity)
 if(v.length!==24||!v.every(Number.isFinite))throw Error(key+' invalid projection')
 images.push(key+' '+v.join(' '))
}
const globe=['dome15','dome14','dome16','dome17','dome10','onion38','northBay9']
const dims=[[1280,1707],[1280,1707],[1280,1707],[1280,1707],[1536,1026],[1200,1800],[1440,960]]
function photo(name,sizes,cam,ev,clip=.06,frame=null){
 const {width,height,centre,R,params}=cam
 const lift=([x,y,z])=>frame?[z,y,-x]:[x,y,z]
 const eye=lift(centre).map((v,j)=>v+(frame?.[j]||0))
 put('lens:'+name,[sizes,0,0,width,height,params,eye,R.map(lift),ev,clip])
}
const {groups}=json('bake/scene.json')
const mask=groups.map(({area,part})=>area==='chamber'?(part==='portable'?3:part==='packing'?1:7):area==='edicule'&&part!=='apron'?1:0)
fs.writeFileSync(root+'survey.groups',Buffer.from(mask))
// Full interior limits are identical to capture.js. Positive screen y is down.
function section(name,w,h,U,V,pp,x,z,dx,dy,dz,limitY,limitZ,ev){
 const rot=new Quaternion().setFromEuler(new Euler(-dy,dx,dz,'YXZ'))
 const p=(a,b,c)=>new Vector3(a,b,c).applyQuaternion(rot)
 const eye=p(0,0,13);eye.x-=shrineWest
 put('section:'+name,[[w,h],-x/pp,-z/pp,U/pp,V/pp,0,limitY,limitZ,0,eye.toArray(),p(1,0,0).toArray(),p(0,-1,0).toArray(),p(0,0,-1).toArray(),ev,0])
}
for(const [h,reg,j] of [[1.2,register120,1],[1.3,register130,2]]){
 const {x,z,ppm,width,height}=reg
 section('study'+Math.round(100*h),j*width,j*height,width,height,ppm,x,z,0,Math.PI/2,0,h+chapelDatum,200,1.12)
}
for(const suffix of ['','-lit']){
 section('openrooms'+suffix,1632,870,544,290,79.2852,255.979,141.773,0,Math.PI/2,.016399,suffix?1.337:1.028,200,1.19)
 section('openroof'+suffix,957,930,957,930,136.9708,460.3343,828.7164,.4249,.4815,.0221,50,.31,1.19)
}
for(const id of ['onion18','onion23'])photo('vault-'+id,[1056,1582],vault.matches[id],1.291)
globe.forEach((k,i)=>photo('arcade-'+k,dims[i],ring[k],1.297))
photo('lowdoor',[816,1088],chamber.ref,1.334,.089,chamber.frameOriginInChurch)
photo('shrine',[1050,1400],shrine.ref,1.334,.179,shrine.frameOriginInChurch)
const origin=south.frameOriginInChurch
const camera=cam=>({...cam,centre:cam.centre.map((a,j)=>a+origin[j])})
photo('facade',[1280,1584],camera(south.ref),1.053,Math.max(.15,south.ref.centre[2]*.43))
const ref=json(process.env.FRONT_TABLE||root+'front91.json')
photo('control',[1280,853],camera(ref),1.053,Math.max(.15,ref.centre[2]*.43))
fs.writeFileSync(out,images.join('\n')+'\n')
console.log(images.length,'survey cameras ·',mask.length,'groups')
