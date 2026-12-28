// Shared local datum for registered images, geometry, and visitor paths.
// x to the right facing east, y from the choir paving, z towards the Rotunda.
// The transposition of the two Harvey ground plan plates is approximate.
export const royalX=32.67,choirY=.675,crossingX=21.1466,tribuneX=38.45
export const centreZ=11.617, centreX=-.014, spacing=.767
export const navelZ=centreZ+3*spacing,offerZ=16.014
export const inChoir=([x,y,z])=>[royalX-z,choirY+y,x]
export const pierLine=[.894,2.348,3.79,5.24]
