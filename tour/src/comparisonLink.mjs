// Encode image-space coordinates, independent of visitor screen size.
// A copied comparison never changes the tour, prior position or lighting.
export function comparisonSettings(args){
 const take=(name,min,max,initial)=>{
   const value=args.get(name)
   if(!value||args.getAll(name).length!==1||!/^\d{1,3}(?:\.\d{1,5})?$/.test(value))return initial
   const n=Number(value)
   return n>=min&&n<=max?n:initial
 }
 const zoom=take('zoom',1,5,1),bound=.5/zoom
 const x=take('x',0,1,.5),y=take('y',0,1,.5)
 const clamp=v=>Math.min(1-bound,Math.max(bound,v))
 return {split:Math.round(take('split',0,100,50)),zoom,x:clamp(x),y:clamp(y)}
}
export function comparisonFragment(id,settings){
 const args=new URLSearchParams()
 const {split,zoom,x,y}=settings
 if(split!==50)args.set('split',String(split))
 if(zoom>1.0001){
    const num=v=>String(Number(v.toFixed(5)))
    args.set('zoom',num(zoom))
    args.set('x',num(x))
    args.set('y',num(y))
 }
 return '#threert-'+id+(args.toString()?'?'+args:'')
}
