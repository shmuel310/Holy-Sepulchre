// Local frame of the three Greek chapels. All values in metres.
// The parvis face was fitted independently of the older plans. Local
// north is opposite v. East, towards the apses, is positive u.
// Vincent & Abel fig. 93 and Harvey plate I both show the offset in the
// wall on the north and a change of axis under the tower. The recovered
// screens are tied to the width of each room. Absolute levels, exact
// position of the doorway hinges and all covered surfaces are inferred.
export const wingYaw=-.048,divergence=2.1666667*Math.PI/180
const C=Math.cos(wingYaw),S=Math.sin(wingYaw)
export const churchXZ=(u,v)=>[C*u+S*v,-S*u+C*v]
export const chapelUV=(x,z)=>[C*x-S*z,S*x+C*z]
export const churchXYZ=([u,y,v])=>[C*u+S*v,y,-S*u+C*v]
export const bapt={u:8.525,v:35.638,west:3.95,east:13.10,n:31.038,s:40.238,y:.094}
export const james={u:8.525,v:44.555,west:3.925,east:13.125,n:41.74,s:47.37,y:.103}
export const forty={u:9.482,v:26.61,w:5.50,d:6.88,y:.136}
const ca=Math.cos(divergence),sa=Math.sin(divergence)
export const fromForty=(u,v)=>[forty.u+ca*u+sa*v,forty.v+ca*v-sa*u]
export const intoForty=(u,v)=>[ca*(u-forty.u)-sa*(v-forty.v),ca*(v-forty.v)+sa*(u-forty.u)]
export const gateV=31.97,gateU=14.573,wellU=6.339,wellV=bapt.v
export const jamesDoor=7.046,fortyDoor=8.914
// Limits for carving the interiors out of the existing closed blocks.
// Keep these inside the thickness of the historic walls. The two little
// east chapels have their own recesses. One shaft continues above the
// west aisle of the baptistery all the way up through the old roof slab.
export const greekHollows=[
 [3.809,.043,30.971,13.309,7.929,40.33],
 [1.939,.052,33.127,4.431,3.895,38.037],
 [4.997,7.161,33.198,8.561,12.096,38.074],
 [12.949,.075,33.94,14.684,7.488,37.392],
 [14.572,.075,34.018,15.993,7.191,37.274],
 [12.711,.019,31.196,14.987,3.312,32.888],
 [13.287,.916,38.453,13.818,2.657,39.675],
 [3.816,.05,41.708,13.218,10.46,47.451],
 [12.916,.062,42.835,15.932,7.395,46.37],
 [13.13,8.07,43.967,14.031,9.974,45.142],
 [2.277,.061,42.529,4.052,4.346,46.988],
 [-2.39,.061,35.535,2.487,4.531,47.279],
 [3.989,.051,40.191,13.11,3.153,41.813],
 [5.871,.108,47.189,7.986,2.357,47.733],
 [9.436,.108,47.276,13.054,2.387,47.693],
 [8.015,4.261,47.289,9.196,6.584,47.703],
 [10.583,4.248,47.289,11.75,6.563,47.695],
 [5.983,.076,23.012,12.583,7.586,30.239],
 [11.955,.083,24.817,14.951,5.143,28.273],
 [8.173,.059,29.867,9.718,3.194,31.266]
]
export const greekCutNear=(x,y,z,X,Y,Z)=>x<15.62&&X> -5.17&&y<12.1&&Y>.015&&z<49.14&&Z>23.18
// Adjust the axis frame of polygon positions. Normals, texture
// coordinates and all interpolated attributes stay in world space.
export function cutGreek(poly,boxes,dim,emit,cutAway){
 const last=dim-1
 const rotate=(p,f)=>{const t=p.slice();[t[0],t[last]]=f(p[0],p[last]);return t}
 cutAway(poly.map(p=>rotate(p,chapelUV)),boxes,dim,(p,q,r)=>emit(rotate(p,churchXZ),rotate(q,churchXZ),rotate(r,churchXZ)))
}
