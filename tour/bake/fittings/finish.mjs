// The gallery and tour have different environments. Use the church's cup
// shader for round glass, with the sampled height of its oil surface and
// a separate point reflection for the lit vigil. Metals pick up a strong
// amber cast from the lighting map. The palette is interpretive, not
// recovered reflectance or a measured property of the silver.
export function finish(materials){
 const get=k=>materials['lampStudy_'+k]
 function colour(key,r,g,b){
   get(key).rgb=[r,g,b].map(c=>c/255)
 }
 colour('gold',191,152,95)
 colour('rim',225,190,127)
 colour('silver',183,189,199)
 colour('white',220,227,231)
 colour('links',169,177,188)
 for(const k of ['silver','white','links']){
   const mat=get(k)
   mat.variation=.55
   mat.matte=.21
 }
 for(const k of ['glass','ruby']){
   Object.assign(get(k),{cup:true,metal:.23,variation:.14,matte:.145})
 }
 colour('glass',63,11,22)
 colour('ruby',124,4,23)
 get('ruby').glow=.23
}
export function cupHeight(key,y,t,candle){
 // The lit cup shader reads V as the relative height of the wick.
 return key==='lampStudy_ruby'?Math.max(.02,Math.min(.99,.718+(y-candle[1])/.055)):t
}
