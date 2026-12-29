// Lateral centres of the Rotunda supports on Plate I of W. Harvey (1935).
// The scan was rendered at 356 dpi. Plate I is split over PDF pp. 204–205.
// The scale from -1 through 15 m spans roughly 566 px. The circle fit uses
// the 16 outlined masonry cores. Varying line weights and sheet rotation
// introduce several cm of uncertainty. This is a historical drawing datum.
// Double shafts 1 & 12 (Coüasnon, Pl. XI) locate the ends of the modern
// arcade. Their exact offsets from #2 & #11 are approximate.
export const supportPlan=[
 [1428,1011,2],[1337.3,940.7,3],[1219.5,896.5,0],[1086.5,897,0],
 [971.8,940.3,4],[881.3,1009.8,5],[811.2,1102.1,6],[767,1214.3,0],
 [764.5,1347.5,0],[807.6,1462.2,7],[877.5,1556,8],[969.5,1631,9],
 [1088.3,1674.1,0],[1216.8,1667.7,0],[1329.2,1625.1,10],[1427.3,1559.8,11]
]
export const pillarStep={ppm:35.35,x:1152.06,z:1283.97}
export const ringStations=supportPlan.map(([u,v,index],i)=>{
 let x=(u-pillarStep.x)/pillarStep.ppm,z=(v-pillarStep.z)/pillarStep.ppm
 return {x,z,i,index,a:Math.atan2(x,z)+(i>2?2*Math.PI:0),r:Math.hypot(x,z)}
})
// Top of the reconstructed south-east gallery paving.
export const galleryFloor=9.038
export const galleryBays=ringStations.slice(13).map(({a})=>a-2*Math.PI).concat(Math.PI/2-.469)
// Coüasnon pp. 28–31 and Pl. XIX. Diameters in metres at the base,
// above it and at the upper end. Shafts 2 and 3 were measured when
// freed from later encasements. Remaining profiles are inferred.
export const shafts={
 2:{length:3.600,diameters:[1.106,1.030,1.093]},
 3:{length:3.545,diameters:[1.170,1.125,1.110]}
}
