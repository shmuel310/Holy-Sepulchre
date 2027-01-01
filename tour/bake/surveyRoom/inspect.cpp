// One orthographic frame for the St Helena mesh and registered observations.
// Camera coordinates are right, up, toward the viewer. World X is east, Y up
// and Z south. Distances are in metres from the chapel's local origin.
using U=unsigned;
using I=short;
using B=unsigned char;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 V mul(V b)const{return {x*b.x,y*b.y,z*b.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/__builtin_sqrtf(dot(*this)+1.e-24f));}
};
struct M{
 V u,v,d;
 V operator*(V p)const{return {u.dot(p),v.dot(p),d.dot(p)};}
};
struct Box{V lo,hi;};
struct Input{I x,y,z; B a,b; I u,v; B r,g,c,t;};
static_assert(sizeof(Input)==16);
struct Vertex{V p,w,n,light;float u,v;};
struct Screen{
 U *pixels;
 float *depth;
 int *ids;
 int w,h;
 float ox,oy,scale;
};
static Screen frame;
static float *lightMap,ratio,plane,slab,zstep;
static int sw,mode,axis,side,pillar;
static M R,L;
static Box window;
static V centre,sun,specular,focus;
static Vertex *verts;
static const U *image;
static int tw,th;
static bool art,strip;
static V color;
static float gloss,emit;
constexpr float lo(float a,float b){return a<b?a:b;}
constexpr float hi(float a,float b){return a>b?a:b;}
constexpr float clip01(float x){return hi(0,lo(x,1));}
inline float absolute(float x){return __builtin_fabsf(x);}
inline float sign(float x){return x<0?-1.f:1.f;}
inline int floori(float x){return int(__builtin_floorf(x));}
inline int ceili(float x){return int(__builtin_ceilf(x));}
inline B code(float x){return B(hi(0,lo(255.f,x+.5f)));}
inline U ink(V a){return code(a.x)|(U(code(a.y))<<8)|(U(code(a.z))<<16)|0xff000000u;}
inline V rgb(U a){return {float(a&255),float((a>>8)&255),float((a>>16)&255)};}
inline V read(const float* a){return {a[0],a[1],a[2]};}
inline V mix(V a,V b,float t){return a+(b-a)*t;}
inline float sqr(float a){return a*a;}
inline V screen(V p){
 const V q=R*(p-centre);
 return {frame.ox+q.x*frame.scale,frame.oy-q.y*frame.scale,q.z};
}
inline V sunScreen(V p){
 const V q=L*(p-focus);
 return {.5f*sw+q.x*ratio,.5f*sw-q.y*ratio,q.z};
}
inline float level(V p){
 return axis==1?p.x:axis==2?p.y:axis==3?p.z:-(p.x*R.d.x+p.z*R.d.z);
}
inline bool keep(V p){
 if(p.y<window.lo.y||p.y>window.hi.y||p.x<window.lo.x||p.x>window.hi.x||
    p.z<window.lo.z||p.z>window.hi.z)return false;
 if(axis){
   const float t=level(p)-plane;
   if(slab>0)return absolute(t)<=slab;
   if(t*side>0)return false;
 }
 return true;
}
inline V surface(float x,float y){
 if(!art){x-=__builtin_floorf(x);y-=__builtin_floorf(y);}
 x=hi(0,lo(tw-1.0001f,x*tw-.5f));y=hi(0,lo(th-1.0001f,y*th-.5f));
 int a=int(x),b=int(y);
 if(a>tw-2)a=tw-2;
 if(b>th-2)b=th-2;
 const int i=b*tw+a;
 return mix(mix(rgb(image[i]),rgb(image[i+1]),x-a),mix(rgb(image[i+tw]),rgb(image[i+tw+1]),x-a),y-b);
}
inline float exposure(V p,float c){
 if(sw==0)return 1;
 const V q=sunScreen(p);
 const int x=floori(q.x+.5f),y=floori(q.y+.5f);
 if(x<1||x>=sw-1||y<1||y>=sw-1)return 1;
 const float b=1.1f+lo(2.6f,(.86f/(absolute(c)+.023f)));
 float s=0;
 for(int r=-1;r<=1;r++)for(int k=-1;k<=1;k++){
   float d=(lightMap[(y+r)*sw+x+k]-q.z)*ratio-b;
   s+=clip01(1.f-d*.82f);
 }
 return s/9.f;
}
inline V chroma(float d){
 const V a{138,234,237},b{55,177,164},c{255,213,118},e{244,93,58};
 return d<35?mix(a,b,d/35.f):d<80?mix(b,c,(d-35)/45.f):mix(c,e,clip01((d-80)/120.f));
}
inline void put(int i,float z,U colour,int id){
 frame.depth[i]=z;frame.ids[i]=id;frame.pixels[i]=colour;
}
extern "C" void begin(U* pixels,float *depth,int *ids,Vertex* v,float *shadow,int width,int height,int size,const float* f){
 frame={pixels,depth,ids,width,height,(width-1)*.5f,(height-1)*.5f,f[0]};
 verts=v;lightMap=shadow;sw=size;
 centre=read(f+1);R={read(f+4),read(f+7),read(f+10)};
 sun=read(f+13).unit();
 const V u=V{sun.z,0,-sun.x}.unit();
 L={u,sun.cross(u),sun};
 specular=(sun+R.d).unit();
 window={read(f+16),read(f+19)};
 focus=read(f+22);
 ratio=(sw-2)/hi(.3f,f[25]);
 axis=int(f[26]);side=int(f[27]);plane=f[28];slab=f[29];
 mode=int(f[30]);pillar=int(f[31]);
 strip=f[32]>.5f;
 zstep=1.f/frame.scale;
 __builtin_memset(pixels,0,4*width*height);
 __builtin_memset(ids,0,4*width*height);
 for(int i=0;i<width*height;i++)depth[i]=-1.e6f;
 for(int i=0;i<size*size;i++)shadow[i]=-1.e6f;
}
template<bool shadow>static inline void raster(const Vertex& a,const Vertex& b,const Vertex& c,int id){
 // Reject triangles clipped in their entirety before visiting pixels.
 // This is critical when the user frames a single observation at 10×.
 const V a0=a.w,b1=b.w,c1=c.w;
 if((a0.x<window.lo.x&&b1.x<window.lo.x&&c1.x<window.lo.x)||
    (a0.y<window.lo.y&&b1.y<window.lo.y&&c1.y<window.lo.y)||
    (a0.z<window.lo.z&&b1.z<window.lo.z&&c1.z<window.lo.z)||
    (a0.x>window.hi.x&&b1.x>window.hi.x&&c1.x>window.hi.x)||
    (a0.y>window.hi.y&&b1.y>window.hi.y&&c1.y>window.hi.y)||
    (a0.z>window.hi.z&&b1.z>window.hi.z&&c1.z>window.hi.z))return;
 if(axis){
   const float u=level(a0)-plane,v=level(b1)-plane,w=level(c1)-plane;
   if(slab>0 ? (lo(u,lo(v,w))>slab||hi(u,hi(v,w))<-slab) :
       (u*side>0&&v*side>0&&w*side>0))return;
 }
 const int w=shadow?sw:frame.w,h=shadow?sw:frame.h;
 auto p=a.p,t=b.p,r=c.p;
 const int top=ceili(hi(0,lo(p.y,lo(t.y,r.y)))),bottom=floori(lo(h-1,hi(p.y,hi(t.y,r.y))));
 const int left=ceili(hi(0,lo(p.x,lo(t.x,r.x)))),right=floori(lo(w-1,hi(p.x,hi(t.x,r.x))));
 if(left>right||top>bottom)return;
 const V B=t-p,C=r-p;
 const float den=B.x*C.y-C.x*B.y;
 if(absolute(den)<.000001f)return;
 const float inv=1.f/den,ux=C.y*inv,uy=-C.x*inv,vx=-B.y*inv,vy=B.x*inv;
 for(int y=top;y<=bottom;y++){
   const float u0=(left-p.x)*ux+(y-p.y)*uy,v0=(left-p.x)*vx+(y-p.y)*vy;
   int i=y*w+left;
   for(int x=left;x<=right;x++,i++){
     const float u=u0+(x-left)*ux,v=v0+(x-left)*vx,b0=1.f-u-v;
     if(u<-.000015f||v<-.000015f||b0<-.000015f)continue;
     const float d=p.z+B.z*u+C.z*v;
     if(d<=(shadow?lightMap[i]:frame.depth[i]))continue;
     const V pos=a.w*b0+b.w*u+c.w*v;
     if(!keep(pos))continue;
     if(shadow){lightMap[i]=d;continue;}
     V normal=(a.n*b0+b.n*u+c.n*v).unit();
     float front=normal.dot(R.d);
     if(front<0){normal=normal*-1.f;front=-front;}
     const float lit=hi(0,normal.dot(sun));
     const float light=lit>0?lit*exposure(pos,lit):0;
     // Diffuse lobe plus a broad highlight for gilding. The packed
     // irradiance (three channels) is used only for the textured view.
     float spec=clip01(normal.dot(specular));
     spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec;
     const V irradiance=a.light*b0+b.light*u+c.light*v;
     const float local=clip01((irradiance.x+irradiance.y+irradiance.z)*.38f);
     const float curved=.6f+.4f*front;
     V value;
     if(mode==2){
       const float amplitude=(.48f+.24f*local)*curved+light*.779f;
       value=V{205,195,175}*amplitude+V{26,24,19}*(spec*light);
     }else{
       V albedo=color;
       if(image){
         const V raw=surface(a.u*b0+b.u*u+c.u*v,a.v*b0+b.v*u+c.v*v);
         albedo=raw.mul(color);
       }
       const V lamp=V{.44f,.45f,.47f}+irradiance*.65f;
       const V diffuse=lamp*(curved*.83f)+V{1,.949f,.857f}*(.58f*light);
       value=albedo.mul(diffuse)+V{1,.947f,.804f}*(emit+light*spec*(gloss*87.f+12.f));
     }
     const float l=hi(value.x,hi(value.y,value.z));
     if(l>218.f)value=value*((218.f+37.f*(l-218.f)/(l-181.f))/l);
     if(strip&&absolute(level(pos)-plane)<1.33f*zstep)value=V{255,194,89};
     put(i,d,ink(value),id);
   }
 }
}
extern "C" void group(const Input* packed,int count,const U *index,int n,const float *f,const U* tex,int pass,int first,const B* mask){
 const V center=read(f),scale=read(f+3);
 const float uv=1.f/f[6];
 image=tex;color=read(f+7);tw=int(f[10]);th=int(f[11]);art=f[12]>.5f;gloss=f[13];emit=f[14];
 for(int i=0;i<count;i++){
   const auto k=packed[i];
   auto &vert=verts[i];
   V p={center.x+scale.x*k.x,center.y+scale.y*k.y,center.z+scale.z*k.z};
   vert.w=p;
   if(pass){vert.p=sunScreen(p);continue;}
   vert.p=screen(p);
   float x=k.a/127.f-1,y=k.b/127.f-1,z=1.f-absolute(x)-absolute(y);
   if(z<0){float a=(1-absolute(y))*sign(x);y=(1-absolute(x))*sign(y);x=a;}
   vert.n=V{x,y,z}.unit();
   vert.u=k.u*uv;vert.v=1-k.v*uv;
   vert.light=V{float(k.r),float(k.g),float(k.c)}*(1.f/118.f);
 }
 for(int i=0;i<n;i+=3){
   int id=first+i/3;
   if(pillar&&mask[i/3]!=pillar)continue;
   const auto &a=verts[index[i]],&b=verts[index[i+1]],&c=verts[index[i+2]];
   if(pass)raster<true>(a,b,c,id);
   else raster<false>(a,b,c,id);
 }
}

