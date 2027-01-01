// Study of the low doorway. The same lighting convention as carving.cpp,
// with full-size maps, model coordinates, section planes and depth readback.
using U=unsigned;
struct V{
 float x,y,z;
 V operator*(float a)const{return {x*a,y*a,z*a};}
 V operator+(V q)const{return {x+q.x,y+q.y,z+q.z};}
 V operator-(V q)const{return {x-q.x,y-q.y,z-q.z};}
 float dot(V q)const{return x*q.x+y*q.y+z*q.z;}
 V cross(V q)const{return {y*q.z-z*q.y,z*q.x-x*q.z,x*q.y-y*q.x};}
 V unit()const{return *this*(1.f/__builtin_sqrtf(dot(*this)+1.e-20f));}
};
constexpr float absf(float x){return __builtin_fabsf(x);}
constexpr float minf(float x,float y){return x<y?x:y;}
constexpr float maxf(float x,float y){return x>y?x:y;}
constexpr float sign(float x){return x<0?-1.f:1.f;}
constexpr float saturate(float f){return maxf(0.f,minf(f,1.f));}
inline int floori(float v){return int(__builtin_floorf(v));}
inline int ceili(float v){return int(__builtin_ceilf(v));}
struct Vertex{V p,q,n; float u,v,value;};
struct Matrix{
 V a,b,c;
 V apply(V x)const{return {a.dot(x),b.dot(x),c.dot(x)};}
};
struct Packed{
 short x,y,z;
 unsigned char nx,ny;
 short u,v;
 unsigned char r,g,b,a;
};
static_assert(sizeof(Packed)==16);
static Matrix camera,light;
static V origin;
static int W,H,size,mode;
static float cx,cy,scale,clip,edge,lip;
static float *depth,*shadows;
static U *out;
static Vertex *verts;
static const unsigned char *labels;
static const short *front,*input;
static float lightScale,lightX;
static bool crop,mark;
static V projectLight(V p){return (light.apply(p)*lightScale)+V{lightX,lightX,0};}
extern "C"{
void begin(U *dest,float *z,float *shadow,Vertex *vertices,int w,int h,int wh,float *params,
           int material,const unsigned char *layer,const short *reference,const short *observed){
 W=w;H=h;size=wh;mode=material;out=dest;depth=z;shadows=shadow;verts=vertices;
 labels=layer;front=reference;input=observed;
 cx=params[0];cy=params[1];scale=params[2];
 origin={params[3],params[4],params[5]};
 camera={{params[6],params[7],params[8]},{params[9],params[10],params[11]},{params[12],params[13],params[14]}};
 V ray=V{params[15],params[16],params[17]}.unit();
 const V ortho=V{ray.y,-ray.x,0}.unit();
 light={ortho,ray.cross(ortho),ray};
 lightScale=.357f*(size-1);
 lightX=.5f*(size-1);
 clip=params[18];edge=params[19];lip=params[20];
 crop=params[21]>.5f;mark=params[22]>.5f;
 __builtin_memset(dest,0,4*W*H);
 for(int i=0;i<W*H;i++)depth[i]=-1.e6f;
 if(size)for(int i=0;i<size*size;i++)shadow[i]=-1.e6f;
}
void transform(const Packed *buffer,int count,const float *f,int shadow){
 const V center={f[0],f[1],f[2]},s={f[3],f[4],f[5]};
 const float uv=1.f/f[6];
 // Front projection looks west. Positive local X is north and Z east.
 for(int i=0;i<count;i++){
  const auto &k=buffer[i];
  V q={-center.z-k.z*s.z,center.y+k.y*s.y,center.x+k.x*s.x};
  Vertex& v=verts[i];
  v.q=q;
  const V p=camera.apply(q-origin);
  if(shadow){
   v.p=projectLight(camera.apply(q-(crop?V{-.04f,.77f,-.38f}:V{-.04f,1.23f,.045f})));
   continue;
  }
  v.p={cx+p.x*scale,cy-p.y*scale,p.z};
  v.u=k.u*uv;v.v=1.f-k.v*uv;v.value=(k.a&127)*.01f;
  float x=k.nx/127.f-1.f,y=k.ny/127.f-1.f;
  const float z=1.f-absf(x)-absf(y);
  if(z<0){
   float a=(1-absf(y))*sign(x);
   y=(1-absf(x))*sign(y);x=a;
  }
  v.n=camera.apply(V{-z,y,x}.unit());
 }
}
}
inline V rgb(U a){return {float(a&255),float((a>>8)&255),float((a>>16)&255)};}
inline U store(V a){
 return U(minf(255,maxf(0,a.x+.5f)))|(U(minf(255,maxf(0,a.y+.5f)))<<8)|(U(minf(255,maxf(0,a.z+.5f)))<<16)|0xff000000u;
}
inline V mix(V a,V b,float u){return a+(b-a)*u;}
inline V product(V a,V b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
inline V sample(const U* data,float x,float y,int w,int h,bool art){
 if(!art){x-=__builtin_floorf(x);y-=__builtin_floorf(y);}
 x=minf(w-1.001f,maxf(0,x*w-.5f));y=minf(h-1.001f,maxf(0,y*h-.5f));
 const int a=int(x),b=int(y),i=b*w+a;
 return mix(mix(rgb(data[i]),rgb(data[i+1]),x-a),mix(rgb(data[i+w]),rgb(data[i+w+1]),x-a),y-b);
}
inline float visible(V local,float n){
 if(!size)return 1;
 V s=projectLight(camera.apply(local-(crop?V{-.04f,.77f,-.38f}:V{-.04f,1.23f,.045f})));
 int ix=floori(s.x),iy=floori(s.y);
 if(ix<1||iy<1||ix>=size-2||iy>=size-2)return 1;
 float bias=.72f+minf(2.8f,.8f/(absf(n)+.13f));
 float sum=0;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float dz=shadows[(iy+i)*size+ix+j]-s.z;
  sum+=saturate(1.f-(dz-bias)*.58f);
 }
 return sum/9.f;
}
// Only colour the facing surface at each frontal sample. The evidence
// belongs to the projected column, not necessarily a particular mesh part.
inline V classify(V q){
 const int x=floori((q.x+.716f)*500.f+.5f),y=floori((2.338f-q.y)*500.f+.5f);
 const V plain{115,110,103};
 if(x<0||x>=681||y<0||y>=831)return plain;
 const int cell=y*681+x;
 const int c=labels[cell]&7;
 if(!c||absf(front[cell]*.0001f-q.z)>.006f)return plain;
 if(mode==3){
   if(c==1)return {205,166,133};
   if(c==2)return {236,150,49};
   if(c==3)return {99,188,180};
   return {30,125,125};
 }
 if(c<3)return {145,135,120};
 const float offset=absf(float(front[cell]-input[cell]));
 if(offset<30)return {62,153,144};
 if(offset<100)return {181,194,132};
 if(offset<300)return {239,165,63};
 return {208,72,41};
}
template<bool project> inline void draw(const Vertex& a,const Vertex& b,const Vertex& c,const U *texture,const float *mat){
 const int w=project?size:W,h=project?size:H;
 int top=ceili(maxf(0,minf(a.p.y,minf(b.p.y,c.p.y))));
 int bottom=floori(minf(h-1,maxf(a.p.y,maxf(b.p.y,c.p.y))));
 int left=ceili(maxf(0,minf(a.p.x,minf(b.p.x,c.p.x))));
 int right=floori(minf(w-1,maxf(a.p.x,maxf(b.p.x,c.p.x))));
 if(top>bottom||left>right)return;
 const V B=b.p-a.p,C=c.p-a.p;
 const float area=B.x*C.y-B.y*C.x;
 if(absf(area)<.000001f)return;
 const float invA=1.f/area,dbx=C.y*invA,dby=-C.x*invA,dcx=-B.y*invA,dcy=B.x*invA;
 const V tint={mat[7],mat[8],mat[9]};
 const bool art=mat[12]>.5f;
 const int tw=int(mat[10]),th=int(mat[11]);
 for(int y=top;y<=bottom;y++){
  float q=(left-a.p.x)*dbx+(y-a.p.y)*dby,r=(left-a.p.x)*dcx+(y-a.p.y)*dcy;
  int i=y*w+left;
  for(int x=left;x<=right;x++,i++,q+=dbx,r+=dcx){
   const float t=1-q-r;
   if(q<-.00004f||r<-.00004f||t<-.00004f)continue;
   float z=a.p.z+B.z*q+C.z*r;
   if(z<=(project?shadows[i]:depth[i]))continue;
   const V local=a.q*t+b.q*q+c.q*r;
   if(local.x<-.8f||local.x>.72f||local.y<(crop?.102f:.112f)||local.y>2.349f||local.z<(crop?-1.12f:-.24f)||local.z>.327f)continue;
   if(crop&&local.y>clip)continue;
   if(project){
    shadows[i]=z;
    continue;
   }
   depth[i]=z;
   V color;
   if(mode>=3)color=classify(local);
   else if(mode==2)color={211.f,196.f,169.f};
   else{
    const V map=sample(texture,a.u*t+b.u*q+c.u*r,a.v*t+b.v*q+c.v*r,tw,th,art);
    const float lightness=minf(1.16f,maxf(.65f,a.value*t+b.value*q+c.value*r));
    color=product(map,tint)*lightness;
   }
   auto n=(a.n*t+b.n*q+c.n*r).unit();
   if(n.z<0)n=n*-1.f;
   float incidence=n.dot(light.c);
   float lightness=visible(local,incidence)*maxf(0,incidence);
   float cavity=.42f+.58f*n.z;
   float brightness=(mode==2?.574f:.75f)*cavity+(mode==2?.945f:.64f)*lightness;
   if(mode>=3)brightness=.78f+.14f*n.z+.3f*lightness;
   V halfway=(light.c+V{0,0,1}).unit();
   float h=saturate(halfway.dot(n));h*=h;h*=h;h*=h;h*=h;h*=h;
   float spark=h*lightness*(mode==2?19:8);
   float peak=maxf(color.x,maxf(color.y,color.z))*brightness;
   if(peak>216.f)brightness*=(216.f+39.f*(peak-216.f)/(peak-177.f))/peak;
   color=color*brightness+V{spark,spark,spark};
   if(mark){
    float t=absf(local.y-clip);
    if(t<edge)color=t<edge*.52f?V{255,221,108}:V{103,60,17};
    else if(crop&&t<lip)color=mix(color,{220,129,28},.8f*(lip-t)/lip);
   }
   out[i]=store(color);
  }
 }
}
extern "C" void triangles(const U *indices,int n,const U *texture,const float *mat,int shadow){
 if(shadow){
  for(int i=0;i<n;i+=3)draw<true>(verts[indices[i]],verts[indices[i+1]],verts[indices[i+2]],nullptr,mat);
 }else{
  for(int i=0;i<n;i+=3)draw<false>(verts[indices[i]],verts[indices[i+1]],verts[indices[i+2]],texture,mat);
 }
}
