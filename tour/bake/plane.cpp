// Compare coloured point samples in a measured plane. Positive
// horizontal axis points south, positive vertical axis is up.
#include "projection.h"
#include <sstream>
int main(int argc,char**argv){
 if(argc<12)return 1;
 string key=argv[1];float x=atof(argv[2]),z=atof(argv[3]),y=atof(argv[4]),slope=atof(argv[5]),tilt=atof(argv[6]);
 float w=atof(argv[7]),h=atof(argv[8]),d=atof(argv[9]);
 W=int(w*d+.5f);H=int(h*d+.5f);
 int axis=argc>12?atoi(argv[12]):0;
 ifstream file(argc>13?argv[13]:"bake/calvary.cameras");
 Camera c{};string line;
 while(getline(file,line)){
  if(line.find(key+" ")==0){
   auto n=file.tellg();file.seekg(n-streamoff(line.size()+1));c.read(file,argc>14?argv[14]:"assets/");break;
  }
 }
 if(c.W==0)return 2;
 float exposure=atof(argv[11]);
 vector<Colour> out(W*H);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   float u=(i-W*.5f+.5f)/d,v=(H*.5f-j-.5f)/d;
   float a=x+u*slope+v*tilt,U,V;Colour s={};
   if(axis==0)c.sample(a,y+v,z+u,s,U,V);
   else if(axis==1)c.sample(x+v,y+u*slope+v*tilt,z+u,s,U,V);
   else if(axis==2)c.sample(x+u,y+v,z+u*slope+v*tilt,s,U,V);
   else c.sample(x+u,y+u*slope+v*tilt,z-v,s,U,V);
   out[j*W+i]=s*exposure;
 }
 output(argv[10],out);
 WebPFree(c.pix);
}
