// History uses a 48-byte stride. Keep each allocation comfortably below
// the default 128 MiB storage binding, even with a portrait 4K camera.
// Recompute the two adjacent rows required by the denoiser on both edges.
export function schedule(width,height,maxPixels=2460000){
 const capacity=Math.min(height,Math.floor(maxPixels/width))
 if(capacity<5)throw Error('Insufficient room for a row of the image')
 const core=capacity===height?height:capacity-4
 const step=Math.ceil(height/Math.ceil(height/core))
 const bands=[]
 for(let top=0;top<height;top+=step){
   const bottom=Math.min(top+step,height)
   const start=Math.max(0,top-2),end=Math.min(height,bottom+2)
   bands.push({top,bottom,start,end})
 }
 return bands
}
