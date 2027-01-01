// Manual large-format CPU render. Share this preset between the browser
// and the offline plate builder so they use identical scene budgets.
export const printLevel=Object.freeze({
 mode:'cpu',strips:true,long:3840,pixels:11059200,tilePixels:1250000,count:16,side:1024,
 budget:460000,extra:385000,packets:3,lights:72,texels:12800000,normals:true,skySize:2048
})
