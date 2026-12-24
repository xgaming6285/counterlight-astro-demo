/*! Parts of the shape formulas follow Inigo Quilez (https://iquilezles.org/articles/distfunctions/).
* The MIT License. Copyright (c) Inigo Quilez
* Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
var e=`#fbf8f2`,t=`#f6f1e7`,n=`#3a4f80`,r=e=>{let t=String(+Number(e).toFixed(4)),n=t.indexOf(`.`)<0?t+`.0`:t;return n.charAt(0)===`-`?`(`+n+`)`:n},i=(e,...t)=>{let n=e[0];for(let i=0;i<t.length;i++)n+=(typeof t[i]==`number`?r(t[i]):t[i])+e[i+1];return n},a=e=>{let t=String(e||`#888888`).replace(`#`,``);return[0,2,4].map(e=>(parseInt(t.substr(e,2),16)/255)**2.2)},o=e=>`vec3(`+e.map(r).join(`,`)+`)`,s=e=>String(e).startsWith(`vec3(`)?e:o(a(e)),c=1.55,l=e=>o(a(e).map(e=>e*c)),u=(e,t,n)=>Math.min(Math.max(e,t),n),d=(e,t,n,r,i)=>e+(t-e)*u((i-n)/(r-n),0,1),f=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]},p=e=>{let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}},m=i`
precision highp float;
uniform vec2 uRes;
uniform vec2 uOrb;
uniform int uSteps;
uniform int uSh;
const vec3 LDIR=${o(f([-.55,.85,.65]))};
const vec3 BGTOP=${l(`#fbf1df`)};
const vec3 BGBOT=${l(`#ecd9bd`)};
const vec3 GND=${l(`#f1e2c9`)};
const float KEY=3.0;
#define Z(e,k) q=e;if(q<d){d=q;m=k;}
#define S(a,b) sp=a;shn=b;
const float FOC=${1/Math.tan(Math.PI/12)};

float b2f(bool x){return x?1.0:0.0;}
float sstep(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*(3.0-2.0*t);}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
float frac(float x){return x-floor(x);}
float hash(vec3 p){return frac(sin(p.x*127.1+p.y*311.7+p.z*74.7)*43758.5453);}
float vnoise(vec3 p){
vec3 i=floor(p),fr=p-i,u=fr*fr*(3.0-2.0*fr);
float a=mix(mix(hash(i),hash(i+vec3(1.0,0.0,0.0)),u.x),mix(hash(i+vec3(0.0,1.0,0.0)),hash(i+vec3(1.0,1.0,0.0)),u.x),u.y);
float b=mix(mix(hash(i+vec3(0.0,0.0,1.0)),hash(i+vec3(1.0,0.0,1.0)),u.x),mix(hash(i+vec3(0.0,1.0,1.0)),hash(i+vec3(1.0,1.0,1.0)),u.x),u.y);
return mix(a,b,u.z);
}
float fbm(vec3 p){float s=0.0,a=0.5;for(int i=0;i<3;i++){s+=a*vnoise(p);a*=0.5;p*=2.03;}return s;}
float sdCyl(vec3 p,float r,float y0,float y1,float rb){
float hh=(y1-y0)*0.5,cy=y0+hh,dx=length(p.xz)-(r-rb),dy=abs(p.y-cy)-(hh-rb);
return min(max(dx,dy),0.0)+length(max(vec2(dx,dy),0.0))-rb;
}
float sdCyl(vec3 p,float r,float y0,float y1){return sdCyl(p,r,y0,y1,0.0);}
float sdCone(vec3 p,float r1,float r2,float y0,float y1){
float h=(y1-y0)*0.5,qx=length(p.xz),qy=p.y-(y0+h),k2x=r2-r1,k2y=2.0*h;
float cax=qx-min(qx,qy<0.0?r1:r2),cay=abs(qy)-h;
float t=clamp(((r2-qx)*k2x+(h-qy)*k2y)/(k2x*k2x+k2y*k2y),0.0,1.0);
float cbx=qx-r2+k2x*t,cby=qy-h+k2y*t,s=(cbx<0.0&&cay<0.0)?-1.0:1.0;
return s*sqrt(min(cax*cax+cay*cay,cbx*cbx+cby*cby));
}
float coneR(float r1,float r2,float y0,float y1,float y){return r1+(r2-r1)*clamp((y-y0)/(y1-y0),0.0,1.0);}
float sdSph(vec3 p,vec3 c,float r){return length(p-c)-r;}
float sdEllip(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.0)/max(k1,1e-6);}
float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0)-r;}
float sdTorusXY(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h)-r;}
vec2 rotY(float x,float z,float a){float c=cos(a),s=sin(a);return vec2(c*x-s*z,s*x+c*z);}
vec2 rotX(float y,float z,float a){float c=cos(a),s=sin(a);return vec2(c*y-s*z,s*y+c*z);}
`,h=`
vec2 mapS(vec3 p,bool skipG){return scenePart(p,skipG);}
vec3 calcN(vec3 p,bool skipG){
const vec2 k=vec2(1.0,-1.0);
const float e=0.0012;
return normalize(k.xyy*mapS(p+k.xyy*e,skipG).x+k.yyx*mapS(p+k.yyx*e,skipG).x+
k.yxy*mapS(p+k.yxy*e,skipG).x+k.xxx*mapS(p+k.xxx*e,skipG).x);
}
vec2 march(vec3 ro,vec3 rd,bool skipG){
float t=0.0,m=-1.0;
for(int i=0;i<96;i++){
if(i>=uSteps) break;
vec2 dm=mapS(ro+rd*t,skipG);
if(dm.x<0.0007*(1.0+t)){m=dm.y;break;}
t+=dm.x*0.85;
if(t>40.0) break;
}
if(m<0.0&&rd.y<-1e-4) return vec2(-ro.y/rd.y,0.0);   // analytic ground plane
return vec2(t,m);
}
float shadow(vec3 p,vec3 l){
float res=1.0,t=0.02;
for(int i=0;i<24;i++){
if(i>=uSh) break;
float d=mapS(p+l*t,true).x;
res=min(res,9.0*d/t);
if(d<=0.0005){res=0.0;break;}
t+=clamp(d,0.02,0.25);
if(t>4.0) break;
}
return clamp(res,0.0,1.0);
}
float ao(vec3 p,vec3 n){
float occ=0.0,sca=1.0;
for(int i=0;i<5;i++){float h=0.02+0.07*float(i);occ+=(h-mapS(p+n*h,true).x)*sca;sca*=0.75;}
return clamp(1.0-1.6*occ,0.0,1.0);
}
vec3 bgC(float dy){return mix(BGBOT,BGTOP,clamp(dy*1.6+0.5,0.0,1.0));}
vec3 envC(vec3 rd){
float s=max(dot(rd,LDIR),0.0);
return bgC(rd.y)*0.85+vec3(sstep(0.88,0.97,s)*2.6+sstep(0.5,1.0,rd.y)*0.6);
}
vec3 shade(vec3 p,vec3 rd,float m,bool skipG){
vec3 n=vec3(0.0,1.0,0.0);
if(m>0.5) n=calcN(p,skipG);
float sh=shadow(p+n*0.003,LDIR),occ=ao(p,n);
if(m<0.5) return mix((0.62+0.38*sh*occ)*GND,bgC(-0.08),sstep(1.2,5.0,length(p.xz)));
float dif=max(dot(n,LDIR),0.0)*sh,sky=0.5+0.5*n.y,bnc=max(-n.y,0.0)*0.3+0.12;
vec3 hv=normalize(LDIR-rd);
float ndh=max(dot(n,hv),0.0),fres=pow(1.0-max(-dot(n,rd),0.0),4.0);
vec3 base;float sp=0.3;float shn=30.0;
matLook(m,p,n,base,sp,shn);
float spec=sp*pow(ndh,shn)*sh*(shn+8.0)/40.0;
return base*vec3(KEY*dif*0.55+sky*0.55*occ+bnc*occ)+vec3(spec)+fres*0.35*occ*bgC(n.y);
}
vec3 glassCol(vec3 p,vec3 rd,float m){
vec3 n=calcN(p,false);
float cosv=max(-dot(n,rd),0.0),fr=0.04+0.96*pow(1.0-cosv,5.0);
vec3 o2=p+rd*0.004,inner=bgC(rd.y);
vec2 h2=march(o2,rd,true);
if(h2.y>=0.0) inner=shade(o2+rd*h2.x,rd,h2.y,true);
float edge=1.0-cosv;
vec3 tr=inner*glassTint(m)*(0.93-0.35*edge*edge);
return tr*(1.0-fr)+envC(reflect(rd,n))*(fr+0.06)+vec3(pow(edge,6.0)*0.25);
}
`;function g(e){let t=``;return e===`heart`?t=`float hu=q.x*1.75,hv=-q.y*1.75+0.35,bb=hu*hu+hv*hv-1.0;m=sstep(0.02,-0.02,bb*bb*bb-hu*hu*hv*hv*hv)*b2f(r<0.8);`:e===`tulip`?t=`m=max(m,sstep(0.33,0.30,length(vec2(q.x,(q.y-0.35)*1.2))));m=max(m,sstep(0.27,0.24,length(vec2(q.x,q.y*1.2))));m=max(m,sstep(0.20,0.17,length(vec2(q.x,(q.y+0.32)*1.2))));m=max(m,b2f(abs(q.x)<0.025)*b2f(q.y<0.5)*b2f(q.y>-0.55));`:e===`rosetta`&&(t=`float vv=q.y+0.05,qv=vv/0.72,wd=0.5*sqrt(clamp(1.0-qv*qv,0.0,1.0));m=b2f((q.x/0.5)*(q.x/0.5)+qv*qv<1.0)*b2f(frac((-vv+2.2*q.x*q.x)/0.13)<0.62)*b2f(vv>-0.62)*b2f(abs(q.x)<wd);m=max(m,b2f(abs(q.x)<0.018)*b2f(vv>-0.75)*b2f(vv<0.7));m=max(m,sstep(0.1,0.085,length(vec2(q.x,vv+0.62))));m*=b2f(r<0.82);`),`float artM(vec2 q){float r=length(q),m=0.0,ring=sstep(0.80,0.90,r);`+t+`return clamp(max(ring,m),0.0,1.0);}`}var _=`float emblem(vec2 q,float R){
float bean=sstep(1.03,0.97,length(vec2(q.x/(R*0.55),q.y/(R*0.78))));
float crease=sstep(R*0.075,R*0.11,abs(q.x-R*0.14*sin(q.y/(R*0.78)*3.14159)));
return clamp(bean*crease,0.0,1.0);
}`;function v(e,t,n){let i=(e&&e.length?e:[]).map(e=>({c:a(e.color),h:e.h==null?1:e.h}));i.length||i.push({c:a(`#5a3520`),h:1});let s=i.reduce((e,t)=>e+t.h,0),c=0,l=i.map(e=>(c+=e.h)/s),u=`float lt=clamp((p.y-`+r(t)+`)/`+r(n-t)+`,0.0,1.0);float ln=vnoise(vec3(p.x*9.0,p.y*3.0,p.z*9.0));vec3 lc=`+o(i[0].c)+`;`;for(let e=1;e<i.length;e++)u+=`lc=mix(lc,`+o(i[e].c)+`,sstep(`+r(l[e-1]-.04)+`,`+r(l[e-1]+.04)+`,lt+(ln-0.5)*0.05));`;return u}function y(e,t,n){let i=p(3),a=``;for(let o=0;o<n;o++){let s=o/n*6.283+(i()-.5)*.6,c=t*(.25+i()*.3),l=Math.cos(s)*c,u=Math.sin(s)*c,d=e-(-.02+i()*.14),f=i()*1.5,p=-.5+i();a+=`q2=rotY(p.x-`+r(l)+`,p.z-`+r(u)+`,`+r(f)+`);q3=rotX(p.y-`+r(d)+`,q2.y,`+r(p)+`);Z(sdBox(vec3(q2.x,q3.x,q3.y),vec3(0.11,0.11,0.11),0.035),6.0);
`}return a}var b={};b.mug=t=>{let n=t.accent||e,r=.12+.74*(t._fill==null?1:t._fill),a=d(.435,.5349999999999999,.07,1.2,r);return{ty:.55,consts:{GLAZE:n,LIQ:t.liquid||`#8a5a35`,FOAM:t.foam||`#f1e6d4`},funcs:g(t.art||`rosetta`),part:i`
float d=1e5,m=0.0,q;
Z(max(sdCone(p,${.48},${.58},0.0,${1}),-sdCone(p,${.435},${.5349999999999999},0.07,${1.2}))-0.012,1.0);
Z(max(sdTorusXY(p-vec3(${.61},0.5,0.0),0.26,0.05),-(p.x-0.52)),1.0);
Z(sdCyl(p,${a+.005},0.1,${r}),2.0);
`+(t.saucer===!1?``:`  Z(sdCyl(p,0.95,-0.05,0.035,0.03),3.0);`),mat:i`
if(m<1.5){base=C_GLAZE;S(0.9,90.0);}
else if(m<2.5){float a=artM(vec2(p.x,p.z)/${a});base=mix(C_LIQ,C_FOAM,a)*(0.96+vnoise(p*60.0)*0.08);S(0.35,40.0);}
else{base=C_GLAZE;S(0.9,90.0);}`}},b.espresso=t=>{let n=t.accent||e,r=.52,a=d(.28,.36000000000000004,.12,.8200000000000001,r),o=t.art&&t.art!==`none`?t.art:`crema`;return{ty:.35,consts:{GLAZE:n,LIQ:t.liquid||`#6b3e1f`,FOAM:t.foam||`#c08a55`},funcs:g(o),part:i`
float d=1e5,m=0.0,q;
Z(max(sdCone(p,${.32},${.4},0.06,${.62}),-sdCone(p,${.28},${.36000000000000004},0.12,${.8200000000000001}))-0.01,1.0);
Z(max(sdTorusXY(p-vec3(0.44,0.38,0.0),0.15,0.035),-(p.x-0.38)),1.0);
Z(sdCyl(p,0.72,-0.05,0.06,0.03),1.0);
Z(sdCyl(p,${a+.004},0.13,${r}),2.0);`,mat:i`
if(m<1.5){base=C_GLAZE;S(0.9,90.0);}
else{float a=artM(vec2(p.x,p.z)/${a});base=mix(C_LIQ,C_FOAM,a)*(0.96+vnoise(p*60.0)*0.08);S(0.5,60.0);}`}},b.teacup=t=>{let r=t.accent||e,a=.46,o=d(.29500000000000004,.585,.11,.7000000000000001,a);return{ty:.32,consts:{GLAZE:r,BAND:t.band||n,LIQ:t.liquid||`#a8641e`},part:i`
float d=1e5,m=0.0,q;
Z(max(sdCone(p,${.33},${.62},0.06,${.55}),-sdCone(p,${.29500000000000004},${.585},0.11,${.7000000000000001}))-0.008,1.0);
Z(max(sdTorusXY(p-vec3(0.62,0.36,0.0),0.15,0.035),-(p.x-0.55)),1.0);
Z(sdCyl(p,0.95,-0.05,0.06,0.03),1.0);
Z(sdCyl(p,${o+.004},0.12,${a}),2.0);`,mat:`
if(m<1.5){base=mix(C_GLAZE,C_BAND,clamp(b2f(abs(p.y-0.47)<0.025)+b2f(abs(p.y-0.02)<0.02),0.0,1.0));S(0.9,90.0);}
else{base=C_LIQ*0.8;S(1.4,160.0);}`}},b.togo=e=>{let r=e.accent||n,a=.38,o=.52,s=1.25,c=d(a,o,0,s,.33)+.022,l=d(a,o,0,s,.85)+.022;return{ty:.7,consts:{ACC:r,INK:t,LID:e.lid||`#f4efe6`,PAP:`#fbf8f2`,DARK:`#2b1d16`},funcs:_,part:i`
float d=1e5,m=0.0,q;
Z(sdCone(p,${a},${o},0.0,${s})-0.006,1.0);
Z(sdCone(p,${c},${l},0.33,0.85)-0.004,2.0);
Z(smin(sdCyl(p,${.55},${1.23},${1.32},0.03),sdCyl(p,${.46},${1.28},${1.41},0.05),0.03),3.0);
Z(sdEllip(p-vec3(0.0,${1.415},${.32}),vec3(0.07,0.02,0.035)),4.0);`,mat:i`
if(m<1.5){base=C_PAP;S(0.25,20.0);}
else if(m<2.5){float ea=atan(p.x,p.z)*coneR(${a},${o},0.0,${s},p.y);
float em=emblem(vec2(ea,p.y-0.59),0.17);
base=mix(C_ACC,C_INK,em)*(0.95+vnoise(p*80.0)*0.06);S(0.15,14.0);}
else if(m<3.5){base=C_LID;S(0.6,60.0);}
else{base=C_DARK;S(0.3,30.0);}`}},b.glass=e=>{let t=.4,r=.52,a=1.35,o=.03,s=a*.82,c=d(t,r,0,a,s),l=e.layers&&e.layers.length?e.layers:[{color:e.liquid||`#5a3520`,h:1}],u=i`
float d=1e5,m=0.0,q;vec2 q2,q3;
q=max(sdCone(p,${t},${r},0.0,${a}),-sdCone(p,${.37},${.49},0.08,${1.6500000000000001}));
if(q<d&&!skipG){d=q;m=1.0;}
Z(sdCone(p,${.366},${c-o-.004},0.08,${s}),2.0);
`;return e.ice!==!1&&(u+=y(s,r,5)),e.foam&&(u+=i`  Z(sdCyl(p,${c-o-.004},${1.097},${1.167},0.03),3.0);
`),e.straw!==!1&&(u+=i`  Z(sdCap(p,vec3(0.05,0.15,0.0),vec3(0.26,${1.8},-0.08),0.028),7.0);`),{ty:.75,glass:!0,glassTint:`#f4fbff`,consts:{ACC:e.accent||n,ICE:`#e8f1f3`,FOMM:e.foam||`#f4efe6`},part:u,mat:`
if(m<1.5){base=vec3(1.0);S(0.0,30.0);}
else if(m<2.5){${v(l,.08,s)}base=lc;S(1.0,120.0);}
else if(m<3.5){base=C_FOMM;S(0.3,30.0);}
else if(m<6.5){base=C_ICE;S(1.6,180.0);}
else{base=C_ACC;S(0.6,60.0);}`}},b.blended=e=>{let t=.36,r=.5,a=1.25,o=1.23,c=d(t,r,0,a,o),l=e.layers&&e.layers.length?e.layers:[{color:e.liquid||`#b98a5e`,h:1}],u=e.drizzle,f=.43,p=1.21,m=i`
float d=1e5,m=0.0,q;
q=max(sdCone(p,${t},${r},0.0,${a}),-sdCone(p,${.33799999999999997},${.478},0.06,${1.75}));
if(q<d&&!skipG){d=q;m=1.0;}
q=max(max(abs(sdSph(p,vec3(0.0,${1.21},0.0),${.52}))-0.012,-(p.y-${a})),-(length(p.xz)-0.06));
if(q<d&&!skipG){d=q;m=1.0;}
Z(sdCone(p,${.33499999999999996},${c-.022-.003},0.06,${o}),2.0);
`;e.whip!==!1&&(m+=i`  {float wy=p.y-${p},wa=atan(p.z,p.x);
float wr=${f}*pow(1.0-clamp(wy/${f*1.5},0.0,1.0),0.8)+0.03;
Z(max(length(p.xz)-wr-0.035*sin(wa*7.0+wy*26.0),max(-wy,wy-${f*1.45}))*0.6,3.0);}
`),m+=i`  Z(sdCap(p,vec3(0.06,0.4,0.02),vec3(0.2,${2},-0.1),0.04),7.0);`;let h=`
if(m<1.5){base=vec3(1.0);S(0.0,30.0);}
else if(m<2.5){${v(l,.06,o)}base=lc*(0.85+0.3*fbm(p*40.0));`;return u&&(h+=i`float da=atan(p.z,p.x);
base=mix(base,${s(u)},sstep(0.25,0.0,abs(sin(da*6.0+sin(p.y*7.0)*0.8)))*b2f(p.y>${.6799999999999999})*0.9);`),h+=`S(0.3,20.0);}
else if(m<3.5){vec3 wc=${s(`#fbf6ee`)};`,h+=u?i`float wa=atan(p.z,p.x);
base=mix(wc,${s(u)},sstep(0.12,0.0,abs(sin(wa*3.0+(p.y-${p})*30.0+sin(wa*5.0)*0.6)))*b2f(p.y>${1.26}));`:`base=wc;`,h+=`S(0.35,20.0);}
else{base=C_ACC;S(0.6,60.0);}`,{ty:.85,glass:!0,glassTint:`#f6fbff`,consts:{ACC:e.accent||n},part:m,mat:h}},b.croissant=e=>{let t=`  float d=1e5,m=0.0,q;vec2 q2;
`,n=[];for(let e=0;e<7;e++){let i=e/6,a=(i-.5)*2.5,o=1-Math.abs(i-.5)*1.7,s=Math.sin(a)*.62,c=-Math.cos(a)*.62+.4,l=.09+.1*o,u=.06+.22*o,d=.1+.2*o;n.push(-a),t+=`  q2=rotY(p.x-`+r(s)+`,p.z-`+r(c)+`,`+r(a)+`);
  q=sdEllip(vec3(q2.x,p.y-`+r(u*.9)+`,q2.y),vec3(`+r(l*1.25)+`,`+r(u)+`,`+r(d)+`));
  d=`+(e?`smin(d,q,0.035)`:`q`)+`;
`}let s=n[1]-n[0];return{ty:.2,cam:[2.6,3.4],consts:{DOUGH:o(a(e.dough||`#c98a3e`).map(e=>e*.62)),DK:`#5a2c0c`,LT:`#d99a48`},part:t+`  m=1.0;`,mat:i`
{float ca=-atan(p.x,-(p.z-0.4)),nz=fbm(p*14.0);
float kk=abs(frac((ca-${-1.25})/${s}+0.5)-0.5),sm=sstep(0.32,0.5,kk);
base=mix(C_DOUGH,C_DK,sm*0.85);
base=mix(base,C_LT,(1.0-sm)*(1.0-clamp(n.y,0.0,1.0))*0.35);
base*=(0.82+0.36*nz);S(0.3,18.0);}`}},b.muffin=e=>{let t=e.topping,n=e.filling,i=`
float d=1e5,m=0.0,q;
Z(sdCone(p,0.42,0.55,0.0,0.55)+0.012*cos(atan(p.z,p.x)*30.0),1.0);
Z(max(sdEllip(vec3(p.x,p.y-0.55,p.z),vec3(0.68,0.45,0.68))*0.9+(fbm(p*6.0)-0.5)*0.07,-(p.y-0.45)),2.0);
`;if(n){let e=p(7);i+=`  {
`;for(let t=0;t<9;t++){let t=e()*6.283,n=.1+e()*.45,a=.55+.45*Math.sqrt(Math.max(0,1-(n/.68)**2))-.03;i+=`  q=sdSph(p,vec3(`+r(Math.cos(t)*n)+`,`+r(a)+`,`+r(Math.sin(t)*n)+`),0.065);
  if(q<d){d=q;m=3.0;}
`}i+=`  }`}let a=`
if(m<1.5){base=C_LINER;S(0.2,10.0);}
else if(m<2.5){float nz=fbm(p*12.0);base=mix(${s(`#8a5426`)},C_DOUGH,clamp(nz*1.6-0.1,0.0,1.0));`;return t&&(a+=`if(fbm(p*30.0)>0.58) base=${s(t)}*(0.8+0.4*nz);`),a+=`S(0.3,16.0);}
else{base=C_FILL;S(1.0,80.0);}`,{ty:.55,consts:{LINER:e.accent||`#f3ead8`,DOUGH:e.dough||`#c48a4a`,FILL:n||`#3b3f8f`},part:i,mat:a}},b.cookie=e=>{let t=[[0,0,0,0],[.06,.13,-.04,.6],[-.04,.26,.03,1.7]],n=`  float d=1e5,m=0.0,q,nz,rr;vec2 q2;
`;for(let[e,i,a,o]of t)n+=`  q2=rotY(p.x-`+r(e)+`,p.z-`+r(a)+`,`+r(o)+`);
  nz=fbm(vec3(q2.x*7.0+`+r(o)+`,p.y*7.0,q2.y*7.0));rr=0.62+(nz-0.5)*0.08;
  q=sdCyl(vec3(q2.x,p.y-`+r(i)+`,q2.y),rr,0.0,0.12,0.05)-(nz-0.5)*0.025;
  if(q<d){d=q;m=1.0;}
`;return{ty:.2,consts:{DOUGH:e.dough||`#c98f4e`,CHIP:e.filling||`#3a2216`},part:n,mat:`
{float nz=fbm(p*16.0),ch=fbm(vec3(p.x*9.0+3.0,p.y*9.0,p.z*9.0));
base=C_DOUGH*(0.8+0.4*nz);
base*=(1.0-clamp(1.0-abs(n.y),0.0,1.0)*0.25);
if(ch>0.6) base=C_CHIP*(0.9+0.3*nz);
S(0.3,14.0);}`}},b.cake=e=>({ty:.35,consts:{SPONGE:e.dough||`#e6c08a`,FILL:e.filling||`#f3e3c8`,TOP:e.topping||`#5a3a28`,ACC:e.accent||`#a3122a`},part:`
float d=1e5,m=0.0,q;vec3 st=p+vec3(0.0,0.0,0.45);
q=sdCyl(st,0.95,0.0,0.62,0.015);
float ca=cos(0.42),sa=sin(0.42);
Z(max(q,max(st.x*ca-st.z*sa,-st.x*ca-st.z*sa)),1.0);
Z(sdSph(p,vec3(0.0,0.70,0.15),0.09),2.0);`,mat:`
if(m<1.5){float t=p.y/0.62,nz=fbm(p*30.0),ly=0.0;
if(abs(t-0.32)<0.06||abs(t-0.62)<0.06) ly=1.0;
if(t>0.88) ly=2.0;
vec3 c=mix(C_SPONGE,C_FILL,b2f(ly>0.5)*b2f(ly<1.5));
c=mix(c,C_TOP,b2f(ly>1.5));
float outer=b2f(ly<0.5)*b2f(length(vec2(p.x,p.z+0.45))>0.93);
base=mix(c,C_TOP*0.95,outer)*(0.85+0.3*nz);S(0.35,24.0);}
else{base=C_ACC;S(1.2,90.0);}`}),b.sandwich=e=>({ty:.3,consts:{BREAD:e.dough||`#d39a55`,CRUMB:`#f0d7a8`,FILL:e.filling||`#f2c94c`,TOP:e.topping||`#f0a830`,ACC:e.accent||`#5f9a3a`},part:`
float d=1e5,m=0.0,q;vec2 q2;
Z(sdCyl(p,0.62,0.0,0.2,0.09),1.0);
Z(sdCyl(p,0.62,0.36,0.6,0.09)-0.08*sstep(0.62,0.0,length(p.xz))*b2f(p.y>0.48),1.0);
Z(sdCyl(p,0.6,0.2,0.27,0.03)+0.02*sin(atan(p.z,p.x)*5.0),2.0);
q2=rotY(p.x,p.z,0.785);
Z(sdBox(vec3(q2.x,p.y-0.3,q2.y),vec3(0.5,0.012,0.5),0.01),3.0);
Z(sdCyl(p,0.66,0.32,0.36,0.015)+0.03*sin(atan(p.z,p.x)*11.0),4.0);`,mat:`
if(m<1.5){float nz=fbm(p*15.0),sd=clamp(1.0-abs(n.y),0.0,1.0);
base=mix(C_BREAD*0.8,C_CRUMB,sd*0.5)*(0.8+0.35*nz);S(0.3,16.0);}
else if(m<2.5){base=C_FILL;S(0.5,30.0);}
else if(m<3.5){base=C_TOP;S(0.6,40.0);}
else{base=${function(e,t,n,i){let s=a(e);return`mix(`+o(s.map(e=>e*.55))+`,`+o(s)+`,clamp(0.85+(fbm(p*`+r(n)+`)-0.5)*`+r(2)+`,0.0,1.0))`}(e.accent||`#5f9a3a`,.15,25)};S(0.5,30.0);}`}),b.roll=e=>({ty:.22,consts:{DOUGH:e.dough||`#c8894a`,GLAZE:e.topping||`#f7efe2`,DARK:`#6e3a18`},part:`
float d=1e5,m=0.0,q;
float rl=length(p.xz),ra=atan(p.z,p.x);
float rs=frac((rl-ra/6.283*0.16)/0.16);
float gr=sstep(0.0,0.25,rs)*sstep(1.0,0.75,rs);
Z(sdCyl(p,0.65,0.0,0.42,0.12)+(1.0-gr)*0.03*b2f(p.y>0.25),1.0);`,mat:`
{float rl=length(p.xz),ra=atan(p.z,p.x),rs=frac((rl-ra/6.283*0.16)/0.16),nz=fbm(p*14.0);
vec3 c=mix(C_DOUGH,C_DARK,b2f(abs(rs-0.5)>0.4))*(0.8+0.4*nz);
if(fbm(vec3(p.x*5.0,0.0,p.z*5.0))>0.47&&n.y>0.5) c=C_GLAZE*(0.95+0.1*nz);
base=c;S(0.6,40.0);}`}),b.loaf=e=>({ty:.35,consts:{CRUST:e.dough||`#8a5229`,CRUMB:e.filling||`#d9a868`},part:`
float d=1e5,m=0.0,q;
float b=sdBox(vec3(p.x,p.y-0.3,p.z),vec3(0.42,0.3,0.75),0.12);
float dm=sdEllip(vec3(p.x,p.y-0.55,p.z),vec3(0.4,0.2,0.72));
float ck=max(abs(p.x+0.04*sin(p.z*9.0))-0.03,-(p.y-0.68));
Z(max(max(smin(b,dm,0.08),-ck),p.z-0.55),1.0);`,mat:`
{float nz=fbm(p*18.0),hz=fbm(p*40.0);
vec3 cc=(hz>0.62?C_CRUMB*0.7:C_CRUMB)*(0.9+0.2*nz);
base=mix(C_CRUST*(0.75+0.45*nz),cc,b2f(p.z>0.535));S(0.35,20.0);}`}),b.bag=e=>({ty:.75,consts:{ACC:e.accent||`#243152`,KRAFT:`#c9a77c`,INK:t,HANDLE:`#b08a60`},funcs:_,part:`
float d=1e5,m=0.0,q;
Z(sdBox(vec3(p.x,p.y-0.72,p.z),vec3(0.48,0.72,0.24),0.08)+(vnoise(p*4.0)-0.5)*0.02,1.0);
Z(sdBox(vec3(p.x,p.y-1.48,p.z),vec3(0.48,0.05,0.08),0.03),2.0);`,mat:`
if(m<1.5){float nz=fbm(p*30.0);
float lab=b2f(p.y>0.35)*b2f(p.y<1.12)*b2f(abs(p.x)<0.4)*b2f(p.z>0.1);
float em=emblem(vec2(p.x,p.y-0.86),0.16);
float bar=b2f(abs(p.y-0.52)<0.03)*b2f(abs(p.x)<0.26);
base=mix(C_KRAFT*(0.85+0.25*nz),mix(C_ACC,C_INK,max(em,bar)),lab);S(0.25,18.0);}
else{base=C_HANDLE;S(0.3,20.0);}`});var x=`attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}`,S=`
void main(){
float asp=uRes.x/uRes.y;
vec2 uv=vec2((gl_FragCoord.x/uRes.x*2.0-1.0)*asp,gl_FragCoord.y/uRes.y*2.0-1.0);
vec3 tg=vec3(0.0,TY,0.0);
float el=ELEV0+uOrb.y;
vec3 ro=tg+CAMR*vec3(sin(uOrb.x)*cos(el),sin(el),cos(uOrb.x)*cos(el));
vec3 fw=normalize(tg-ro);
vec3 rt=normalize(cross(fw,vec3(0.0,1.0,0.0)));
vec3 up=cross(rt,fw);
vec3 rd=normalize(fw*FOC+rt*uv.x+up*uv.y);
vec2 h=march(ro,rd,false);
vec3 c=bgC(rd.y);
if(h.y>=0.0){vec3 p=ro+rd*h.x;c=isGlass(h.y)?glassCol(p,rd,h.y):shade(p,rd,h.y,false);}
c*=1.25;
c=clamp((c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14),0.0,1.0);
gl_FragColor=vec4(pow(c,vec3(0.45454545)),1.0);
}`,C={mug:[2.3,4.3],espresso:[1.9,3.2],teacup:[2.2,3.9],togo:[1.2,4.5],glass:[1.3,4.6],blended:[1.2,5],croissant:[2.6,3.4],muffin:[1.6,3.9],cookie:[1.9,3.6],cake:[1.7,3.8],sandwich:[1.6,3.8],roll:[2,3.6],loaf:[1.5,4],bag:[1,4.7]};function w(e){let t=b[e.kind](e),n=C[e.kind]||[1.5,4.2],i=m+`
const float TY=`+r(t.ty)+`;
const float CAMR=`+r(Math.hypot(n[0],n[1]))+`;
const float ELEV0=`+r(Math.atan2(n[0],n[1]))+`;
`;for(let e in t.consts)i+=`const vec3 C_`+e+`=`+s(t.consts[e])+`;
`;return i+=t.funcs||``,i+=t.glass?`bool isGlass(float m){return m>0.5&&m<1.5;}
vec3 glassTint(float m){return `+s(t.glassTint||`#f4fbff`)+`;}
`:`bool isGlass(float m){return false;}
vec3 glassTint(float m){return vec3(1.0);}
`,i+=`vec2 scenePart(vec3 p,bool skipG){
`+t.part+`
  return vec2(d,m);
}
`,(i+=`void matLook(float m,vec3 p,vec3 n,out vec3 base,out float sp,out float shn){
  base=vec3(0.8);S(0.3,30.0);
`+t.mat+`
}
`)+h+S}var T=[[96,24],[72,18],[48,14]],E=e=>e<-.35?-.35:e>.35?.35:e;function D(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function O(e){if(!e||e.__fh3d)return;let t;try{t=JSON.parse(e.dataset.viewer3d||`null`)}catch{return}if(!t||!b[t.kind])return;let n=document.createElement(`canvas`);n.tabIndex=0,n.setAttribute(`role`,`img`),n.setAttribute(`aria-label`,`3D model. Use the arrow keys to rotate it.`);let r={alpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1},i=null;try{i=n.getContext(`webgl`,r)||n.getContext(`experimental-webgl`,r)}catch{i=null}if(!i)return;let a=null,o=null,s=-1,c=null,l=null,u=null,d=null;function f(){let e=D(i,i.VERTEX_SHADER,x),n=D(i,i.FRAGMENT_SHADER,w(t));if(!e||!n)return!1;let r=i.createProgram();return i.attachShader(r,e),i.attachShader(r,n),i.linkProgram(r),i.deleteShader(e),i.deleteShader(n),i.getProgramParameter(r,i.LINK_STATUS)?(a=r,c=i.getUniformLocation(r,`uRes`),l=i.getUniformLocation(r,`uOrb`),u=i.getUniformLocation(r,`uSteps`),d=i.getUniformLocation(r,`uSh`),s=i.getAttribLocation(r,`aPos`),o=i.createBuffer(),i.bindBuffer(i.ARRAY_BUFFER,o),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),i.STATIC_DRAW),i.disable(i.DEPTH_TEST),i.disable(i.BLEND),!0):(i.deleteProgram(r),!1)}if(!f())return;e.__fh3d=1,e.appendChild(n);let p=Math.min(window.devicePixelRatio||1,1.5),m=window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,h=!!(m&&m.matches),g=1,_=0,v=0,y=0,S=0,C=0,O=0,k=0,A=!1,j=0,M=0,N=0,P=!1,F=!1,I=!1,L=!1,R=!0,z=!1,B=0,V=0,H=0,U=0;function W(){let t=e.getBoundingClientRect();if(t.width<2||t.height<2)return;let r=Math.max(2,Math.round(t.width*p*g)),a=Math.max(2,Math.round(t.height*p*g));(r!==v||a!==y)&&(v=r,y=a,n.width=r,n.height=a,i.viewport(0,0,r,a),R=!0,L&&G())}function G(){!z&&a&&v&&(i.useProgram(a),i.bindBuffer(i.ARRAY_BUFFER,o),i.enableVertexAttribArray(s),i.vertexAttribPointer(s,2,i.FLOAT,!1,0,0),i.uniform2f(c,v,y),i.uniform2f(l,S,C),i.uniform1i(u,T[_][0]),i.uniform1i(d,T[_][1]),i.drawArrays(i.TRIANGLE_STRIP,0,4),L||(L=!0,e.classList.add(`is-live`)))}function K(e){if(A||h||(H+=e,U++,H<.8))return;let t=H/U;H=0,U=0,t>.024?g>.52?(g=Math.max(.5,g*.85),W()):_<T.length-1&&(_++,R=!0):t<.018&&g<1&&(g=Math.min(1,g*1.12),W())}let q=()=>Math.abs(O)+Math.abs(k)>.004,J=()=>A||q()||!h&&!F;function Y(e){if(B=0,!I||document.hidden||z)return;let t=V?Math.min(Math.max((e-V)/1e3,.001),.1):.016;if(V=e,!A){if(q()){S+=O*t,C=E(C+k*t);let e=.1**t;O*=e,k*=e,R=!0}else!h&&!F&&(S+=.22*t,R=!0)}R&&(R=!1,G(),K(t)),I&&!document.hidden&&!z&&J()?B=requestAnimationFrame(Y):V=0}function X(){!B&&I&&!document.hidden&&!z&&(V=0,B=requestAnimationFrame(Y))}n.addEventListener(`pointerdown`,e=>{if(!(e.button>0)){A=!0,P=!1,O=0,k=0,j=e.clientX,M=e.clientY,N=performance.now();try{n.setPointerCapture(e.pointerId)}catch{}X()}}),n.addEventListener(`pointermove`,t=>{if(!A)return;let n=performance.now(),r=t.clientX-j,i=t.clientY-M;j=t.clientX,M=t.clientY,S+=r*.0085,C=E(C-i*.0055);let a=Math.max(n-N,10)/1e3;if(N=n,O=Math.max(-4,Math.min(4,r*.0085/a*.5)),k=Math.max(-3,Math.min(3,-i*.0055/a*.5)),R=!0,!P&&(r||i)){P=!0;let t=e.querySelector(`.viewer3d__hint`);t&&t.remove()}X()});let Z=e=>{if(A){A=!1;try{n.releasePointerCapture(e.pointerId)}catch{}X()}};if(n.addEventListener(`pointerup`,Z),n.addEventListener(`pointercancel`,Z),n.addEventListener(`keydown`,e=>{let t={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];t&&(e.preventDefault(),S+=t[0],C=E(C+t[1]),R=!0,X())}),!h){let t=document.createElement(`button`);t.type=`button`,t.className=`viewer3d__pause`,t.textContent=`Pause`,t.addEventListener(`click`,()=>{F=!F,t.textContent=F?`Rotate`:`Pause`,X()}),e.appendChild(t)}if(n.addEventListener(`webglcontextlost`,t=>{t.preventDefault(),z=!0,L=!1,B&&=(cancelAnimationFrame(B),0),e.classList.remove(`is-live`)}),n.addEventListener(`webglcontextrestored`,()=>{f()&&(z=!1,v=y=0,W(),X())}),document.addEventListener(`visibilitychange`,()=>{document.hidden||(R=!0,X())}),m){let e=()=>{h=m.matches,X()};m.addEventListener?m.addEventListener(`change`,e):m.addListener&&m.addListener(e)}`ResizeObserver`in window?new ResizeObserver(()=>{W(),X()}).observe(e):window.addEventListener(`resize`,()=>{W(),X()}),`IntersectionObserver`in window?new IntersectionObserver(e=>{for(let t of e)I=t.isIntersecting;I&&(W(),R=!0,X())},{rootMargin:`80px`}).observe(e):(I=!0,W(),X())}export{O as mount};