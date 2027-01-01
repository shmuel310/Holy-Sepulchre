// Second segment for the compact ThreeRT renderer. Mirrors transport.h.
fn secondary(z:Surface,hit:Hit,previous:vec3f,original:vec3f,seed:u32)->vec3f {
 if(z.glass||(z.flags&64u)!=0u||z.field!=0u||hit.t>63.){return original;}
 let r=sobol_pair(P.dims.z,seed^0x512b7bcbu);
 var outgoing:vec3f;
 var attenuation:vec3f;
 if(z.metal>.59){
   let h=sample_vndf(-previous,basis(z.n),max(.024,z.rough*z.rough),r.x,r.y);
   outgoing=reflect(previous,h);
   let f0=mix(vec3f(.033),min(z.base,vec3f(.97)),z.metal);
   attenuation=f_schlick(f0,vec3f(1.),saturate(-dot(previous,h)));
 }else{
   let rad=sqrt(r.x);
   outgoing=basis(z.n)*vec3f(rad*cos(2.*PI*r.y),rad*sin(2.*PI*r.y),sqrt(1.-r.x));
   attenuation=min(z.base,vec3f(.95))*(1.-z.metal);
 }
 if(dot(z.ng,outgoing)<.002||dot(attenuation,attenuation)<.0001){return original;}
 let start=z.p+z.ng*max(.00016,hit.t*.000009);
 let last=trace(start,outgoing,115.,false,hit.tri);
 var incident:vec3f;
 var share:f32;
 if(last.tri==INVALID){
   if(z.metal>.59&&P.extra.x!=0u){incident=indirect(z,outgoing);}
   else if(P.sky.x!=0u){incident=background(outgoing)*select(.536,.093,P.art.y>.05);}
   else{return original;}
   share=.228;
 }else{
   let t=surface(last,start,outgoing);
   if((t.flags&64u)!=0u||t.glass){return original;}
   let lit=t.light.rgb*.472+P.solar.xyz*t.light.a*max(0.,dot(t.n,P.sun.xyz));
   incident=t.base*(lit+t.glow)+t.spark;
   share=mix(.535,.203,smoothstep(.18,7.6,last.t));
 }
 let approx=z.base*z.light.rgb*.472;
 let energy=attenuation*incident;
 let bound=.049+1.67*max(max(approx.r,approx.g),approx.b)+.42*z.metal;
 let observed=energy*(bound/max(bound,max(max(energy.r,energy.g),energy.b)));
 return max(original+(observed-approx)*share,vec3f(0.));
}
fn contact(d:f32,chance:f32,ambient:vec3f)->f32 {
 let near=1.-smoothstep(.012,.61,d);
 let scale=.71+.29*(1.-smoothstep(.004,.12,d));
 let black=smoothstep(.001,.034,max(max(ambient.r,ambient.g),ambient.b));
 return clamp(.565*near*scale*black/max(.53,1.-chance),0.,.81);
}
