// Optional portable C++ renderer for video adapters with software GL and for
// machines lacking WebGL2. Compiled to freestanding WASM, with no runtime.
// Input = decoded Three.js scene. Clip planes and metric positions are shared.
#include "datum.h"
using U=unsigned;
constexpr float min(float x,float y){return x<y?x:y;}
constexpr float max(float x,float y){return x>y?x:y;}
inline float sat(float x){return min(1.f,max(0.f,x));}
inline float smooth(float x){x=sat(x);return x*x*(3-2*x);}
inline float sq(float x){return x*x;}
inline float root(float x){return __builtin_sqrtf(x);}
inline U component(U c,int k){return (c>>k)&255u;}
inline U byte(float x){return U(min(255.f,max(.0f,x)));}
inline int ceilInt(float f){return int(__builtin_ceilf(f));}
inline float ifast(float x){return 1.f/max(x,0.000001f);}
struct V{float x,y,z,u,v;};
static U *colors;
static int *normals;
static const unsigned char *parvis;
struct C{float x,y,w,yw,u,v,r,g,b;};
struct P{
 float x,y,t,u,v,r,g,b;
 P operator+(P q)const{return {x+q.x,y+q.y,t+q.t,u+q.u,v+q.v,r+q.r,g+q.g,b+q.b};}
 P operator-(P q)const{return {x-q.x,y-q.y,t-q.t,u-q.u,v-q.v,r-q.r,g-q.g,b-q.b};}
 P operator*(float k)const{return {x*k,y*k,t*k,u*k,v*k,r*k,g*k,b*k};}
};
struct Clip{P vert;U tag;U stamp;};
struct Uniform{
 float red,green,blue,metal,glow,tr,tg,tb,edge,kind;
 int base;
};
static U *screen,*texture;
static float *depth,*matrix;
static Uniform *m;
static Clip *cache;
static int W,H,mood;
static float near,cut,ev,walk,ambient,*axis;
static bool fine,longitudinal;
static U stamp=1;
struct Box {float x0,y0,z0,x1,y1,z1;};
struct Plane {float x,y,z,t;};
constexpr U step=144;
static Plane viewPlanes[6];
static int tilesW,tilesH;
static float *tiles;
static bool useZ;
static U epoch;
static U *versions;
// Update the depth hierarchy on demand. A tile already occluding the
// next cluster remains valid, as opaque depth increases monotonically
// throughout a frame. Never reuse a bound between frames.
static inline float scanTile(int x,int y){
 const int x0=x*8,y0=y*8;
 int w=min(W-x0,8),h=min(H-y0,8);
 auto q=depth+W*y0+x0;
 float k=q[0];
 if(w==8){
   for(int j=0;j<h;j++,q+=W){
     if(k==0)break;
     float a=min(min(q[0],q[1]),min(q[2],q[3]));
     float b=min(min(q[4],q[5]),min(q[6],q[7]));
     k=min(k,min(a,b));
   }
 }else{
   for(int j=0;j<h;j++,q+=W)for(int i=0;i<w;i++)k=min(k,q[i]);
 }
 return k;
}
static inline bool openTile(int x,int y,float limit){
 int i=x+y*tilesW;
 if(tiles[i]>=limit)return false;
 if(versions[i]==epoch)return true;
 versions[i]=epoch;
 tiles[i]=scanTile(x,y);
 return tiles[i]<limit;
}
static bool visible(const Box& b){
 if((longitudinal?b.z0:b.y0)>cut)return false;
 for(auto p:viewPlanes){
  float f=p.t+p.x*(p.x<0?b.x0:b.x1)+p.y*(p.y<0?b.y0:b.y1)+p.z*(p.z<0?b.z0:b.z1);
  if(f<-.004f)return false;
 }
 if(!useZ)return true;
 // Conservative projected rectangle for a world-space cluster.
 // A complete depth tile has to be nearer than its *closest* point.
 float x0=1,y0=1,x1=-1,y1=-1,w0=1e5f;
 for(int i=0;i<8;i++){
  float X=i&1?b.x0:b.x1,Y=i&2?b.y0:b.y1,Z=i&4?b.z0:b.z1;
  auto at=[&](int j){return X*matrix[j]+Y*matrix[j+4]+Z*matrix[j+8]+matrix[j+12];};
  float w=at(3);
  if(w<near+.01f)return true;
  w0=min(w,w0);
  float x=at(0)/w,y=at(1)/w;
  x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y);
 }
 int left=int(max(0,(x0+1)*W*.0625f-.0625f)),right=int(min(tilesW-1,(x1+1)*W*.0625f+.0625f));
 int top=int(max(0,(1-y1)*H*.0625f-.0625f)),bottom=int(min(tilesH-1,(1-y0)*H*.0625f+.0625f));
 float limit=1.f/(w0-.01f);
 for(int j=top;j<=bottom;j++)for(int i=left;i<=right;i++)if(openTile(i,j,limit))return true;
 return false;
}
inline float film(float x){
 x=max(0,x-.0029f);
 float y=root(x*(1.715f*x+.062f)/(x*(1.54f*x+.78f)+.155f));
 return min(1.f,y*(1.16f-.16f*y)+.011f);
}
#include "atmosphere.h"
#include "env.h"
inline SkyRGB shade(const V& v,U id){
 const U rgba=colors[id];const int normal=normals[id];
 const float s=(rgba>>24)*(m->kind>=3.f&&m->kind<3.5f?.0093f:.005f);
 int nx=(signed char)normal,ny=(signed char)(normal>>8),nz=(signed char)(normal>>16);
 float nl=max(0.f,(-nx*.54f+ny*.855f+nz*.63f)*.00661f);
 float sun=(normal&0x01000000)?nl:0.f;
 const U lighting=U(normal)>>25;
 if(mood==1){
   nl=max(0.f,(-nx*.91f+ny*.31f+nz*.41f)*.007529f);
   sun=nl*(lighting&3u)*(1.f/3);
 }
 if(cut<100.f)sun=.62f*sun+.38f*max(.0f,ny*.0073f+nz*.00178f);
 bool lead=m->kind>2.59f&&m->kind<2.69f;
 if(lead)sun=.91f*nl+.09f*sun;
 float A=ambient+.119f*m->metal;
 bool surround=m->edge>.5f;
 if(surround&&m->kind<3.f)sun=sun*.65f+nl*.35f;
 if(!fine&&walk<.1f&&v.y>19.76f&&!surround&&!lead){
   sun=sun*.39f+nl*.61f;
   A+=.038f;
 }
 if(mood==2)sun=0.f;
 float Sun=(mood==1?1.68f:1.99f)*sun;
 float add=m->glow+.019f*m->metal+(surround?.061f:0.f);
 float light=ev;
 const bool shrine=walk>.05f&&v.x+shrineWest<3.51f&&v.x+shrineWest> -3.63f&&__builtin_fabsf(v.z)<2.39f&&v.y<5.7f;
 if(shrine)light*=fine?.921f:.971f;
 if(walk>0&&cut>100.f){
   if(axis[2]>20.9f)light*=1.f-.907f*walk*smooth((axis[2]-20.9f)/4.1f)*(1-smooth((v.z-13.f)/9.6f))*(1-smooth((v.y-4.4f)/2.4f));
   float z=__builtin_fabsf(v.z);
   float localX=v.x+shrineWest,viewer=axis[0]+shrineWest;
   if(viewer>3.025f&&localX>-3.721f&&localX<4.152f&&v.y<4.651f&&z<2.424f){
     float portal=smooth((viewer-3.025f)/3.408f)*(1-smooth((localX-2.73f)/1.41f));
     float walls=(1-smooth((z-1.687f)/.712f))*(1-smooth((v.y-3.628f)/1.022f))*smooth((localX+3.72f)/.707f);
     light*=1-walk*portal*walls*(.958f-.560f*smooth((localX-2.295f)/1.395f));
   }
 }
 float R=A*sq(float(component(rgba,0))*.00847f),G=A*sq(float(component(rgba,8))*.00847f),B=A*sq(float(component(rgba,16))*.00847f);
 float sg=.778f,sb=.565f;
 if(mood){
   const float w=sq((lighting>>2)*(1.f/31));
   if(mood==1){
     R*=.755f+.415f*w;G*=.646f+.422f*w;B*=.684f+.265f*w;
     sg=.488f;sb=.216f;
   }else{
     R*=.145f+1.273f*w;G*=.212f+.874f*w;B*=.418f+.261f*w;
     if(parvis){
       float lower=sq(float(parvis[2*id]))*(8.f/65025.f);
       float upper=sq(float(parvis[2*id+1]))*(8.f/65025.f);
       float court=smooth((v.z-23.23f)*1.32f)*(1-smooth((v.z-28.6f)*.138f))*(1-smooth((__builtin_fabsf(v.x-20)-5.7f)*.287f));
       float deep=(1-smooth((v.y-4.25f)*.377f))*smooth(v.y*1.25f)*court;
       float high=smooth((v.y-13.4f)*.227f);
       float soft=1-.57f*high;
       float nearDoor=smooth((v.x-14.5f)*.403f)*(1-smooth((v.x-23.5f)*.313f));
       float bounce=deep*nearDoor*.664f;
       float tint=court*smooth(11.3f*(lower+upper));
       float west=.83f+.261f*smooth((v.x-19)*.195f);
       float l=lower*soft*(.911f+.035f*court),u=upper*soft*west;
       R+=A*(2.02f*l+1.93f*u+1.48f*bounce);
       G+=A*(.793f*l+1.597f*u+.503f*bounce);
       B=B*(1-.683f*tint)+A*(.118f*l+.602f*u+.036f*bounce);
     }
     add=m->glow*1.14f+.011f*m->metal+(surround?.012f:0.f);
   }
 }
 float r=film(sq(s*m->red)*(R+Sun+add)*light);
 float g=film(sq(s*m->green)*(G+Sun*sg+add)*light);
 float b=film(sq(s*m->blue)*(B+Sun*sb+add)*light);
 if(lead){
   float factor=.007874f;
   float X=nx*factor,Y=ny*factor,Z=nz*factor;
   float hx=axis[0]-v.x,hy=axis[1]-v.y,hz=axis[2]-v.z;
   float k=ifast(root(sq(hx)+sq(hy)+sq(hz)));
   if(mood==1){hx=hx*k-.871f;hy=hy*k+.297f;hz=hz*k+.392f;}
   else{hx=hx*k-.451f;hy=hy*k+.718f;hz=hz*k+.529f;}
   float p=sat((X*hx+Y*hy+Z*hz)*ifast(root(sq(hx)+sq(hy)+sq(hz))));
   p=sq(sq(sq(sq(p))));
   float bright=mood==2?0.f:.104f*p+.026f*sq(sq(p));
   r=.814f*r+.129f+bright;g=.814f*g+.153f+bright;b=.814f*b+.191f+bright;
   if(mood==2){r*=.63f;g*=.69f;b*=.79f;}
 }
 // Glazing, coloured lamps and metal all sample the local room map.
 // Keep the per-vertex sampling for the tessellated vessels. A wider
 // lobe on the movement layer helps avoid shimmering on fine filigree.
 bool glass=m->kind<-.9f,lamp=m->kind<0||m->kind>2.92f&&m->kind<2.96f;
 if(!surround&&!lead&&(lamp||m->metal>(fine?.33f:.51f))){
   const Dir p={v.x,v.y,v.z},n={nx/127.f,ny/127.f,nz/127.f};
   const Dir eye=Dir{axis[0]-p.x,axis[1]-p.y,axis[2]-p.z}.unit();
   const float cost=n.dot(eye),face=sat(__builtin_fabsf(cost)),rim=sq(sq(1.f-face));
   const Dir reflected=n*(2.f*cost)-eye;
   int k=siteOf(p);
   const float metal=m->metal;
   SkyRGB q=sampleLight(p,reflected,k,fine&&(glass||metal>.63f));
   if(mood==1)q={q.r*.943f,q.g*.822f,q.b*.758f};
   if(mood==2)q={q.r*.61f,q.g*.545f,q.b*.632f};
   if(glass){
     const float mix=.677f+.304f*rim;
     const auto glassColor=SkyRGB{.681f,.764f,.831f}.mix({film(q.r*ev),film(q.g*ev),film(q.b*ev)},mix);
     return glassColor;
   }
   if(lamp){
     bool opal=m->kind<0;
     float t=v.v-(opal?.101f-.073f*(m->glow-.43f):k==0?.648f:.718f);
     float wick=glow(sq(t)*(opal?99.f:k==0?50.f:21.f));
     const float lightness=m->glow*(opal?2.25f:1.f);
     float core=lightness*wick*sq(sq(sq(face)));
     float edge=q.r*(.064f+.341f*rim);
     float flash=spike(reflected.dot({.66f,-.563f,.451f}))*.606f;
     float glass=(.239f+lightness*((opal?.181f:.39f)+2.25f*wick))*(.453f+.711f*face);
     r=film((glass*sq(s*m->red)+core+edge+flash)*light);
     g=film((glass*sq(s*m->green)+.482f*core+edge+.863f*flash)*light);
     b=film((glass*sq(s*m->blue)+.114f*core+edge+.542f*flash)*light);
   }else{
     const bool close=k<2||k==6||k==7;
     const float polish=smooth((metal-.402f)*2.087f);
     const float factor=sat((metal-.284f)*1.896f);
     const float mask=sat((component(rgba,0)+component(rgba,8))*.00424f);
     const float sheen=.099f+.637f*rim;
     float daylight=sun>.02f?spike(reflected.dot(mood==1?Dir{-.871f,.297f,.392f}:Dir{-.451f,.718f,.529f})):0;
     auto spec=close?glints(k,p,reflected):SkyRGB{};
     spec=spec+SkyRGB{1.f,.793f,.572f}*daylight;
     auto polished=[&](float base,float matte,float env,float lamp){
       float dye=sq(base*s);
       float diffuse=matte*(1.f-factor*(close?.918f:.664f));
       float reflected=env*(.476f+.747f*metal*metal);
       if(close){
          float c=env*min(2.1f,.151f+1.486f*env);
          reflected=reflected*(1.f-polish)+(.002f+c*(.263f+.96f*mask))*polish;
       }
       reflected+=lamp*(.147f+.936f*mask);
       float a=(dye+(1.f-dye)*sheen)*(.377f+1.117f*metal)*reflected;
       return min(1.036f,diffuse+factor*film(a*light));
     };
     r=polished(m->red,r,q.r,spec.r);
     g=polished(m->green,g,q.g,spec.g);
     b=polished(m->blue,b,q.b,spec.b);
   }
 }
 if(shrine){
   const float local=fine?.967f:.995f;
   r*=local*.997f;g*=local*.989f;b=b*local*1.026f+.009f;
 }
 if(m->kind>3.5f){
  float leaf=.54f+.00153f*ny;
  r=s*(leaf+.71f*nl);g=s*(leaf+.62f*nl);b=s*(leaf+.533f*nl);
  if(mood==2){r*=.414f;g*=.49f;b*=.665f;}
  else if(mood==1){r*=.971f;g*=.783f;b*=.644f;}
 }
 return {r*m->tr,g*m->tg,b*m->tb};
}
__attribute__((always_inline)) inline P project(const C& c){
 const float t=ifast(c.w);
 return {(c.x*t+1)*(.5f*W)-.5f,(1-c.y*t)*(.5f*H)-.5f,t,c.u*t,c.v*t,c.r,c.g,c.b};
}
inline C mix(C a,C b,float f){
 C o;for(int i=0;i<9;i++)((float*)&o)[i]=((float*)&a)[i]+(((float*)&b)[i]-((float*)&a)[i])*f;
 return o;
}
inline U interpolateColor(U a,U b,U q){
 const U rb=0xff00ff,g=0xff00;
 U x=((a&rb)*(256-q)+(b&rb)*q)>>8;
 U y=((a&g)*(256-q)+(b&g)*q)>>8;
 return (x&rb)|(y&g);
}
inline U bilinear(U *map,int k,int h,float s,float t){
 U mask=(1u<<k)-1,maskY=(1u<<h)-1;
 s+=65535.5f;t+=65535.5f;
 U u=U(int(s)),v=U(int(t)),dx=U(int((s-int(s))*256))&255,dy=U(int((t-int(t))*256))&255;
 U x=u&mask,y=(v&maskY)<<k,X=(u+1)&mask,Y=((v+1)&maskY)<<k;
 return interpolateColor(interpolateColor(map[y+x],map[y+X],dx),interpolateColor(map[Y+x],map[Y+X],dx),dy);
}
// Split the scan loops by material. On opaque architectural surfaces the
// cost of leaves, glass and the bilinear still filter stays out of the
// motion loop. Preserve the accumulation order at each sample.
template<int kind> __attribute__((always_inline)) inline void fillSpan(const P& a,const P& d,int x,int end,int i,int k,int h,U *map,U alpha){
 const float s=x-a.x;
 float t=a.t+d.t*s,u=a.u+d.u*s,v=a.v+d.v*s,r=a.r+d.r*s,g=a.g+d.g*s,b=a.b+d.b*s;
 const U n=(1u<<k),mask=n-1,maskY=(1u<<h)-1;
 for(;x<end;x++,i++){
  if(t>depth[i]){
   if constexpr(kind==0){
    U old=screen[i];
    if(old)screen[i]=interpolateColor(old,byte(r*255.f)|(byte(g*255.f)<<8)|(byte(b*255.f)<<16),39)|(old&0xff000000u);
   }else{
    float scale=float(n)/t;
    U sample;
    if constexpr(kind==3)sample=bilinear(map,k,h,u*scale,v*scale);
    else {
     U ux=U(int(u*scale+16384.f))&mask,vy=U(int(v*scale+16384.f))&maskY;
     sample=map[ux+(vy<<k)];
    }
    if(kind!=1||(sample>>24)>=77u){
     depth[i]=t;
     U R=byte(component(sample,0)*r),G=byte(component(sample,8)*g),B=byte(component(sample,16)*b);
     screen[i]=R+(G<<8)+(B<<16)+alpha;
    }
   }
  }
  t+=d.t;u+=d.u;v+=d.v;r+=d.r;g+=d.g;b+=d.b;
 }
}
__attribute__((always_inline)) inline void span(int y,const P& a,const P& d,float x0,float x1,int k,int h,U *map){
 int x=ceilInt(max(.0f,x0)),end=ceilInt(min(float(W),x1));
 if(x>=end)return;
 int i=y*W+x;
 const U alpha=m->edge>1.5f?0xc0000000u:m->edge>.5f?0x80000000u:0xff000000u;
 if(m->kind<-.9f)fillSpan<0>(a,d,x,end,i,k,h,map,alpha);
 else if(m->kind>3.5f)fillSpan<1>(a,d,x,end,i,k,h,map,alpha);
 else if(fine)fillSpan<3>(a,d,x,end,i,k,h,map,alpha);
 else fillSpan<2>(a,d,x,end,i,k,h,map,alpha);
}
static void paint(P a,P b,P c){
 if((a.x<0&&b.x<0&&c.x<0)||(a.x>=W&&b.x>=W&&c.x>=W))return;
 if(a.y>b.y){P t=b;b=a;a=t;}
 if(a.y>c.y){P t=c;c=a;a=t;}
 if(b.y>c.y){P t=c;c=b;b=t;}
 int start=ceilInt(max(a.y,0)),end=ceilInt(min(c.y,float(H)));
 if(start>=end)return;
 P q=b-a,r=c-a;
 float det=q.x*r.y-r.x*q.y;
 if(__builtin_fabsf(det)<.034f)return;
 P dx=(q*r.y-r*q.y)*(1.f/det);
 P longEdge=r*ifast(r.y);
 const float cu=a.u/a.t,cv=a.v/a.t;
 float du=b.u/b.t-cu,dv=b.v/b.t-cv,eu=c.u/c.t-cu,ev=c.v/c.t-cv;
 float lod=__builtin_fabsf((du*ev-eu*dv)/det);
 // Rectangular colour maps. Pre-scale t-space by the aspect ratio
 // once per triangle. The inner loop can reuse the same reciprocal for UV.
 int k=m->base&255,h=m->base>>8;
 float sqpx=float(1u<<(k+h))*lod;
 U* map=texture;
 while(k>2&&h>2&&sqpx>2.82f){map+=1u<<(k+h);--k;--h;sqpx*=.25f;}
 float ratio=float(1u<<h)/float(1u<<k);
 a.v*=ratio;longEdge.v*=ratio;dx.v*=ratio;
 int split=ceilInt(min(float(H),max(.0f,b.y)));
 float qx=q.x*ifast(q.y),rx=(c.x-b.x)*ifast(c.y-b.y);
 for(int y=start;y<end;y++){
  P l=a+longEdge*(y-a.y);
  float x=y<split?a.x+qx*(y-a.y):b.x+rx*(y-b.y);
  span(y,l,dx,min(l.x,x),max(l.x,x),k,h,map);
 }
}
static int clip(const C* in,int n,C* out,bool above){
 if(!n)return 0;
 C a=in[n-1];float f=above?cut-a.yw:a.w-near;int k=0;
 for(int i=0;i<n;i++){
  C b=in[i];float g=above?cut-b.yw:b.w-near;
  if((f<0)!=(g<0))out[k++]=mix(a,b,f/(f-g));
  if(g>=0)out[k++]=b;
  a=b;f=g;
 }
 return k;
}
static void draw(const C& a,const C& b,const C& c){
 if((a.w<near&&b.w<near&&c.w<near)||(a.yw>cut&&b.yw>cut&&c.yw>cut))return;
 if(a.w>=near&&b.w>=near&&c.w>=near&&a.yw<=cut&&b.yw<=cut&&c.yw<=cut){
  if((a.y>a.w&&b.y>b.w&&c.y>c.w)||(a.y< -a.w&&b.y< -b.w&&c.y< -c.w))return;
  paint(project(a),project(b),project(c));return;
 }
 C in[7]={a,b,c},out[7];
 int n=clip(in,3,out,false);
 n=clip(out,n,in,true);
 for(int i=2;i<n;i++)paint(project(in[0]),project(in[i-1]),project(in[i]));
}
// Postpone material evaluation until the primitive intersects a pixel.
static inline C homogeneous(const V& v){
 auto f=[&v](int i){return v.x*matrix[i]+v.y*matrix[i+4]+v.z*matrix[i+8]+matrix[i+12];};
 return {f(0),f(1),f(3),longitudinal?v.z:v.y,v.u,v.v,0,0,0};
}
static inline C transformed(const V& v,U i){
 auto c=homogeneous(v);auto q=shade(v,i);
 c.r=q.r;c.g=q.g;c.b=q.b;
 return c;
}
static inline Clip& prepare(V* vertices,U i){
 Clip& d=cache[i];
 if(d.stamp!=stamp){
   d.stamp=stamp;
   auto v=homogeneous(vertices[i]);
   d.tag=(v.w<near)+2u*(v.yw>cut);
   if(!d.tag){
     d.vert=project(v);
     d.vert.r=-1;
   }
 }
 return d;
}
static inline void light(P& p,const V& vertex,U i){
 if(p.r<0){
   auto c=shade(vertex,i);p.r=c.r;p.g=c.g;p.b=c.b;
 }
}
static void primitive(V* v,U i,U j,U k){
 auto &f=prepare(v,i),&g=prepare(v,j),&h=prepare(v,k);
 if(f.tag|g.tag|h.tag){
   if(!(f.tag&g.tag&h.tag))draw(transformed(v[i],i),transformed(v[j],j),transformed(v[k],k));
   return;
 }
 P &a=f.vert,&b=g.vert,&c=h.vert;
 auto overlap=[](float x,float y,float z,int limit){
  const float lo=max(.0f,min(x,min(y,z))),hi=min(float(limit),max(x,max(y,z)));
  return lo<=hi&&__builtin_ceilf(lo)<hi;
 };
 if(!overlap(a.y,b.y,c.y,H)||!overlap(a.x,b.x,c.x,W))return;
 if(__builtin_fabsf((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))<.033f)return;
 light(a,v[i],i);light(b,v[j],j);light(c,v[k],k);
 paint(a,b,c);
}
extern "C" {
void setup(U *dest,float *depthmap,int width,int height,float *vp,float clipping,float section,float exposure,float interior,Clip *temp,float* direction,int quality,float crossCut,U *sharp,U *soft,int lighting){
 mood=lighting;
 clearLight=sharp;softLight=soft;
 longitudinal=crossCut<100.f;
 if(longitudinal)section=crossCut;
 axis=direction;fine=quality!=0;useZ=false;
 screen=dest;depth=depthmap;W=width;H=height;matrix=vp;near=clipping;cut=section;ev=exposure;walk=interior;
 ambient=.757f-.255f*walk;cache=temp;
 for(int i=0;i<6;i++){
  int q=i>>1;float sign=i&1?1.f:-1.f;
  viewPlanes[i]={vp[3]+sign*vp[q],vp[7]+sign*vp[q+4],vp[11]+sign*vp[q+8],vp[15]+sign*vp[q+12]};
 }
 __builtin_memset(screen,0,W*H*4);
 __builtin_memset(depth,0,W*H*4);
}
void prepareTexture(U *tex,U size,float r,float g,float b,float kind){
 // Leave headroom around unity to preserve highlight detail.
 float strength=kind<1.5f?.56f:kind<2.5f?.513f:.245f;
 float x=(1-strength)*158.46f;r*=strength*.6214f;g*=strength*.6214f;b*=strength*.6214f;
 for(U i=0;i<size;i++){
   U pixel=tex[i];tex[i]=byte(x+component(pixel,0)*r)|(byte(x+component(pixel,8)*g)<<8)|(byte(x+component(pixel,16)*b)<<16)|0xff000000u;
 }
}
void sectionFaces(float* data,int n,U *pixels){
 Uniform mat{};mat.base=5+(5<<8);
 m=&mat;texture=pixels;
 auto point=[](float* p)->C{
   auto f=[&p](int i){return p[0]*matrix[i]+p[1]*matrix[i+4]+p[2]*matrix[i+8]+matrix[i+12];};
   return {f(0),f(1),f(3),cut,p[0]*4.f,p[longitudinal?1:2]*3.16f,1.f,1.f,1.f};
 };
 for(int i=0;i<n;i+=9)draw(point(data+i),point(data+i+3),point(data+i+6));
}
void bounds(V* vertices,U *id,U count,Box *out){
 for(U start=0;start<count;start+=step){
  Box b{1.e5f,1.e5f,1.e5f,-1.e5f,-1.e5f,-1.e5f};
  U end=start+step<count?start+step:count;
  for(U i=start;i<end;i++){
   V& v=vertices[id[i]];
   b.x0=min(b.x0,v.x);b.y0=min(b.y0,v.y);b.z0=min(b.z0,v.z);
   b.x1=max(b.x1,v.x);b.y1=max(b.y1,v.y);b.z1=max(b.z1,v.z);
  }
  *out++=b;
 }
}
// Finish an opaque still in screen space. Inverse camera depth is linear
// across a plane, so symmetric samples add no crease shading on a sloping
// floor. Keep this pass out of the movement loop.
static inline float valley(float z,float l,float r){
 float delta=l+r-2.f*z;
 if(delta<=.0004f*z)return 0;
 float radius=.0042f*z+.113f*z*z;
 float reach=max(__builtin_fabsf(l-z),__builtin_fabsf(r-z));
 if(reach>=radius)return 0;
 return sat(delta/(z*.0042f+.016f*z*z))*(1.f-reach/radius);
}
static inline U luma(U c){
 return (component(c,0)*54+component(c,8)*183+component(c,16)*19)>>8;
}
static inline int iabs(int d){return d>=0?d:-d;}
static inline U lerp4(U a,U b,U c,U d){
 const U rb=0xff00ff,g=0xff00;
 return ((((a&rb)+(b&rb)+(c&rb)+(d&rb))>>2)&rb)|((((a&g)+(b&g)+(c&g)+(d&g))>>2)&g);
}
static inline U finishPixel(int i,int fineStep,int wideStep){
 const float z=depth[i];
 const U p=screen[i];
 const U center=luma(p);
 if(z<=.0001f||(p>>24)!=255)return p;
 const int n=i-W,s=i+W,l=i-1,r=i+1;
 const U L=screen[l],R=screen[r],N=screen[n],S=screen[s];
 if((L&R&N&S)>>24!=255)return p;
 const int ln=luma(N),ls=luma(S),ll=luma(L),lr=luma(R),lc=center;
 const int h=iabs(ll-lr),v=iabs(ln-ls);
 const int contrast=iabs(lc*4-ln-ls-ll-lr);
 // Suppress high-frequency stairs where a large colour edge crosses
 // neighbouring rows. Do not filter small inscriptions or relief details
 // whose depth is continuous, or the silhouettes of leaves against glass.
 float shade=1;
 int gain=0;
 U color=p;
 if((h+v>72||contrast>127)&&z>.002f){
   const float threshold=z*.011f+.0006f*z*z;
   int edges=0;
   int offsets[4]={-1,1,-W,W};
   for(int offset:offsets)if(__builtin_fabsf(z-depth[i+offset])>threshold)edges++;
   if(edges>0&&edges<4){
     const int a=iabs(ln+ls-2*lc),b=iabs(ll+lr-2*lc);
     U cross=lerp4(L,R,N,S);
     if(edges>1&&a+b>68)color=interpolateColor(p,cross,88);
     else if(a+b>36){
        const U A=h>=v?L:N,B=h>=v?R:S;
        const int side=h>=v?W:1;
        const int away=h>=v?1:W;
        const int g0=iabs(int(luma(screen[i-side-away]))-int(luma(A)));
        const int g1=iabs(int(luma(screen[i+side+away]))-int(luma(B)));
        const int g2=iabs(int(luma(screen[i-side+away]))-int(luma(B)));
        const int g3=iabs(int(luma(screen[i+side-away]))-int(luma(A)));
        if(g0+g1+g2+g3>76)color=interpolateColor(p,cross,61);
     }
   }else if(edges==0&&contrast<208){
     gain=(4*lc-ln-ls-ll-lr)/23;
   }
 }else if(contrast>20){
   gain=(4*lc-ln-ls-ll-lr)/22;
 }
 if(z>.024f&&z<6.f&&center>18){
  float a=valley(z,depth[i-fineStep],depth[i+fineStep]);
  float b=valley(z,depth[i-fineStep*W],depth[i+fineStep*W]);
  float c=valley(z,depth[i-wideStep],depth[i+wideStep]);
  float d=valley(z,depth[i-wideStep*W],depth[i+wideStep*W]);
  shade-=.063f*max(a,b)+.056f*max(c,d);
 }
 if(gain==0&&shade>=1)return color|0xff000000u;
 return 0xff000000u|byte(.5f+gain+float(component(color,0))*shade)
    |(byte(.5f+gain+float(component(color,8))*shade)<<8)
    |(byte(.5f+gain+float(component(color,16))*shade)<<16);
}
void finish(U* temp){
 if(W<64||H<64)return;
 const int radius=int(min(12,max(4,.0085f*min(float(W),float(H)))));
 const int a=radius>6?3:2;
 // Only two scanlines of scratch memory are needed. All deeper
 // neighbours below are read from the immutable depth image.
 for(int y=radius;y<H-radius;y++){
   const int start=y*W+radius,end=y*W+W-radius;
   U *row=temp+(y%2)*W;
   for(int i=start;i<end;i++)row[i-start]=finishPixel(i,a,radius);
   if(y>radius)__builtin_memcpy(screen+start-W,temp+((y-1)%2)*W,(end-start)*4);
   if(y==H-radius-1)__builtin_memcpy(screen+start,row,(end-start)*4);
 }
}
void hierarchy(float* target){
 if(!useZ){
   tiles=target;tilesW=(W+7)>>3;tilesH=(H+7)>>3;useZ=true;
   U count=tilesW*tilesH;
   versions=(U*)(tiles+count);epoch=0;
   __builtin_memset(tiles,0,count*8);
 }
 epoch++;
}
U batch(V* vertices,U *id,U count,Uniform *params,U *pixels,Box *boxes,U n,const unsigned char *pools){
 parvis=pools;
 colors=(U*)(vertices+n);normals=(int*)(colors+n);
 m=params;texture=pixels;stamp++;
 U seen=0;
 for(U start=0;start<count;start+=step){
  if(boxes&&!visible(*boxes++))continue;
  U end=start+step<count?start+step:count;
  seen+=end-start;
  for(U i=start;i<end;i+=3)primitive(vertices,id[i],id[i+1],id[i+2]);
 }
 return seen;
}
}
