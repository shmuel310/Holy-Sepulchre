#pragma once
// Vertices are sampled over a cosine-weighted hemisphere using the full resolution
// triangle scene. Indirect sun, sky occlusion, aperture light and votive lights
// are stored separately from the albedo. Primary sun visibility stays dynamic.
#include <embree4/rtcore.h>
#include <algorithm>
#include <fstream>
#include <iostream>
#include <cmath>
#include <vector>
#include <array>
#include <cstdio>
#include <cstdlib>
#include <omp.h>
using namespace std;
struct v {
 float x=0,y=0,z=0;
 v operator+(v b)const{return {x+b.x,y+b.y,z+b.z};}
 v operator-(v b)const{return {x-b.x,y-b.y,z-b.z};}
 v operator*(v b)const{return {x*b.x,y*b.y,z*b.z};}
 v operator*(float k)const{return {x*k,y*k,z*k};}
 v& operator+=(v b){return *this=*this+b;}
 float dot(v b)const{return x*b.x+y*b.y+z*b.z;}
 float size()const{return sqrtf(dot(*this));}
 v unit()const{return *this*(1.f/max(size(),1e-9f));}
 v cross(v b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
};
struct Vertex {v p,n; float u,w; v color; float mode;};
struct Tri {unsigned a,b,c;};
struct Light {v p,col; float r;};
template<typename T> vector<T> read(const char *path){
 ifstream str(path,ios::binary|ios::ate);
 if(!str)throw runtime_error(path);
 size_t s=str.tellg(); vector<T> data(s/sizeof(T));
 str.seekg(0);str.read((char*)data.data(),s);return data;
}
RTCScene world;
const v sun=v{-.54,.855,.63}.unit();
static inline RTCRay ray(v p,v n,float dist){
 return {p.x,p.y,p.z,.0008f,n.x,n.y,n.z,0,dist,~0u,0,0};
}
static inline bool visible(v p,v n,float dist){
 RTCRay r=ray(p,n,dist);
 rtcOccluded1(world,&r);return r.tfar>0;
}
static inline float hashN(unsigned x){
 x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return (x&16777215)*(1.f/16777216);
}
