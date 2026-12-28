#pragma once
#include "datum.h"
// Radiance probes sampled from the baked geometry. The print-room coordinates
// below are also used in src/reflections.js. The colour transform is
// sqrt( x/(x+1) ) for positive linear radiance, prior to the display curve.
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
static void bakeProbes(const vector<Vertex>& pts,const vector<Tri>& faces,const vector<v>& incoming,const vector<unsigned char>& direct,const Palette& palette){
 const vector<v> origins={{-1.938f-shrineWest,1.552f,.299f},{1.454f-shrineWest,1.435f,.577f},{6.54f-shrineWest,2.841f,0.f},{0.f,10.104f,5.241f},
   {18.54f,1.897f,14.676f},{24.223f,4.665f,.631f},{31.219f,6.645f,15.228f},{31.021f,6.742f,20.014f},
   {32.461f,1.814f,15.039f},{67.558f,-2.639f,5.857f},{79.777f,-6.289f,10.643f},{18.753f,3.30f,31.324f},
   {6.913f,1.772f,-15.302f},{6.232f,2.166f,-26.15f},{23.154f,3.804f,-16.778f},{41.992f,1.108f,-18.39f},
   {36.234f,1.539f,-18.527f},{29.699f,2.051f,-11.142f}};
 // Six rows of three with a 16-texel gutter on every edge.
 // The older 4096-high strip exceeded some mobile texture limits.
 const int W=512,H=256,N=(int)origins.size(),rows=N*H,pad=16;
 const int dx=W+pad*2,dy=H+pad*2,C=3,R=(N+C-1)/C,ax=C*dx,ay=R*dy;
 vector<unsigned char> map(ax*ay*3);
 auto gradient=[&](v a,v b,v c,float x,float y){return a*(1-x-y)+b*x+c*y;};
 #pragma omp parallel for num_threads(4) schedule(dynamic,8)
 for(int r=0;r<rows;r++){
  for(int x=0;x<W;x++){
   v total={};
   for(int j=0;j<4;j++){
    float a=(x+(j&1?.75f:.25f)-.5f*W)*(6.2831853f/W);
    float b=(.5f*H-(r%H+(j&2?.75f:.25f)))*(3.14159265f/H);
    v d=v{sinf(a)*cosf(b),sinf(b),cosf(a)*cosf(b)};
    RTCRayHit q;
    q.ray=ray(origins[r/H],d,136);
    q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
    rtcIntersect1(world,&q);
    v c;
    if(q.hit.geomID==RTC_INVALID_GEOMETRY_ID){
     c=v{.683f,.931f,1.634f}*(1.f+d.y*.441f);
    }else{
     float u=q.hit.u,t=q.hit.v;
     auto f=faces[q.hit.primID];
     v color=gradient(pts[f.a].color,pts[f.b].color,pts[f.c].color,u,t);
     if(auto group=palette.group[f.a]){
       auto& A=pts[f.a];auto& B=pts[f.b];auto& C=pts[f.c];
       float U=A.u*(1-u-t)+B.u*u+C.u*t,V=A.w*(1-u-t)+B.w*u+C.w*t;
       color=color*palette.maps[group].pixel(U,V);
     }
     v ind=gradient(incoming[f.a],incoming[f.b],incoming[f.c],u,t);
     float sunMask=direct[f.a]*(1-u-t)+direct[f.b]*u+direct[f.c]*t;
     v n=gradient(pts[f.a].n,pts[f.b].n,pts[f.c].n,u,t).unit();
     float k=min(1.f,n.dot(sun));
     c=color*color*(ind*.411f+v{1.86f,1.47f,1.144f}*(sunMask*max(0.f,k)));
     if(pts[f.a].mode==2 &&color.x>.55f){
      float strength=(color.y>.8f?4.71f:15.65f);
      c+=color*color*strength;
     }
    }
    total+=c*.25f;
   }
   const int cell=r/H,px=cell%C*dx+x+pad,py=cell/C*dy+r%H+pad;
   const int n=(py*ax+px)*3;
   auto encode=[](float x){return (unsigned char)clamp(255.f*sqrtf(x/(x+1))+.5f,0.f,255.f);};
   map[n]=encode(total.x);map[n+1]=encode(total.y);map[n+2]=encode(total.z);
  }
 }
 for(int cell=0;cell<N;cell++){
   const int baseX=cell%C*dx+pad,baseY=cell/C*dy+pad;
   for(int y=-pad;y<H+pad;y++)for(int x=-pad;x<W+pad;x++){
     if(x>=0 && x<W && y>=0 && y<H)continue;
     int b=(baseX+(x+W)%W+ax*(baseY+clamp(y,0,H-1)))*3;
     int a=(baseX+x+ax*(baseY+y))*3;
     for(int i=0;i<3;i++)map[a+i]=map[b+i];
   }
 }
 unsigned char *out=nullptr;
 auto size=WebPEncodeRGB(map.data(),ax,ay,ax*3,89,&out);
 if(size>0){
  ofstream file("assets/light.webp",ios::binary);file.write((char*)out,size);
  WebPFree(out);
 }
 cerr<<N<<" local radiance environments • "<<size/1000<<" kB\n";
}
