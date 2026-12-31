// Static architectural stills. ThreeRT's MIT-licensed WGSL routines and
// the near/far visit from trace_units are inserted by shaders.js.
// One binned SAH tree, one camera, no animation, no per-frame rebuild.
const INF: f32=1e28;
const PI: f32=3.14159265359;
const INVALID: u32=0xffffffffu;
struct Frame {
 eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, // tan(fov) included
 dims:vec4u,       // width, height, sample, lamp count
 sun:vec4f, solar:vec4f, environment:vec4f, // sky radiance
 art:vec4f,       // exposure, walk, section, mood
 sky:vec4u,       // environment address, width, tile row, tile height
 distance:vec4f,  // haze start, length, brightness, near
 extra:vec4u      // atlas, glare tiles, overlay flag and first resident row
}
struct Node { bmin:vec3f, left_or_first:u32, bmax:vec3f, count:u32 }
struct Vertex { normal:u32, material:u32, tex:vec2f, value:f32, irradiance:u32, site:u32, field:u32 }
struct Material { color:vec4f, values:vec4f, tex:vec4u, normalMap:vec4u }
struct Lamp { pos:vec4f, power:vec4f, axis:vec4f }
struct Hit { t:f32, tri:u32, u:f32, v:f32 }
struct Sample { base:vec3f, depth:f32, delta:vec3f, guide:u32 }
struct History { base:vec3f, depth:f32, delta:vec3f, guide:u32, power:f32 }
fn exposure(p:vec3f)->f32 {
 var gain=P.art.x;
 if(P.art.y>.05&&P.art.z<.5){
    let x=p.x+.79;
    let inside=(1.-smoothstep(1.75,2.36,abs(p.z)))*(1.-smoothstep(4.01,5.21,p.y))*(1.-smoothstep(3.32,4.04,abs(x)));
    let portal=smoothstep(3.025,6.433,P.eye.x+.79)*(1.-smoothstep(2.73,4.14,x));
    let close=inside*mix(.212,.94,portal);
    let far=smoothstep(20.9,25.,P.eye.z)*(1.-smoothstep(13.,22.6,p.z))*(1.-smoothstep(4.4,6.8,p.y));
    gain*=mix(1.,.093,far)*(1.-close);
 }
 return gain;
}
struct Surface { p:vec3f, n:vec3f, ng:vec3f, base:vec3f, light:vec4f, rough:f32, metal:f32, glow:f32, glass:bool, spark:vec3f, site:u32, flags:u32, field:u32 }
@group(0) @binding(0) var<uniform> P:Frame;
@group(0) @binding(1) var<storage,read> nodes:array<Node>;
@group(0) @binding(2) var<storage,read> leaves:array<vec4f>;
@group(0) @binding(3) var<storage,read> verts:array<Vertex>;
@group(0) @binding(4) var<storage,read> mats:array<Material>;
@group(0) @binding(5) var<storage,read> pixels:array<u32>;
@group(0) @binding(6) var<storage,read> lamps:array<Lamp>;
@group(0) @binding(7) var<storage,read_write> history:array<History>;
@group(0) @binding(8) var<storage,read_write> rgba:array<u32>;

// ThreeRT libraries

