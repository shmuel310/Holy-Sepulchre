// Orthographic inspection of textured survey meshes. The light has its
// own depth buffer in the plane perpendicular to its rays. All lengths
// normalized by the longest axis of the unrotated source.
using U=unsigned;
using S=unsigned short;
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
struct Vertex{V p; float u,v;V n;};
struct Matrix{
 V a,b,c;
 V apply(V x)const{return {a.dot(x),b.dot(x),c.dot(x)};}
};
static Matrix camera,light;
static int W,H,size,mode;
static float cx,cy,scale;
static V scale0;
static float *depth,*shadows;
static U *out;
static Vertex *verts;
static float fog;
static float lightScale;
static float lightX,lightY;
static constexpr float inv=1.f/65535.f;
static V projectLight(V p){return (light.apply(p)*lightScale)+V{lightX,lightY,0};}
extern "C"{
void begin(U *dest,float *z,float *shadow,Vertex *vertices,int w,int h,int wh,float *params,int material){
 W=w;H=h;size=wh;mode=material;out=dest;depth=z;shadows=shadow;verts=vertices;
 cx=params[0];cy=params[1];scale=params[2];
 scale0={params[3],params[4],params[5]};
 float a=params[6],b=params[7],e=params[8],f=params[9];
 // Compose the camera with the object's upright reference frame.
 auto base=[&](float p,float q,float r)->V{
  V u{params[14],params[15],params[16]},v{params[17],params[18],params[19]},w{params[20],params[21],params[22]};
  return u*p+v*q+w*r;
 };
 camera={base(b,0,-a),base(-a*e,f,-b*e),base(a*f,e,b*f)};
 V ray=V{params[10],params[11],params[12]}.unit();
 const V ortho=V{ray.y,-ray.x,0}.unit();
 light={ortho,ray.cross(ortho),ray};
 lightScale=.66f*(size-1);lightX=lightY=.5f*(size-1);
 fog=params[13];
 __builtin_memset(dest,0,4*W*H);
 for(int i=0;i<W*H;i++)depth[i]=-1.e6f;
 if(mode)for(int i=0;i<size*size;i++)shadow[i]=-1.e6f;
}
void transform(const S *buffer,int count,int shadow){
 for(int i=0;i<count;i++){
  const S *k=buffer+i*6;
  V base={(inv*k[0]-.5f)*scale0.x,(inv*k[1]-.5f)*scale0.y,(inv*k[2]-.5f)*scale0.z};
  const V p=camera.apply(base);
  if(shadow){
   verts[i].p=projectLight(p);
   continue;
  }
  Vertex& v=verts[i];
  v.p={cx+p.x*scale,cy-p.y*scale,p.z};
  v.u=k[3]*(1024.f*inv)-.5f;v.v=k[4]*(1024.f*inv)-.5f;
  if(mode){
   float x=(k[5]&255)*(2.f/255.f)-1.f,y=(k[5]>>8)*(2.f/255.f)-1.f;
   const float z=1.f-absf(x)-absf(y);
   if(z<0){
    const float a=(1-absf(y))*sign(x);
    y=(1-absf(x))*sign(y);x=a;
   }
   v.n=camera.apply(V{x,y,z}.unit());
  }
 }
}
}
inline V rgb(U a){return {float(a&255),float((a>>8)&255),float((a>>16)&255)};}
inline U store(V a){
 return U(minf(255,a.x+.5f))|(U(minf(255,a.y+.5f))<<8)|(U(minf(255,a.z+.5f))<<16)|0xff000000u;
}
inline V mix(V a,V b,float u){return a+(b-a)*u;}
inline V sample(const U* data,float x,float y){
 x=minf(1022.9999f,maxf(0,x));y=minf(1022.9999f,maxf(0,y));
 const int a=int(x),b=int(y),i=b*1024+a;
 return mix(mix(rgb(data[i]),rgb(data[i+1]),x-a),mix(rgb(data[i+1024]),rgb(data[i+1025]),x-a),y-b);
}
inline float visible(V p,float n){
 V s=projectLight(p);
 int ix=floori(s.x),iy=floori(s.y);
 if(ix<1||iy<1||ix>=size-2||iy>=size-2)return 1;
 // Slope-scaled shadow bias in light pixels.
 float bias=.72f+minf(2.8f,.8f/(absf(n)+.13f));
 float sum=0;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float dz=shadows[(iy+i)*size+ix+j]-s.z;
  sum+=saturate(1.f-(dz-bias)*.58f);
 }
 return sum/9.f;
}
template<bool project> inline void draw(const Vertex& a,const Vertex& b,const Vertex& c,const U *texture){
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
 for(int y=top;y<=bottom;y++){
  float q=(left-a.p.x)*dbx+(y-a.p.y)*dby,r=(left-a.p.x)*dcx+(y-a.p.y)*dcy;
  int i=y*w+left;
  for(int x=left;x<=right;x++,i++,q+=dbx,r+=dcx){
   const float t=1-q-r;
   if(q<-.00004f||r<-.00004f||t<-.00004f)continue;
   float z=a.p.z+B.z*q+C.z*r;
   if(project){
    shadows[i]=maxf(z,shadows[i]);
    continue;
   }
   if(z<=depth[i])continue;
   depth[i]=z;
   V color;
   if(mode==2)color={215.f,198.f,168.f};
   else color=sample(texture,a.u*t+b.u*q+c.u*r,a.v*t+b.v*q+c.v*r);
   if(mode){
    auto n=(a.n*t+b.n*q+c.n*r).unit();
    if(n.z<0)n=n*-1.f;
    float incidence=n.dot(light.c);
    const V p={(x-cx)/scale,(cy-y)/scale,z};
    float lightness=visible(p,incidence)*maxf(0,incidence);
    float cavity=.35f+.65f*n.z;
    float brightness=(mode==2?.574f:.686f)*cavity+(mode==2?.945f:.676f)*lightness;
    V halfway=(light.c+V{0,0,1}).unit();
    float h=saturate(halfway.dot(n));h*=h;h*=h;h*=h;h*=h;h*=h;
    float spark=h*lightness*(mode==2?23:12);
    // Roll off highlights so lifting the fill does not clip pale marble.
    float peak=maxf(color.x,maxf(color.y,color.z))*brightness;
    if(peak>216.f)brightness*=(216.f+39.f*(peak-216.f)/(peak-177.f))/peak;
    color=color*brightness+V{spark,spark,spark};
   }
   out[i]=store(color*fog);
  }
 }
}
extern "C" void triangles(const U *indices,int n,const U *texture,int shadow){
 if(shadow){
  for(int i=0;i<n;i+=3)draw<true>(verts[indices[i]],verts[indices[i+1]],verts[indices[i+2]],nullptr);
 }else{
  for(int i=0;i<n;i+=3)draw<false>(verts[indices[i]],verts[indices[i+1]],verts[indices[i+2]],texture);
 }
}
