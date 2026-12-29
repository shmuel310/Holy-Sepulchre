// One small sheet for all materials on the motion mesh. This lets a
// visitor cross any doorway while the full materials are on their way.
// Keep an alpha channel for the foliage. The atlas has no shared mips.
#include <algorithm>
#include <vector>
#include <string>
#include <stdexcept>
#include <iostream>
#include <fstream>
#include <cstddef>
#include <cmath>
using namespace std;
extern "C" unsigned char* WebPDecodeRGBA(const unsigned char*,size_t,int*,int*);
extern "C" size_t WebPEncodeRGBA(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
int main(int argc,char** argv){
 if(argc<2||argc>3)throw runtime_error("expected a thumbnail description and an optional output path");
 ifstream input(argv[1]);
 int n,s,columns;
 if(!(input>>n>>s>>columns))throw runtime_error("No material list");
 const int W=s*columns,H=s*((n+columns-1)/columns);
 vector<unsigned char> output(size_t(W)*H*4,0);
 string file;
 for(int i=0;i<n;i++){
  input>>file;
  ifstream source(file,ios::binary|ios::ate);
  if(!source)throw runtime_error("missing "+file);
  vector<unsigned char> raw(source.tellg());
  source.seekg(0);source.read((char*)raw.data(),raw.size());
  int w=0,h=0;
  auto p=WebPDecodeRGBA(raw.data(),raw.size(),&w,&h);
  if(!p)throw runtime_error("bad "+file);
  for(int y=0;y<s;y++){
    int y0=floor(float(y)*h/s),y1=max(y0+1,(y+1)*h/s);
    auto dest=output.data()+4*((i%columns)*s+((i/columns)*s+y)*W);
    for(int x=0;x<s;x++){
      int x0=floor(float(x)*w/s),x1=max(x0+1,(x+1)*w/s);
      double a=0,d[3]={};
      for(int j=y0;j<y1;j++){
        auto q=p+4*(j*w+x0);
        for(int k=x0;k<x1;k++,q+=4){
          a+=q[3];
          for(int l=0;l<3;l++)d[l]+=int(q[l])*q[3];
        }
      }
      for(int l=0;l<3;l++)*dest++=round(d[l]/max(1.,a));
      *dest++=round(a/((x1-x0)*(y1-y0)));
    }
  }
  WebPFree(p);
 }
 unsigned char *data=nullptr;
 size_t len=WebPEncodeRGBA(output.data(),W,H,W*4,87,&data);
 if(!data||!len)throw runtime_error("preview encode");
 ofstream image(argc>=3?argv[2]:"dist/data/materials.webp",ios::binary);image.write((char*)data,len);
 if(!image)throw runtime_error("cannot write previews");
 WebPFree(data);
}
