// St Vartan and the Armenian Martyrs. X east, z south on the paper,
// in metres. Shared by the renderer, section study and walking surface.
// Gibson & Taylor (1994), figs. 3 and 6. NW inside face at u 1455, v 2015
// on the 3300 px page with St Helena's centre at (965.1,2284.3).
// The printed 3 m scale on fig.6 measures 236 px on a 2300 px page.
// Retain the more detailed plan for the ship and ledges within the room.
// The modern pavement is estimated 20 cm above the tops of walls 2,3.
// Working 0.00 is tied to the raised slab near the tomb in that source.
export const vx=80.5104,vz=-1.28244,va=.013,vy=747.65-753.52
const {sin,cos}=Math,A=cos(va),B=sin(va)
export const datum=747.65
export const insideVartan=(x,z)=>[(x-vx)*A-(z-vz)*B,(x-vx)*B+(z-vz)*A]
export const onSite=(x,y,z)=>[vx+A*x+B*z,vy+y,vz-B*x+A*z]
export const terraceZ=x=>6.575-.145*x
export const angle=Math.atan(.145)
export const faceX=7.556,faceZ=terraceZ(faceX)
export const shipY=748.55-datum
export const shipPosition=d=>[faceX-.503*cos(angle)-d*sin(angle),shipY,faceZ+.503*sin(angle)-d*cos(angle)]
export const shipCentre=shipPosition(.019)
export const northEdge=z=>8.716+.055*z
export const trench=(x,z)=>x>77.51&&x<90.709&&z> -4.38&&z<5.437
// Contemporary fixtures are estimates from photographs, not measurements.
// This is a detached virtual visit. The two standing areas on bedrock
// remain separate from the level above and from the chapel of St Helena.
export const hatch=[.463,3.029,.077,1.119]
export const table={x:7.27,z:2.432,length:1.81,width:.923,height:1.068}
export function excavationFloor(X,Z,y){
 const [x,z]=insideVartan(X,Z)
 if(y<vy-.53){
   // Placed on the east and central quarry floors (Fig 6, spot heights).
   if(x>=7.677&&x<=8.132&&z>1.101&&z<3.781+.221*(x-7.7))return vy+(743.72-datum)
   if(z>2.023&&z<3.067&&x>2.807+z*.233&&x<3.468+z*.212)return vy+(743.75-datum)
   return null
 }
 if(x<.841||x>8.241||z<.487||z>terraceZ(x)-.494)return null
 if(z<2.36&&x<2.059||x<.685+.066*z||z<1.501&&x<3.44)return null
 if(x>6.314&&z>1.085&&z<3.742)return null
 if(z<1.117&&x>6.303||z>4.921&&x>5.379)return null
 if(z<1.328&&x<4.52&&x>3.043)return null
 if(x<1.654&&z>4.96)return null
 return vy+.002
}
