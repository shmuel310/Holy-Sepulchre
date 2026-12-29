// Local horizontal axes follow the supports in Gibson and Taylor fig. 3.
// Shaft estimates from Moshe Caine’s point cloud, Zenodo 10308131 (CC BY 4.0).
// The two eastern shafts are partly hidden behind the chancel screen.
import {onPlan} from './belowFrame.mjs'
import {helenaX,helenaZ} from './ambulatoryFrame.mjs'
export function reg(u,v){
 let [x,z]=onPlan(u,v)
 return [x-helenaX,z-helenaZ]
}
export const rows=[
 [[-2.921,-2.825,.286,2.627,3.899],[-2.947,2.833,.308,2.696,3.91]],
 [[2.991,-2.877,.309,2.494,3.926],[2.965,2.834,.30,2.489,3.905]]
]
export const westX=-7.031,northZ=-6.772,southZ=6.523
export const drumX=-.034,drumZ=-.012,drumR=2.367,drumBase=7.739,drumSpring=10.631,drumHeight=2.41
export const westEdge=-3.344,eastEdge=2.256
export const altarAxis=.085,littleAxis=-5.091

// Four bearing lines around the crossing (south, east, north, west).
export const arches={inner:[2.396,2.459,2.421,2.39],
  outer:[3.319,3.433,3.381,3.351],top:[6.926,6.835,6.859,6.956],H:3.937}
export const xLines=[-6.807,drumX-arches.outer[3],drumX-arches.inner[3],
                                  drumX+arches.inner[1],drumX+arches.outer[1],6.648]
export const zLines=[-6.829,drumZ-arches.outer[2],drumZ-arches.inner[2],
                                  drumZ+arches.inner[0],drumZ+arches.outer[0],6.589]
// Tops at the east and west ends also follow the longitudinal section.
export const xCrown=[6.526,6.47]
export const zCrown=[6.413,6.347]