// On a transverse cut, close free shafts with their actual polygon.
// Hatching is an annotation. It deliberately has no pickable face ID.
extern "C" void hatch(const float *lines,int count,float x,float y,float z){
 const auto d=R.d.y;
 if(d*side<.001f||!count)return;
 const V origin{x,y,z},p=screen(origin);
 for(int t=0;t<count;t++){
   const V a{lines[4*t],y,lines[4*t+1]},b{lines[4*t+2],y,lines[4*t+3]};
   const V A=screen(a),B=screen(b),u=A-p,v=B-p;
   const int top=ceili(hi(0,lo(p.y,lo(A.y,B.y))));
   const int end=floori(lo(frame.h-1,hi(p.y,hi(A.y,B.y))));
   const int left=ceili(hi(0,lo(p.x,lo(A.x,B.x))));
   const int right=floori(lo(frame.w-1,hi(p.x,hi(A.x,B.x))));
   const float den=u.x*v.y-u.y*v.x;
   if(absolute(den)<1.e-8f)continue;
   const float f=1.f/den;
   for(int j=top;j<=end;j++)for(int i=left;i<=right;i++){
     const float r=((i-p.x)*v.y-(j-p.y)*v.x)*f,s=((j-p.y)*u.x-(i-p.x)*u.y)*f;
     if(r<-.00001f||s<-.00001f||r+s>1.00001f)continue;
     const int k=i+j*frame.w;
     const float depth=p.z+u.z*r+v.z*s;
     if(depth<frame.depth[k]-.00001f)continue;
     const float l=clip01((r+s-1.f)*frame.scale*.29f+1.25f);
     const float c=hi(0,1-absolute(float((i+j)%14)-6)*.48f);
     const V fill=mix({190,157,111},{237,208,156},.14f+c*.56f);
     const V color=mix(fill,{255,220,153},l);
     put(k,depth,ink(color),0);
   }
 }
}
// Draw disks around observed positions. A selected disk always resolves
// to its actual 3D sample, never a fragment at its screen-space edge.
extern "C" void samples(const I *cloud,int count,int base,int style,float radius,int stride){
 const int W=frame.w,H=frame.h;
 const float r2=radius*radius;
 for(int id=0;id<count;id+=stride){
   const auto q=&cloud[id];
   V p={q[0]*.001f,q[count]*.001f,q[2*count]*.001f};
   if(!keep(p))continue;
   auto f=screen(p);
   if(f.x<-radius||f.y<-radius||f.x>W+radius||f.y>H+radius)continue;
   U v=U(q[count*3])&65535;
   const V raw={float(v>>11)*(292.f/31),float((v>>5)&63)*(292.f/63),float(v&31)*(292.f/31)};
   const U color=ink(style==1?chroma(q[count*5]):style==2?V{97,225,208}:style==3?V{250,170,98}:raw);
   int x0=ceili(hi(0,f.x-radius)),x1=floori(lo(W-1,f.x+radius));
   int y0=ceili(hi(0,f.y-radius)),y1=floori(lo(H-1,f.y+radius));
   for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){
     if(sqr(j-f.y)+sqr(i-f.x)>r2)continue;
     const int k=i+W*j;
     if(f.z>frame.depth[k])put(k,f.z,color,base+id);
   }
 }
}
// Edge-aware occlusion at two physical radii, using only the visible
// model. It does not alter any z or identity used for measurement.
inline float crease(float z,float z0,float z1,float radius){
 const float a=z0-z,b=z1-z;
 if(a+b<=.00015f)return 0;
 const float d=hi(absolute(a),absolute(b));
 if(d>radius)return 0;
 return clip01((a+b)*8.f/radius)*(1.f-d/radius);
}
extern "C" void finish(){
 const int w=frame.w,h=frame.h;
 const int n=int(lo(16,hi(3,.021f*frame.scale)));
 const auto z=frame.depth;
 const float radius=lo(.62f,n*zstep*3.75f);
 for(int j=n;j<h-n;j++){
   for(int i=j*w+n;i<j*w+w-n;i++){
     if(z[i]<-1000)continue;
     const float cavity=crease(z[i],z[i-n],z[i+n],radius)+crease(z[i],z[i-n*w],z[i+n*w],radius)
       +crease(z[i],z[i-w-1],z[i+w+1],radius*2/n)+crease(z[i],z[i-w+1],z[i+w-1],radius*2/n);
     if(cavity>0)frame.pixels[i]=ink(rgb(frame.pixels[i])*(1.f-lo(.39f,cavity*.156f)));
   }
 }
}


