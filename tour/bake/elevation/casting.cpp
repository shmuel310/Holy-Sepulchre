// Orthographic and photographic metalwork study. Work entirely in the
// calibrated north, up and east frame. No survey observations are edited.
// The studio environment and occlusion are illustrative lighting.
using U = unsigned;
using B = unsigned char;
constexpr float mn(float a,float b){return a<b?a:b;}
constexpr float mx(float a,float b){return a>b?a:b;}
constexpr int low(int a,int b){return a<b?a:b;}
constexpr int high(int a,int b){return a>b?a:b;}
inline float sq(float a){return a*a;}
inline float clip(float a){return mn(1.f,mx(a,0.f));}
inline float absf(float a){return __builtin_fabsf(a);}
inline float root(float v){return __builtin_sqrtf(v);}
inline float fourth(float x){return sq(sq(x));}
inline float gate(float a,float b,float x){float t=clip((x-a)/(b-a));return sq(t)*(3-2*t);}
struct V{
 float x,y,z;
 V operator+(V v)const{return {x+v.x,y+v.y,z+v.z};}
 V operator-(V v)const{return {x-v.x,y-v.y,z-v.z};}
 V operator*(float t)const{return {x*t,y*t,z*t};}
 V mult(V v)const{return {x*v.x,y*v.y,z*v.z};}
 float dot(V v)const{return x*v.x+y*v.y+z*v.z;}
 V unit()const{return *this*(1.f/root(dot(*this)+1e-24f));}
};
struct Camera{
 V origin,r,u,d;
 float scale,px,py,ctrl,f,cx,cy,k;
 V sun;
 float gain;
};
struct Material{V colour;float metal,rough,texture,glow;};
struct Vertex{V p,n;float x,y;};
struct Range{int first,n,id,m;};
struct Point{float x,y,z;};
struct Pixel{U normal;U pigment;};
static_assert(sizeof(Vertex)==32&&sizeof(Pixel)==8);
static const Vertex* verts;
static const U *indices,*texture;
static const Material *materials;
static const Range *ranges;
static int size,nGroups,tw,th,W,H,sel,solo,grey,fast;
static const Camera *cam;
static Point *projected;
static Pixel *record;
static float *zbuffer;
static B *ids;
static U *rgba;
inline U byte(float x){return (U)mx(0,mn(255,x+.5f));}
inline V rgb(U x){return {(float)(x&255),(float)((x>>8)&255),(float)((x>>16)&255)};}
inline U pack(V c){return byte(c.x)+(byte(c.y)<<8)+(byte(c.z)<<16);}
inline V lerp(V a,V b,float t){return a+(b-a)*t;}
inline V lookup(float u,float v){
 float x=mn(tw-1.001f,mx(0,u*tw-.5f)),y=mn(th-1.001f,mx(0,v*th-.5f));
 int i=(int)x,j=(int)y,q=j*tw+i;
 float dx=x-i,dy=y-j;
 return lerp(lerp(rgb(texture[q]),rgb(texture[q+1]),dx),
             lerp(rgb(texture[q+tw]),rgb(texture[q+tw+1]),dx),dy);
}
extern "C" void setup(const Vertex *a,const U *b,const Range *c,const Material *m,
                      const U *map,int w,int h,int count,int groups,Point* scratch){
 verts=a;indices=b;ranges=c;materials=m;texture=map;tw=w;th=h;
 size=count;nGroups=groups;projected=scratch;
}
static inline void triangle(int id,int mt,int a,int b,int c){
 Point A=projected[a],B0=projected[b],C=projected[c];
 int l=high(0,(int)__builtin_ceilf(mn(A.x,mn(B0.x,C.x))));
 int r=low(W-1,(int)__builtin_floorf(mx(A.x,mx(B0.x,C.x))));
 int t=high(0,(int)__builtin_ceilf(mn(A.y,mn(B0.y,C.y))));
 int h=low(H-1,(int)__builtin_floorf(mx(A.y,mx(B0.y,C.y))));
 if(l>r||t>h)return;
 float ux=B0.x-A.x,uy=B0.y-A.y,vx=C.x-A.x,vy=C.y-A.y;
 float det=ux*vy-uy*vx;
 if(absf(det)<.0000001f)return;
 float inv=1/det;
 ux*=inv;uy*=inv;vx*=inv;vy*=inv;
 const auto m=materials[mt];
 for(int y=t;y<=h;y++){
   float dy=y-A.y;
   for(int x=l;x<=r;x++){
     float dx=x-A.x,s=dx*vy-dy*vx,q=dy*ux-dx*uy,k=1-s-q;
     int i=y*W+x;
     if(mn(k,mn(s,q))<-.000003f)continue;
     const float z=A.z*k+B0.z*s+C.z*q;
     if(z<zbuffer[i])continue;
     const auto &va=verts[a],&vb=verts[b],&vc=verts[c];
     V n=(va.n*k+vb.n*s+vc.n*q).unit();
     if(n.dot(cam->d)<0)n=n*-1;
     V pigment=m.colour;
     if(m.texture>0){
       V tex=lookup(va.x*k+vb.x*s+vc.x*q,va.y*k+vb.y*s+vc.y*q);
       pigment=lerp(pigment,tex,m.texture);
     }
     zbuffer[i]=z;ids[i]=id;
     record[i].pigment=pack(pigment)|(mt<<24);
     record[i].normal=pack(n*127+V{127,127,127});
   }
 }
}
extern "C" void view(const Camera* c,int width,int height,float* depth,Pixel* g,
                    B* tags,U *out,int select,int alone,int style,int draft){
 cam=c;W=width;H=height;sel=select;solo=alone;grey=style;fast=draft;
 zbuffer=depth;record=g;ids=tags;rgba=out;
 for(int i=0;i<W*H;i++){ids[i]=0;depth[i]=-1000;out[i]=0;}
 for(int i=0;i<size;i++){
   V p=verts[i].p-c->origin;
   float x=p.dot(c->r),y=p.dot(c->u),z=p.dot(c->d);
   if(c->ctrl!=0){
     x/=-z;y/=-z;
     float f=c->f*(1+c->k*(x*x+y*y));
     x=c->cx+f*x;y=c->cy+f*y;
   }
   projected[i]={c->px+x*c->scale,c->py+y*c->scale,z};
 }
 for(int i=0;i<nGroups;i++){
   const auto& g=ranges[i];
   if(solo&&g.id!=sel)continue;
   for(int j=g.first;j<g.first+g.n;j+=3)
      triangle(g.id,g.m,indices[j],indices[j+1],indices[j+2]);
 }
}

