import {project,clamp} from './geometry.mjs'
import {frameFor} from './renderer.mjs'
import {layers,spanOf,metric} from './views.mjs'
import {minimum} from './profile.mjs'

const gold='#ffd68d',teal='#66dfd7',white='#fffbeb',muted='#c5c8bf',ink='#13222a'
const join=(ctx,x,y,r,fill)=>{
 ctx.fillStyle=fill
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function stroke(ctx,x,y,u,v,width,colour,dashed=[]){
 ctx.setLineDash(dashed)
 ctx.strokeStyle=colour
 ctx.lineWidth=width
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 ctx.setLineDash([])
}
function font(ctx,size,weight=520){
 ctx.font=`${weight} ${size}px Sans, "DM Sans", Arial, sans-serif`
 ctx.textAlign='center'
 ctx.textBaseline='middle'
}
function write(ctx,text,x,y,color=white,align='center'){
 ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(text,x,y)
}
function label(ctx,text,x,y,colour=white){
 font(ctx,13,660)
 const width=ctx.measureText(text).width+17
 ctx.fillStyle='#0d1a20e8'
 ctx.beginPath()
 if(ctx.roundRect)ctx.roundRect(x-width/2,y-12,width,24,5)
 else ctx.rect(x-width/2,y-12,width,24)
 ctx.fill()
 write(ctx,text,x,y+.5,colour)
}
function background(ctx,w,h){
 const gradient=ctx.createRadialGradient(w*.5,h*.44,0,w*.5,h*.44,Math.max(w,h)*.707)
 gradient.addColorStop(0,'#334044')
 gradient.addColorStop(.78,'#17272d')
 gradient.addColorStop(1,'#121f25')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
}
function ruler(ctx,w,h,scale){
 const length=clamp(w*.15,43,142)/scale
 const term=10**Math.floor(Math.log10(length))
 const size=[5,2,1].map(n=>n*term).find(n=>n<=length)||term
 const v=size*scale,x=21,y=h-24
 const text=size<.01?Math.round(size*1000)+' mm':size<1?Math.round(size*100)+' cm':size+' m'
 ctx.fillStyle='#102129c2';ctx.fillRect(x-9,y-26,Math.max(v+18,61),37)
 stroke(ctx,x,y,x+v,y,2,white)
 for(let i=0;i<=2;i++)stroke(ctx,x+v*i/2,y-(i===1?1:4),x+v*i/2,y+4,1.5,white)
 font(ctx,12,620);write(ctx,text,x,y-13,white,'left')
}
function north(ctx,frame,w,h){
 const [r,u]=frame.basis
 const a=-r[2],b=u[2],len=Math.hypot(a,b)
 if(len<.13)return
 const x=w-33,y=h>370?h-91:69,t=13/len
 join(ctx,x,y,23,'#0b1820bb')
 stroke(ctx,x-a*t*.79,y-b*t*.79,x+a*t*.52,y+b*t*.52,1.6,gold)
 font(ctx,11,760)
 write(ctx,'N',x+a*t,y+b*t,gold)
}
function pins(ctx,marks,toXY,w,h){
 const pts=marks.map(p=>toXY(p.xyz))
 if(pts.length===2){
   const [[x,y],[u,v]]=pts
   stroke(ctx,x,y,u,v,4,'#0c151a')
   stroke(ctx,x,y,u,v,1.8,gold)
   const size=spanOf(marks)
   const mid=[(x+u)/2,(y+v)/2]
   if(mid[0]>=0&&mid[0]<=w&&mid[1]>=0&&mid[1]<=h){
     // Keep the distance off the letter tags at close spacing.
     const clearance=Math.abs(u-x)<116?51:25
     const high=mid[1]-clearance
     const y=high<43?mid[1]+clearance:high
     label(ctx,metric(size.metres),clamp(mid[0],48,w-48),clamp(y,16,h-17),gold)
   }
 }
 pts.forEach(([x,y],i)=>{
   if(x<0||y<0||x>w||y>h)return
   const colour=i?gold:teal
   join(ctx,x,y,6.7,ink);join(ctx,x,y,4.7,colour);join(ctx,x,y,2.1,ink)
   const sign=y<36?1:-1
   stroke(ctx,x,y+sign*6,x,y+sign*12,1.1,colour)
   const labelY=y+24*sign
   join(ctx,x,labelY,10.7,ink);join(ctx,x,labelY,9.1,colour)
   font(ctx,12,760)
   write(ctx,i?'B':'A',x,labelY+.4,ink)
 })
}
export function canvases(outputs,w,h){
 return outputs.map(({data,...item})=>{
   const bitmap=document.createElement('canvas')
   bitmap.width=w;bitmap.height=h
   bitmap.getContext('2d').putImageData(new ImageData(data,w,h),0,0)
   return {...item,bitmap}
 })
}
function fresh(canvas,w,h,ratio){
 const width=Math.round(w*ratio),height=Math.round(h*ratio)
 if(canvas.width!==width||canvas.height!==height){
   canvas.width=width;canvas.height=height
 }
 const ctx=canvas.getContext('2d')
 ctx.setTransform(width/w,0,0,height/h,0,0)
 background(ctx,w,h)
 return ctx
}
export function scene(canvas,render,s,marks,save=false){
 const {width:w,height:h,ratio,images,view}=render
 const ctx=fresh(canvas,w,h,ratio)
 const frame=frameFor(view,w,h)
 images.forEach(({bitmap},i)=>{
   ctx.save()
   if(i){ctx.beginPath();ctx.rect(s.split*w,0,w,h);ctx.clip()}
   ctx.drawImage(bitmap,0,0,w,h)
   ctx.restore()
 })
 // Draw the divider behind the marks, including in exported PNGs.
 if(images.length===2){
   const x=w*s.split
   stroke(ctx,x,0,x,h,3,'#07161f57')
   stroke(ctx,x,0,x,h,1.5,white)
 }
 if(save){
   images.forEach(({layer},i)=>label(ctx,layers[layer],i?w-79:79,24))
 }
 // sample centres project from the actual raster. The additive half
 // pixel puts them at canvas pixel centres in CSS coordinates.
 pins(ctx,marks,p=>project(p,frame).slice(0,2).map(n=>n+.5),w,h)
 if(!save&&canvas.matches(':focus-visible')){
   for(const a of [-1,1]){
     stroke(ctx,w/2+4*a,h/2,w/2+13*a,h/2,1.5,white)
     stroke(ctx,w/2,h/2+4*a,w/2,h/2+13*a,1.5,white)
   }
 }
 north(ctx,frame,w,h)
 ruler(ctx,w,h,frame.scale)
}
export function makeSection(canvas,{w,h,ratio,item},s,marks){
 const ctx=fresh(canvas,w,h,ratio)
 const d=Math.min(w,h),r=d*.347,cx=w*.5,cy=h*.49
 const scale=r/item.r
 const xy=([x,,z])=>[cx+(x-item.x)*scale,cy+(z-item.z)*scale]
 const min=Math.min(w,h)
 ctx.save()
 // The radial guide is separate from the model perimeter. The visible
 // outline follows the actual triangle-plane intersections.
 const spacing=scale*.05
 for(let i=-Math.ceil(Math.max(w,h)*.5/spacing);i<=Math.ceil(Math.max(w,h)*.5/spacing);i++){
   const colour=i===0?'#c5d9da35':i%2?'#95b9c31b':'#95b9c32c'
   stroke(ctx,cx+i*spacing,0,cx+i*spacing,h,1,colour)
   stroke(ctx,0,cy+i*spacing,w,cy+i*spacing,1,colour)
 }
 const arc=r*1.198
 const locations=[]
 for(const [x,z,y,ordinal,delta] of item.dots){
   const [u,v]=xy([x,y*.001,z])
   if(u<0||v<0||u>w||v>h)continue
   const c=Math.abs(delta)<=.045
   join(ctx,u,v,c?clamp(d*.0053,2,3.2):1.9,c?'#50e0d6ce':'#ead4af70')
   locations.push({u,v,ordinal})
 }
 for(const [x,z,u,v] of item.outline){
   const a=xy([x,0,z]),b=xy([u,0,v])
   stroke(ctx,...a,...b,2.1,gold)
 }
 for(let j=0;j<36;j++){
   const start=j*Math.PI/18-Math.PI/2,end=start+Math.PI/18
   ctx.beginPath();ctx.arc(cx,cy,arc,start+.009,end-.009)
   ctx.lineWidth=clamp(d*.013,3.45,7)
   ctx.strokeStyle=item.band.counts[j]>=minimum?teal:item.band.counts[j]?'#d5efed6e':'#e1e7e426'
   ctx.stroke()
 }
 const ends=s.beam==='ew'?item.eastWest:item.northSouth
 const [a,b]=ends.map(m=>xy(m.xyz))
 stroke(ctx,...a,...b,3,ink)
 stroke(ctx,...a,...b,1.5,gold,[6,4])
 for(const v of [a,b]){join(ctx,...v,4.3,gold);join(ctx,...v,1.8,ink)}
 const onBand=marks.filter(p=>Math.abs(p.xyz[1]*1000-s.mm)<=60.1&&Math.hypot(p.xyz[0]-item.x,p.xyz[2]-item.z)<.98)
 if(onBand.length!==2)label(ctx,metric(spanOf(ends).metres),cx,cy,gold)
 font(ctx,12,700)
 const dist=arc+Math.min(17,min*.055)
 for(const [j,l] of ['N','E','S','W'].entries()){
   write(ctx,l,cx+dist*Math.sin(j*Math.PI/2),cy-dist*Math.cos(j*Math.PI/2),white)
 }
 ctx.restore()
 pins(ctx,onBand,xy,w,h)
 ruler(ctx,w,h,scale)
 return locations
}
export function printImage(source,lines,foot){
 const w=Math.max(990,source.width),h=Math.round(w*source.height/source.width)
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h+183
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#faf6ed';ctx.fillRect(0,0,w,canvas.height)
 ctx.fillStyle='#30291f';ctx.textAlign='left'
 ctx.font='600 15px Sans, Arial, sans-serif'
 ctx.fillText('CHURCH OF THE HOLY SEPULCHRE    /    ST HELENA',32,32)
 ctx.font='32px Atlas, Georgia, serif'
 ctx.fillText(lines[0],32,70,w-64)
 ctx.drawImage(source,0,88,w,h)
 ctx.font='500 16px Sans, Arial, sans-serif'
 ctx.fillText(lines[1],32,h+119,w-64)
 ctx.font='14px Sans, Arial, sans-serif'
 ctx.fillText('Scans by Moshe Caine, CC BY 4.0 · Zenodo 10308131 and 10368580 · Aligned and recoloured · Photo scale +2.7%',32,h+145,w-64)
 ctx.fillText(foot,32,h+167,w-64)
 return canvas
}
