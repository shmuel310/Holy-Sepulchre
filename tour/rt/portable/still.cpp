// ThreeRT for the portable light study, built as a standalone wasm32 module.
// Local adaptation of Meshy LLC's ThreeRT (2026, MIT), see ../THIRD-PARTY-RT.txt.
// Port of the tour's compact.wgsl. Layout is shared with ray/packing.js.
// No libc, GPU or thread primitives. The caller renders small groups of rows.
using U=unsigned;
using I=int;
constexpr float pi=3.141592654f, inf=1e28f;
constexpr U none=~0u;
static float min(float a,float b){return a<b?a:b;}
static float max(float a,float b){return a>b?a:b;}
static float abs(float a){return __builtin_fabsf(a);}
static float sqrt(float a){return __builtin_sqrtf(a);}
static float fract(float a){return a-__builtin_floorf(a);}
static float clip(float a,float lo=0,float hi=1){return min(hi,max(lo,a));}
static float smooth(float a,float b,float x){
 float t=clip((x-a)/(b-a));
 return t*t*(3-2*t);
}
static float mix(float a,float b,float t){return a+(b-a)*t;}
static float sq(float a){return a*a;}
static float fifth(float a){return sq(sq(a))*a;}
extern "C" {
 float powf(float,float);
 float atan2f(float,float);
 float asinf(float);
 float expf(float);
}
struct Pair {
 float x,y;
 Pair operator*(float a)const{return {x*a,y*a};}
 Pair operator+(Pair a)const{return {x+a.x,y+a.y};}
 Pair operator-(Pair a)const{return {x-a.x,y-a.y};}
};
struct V {
 float x,y,z;
 V()=default;
 constexpr V(float a):x(a),y(a),z(a){}
 constexpr V(float x,float y,float z):x(x),y(y),z(z){}
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
 V operator/(V a)const{return {x/a.x,y/a.y,z/a.z};}
 V& operator+=(V b){return *this=*this+b;}
 V& operator*=(V b){return *this=*this*b;}
 float high()const{return max(max(x,y),z);}
 float low()const{return min(min(x,y),z);}
};
static V operator*(float a,V b){return b*a;}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static float length(V a){return sqrt(dot(a,a));}
static V norm(V a){return a*(1/sqrt(max(1.e-28f,dot(a,a))));}
static V reflect(V d,V n){return d-n*(2*dot(d,n));}
static V mix(V a,V b,float t){return a+(b-a)*t;}
static V min(V a,float b){return {min(a.x,b),min(a.y,b),min(a.z,b)};}
static V max(V a,float b){return {max(a.x,b),max(a.y,b),max(a.z,b)};}
static V sqrt(V a){return {sqrt(a.x),sqrt(a.y),sqrt(a.z)};}
static V pow(V a,float b){return {powf(a.x,b),powf(a.y,b),powf(a.z,b)};}
static V select(V lo,V hi,V d){return {d.x<0?lo.x:hi.x,d.y<0?lo.y:hi.y,d.z<0?lo.z:hi.z};}
static float unit(U a){return (a&255u)*(1.f/255);}
static V rgb(U a){return {unit(a),unit(a>>8),unit(a>>16)};}
static U u8(float x){return U(255.f*clip(x)+.5f);}
static U pack(V a,float b){return u8(a.x)|(u8(a.y)<<8)|(u8(a.z)<<16)|(u8(b)<<24);}
struct Quad {V v;float w;};
static Quad mix(Quad a,Quad b,float t){return {mix(a.v,b.v,t),mix(a.w,b.w,t)};}
struct Frame {
 V eye; float p0;
 V right; float p1;
 V up; float p2;
 V forward; float p3;
 U w,h,sample,nlights;
 V sun; float radius;
 V solar; float p4;
 V environment; float p5;
 float exposure,walk,section,mood;
 U sky,skySize,start,rows;
 float fog,limit,brightness,near;
 U atlas,tiles,overlay,offset;
};
struct Node {V lo;U first;V hi;U count;};
struct Tri {V a;U ia;V e;U ib;V f;U ic;};
struct Vertex {U normal,material;Pair tex;float value;U irradiance,site,field;};
struct Tex {U id,w,h,flags;};
struct Material {V color;float glow;float metal,rough,relief,grain;Tex tex,normal;};
struct Lamp {V p;float radius;V power;float outer;V axis;float inner;};
struct Hit {float t;U tri;float u,v;};
struct Sample {V base;float depth;V delta;U guide;};
struct History {V base;float depth;V delta;U guide;float power;};
static_assert(sizeof(Frame)==192 && sizeof(Node)==32 && sizeof(Tri)==48 && sizeof(Vertex)==32);
static_assert(sizeof(Lamp)==48 && sizeof(Material)==64 && sizeof(History)==36);
static Frame* lens;
static const Node* nodes;
static const Tri* tris;
static const Vertex* verts;
static const Material* mats;
static const U* pixels;
static const Lamp* lamps;
static History* history;
static U* rgba;
#define P (*lens)
extern "C" U prepare(Frame* f,const Node* n,const Tri* t,const Vertex* v,const Material* m,const U* tex,const Lamp* l,History* a,U* out){
 lens=f;nodes=n;tris=t;verts=v;mats=m;pixels=tex;lamps=l;history=a;rgba=out;
 return sizeof(History);
}

