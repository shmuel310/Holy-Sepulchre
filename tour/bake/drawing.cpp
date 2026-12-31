// Orthographic research plates. Pixel centres and clipping planes are supplied
// in the church frame, in metres. Read both the underlying triangle mesh
// and the independently generated solid section from bake/slice.mjs.
#define main sphericalMain
#include "spherical.cpp"
#undef main
struct Plane {
 string name;
 int w,h;
 float span,emphasis;
 v p,x,y,d;
 vector<unsigned char> cap;
 vector<unsigned char> groups;
};
struct Seg {float a,b,c,d;};
static inline float line(float x){return min(1.f,max(0.f,x));}
void draw(const Plane& q,int samples,string dst){
 double t=omp_get_wtime();
 // The web paper is a rectangular crop from the historical drawing.
 // q.x and q.y are per-pixel vectors on its model section.
 const int w=q.w,h=q.h;
 const float px=q.x.size(),unit=1.f/px;
 auto dest=dst+"/"+q.name;
 // Compute real triangle-plane intersections in addition to solid fills.
 // Coplanar pairs are deliberately omitted. Retain the forward half.
 vector<Seg> seg;
 for(unsigned i=0;i<faces.size();i++){
   if(!q.groups[groups[i]])continue;
   auto tri=faces[i];
   const v a=vertices[tri.a].p-q.p,b=vertices[tri.b].p-q.p,c=vertices[tri.c].p-q.p;
   float s=a.dot(q.d),u=b.dot(q.d),r=c.dot(q.d);
   if(max(max(s,u),r)<0||min(min(s,u),r)>=0)continue;
   v A[2];int n=0;
   auto edge=[&](v l,v h,float f,float g){if((f<0)!=(g<0))A[n++]=l+(h-l)*(f/(f-g));};
   edge(a,b,s,u);edge(b,c,u,r);edge(c,a,r,s);
   if(n!=2)continue;
   const auto uv=[&](v a){return pair<float,float>(a.dot(q.x)*unit*unit,a.dot(q.y)*unit*unit);};
   const auto [x,y]=uv(A[0]);const auto [z,b2]=uv(A[1]);
   if(max(x,z)<0||max(y,b2)<0||min(x,z)>=w||min(y,b2)>=h)continue;
   seg.push_back({x,y,z,b2});
 }
 ofstream outline(dest+".seg",ios::binary);
 outline.write((char*)seg.data(),sizeof(Seg)*seg.size());
 if(!outline)throw runtime_error("Unable to save intersections");
 view={q.name,q.p,q.p+q.d,44,q.emphasis,1};
 angle=px/root(float(samples))*.125f;
 vector<uint8_t> pix(w*h*3);
 vector<float> depth(w*h,-1.f);
 const v paper={.971f,.955f,.91f};
 const v hatch={.305f,.266f,.186f};
 #pragma omp parallel for schedule(dynamic,2) num_threads(threads)
 for(int j=0;j<h;j++){
   for(int i=0;i<w;i++){
     int k=w*j+i;
     v sum{};
     float phase=hashN(4321*k+6578)*2*pi;
     for(int l=0;l<samples;l++){
       float sx=fract(.5f+.754877666f*l),sy=fract(.5f+.569840291f*l);
       float x=i+sx,y=j+sy;
       int idx=(j*2+int(2*sy))*2*w+i*2+int(2*sx);
       v c=paper;
       if(q.cap[idx]){
         float mark=fract((x+y*.94f)*.137f);
         float a=.365f*(mark<.224f)+.041f*hashN(idx*28641);
         c=mix(hatch,paper,a);
       }else{
         v pos=q.p+q.x*x+q.y*y;
         Hit H;
         float dist=.00016f;
         for(int pass=0;pass<8;pass++){
           if(!cast(q.d,dist,H,pos)||H.distance>q.span)break;
           if(!q.groups[H.part-mats.data()]){dist=H.distance+.0011f;continue;}
           if(!l)depth[k]=H.distance;
           const float scale=px/root(float(samples));
           float boost=scale/max(H.distance*angle,.000001f);
           float levels=log2f(boost);
           if(H.level>0)H.level=max(0.f,H.level+levels);
           if(H.levelN>0)H.levelN=max(0.f,H.levelN+levels);
           H.du*=boost;H.dv*=boost;
           c=shade(H,q.d,phase+2*pi*l/samples);
           float fog=.051f+.232f*(H.distance/q.span);
           c=mix(ldr(c),paper,fog);
           break;
         }
       }
       sum+=c*c;
     }
     auto code=[&](float a){return uint8_t(line(root(max(0.f,a/samples)))*255+.5f);};
     pix[k*3]=code(sum.x);pix[k*3+1]=code(sum.y);pix[k*3+2]=code(sum.z);
   }
 }
 ofstream im(dest+".rgb",ios::binary);im.write((char*)pix.data(),pix.size());
 ofstream z(dest+".depth",ios::binary);z.write((char*)depth.data(),depth.size()*sizeof(float));
 if(!im||!z)throw runtime_error("Unable to save model cross section");
 cerr<<q.name<<"  "<<w<<" × "<<h<<" • "<<seg.size()<<" edges • "<<(omp_get_wtime()-t)<<" s"<<endl;
}
int main(int argc,char** argv){
 if(argc<3)return 1;
 string dst=argv[1];int samples=clamp(atoi(argv[2]),1,64);
 threads=clamp(omp_get_max_threads(),1,4);
 prepare();ifstream spec(dst+"/plates.dat");
 if(!spec)throw runtime_error("Missing drawing camera file");
 Plane q;
 while(spec>>q.name>>q.w>>q.h>>q.span>>q.emphasis>>q.p>>q.x>>q.y>>q.d){
   if(q.w<1||q.h<1||fabsf(q.d.size()-1)>.0001f)throw runtime_error(q.name);
   q.cap=read<unsigned char>((dst+"/"+q.name+".mask").c_str());
   q.groups=read<unsigned char>((dst+"/"+q.name+".groups").c_str());
   if(int(q.cap.size())!=4*q.w*q.h||q.groups.size()!=mats.size())throw runtime_error("Section size mismatch");
   draw(q,samples,dst);
 }
}