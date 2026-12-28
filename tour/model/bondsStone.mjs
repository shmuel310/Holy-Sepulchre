import {PI,tau,rad,sin,cos,sqrt,atan2,hypot,abs,max,min,ceil,floor,pow,mix,clamp,rand,pick,plus,minus,mul,interp,unit,crossP,UP,group,ring,link,tint,tag,zone,uv,grain,grid,quad,tri,box,block,plane,panel,tube,cyl,profile,rod,sphere,disk,ellipsoid,coil,poly,halo,lamp} from './geom.mjs'
import {arc,archPt,archRise,archBand,archWall,tympanum,mould,scallop,frame,windowArch,column,baluster,parapet,railing,cruciform,lintel,barrel,groin,cornice} from './arch.mjs'

import {cast} from './greekLights.mjs'
import {mat} from './geom.mjs'
mat('bondsAsh',0xd4bea0,'grain',1.394,{variation:.724,matte:.563})
mat('bondsFace',0xd5c6b3,'burn',1.599,{variation:.693,matte:.591})
mat('bondsWalls',0xbca992,'smut',1.923,{variation:.879,matte:.648})
mat('bondsRose',0x9a5638,'marble',.403,{variation:.963,metal:.108})
mat('bondsStep',0xd7ab7b,'marble',.835,{variation:.777,metal:.117})
mat('bondsPale',0xe8d8c3,'marble',.721,{variation:.474,metal:.067})
mat('bondsPoros',0xd8c5ae,'chipping',.716,{variation:.815,matte:.593})
mat('bondsDeep',0x856651,'grain',.727,{variation:.431,metal:.091})
mat('bondsWax',0xffeec3,'plain',1,{glow:3.084,bake:2})
const pale='bondsPale',ash='bondsAsh',vein='bondsFace'
export function capital(x,y,z,r=.057,m=pale,detail=0){
 group(x,y,z,0,()=>{
   let h=r*2.76
   // Two tiers of leaves and a pair of short volutes at each corner.
   let p=[[0,.98],[.056,1.05],[.105,.991],[.352,1.11],[.584,1.334],[.881,1.525],[.94,1.591],[1.017,1.65]]
   cast(m,p.map(([t,w])=>[h*t,w*r]),16,1,.039,8)
   box(m,0,h*.954,0,3.21*r,.162*h,3.21*r,'T')
   box(m,0,h*1.03,0,3.419*r,.076*h,3.419*r,'T')
   for(let i=0;i<(detail?8:6);i++){
     let a=i*tau/(detail?8:6)
     group(0,.109*h,0,a,()=>{
        let p=t=>r*(.79+.793*t-.131*t*t+.224*sin(t*4.49))
        grid(m,detail?6:4,5,(s,t)=>{
           let v=2*s-1,k=sin(PI*t),f=r*(.174+.357*k)
           let X=f*v,Y=h*(.598*t-.151*v*v*(1-k))
           let Z=p(t)+r*(.167+.269*k-.259*v*v+.175*t**6-.067*cos(v*8))
           return [[X,Y,Z],unit([.486*v-.19*sin(v*8),-.26+.814*t**4,1]),s*.082,t*.084]
        })
     })
   }
   for(let d of [-1,1]){
     let path=[]
     for(let i=0;i<=12;i++){
       let a=i*.479+2.59,e=.521-i*.035
       path.push([d*(1.071+cos(a)*e)*r,h*(.757+sin(a)*e*.344),r*1.575])
     }
     let t=path[0]
     path.unshift([0,h*.602,1.389*r],[t[0]*.325,h*.731,1.459*r])
     if(detail)coil(m,path,r*.11,5)
     else rod(m,path[1],path[7],r*.14,5,r*.276,true)
     sphere(m,d*.99*r,h*.767,1.493*r,.251*r,7,5)
   }
 })
}
export function foot(x,y,z,top,r,m='bondsRose',detail=false,trim=pale){
 group(x,y,z,0,()=>{
   let h=top-y
   cast(trim,[[0,r*1.473],[.113*r,r*1.488],[.234*r,r*1.282],[.382*r,r*1.241],[.454*r,r*1.313],[.569*r,r*1.198],[.756*r,r]],18,true)
   let c=h-2.92*r
   tube(m,0,.619*r,0,r*.988,r*.879,c-.571*r,18)
   cyl(trim,0,c,0,r*1.082,.198*r,18)
   capital(0,c+.051*r,0,r,trim,detail)
 })
}
export function floret(x,y,z,r,m=pale,n=8){
 group(x,y,z,0,()=>{
  ellipsoid(m,0,0,.051*r,.286*r,.286*r,.346*r,7,5)
  for(let i=0;i<n;i++){
    let phi=tau*i/n
    grid(m,3,5,(s,t)=>{
       let X=r*(2*s-1)*sin(t*PI)*.217,Y=r*(.173+.762*t),Z=.28*r*(1-(2*s-1)**2)*sin(.49+t*PI*.821)
       return [[cos(phi)*X+sin(phi)*Y,cos(phi)*Y-sin(phi)*X,Z],unit([(2*s-1)*cos(phi),-(2*s-1)*sin(phi),1]),X,Y]
    })
  }
 })
}
// Each vault is laid in staggered courses over a continuous inner shell.
// Its angle in plan is supplied by the calling group.
export function dressedVault(x,s,z,r,L,rise,{n=18,width=.517,ms=[ash,vein,'ntLight',vein],ir=.008,joint=.009,m='bondsWalls',offset=.022,step=.17}={}){
 barrel(m,x,s,z,r+.009,L+step*.07,n*2,rise+.009)
 let z0=z-L/2,z1=z+L/2
 for(let i=0;i<n;i++){
   let A=PI*i/n,B=PI*(i+1)/n
   let w=rand(width*.79,width*1.24)*(i%2?1:.58)
   for(let u=z0;u<z1-.005;){
     if(u+w+.34*width>z1)w=z1-u
     let a=A+joint/(r*2.51),b=B-joint/(r*2.51)
     let l=u+joint*.42,h=u+w-joint*.42,k=offset+rand(-ir,ir)
     let p=(f,zeta,d=k)=>[x+(r-d)*cos(f),s+(rise-d)*sin(f),zeta]
     let M=pick(ms)
     uv(rand(.01,3.),rand(.01,3.),()=>tint(rand(.931,1.061),()=>{
        grid(M,3,ceil(w/.31),(v,u)=>{
          let t=mix(a,b,v),zeta=mix(l,h,u)
          return [p(t,zeta,k+ir*sin(PI*u)*sin(PI*v)*.55),unit([-cos(t)*rise,-sin(t)*r,0]),t*r,zeta]
        },true)
        for(let f of [a,b]){
          let c=p(f,h),d=p(f,l),e=p(f,l,-.015),g=p(f,h,-.015)
          if(f===a)quad(M,d,c,g,e)
          else quad(M,c,d,e,g)
        }
        for(let f of [l,h]){
          let c=p(a,f),d=p(b,f),e=p(b,f,-.018),g=p(a,f,-.018)
          if(f===l)quad(M,c,d,e,g)
          else quad(M,d,c,g,e)
        }
     }))
     u+=w
     w=rand(.74*width,1.371*width)
   }
 }
}
export function spot(x,z,y=.017,r=.053,warm=[1,.715,.429],power=.121){
 cyl('iron',x,y-.014,z,r*1.117,.017,16)
 disk('bondsWax',x,y+.004,z,r*.831,20)
 halo(x,y+.031,z,r*2.109,warm,.344)
 if(power>0)lamp(x,y+.14,z,power,.238,warm)
}
