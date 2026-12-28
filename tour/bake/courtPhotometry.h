#pragma once
#include "projection.h"
struct Eye : Camera {
 void open(const string& id){
    ifstream in("bake/yard.cameras");string line;
    while(in){
      auto pos=in.tellg();getline(in,line);
      if(line.find(id+" ")==0){
       in.clear();in.seekg(pos);read(in);return;
      }
    }
    throw runtime_error(id);
 }
 float look(float x,float y,float z,Colour& c0,float &u,float &v)const{
   x+=13.472f;
   float cs=cos(1.496f),sn=sin(1.496f);
   return sample(cs*x-sn*z,y,sn*x+cs*z,c0,u,v);
 }
};
template<int nx,int ny> struct Relief {
 short a[ny][nx];
 float originX,originY,rate;
 Relief(const string& file,float u,float v,float density):originX(u),originY(v),rate(density){
    ifstream input("model/"+file+".bin",ios::binary);input.read((char*)a,sizeof(a));
    if(!input)throw runtime_error(file);
 }
 float operator()(float x,float y)const{
    float u=clamp(rate*(x-originX),0.f,nx-1.001f),v=clamp(rate*(y-originY),0.f,ny-1.001f);
    int i=u,j=v;u-=i;v-=j;
    return .001f*((a[j][i]*(1-u)+a[j][i+1]*u)*(1-v)+(a[j+1][i]*(1-u)+a[j+1][i+1]*u)*v);
 }
};
void balance(vector<Colour>& col,float fraction,Colour mean,int width,float lo=.694,float hi=1.55){
 Map a(W*H);
 for(int i=0;i<W*H;i++){
  float g=col[i].value(),valid=s(37,63,g)*s(254,-20,g);
  a[i]={col[i]*valid,valid};
 }
 blur(a,width);
 #pragma omp parallel for
 for(int i=0;i<W*H;i++){
   float f=s(.004,.179,a[i].a)*fraction;
   auto n=a[i].rgb*(1.f/max(.001f,a[i].a));
   auto factor=[&](float c,float k){return 1.f+f*(clamp(c/(k+.01f),lo,hi)-1.f);};
   auto t=col[i]*Colour{factor(mean.r,n.r),factor(mean.g,n.g),factor(mean.b,n.b)};
   col[i]=t*(1.f-.102f*s(217,67,t.value()));
 }
}