// Find the shortest segment from one rounded observation to the original
// surface. Use double precision on candidate triangles. Keep material and
// face order, including the glass normally omitted for clear viewing.
struct P{
 double x,y,z;
 P operator+(P b)const{return {x+b.x,y+b.y,z+b.z};}
 P operator-(P b)const{return {x-b.x,y-b.y,z-b.z};}
 P operator*(double f)const{return {x*f,y*f,z*f};}
 double dot(P b)const{return x*b.x+y*b.y+z*b.z;}
 P cross(P b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
};
inline double edge(P p,P a,P b){
 const P ab=b-a;
 const double length=ab.dot(ab);
 const double q=(length>0?(p-a).dot(ab)/length:0);
 return q<=0?0:q>=1?1:q;
}
struct Nearest {
 P p;
 double dist,id,b,c;
 inline void test(P q,double u,double v,int i){
   const P d=q-p;
   const double s=d.dot(d);
   if(s<dist){dist=s;id=i;b=u;c=v;}
 }
 void visit(P A,P B,P C,int i){
   const P u=B-A,v=C-A,n=u.cross(v),d=p-A;
   const double den=n.dot(n);
   if(den>1.e-30){
     const double b=d.cross(v).dot(n),c=u.cross(d).dot(n);
     if(b>=0&&c>=0&&b+c<=den){
       test(A+u*(b/den)+v*(c/den),b/den,c/den,i);
       return;
     }
   }
   const double j=edge(p,A,B),k=edge(p,A,C),m=edge(p,B,C);
   test(A+u*j,j,0,i);
   test(A+v*k,0,k,i);
   test(B+(C-B)*m,1-m,m,i);
 }
};
inline P pos(Input a,const double* f){
 return {f[0]+f[3]*a.x,f[1]+f[4]*a.y,f[2]+f[5]*a.z};
}
inline bool outside(int i,int j,int k,int l,int h){
 return (i<l&&j<l&&k<l)||(i>h&&j>h&&k>h);
}
// Tight conservative bounds in the packed integer coordinate frame.
extern "C" void nearest(Nearest* r,const Input* xyz,const U *indices,int n,const double* f,int first){
 const double radius=__builtin_sqrt(r->dist)+1.e-8;
 const double p[3]={r->p.x,r->p.y,r->p.z};
 int lower[3],upper[3];
 for(int j=0;j<3;j++){
   const double d=p[j]-f[j],h=f[j+3];
   lower[j]=h>0?int(__builtin_floor((d-radius)/h)):-32768;
   upper[j]=h>0?int(__builtin_ceil((d+radius)/h)):32767;
   if(lower[j]>32767||upper[j]<-32768)return;
 }
 for(int j=0;j<n;j+=3){
   const Input& a=xyz[indices[j]];
   const Input& b=xyz[indices[j+1]];
   const Input& c=xyz[indices[j+2]];
   if(outside(a.x,b.x,c.x,lower[0],upper[0])||
      outside(a.z,b.z,c.z,lower[2],upper[2])||
      outside(a.y,b.y,c.y,lower[1],upper[1]))continue;
   r->visit(pos(a,f),pos(b,f),pos(c,f),first+j/3);
 }
}