// ThreeRT's Owen-scrambled 2D Sobol sequence. SIMD is not required.
// See gpu/shaders/{sequence,sampling,brdf}.wgsl in the vendor directory.
static U owen(U n,U seed){
 n^=n*0x3d20adeau;
 n+=seed;n*=(seed>>16u)|1u;
 n^=n*0x05526c56u;
 n^=n*0x53a22864u;
 return n;
}
static U hash_hp(U i){
 i^=i>>16u;i*=0x21f0aaadu;i^=i>>15u;i*=0xd35a2d97u;i^=i>>15u;
 return i^0xe6fe3bebu;
}
static U rev(U x){return __builtin_bitreverse32(x);}
static Pair sobol(U seed){
 const U i=owen(rev(P.sample),seed^0xf8ade99au)&0xffff0000u;
 U u=rev(i);
 // The 16 direction numbers of Sobol dimension 1 are a binary
 // Pascal triangle. Apply its four stages to the full word.
 U v=u;
 v^=(v&0xaaaau)>>1;v^=(v&0xccccu)>>2;v^=(v&0xf0f0u)>>4;v^=v>>8;
 return {rev(owen(u,seed^0xe0aaaf76u))*(1.f/4294967808.f),
         rev(owen(v,seed^0x94964d4eu))*(1.f/4294967808.f)};
}
// Unit circle. Reduce to the first octant before the two polynomials.
static Pair circle(float u){
 float t=u*4.f;
 int i=int(t);t-=i;
 bool swap=t>.5f;
 t=(swap?1-t:t)*(pi*.5f);
 float q=t*t;
 float c=1+q*(-.5f+q*(.041666666667f+q*(-.00138888889f+q*(.000024801587f-q*.00000027557319f))));
 float s=t*(1+q*(-.1666666667f+q*(.00833333333f+q*(-.00019841270f+q*.00000275573192f))));
 float x=swap?s:c,y=swap?c:s;
 switch(i&3){
 case 1:return {-y,x};
 case 2:return {-x,-y};
 case 3:return {y,-x};
 default:return {x,y};
 }
}
struct Basis {
 V x,y,z;
 Basis(V n):z(n){
   float s=n.z<0?-1:1,a=-1/(s+n.z),b=n.x*n.y*a;
   x=V(1+s*n.x*n.x*a,s*b,-s*n.x);
   y=V(b,s+n.y*n.y*a,-n.y);
 }
 V local(V d)const{return {dot(x,d),dot(y,d),dot(z,d)};}
 V world(V d)const{return x*d.x+y*d.y+z*d.z;}
 V disk(Pair c)const{return x*c.x+y*c.y;}
};
static V vndf(V v,const Basis& b,float a,Pair u){
 V h=norm(b.local(v)*V(a,a,1));
 float len=h.x*h.x+h.y*h.y;
 V e=len>0?V(-h.y,h.x,0)*(1/sqrt(len)):V(1,0,0);
 V f=cross(h,e);
 Pair p=circle(u.y)*sqrt(u.x);
 p.y=mix(sqrt(max(0,1-p.x*p.x)),p.y,.5f+.5f*h.z);
 V m=e*p.x+f*p.y+h*sqrt(max(0,1-p.x*p.x-p.y*p.y));
 return b.world(norm(V(a*m.x,a*m.y,max(m.z,0))));
}
static float thin(float c){
 float g=sqrt(1.493f*1.493f-1+c*c);
 float f=.5f*sq((g-c)/(g+c))*(1+sq((c*(g+c)-1)/(c*(g-c)+1)));
 return 2*f/(1+f);
}
static float lambda(float a2,float c){return .5f*(sqrt(1+a2*(1-c*c)/max(c*c,1e-8f))-1);}
static V schlick(V f,V end,float t){return mix(f,end,fifth(1-t));}

