#include "trace.h"
// Visibility sets apply only while moving. A sampled dome of rays from
// positions along the walkable routes marks complete parametric patches.
// The high-detail still view always draws the original surface.
struct Patch{unsigned fine,coarse;};
struct Point{v p;int zone;};
#include "datum.h"
constexpr float PI=3.1415927;
int main(int argc,char** argv){
 const unsigned S=argc>1?max(16,atoi(argv[1])):160;
 double t0=omp_get_wtime();
 auto verts=read<Vertex>("bake/scene.vert");
 auto faces=read<Tri>("bake/scene.tri");
 // Preserve primitive IDs when omitting transparent glazing.
 for(auto& f:faces)if(verts[f.a].mode==4)f.b=f.c=f.a;
 auto patches=read<Patch>("bake/scene.ids");
 const auto count=patches.size();
 vector<unsigned> patch(faces.size());
 for(size_t i=0,j=0;i<faces.size();i++){
   while(j+1<count&&patches[j+1].fine<=i)j++;
   patch[i]=j;
 }
 RTCDevice device=rtcNewDevice("threads=4");world=rtcNewScene(device);
 RTCGeometry g=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,verts.data(),0,sizeof(Vertex),verts.size());
 rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,faces.data(),0,sizeof(Tri),faces.size());
 rtcCommitGeometry(g);rtcAttachGeometry(world,g);rtcReleaseGeometry(g);rtcCommitScene(world);
 vector<unsigned> vis(count,0);
 vector<Point> points;
 auto add=[&](int z,float x,float y,float pz){points.push_back({{x,y,pz},z});};
 auto grid=[&](int zone,v origin,v end,float step){
  for(float x=origin.x;x<=end.x;x+=step)for(float z=origin.z;z<=end.z;z+=step)
   add(zone,x,origin.y+cosf(z+x)*.25f,z);
 };
 // The parvis, entrance and stairs to Calvary.
 grid(1,{14.3,1.72,23.53},{31,0,49},3.1);
 grid(2,{3,1.64,8.37},{24.4,0,16.85},2.13);
 grid(2,{14.9,1.74,16.93},{22,0,23.9},1.76);
 for(float t=0;t<=1;t+=.1){
  for(int z:{1,2})add(z,17.48,1.72,21.24+t*4.55);
  for(int z:{2,3}){
   add(z,21.026+min(1.f,t*1.633f)*3.567f,1.71+4.64*t,20.575-max(0.f,t-.568f)*4.238f);
   add(z,24.436,1.701+4.64*t,9.942+t*4.208);
  }
 }
 grid(3,{22.66,6.312,12.731},{35.74,0,22},1.714);
 for(float y:{5.872f,6.32f})for(float z=12.806f;z<19.948f;z+=.604f){add(3,34.893,y,z);add(3,33.911,y,z);}
 add(3,35.764,5.444,14.178);
 grid(4,{22.17,1.63,13.12},{32.89,0,16.77},.945);
 for(float y:{1.231f,1.678f}){
  for(float x=22.33f;x<28.359f;x+=.291f)for(float z:{13.912f,14.171f}){add(4,x,y,z);if(x<24.78)add(2,x,y,z);}
  for(float z=13.361f;z<16.471f;z+=.28f)add(4,32.819f,y,z);
 }
 // South-east gallery with views over the Edicule and into the dome.
 for(float x=2.742f;x<=10.02f;x+=.417f)for(float z=5.75f;z<=15.25f;z+=.421f){
   float r=x*x+z*z;
   if(r>121.f&&r<232.f&&x<1.58f*z)
     for(float y:{10.235f,10.718f})add(5,x,y,z);
 }
 // Rotunda and its ambulatory, inner chambers, Catholicon, galleries.
 for(float r:{3.21f,5.6f,9.26f,12.38f,15.56f})
  for(float a=0;a<2*PI;a+=2.3f/r)add(5,r*sin(a),1.68+.28*sin(7*a),r*cos(a));
 // Low chapel west of the Edicule. Include both eye heights and both flanks.
 for(float x=-9.73f;x<-5.984f;x+=.418f)for(float y:{1.216f,1.678f})add(5,x-shrineWest,y,.043f);
 for(float x=-7.13f;x<-4.6f;x+=.55f)for(float z:{-2.305f,2.318f})add(5,x-shrineWest,1.615f,z);
 // The Syriac chapel, both sides of the screen and the adjoining rock.
 grid(5,{-19.343,1.685,-2.506},{-10.666,0,2.56},.913);
 for(float z=.915;z<3.865;z+=.342)for(float y:{1.081f,1.323f})add(5,-17.293f,y,z);
 grid(5,{-19.178,1.04,3.299},{-17.145,0,3.729},.327);
 grid(5,{4.49,1.81,-6.57},{13.6,0,6.41},2.733);
 grid(6,{-.65f-shrineWest,1.405,-1.177},{2.99f-shrineWest,0,1.23},.599);
 grid(6,{-2.862f-shrineWest,1.504,.059},{-.776f-shrineWest,0,.654},.342);
 for(float x=-2.61;x<6.109;x+=.363)add(6,x-shrineWest,1.192,.056);
 grid(7,{10.527,2.309,-5.624},{29.91,0,5.88},2.096);
 // Franciscan court, bronze doorway and the east end of the north gallery.
 grid(8,{3.149,1.693,-21.188},{32.148,0,-7.013},1.316);
 grid(14,{1.211,1.972,-28.397},{9.371,0,-22.769},.779);
 grid(14,{3.33,1.733,-21.169},{10.137,0,-19.247},.707);
 grid(15,{29.785,1.684,-20.391},{44.291,0,-9.044},1.067);
 grid(9,{28.934,1.709,-10.837},{42.127,0,-7.649},1.176);
 for(float y:{1.22f,1.712f}){
  for(float z=-24.283;z<-15.66;z+=.332){
   float x=7.169f+.075f*(z+21.661f);
   add(14,x,y+.328f,z);add(8,x,y+.341f,z);
  }
  for(float x=32.229f;x<44.255f;x+=.607f){
   add(15,x,y,-17.66);add(15,x,y,-18.813);
  }
 }
 for(float r:{7.15f,8.41f,9.48f,10.59f})
  for(float a=0;a<PI;a+=1.368/r)add(9,38.685+r*sin(a),1.7,r*cos(a)-.036);
 for(float a:{.69f,1.574f,2.46f})for(float r=8.2;r<12.35;r+=.49){
  add(9,38.685+r*sin(a),1.646+.53*clamp(r-9.69f,0.f,1.f),r*cos(a)-.036);
 }
 grid(9,{23.57,1.671,7.82},{38.23,0,12.29},1.957);
 // Lower passages and grotto
 for(float x=45;x<62;x+=.626){
  float y=1.672f-clamp((x-50.31f)*.456f,0.f,5.006f);
  add(10,x,y,x<49?4.744f+(x-47.71f)*.58f:x<55?6.282f:5.926f);
  if(x<51)add(9,x,y,5.53);
  if(x>55)add(11,x,y,5.61);
 }
 grid(11,{61.4,-3.309,-.13},{76,0,12.14},1.863);
 grid(12,{76.94,-6.621,7.944},{84.992,0,13.864},1.111);
 for(float x=68;x<78;x+=.468){
  float y=-3.334f-clamp((x-69.325f)*.418f,0.f,3.212f);
  add(11,x,y,10.321);add(12,x,y,10.321);
 }
 // Variable-height steps and both low openings. The outer and inner
 // masks overlap so the same vista survives the change of exposure.
 for(float h:{1.22f,1.67f}){
   for(float x=30.196f;x<35.971f;x+=.34f){
     add(17,x,min(1.721f,h+.083f),27.802f);
     add(1,x,min(1.734f,h+.054f),27.853f);
   }
   for(float z=14.968f;z<17.94f;z+=.26f){
     float y=3.768f-(z>17.4f?.278f:0)+min(h,z<16.3f?1.67f:1.221f);
     add(13,56.248f,y,z);add(17,56.33f,y,z);
   }
   for(float x=33.934f;x<42.746f;x+=.433f)
    add(17,x,h+clamp(.143f+(x-34.781f)*.556f,.143f,3.441f),24.02f);
   for(float z=20.842f;z<=24.119f;z+=.371f)add(17,42.345f,3.441f+h,z);
   grid(17,{33.787f,.144f+h,24.816f},{36.708f,0,29.57f},.798f);
   grid(17,{39.554f,3.441f+h,17.785f},{46.233f,0,21.471f},.843f);
   for(float x=45.604f;x<56.513f;x+=.517f)add(17,x,3.441f+h,17.873f);
 }
 // The virtual visit to the exposed quarry and the space above it.
 grid(16,{81.37,-4.29,-.704},{88.68,0,4.32},.783);
 grid(16,{83.596,-8.124,.362},{85.43,0,2.375},.644);
 grid(16,{88.078,-8.212,-.02},{88.748,0,2.541},.577);
 for(float x=86.24;x<88.33;x+=.183f)add(16,x,-4.693,3.183f);
 // The rooms on the west of the court share a daylight threshold.
 // Take both masks at the transition to avoid a white flash in motion.
 auto chapel=[&](float u,float v,float h,int id=18){
    const float c=.99884822f,s=.04798157f;
    add(id,c*u-s*v,h,s*u+c*v);
 };
 for(float h:{1.372f,1.736f}){
   for(float u=8.835f;u<17.457f;u+=.281f){
      chapel(u,31.97f,h);
      if(u>12.31f)chapel(u,31.97f,h,1);
   }
   for(float v=29.35f;v<34.148f;v+=.27f)chapel(9.073f,v,h);
   for(float v=38.342f;v<43.802f;v+=.27f)chapel(7.053f,v,min(h,1.633f));
   for(float u=4.569f;u<12.115f;u+=.796f)for(float v=32.604f;v<39.779f;v+=.768f){
      if(hypotf(u-6.339f,v-35.638f)>.758f)chapel(u,v,h);
   }
   for(float u=-1.586f;u<11.899f;u+=.536f)chapel(u,44.75f,h);
   for(float u:{3.781f,7.129f,8.756f,10.743f,11.726f})for(float v=42.658f;v<46.72f;v+=.611f)chapel(u,v,h);
   for(float u=7.437f;u<11.53f;u+=.713f)for(float v=24.832f;v<29.351f;v+=.77f)chapel(u,v,h);
 }
 // Roof walk above St Helena and the south approach between the cells.
 grid(13,{55.76,5.467,-.65},{77.879,0,15.181},1.464);
 grid(13,{61.111,5.319,-6.947},{78.671,0,1.854},1.707);
 grid(13,{61.334,5.381,14.826},{66.791,0,31.713},1.117);
 for(float a=0;a<6.284;a+=.174){
   add(13,68.294f+3.79f*sinf(a),5.42f,5.61f+3.79f*cosf(a));
 }
 vector<vector<unsigned>> partial(4,vector<unsigned>(count,0));
 #pragma omp parallel num_threads(4)
 {
  auto& out=partial[omp_get_thread_num()];
  auto see=[&](v origin,v dir,unsigned bit){
   RTCRayHit q;q.ray=ray(origin,dir,600);q.hit.geomID=RTC_INVALID_GEOMETRY_ID;
   rtcIntersect1(world,&q);
   if(q.hit.geomID!=RTC_INVALID_GEOMETRY_ID)out[patch[q.hit.primID]]|=bit;
  };
  // horizontal orbit at several elevations
  #pragma omp for schedule(dynamic)
  for(int i=0;i<120;i++){
    float a=i*2*PI/20,b=.115f+(i/20)*.271f;
    v N=v{sinf(a)*cosf(b),sinf(b),cosf(a)*cosf(b)},X={cosf(a),0,-sinf(a)},Y=N.cross(X);
    int m=S*2;
    for(int x=0;x<m;x++)for(int y=0;y<m;y++){
      v p=v{13,13,6}+X*((x+.5f-m/2)*92/m)+Y*((y+.5f-m/2)*82/m);
      see(p+N*126,N*(-1),1);
    }
  }
  #pragma omp for schedule(dynamic)
  for(size_t k=0;k<points.size();k++){
    auto pt=points[k];
    const unsigned K=S*S;
    float f=hashN(23+k)*2*PI;
    for(unsigned j=0;j<K;j++){
     float y=(j+.5f)*(2.f/K)-1.f,r=sqrtf(1-y*y),a=f+j*2.3999632f;
     see(pt.p,{r*cosf(a),y,r*sinf(a)},1u<<pt.zone);
    }
  }
 }
 for(auto &thread:partial)for(size_t i=0;i<count;i++)vis[i]|=thread[i];
 ofstream file("bake/scene.vis",ios::binary);file.write((char*)vis.data(),vis.size()*sizeof(unsigned));
 rtcReleaseScene(world);rtcReleaseDevice(device);
 cerr<<"Visibility • "<<count<<" patches • "<<points.size()<<" probes • "<<omp_get_wtime()-t0<<"s\n";
}
