// Directional reflections from ray samples in eighteen parts of the model.
// Box projection reduces sliding on the marble, especially in the tiny
// rooms under the Rotunda. Intermediate roughness samples lower mip levels.
import {shrineWest} from '../model/measures.mjs'
export const reflections=`
uniform sampler2D radiance;
vec3 sampleRoom(vec3 position,vec3 dir,float soft){
  float x=position.x,z=position.z,y=position.y;
  vec3 centre=vec3(0.,10.104,5.241);
  vec3 low=vec3(-11.,.02,-11.),high=vec3(11.,24.,11.);
  float site=3.;
  float localX=x+${shrineWest};
  if(localX < 4.15 && localX>-3.7 && abs(z)<2.2 && y<5.9){
    if(localX<-.42){
      site=0.;centre=vec3(-1.938,1.552,.299);
      low=vec3(-3.056,.113,-1.139);high=vec3(-.804,2.96,.975);
    }else{
      site=1.;centre=vec3(1.454,1.435,.577);
      low=vec3(-.035,.112,-1.603);high=vec3(2.93,3.76,1.666);
    }
  }else if(x>52.&&y<2.56){
    if(x>76.686 || x>73.7 && y<-5.8){
      site=10.;centre=vec3(79.777,-6.289,10.643);
      low=vec3(77.,-8.21,7.73);high=vec3(83.37,-2.64,13.29);
    }else{
      site=9.;centre=vec3(67.558,-2.639,5.857);
      low=vec3(61.39,-4.6,-1.19);high=vec3(75.,2.656,12.2);
    }
  }else if(z< -10.4&&x>1.36&&x<46.3&&y<8.6){
    if(x<11.2){
      if(z< -21.718){
        site=13.;centre=vec3(6.232,2.166,-26.15);
        low=vec3(.7,.354,-28.93);high=vec3(10.08,5.47,-22.57);
      }else{
        site=12.;centre=vec3(6.913,1.772,-15.302);
        low=vec3(2.697,.006,-21.69);high=vec3(10.651,7.446,-10.01);
      }
    }else if(x>33.64&&z< -14.927&&x<39.016){
      site=16.;centre=vec3(36.234,1.539,-18.527);
      low=vec3(33.76,.001,-20.647);high=vec3(38.647,4.325,-15.762);
    }else if(x>26.351&&z> -14.927){
      site=17.;centre=vec3(29.699,2.051,-11.142);
      low=vec3(25.049,.003,-15.524);high=vec3(33.78,8.83,-7.277);
    }else if(x<39.016){
      site=14.;centre=vec3(23.154,3.804,-16.778);
      low=vec3(15.22,.003,-19.814);high=vec3(29.871,7.182,-11.917);
    }else{
      site=15.;centre=vec3(41.992,1.108,-18.39);
      low=vec3(39.781,-.328,-20.842);high=vec3(43.907,1.954,-16.073);
    }
  }else if(z>22.86 || y>24. || x>48.){
    site=11.;centre=vec3(18.75,3.3,31.32);
    low=vec3(13.811,0.,23.578);high=vec3(32.,25.,49.);
  }else if(x>22.&&z>11.602){
    if(y<4.6){
      site=8.;centre=vec3(32.461,1.814,15.039);
      low=vec3(27.013,0.,12.991);high=vec3(36.087,3.87,16.978);
    }else{
      site=z<17.395?6.:7.;centre=z<17.395?vec3(31.219,6.645,15.228):vec3(31.021,6.742,20.014);
      low=vec3(26.87,4.59,z<17.395?11.814:17.214);high=vec3(37.524,z<17.395?9.651:8.87,z<17.395?17.776:21.487);
    }
  }else if(x>11.04&&z>7.5){
    site=4.;centre=vec3(18.54,1.897,14.676);
    low=vec3(9.,0.,8.32);high=vec3(21.49,9.887,20.86);
  }else if(x>11.04){
    site=5.;centre=vec3(24.223,4.665,.631);
    low=vec3(13.,.667,-5.69);high=vec3(29.09,18.,5.69);
  }else if(localX>3.475&&y<8.75&&abs(z)<3.84){
    site=2.;centre=vec3(6.54,2.841,0.);
    low=vec3(4.15,.076,-6.);high=vec3(12.,11.29,6.);
  }
  if(site<2.5){centre.x-=${shrineWest};low.x-=${shrineWest};high.x-=${shrineWest};}
  if(all(greaterThan(position,low))&&all(lessThan(position,high))){
    vec3 q=(mix(low,high,step(vec3(0.),dir))-position)/(dir+vec3(.000004));
    vec3 end=position+dir*max(.022,min(q.x,min(q.y,q.z)));
    dir=normalize(mix(dir,normalize(end-centre),.89));
  }
  vec2 uv=vec2(fract(.5+atan(dir.x,dir.z)*.15915494),.5+asin(clamp(dir.y,-1.,1.))*.31830988);
  // 3 × 6 radiance tiles. The side gutters wrap around the azimuth.
  vec2 cell=vec2(mod(site,3.),5.-floor(site/3.));
  uv=(cell*vec2(544.,288.)+16.+uv*vec2(512.,256.))/vec2(1632.,1728.);
  vec3 value=textureLod(radiance,uv,soft).rgb;
  vec3 q=value*value;
  return min(vec3(5.72),q/max(vec3(.043),1.-q));
}
`