// Fetch the same sRGB images and linear normal maps as the WebGPU path.
static Quad unpack(U k){return {rgb(k),unit(k>>24)};}
static Quad sample(const Tex& tex,Pair uv){
 if(!tex.id)return {1,1};
 bool repeat=tex.flags&1u;
 float u=uv.x,v=1-uv.y;
 u=(repeat?fract(u):clip(u))*tex.w-.5f;
 v=(repeat?fract(v):clip(v))*tex.h-.5f;
 int x=int(__builtin_floorf(u)),y=int(__builtin_floorf(v));
 float a=u-x,b=v-y;
 auto edge=[&](int i,int n){return i<0?(repeat?n-1:0):i>=n?(repeat?0:n-1):i;};
 int x0=edge(x,tex.w),y0=edge(y,tex.h),x1=edge(x+1,tex.w),y1=edge(y+1,tex.h);
 const U *p0=pixels+tex.id+tex.w*y0,*p1=pixels+tex.id+tex.w*y1;
 return mix(mix(unpack(p0[x0]),unpack(p0[x1]),a),mix(unpack(p1[x0]),unpack(p1[x1]),a),b);
}
static V sky(V d){
 if(!P.sky)return P.environment;
 Pair uv={atan2f(d.z,d.x)*(.5f/pi)+.5f,asinf(clip(d.y,-1,1))/pi+.5f};
 V s=sample({P.sky,P.skySize,P.skySize/2,0},uv).v;
 return s*s*P.brightness;
}
static bool covers(const Tri& t,float u,float v,bool shadow){
 const Vertex& a=verts[t.ia];
 const Tex& s=mats[a.material].tex;
 if(shadow&&(s.flags&4u))return false;
 if(!(s.flags&2u))return true;
 return sample(s,a.tex*(1-u-v)+verts[t.ib].tex*u+verts[t.ic].tex*v).w>.34f;
}
// Based on ThreeRT geometry_surface.wgsl and trace_units.wgsl.
// In a static scene all leaves refer to a single world-space triangle pool.
static float box(const Node& n,V o,V inv,float t){
 V a=(n.lo-o)*inv,b=(n.hi-o)*inv;
 float tn=max(max(min(a.x,b.x),min(a.y,b.y)),max(0,min(a.z,b.z)));
 float tf=min(min(max(a.x,b.x),max(a.y,b.y)),min(t,max(a.z,b.z)));
 return tn<=tf?tn:inf;
}
static float rcp(float x){return abs(x)<1e-20f?1e20f:1.f/x;}
template<bool shadow=false>
static Hit trace(V o,V d,float tmax,U skip){
 Hit h={tmax,none,0,0};
 V inv(rcp(d.x),rcp(d.y),rcp(d.z));
 struct Next {U node;float enter;};
 Next stack[64];
 U node=0,top=0;
 for(int visit=0;visit<65536;visit++){
   const Node& n=nodes[node];
   if(!n.count){
     U l=n.first,r=l+1;
     float lt=box(nodes[l],o,inv,h.t),rt=box(nodes[r],o,inv,h.t);
     if(lt!=inf||rt!=inf){
       bool left=lt<=rt;
       node=left?l:r;
       if(lt!=inf&&rt!=inf&&top<64)stack[top++]={left?r:l,left?rt:lt};
       continue;
     }
   }else for(U i=n.first;i<n.first+n.count;i++){
     if(i==skip)continue;
     const Tri& t=tris[i];
     V pv=cross(d,t.f);
     float det=dot(t.e,pv);
     if(abs(det)<1e-12f)continue;
     float inv=1.f/det;
     V tv=o-t.a;
     float u=dot(tv,pv)*inv;
     if(u<0||u>1)continue;
     V qv=cross(tv,t.e);
     float v=dot(d,qv)*inv;
     if(v<0||u+v>1)continue;
     float hit=dot(t.f,qv)*inv;
     if(hit<=0||hit>=h.t||!covers(t,u,v,shadow))continue;
     h=Hit{hit,i,u,v};
     if(shadow)return h;
   }
   while(top&&stack[top-1].enter>h.t)top--;
   if(!top)break;
   node=stack[--top].node;
 }
 return h;
}
struct Surface {
 V p,n,ng,base,light;
 float sun,rough,metal,glow;
 bool glass;
 V spark;
 U site,flags,field;
};
static V normal(U q){
 float x=clip(float(short(q))/32767,-1,1),y=clip(float(short(q>>16))/32767,-1,1);
 float z=1-abs(x)-abs(y),t=max(-z,0);
 return V(x+(x<0?t:-t),y+(y<0?t:-t),z);
}
static V irradiance(U x){V c=rgb(x);return c*c*9.64469f;}
static Surface describe(Hit h,V ro,V rd){
 const Tri& t=tris[h.tri];
 const Vertex& a=verts[t.ia];
 const Vertex& b=verts[t.ib];
 const Vertex& c=verts[t.ic];
 const Material& m=mats[a.material];
 float u=h.u,v=h.v,w=1-u-v;
 V p=ro+rd*h.t;
 V ng=norm(cross(t.e,t.f));
 if(dot(ng,rd)>0)ng=-ng;
 V n=norm(normal(a.normal))*w+norm(normal(b.normal))*u+norm(normal(c.normal))*v;
 n=dot(n,n)<.001f?ng:norm(n);
 if(dot(n,ng)<0)n=-n;
 if(dot(n,rd)>.005f)n=ng;
 Pair uv=a.tex*w+b.tex*u+c.tex*v;
 V aged=mix(V(.86275f),sample(m.tex,uv).v,m.grain);
 V base=m.color*pow(max(aged,.001f),2.14f)*(a.value*w+b.value*u+c.value*v);
 if(m.normal.id&&m.relief>.001f){
   Pair d=b.tex-a.tex,e=c.tex-a.tex;
   float det=d.x*e.y-d.y*e.x,sgn=det<0?-1:1;
   V g=(t.e*e.y-t.f*d.y)*sgn;
   g=g-n*dot(g,n);
   if(dot(g,g)>1e-16f&&abs(det)>1e-11f){
     V T=norm(g),B=cross(n,T)*sgn;
     V detail=sample(m.normal,uv).v*2-1;
     n=norm(n+(T*detail.x-B*detail.y)*(.86f*m.relief));
   }
 }
 V light=irradiance(a.irradiance)*w+irradiance(b.irradiance)*u+irradiance(c.irradiance)*v;
 float sun=unit(a.irradiance>>24)*w+unit(b.irradiance>>24)*u+unit(c.irradiance>>24)*v;
 float strength=m.glow;
 V pin=0;
 U flags=m.tex.flags;
 if(flags&24u){
   bool opal=flags&8u;
   float view=clip(dot(-rd,n));
   float stripe=uv.y-(opal?.101f-.073f*(strength-.43f):.71f);
   float wick=expf(-stripe*stripe*(opal?147.f:32.f));
   pin=V(1,.478f,.132f)*strength*wick*powf(view,7.94f)*(opal?2.225f:1.12f)+
       V(.083f,.079f,.061f)*powf(1-view,3.41f);
   strength=(.21f+strength*(.26f+2.54f*wick))*(.46f+.68f*view);
 }
 return {p,n,ng,base,light,sun,m.rough,m.metal,strength,bool(flags&4u),pin,a.site,flags,a.field};
}
static V indirect(const Surface& s,V d){
 U key=s.site;
 const Lamp& room=lamps[P.nlights+key];
 V lo=room.power,hi=room.axis;
 if((s.p-lo).low()>0&&(hi-s.p).low()>0){
   V t=(select(lo,hi,d)-s.p)/(d+.000004f);
   V q=s.p+d*max(.022f,t.low());
   d=norm(mix(d,norm(q-room.p),.89f));
 }
 float u=fract(.5f+atan2f(d.x,d.z)*(.5f/pi)),v=.5f+asinf(clip(d.y,-1,1))/pi;
 Pair uv={((key%4)*512.f+16+480*u)/2048,((6-key/4)*272.f+16+240*v)/1904};
 V e=sample({P.atlas,1024,952,0},uv).v;
 e*=e;
 V c=min(e/max(V(1)-e,.063f),5.72f);
 if(P.mood>1.5f)return c*mix(V(.148f,.196f,.32f),V(.88f,.697f,.515f),clip(s.light.y*1.6f));
 return P.mood>.5f?c*V(.93f,.795f,.71f):c;
}