// Horizon samples around the visible normal. Distance fades in metres.
constexpr int offsets[8][2]={{3,0},{2,2},{0,3},{-2,2},{-3,0},{-2,-2},{0,-3},{2,-2}};
inline float occlusion(int x,int y,int i,V n,float metre){
 V dir={n.dot(cam->r),n.dot(cam->u),n.dot(cam->d)};
 float total=0;
 for(auto& offset:offsets){
   float horizon=0;
   for(float radius=1;radius<.023f*metre+2;radius=radius*2.4f+1){
      int a=(int)(radius*offset[0]*.33334f+.52f*(offset[0]>0?1:-1));
      int b=(int)(radius*offset[1]*.33334f+.52f*(offset[1]>0?1:-1));
      if(x+a<0||y+b<0||x+a>=W||y+b>=H)break;
      int j=(y+b)*W+x+a;
      float dz=zbuffer[j]-zbuffer[i];
      if(absf(dz)>.038f)continue;
      V d={(float)a,(float)b,dz*metre};
      float length=root(d.dot(d));
      horizon=mx(horizon,(dir.dot(d)/length-.09f)*clip(1-length/(.038f*metre)));
   }
   total+=horizon;
 }
 return mx(.26f,1-total*.098f);
}
inline float shadow(int x,int y,int i,float metre){
 const V d=cam->sun;
 float a=d.dot(cam->r),b=d.dot(cam->u),c=d.dot(cam->d);
 if(c<.05f)return 1;
 float sh=0;
 for(float h=2;h<metre*.102f;h=h*1.29f+1.05f){
    int u=(int)(x+a*h+.5f),v=(int)(y+b*h+.5f);
    if(u<0||v<0||u>=W||v>=H)break;
    float dz=(zbuffer[v*W+u]-zbuffer[i])*metre;
    if(dz<.5f||dz>metre*.168f)continue;
    float slope=dz/h;
    sh=mx(sh,clip((slope-c-.145f)*2.05f)*(1-.4f*clip(h/(.058f*metre))));
 }
 return 1-.67f*sh;
}
inline V studio(V r,float rough){
 // Wide cornice, pale side window, lanterns and a warm limestone floor.
 float a=gate(-.08f,.64f,r.y),b=gate(-.21f,-.73f,r.y);
 float band=gate(.037f+rough*.48f,0.f,absf(r.y-.18f));
 float side=gate(.86f-rough*.28f,.967f,r.dot(V{-.857f,.469f,.209f}));
 float sky=gate(.925f-rough*.25f,.98f,r.dot(V{.304f,.873f,-.38f}));
 float window=gate(.055f+rough*.36f,.013f,absf(r.x-.79f))*gate(-.45f,.46f,r.y);
 float e=clip(r.dot(V{.797f,-.408f,.444f}));
 float spot=sq(fourth(fourth(e)));
 return V{.079f,.078f,.075f}+V{.57f,.64f,.74f}*a+V{.42f,.32f,.22f}*b+
   V{.63f,.47f,.32f}*band+V{1.8f,1.89f,2.03f}*side+V{2.4f,2.08f,1.63f}*sky+
   V{1.4f,1.17f,.89f}*window+V{3.18f,1.4f,.54f}*spot;
}
inline float variation(int x,int y,int z){
 U s=U(x)*3067313153u+U(y)*2718142453u+U(z)*1136930381u;
 s=(s^(s>>14))*1635122317u;
 return float(s&4095u)/4095.f-.5f;
}
inline float display(float x){
 x=mx(0,x*cam->gain);
 if(x>.68f)x=.68f+.32f*(1-1/(1+(x-.68f)*3.125f));
 return root(x)*255;
}
extern "C" void finish(){
 const V white={1,1,1};
 const V key=cam->sun;
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   int i=y*W+x;
   if(!ids[i])continue;
   const Pixel& a=record[i];
   V n=(rgb(a.normal)-V{127,127,127}).unit();
   V v=cam->d;
   float metre=cam->scale;
   if(cam->ctrl!=0){
     float dx=((x-cam->px)/cam->scale-cam->cx)/cam->f;
     float dy=((y-cam->py)/cam->scale-cam->cy)/cam->f;
     v=(v-cam->r*dx-cam->u*dy).unit();
     metre*=cam->f/-zbuffer[i];
   }
   const Material m=materials[a.pigment>>24];
   V base=grey?V{.816f,.786f,.729f}:rgb(a.pigment)*(1.f/255);
   const float density=grey?0:m.metal,gloss=grey?.65f:m.rough;
   V point;
   if(cam->ctrl)point=cam->origin+v*(zbuffer[i]/mx(.01f,v.dot(cam->d)));
   else point=cam->origin+cam->r*((x-cam->px)/metre)+cam->u*((y-cam->py)/metre)+cam->d*zbuffer[i];
   if(!grey&&!fast&&density>.6f){
     const float u=variation(int(point.x*167),int(point.y*117),int(point.z*152));
     const float t=variation(int(point.y*819),int(point.z*634),int(point.x*568));
     const float f=variation(int(point.z*1741),int(point.x*2832),int(point.y*2925));
     n=(n+V{f*.06f+u*.034f,t*.058f,u*.036f+f*.03f}).unit();
     base=base*(.942f+.064f*u+.077f*t+.147f*f);
   }
   const float cosine=clip(v.dot(n));
   const float shade=fast?1.f:occlusion(x,y,i,n,metre);
   const float visible=fast?1.f:shadow(x,y,i,metre);
   const V reflection=n*(2*cosine)-v;
   const V half=(key+v).unit();
   const float spec=fourth(fourth(clip(half.dot(n))));
   const float power=spec*spec*spec;
   const float sun=clip(n.dot(key));
   float glint=power*(gloss+fourth(power)*(1-gloss));
   float up=clip(n.y*.5f+.5f);
   V tint=lerp(V{.277f,.194f,.144f},V{.446f,.500f,.578f},up);
   V light=tint+V{1.24f,1.108f,.941f}*(sun*visible);
   float fresnel=fourth(1-cosine)*(1-cosine);
   V albedo=base.mult(base);
   V f=lerp(lerp(white*.036f,albedo,density),white,fresnel*(1-gloss*.6f));
   V env=studio(reflection,gloss)*(1-.21f*gloss)+V{3.4f,3.05f,2.62f}*(visible*glint);
   V colour=(albedo.mult(light)*(1-.75f*density)+f.mult(env))*shade;
   if(!grey){
      // Preserve the photographed artwork under its glazing.
      if(m.texture>.97f)colour=lerp(colour,albedo*(1.17f*shade),.85f);
      if(m.glow>0)colour=colour+albedo*m.glow;
      if(ids[i]==55){
        V q=point-V{-.081f,2.308f,.259f};
        float g=1/(1+q.dot(q)*6088);
        colour=colour+V{.98f,.043f,.004f}*sq(g)*1.9f;
      }
      if(ids[i]==55&&m.metal>.5f){
         float warm=clip(1-(n.y+.4f)*(n.y+.4f));
         colour=colour+V{.059f,.006f,.002f}*warm;
      }
   }
   if(sel&&sel!=ids[i]&&!solo){
     float mono=colour.dot({.23f,.65f,.12f});
     colour=lerp(colour,V{mono,mono,mono},.32f)*.57f;
   }
   rgba[i]=0xff000000u|pack({display(colour.x),display(colour.y),display(colour.z)});
 }
}
