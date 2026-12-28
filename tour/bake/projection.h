#pragma once
#include <algorithm>
#include <vector>
#include <string>
#include <stdexcept>
#include <iostream>
#include <fstream>
#include <cmath>
using namespace std;
extern "C" unsigned char* WebPDecodeRGB(const unsigned char*,size_t,int*,int*);
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
struct Colour {
 float r,g,b;
 Colour operator+(const Colour &q)const{return {r+q.r,g+q.g,b+q.b};}
 Colour operator*(const float q)const{return {r*q,g*q,b*q};}
 Colour operator*(const Colour &q)const{return {r*q.r,g*q.g,b*q.b};}
 Colour operator-(const Colour &q)const{return {r-q.r,g-q.g,b-q.b};}
 float value()const{return .3f*r+.57f*g+.13f*b;}
};
float s(float edge,float amount,float x){
 float f=clamp((x-edge)/amount,0.f,1.f);
 return f*f*(3-2*f);
}
struct Camera {
 double w,h,c[3],r[9],q[4];
 string name;
 int W,H;unsigned char *pix;
 void read(ifstream& f,const string& root="../research/projection/"){
  f>>name>>w>>h;
  for(auto &v:c) f>>v;
  for(auto &v:r) f>>v;
  for(auto &v:q) f>>v;
  string path=root+name+".webp";
  ifstream image(path,ios::binary|ios::ate);
  if(!image)throw runtime_error(path);
  vector<unsigned char> raw(image.tellg());image.seekg(0);image.read((char*)raw.data(),raw.size());
  pix=WebPDecodeRGB(raw.data(),raw.size(),&W,&H);
  if(!pix||abs(W*h/H-w)>4)throw runtime_error("uncalibrated pixels");
  cerr<<name<<" "<<W<<" x "<<H<<endl;
 }
 Colour at(int u,int v)const{
   auto a=pix+3*(v*W+u);
   return {float(a[0]),float(a[1]),float(a[2])};
 }
 float sample(float x,float y,float z,Colour& c0,float &u,float &v)const{
   double dx=x-c[0],dy=y-c[1],dz=z-c[2];
   auto m=[&](int j){return dx*r[j]+dy*r[j+1]+dz*r[j+2];};
   float d=m(6);if(d<.001)return 0;
   u=m(0)/d;v=m(3)/d;
   float f=q[0]*(1+q[3]*(u*u+v*v));
   u=u*f+q[1];v=v*f+q[2];
   return point(c0,u,v);
 }
 float point(Colour& c0,float u,float v)const{
   float dd=min({u,float(w-u),v,float(h-v)});
   if(dd<2)return 0;
   float edge=s(4,71,dd);
   // Lens equations use the reference image centres. Offset half a
   // sampling cell into the high resolution images for bilinear lookup.
   float U=u*W/w-.5,V=v*H/h-.5;int a=int(U),b=int(V);
   float du=U-a,dv=V-b;
   c0=(at(a,b)*(1-du)+at(a+1,b)*du)*(1-dv)+(at(a,b+1)*(1-du)+at(a+1,b+1)*du)*dv;
   return max(edge,.0001f);
 }
 float surface(float x,float z,Colour& c0,int k)const{
   float u,v; float edge=sample(x,.0057,z,c0,u,v);
   if(!edge)return 0;
   if(k==0)return edge*(.97f+.54f*s(.45,1.09,x));
   if(k==1||k==2)return edge*(.48f+.45f*s(.12,1.53,-x))*(k==2?s(-1.9,1.5,z):s(-1.4,1.6,-z));
   if(k==3)return edge*.436f*s(.075,1.598,-z);
   // Pass below the chain. At the two ends it rises up the column.
   return max(edge,.37f)*(s(1.863,.57,-x)+s(1.769,.324,abs(z))*s(1.474,.748,-x));
 }
};
struct Tone {Colour rgb;float a;Tone operator+(const Tone& b)const{return {rgb+b.rgb,a+b.a};}
 Tone operator-(const Tone& b)const{return {rgb-b.rgb,a-b.a};}
 Tone operator*(float f)const{return {rgb*f,a*f};}};
using Map=vector<Tone>;
int W=1984,H=2416;
void blur(Map& A,int n){
 Map B(A.size());
 for(int j=0;j<2;j++){
  #pragma omp parallel for
  for(int v=0;v<H;v++){
   Tone a{};auto p=[&](int u){return A[v*W+clamp(u,0,W-1)];};
   for(int k=-n;k<=n;k++)a=a+p(k);
   for(int i=0;i<W;i++){
    B[v*W+i]=a*(1.f/(2*n+1));
    a=(a-p(i-n))+p(i+n+1);
   }
  }
  #pragma omp parallel for
  for(int u=0;u<W;u++){
   Tone a{};auto p=[&](int v){return B[clamp(v,0,H-1)*W+u];};
   for(int k=-n;k<=n;k++)a=a+p(k);
   for(int i=0;i<H;i++){
    A[i*W+u]=a*(1.f/(2*n+1));
    a=(a-p(i-n))+p(i+n+1);
   }
  }
 }
}
void output(const string& path,const vector<Colour>& col){
 vector<unsigned char> out(W*H*3);
 for(size_t i=0;i<col.size();i++){
  auto c=col[i];
  for(int k=0;k<3;k++)out[3*i+k]=clamp(int((k==0?c.r:k==1?c.g:c.b)+.5f),0,255);
 }
 unsigned char *buf=nullptr;
 size_t len=WebPEncodeRGB(out.data(),W,H,W*3,91,&buf);
 ofstream file(path,ios::binary);
 if(!file||!len)throw runtime_error("map export failed");
 file.write((char*)buf,len);WebPFree(buf);
}
