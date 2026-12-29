#pragma once
#include "projection.h"
#include <array>
using C=Colour;
struct Source {
 int w,h;
 vector<unsigned char> bytes;
 Source(const string& key,int w,int h):w(w),h(h),bytes(w*h*3){
  ifstream f("inner/"+key+".rgb",ios::binary);
  if(!f.read((char*)bytes.data(),bytes.size()))throw runtime_error(key);
 }
 C at(int x,int y)const{
  const auto p=&bytes[(clamp(y,0,h-1)*w+clamp(x,0,w-1))*3];
  return {float(p[0]),float(p[1]),float(p[2])};
 }
 C pt(float x,float y)const{
  int a=floor(x),b=floor(y);
  float u=x-a,v=y-b;
  return (at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v;
 }
 C filter(float x,float y,float rad=1.8f)const{
  // Compact photographic grain in the very dark areas. Avoid
  // smoothing across the silhouette of a figure or an inlay.
  C a=pt(x,y),acc=a*3;float wt=3;
  for(int i=-2;i<=2;++i)for(int j=-2;j<=2;++j){
   if(i*i+j*j>5)continue;
   C b=pt(x+i*rad,y+j*rad);
   float dv=(a.value()-b.value())/32.;
   float k=1.f/(1.f+dv*dv+.15f*(i*i+j*j));
   wt+=k;acc=acc+b*k;
  }
  return acc*(1.f/wt);
 }
};
struct P{
 float x,y;
 P operator*(float t)const{return {x*t,y*t};}
 P operator+(P t)const{return{x+t.x,y+t.y};}
};
template<class V>V mix(V a,V b,float f){return a*(1-f)+b*f;}
struct Quad{
 P a,b,c,d;
 P map(float x,float y)const{
   float X=b.x-c.x,Y=b.y-c.y,U=d.x-c.x,V=d.y-c.y;
   float A=a.x-b.x+c.x-d.x,B=a.y-b.y+c.y-d.y,L=X*V-Y*U;
   float g=(A*V-B*U)/L,h=(X*B-Y*A)/L;
   return (a*(1-x-y)+b*((1+g)*x)+d*((1+h)*y))*(1.f/(1+g*x+h*y));
 }
};