static V direct(const Surface& s,V v,V d,V energy){
 float lit=max(dot(s.n,d),0);
 if(lit<=0)return 0;
 V h=norm(v+d);
 float nh=clip(dot(s.n,h)),vh=clip(dot(v,h)),nv=clip(dot(s.n,v),.001f,1);
 float a=clip(s.rough*s.rough,.027f,1);
 V f=schlick(mix(V(.034f),min(s.base,1),s.metal),1,vh);
 float fd=(nh*a*a-nh)*nh+1;
 float spec=a*a/max(fd*fd,1.e-14f)*.5f/max(mix(2*lit*nv,lit+nv,a),1.e-7f);
 V matte=s.base*(1-.81f*s.metal)*(V(1)-f);
 return (matte+min(f*spec,4))*energy*lit;
}
struct Beam {V dir,energy;float reach,size;};
static Beam pick(const Surface& s,U seed){
 float total=0,score=0,scale=0;
 U win=0,roll=hash_hp(seed+P.sample*1453);
 for(U k=0;k<P.nlights;k++){
   const Lamp& l=lamps[k];
   V d=l.p-s.p;
   float dd=max(dot(d,d),1.e-6f),inv=1.f/sqrt(dd),f=dot(s.n,d)*inv;
   if(f<-.14f)continue;
   float g=1/(dd+l.radius*l.radius+.003f);
   if(l.outer>=-1)g*=smooth(l.outer,l.inner,-dot(d,l.axis)*inv);
   float wt=max(.062f,f)*g*dot(l.power,{.413f,.465f,.122f});
   if(wt<.0001f)continue;
   total+=wt;
   roll=hash_hp(roll);
   if(float(roll)*2.32830644e-10f*total<wt){win=k;score=wt;scale=g;}
 }
 if(score<=0)return {s.n,0,0,0};
 const Lamp& l=lamps[win];
 Pair r=sobol(seed^0x95414916u);
 V dir=l.p-s.p;
 V delta=Basis(norm(dir)).disk(circle(r.x))*(sqrt(r.y)*min(l.radius,length(dir)*.35f));
 V c=min(l.power*scale*total/score,8);
 return {norm(dir+delta),c,length(dir+delta),l.radius};
}
static V burnished(const Surface& s,V r,float nv){
 float gloss=smooth(.45f,.91f,s.metal);
 float occ=clip(dot(s.light,{.67f,.726f,.25f}),.04f,1.04f);
 V a=indirect(s,r);
 V room=min(a*min(a*1.573f+.024f,2.27f),2.01f),seen=0;
 for(U j=0;j<P.nlights&&j<42;j++){
   const Lamp& l=lamps[j];
   V p=l.p-s.p;
   float d2=dot(p,p),radius=l.radius;
   if(d2>.012f&&d2<8.1f&&radius<.273f&&l.outer< -1){
     float cosine=clip(dot(p,r)/sqrt(d2));
     if(cosine>.69f){
       float area=clip(radius*radius/d2,.001f,.051f);
       float f=1/(.0055f+.065f*s.rough*s.rough+area);
       float height=sq(1/(1+(1-cosine)*f));
       float center=height*height;
       float gleam=.124f*height+.889f*center+3.04f*center*center*center;
       seen+=l.power*(gleam*min(6.8f,1/(.112f+.52f*d2)));
     }
   }
 }
 float warm=P.mood>1.5f?1.18f:1,shine=s.p.y<2.19f||s.site!=0u?1:.68f;
 float edge=(1-nv)*sq(1-nv);
 return (gloss*shine)*mix(s.base,1,.148f+.515f*edge)*
   (room*(.216f+.477f*occ)+warm*min(seen,4.3f)*(.423f+.668f*occ));
}
static float exposure(V p){
 float gain=P.exposure;
 if(P.walk>.05f&&P.section<.5f){
   float x=p.x+.79f;
   float inside=(1-smooth(1.75f,2.36f,abs(p.z)))*(1-smooth(4.01f,5.21f,p.y))*(1-smooth(3.32f,4.04f,abs(x)));
   float portal=smooth(3.025f,6.433f,P.eye.x+.79f)*(1-smooth(2.73f,4.14f,x));
   float close=inside*mix(.212f,.94f,portal);
   float far=smooth(20.9f,25,P.eye.z)*(1-smooth(13,22.6f,p.z))*(1-smooth(4.4f,6.8f,p.y));
   gain*=mix(1,.093f,far)*(1-close);
 }
 return gain;
}
static V tone(V x){
 x=max(x-.002f,0);
 V a=sqrt(min(x*(x*1.692f+.067f)/(x*(x*1.544f+.78f)+.155f),1));
 return min(a*(V(1.15f)-.15f*a)+.009f,1);
}
static V sheet(const Surface& s,V sum,V ray,float nv){
 V r=reflect(ray,s.n);
 float up=smooth(-.43f,.631f,r.y);
 float fres=sq(sq(1-nv));
 V cloud=mix(V(.32f,.284f,.241f),V(.472f,.589f,.767f),up);
 V ratio=P.mood>1.5f?V(.129f,.163f,.23f):P.mood>.5f?V(.902f,.747f,.7f):V(1);
 V broad=cloud*ratio*mix(V(.68f),sqrt(s.base),.58f);
 float spec=clip(dot(norm(P.sun-ray),s.n));
 float glint=powf(spec,14)*.134f+powf(spec,59)*.156f;
 V white=V(.967f,.986f,1)*glint*s.sun*(P.mood>1.5f?0:P.mood>.5f?.62f:1);
 return sum*(.742f+.133f*up)+broad*(.353f+.216f*fres)+white;
}
#ifdef REFLECTED_LIGHT
#include "../reflected/transport.h"
#endif
static V indirectPath(const Surface& s,const Hit& h,V view,V origin,float edge,float nv,U seed,bool polished,V sum,V base){
 Pair br=sobol(seed^0x2641039bu),seq=sobol(seed^0x59cbebbcu);
 V f0=mix(V(.033f),min(s.base,.97f),s.metal);
 V fresnel=schlick(f0,.957f,nv);
 float chance=clip(.197f+s.metal*.663f+.32f*fresnel.x,.121f,.96f);
 bool glossy=seq.y<chance||s.glass,through=s.glass&&seq.x>thin(nv);
 V bounce,weight;
 if(through){
   bounce=-view;
   weight={.907f,.94f,.975f};
   sum*=.083f;
 }else if(glossy){
   float rough=s.glass?.093f:s.rough,a=max(.011f,rough*rough);
   V half=vndf(view,Basis(s.n),a,br);
   bounce=reflect(-view,half);
   float cl=dot(bounce,s.n),ch=clip(dot(view,half));
   float mask=cl>.0001f?(1+lambda(a*a,nv))/(1+lambda(a*a,nv)+lambda(a*a,cl)):0;
   weight=s.glass?V(.925f):schlick(f0,1,ch)*(mask/chance);
   if(s.glass)sum*=.082f;
 }else{
   Pair c=circle(br.y)*sqrt(br.x);
   bounce=Basis(s.n).world({c.x,c.y,sqrt(1-br.x)});
   weight=.128f*s.base*(1-s.metal)/(1-chance);
 }
 if((through||dot(s.ng,bounce)>.001f)&&dot(weight,weight)>.00001f){
   V o=through?s.p-s.ng*edge:origin;
   Hit h2=trace(o,bounce,750,h.tri);
   V incoming;
   if(h2.tri!=none){
     Surface z=describe(h2,o,bounce);
     V sun=P.solar*z.sun*max(dot(z.n,P.sun),0);
     incoming=z.base*(z.light*.472f+sun+z.glow)+z.spark;
#ifdef REFLECTED_LIGHT
#ifdef PRINT_BANDS
     // The print module carries both paths. start is otherwise used only
     // for GPU dispatch. CPU dispatch takes explicit row ranges.
     if(P.start){
#endif
     if(!glossy&&!z.glass&&!s.field&&!(z.flags&64u)){
       V ambient=s.light*mix(.698f,.465f,P.walk)*V(.957f,.969f,1.04f)*s.base*(.833f-.31f*s.metal)*(1-.83f*smooth(.38f,.785f,s.metal));
       sum=max(sum-ambient*contact(h2.t,chance,ambient),0);
     }
     incoming=secondary(z,h2,bounce,incoming,seed);
#ifdef PRINT_BANDS
     }
#endif
#endif
   }else{
     incoming=sky(bounce);
     if(P.walk>.2f){
       float local=smooth(17.5f,27,s.p.z);
       float outside=s.p.y>16&&P.sky?1:max(local,smooth(12.5f,19,s.p.y));
       incoming*=mix(P.mood>1.5f?.018f:.058f,.92f,outside);
     }
   }
   if(glossy&&P.atlas){
     V radiance=indirect(s,bounce);
     float metal=smooth(.25f,.83f,s.metal);
     float ratio=h2.tri==none&&P.walk>.1f&&!P.sky?.935f:mix(.143f,.282f,metal);
     incoming=mix(incoming,radiance,ratio);
     float tint=clip(s.light.x+s.light.y,.052f,1.33f);
     incoming*=mix(1,.185f+.374f*tint,metal);
     if(polished)incoming*=.61f;
   }
   V extra=weight*incoming;
   float y=dot(base,{.265f,.62f,.115f});
   float lim=s.glass?5.98f:(.026f+1.084f*y)*(1+2.446f*s.metal)+.335f*sq(s.metal);
   sum+=extra*(lim/max(lim,extra.high()));
 }
 return sum;
}


