// Orthographic viewer for the released architectural triangle packets.
// Freestanding WebAssembly, with a directional shadow map and fine relief.
using U=unsigned;
using I=int;
using Byte=unsigned char;
static inline float min(float a,float b){return a<b?a:b;}
static inline float max(float a,float b){return a>b?a:b;}
static inline float absf(float a){return __builtin_fabsf(a);}
static inline float saturate(float p){return min(1,max(0,p));}
static inline float sq(float p){return p*p;}
static inline float root(float a){return __builtin_sqrtf(a);}
static inline float floorf_(float a){return __builtin_floorf(a);}
static inline float frac(float a){return a-floorf_(a);}
static inline float smooth(float a,float b,float x){
 float t=saturate((x-a)/(b-a));return t*t*(3-2*t);
}
struct V {
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 V operator*(V v)const{return {x*v.x,y*v.y,z*v.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V unit() const{return *this*(1.f/root(max(1.e-12f,dot(*this))));}
};
static V mix(V a,V b,float v){return a+(b-a)*v;}
struct Vertex {V p,n;float u,v,tint;};
struct Tri {U x,y,z,m;};
struct Surface {V tone;float polish;U texture,w,h,zone;};
struct Camera {V x,y,z;float midX,midY,scale;};
struct Frame {
 U nv,nt,W,H,S,mask,mode,quick;
 Camera cam,lamp;
 V halfway,fill;
 float intensity;
};
struct Sample {float z;U face;float a,b;};
static Vertex* vertices;
static Tri* faces;
static Surface* table;
static Frame* view;
static V *points;
static U *target;
static float *depth;
static Sample *visible;
static inline V convert(Camera cam,V p){
 return {cam.midX+cam.scale*cam.x.dot(p),cam.midY-cam.scale*cam.y.dot(p),cam.z.dot(p)};
}
static inline V unpack(U p){
 return {float(p&255),float((p>>8)&255),float((p>>16)&255)};
}
static inline U pack(V c){
 return U(min(255.f,max(0.f,c.x+.5f)))|(U(min(255.f,max(0.f,c.y+.5f)))<<8)|(U(min(255.f,max(0.f,c.z+.5f)))<<16)|0xff000000u;
}
template<bool shadow> void project(){
 const auto& f=*view;
 const U W=shadow?f.S:f.W,H=shadow?f.S:f.H;
 Camera cam=shadow?f.lamp:f.cam;
 if(shadow){
  for(U i=0;i<W*H;i++)depth[i]=-200.f;
 }else for(U i=0;i<W*H;i++)visible[i].z=-200.f;
 for(U i=0;i<f.nv;i++)points[i]=convert(cam,vertices[i].p);
 for(U i=0;i<f.nt;i++){
  const Tri &tri=faces[i];
  if(!(table[tri.m].zone&f.mask))continue;
  const V a=points[tri.x],b=points[tri.y],c=points[tri.z];
  int x0=I(max(0,min(a.x,min(b.x,c.x)))),x1=I(min(W-1,max(a.x,max(b.x,c.x))));
  int y0=I(max(0,min(a.y,min(b.y,c.y)))),y1=I(min(H-1,max(a.y,max(b.y,c.y))));
  if(x0>x1||y0>y1)continue;
  const V e=b-a,g=c-a;
  const float det=e.x*g.y-e.y*g.x;
  if(absf(det)<1.e-6f)continue;
  float k=1.f/det;
  const float bx=g.y*k,by=-g.x*k,cx=-e.y*k,cy=e.x*k;
  for(int y=y0;y<=y1;y++){
   const float v=(y+.5f)-a.y;
   U j=y*W+x0;
   for(int x=x0;x<=x1;x++,j++){
    const float u=(x+.5f)-a.x;
    const float p=bx*u+by*v,q=cx*u+cy*v;
    if(p<-.000015f||q<-.000015f||p+q>1.000015f)continue;
    const float z=a.z+p*e.z+q*g.z;
    if(shadow){
     depth[j]=max(z,depth[j]);
    }else if(z>visible[j].z){
     visible[j]={z,i,p,q};
    }
   }
  }
 }
}
static inline float light(V p,V n){
 const auto& f=*view;
 if(f.quick)return .92f;
 V st=convert(f.lamp,p+n*.0025f);
 int x=I(st.x),y=I(st.y),S=f.S;
 if(x<2||y<2||x>=S-2||y>=S-2)return 1;
 float k=saturate(n.dot(f.lamp.z));
 float bias=.0012f+(2.3f-2.1f*k)/f.lamp.scale;
 float visibility=0.f;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
   float r=st.z-depth[(y+j)*S+x+i];
   float w=(3-absf(float(i)))*(3-absf(float(j)));
   visibility+=w*smooth(-2.2f*bias,-bias,r);
 }
 return visibility*(1.f/81.f);
}
static inline V pixel(const Surface& m,float u,float v){
 if(!m.texture)return m.tone;
 auto im=(U*)m.texture;
 float a=frac(u)*m.w-.5f,b=frac(-v)*m.h-.5f;
 int x=I(floorf_(a)),y=I(floorf_(b));
 a-=x;b-=y;
 if(x<0)x=m.w-1;
 if(y<0)y=m.h-1;
 U p=(U(x)+1==m.w?0:x+1),q=(U(y)+1==m.h?0:y+1);
 return m.tone*mix(mix(unpack(im[y*m.w+x]),unpack(im[y*m.w+p]),a),
                   mix(unpack(im[q*m.w+x]),unpack(im[q*m.w+p]),a),b);
}
// Screen-space accessibility at three physical radii. Estimate the local
// horizon on each side of the sample, attenuating remote occluders.
static float cavity(int x,int y,V n,float z){
 const auto& f=*view;
 const int W=f.W,H=f.H;
 const V nx=f.cam.x,ny=f.cam.y,nz=f.cam.z;
 const float a=n.dot(nx),b=-n.dot(ny),c=n.dot(nz);
 const float step=1.f/f.cam.scale;
 const int r0=I(max(1.1f,.018f*f.cam.scale)),r1=I(max(2.1f,.053f*f.cam.scale)),r2=I(max(4.1f,.146f*f.cam.scale));
 float count=0;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  if(!i&&!j)continue;
  float top=0;
  for(int k=0;k<3;k++){
   const int r=k==0?r0:k==1?r1:r2;
   int u=x+i*r,v=y+j*r;
   if(u<0||v<0||u>=W||v>=H)continue;
   float dz=visible[v*W+u].z-z;
   if(absf(dz)>.39f)continue;
   const float dist2=sq(dz)+(i*i+j*j)*sq(r*step);
   float dot=a*(i*r*step)+b*(j*r*step)+c*dz;
   float access=(dot-.00128f)/root(dist2+.00001f);
   top=max(top,(access-.07f)*(1-smooth(.005f,.141f,dist2)));
  }
  count+=top;
 }
 return max(.39f,1.f-.158f*count);
}
static V shade(int x,int y,const Sample& s){
 const auto& f=*view;
 const Tri tri=faces[s.face];
 const auto& m=table[tri.m];
 const auto &A=vertices[tri.x],&B=vertices[tri.y],&C=vertices[tri.z];
 const float a=1-s.a-s.b,b=s.a,c=s.b;
 V n=(A.n*a+B.n*b+C.n*c).unit();
 const V p=A.p*a+B.p*b+C.p*c;
 if(n.dot(f.cam.z)<0)n=n*(-1);
 const float u=A.u*a+B.u*b+C.u*c,v=A.v*a+B.v*b+C.v*c;
 const float tint=A.tint*a+B.tint*b+C.tint*c;
 float occ=f.quick?1.f:cavity(x,y,n,s.z);
 if(f.mode==2u){
  const float local=smooth(-1.1f,1.1f,n.dot(f.lamp.z));
  return V{189,207,197}*(.21f+.97f*local)*occ+V{4,18,19};
 }
 const float vis=light(p,n);
 const float nl=saturate(n.dot(f.lamp.z)),ks=saturate(n.dot(f.halfway));
 float back=saturate(n.dot(f.fill));
 float rim=1-saturate(n.dot(f.cam.z));rim*=rim;
 float glow=f.intensity*(.59f+.12f*n.y+.12f*back);
 float direct=f.intensity*nl*(.65f+.35f*nl)*vis;
 const float polished=m.polish;
 const float gloss=direct*sq(sq(sq(sq(ks))))*(14.f+32.f*polished);
 V base=(f.mode==1?V{220.f,216.f,207.f}:pixel(m,u,v))*tint;
 V fill=V{.759f,.782f,.81f}*glow+V{.11f,.08f,.05f}*saturate(-n.y);
 V key=V{.652f,.625f,.552f}*direct;
 V result=base*(fill+key)*(occ*.88f+.12f)+V{1.f,.959f,.882f}*(gloss+rim*(12.f+33.f*back))*occ;
 auto curve=[](float q){return q<204?q:204+51*(1-51/(q-153));};
 return {curve(result.x),curve(result.y),curve(result.z)};
}
extern "C" void setup(Vertex* v,Tri* t,Surface* m,Frame* f,V* p,U* pixels,float* z,Sample* hits){
 vertices=v;faces=t;table=m;view=f;points=p;target=pixels;depth=z;visible=hits;
}
extern "C" void draw(){
 if(!view->quick&&view->mode!=2)project<true>();
 project<false>();
 const U W=view->W,H=view->H;
 for(U y=0;y<H;y++)for(U x=0;x<W;x++){
  const U i=y*W+x;
  const Sample s=visible[i];
  target[i]=s.z< -100?0u:pack(shade(x,y,s));
 }
}
extern "C" U pick(U x,U y,float* values){
 if(x>=view->W||y>=view->H)return 0;
 const Sample s=visible[y*view->W+x];
 if(s.z< -100)return 0;
 const Tri tri=faces[s.face];
 const V p=vertices[tri.x].p*(1-s.a-s.b)+vertices[tri.y].p*s.a+vertices[tri.z].p*s.b;
 values[0]=p.x;values[1]=p.y;values[2]=p.z;
 return tri.m+1;
}
