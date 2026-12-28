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
struct V{float x,y,z,u,v;U rgba;int n;};
struct C{float x,y,w,yw,u,v,r,g,b;};
struct P{
 float x,y,t,u,v,r,g,b;
 P operator+(P q)const{return {x+q.x,y+q.y,t+q.t,u+q.u,v+q.v,r+q.r,g+q.g,b+q.b};}
 P operator-(P q)const{return {x-q.x,y-q.y,t-q.t,u-q.u,v-q.v,r-q.r,g-q.g,b-q.b};}
 P operator*(float k)const{return {x*k,y*k,t*k,u*k,v*k,r*k,g*k,b*k};}
};
struct Clip{C vert;U stamp;};
struct Uniform{
 float red,green,blue,metal,glow,tr,tg,tb,edge,kind;
 int base;
};
static U *screen,*texture;
static float *depth,*matrix;
static Uniform *m;
static Clip *cache;
static int W,H;
static float near,cut,ev,walk,ambient,*axis;
static bool fine;
static U stamp=1;
struct Box {float x0,y0,z0,x1,y1,z1;};
struct Plane {float x,y,z,t;};
constexpr U step=144;
static Plane viewPlanes[6];
static int tilesW,tilesH;
static float *tiles;
static bool useZ;
static bool visible(const Box& b){
 if(b.y0>cut)return false;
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
 for(int j=top;j<=bottom;j++)for(int i=left;i<=right;i++)if(tiles[i+j*tilesW]<limit)return true;
 return false;
}
inline float film(float x){
 x=max(0,x-.0029f);
 float y=root(x*(1.715f*x+.062f)/(x*(1.54f*x+.78f)+.155f));
 return min(1.f,y*(1.16f-.16f*y)+.011f);
}
inline C transform(const V& v){
 auto f=[&v](int i){
  return v.x*matrix[i]+v.y*matrix[i+4]+v.z*matrix[i+8]+matrix[i+12];
 };
 float x=f(0),y=f(1),w=f(3);
 const float s=(v.rgba>>24)*(m->kind>=3.f&&m->kind<3.5f?.0093f:.005f);
 int nx=(signed char)v.n,ny=(signed char)(v.n>>8),nz=(signed char)(v.n>>16);
 float nl=max(0.f,(-nx*.54f+ny*.855f+nz*.63f)*.00661f);
 float sun=v.n>0xffffff?nl:0.f;
 if(cut<100.f)sun=.62f*sun+.38f*max(.0f,ny*.0073f+nz*.00178f);
 bool lead=m->kind>2.59f&&m->kind<2.69f;
 if(lead)sun=.91f*nl+.09f*sun;
 float A=ambient+.17f*m->metal;
 bool surround=m->edge>.5f;
 if(surround&&m->kind<3.f)sun=sun*.65f+nl*.35f;
 if(!fine&&walk<.1f&&v.y>19.76f&&!surround&&!lead){
   sun=sun*.39f+nl*.61f;
   A+=.038f;
 }
 float Sun=1.99f*sun,add=m->glow+.019f*m->metal+(surround?.061f:0.f);
 float light=ev;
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
 float r=film(sq(s*m->red)*(A*sq(float(component(v.rgba,0))*.00847f)+Sun+add)*light);
 float g=film(sq(s*m->green)*(A*sq(float(component(v.rgba,8))*.00847f)+Sun*.778f+add)*light);
 float b=film(sq(s*m->blue)*(A*sq(float(component(v.rgba,16))*.00847f)+Sun*.565f+add)*light);
 if(lead){
   float factor=.007874f;
   float X=nx*factor,Y=ny*factor,Z=nz*factor;
   float hx=axis[0]-v.x,hy=axis[1]-v.y,hz=axis[2]-v.z;
   float k=ifast(root(sq(hx)+sq(hy)+sq(hz)));
   hx=hx*k-.451f;hy=hy*k+.718f;hz=hz*k+.529f;
   float p=sat((X*hx+Y*hy+Z*hz)*ifast(root(sq(hx)+sq(hy)+sq(hz))));
   p=sq(sq(sq(sq(p))));
   float bright=.104f*p+.026f*sq(sq(p));
   r=.814f*r+.129f+bright;g=.814f*g+.153f+bright;b=.814f*b+.191f+bright;
 }
 if(m->kind>3.5f){
  float leaf=.54f+.00153f*ny;
  r=s*(leaf+.71f*nl);g=s*(leaf+.62f*nl);b=s*(leaf+.533f*nl);
 }
 return {x,y,w,v.y,v.u,v.v,r*m->tr,g*m->tg,b*m->tb};
}
inline P project(const C& c){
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
inline U bilinear(U *map,int k,float s,float t){
 U mask=(1u<<k)-1;
 s+=65535.5f;t+=65535.5f;
 U u=U(int(s)),v=U(int(t)),dx=U(int((s-int(s))*256))&255,dy=U(int((t-int(t))*256))&255;
 U x=u&mask,y=(v&mask)<<k,X=(u+1)&mask,Y=((v+1)&mask)<<k;
 return interpolateColor(interpolateColor(map[y+x],map[y+X],dx),interpolateColor(map[Y+x],map[Y+X],dx),dy);
}
inline void span(int y,const P& a,const P& d,float x0,float x1,int k,U *map){
 int x=ceilInt(max(.0f,x0)),end=ceilInt(min(float(W),x1));
 if(x>=end)return;
 const float s=x-a.x;
 float t=a.t+d.t*s,u=a.u+d.u*s,v=a.v+d.v*s,r=a.r+d.r*s,g=a.g+d.g*s,b=a.b+d.b*s;
 int i=y*W+x;
 const U n=(1u<<k),mask=n-1;
 const bool leaf=m->kind>3.5f,soften=fine&&!leaf;
 const U alpha=m->edge>1.5f?0xc0000000u:m->edge>.5f?0x80000000u:0xff000000u;
 for(;x<end;x++,i++){
  if(t>depth[i]){
   float scale=float(n)/t;
   U ux=U(int(u*scale+16384.f))&mask,vy=U(int(v*scale+16384.f))&mask;
   U sample=soften?bilinear(map,k,u*scale,v*scale):map[ux+(vy<<k)];
   if(!leaf||(sample>>24)>=77u){
    depth[i]=t;
    U R=byte(component(sample,0)*r),G=byte(component(sample,8)*g),B=byte(component(sample,16)*b);
    screen[i]=R+(G<<8)+(B<<16)+alpha;
   }
  }
  t+=d.t;u+=d.u;v+=d.v;r+=d.r;g+=d.g;b+=d.b;
 }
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
 int k=m->base;
 float sqpx=float(1u<<(k+k))*lod;
 U* map=texture;
 while(k>2&&sqpx>2.82f){map+=1u<<(k+k);--k;sqpx*=.25f;}
 int split=ceilInt(min(float(H),max(.0f,b.y)));
 float qx=q.x*ifast(q.y),rx=(c.x-b.x)*ifast(c.y-b.y);
 for(int y=start;y<end;y++){
  P l=a+longEdge*(y-a.y);
  float x=y<split?a.x+qx*(y-a.y):b.x+rx*(y-b.y);
  span(y,l,dx,min(l.x,x),max(l.x,x),k,map);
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
#include "atmosphere.h"
extern "C" {
void setup(U *dest,float *depthmap,int width,int height,float *vp,float clipping,float section,float exposure,float interior,Clip *temp,float* direction,int quality){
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
 Uniform mat{};mat.base=5;
 m=&mat;texture=pixels;
 auto point=[](float* p)->C{
   auto f=[&p](int i){return p[0]*matrix[i]+p[1]*matrix[i+4]+p[2]*matrix[i+8]+matrix[i+12];};
   return {f(0),f(1),f(3),cut,p[0]*4.f,p[2]*3.16f,1.f,1.f,1.f};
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
void hierarchy(float* target){
 tiles=target;tilesW=(W+7)>>3;tilesH=(H+7)>>3;useZ=true;
 for(int y=0;y<tilesH;y++)for(int x=0;x<tilesW;x++){
  float k=1.e6f;
  int y0=y*8,x0=x*8,w=min(W,x0+8),h=min(H,y0+8);
  for(int j=y0;j<h;j++){
   auto q=depth+j*W;
   for(int i=x0;i<w;i++)if(q[i]<k)k=q[i];
   if(!k)break;
  }
  tiles[y*tilesW+x]=k;
 }
}
U batch(V* vertices,U *id,U count,Uniform *params,U *pixels,Box *boxes){
 m=params;texture=pixels;stamp++;
 auto read=[&](U i)->const C& {
  Clip& d=cache[i];
  if(d.stamp!=stamp){d.stamp=stamp;d.vert=transform(vertices[i]);}
  return d.vert;
 };
 U seen=0;
 for(U start=0;start<count;start+=step){
  if(boxes&&!visible(*boxes++))continue;
  U end=start+step<count?start+step:count;
  seen+=end-start;
  for(U i=start;i<end;i+=3)draw(read(id[i]),read(id[i+1]),read(id[i+2]));
 }
 return seen;
}
}