fn unpackNormal(q:u32)->vec3f {
 let e=unpack2x16snorm(q);
 var n=vec3f(e,1.-abs(e.x)-abs(e.y));
 let t=max(-n.z,0.);
 n.x+=select(t,-t,n.x>=0.);
 n.y+=select(t,-t,n.y>=0.);
 return normalize(n);
}
fn incident(x:u32)->vec4f {
 let a=unpack4x8unorm(x);
 return vec4f(a.rgb*a.rgb*9.64469,a.w);
}
fn texel(s:vec4u,p:vec2i)->vec4f {
 let sz=vec2i(s.yz);
 let q=select(clamp(p,vec2i(0),sz-vec2i(1)),(p+sz)%sz,(s.w&1u)!=0u);
 return unpack4x8unorm(pixels[s.x+u32(q.x)+u32(q.y)*s.y]);
}
fn sample4(s:vec4u,uv:vec2f)->vec4f {
 if(s.x==0u){return vec4f(1.);}
 var p=vec2f(uv.x,1.-uv.y);
 p=select(clamp(p,vec2f(0.),vec2f(1.)),fract(p),(s.w&1u)!=0u);
 let q=p*vec2f(s.yz)-.5;
 let i=vec2i(floor(q));
 let t=fract(q);
 return mix(mix(texel(s,i),texel(s,i+vec2i(1,0)),t.x),
            mix(texel(s,i+vec2i(0,1)),texel(s,i+vec2i(1,1)),t.x),t.y);
}
fn background(rd:vec3f)->vec3f {
 if(P.sky.x==0u){return P.environment.xyz;}
 let uv=vec2f(atan2(rd.z,rd.x)*(.5/PI)+.5,asin(clamp(rd.y,-1.,1.))/PI+.5);
 let c=sample4(vec4u(P.sky.x,P.sky.y,P.sky.y/2u,0u),uv).rgb;
 return c*c*P.distance.z;
}
fn indexOf(ti:u32,k:u32)->u32 {return bitcast<u32>(leaves[ti*3u+k].w);}
fn covers(ti:u32,u:f32,v:f32,shadow:bool)->bool {
 let a=verts[indexOf(ti,0u)];
 let m=mats[a.material];
 if(shadow && (m.tex.w&4u)!=0u){return false;}
 if((m.tex.w&2u)==0u){return true;}
 let uv=a.tex*(1.-u-v)+verts[indexOf(ti,1u)].tex*u+verts[indexOf(ti,2u)].tex*v;
 return sample4(m.tex,uv).a>.34;
}
var<private> stack:array<u32,64>;
fn trace(ro:vec3f,rd:vec3f,tmax:f32,shadow:bool,skip:u32)->Hit {
 var hit=Hit(tmax,INVALID,0.,0.);
 let rinv=1./select(rd,vec3f(1e-20),abs(rd)<vec3f(1e-20));
 let off=0u;
 var node=0u;
 var sp=0u;
 // The builder checks children, finite boxes and depth in Wasm. The
 // additional loop bound protects against malformed uploads.
 for(var visit=0u;visit<65536u;visit++){
        let n=nodes[node];
// ThreeRT node visit
        } else {
          for(var j=0u;j<n.count;j++){
            let ti=n.left_or_first+j;
            if(ti==skip){continue;}
            let h=intersect_tri(ro,rd,ti,hit.t);
            if(h.x<hit.t && covers(ti,h.y,h.z,shadow)){
              hit=Hit(h.x,ti,h.y,h.z);
              if(shadow){return hit;}
            }
          }
        }
        if(sp==0u){break;}
        sp--;
        node=stack[sp];
 }
 return hit;
}
fn surface(h:Hit,ro:vec3f,rd:vec3f)->Surface {
 let a=verts[indexOf(h.tri,0u)];
 let b=verts[indexOf(h.tri,1u)];
 let c=verts[indexOf(h.tri,2u)];
 let m=mats[a.material];
 let w=1.-h.u-h.v;
 let pos=ro+rd*h.t;
 let e=leaves[h.tri*3u+1u].xyz;
 let f=leaves[h.tri*3u+2u].xyz;
 var ng=normalize(cross(e,f));
 if(dot(ng,rd)>0.){ng=-ng;}
 var n=unpackNormal(a.normal)*w+unpackNormal(b.normal)*h.u+unpackNormal(c.normal)*h.v;
 if(dot(n,n)<.001){n=ng;}
 n=normalize(n);
 if(dot(n,ng)<0.){n=-n;}
 if(dot(n,rd)>.005){n=ng;}
 let uv=a.tex*w+b.tex*h.u+c.tex*h.v;
 let tx=sample4(m.tex,uv).rgb;
 let aged=mix(vec3f(.86275),tx,m.values.w);
 let albedo=m.color.rgb*pow(max(aged,vec3f(.001)),vec3f(2.14))*(a.value*w+b.value*h.u+c.value*h.v);
 if(m.normalMap.x!=0u && m.values.z>.001){
    let d0=b.tex-a.tex;
    let d1=c.tex-a.tex;
    let det=d0.x*d1.y-d0.y*d1.x;
    let tg=(e*d1.y-f*d0.y)*sign(det);
    let t=tg-n*dot(tg,n);
    if(dot(t,t)>1e-16&&abs(det)>1e-11){
       let T=normalize(t);
       let B=cross(n,T)*sign(det);
       let detail=sample4(m.normalMap,uv).xyz*2.-1.;
       n=normalize(n+(.86*m.values.z)*(T*detail.x-B*detail.y));
    }
 }
 let ambient=incident(a.irradiance)*w+incident(b.irradiance)*h.u+incident(c.irradiance)*h.v;
 var strength=m.color.w;
 var pin=vec3f(0.);
 if((m.tex.w&24u)!=0u){
   let opal=(m.tex.w&8u)!=0u;
   let view=saturate(dot(-rd,n));
   let a=select(.71,.101-.073*(strength-.43),opal);
   let stripe=uv.y-a;
   let wick=exp(-stripe*stripe*select(32.,147.,opal));
   let rim=1.-view;
   pin=vec3f(1.,.478,.132)*strength*wick*pow(view,7.94)*select(1.12,2.225,opal)+
       vec3f(.083,.079,.061)*pow(rim,3.41);
   strength=(.21+strength*(.26+2.54*wick))*(.46+.68*view);
 }
 return Surface(pos,n,ng,albedo,ambient,m.values.y,m.values.x,strength,(m.tex.w&4u)!=0u,pin,a.site,m.tex.w,a.field);
}
// The tour has 28 ray-sampled environments, including the western chapels.
// Use one only for radiance outside the selected detail and as a low
// variance control for surfaces too glossy for the shortest render.
fn indirect(s:Surface,direction:vec3f)->vec3f {
 let key=s.site;
 let box=lamps[P.dims.w+key];
 let lo=box.power.xyz;
 let hi=box.axis.xyz;
 let p=s.p;
 var d=direction;
 if(all(p>lo)&&all(p<hi)){
   let t=(select(lo,hi,d>=vec3f(0.))-p)/(d+vec3f(.000004));
   let q=p+d*max(.022,min(t.x,min(t.y,t.z)));
   d=normalize(mix(d,normalize(q-box.pos.xyz),.89));
 }
 let uv=vec2f(fract(.5+atan2(d.x,d.z)*(.5/PI)),.5+asin(clamp(d.y,-1.,1.))/PI);
 let tile=vec2f(f32(key%4u),f32(6u-key/4u));
 let q=(tile*vec2f(512.,272.)+vec2f(16.)+uv*vec2f(480.,240.))/vec2f(2048.,1904.);
 let t=sample4(vec4u(P.extra.x,1024u,952u,0u),q).rgb;
 let energy=t*t;
 let c=min(vec3f(5.72),energy/max(vec3f(.063),1.-energy));
 if(P.art.w>.5){
   if(P.art.w>1.5){
     let local=clamp(s.light.g*1.6,0.,1.);
     return c*mix(vec3f(.148,.196,.32),vec3f(.88,.697,.515),local);
   }
   return c*vec3f(.93,.795,.71);
 }
 return c;
}
fn glows(id:vec2u,depth:f32)->vec3f {
 let index0=P.extra.y;
 if(index0==0u||depth<.0001){return vec3f(0.);}
 let k=index0+(P.dims.x+15u)/16u*(id.y/16u)+id.x/16u;
 let end=pixels[k+1u];
 var sum=vec3f(0.);
 for(var i=pixels[k];i<end;i++){
   let o=index0+pixels[index0+i];
   let dist=bitcast<f32>(pixels[o+3u]);
   if(depth+P.distance.w<dist){continue;}
   let pt=vec2f(bitcast<f32>(pixels[o]),bitcast<f32>(pixels[o+1u]));
   let diff=vec2f(id)-pt;
   let r=dot(diff,diff)*bitcast<f32>(pixels[o+2u]);
   if(r>=1.){continue;}
   let color=vec3f(bitcast<f32>(pixels[o+4u]),bitcast<f32>(pixels[o+5u]),bitcast<f32>(pixels[o+6u]));
   let spot=.71*exp(-76.*r)+.34*exp(-9.4*r)+.104*exp(-3.*r);
   sum+=color*spot*(1.-smoothstep(.75,1.,r));
 }
 return sum;
}
fn direct(s:Surface,v:vec3f,d:vec3f,energy:vec3f)->vec3f {
 let lit=max(dot(s.n,d),0.);
 if(lit<=0.){return vec3f(0.);}
 let h=normalize(v+d);
 let nh=clamp(dot(s.n,h),0.,1.);
 let vh=clamp(dot(v,h),0.,1.);
 let nv=clamp(dot(s.n,v),.001,1.);
 let a=clamp(s.rough*s.rough,.027,1.);
 let f0=mix(vec3f(.034),min(s.base,vec3f(1.)),s.metal);
 let f=f_schlick(f0,vec3f(1.),vh);
 let glossy=d_ggx(a*a,nh)*vis_smith_joint_approx(a*a,nv,lit)*PI;
 let matte=s.base*(1.-.81*s.metal)*(1.-f);
 return (matte+min(glossy*f,vec3f(4.)))*energy*lit;
}
// One emitter is chosen from the strongest local candidates at a hit.
// Shared full-model irradiance covers light from behind the camera.
struct Beam { dir:vec3f, energy:vec3f, reach:f32, size:f32 }
fn pick(s:Surface,seed:u32)->Beam {
 let p=s.p;
 var total=0.;
 var score=0.;
 var win=0u;
 var scale=0.;
 let r=sobol_pair(P.dims.z,seed^0x95414916u);
 var roll=hash_hp(seed+P.dims.z*1453u);
 for(var k=0u;k<P.dims.w;k++){
    let l=lamps[k];
    let d=l.pos.xyz-p;
    let dd=max(dot(d,d),1e-6);
    let f=dot(s.n,d)*inverseSqrt(dd);
    if(f< -.14){continue;}
    var influence=1./(dd+l.pos.w*l.pos.w+.003);
    if(l.power.w>=-1.){
       influence*=smoothstep(l.power.w,l.axis.w,-dot(d,l.axis.xyz)*inverseSqrt(dd));
    }
    let wt=max(.062,f)*influence*dot(l.power.rgb,vec3f(.413,.465,.122));
    if(wt<.0001){continue;}
    total+=wt;
    roll=hash_hp(roll);
    if(f32(roll)*2.32830644e-10*total<wt){win=k;score=wt;scale=influence;}
 }
 if(score<=0.){return Beam(s.n,vec3f(0.),0.,0.);}
 let light=lamps[win];
 let ldir=light.pos.xyz-p;
 let dist=length(ldir);
 let delta=basis(normalize(ldir))*vec3f(cos(2.*PI*r.x),sin(2.*PI*r.x),0.)*sqrt(r.y)*min(light.pos.w,dist*.35);
 let c=min(light.power.rgb*scale*total/score,vec3f(8.));
 return Beam(normalize(ldir+delta),c,length(ldir+delta),light.pos.w);
}
// Mirror-like vessels in the two short chambers exhibit bright, small
// images of the candles. Integrate a finite highlight in the reflection
// direction, without depending on a random path hitting a flame.
fn burnished(s:Surface,r:vec3f,nv:f32)->vec3f {
 let gloss=smoothstep(.45,.91,s.metal);
 let occ=clamp(dot(s.light.rgb,vec3f(.67,.726,.25)),.04,1.04);
 let a=indirect(s,r);
 let room=min(a*min(vec3f(2.27),a*1.573+.024),vec3f(2.01));
 var lampsSeen=vec3f(0.);
 for(var j=0u;j<min(42u,P.dims.w);j++){
   let l=lamps[j];
   let p=l.pos.xyz-s.p;
   let d2=dot(p,p);
   let radius=l.pos.w;
   if(d2>.012 && d2<8.1 && radius<.273 && l.power.w< -1.){
     let cosine=saturate(dot(p,r)*inverseSqrt(d2));
     if(cosine>.69){
       let excess=1.-cosine;
       let area=clamp(radius*radius/d2,.001,.051);
       let f=1./(.0055+.065*s.rough*s.rough+area);
       let profile=1./(1.+excess*f);
       let height=profile*profile;
       let center=height*height;
       let gleam=.124*height+.889*center+3.04*center*center*center;
       let weight=min(6.8,1./(.112+.52*d2));
       lampsSeen+=l.power.rgb*(gleam*weight);
     }
   }
 }
 let height=s.p.y;
 let warm=select(1.,1.18,P.art.w>1.5);
 let shine=select(.68,1.,height<2.19||s.site!=0u);
 let edge=pow(1.-nv,3.);
 return (gloss*shine)*mix(s.base,vec3f(1.),.148+.515*edge)*
   ((.216+.477*occ)*room+warm*min(lampsSeen,vec3f(4.3))*(.423+.668*occ));
}
fn tone(x_:vec3f)->vec3f {
 let x=max(x_-.002,vec3f(0.));
 let a=sqrt(clamp(x*(x*1.692+.067)/(x*(x*1.544+.78)+.155),vec3f(0.),vec3f(1.)));
 return min(vec3f(1.),a*(1.15-.15*a)+.009);
}
// Camera, direct shadows and one reflected or diffuse path segment.
// Irradiance at the termination point comes from the complete model.
fn path(q:vec2f,seed:u32)->Sample {
 let ray=normalize(P.forward.xyz+q.x*P.right.xyz+q.y*P.up.xyz);
 var ro=P.eye.xyz+ray*P.distance.w;
 let h=trace(ro,ray,1500.,false,INVALID);
 if(h.tri==INVALID){
   let env=background(ray);
   let rgb=select(pow(max(env*P.art.x,vec3f(0.)),vec3f(.48)),sqrt(max(env,vec3f(0.))),P.art.z>.5);
   return Sample(rgb,0.,vec3f(0.),0u);
 }
 let s=surface(h,ro,ray);
 // The cut face is an orthographic drawing convention rather than a
 // physical wall. Keep its hatch at the same world pitch as the tour.
 if((s.flags&64u)!=0u){
   let coord=select(s.p.z,s.p.y,(s.flags&128u)!=0u);
   let t=(s.p.x+.79*coord)*8.;
   let width=max(.0001,(h.t+P.distance.w)*length(P.up.xyz)*16./(f32(P.dims.y)*max(.19,abs(dot(ray,s.ng)))));
   let line=1.-smoothstep(.04-width*.5,.058+width*.5,abs(fract(t)-.5));
   let hatch=mix(line,.09,smoothstep(.35,1.23,width));
   let ink=vec3f(.371,.265,.20)+hatch*vec3f(.207,.173,.126);
   return Sample(ink,h.t,vec3f(0.),pack4x8unorm(vec4f(s.ng*.5+.5,0.)));
 }
 let view=-ray;
 let nv=clamp(dot(s.n,view),.001,1.);
 let edge=max(.00012,h.t*.000007);
 let origin=s.p+edge*s.ng;
 let cache=s.light.rgb*mix(.698,.465,P.art.y)*vec3f(.957,.969,1.04);
 let unlit=s.base*s.glow+s.spark;
 let noise=sobol_pair(P.dims.z,seed^0x31a84f41u);
 var sum=unlit+cache*s.base*(.833-.31*s.metal)*(1.-.83*smoothstep(.38,.785,s.metal));
 // Re-test low and high sun through the shadow-casting subset. The
 // complete bake suppresses false light from missing distant occluders.
 if(P.sun.w>0. && dot(s.n,P.sun.xyz)>-.02){
   let rad=sqrt(noise.x)*P.sun.w;
   let a=2.*PI*noise.y;
   let d=normalize(P.sun.xyz+basis(P.sun.xyz)*vec3f(cos(a)*rad,sin(a)*rad,0.));
   let shadow=trace(origin,d,284.,true,h.tri);
   let fine=select(0.,1.,shadow.tri==INVALID);
   let art=select(.108,.43,P.art.z>.5);
   let agreement=mix(s.light.a,fine,art);
   let factor=select(min(fine+.07,agreement),agreement,P.art.z>.5);
   sum+=direct(s,view,d,P.solar.xyz)*factor;
 }
 // Broad, weathered highlights on the lead roofs. A wide specular
 // lobe takes light from the upper hemisphere, with the remaining
 // directional response handled by the reflected ray below.
 if((s.flags&32u)!=0u){
   let r=reflect(ray,s.n);
   let sky=smoothstep(-.43,.631,r.y);
   let fres=pow(1.-min(1.,nv),4.);
   let cloud=mix(vec3f(.32,.284,.241),vec3f(.472,.589,.767),sky);
   let ratio=select(vec3f(1.),select(vec3f(.902,.747,.7),vec3f(.129,.163,.23),P.art.w>1.5),P.art.w>.5);
   let broad=cloud*ratio*mix(vec3f(.68),sqrt(s.base),.58);
   let spec=saturate(dot(normalize(view+P.sun.xyz),s.n));
   let glint=pow(spec,14.)*.134+pow(spec,59.)*.156;
   let white=vec3f(.967,.986,1.)*glint*s.light.a*select(1.,select(.62,0.,P.art.w>1.5),P.art.w>.5);
   sum=sum*(.742+.133*sky)+broad*(.353+.216*fres)+white;
 }
 let polished=P.extra.x!=0u && s.site<2u && s.metal>.45 && s.glow<.395 && s.p.y<4.6;
 if(polished){
   let sheen=burnished(s,reflect(ray,s.n),nv);
   let mask=smoothstep(.45,.914,s.metal);
   sum=sum*(1.-.533*mask)+sheen;
 }
 let ev=exposure(s.p);
 let guide=pack4x8unorm(vec4f(s.n*.5+.5,select(s.metal*(1.-s.rough*.5),1.,s.glass)));
 var mainLight=sum;
 if(P.dims.w>0u && (P.art.y>.05||P.art.w>1.5||P.art.z>.5)){
   let l=pick(s,seed);
   if(l.reach>.001 && dot(l.dir,s.n)>0.){
     let shadow=trace(origin,l.dir,max(.0001,l.reach-min(.1,.53*l.size)),true,h.tri);
     if(shadow.tri==INVALID){
       let weight=select(.026,.061,P.art.w>1.5);
       sum+=direct(s,view,l.dir,l.energy)*weight;
     }
   }
 }
 let br=sobol_pair(P.dims.z,seed^0x2641039bu);
 let seq=sobol_pair(P.dims.z,seed^0x59cbebbcu);
 let F0=mix(vec3f(.033),min(s.base,vec3f(.97)),s.metal);
 let skyF=f_schlick(F0,vec3f(.957),nv);
 let chance=clamp(.197+s.metal*.663+.32*skyF.r,.121,.96);
 let glossy=seq.y<chance||s.glass;
 var through=s.glass&&seq.x>fresnel_dielectric_thin(nv,1.493);
 var bounce:vec3f;
 var weight:vec3f;
 if(through){
    bounce=ray;
    weight=vec3f(.907,.94,.975);
    sum*=.083;
 }else if(glossy){
    let rough=select(s.rough,.093,s.glass);
    let alpha=max(.011,rough*rough);
    let halfDir=sample_vndf(view,basis(s.n),alpha,br.x,br.y);
    bounce=reflect(-view,halfDir);
    let cosL=dot(bounce,s.n);
    let cosH=clamp(dot(view,halfDir),0.,1.);
    var masking=0.;
    if(cosL>.0001){masking=(1.+lambda_ggx(alpha*alpha,nv))/(1.+lambda_ggx(alpha*alpha,nv)+lambda_ggx(alpha*alpha,cosL));}
    let F=f_schlick(F0,vec3f(1.),cosH);
    weight=select(F*(masking/chance),vec3f(.925),s.glass);
    if(s.glass){sum*=.082;}
 }else{
    let u=sqrt(br.x);
    bounce=basis(s.n)*vec3f(u*cos(2.*PI*br.y),u*sin(2.*PI*br.y),sqrt(1.-br.x));
    weight=.128*s.base*(1.-s.metal)/(1.-chance);
 }
 if((through||dot(s.ng,bounce)>.001)&&dot(weight,weight)>.00001){
    let o=select(origin,s.p-edge*s.ng,through);
    let h2=trace(o,bounce,750.,false,h.tri);
    var incoming=background(bounce);
    if(h2.tri!=INVALID){
      let z=surface(h2,o,bounce);
      let sun=z.light.a*max(dot(z.n,P.sun.xyz),0.)*P.solar.xyz;
      incoming=z.base*(z.light.rgb*.472+sun+z.glow)+z.spark;
    }else if(P.art.y>.2){
       let local=smoothstep(17.5,27.,s.p.z);
       let exterior=max(local,smoothstep(12.5,19.,s.p.y));
       let outside=select(exterior,1.,s.p.y>16.&&P.sky.x!=0u);
       incoming*=mix(select(.058,.018,P.art.w>1.5),.92,outside);
    }
    if(glossy&&P.extra.x!=0u){
       let radiance=indirect(s,bounce);
       let smoothMetal=smoothstep(.25,.83,s.metal);
       let lit=mix(.143,.282,smoothMetal);
       let portion=select(lit,.935,h2.tri==INVALID&&P.art.y>.1&&P.sky.x==0u);
       incoming=mix(incoming,radiance,portion);
       let tint=clamp(s.light.r+s.light.g,.052,1.33);
       incoming*=mix(1.,.185+.374*tint,smoothMetal);
       if(polished){incoming*=.61;}
    }
    let extra=weight*incoming;
    let floor=dot(mainLight,vec3f(.265,.62,.115));
    let limit=select((.026+1.084*floor)*(1.+2.446*s.metal)+.335*s.metal*s.metal,5.98,s.glass);
    sum+=extra*(limit/max(limit,max(max(extra.r,extra.g),extra.b)));
 }
 var all=tone(max(sum,vec3f(0.))*ev);
 var base=tone(max(mainLight,vec3f(0.))*ev);
 // The Old City ends at the edge of the mapping. Blend it into the
 // same panorama hit by rays that miss the skyline. Work in image
 // space to avoid a visible step between the two tone curves.
 if(P.art.z<.5 && P.sky.x!=0u){
   let dist=length(s.p.xz-vec2f(11.,7.));
   let hz=smoothstep(57.,211.,h.t);
   let eye=select(0.,.22*smoothstep(18.,111.,h.t),P.art.y>.05);
   var haze=max(eye,.064*hz);
   if(s.field>0u){
     let mist=.044+.394*smoothstep(37.,201.,dist)+.056*hz+.64*smoothstep(212.,348.,dist);
     haze=select(saturate(mist),mix(.406,.603,hz),s.field==2u);
     let fade=.055+.113*smoothstep(28.,151.,dist);
     let luma=vec3f(.299,.587,.114);
     all=mix(all,vec3f(dot(all,luma)),fade);
     base=mix(base,vec3f(dot(base,luma)),fade);
   }
   if(haze>.001){
     let backdrop=pow(max(background(ray)*P.art.x,vec3f(0.)),vec3f(.48));
     let air=select(vec3f(.817,.838,.889),select(vec3f(.958,.698,.517),vec3f(.173,.211,.318),P.art.w>1.5),P.art.w>.5);
     let mist=mix(air,backdrop,.37+.63*smoothstep(135.,284.,dist));
     all=mix(all,mist,haze);
     base=mix(base,mist,haze);
   }
 }
 let stable=select(base,all,s.glass);
 return Sample(stable,h.t,all-stable,guide);
}
@compute @workgroup_size(8,8,1)
fn main(@builtin(global_invocation_id) id:vec3u){
 if(id.x>=P.dims.x || id.y>=P.sky.w){return;}
 let yi=id.y+P.sky.z;
 if(yi>=P.dims.y){return;}
 let i=id.x+(yi-P.extra.w)*P.dims.x;
 // Keep the absolute pixel as the sequence seed across overlapping bands.
 let seed=hash_hp(id.x+yi*P.dims.x+1366179u);
 let jitter=select(sobol_pair(P.dims.z,seed),vec2f(.5),P.dims.z==0u);
 let uv=(vec2f(f32(id.x),f32(yi))+jitter)/vec2f(P.dims.xy);
 let v=path(uv*vec2f(2.,-2.)+vec2f(-1.,1.),seed);
 let prev=history[i];
 let a=1./(f32(P.dims.z)+1.);
 let refresh=P.dims.z==0u;
 history[i]=History(mix(prev.base,v.base,a),select(prev.depth,v.depth,refresh),
                    mix(prev.delta,v.delta,a),select(prev.guide,v.guide,refresh),
                    mix(prev.power,dot(v.delta,v.delta),a));
}
// Suppress stochastic variation in the *additional light* only. The
// directly lit, antialiased surface, including the lettering and stone
// grain, stays at native resolution. The geometry guide comes from the
// central sample. Keep sharp reflections on glass and polished metals.
@compute @workgroup_size(8,8,1)
fn resolve(@builtin(global_invocation_id) id:vec3u){
 if(id.x>=P.dims.x || id.y>=P.sky.w){return;}
 let absolute=vec2u(id.x,id.y+P.sky.z);
 let i=id.x+(absolute.y-P.extra.w)*P.dims.x;
 let cur=history[i];
 let guide=unpack4x8unorm(cur.guide);
 let n=guide.rgb*2.-1.;
 let num=f32(P.dims.z)+1.;
 let fade=inverseSqrt(max(1.,num));
 let preserve=clamp(guide.a*1.25-.16,.014,.947);
 var weight=1.;
 var sum=cur.delta;
 var halo=vec3f(0.);
 if(cur.depth>0.){
    let pos=vec2i(absolute);
    let k=2.8*fade+.37;
    let slope=clamp(.066*cur.depth,.018,1.5);
    let adapt=sqrt(max(cur.power-dot(cur.delta,cur.delta),0.)/num);
    let range=.032+.19*fade+min(.1,adapt);
    for(var y=-2;y<=2;y++){
     for(var x=-2;x<=2;x++){
        let r2=f32(x*x+y*y);
        if(r2>6.||r2<.5){continue;}
        let p=pos+vec2i(x,y);
        if(any(p<vec2i(0))||any(p>=vec2i(P.dims.xy))){continue;}
        let j=u32(p.x)+P.dims.x*(u32(p.y)-P.extra.w);
        let t=history[j];
        if(t.depth<=0.){continue;}
        let g=unpack4x8unorm(t.guide);
        let ng=clamp(dot(n,g.rgb*2.-1.)*1.22-.22,0.,1.);
        let w=ng*ng;
        let d=(t.depth-cur.depth)/slope;
        let diff=t.base-cur.base;
        let color=dot(diff,diff);
        let q=t.delta-cur.delta;
        let S=dot(q,q)/(range*range);
        let a=w*w/(1.+r2*.66/k+3.73*color+d*d+.65*S);
        weight+=a;sum+=a*t.delta;
        let glare=clamp((dot(t.base,vec3f(.38,.51,.11))-.9)*10.,0.,1.);
        halo+=t.base*glare*glare/(.38+r2);
     }
    }
 }
 let clean=mix(sum/weight,cur.delta,preserve+.043*(1.-preserve));
 let v=cur.base+clean;
 let bloom=halo*.014*(1.-v)+glows(absolute,cur.depth);
 let opaque=select(1.,0.,P.extra.z!=0u&&cur.depth==0.&&(P.art.z>.5||P.sky.x==0u));
 rgba[id.x+id.y*P.dims.x]=pack4x8unorm(vec4f(clamp(v+bloom,vec3f(0.),vec3f(1.)),opaque));
}
