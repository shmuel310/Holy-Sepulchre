// Inverse mapping of the starry web behind the gold lamps on Calvary.
#include "projection.h"
#include <array>
#include <map>
#include <set>
#include <sstream>
using namespace std;
using C=Colour;
struct Point{
 float x,y,z;
 Point operator+(Point p)const{return{x+p.x,y+p.y,z+p.z};}
 Point operator*(float d)const{return{x*d,y*d,z*d};}
};
map<string,Camera> sources;
static Point points[401*401];
Point surface(float u,float v){
 float x=clamp(u*400.f,0.f,400.f),y=clamp(v*400.f,0.f,400.f);
 int i=min(399,int(x)),j=min(399,int(y)),k=j*401+i;
 float p=x-i,q=y-j;
 return (points[k]*(1-p)+points[k+1]*p)*(1-q)+(points[k+401]*(1-p)+points[k+402]*p)*q;
}
void extra(string name,int w,int h){
 auto path="../scratch/latin/extraSky.camera";
 ofstream out(path);out<<"gol"<<name<<" "<<w<<" "<<h<<" 0 0 0 1 0 0 0 1 0 0 0 1 1 1 1 0\n";out.close();
 ifstream input(path);sources[name].read(input,"assets/");
}
void read(){
 extra("Writing",1280,1134);extra("ShelterView",1280,960);
 ifstream input("bake/sky-grid.bin",ios::binary);
 if(!input.read((char*)points,sizeof points))throw runtime_error("surface grid");
 ifstream tab("bake/calvary.cameras");
 string line;
 set<string> selected={"Circlet","Middle","Star","Profile","Relief","Painting","Arms","Ribbon","FarAltar","Zodiac"};
 while(tab.peek()!=EOF){
   auto start=tab.tellg();string k;tab>>k;tab.seekg(start);
   string name=k.size()>3?k.substr(3):"";
   if(selected.find(name)!=selected.end()){
     Camera c;c.read(tab,"assets/");sources[name]=c;
   }
   getline(tab,line);
 }
}
C raw(const string& key,Point p,float gain){
 C q={};float a=0,b=0;
 sources.at(key).sample(p.x,p.y,p.z,q,a,b);
 return q*gain;
}
void inspect(){
 for(auto &r:sources){
   const string key=r.first;vector<C> out(W*H);
   float m=key=="Circlet"||key=="LampsOil"||key=="Relief"?1.43f:2.4f;
   if(key=="FarAltar"||key=="Arms"||key=="Narrow"||key=="Saviour")m=4.45f;
   #pragma omp parallel for
   for(int k=0;k<W*H;k++){
     float u=((k%W)+.5f)/W,v=1-((k/W)+.5f)/H;
     Point p=surface(u,v);
     C c=raw(key,p,m);
     out[k]=c;
   }
   output("../scratch/sky"+key+".webp",out);
 }
}
#include "paintsky.h"
int main(int argc,char** argv){
 read();W=H=argc>1?atoi(argv[1]):652;
 int mode=argc>2?atoi(argv[2]):0;
 if(mode==0){inspect();return 0;}
 if(mode==1)paint();
}
