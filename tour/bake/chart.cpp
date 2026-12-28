// Upload only the UV charts actually used in the mesh. Regions come from
// each parametric patch, retaining the original texels, replicated gutters
// and orientation. A source photograph never shares a file with another.
// Compilation uses the public C ABI of libwebp. Data are WebP throughout.
#include <algorithm>
#include <vector>
#include <string>
#include <stdexcept>
#include <iostream>
#include <fstream>
#include <cstddef>
using namespace std;
extern "C" unsigned char* WebPDecodeRGB(const unsigned char*,size_t,int*,int*);
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
int main(int argc,char** argv){
 if(argc<2)throw runtime_error("missing UV chart description");
 ifstream cin(argv[1]);if(!cin)throw runtime_error("unreadable UV chart description");
 string src,dst;int iw,ih,n,ow,oh,pad;
 while(cin>>src && src!="END" && cin>>dst>>iw>>ih>>ow>>oh>>pad>>n){
  ifstream input(src,ios::binary|ios::ate);
  if(!input) throw runtime_error("texture unavailable "+src);
  vector<unsigned char> raw(input.tellg());
  input.seekg(0); input.read((char*)raw.data(),raw.size());
  int w=0,h=0;
  auto image=WebPDecodeRGB(raw.data(),raw.size(),&w,&h);
  if(!image||w!=iw||h!=ih) throw runtime_error("UV chart dimensions "+src);
  vector<unsigned char> output(size_t(ow)*oh*3);
  for(int i=0;i<n;i++){
    int u,v,x,y,s,t;
    cin>>u>>v>>x>>y>>s>>t;
    for(int b=-pad;b<t+pad;b++){
     const int iy=clamp(v+b,0,ih-1),oy=y+b;
     for(int a=-pad;a<s+pad;a++){
       const int ix=clamp(u+a,0,iw-1),ox=x+a;
       if(ox<0||ox>=ow||oy<0||oy>=oh)throw runtime_error("packing error "+src);
       copy_n(image+3*(iy*iw+ix),3,output.data()+3*(oy*ow+ox));
     }
    }
  }
  WebPFree(image);
  unsigned char *data=nullptr;
  size_t len=WebPEncodeRGB(output.data(),ow,oh,ow*3,94,&data);
  if(!data||!len)throw runtime_error("atlas export "+dst);
  ofstream file(dst,ios::binary);file.write((char*)data,len);
  if(!file)throw runtime_error("cannot write "+dst);
  WebPFree(data);
 }
}