static Sample path(Pair q,U seed){
 V ray=norm(P.forward+P.right*q.x+P.up*q.y);
 V ro=P.eye+ray*P.near;
 Hit h=trace(ro,ray,1500,none);
 if(h.tri==none){
   V e=max(sky(ray),0);
   return {P.section>.5f?sqrt(e):pow(e*P.exposure,.48f),0,0,0};
 }
 Surface s=describe(h,ro,ray);
 if(s.flags&64u){
   float coord=s.flags&128u?s.p.y:s.p.z;
   float t=(s.p.x+.79f*coord)*8;
   float width=max(.0001f,(h.t+P.near)*length(P.up)*16/(float(P.h)*max(.19f,abs(dot(ray,s.ng)))));
   float line=1-smooth(.04f-width*.5f,.058f+width*.5f,abs(fract(t)-.5f));
   float hatch=mix(line,.09f,smooth(.35f,1.23f,width));
   V ink=V(.371f,.265f,.20f)+hatch*V(.207f,.173f,.126f);
   return {ink,h.t,0,pack(s.ng*.5f+.5f,0)};
 }
 V view=-ray;
 float nv=clip(dot(s.n,view),.001f,1);
 float edge=max(.00012f,h.t*.000007f);
 V origin=s.p+edge*s.ng;
 V cache=s.light*mix(.698f,.465f,P.walk)*V(.957f,.969f,1.04f);
 V sum=s.base*s.glow+s.spark+cache*s.base*(.833f-.31f*s.metal)*(1-.83f*smooth(.38f,.785f,s.metal));
 if(P.radius>0 && dot(s.n,P.sun)>-.02f){
   Pair noise=sobol(seed^0x31a84f41u);
   float rad=sqrt(noise.x)*P.radius;
   V d=norm(P.sun+Basis(P.sun).disk(circle(noise.y))*rad);
   float fine=trace<true>(origin,d,284,h.tri).tri==none?1:0;
   float agreement=mix(s.sun,fine,P.section>.5f?.43f:.108f);
   sum+=direct(s,view,d,P.solar)*(P.section>.5f?agreement:min(fine+.07f,agreement));
 }
 if(s.flags&32u)sum=sheet(s,sum,ray,nv);
 bool polished=P.atlas&&s.site<2&&s.metal>.45f&&s.glow<.395f&&s.p.y<4.6f;
 if(polished){
   V sheen=burnished(s,reflect(ray,s.n),nv);
   sum=sum*(1-.533f*smooth(.45f,.914f,s.metal))+sheen;
 }
 float ev=exposure(s.p);
 U guide=pack(s.n*.5f+.5f,s.glass?1:s.metal*(1-s.rough*.5f));
 V base=sum;
 if(P.nlights&&(P.walk>.05f||P.mood>1.5f||P.section>.5f)){
   Beam l=pick(s,seed);
   if(l.reach>.001f&&dot(l.dir,s.n)>0){
     if(trace<true>(origin,l.dir,max(.0001f,l.reach-min(.1f,.53f*l.size)),h.tri).tri==none){
       sum+=direct(s,view,l.dir,l.energy)*(P.mood>1.5f?.061f:.026f);
     }
   }
 }
 V all=tone(indirectPath(s,h,view,origin,edge,nv,seed,polished,sum,base)*ev);
 base=tone(base*ev);
 if(P.section<.5f&&P.sky){
   float dist=sqrt(sq(s.p.x-11)+sq(s.p.z-7));
   float hz=smooth(57,211,h.t);
   float haze=max(P.walk>.05f?.22f*smooth(18,111,h.t):0,.064f*hz);
   if(s.field){
     float mist=.044f+.394f*smooth(37,201,dist)+.056f*hz+.64f*smooth(212,348,dist);
     haze=s.field==2?mix(.406f,.603f,hz):clip(mist);
     float fade=.055f+.113f*smooth(28,151,dist);
     V y(.299f,.587f,.114f);
     all=mix(all,V(dot(all,y)),fade);base=mix(base,V(dot(base,y)),fade);
   }
   if(haze>.001f){
     V backdrop=pow(max(sky(ray)*P.exposure,0),.48f);
     V air=P.mood>1.5f?V(.173f,.211f,.318f):P.mood>.5f?V(.958f,.698f,.517f):V(.817f,.838f,.889f);
     V mist=mix(air,backdrop,.37f+.63f*smooth(135,284,dist));
     all=mix(all,mist,haze);base=mix(base,mist,haze);
   }
 }
 if(s.glass)base=all;
 return {base,h.t,all-base,guide};
}
// CPU print bands reuse storage. All camera, lamp and random sample
// coordinates remain global. Only the history and output buffers move.
static inline U localIndex(U i){
#ifdef PRINT_BANDS
 return i-P.offset*P.w;
#else
 return i;
#endif
}
// Operate on independent row ranges in one worker. Preserve exact seeds
// when changing the cadence of progress reports.
extern "C" void accumulate(U start,U end,U pass){
 P.sample=pass;
 const float w=2.f/P.w,h=-2.f/P.h,g=1.f/(pass+1);
 for(U y=start;y<end;y++){
  for(U x=0;x<P.w;x++){
    U i=x+y*P.w;
    U seed=hash_hp(i+1366179u);
    Pair p=pass?sobol(seed):Pair{.5f,.5f};
    Sample v=path({(x+p.x)*w-1,(y+p.y)*h+1},seed);
    float power=dot(v.delta,v.delta);
    History& r=history[localIndex(i)];
    if(!pass)r={v.base,v.depth,v.delta,v.guide,power};
    else{
      r.base=mix(r.base,v.base,g);
      r.delta=mix(r.delta,v.delta,g);
      r.power=mix(r.power,power,g);
    }
  }
 }
}
static V glows(U x,U y,float depth){
 U idx=P.tiles;
 if(!idx||depth<.0001f)return 0;
 U k=idx+(P.w+15)/16*(y/16)+x/16;
 U end=pixels[k+1];
 V sum=0;
 for(U i=pixels[k];i<end;i++){
   const float* f=(const float*)(pixels+idx+pixels[idx+i]);
   if(depth+P.near<f[3])continue;
   float r=(sq(x-f[0])+sq(y-f[1]))*f[2];
   if(r>=1)continue;
   float spot=.71f*expf(-76*r)+.34f*expf(-9.4f*r)+.104f*expf(-3*r);
   sum+=V(f[4],f[5],f[6])*(spot*(1-smooth(.75f,1,r)));
 }
 return sum;
}
extern "C" void resolve(U start,U end){
 float num=P.sample+1,fade=1/sqrt(num);
 float k=2.8f*fade+.37f;
 for(U y=start;y<end;y++){
  for(U x=0;x<P.w;x++){
   U i=localIndex(x+y*P.w);
   const auto& r=history[i];
   V n=rgb(r.guide)*2-1;
   float preserve=clip(unit(r.guide>>24)*1.25f-.16f,.014f,.947f);
   V sum=r.delta,halo=0;
   float wt=1;
   if(r.depth>0){
     float slope=clip(.066f*r.depth,.018f,1.5f);
     float adapt=sqrt(max(r.power-dot(r.delta,r.delta),0)/num);
     float range=.032f+.19f*fade+min(.1f,adapt);
     for(int j=-2;j<=2;j++){
       if(y+j>=P.h)continue;
       for(int d=-2;d<=2;d++){
         int r2=j*j+d*d;
         if(!r2||r2>6||x+d>=P.w)continue;
         const auto& s=history[i+j*P.w+d];
         if(s.depth<=0)continue;
         float w=sq(clip(dot(n,rgb(s.guide)*2-1)*1.22f-.22f));
         float dz=(s.depth-r.depth)/slope;
         V diff=s.base-r.base,dv=s.delta-r.delta;
         float a=w*w/(1+r2*.66f/k+3.73f*dot(diff,diff)+dz*dz+.65f*dot(dv,dv)/(range*range));
         wt+=a;sum+=a*s.delta;
         float glare=clip((dot(s.base,{.38f,.51f,.11f})-.9f)*10);
         halo+=s.base*(glare*glare/(.38f+r2));
       }
     }
   }
   V v=r.base+mix(sum/wt,r.delta,preserve+.043f*(1-preserve));
   V bloom=halo*.014f*(V(1)-v)+glows(x,y,r.depth);
   bool clear=P.overlay&&!r.depth&&(P.section>.5f||!P.sky);
   rgba[i]=pack(v+bloom,clear?0:1);
  }
 }
}

