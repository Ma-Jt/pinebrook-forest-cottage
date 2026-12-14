// Pigments and lighting use a perceptual (sRGB) palette, composed before the final lens pass.
const common = /* glsl */ `
uniform float time,homeOn,lampOn,night,mist,reflectionPass,fogOffset;
uniform vec3 sunDir,sunColor,fillColor,haze,zenith;
uniform sampler2D grain;
float sat(float x){return clamp(x,0.,1.);}
float noise(vec2 p){return texture2D(grain,p*.00390625).x;}
float clouds(vec2 p){return noise(p)*.5+.28*noise(p*2.18)+.15*noise(p*4.41)+.07*noise(p*9.08);}
vec3 sky(vec3 dir){
  float u=dot(dir,normalize(vec3(-.54,.48,-.46)));
  float k=pow(max(u,0.),8.);
  float h=max(.0,dir.y);
  vec3 c=mix(haze*1.047,zenith,smoothstep(.0,.66,h));
  vec2 p=dir.xz/(.17+h)*9.+vec2(.023*time,0.);
  float cloud=smoothstep(.483,.789,clouds(p))*smoothstep(.02,.27,h);
  c=mix(c,vec3(1.,.966,.87)*sunColor,cloud*.56);
  c+=vec3(1.,.73,.38)*k*.246*sunColor;
  float stars=step(.994,texture2D(grain,dir.xz/max(.01,dir.y)*1.28).b);
  return c+stars*night*.68;
}
vec3 misted(vec3 col,vec3 point,vec3 dir,float d){
  float h=smoothstep(-1.,13.,point.y);
  float D=max(0.,d-14.-fogOffset);
  float f=1.-exp(-mist*D*(.015+.015*(1.-h))*(.24+smoothstep(2.,28.,D)));
  vec3 air=mix(haze,sky(dir),smoothstep(37.,73.,d));
  return mix(col,air,clamp(f,0.,.995));
}
`
export const skyVertex = /* glsl */ `
varying vec3 dir;
void main(){
  dir=position;
  vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
  gl_Position=p.xyww;
}
`
export const skyFragment =
  common +
  /* glsl */ `
varying vec3 dir;
void main(){gl_FragColor=vec4(sky(normalize(dir)),1.);}
`
export const worldVertex = /* glsl */ `
uniform float time;
attribute vec4 pigment;
#ifdef FOREST
attribute float treeId;
uniform sampler2D treeFade;
flat varying float showTree;
#endif
varying vec3 pos,N,C;
varying vec2 texcoord;
flat varying int mat;
void main(){
  mat=int(pigment.a*255.+.5); C=pigment.rgb;
  pos=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal);
  texcoord=uv;
  if(mat==10||mat==12){
    float t=mat==10?uv.y*.032:.019;
    pos.x+=t*(sin(pos.z*1.77+pos.x*.61+time*1.63)+.41*sin(pos.z*3.+time*2.7));
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  #ifdef FOREST
  showTree=texelFetch(treeFade,ivec2(int(treeId)%64,int(treeId)/64),0).r;
  if(showTree<=.001)gl_Position=vec4(0.,0.,-2.,1.);
  #endif
}
`
const shade = /* glsl */ `
uniform mat4 shadowMatrix;
uniform sampler2D shadowBuffer;
uniform float pixelShadow;
float visibility(vec3 p,vec3 n,float incidence){
  vec3 uvw=(shadowMatrix*vec4(p+n*.013,1.)).xyz*.5+.5;
  vec2 uv=uvw.xy;
  float border=max(abs(uv.x-.5),abs(uv.y-.5));
  if(border>.498||uvw.z>=1.||uvw.z<=0.)return .72;
  float bias=.000115+.00026*(1.-abs(incidence));
  float sum=0.;
  vec2 tex=uv/pixelShadow-.5;
  vec2 weight=fract(tex);
  vec2 cp=(floor(tex)+.5)*pixelShadow;
  for(int y=-1;y<=2;y++){
    for(int x=-1;x<=2;x++){
      vec2 offset=vec2(float(x),float(y));
      vec2 w=clamp(2.-abs(offset-weight),0.,1.);
      sum+=w.x*w.y*step(uvw.z-bias,texture2D(shadowBuffer,cp+offset*pixelShadow).x);
    }
  }
  return mix(sum*.1111111,.72,smoothstep(.44,.498,border));
}
`
export const worldFragment =
  common +
  shade +
  /* glsl */ `
#ifdef FOREST
flat varying float showTree;
#endif
uniform vec3 houseBulbs[6],oil;
uniform float homeScale;
varying vec3 pos,N,C;
varying vec2 texcoord;
flat varying int mat;
float lightAt(vec3 p,vec3 origin,float R,vec3 n){
  vec3 d=origin-p;
  float a=length(d);
  return pow(sat(1.-a/R),2.)*(.41+.73*max(dot(n,d/(.01+a)),0.));
}
void main(){
  #ifdef FOREST
  if(showTree<.999 && showTree<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))))discard;
  #endif
  if(reflectionPass>.5 && pos.y<-.49)discard;
  vec3 d=cameraPosition-pos;
  float dist=length(d);vec3 eye=d/max(.01,dist);
  vec3 n=normalize(N);
  bool leaf=mat==2||mat==10||mat==12;
  if(!leaf&&mat!=7&&dot(n,eye)<0.)n=-n;
  float D=dot(n,sunDir);
  float l=leaf?.24+.76*abs(D):max(.0,D);
  if(mat==7)l=max(.09,D*.81+.16);
  float sh=(mat==7||dist>47.)?.714:visibility(pos,n,D);
  vec3 c=C;
  vec2 p=pos.xz+vec2(.47,.72)*pos.y;
  if(mat==0||mat==6||mat==8||mat==13){
    vec2 t=p*(mat==6?1.46:3.1);
    c*=.89+noise(t*4.)*.122+.114*noise(t*16.);
    if(mat==8)c*=1.-.19*pow(1.-texcoord.y,3.)-.067*pow(abs(texcoord.x*2.-1.),8.);
    if(mat==13)c*=.911+.116*clouds(p*2.7);
  }
  if(mat==1){
    vec2 uv=texcoord;
    float s=noise(uv*vec2(4.,16.));
    float grainy=texture2D(grain,vec2(uv.x*.064,uv.y*.658+s*.057)).g;
    c*=.79+.204*grainy+.207*s;
  }
  if(mat==14){
    vec2 f=fract(pos.xz*8.3+pos.yy*vec2(0.,8.3));
    c*=1.-.14*(step(.71,f.x)+step(.71,f.y));
  }
  if(mat==12||mat==7)c*=.754+.445*noise(p*4.44);
  float overhead=.74+.26*n.y;
  if(leaf)overhead=.85+.15*n.y;
  float bounce=sat(-n.y);
  vec3 col=c*(fillColor*overhead+sunColor*(l*sh)+bounce*vec3(.16,.087,.048)*(1.-night));
  col+=vec3(.012,.026,.04)*(1.-sh*.91)*(1.-night);
  if(leaf||mat==7){
    float back=pow(max(.0,dot(-eye,sunDir)),3.);
    col+=c*(.067+back*.54)*sunColor*sh;
    col+=vec3(.051,.048,.004)*sh*max(.0,n.y)*sunColor;
  }
  if(mat==9){
    col+=pow(max(.0,dot(n,normalize(eye+sunDir))),29.)*.39*sh*sunColor;
    col+=pow(1.-sat(dot(n,eye)),3.)*.135*fillColor;
  }
  if(mat==17){
    float rim=pow(1.-sat(dot(n,eye)),3.);
    vec2 q=texcoord;
    float s=pow(sat(4.*q.x*(1.-q.x)*4.*q.y*(1.-q.y)),.36);
    vec3 warm=mix(vec3(.96,.449,.117),vec3(1.29,.919,.55),s);
    vec3 cool=vec3(.04,.098,.132)+.097*sky(reflect(-eye,n));
    gl_FragColor=vec4(mix(cool,warm,homeOn),.73-.178*homeOn+.17*rim);
    return;
  }
  if(mat==16){
    float f=pow(1.-sat(dot(n,eye)),2.);
    float a=pow(max(.0,dot(n,normalize(eye+vec3(.83,.22,.12)))),44.);
    gl_FragColor=vec4(mix(fillColor*.91,vec3(1.,.85,.51),lampOn),.091+.5*f+a*.53);return;
  }
  if(dist<41.&&mat!=7){
    float warm=0.;
    for(int i=0;i<6;i++){
      warm+=lightAt(pos,houseBulbs[i],(i<2?2.57:2.02)*homeScale,n)*(i<2?.98:.63);
    }
    warm*=homeOn;
    warm+=lampOn*lightAt(pos,oil,2.147,n)*1.33;
    col+=warm*(c*.63+.357)*vec3(1.,.474,.123);
  }
  if(mat==3){
    vec2 q=texcoord;
    float s=pow(sat(4.*q.x*(1.-q.x)*4.*q.y*(1.-q.y)),.23);
    vec3 off=vec3(.083,.149,.159)*fillColor+.105*sky(reflect(-eye,n));
    vec3 on=vec3(1.,.494,.157)+s*vec3(.12,.276,.154)+.12*q.y;
    col=mix(off,on,homeOn);
  }
  if(mat==15)col=mix(col*.451,vec3(1.,.691,.354),homeOn);
  if(mat==5&&lampOn<.027)discard;
  if(mat==4||mat==5)col=mix(col*.25,vec3(1.38,1.19,.68),mat==5?lampOn:homeOn);
  // Atmospheric perspective lifts deep shadow colors toward the sky as distance grows.
  col=misted(col,pos,-eye,dist);
  gl_FragColor=vec4(col,1.);
}
`
export const waterVertex = /* glsl */ `
varying vec3 pos;
varying vec2 tc;
void main(){pos=position;tc=uv;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
`
export const waterFragment =
  common +
  shade +
  /* glsl */ `
varying vec3 pos;
varying vec2 tc;
uniform mat4 reflectedMatrix;
uniform sampler2D reflected;
void main(){
  vec3 eye=normalize(cameraPosition-pos);
  vec2 p=pos.xz*vec2(3.26,19.);
  float f=noise(p+vec2(time*1.36,-time*.42))*.59+noise(p*1.91-time*vec2(.729,.48))*.41;
  vec3 n=normalize(vec3(.057*(noise(p*1.7+time)-.5),1.,.15*(f-.5)));
  vec4 proj=reflectedMatrix*vec4(pos,1.);
  vec2 uv=proj.xy/proj.w*.5+.5+vec2(n.x*.361,n.z*.469);
  vec3 ref=texture2D(reflected,clamp(uv,.002,.998)).rgb;
  float fresnel=pow(1.-sat(eye.y),3.);
  float wave=clouds(pos.xz*vec2(2.3,6.)+f*.3);
  float sh=visibility(pos,vec3(0.,1.,0.),.9);
  vec3 base=mix(vec3(.061,.41,.452),vec3(.258,.778,.723),wave*.639+tc.y*.49);
  vec3 col=mix(base*(fillColor*.895+sh*sunColor*.583),ref,.273+fresnel*.426);
  float glints=smoothstep(.779,.926,f)+.39*smoothstep(.832,.92,noise(p*vec2(.63,1.73)+time*.56));
  col+=glints*vec3(1.,1.,.844)*(.149+sh*.82)*sunColor;
  col+=smoothstep(.719,.89,tc.y+f*.143)*vec3(.13,.17,.111)*sunColor;
  gl_FragColor=vec4(misted(col,pos,-eye,distance(cameraPosition,pos)),1.);
}
`
export const screenV = /* glsl */ `
varying vec2 tc;
void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}
`
// Depth-aware contact shading, gauzy highlights and gentle film response.
export const screenF = /* glsl */ `
uniform sampler2D image,zTex,soft;
uniform vec2 pixel;
uniform float aspect,night,quality,fogOffset;
uniform vec3 sunColor;
varying vec2 tc;
float depth(vec2 u){
  float z=texture2D(zTex,u).x;
  return 6.6/(110.-109.94*z);
}
float ambient(float z){
  vec2 dir=vec2(.0,1.);
  float strength=.0;
  float rad=clamp(.36/z,.003,.059);
  for(int i=0;i<8;i++){
    dir=mat2(.7374,.67549,-.67549,.7374)*dir;
    vec2 d=dir*vec2(1./aspect,1.)*rad*(.162+.104*float(i));
    vec2 diff=z-vec2(depth(tc+d),depth(tc-d));
    vec2 a=smoothstep(vec2(.006*z*.26),vec2(.04),diff);
    vec2 r=1.-smoothstep(vec2(.16),vec2(.669),abs(diff));
    float symmetry=smoothstep(.0,.19,diff.x+diff.y);
    strength+=dot(a*r,vec2(.36+.64*symmetry));
  }
  return 1.-min(.387,strength*.067);
}
void main(){
  vec3 c=texture2D(image,tc).rgb;
  float z=depth(tc);
  vec4 glow=vec4(0.);
  vec2 d=pixel*4.33;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)glow+=texture2D(soft,tc+vec2(float(i),float(j))*d)/9.;
  vec3 blurred=glow.rgb;
  float ao=quality>.1&&z<37.?ambient(z):1.;
  c*=vec3(ao,ao*.953+.047,ao*.851+.149);
  c+=max(vec3(0.),blurred-.578)*.271;
  c+=vec3(.111,.095,.061)*sunColor*glow.a*(1.-night)*(.76+.48*tc.y);
  c=mix(c,blurred,smoothstep(31.,69.,z-fogOffset)*.346);
  vec2 p=tc*2.-1.;
  c=(c-.439)*1.072+.439;
  c+=vec3(.009,.011,.019);
  c*=1.-.103*dot(p,p);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.011;
  gl_FragColor=vec4(c,1.);
}
`
export const blurF = /* glsl */ `
uniform sampler2D image,zTex,shadowBuffer;
uniform mat4 shadowMatrix,invVP;
uniform float quality,night;
uniform vec3 eye;
varying vec2 tc;
// Integrate shafts of sunlight through the canopy at quarter resolution.
float shafts(){
  if(quality<.1||night>.98)return 0.;
  vec4 hit=invVP*vec4(tc*2.-1.,texture2D(zTex,tc).x*2.-1.,1.);
  vec3 ray=hit.xyz/hit.w-eye;
  float len=min(35.,length(ray));
  vec3 span=normalize(ray)*len;
  vec3 base=(shadowMatrix*vec4(eye,1.)).xyz*.5+.5;
  vec3 stepLight=(shadowMatrix*vec4(span,0.)).xyz*.5;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
  float sum=0.;
  for(int i=0;i<26;i++){
    float f=(float(i)+jitter)/26.;
    vec3 q=base+stepLight*f;
    float h=eye.y+span.y*f;
    float edge=max(abs(q.x-.5),abs(q.y-.5));
    float air=(1.-smoothstep(.402,.492,edge))*(1.-smoothstep(6.,14.,h));
    sum+=air*step(q.z-.00031,texture2D(shadowBuffer,q.xy).x);
  }
  return clamp(sum*len/595.,0.,1.);
}
uniform vec2 pixel;
void main(){
 vec2 d=pixel*1.371;
 vec3 c=texture2D(image,tc+d).rgb+texture2D(image,tc-d).rgb+texture2D(image,tc+d*vec2(-1.,1.)).rgb+texture2D(image,tc+d*vec2(1.,-1.)).rgb;
 gl_FragColor=vec4(c*.25,shafts());
}
`
