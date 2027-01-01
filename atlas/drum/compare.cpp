// Project the drum as seen in a cylindrical rectification. The rays for one
// image column share a vertical plane through the calibrated camera centre.
// Coordinates, winding and shading come from the same mesh as the turntable.
#include "../supports/inspect.cpp"

struct Column {float dx,dz,inverse2,length;};
struct EdgePoint {float line,inv,b,c;};
struct Registration {V eye;float top,ppm;};
static inline float side(V q,const Column& r){
 return q.x*r.dz-q.z*r.dx;
}
// The camera between the sampled arc and the camera-facing side of the
// cylinder makes these plane crossings monotone over the 3.6 m wide crop.
static U firstColumn(const Column* col,U width,V q){
 if(side(q,col[0])<=0.f)return 0;
 if(side(q,col[width-1])>0.f)return width;
 U l=0,r=width;
 while(l<r){
   U k=(l+r)/2;
   if(side(q,col[k])>0.f)l=k+1;
   else r=k;
 }
 return l;
}
static inline EdgePoint between(V p,V q,float a,float b,float u,float v,float tu,float tv,
                                const Column& r,const Registration& s){
 float k=a/(a-b);
 V hit=p+(q-p)*k;
 float inv=1.f/((hit.x*r.dx+hit.z*r.dz)*r.inverse2);
 return {(s.top-hit.y*inv)*s.ppm,inv,(u+k*tu)*inv,(v+k*tv)*inv};
}
// Use inverse range on the portion of each face crossing the ray plane.
// Recover perspective-correct barycentrics before any texture sampling.
static void vertical(const EdgePoint& l,const EdgePoint& h,U x,U i,const Column& ray){
 const int w=view->W;
 float span=h.line-l.line;
 if(absf(span)<.000001f)return;
 int start=I(max(0,min(l.line,h.line))),end=I(min(view->H-1,max(l.line,h.line)));
 float k=1.f/span;
 for(int y=start;y<=end;y++){
   const float t=(y-l.line)*k;
   if(t<-.00002f||t>1.00002f)continue;
   float r=1.f/(l.inv+t*(h.inv-l.inv));
   auto& smp=visible[y*w+x];
   const float z=(1.f-r)*ray.length;
   if(r<=0.f||z<=smp.z)continue;
   smp={z,i,r*(l.b+t*(h.b-l.b)),r*(l.c+t*(h.c-l.c))};
 }
}
extern "C" void cylinder(const Column* col,const Registration* position,U* starts){
 const auto& f=*view;
 const auto& s=*position;
 if(!f.quick&&f.mode!=2)project<true>();
 for(U i=0;i<f.W*f.H;i++)visible[i].z=-200.f;
 for(U i=0;i<f.nv;i++){
    const V q=vertices[i].p-s.eye;
    points[i]=q;
    starts[i]=firstColumn(col,f.W,q);
 }
 for(U i=0;i<f.nt;i++){
   const Tri& tri=faces[i];
   const V a=points[tri.x],b=points[tri.y],c=points[tri.z];
   const U x=starts[tri.x],y=starts[tri.y],z=starts[tri.z];
   U begin=x<y?x:y,end=x>y?x:y;
   if(z<begin)begin=z;
   if(z>end)end=z;
   for(U j=begin;j<end;j++){
     const Column& r=col[j];
     float A=side(a,r),B=side(b,r),C=side(c,r);
     bool ab=(A>0.f)!=(B>0.f),bc=(B>0.f)!=(C>0.f);
     EdgePoint l,h;
     if(ab)l=between(a,b,A,B,0,0,1,0,r,s);
     if(bc){
       h=between(b,c,B,C,1,0,-1,1,r,s);
       if(!ab)l=between(c,a,C,A,0,1,0,-1,r,s);
     }else{
       if(!ab)continue;
       h=between(c,a,C,A,0,1,0,-1,r,s);
     }
     vertical(l,h,j,i,r);
   }
 }
 for(U y=0;y<f.H;y++)for(U x=0;x<f.W;x++){
    U i=y*f.W+x;
    auto smp=visible[i];
    target[i]=smp.z< -100.f?0u:pack(shade(x,y,smp));
 }
}
