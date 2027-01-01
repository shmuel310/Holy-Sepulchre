// A second segment at the first hit of a reflected or diffuse ray.
// This shares the static ThreeRT hierarchy, materials and per-vertex field.
// Keep the first, direct solution as the guide for the spatial resolve.
static V secondary(const Surface& z,Hit hit,V previous,V original,U seed){
 if(z.glass||z.flags&64u||z.field||hit.t>63.f)return original;
 Pair r=sobol(seed^0x512b7bcbu);
 V next,weight;
 // Transport through a polished second surface is predominantly specular.
 // Use a separate, decorrelated hemisphere sample for a matte stone surface.
 if(z.metal>.59f){
   V half=vndf(-previous,Basis(z.n),max(.024f,z.rough*z.rough),r);
   next=reflect(previous,half);
   weight=schlick(mix(V(.033f),min(z.base,.97f),z.metal),1,clip(-dot(previous,half)));
 }else{
   Pair d=circle(r.y)*sqrt(r.x);
   next=Basis(z.n).world({d.x,d.y,sqrt(1-r.x)});
   weight=min(z.base,.95f)*(1-z.metal);
 }
 if(dot(z.ng,next)<.002f||dot(weight,weight)<.0001f)return original;
 V start=z.p+z.ng*max(.00016f,hit.t*.000009f);
 Hit last=trace(start,next,115.f,hit.tri);
 V incident;
 float share;
 if(last.tri==none){
   if(z.metal>.59f&&P.atlas)incident=indirect(z,next);
   else if(P.sky)incident=sky(next)*(P.walk>.05f?.093f:.536f);
   else return original;
   share=.228f;
 }else{
   Surface t=describe(last,start,next);
   if(t.flags&64u||t.glass)return original;
   V direct=t.light*.472f+P.solar*t.sun*max(0,dot(t.n,P.sun));
   incident=t.base*(direct+t.glow)+t.spark;
   share=mix(.535f,.203f,smooth(.18f,7.6f,last.t));
 }
 // The irradiance field contains indirect illumination. Replace a fraction
 // of that estimate with the sampled colour, leaving sunlight and emission.
 V approx=z.base*z.light*.472f;
 V energy=weight*incident;
 float cap=.049f+1.67f*approx.high()+.42f*z.metal;
 V observed=energy*(cap/max(cap,energy.high()));
 return max(original+(observed-approx)*share,0);
}
// Reuse the diffuse segment to estimate short-range occlusion. Only the
// cached broad component is eligible. Preserve glints, flames and direct sun.
static float contact(float distance,float chance,V ambient){
 float near=1-smooth(.012f,.61f,distance);
 float scale=.71f+.29f*(1-smooth(.004f,.12f,distance));
 float black=smooth(.001f,.034f,ambient.high());
 return clip(.565f*near*scale*black/max(.53f,1-chance),0,.81f);
}
