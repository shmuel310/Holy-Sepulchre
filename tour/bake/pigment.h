#pragma once
// Use the coloured artwork when calculating reflected radiance. The
// illumination solve uses a lower frequency proxy on each painted vertex.
// The environment probe sees the full image at the hit coordinates.
#include <unordered_map>
extern "C" unsigned char* WebPDecodeRGB(const unsigned char*,size_t,int*,int*);
extern "C" void WebPFree(void*);
struct Painting {
  unsigned char *p;int w,h;
  v pixel(float u,float t)const{
    int i=clamp(int(u*w),0,w-1),j=clamp(int((1-t)*h),0,h-1);
    auto a=p+3*(i+j*w);
    return v{float(a[0]),float(a[1]),float(a[2])}*(1.f/255);
  }
  v tint(float u,float t)const{
    v b={};
    for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
      v c=pixel(u+.0029f*i,t+.0029f*j);
      b+=c*c;
    }
    // Lift shadowed pigments a little to avoid counting occlusion twice.
    return b*(.832f/25)+v{.118f,.093f,.081f};
  }
};
struct Palette {
  vector<unsigned short> group;
  vector<v> bounce;
  vector<Painting> maps;
};
static Palette pigments(const vector<Vertex>& verts){
  Palette a;
  a.group.resize(verts.size());a.bounce.resize(verts.size());a.maps.emplace_back();
  unordered_map<string,int> names;
  ifstream f("bake/scene.paints");int start,end;
  string path;
  while(f>>start>>end>>path){
    int j=names[path];
    if(!j){
      string file="assets/"+path+".webp";
      auto b=read<unsigned char>(file.c_str());
      Painting p;p.p=WebPDecodeRGB(b.data(),b.size(),&p.w,&p.h);
      if(!p.p)throw runtime_error("No texture for probe "+path);
      j=a.maps.size();names[path]=j;a.maps.push_back(p);
    }
    for(int k=start;k<end;k++){
       a.group[k]=j;
       a.bounce[k]=a.maps[j].tint(verts[k].u,verts[k].w);
    }
  }
  cerr<<a.maps.size()-1<<" painted surfaces in reflection solve"<<endl;
  return a;
}
