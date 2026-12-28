// Original gold leaf, shading of the dome and openwork of a lamp screen.
// The channels are generated at build time, with no sampled photographs.
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
const execFileSync=(cmd,args)=>run(cmd,args,{stdio:'inherit'})
import {sin,cos,tau,PI,rand,clamp,mix} from '../model/geom.mjs'
function pattern(name,shader,w=512,h=512){
 const a=Buffer.alloc(w*h*3)
 const noise=Array.from({length:1024},()=>rand(-1,1))
 const at=(i,j)=>noise[(i&31)+32*(j&31)]
 const blur=(x,y)=>{
  const i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j
  return mix(mix(at(i,j),at(i+1,j),s),mix(at(i,j+1),at(i+1,j+1),s),t)
 }
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
  let u=(i+.5)/w,v=1-(j+.5)/h
  let a1=blur(32*u,32*v),a2=blur(128*u,96*v),a3=blur(234*u,317*v)
  let [rgb,strength=1]=shader(u,v)
  let patch=at(~~(u*16),~~(v*29))
  let light=1+strength*(.053*a1+.057*a2+.026*a3+.029*patch+rand(-.018,.018))
  for(let c of rgb)a[k++]=Math.round(clamp(c*light,0,255))
 }
 fs.writeFileSync('bake/pigment.rgb',a)
 execFileSync('convert',['-size',w+'x'+h,'-depth','8','bake/pigment.rgb','-quality','93','assets/'+name+'.webp'])
}
const color=(a,b,t)=>a.map((n,i)=>mix(n,b[i],clamp(t)))
const smooth=(t,a,b)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
const light=[254,181,74],middle=[176,123,81],V=[48,61,93]
pattern('rayleaf',(u,v)=>{
 let rgb=color(light,middle,smooth(v,.2,.69))
 rgb=color(rgb,V,smooth(v,.53,.921))
 let k=.965+.044*sin(u*11.4+.82*v)+.02*sin(u*88+v*13)
 return [rgb.map(x=>x*k)]
})
pattern('annulus',(u,v)=>{
 let rgb=color([251,202,124],V,smooth(v,.219,.797))
 return [rgb,.79]
})
pattern('shroud',(u,v)=>{
 let rgb=color([234,230,227],[142,132,130],smooth(v,.051,.513))
 rgb=color(rgb,V,smooth(v,.625,.913))
 const ridge=(s,r)=>Math.exp(-(((s-r)*11)**2))
 const line=(ridge(u,.354)+ridge(u,.646))*.072+ridge(u,.5)*.023
 return [rgb.map(x=>x*(1+line)),.458]
})
const flower=[]
for(let j=0;j<2;j++)for(let i=0;i<5;i++){
 flower.push(`<g transform="translate(${46+89*i},${46+89*j})"><rect x="-44" y="-44" width="88" height="88" fill="none" stroke-width="2.8"/>`)
 for(let a=0;a<8;a++){
  flower.push(`<g transform="rotate(${a*45})"><path d="M 0 -43 L 12.6 -33 L 9 -22 L 0 -16 L -9 -22 L -12.6 -33 Z" stroke-width="3.4"/><path d="M0 -18 C-14 -8,12 -11,0 -18 M0 0 L0 -17" stroke-width="1.86"/><circle cy="-19" r="1.35" fill="#ffdda1"/></g>`)
 }
 for(let a=0;a<4;a++)flower.push(`<path d="M0 -43 L24 -43 Q42 -40,44 -24 L43 -2 M33 -42 L44 -30 M18 -44 L34 -36 L44 -18" stroke-width="2.5" transform="rotate(${a*90})"/>`)
 flower.push('<circle r="7.5" fill="#b88837" stroke-width="3.2"/><circle r="3" fill="#ffefbf" stroke="none"/></g>')
}
const SVG=`<svg width="448" height="181" viewBox="0 0 448 181" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gold" x2="0" y2="1"><stop offset="0" stop-color="#fff2ca"/><stop offset=".36" stop-color="#e8b964"/><stop offset=".71" stop-color="#fce8b1"/><stop offset="1" stop-color="#d5a05a"/></linearGradient><g id="screen" fill="none" stroke="url(#gold)" stroke-linejoin="round">${flower.join('')}</g></defs><rect width="448" height="181" fill="#221e29"/><use href="#screen"/></svg>`
fs.writeFileSync('bake/tracery.svg',SVG.replace('<use href=','<use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href='))
execFileSync('inkscape',['bake/tracery.svg','-w','1792','-o','bake/tracery.png'])
execFileSync('convert',['bake/tracery.png','-resize','768x','-quality','96','assets/tracery.webp'])
