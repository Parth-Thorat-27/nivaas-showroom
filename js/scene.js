/* Nivaas Smart Home: Three.js 3D house, lights, devices, camera path.
   Reads shared state from window.NV (set up in js/app.js) */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
{
const NV=window.NV,{st,DV,toggle,getF,secs,hots}=NV;
const cv=document.getElementById('gl');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
const mob=Math.min(innerWidth,innerHeight)<700;
R.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:1.6));
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
RectAreaLightUniformsLib.init();
const sc=new THREE.Scene();
const pmrem=new THREE.PMREMGenerator(R);sc.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.3;
const cam=new THREE.PerspectiveCamera(50,1,.05,500);
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:mob?2:4});
const comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(sc,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.42,.55,.92);comp.addPass(bloom);comp.addPass(new OutputPass());

/* ---------- procedural textures ---------- */
const rn=(a,b)=>a+Math.random()*(b-a);
function C(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
const aniso=R.capabilities.getMaxAnisotropy();
function T(c,rx=1,ry=1,srgb=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=aniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const sh=(b,l)=>`rgb(${b.map(v=>Math.max(0,Math.min(255,v+l))).join(',')})`;
function speck(x,w,h,n,a,s=2){for(let i=0;i<n;i++){x.fillStyle=Math.random()<.5?`rgba(0,0,0,${Math.random()*a})`:`rgba(255,255,255,${Math.random()*a})`;x.fillRect(Math.random()*w,Math.random()*h,s,s)}}
function blot(x,w,h,n,a,col,r0=20,r1=140){for(let i=0;i<n;i++){const r=rn(r0,r1),X=Math.random()*w,Y=Math.random()*h,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}}
const wood=(base,dark,n)=>C(1024,1024,(x,w,h)=>{const pw=w/n;for(let i=0;i<n;i++){let y=-rn(0,400);while(y<h){const L=rn(380,820);x.fillStyle=sh(base,rn(-14,14));x.fillRect(i*pw,y,pw,L);
  for(let g=0;g<30;g++){x.strokeStyle=`rgba(${dark},${rn(.03,.13)})`;x.lineWidth=rn(.5,2.2);x.beginPath();const gx=i*pw+rn(0,pw),ph=rn(0,6);x.moveTo(gx,y);for(let yy=y;yy<y+L;yy+=24)x.lineTo(gx+Math.sin(yy*.012+ph)*rn(1.5,4),yy);x.stroke()}
  x.fillStyle=`rgba(${dark},.45)`;x.fillRect(i*pw,y,pw,2);y+=L}x.fillStyle=`rgba(${dark},.5)`;x.fillRect(i*pw,0,1.5,h)}speck(x,w,h,8000,.05)});
const tiles=(base,grout,nx,ny,var_=6)=>C(1024,1024,(x,w,h)=>{const tw=w/nx,th=h/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){x.fillStyle=sh(base,rn(-var_,var_));x.fillRect(i*tw,j*th,tw,th)}blot(x,w,h,60,.05,'90,85,80');blot(x,w,h,40,.06,'255,255,255');speck(x,w,h,20000,.06,1.5);x.fillStyle=grout;for(let i=0;i<=nx;i++)x.fillRect(i*tw-1.5,0,3,h);for(let j=0;j<=ny;j++)x.fillRect(0,j*th-1.5,w,3)});
const marbleC=C(1024,1024,(x,w,h)=>{x.fillStyle='#efebe6';x.fillRect(0,0,w,h);blot(x,w,h,50,.06,'150,145,140',60,260);
  for(let v=0;v<16;v++){let X=rn(0,w),Y=rn(0,h),a=rn(0,6.28);x.strokeStyle=`rgba(${v%4?'120,115,110':'170,140,95'},${rn(.12,.42)})`;x.lineWidth=rn(.6,2.8);x.filter=v%3?'blur(.6px)':'blur(1.6px)';x.beginPath();x.moveTo(X,Y);for(let k=0;k<260;k++){a+=rn(-.35,.35);X+=Math.cos(a)*5;Y+=Math.sin(a)*5;x.lineTo((X+w)%w,(Y+h)%h);if(X<0||X>w||Y<0||Y>h){X=(X+w)%w;Y=(Y+h)%h;x.moveTo(X,Y)}}x.stroke()}x.filter='none';speck(x,w,h,8000,.03,1.5)});
const flat=(col,a=.03,n=20000,bl='0,0,0')=>C(512,512,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);blot(x,w,h,40,a,bl,30,160);speck(x,w,h,n,a+.02,1.5)});
const boucleC=C(512,512,(x,w,h)=>{x.fillStyle='#e9e3d9';x.fillRect(0,0,w,h);for(let i=0;i<26000;i++){x.fillStyle=Math.random()<.5?`rgba(120,105,90,${rn(.05,.2)})`:`rgba(255,255,255,${rn(.1,.35)})`;x.beginPath();x.arc(Math.random()*w,Math.random()*h,rn(.8,2.4),0,6.3);x.fill()}});
const grassC=C(512,512,(x,w,h)=>{x.fillStyle='#34502a';x.fillRect(0,0,w,h);const P=['#3f5f30','#2c4523','#4a6b36','#56773c','#304a26'];for(let i=0;i<46000;i++){x.strokeStyle=P[i%5];x.globalAlpha=rn(.3,.8);x.lineWidth=rn(.6,1.4);const X=Math.random()*w,Y=Math.random()*h;x.beginPath();x.moveTo(X,Y);x.lineTo(X+rn(-1.5,1.5),Y-rn(3,8));x.stroke()}x.globalAlpha=1});
const waterN=C(256,256,(x,w,h)=>{const d=x.createImageData(w,h),H=(i,j)=>Math.sin(i*6.283/w*3+Math.sin(j*6.283/h*2)*1.4)+.6*Math.sin(j*6.283/h*5+i*6.283/w*2)+.3*Math.sin((i+j)*6.283/w*7);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=H(i+1,j)-H(i-1,j),dy=H(i,j+1)-H(i,j-1),l=Math.hypot(dx,dy,1.2),k=4*(j*w+i);d.data[k]=(-dx/l*.5+.5)*255;d.data[k+1]=(-dy/l*.5+.5)*255;d.data[k+2]=(1.2/l*.5+.5)*255;d.data[k+3]=255}x.putImageData(d,0,0)});
const artC=C(512,640,(x,w,h)=>{x.fillStyle='#e8dfd2';x.fillRect(0,0,w,h);x.fillStyle='#c0714a';x.beginPath();x.moveTo(90,560);x.lineTo(90,300);x.arc(220,300,130,Math.PI,0);x.lineTo(350,560);x.fill();x.fillStyle='#8a9886';x.beginPath();x.arc(360,200,78,0,6.3);x.fill();x.strokeStyle='#2a2826';x.lineWidth=5;x.beginPath();x.moveTo(60,470);x.bezierCurveTo(200,380,300,560,460,430);x.stroke();speck(x,w,h,9000,.05,1.5)});
const art2C=C(640,420,(x,w,h)=>{x.fillStyle='#d9d2c5';x.fillRect(0,0,w,h);x.fillStyle='#2f3a36';x.fillRect(0,h*.62,w,h);x.fillStyle='#b9a68a';x.beginPath();x.arc(w*.68,h*.62,95,Math.PI,0);x.fill();x.fillStyle='#6f7f73';x.beginPath();x.moveTo(0,h*.62);x.quadraticCurveTo(w*.3,h*.38,w*.55,h*.62);x.fill();speck(x,w,h,9000,.05,1.5)});
const tvC=document.createElement('canvas');tvC.width=512;tvC.height=288;const tvx=tvC.getContext('2d');
function drawTV(t){const w=512,h=288,g=tvx.createLinearGradient(0,0,0,h),p=(Math.sin(t*.12)+1)/2;g.addColorStop(0,`hsl(${250-40*p},45%,${22+18*p}%)`);g.addColorStop(.6,`hsl(${20+15*p},80%,${55+10*p}%)`);g.addColorStop(1,'#1b1420');tvx.fillStyle=g;tvx.fillRect(0,0,w,h);
  tvx.fillStyle='#fff3d6';tvx.globalAlpha=.9;tvx.beginPath();tvx.arc(330,150+20*Math.sin(t*.12),26,0,6.3);tvx.fill();tvx.globalAlpha=1;
  [['#3b2b45',.15,170,22],['#2a1f33',.25,200,16],['#160f1d',.4,235,12]].forEach(([c,sp,y,a],k)=>{tvx.fillStyle=c;tvx.beginPath();tvx.moveTo(0,h);for(let X=0;X<=w;X+=8)tvx.lineTo(X,y+Math.sin(X*.018+t*sp+k)*a+Math.sin(X*.05+k)*5);tvx.lineTo(w,h);tvx.fill()})}
drawTV(0);const tvT=new THREE.CanvasTexture(tvC);tvT.colorSpace=THREE.SRGBColorSpace;
const dotC=C(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});

const oakC=wood([196,158,116],'90,60,35',7),walC=wood([112,76,52],'40,24,14',5),tileC=tiles([214,209,201],'#bab3a8',2,4),darkTileC=tiles([118,114,110],'#5c5955',2,4,4);
const SM=o=>new THREE.MeshStandardMaterial(o),PM=o=>new THREE.MeshPhysicalMaterial(o);
const mat={
 plaster:SM({map:T(flat('#f0ece6',.025)),roughness:.95}),
 charcoal:SM({color:0x2a2c2f,roughness:.75}),
 black:SM({color:0x141516,roughness:.35,metalness:.7}),
 brass:SM({color:0xc9a46a,roughness:.3,metalness:1}),
 walnut:SM({map:T(walC,1,1),roughness:.5}),
 walnutSlat:SM({map:T(walC,.15,1),roughness:.55}),
 marble:PM({map:T(marbleC),roughness:.15,clearcoat:.5,clearcoatRoughness:.12}),
 marbleWall:SM({map:T(marbleC,2,2),roughness:.18}),
 fabric:PM({map:T(boucleC,2,2),roughness:1,sheen:1,sheenRoughness:.7,sheenColor:0xffffff}),
 linen:PM({color:0xf1ede6,roughness:1,sheen:.7,sheenRoughness:.6,sheenColor:0xffffff}),
 greige:PM({color:0xd8cfc2,roughness:.95,sheen:.5,sheenColor:0xffffff}),
 sage:PM({color:0x8d9b88,roughness:1,sheen:.8,sheenColor:0xe2ecdc}),
 terra:PM({color:0xb7693f,roughness:1,sheen:.7,sheenColor:0xffcfaa}),
 rug:PM({map:T(flat('#cfc8bd',.06,30000,'80,70,60'),3,3),roughness:1,sheen:.6,sheenColor:0xffffff}),
 glass:PM({color:0xd6e6ee,roughness:.03,metalness:0,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.5}),
 frosted:PM({color:0xeef2f3,roughness:.5,transparent:true,opacity:.75}),
 ceramic:PM({color:0xfbfbfa,roughness:.1,clearcoat:1,clearcoatRoughness:.05}),
 mirror:SM({color:0xe2e8ec,roughness:.02,metalness:1}),
 grass:SM({map:T(grassC,.33,.33),roughness:1}),
 paver:SM({map:T(flat('#b9b3aa',.07,26000,'60,55,50'),1,1),roughness:.85}),
 leaf:PM({color:0x3d6a36,roughness:.55,side:THREE.DoubleSide,sheen:.5,sheenColor:0xa6d68f}),
 pot:SM({map:T(flat('#6e6a64',.08)),roughness:.85}),
 foliage:SM({color:0x34522c,roughness:.9}),
 bark:SM({color:0x4a3a2e,roughness:1}),
 curtain:PM({color:0xf6f2ec,roughness:1,transparent:true,opacity:.86,side:THREE.DoubleSide,sheen:.6,sheenColor:0xffffff}),
 cabinet:SM({color:0xd3cabd,roughness:.7}),
};
const floorM=(c,w,d,size,rough,col)=>SM({map:T(c,w/size,d/size),roughness:rough,color:col||0xffffff});

/* ---------- helpers ---------- */
const picks=[],G=id=>{const g=new THREE.Group();g.userData.id=id;sc.add(g);picks.push(g);return g};
function add(m,x,y,z,p,cast=true){m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;(p||sc).add(m);return m}
const B=(w,h,d,m,x,y,z,p,c)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,p,c);
const RB=(w,h,d,r,m,x,y,z,p)=>add(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),m),x,y,z,p);
const CY=(a,b,h,m,x,y,z,p,s=40)=>add(new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s),m),x,y,z,p);
const SP=(r,m,x,y,z,p)=>add(new THREE.Mesh(new THREE.SphereGeometry(r,32,20),m),x,y,z,p);
const PL=(w,h,m,x,y,z,ry,p)=>{const o=add(new THREE.Mesh(new THREE.PlaneGeometry(w,h),m),x,y,z,p,false);o.rotation.y=ry||0;return o};
const emM=(c,e=3)=>{const m=SM({color:0x111111,emissive:c,emissiveIntensity:0,roughness:.4});m.userData.e=e;return m};
const cMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
function beam(m,x,y,z,r,h,up){const c=new THREE.Mesh(new THREE.CylinderGeometry(up?r:.06,up?.06:r,h,28,1,true),m);c.position.set(x,up?y+h/2:y-h/2,z);sc.add(c);return c}
const spot=(c,p,t,ang,base,dist=14)=>{const l=new THREE.SpotLight(c,0,dist,ang,.85,2);l.position.set(...p);l.target.position.set(...t);l.userData.b=base;sc.add(l,l.target);return l};
const area=(c,w,h,p,t,base)=>{const l=new THREE.RectAreaLight(c,0,w,h);l.position.set(...p);l.lookAt(...t);l.userData.b=base;sc.add(l);return l};
const point=(c,p,base,dist=6)=>{const l=new THREE.PointLight(c,0,dist,2);l.position.set(...p);l.userData.b=base;sc.add(l);return l};
const LS={},reg=(id,pl,em,cn)=>LS[id]={pl,em,cn:cn||[]};
function downlight(x,z,g,e){CY(.09,.09,.03,mat.black,x,H-.015,z,g);const d=CY(.06,.06,.02,e,x,H-.03,z,g);d.castShadow=false}

/* ---------- architecture ---------- */
const H=3.2,TW=.22;
function wx(z,x1,x2,gaps){let x=x1;(gaps||[]).forEach(g=>{if(g.a>x)B(g.a-x,H,TW,mat.plaster,(x+g.a)/2,H/2,z);const w=g.b-g.a,c=(g.a+g.b)/2;if(g.lo>0)B(w,g.lo,TW,mat.plaster,c,g.lo/2,z);if(g.hi<H)B(w,H-g.hi,TW,mat.plaster,c,(g.hi+H)/2,z);x=g.b});if(x<x2)B(x2-x,H,TW,mat.plaster,(x+x2)/2,H/2,z)}
function wz(x,z1,z2,gaps){let z=z1;(gaps||[]).forEach(g=>{if(g.a>z)B(TW,H,g.a-z,mat.plaster,x,H/2,(z+g.a)/2);const w=g.b-g.a,c=(g.a+g.b)/2;if(g.lo>0)B(TW,g.lo,w,mat.plaster,x,g.lo/2,c);if(g.hi<H)B(TW,H-g.hi,w,mat.plaster,x,(g.hi+H)/2,c);z=g.b});if(z<z2)B(TW,H,z2-z,mat.plaster,x,H/2,(z+z2)/2)}
function winX(z,a,b,lo,hi,m,mull){PL(b-a,hi-lo,m||mat.glass,(a+b)/2,(lo+hi)/2,z);const f=.05;B(b-a,f,.08,mat.black,(a+b)/2,lo,z);B(b-a,f,.08,mat.black,(a+b)/2,hi,z);B(f,hi-lo,.08,mat.black,a,(lo+hi)/2,z);B(f,hi-lo,.08,mat.black,b,(lo+hi)/2,z);for(let k=1;k<(mull||0);k++)B(.035,hi-lo,.06,mat.black,a+(b-a)*k/mull,(lo+hi)/2,z)}
function winZ(x,a,b,lo,hi,mull){PL(b-a,hi-lo,mat.glass,x,(lo+hi)/2,(a+b)/2,Math.PI/2);const f=.05;B(.08,f,b-a,mat.black,x,lo,(a+b)/2);B(.08,f,b-a,mat.black,x,hi,(a+b)/2);B(.08,hi-lo,f,mat.black,x,(lo+hi)/2,a);B(.08,hi-lo,f,mat.black,x,(lo+hi)/2,b);for(let k=1;k<(mull||0);k++)B(.06,hi-lo,.035,mat.black,x,(lo+hi)/2,a+(b-a)*k/mull)}
wx(-6,-10,10,[{a:-8.6,b:-3.4,lo:.04,hi:3.0}]);winX(-6,-8.6,-3.4,.04,3.0,null,3);
wz(10,-6,1,[{a:-4.8,b:-.8,lo:.04,hi:3.0}]);winZ(10,-4.8,-.8,.04,3.0,2);
wz(10,1,6);wz(-10,-6,6);
wx(6,-10,10,[{a:-9.2,b:-7.6,lo:.04,hi:3.0},{a:-5,b:-3.6,lo:0,hi:2.75},{a:5.8,b:8.6,lo:2.15,hi:2.85}]);winX(6,-9.2,-7.6,.04,3.0);winX(6,5.8,8.6,2.15,2.85,mat.frosted);
wz(0,-6,1,[{a:-1.3,b:-.2,lo:0,hi:2.5}]);wx(1,-10,10,[{a:-9.4,b:-4,lo:0,hi:H},{a:3,b:4,lo:0,hi:2.5}]);wz(2,1,6);
B(10,.1,7,floorM(oakC,10,7,1.8,.5),-5,.05,-2.5);B(10,.1,7,floorM(oakC,10,7,1.8,.55,0xe9dccb),5,.05,-2.5);
B(12,.1,5,floorM(tileC,12,5,2.4,.32),-4,.05,3.5);B(8,.1,5,floorM(darkTileC,8,5,2.4,.3),6,.05,3.5);
// roof slab doubles as ceiling
const ceilM=SM({color:0xf6f3ee,roughness:.95,transparent:true}),roofM=SM({color:0x2a2c2f,roughness:.8,transparent:true});
const roof=B(21.2,.42,13.2,[roofM,roofM,roofM,ceilM,roofM,roofM],0,H+.21,0);
const canopy=B(4.4,.32,2.6,[roofM,roofM,roofM,ceilM,roofM,roofM],-4.3,H+.06,7.4);
const fasc=B(21.4,.08,.1,mat.black,0,H+.02,6.65);
// cladding: walnut slats on entrance block
{const g=new THREE.BoxGeometry(.05,H-.02,.05),xs=[];for(let x=-9.95;x<-5.05;x+=.09)if(x<-9.25||x>-7.55)xs.push(x);const im=new THREE.InstancedMesh(g,mat.walnutSlat,xs.length),o=new THREE.Object3D();xs.forEach((x,i)=>{o.position.set(x,H/2,6.14);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;sc.add(im)}
B(15.2,.32,.3,SM({map:T(flat('#7d7a75',.08)),roughness:.9}),2.4,.16,6.2);

/* ---------- landscape ---------- */
{const s=new THREE.Shape();s.moveTo(-90,-90);s.lineTo(90,-90);s.lineTo(90,90);s.lineTo(-90,90);const hole=new THREE.Path();hole.moveTo(3.8,-12.8);hole.lineTo(10.2,-12.8);hole.lineTo(10.2,-8.4);hole.lineTo(3.8,-8.4);s.holes.push(hole);
 const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat.grass);m.receiveShadow=true;sc.add(m)}
const poolTile=SM({color:0x7fb6c0,roughness:.3,side:THREE.BackSide});B(6.4,1.4,4.4,poolTile,7,-.7,10.6,null,false);
const waterT=new THREE.CanvasTexture(waterN);waterT.wrapS=waterT.wrapT=THREE.RepeatWrapping;waterT.repeat.set(2,1.4);
const water=PL(6.4,4.4,PM({color:0x1f7f8c,roughness:.04,transparent:true,opacity:.86,normalMap:waterT,normalScale:new THREE.Vector2(.35,.35),envMapIntensity:1.4}),7,-.1,10.6);water.rotation.x=-Math.PI/2;
[[7,8.25,7.2,.6],[7,12.95,7.2,.6],[3.5,10.6,.6,4.4],[10.5,10.6,.6,4.4]].forEach(([x,z,w,d])=>B(w,.12,d,mat.paver,x,.06,z));
B(6.4,.04,6,mat.paver,7,.02,15.8);
const poolL=point(0x3fd6e0,[7,-.45,10.6],10,9);
for(let z=7.4;z<18;z+=1.15)B(1.5,.06,.85,mat.paver,-4.3,.03,z);
B(3.8,.03,2.4,mat.paver,-4.3,.03,7.3);
const fG=new THREE.IcosahedronGeometry(1,1),fol=[SM({color:0x2f4a28,roughness:.9,flatShading:true}),SM({color:0x3b5a2f,roughness:.9,flatShading:true}),SM({color:0x253d22,roughness:.9,flatShading:true})];
function tree(x,z,s){CY(.07*s,.11*s,2.4*s,mat.bark,x,1.2*s,z);for(let k=0;k<16;k++){const m=new THREE.Mesh(fG,fol[k%3]);m.scale.set(rn(.45,.75)*s,rn(.35,.6)*s,rn(.45,.75)*s);m.rotation.set(rn(0,3),rn(0,3),0);add(m,x+rn(-1.1,1.1)*s,(2.3+rn(0,2))*s,z+rn(-1.1,1.1)*s)}}
[[-14,9,1.1],[13.5,8,1],[-15.5,-2,1.3],[15,-7,1.2],[-12,16,.9],[2,-11,1.4],[-7,-12,1.1],[16,2,.9],[-18,4,1],[18,12,1.2]].forEach(a=>tree(...a));
{const g=new THREE.ConeGeometry(.018,.75,3),n=900,im=new THREE.InstancedMesh(g,SM({color:0x9aa56a,roughness:1}),n),o=new THREE.Object3D();for(let i=0;i<n;i++){const left=i%2;o.position.set(left?rn(-9.8,-5.6):rn(-3,3.4),.37,rn(6.5,7.3));o.rotation.set(rn(-.35,.35),0,rn(-.35,.35));o.scale.y=rn(.6,1.3);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;sc.add(im)}
[[-1,7.2],[1.6,7.2],[-8.8,7.2],[-6.6,7.2]].forEach(([x,z])=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,2),mat.foliage);add(m,x,.35,z)});

/* ---------- plants ---------- */
const leafG=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.13,.13,0,.34);s.quadraticCurveTo(-.13,.13,0,0);return new THREE.ShapeGeometry(s,6)})();
function plant(x,z,h=1.5,pr=.26,y0=0){const g=new THREE.Group();g.position.set(x,y0,z);sc.add(g);const p=CY(pr,pr*.78,pr*1.7,mat.pot,0,pr*.85,0,g);
 const n=Math.round(60*h),im=new THREE.InstancedMesh(leafG,mat.leaf,n),o=new THREE.Object3D();
 for(let i=0;i<n;i++){const a=Math.random()*6.283,y=pr*1.7+Math.pow(Math.random(),.75)*h,r=(.15+.85*Math.random())*pr*1.6*(.5+(y/h)*.6);o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.rotation.set(rn(-1.3,-.3),-a+Math.PI/2+rn(-.6,.6),rn(-.4,.4),'YXZ');o.scale.setScalar(rn(.7,1.35)*Math.min(1.2,h/1.3));o.updateMatrix();im.setMatrixAt(i,o.matrix)}
 im.castShadow=true;g.add(im);for(let k=0;k<4;k++){const st_=CY(.008,.012,h*.9,mat.bark,rn(-.05,.05),pr*1.7+h*.45,rn(-.05,.05),g,6);st_.rotation.z=rn(-.12,.12)}return g}

/* ---------- devices: outside ---------- */
{const g=G('facade'),e=emM(0xffc982,4),c=cMat(0xffc477),xs=[-1.8,.9,3.6,9.4,-9.6,-5.6];xs.forEach(x=>{CY(.07,.07,.08,mat.black,x,.04,6.42,g);const d=CY(.05,.05,.02,e,x,.09,6.42,g);d.castShadow=false;beam(c,x,.1,6.42,.55,2.8,true)});
 reg('facade',[spot(0xffc27a,[1.5,.15,8.2],[1.5,3.4,6],1.05,70,16),spot(0xffc27a,[-7.6,.15,8],[-7.6,3.4,6],.9,45,12)],[e],[c])}
{const g=G('porch'),e=emM(0xffe2b8);CY(.09,.09,.03,mat.black,-4.3,H-.11,7.4,g);const d=CY(.06,.06,.02,e,-4.3,H-.125,7.4,g);d.castShadow=false;const c=cMat(0xffe2b8);beam(c,-4.3,H-.12,7.4,.9,H-.1);reg('porch',[spot(0xffe2b8,[-4.3,H-.15,7.4],[-4.3,0,7.4],.8,40)],[e],[c])}
const gO=G('ocam');gO.position.set(9.8,2.9,6.35);B(.08,.16,.16,mat.black,0,0,-.05,gO);const head=new THREE.Group();gO.add(head);RB(.14,.14,.42,.05,SM({color:0xf2f2f2,roughness:.35}),0,-.08,.16,head);
{const l=CY(.045,.045,.03,SM({color:0x050505,roughness:.1,metalness:.5}),0,-.08,.38,head);l.rotation.x=Math.PI/2}
const camLed=new THREE.Mesh(new THREE.SphereGeometry(.012),new THREE.MeshBasicMaterial({color:0xff2020}));camLed.position.set(.04,-.03,.37);head.add(camLed);
// pivot door
const gD=G('lock');gD.position.set(-5,0,6);const door=new THREE.Group();gD.add(door);RB(1.38,2.72,.08,.015,mat.walnut,.7,1.37,0,door);
B(.035,1.3,.05,mat.black,1.1,1.25,.09,door);B(.035,1.3,.05,mat.black,1.1,1.25,-.09,door);
B(.07,.32,.03,SM({color:0x0c0c0c,roughness:.15,metalness:.4}),1.27,1.3,.055,door);B(.07,.32,.03,SM({color:0x0c0c0c,roughness:.15,metalness:.4}),1.27,1.3,-.055,door);
const ledM=new THREE.MeshBasicMaterial({color:0x3ccf8e});const led=new THREE.Mesh(new THREE.CircleGeometry(.012,16),ledM);led.position.set(1.27,1.42,.072);door.add(led);

/* ---------- entrance ---------- */
RB(2.1,.16,.4,.01,mat.walnut,-2.5,.86,1.33);PL(1.5,.96,SM({map:T(art2C),roughness:.9}),-2.5,1.78,1.125);B(1.58,1.04,.03,mat.black,-2.5,1.78,1.11);
CY(.1,.07,.34,mat.ceramic,-3.2,1.11,1.33);for(let k=0;k<5;k++){const b=CY(.006,.008,rn(.6,.9),mat.bark,-3.2+rn(-.05,.05),1.55,1.33,null,5);b.rotation.z=rn(-.35,.35);b.rotation.x=rn(-.2,.2)}
SP(.09,mat.terra,-1.9,1.03,1.33);
RB(1.3,.06,.4,.01,mat.walnut,-7.6,.46,5.6);[-8.15,-7.05].forEach(x=>B(.04,.43,.36,mat.black,x,.22,5.6));plant(-9.35,5.3,1.4,.24);
const gW=G('welcome');RB(.48,.3,.02,.01,SM({color:0x0b0b0c,roughness:.08,metalness:.3}),-.9,1.3,1.12,gW);
const wbtn=[[-1.02,1.35],[-.78,1.35],[-1.02,1.25],[-.78,1.25]].map(([x,y])=>{const m=emM(0xffd08a,2.2);const d=new THREE.Mesh(new THREE.CircleGeometry(.018,16),m);d.position.set(x,y,1.132);gW.add(d);return m});
{const g=G('fcob'),e=emM(0xffe2b8),c=cMat(0xffe2b8);[[-6.5,3.4],[-3,3.4],[-1,3.4]].forEach(([x,z])=>{downlight(x,z,g,e);beam(c,x,H-.03,z,.75,H-.1)});reg('fcob',[spot(0xffe2b8,[-2,H-.1,3.4],[-2,0,3.4],1.1,45),spot(0xffe2b8,[-6.5,H-.1,3.4],[-6.5,0,3.4],.8,25)],[e],[c])}

/* ---------- living room ---------- */
RB(3.8,.02,2.8,.01,mat.rug,-5.4,.11,-2.5);
RB(1.0,.4,3.3,.05,mat.fabric,-3.05,.3,-2.5);RB(.3,.48,3.3,.08,mat.fabric,-2.68,.72,-2.5);RB(1,.32,.28,.08,mat.fabric,-3.05,.58,-4.28);RB(1,.32,.28,.08,mat.fabric,-3.05,.58,-.72);
[-3.55,-2.5,-1.45].forEach(z=>RB(.85,.16,1.02,.07,mat.fabric,-3.1,.58,z));
[[-3.2,-3.7,mat.terra,.3],[-3.18,-3.3,mat.sage,-.2],[-3.2,-1.4,mat.linen,.2]].forEach(([x,z,m,r])=>{const p=RB(.14,.42,.42,.07,m,-2.72,.82,z);p.rotation.z=.25;p.rotation.y=r});
B(.9,.06,3.2,mat.black,-3,.05,-2.5);
CY(.55,.55,.05,mat.marble,-5.1,.4,-2.7);CY(.16,.24,.36,mat.black,-5.1,.19,-2.7);CY(.34,.34,.04,mat.marble,-4.75,.3,-1.85);CY(.1,.16,.26,mat.black,-4.75,.14,-1.85);
RB(.32,.05,.24,.01,mat.terra,-5.2,.45,-2.85);RB(.28,.04,.2,.01,mat.linen,-5.18,.495,-2.85);CY(.06,.08,.2,mat.ceramic,-4.9,.52,-2.5);
// lounge chair
{const g=new THREE.Group();g.position.set(-7.2,0,-.3);g.rotation.y=2.4;sc.add(g);RB(.75,.1,.78,.04,mat.walnut,0,.36,0,g);RB(.7,.12,.7,.05,mat.greige,0,.46,0,g);const b=RB(.7,.62,.12,.05,mat.greige,0,.78,-.35,g);b.rotation.x=-.25;[[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32]].forEach(([x,z])=>B(.04,.34,.04,mat.walnut,x,.17,z,g))}
// TV wall: walnut slats
{const xs=[];for(let z=-5.86;z<.86;z+=.1)xs.push(z);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.04,H-.02,.06),mat.walnutSlat,xs.length),o=new THREE.Object3D();xs.forEach((z,i)=>{o.position.set(-9.87,H/2,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.receiveShadow=true;sc.add(im)}
RB(.42,.34,3.4,.02,mat.walnut,-9.6,.42,-2.5);RB(.44,.03,3.42,.01,mat.marble,-9.6,.605,-2.5);
RB(.05,1.28,2.24,.015,mat.black,-9.76,1.75,-2.5);
const tv=PL(2.16,1.2,SM({map:tvT,emissive:0xffffff,emissiveMap:tvT,emissiveIntensity:.55,roughness:.2}),-9.73,1.75,-2.5,Math.PI/2);
{const g=G('lstrip'),e=emM(0xff00aa,3);const gl=PL(2.5,1.5,e,-9.8,1.75,-2.5,Math.PI/2,g);B(.03,.03,6.6,e,-9.82,H-.05,-2.5,g);reg('lstrip',[point(0xff00aa,[-9.55,1.75,-2.5],8,5)],[e])}
SP(.07,mat.ceramic,-9.45,.68,-3.9);CY(.05,.07,.2,mat.terra,-9.5,.72,-1.2);RB(.24,.06,.18,.01,mat.linen,-9.55,.65,-3.4);
// art + sideboard on partition
RB(.45,.62,2.2,.02,mat.walnut,-.36,.4,-4);PL(1.05,1.35,SM({map:T(artC),roughness:.9}),-.13,1.65,-4,-Math.PI/2);B(.03,1.42,1.12,mat.black,-.12,1.65,-4);
CY(.08,.1,.3,mat.ceramic,-.4,.86,-3.4);SP(.1,mat.sage,-.4,.81,-4.6);
// arc floor lamp
{const cv_=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.4,.05,-5.2),new THREE.Vector3(-1.4,2.9,-5.2),new THREE.Vector3(-2.6,2.1,-3.6));const t=new THREE.Mesh(new THREE.TubeGeometry(cv_,40,.018,8),mat.black);t.castShadow=true;sc.add(t);CY(.2,.22,.05,mat.marble,-1.4,.03,-5.2);
 const sh_=new THREE.Mesh(new THREE.SphereGeometry(.24,32,16,0,6.3,0,1.5),SM({color:0x111,roughness:.4,metalness:.5,side:THREE.DoubleSide}));sh_.position.set(-2.6,2.1,-3.6);sc.add(sh_);const bulb=SP(.06,SM({color:0x111,emissive:0xffcf8a,emissiveIntensity:4}),-2.6,2.0,-3.6);bulb.castShadow=false}
const arcL=point(0xffcf8a,[-2.6,1.8,-3.6],3,5);
plant(-1.1,-5.35,1.7,.3);plant(-9.2,-5.3,1.2,.24);
{const g=G('lpanel'),e=emM(0xfff4e4,2.5);const p=PL(1.9,1.0,e,-5.2,H-.012,-2.5,0,g);p.rotation.x=Math.PI/2;B(2,.02,1.1,mat.plaster,-5.2,H-.005,-2.5,g,false);reg('lpanel',[area(0xfff1de,1.9,1,[-5.2,H-.02,-2.5],[-5.2,0,-2.5],7)],[e])}
{const g=G('lcob'),e=emM(0xffe2b8),c=cMat(0xffe2b8);[-4.6,-2.5,-.4].forEach(z=>{downlight(-9.35,z,g,e);beam(c,-9.35,H-.03,z,.6,H-.1)});reg('lcob',[spot(0xffd9a8,[-9.2,H-.1,-2.5],[-9.75,0,-2.5],1.15,55)],[e],[c])}

/* ---------- curtains ---------- */
function curtain(id,axis,fixed,a,b){const g=G(id);g.position.set(axis==='x'?0:fixed,0,axis==='x'?fixed:0);if(axis==='z')g.rotation.y=-Math.PI/2;
 B(b-a+.6,.04,.06,mat.black,(a+b)/2,H-.04,0,g,false);
 const mk=()=>{const geo=new THREE.PlaneGeometry(1,H-.14,64,1);geo.translate(.5,(H-.14)/2+.04,0);const m=new THREE.Mesh(geo,mat.curtain);m.castShadow=true;g.add(m);m.position.z=axis==='x'?.16:.16;return m};
 const L=mk(),Rr=mk(),base=L.geometry.attributes.position.array.slice();
 return(o,t)=>{const w=(b-a)/2+.3-((b-a)/2-.05)*o;L.position.x=a-.3;L.scale.x=w;Rr.position.x=b+.3;Rr.scale.x=-w;
  [L,Rr].forEach((m,k)=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const u=base[i*3],y=base[i*3+1];p.array[i*3+2]=Math.sin(u*Math.PI*2*11)*.045*(1+o*.6)+Math.sin(t*.9+u*5+k)*.012*(1-y/H)}p.needsUpdate=true;m.geometry.computeVertexNormals()})}}
const lcurU=curtain('lcur','x',-5.72,-8.6,-3.4),bcurU=curtain('bcur','z',9.72,-4.8,-.8);
// bcur: group rotated so local x runs along +z; a/b given in that local frame
/* ---------- bedroom ---------- */
{const n=56,im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.045,.045,H-.02,14,1,false,-Math.PI/2,Math.PI),mat.greige,n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(2.55+i*.09,H/2,-5.89);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.receiveShadow=true;sc.add(im)}
RB(2.4,.26,2.5,.04,mat.walnut,5,.18,-4.55);RB(2.12,.26,2.2,.08,mat.linen,5,.44,-4.62);RB(2.2,.1,1.55,.05,mat.sage,5,.58,-4.1);RB(2.24,.05,.48,.02,mat.terra,5,.64,-3.6);
[[4.5,-5.42,.08],[5.5,-5.42,-.08]].forEach(([x,z,r])=>{const p=RB(.8,.18,.42,.08,mat.linen,x,.66,z);p.rotation.x=-.35;p.rotation.y=r});[[4.6,-5.12],[5.4,-5.12]].forEach(([x,z])=>{const p=RB(.42,.14,.32,.07,mat.greige,x,.68,z);p.rotation.x=-.25});
[3.35,6.65].forEach(x=>RB(.56,.2,.4,.02,mat.walnut,x,.52,-5.62));CY(.06,.08,.18,mat.ceramic,6.75,.71,-5.62);RB(.25,.05,.18,.01,mat.linen,3.3,.645,-5.62);
RB(1.5,.42,.46,.06,mat.fabric,5,.24,-2.95);RB(3,.02,2.3,.01,mat.rug,5,.11,-3.9);
RB(.6,2.9,3.4,.02,mat.cabinet,.42,1.5,-4.15);[-5.0,-4.15,-3.3].forEach(z=>B(.01,2.7,.012,mat.black,.73,1.5,z));
plant(9.25,-5.3,1.6,.28);
{const g=G('bstrip'),e=emM(0x9a6bff,3);B(2.3,.02,.02,e,5,.05,-3.3,g);B(.02,.02,2.4,e,3.8,.05,-4.5,g);B(.02,.02,2.4,e,6.2,.05,-4.5,g);reg('bstrip',[point(0x9a6bff,[5,.12,-3.1],3,3)],[e])}
{const g=G('bdim'),e=emM(0xffcf8a,3);const lights=[];[3.35,6.65].forEach(x=>{CY(.004,.004,H-1.28,mat.black,x,(H+1.28)/2,-5.55,g,4);const s=SP(.12,e,x,1.22,-5.55,g);s.castShadow=false;lights.push(point(0xffcf8a,[x,1.1,-5.45],4,5))});
 RB(.1,.1,.02,.01,mat.black,7.75,1.1,-5.88,g);const k=CY(.03,.03,.03,mat.brass,7.75,1.1,-5.86,g,20);k.rotation.x=Math.PI/2;reg('bdim',lights,[e])}
{const g=G('bpanel'),e=emM(0xfff4e4,2.5);const p=PL(1.6,1,e,5,H-.012,-2,0,g);p.rotation.x=Math.PI/2;reg('bpanel',[area(0xfff1de,1.6,1,[5,H-.02,-2],[5,0,-2],6)],[e])}

/* ---------- washroom ---------- */
PL(4.9,H,mat.marbleWall,2.112,H/2,3.5,Math.PI/2);PL(8,H,mat.marbleWall,6,H/2,1.112,0);
RB(.5,.38,1.8,.02,mat.walnut,2.38,.72,3.6);RB(.54,.035,1.84,.01,mat.ceramic,2.39,.93,3.6);
{const b=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.14,0),new THREE.Vector2(.2,.06),new THREE.Vector2(.21,.13),new THREE.Vector2(.195,.13),new THREE.Vector2(.18,.06),new THREE.Vector2(.0,.03)],40),mat.ceramic);add(b,2.5,.95,3.6)}
CY(.012,.012,.34,mat.black,2.22,1.12,3.6,null,10);{const s=B(.16,.02,.02,mat.black,2.3,1.28,3.6)}
{const m=CY(.45,.45,.015,mat.mirror,2.14,1.85,3.6,null,64);m.rotation.z=Math.PI/2}
RB(.38,.38,.55,.15,mat.ceramic,5.4,.45,1.42);B(.22,.14,.01,mat.black,5.4,1.05,1.118);
RB(.45,.72,.05,.02,mat.linen,4.2,1.35,1.16);B(.5,.02,.03,mat.black,4.2,1.73,1.14);
B(2.44,.02,2.24,SM({color:0x5f5c59,roughness:.4}),8.78,.11,2.24);PL(2.44,2.3,mat.glass,8.78,1.2,3.36);B(2.44,.03,.03,mat.black,8.78,2.35,3.36);B(.03,2.3,.03,mat.black,7.56,1.2,3.36);
RB(.32,.02,.32,.01,mat.black,8.75,H-.3,2.2);CY(.012,.012,.3,mat.black,8.75,H-.15,2.2,null,8);plant(9.4,5.4,.9,.2);
{const g=G('wmirror'),e=emM(0xfff4e4,3);const r=new THREE.Mesh(new THREE.TorusGeometry(.465,.018,12,64),e);r.rotation.y=Math.PI/2;add(r,2.125,1.85,3.6,g,false);reg('wmirror',[area(0xfff4e4,.9,.9,[2.2,1.85,3.6],[5,1.85,3.6],5)],[e])}
{const g=G('wcob'),e=emM(0xdbeaff),c=cMat(0xdbeaff);[[8.2,2.2],[9.35,2.2],[5,3.6]].forEach(([x,z])=>{downlight(x,z,g,e);beam(c,x,H-.03,z,.55,H-.1)});reg('wcob',[spot(0xe4efff,[8.75,H-.1,2.2],[8.75,0,2.2],.95,40),spot(0xe4efff,[5,H-.1,3.6],[5,0,3.6],1,25)],[e],[c])}
const gG=G('wgeyser');{const c=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.55,8,24),SM({color:0xf6f6f5,roughness:.3}));c.rotation.z=Math.PI/2;add(c,6.4,2.62,1.38,gG);RB(.22,.22,.02,.01,SM({color:0x0b0b0c,roughness:.08}),6.4,1.35,1.12,gG)}
const gLed=new THREE.MeshBasicMaterial({color:0x333333});{const l=new THREE.Mesh(new THREE.CircleGeometry(.018,16),gLed);l.position.set(6.4,1.38,1.132);gG.add(l)}
const gLed2=new THREE.Mesh(new THREE.SphereGeometry(.018),gLed);gLed2.position.set(6.4,2.45,1.6);sc.add(gLed2);

/* ---------- sky, sun, moon, stars, dust ---------- */
const skyU={top:{value:new THREE.Color(0x0b1430)},mid:{value:new THREE.Color(0x3a4a7a)},bot:{value:new THREE.Color(0xd99a6a)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,mid,bot;varying vec3 p;void main(){float h=p.y;vec3 c=h>0.08?mix(mid,top,smoothstep(.08,.6,h)):mix(bot,mid,smoothstep(-.05,.08,h));gl_FragColor=vec4(c,1.);}'}));sc.add(sky);
const stars=new THREE.Points((()=>{const g=new THREE.BufferGeometry(),a=[];for(let i=0;i<700;i++){const th=rn(0,6.283),ph=rn(.15,1.5);a.push(250*Math.cos(th)*Math.cos(ph),250*Math.sin(ph),250*Math.sin(th)*Math.cos(ph))}g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return g})(),new THREE.PointsMaterial({size:1.4,color:0xffffff,transparent:true,fog:false,sizeAttenuation:false}));sc.add(stars);
const moon=new THREE.Mesh(new THREE.SphereGeometry(5,32,16),new THREE.MeshBasicMaterial({color:0xfff3d8,fog:false}));moon.position.set(-80,70,-160);sc.add(moon);
sc.fog=new THREE.Fog(0x2a3350,45,170);
const hemi=new THREE.HemisphereLight(0x9db4e0,0x3a3228,.35);sc.add(hemi);
const sun=new THREE.DirectionalLight(0xb9c8ff,.5);sun.position.set(-14,24,18);sun.castShadow=true;sun.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:80});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sc.add(sun);
const dust=new THREE.Points((()=>{const g=new THREE.BufferGeometry(),a=[];for(let i=0;i<260;i++)a.push(rn(-9.5,-1),rn(.2,3),rn(-5.6,.6));g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return g})(),new THREE.PointsMaterial({size:.018,map:new THREE.CanvasTexture(dotC),color:0xffe6c0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(dust);
const dBase=dust.geometry.attributes.position.array.slice();

/* ---------- camera path ---------- */
const CP=[[-1.5,4.4,23,-1.5,1.7,4,0],[-3.6,2.6,17,-4.3,1.6,6],[-4.3,1.7,11.2,-4.3,1.5,6,1],[-4.3,1.65,7.3,-4.3,1.5,2],[-7.4,1.7,4.9,-1.6,1.15,1.3,2],[-7.2,1.65,2.4,-6.8,1.4,-2],[-5.6,1.65,-.3,-4,1.3,-3],[-1.3,1.7,.35,-7,1.1,-3.4,3],[-.9,1.65,-.75,3,1.5,-1.2],[1.5,1.65,-.75,5,1.2,-3],[8.8,1.75,.25,4.6,.9,-4.3,4],[4.8,1.65,.15,3.5,1.5,2],[3.5,1.65,.4,3.5,1.5,3],[3.5,1.65,2.2,6,1.4,3.6],[8.8,1.7,5.4,3.6,1.1,2.8,5],[8.4,4.4,4.6,4,1,2.4],[7,12,12,2,1,0],[0,27,16,0,0,0,6]];
const pc=new THREE.CatmullRomCurve3(CP.map(a=>new THREE.Vector3(a[0],a[1],a[2])),false,'centripetal'),tc=new THREE.CatmullRomCurve3(CP.map(a=>new THREE.Vector3(a[3],a[4],a[5])),false,'centripetal');
const anc=[];CP.forEach((a,k)=>{if(a[6]!=null)anc[a[6]]=k/(CP.length-1)});
const ease=x=>x*x*(3-2*x),cl=x=>Math.max(0,Math.min(1,x)),Lp=(a,b,k)=>a+(b-a)*k;
const tAt=f=>{const i=Math.min(Math.floor(f),anc.length-2),fr=f-i;return anc[i]+(anc[i+1]-anc[i])*ease(cl((fr-.1)/.8))};
let mx=0,my=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}});
const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);comp.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?70:52;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
/* picking */
const ray=new THREE.Raycaster(),pv=new THREE.Vector2();let dn=null;
cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
const pick=e=>{pv.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(pv,cam);const h=ray.intersectObjects(picks,true)[0];if(!h)return null;let o=h.object;while(o&&!o.userData.id)o=o.parent;return o&&o.userData.id};
cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const id=pick(e);if(id)toggle(id)});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cv.style.cursor=pick(e)?'pointer':'default'});
/* loop */
const ids=Object.keys(DV),hp=ids.map(id=>new THREE.Vector3(...DV[id][3])),tmp=new THREE.Vector3(),cp=new THREE.Vector3(),ct=new THREE.Vector3(),tp=new THREE.Vector3(),tt=new THREE.Vector3(),dir=new THREE.Vector3();
const v={door:0,lc:1,bc:1,day:0};Object.keys(LS).forEach(k=>v[k]=0);
const C1=new THREE.Color(),cols={nTop:new THREE.Color(0x0b1430),nMid:new THREE.Color(0x34406c),nBot:new THREE.Color(0xc98a62),dTop:new THREE.Color(0x3f7fc9),dMid:new THREE.Color(0x9cc6ea),dBot:new THREE.Color(0xe8eef2),nFog:new THREE.Color(0x2a3350),dFog:new THREE.Color(0xc6d9e6)};
let auto=0,first=true,lastRoom=-1,frame=0;const clk=new THREE.Clock(),rails=[...document.querySelectorAll('#rail button')],hsWrap=document.getElementById('hs'),rail=document.getElementById('rail');
function loop(){if(NV.failed)return;requestAnimationFrame(loop);
  const past=secs[6].getBoundingClientRect().bottom<0;hsWrap.style.display=past?'none':'';rail.style.display=past?'none':'';if(past)return;
  const dt=Math.min(clk.getDelta(),.25),t=clk.elapsedTime,f=getF(),u=tAt(f),ks=1-Math.exp(-dt*3.5);frame++;
  pc.getPoint(u,tp);tc.getPoint(u,tt);if(f<.6)tp.x+=Math.sin(t*.2)*1.5*(1-f/.6);
  if(first){cp.copy(tp);ct.copy(tt);first=false}cp.lerp(tp,ks);ct.lerp(tt,ks);
  dir.subVectors(ct,cp).applyAxisAngle(new THREE.Vector3(0,1,0),-mx*.18);dir.y-=my*.6;cam.position.copy(cp);cam.position.y+=Math.sin(t*.7)*.015;cam.lookAt(tmp.copy(cp).add(dir));
  const room=Math.round(f);if(room!==lastRoom){lastRoom=room;rails.forEach((b,j)=>b.setAttribute('aria-current',j===room));document.getElementById('film-return').href='tour.html#s'+room}
  if(f>1.5&&st.lock&&!auto){auto=1;st.lock=0;NV.refresh()}if(f<1.05&&auto){auto=0;st.lock=1;NV.refresh()}
  const ro=1-cl((f-5.15)/.35);roofM.opacity=ceilM.opacity=ro;roof.visible=canopy.visible=fasc.visible=ro>.01;roofM.depthWrite=ceilM.depthWrite=ro>.99;
  v.day=Lp(v.day,st.day,.04);const d=v.day,n=1-d;
  skyU.top.value.copy(cols.nTop).lerp(cols.dTop,d);skyU.mid.value.copy(cols.nMid).lerp(cols.dMid,d);skyU.bot.value.copy(cols.nBot).lerp(cols.dBot,d);sc.fog.color.copy(cols.nFog).lerp(cols.dFog,d);
  stars.material.opacity=n;moon.visible=d<.5;hemi.intensity=.3+1.1*d;sun.intensity=.45+2.8*d;sun.color.set(0xb9c8ff).lerp(C1.set(0xffe9c8),d);sun.position.set(-14+32*d,24,18);sc.environmentIntensity=.22+.6*d;R.toneMappingExposure=1-.1*d;
  poolL.intensity=poolL.userData.b*n;arcL.intensity=arcL.userData.b*n;
  for(const id in LS){const tg=id==='bdim'?(st.bdim?st.bdimv/100:0):(st[id]?1:0);v[id]=Lp(v[id],tg,.07);const L=LS[id];L.pl.forEach(l=>l.intensity=v[id]*l.userData.b);L.em.forEach(m=>m.emissiveIntensity=v[id]*(m.userData.e||3));L.cn.forEach(m=>m.opacity=v[id]*.05*(.3+.7*n))}
  C1.setHSL((t*.05)%1,.85,.55);LS.lstrip.em[0].emissive.copy(C1);LS.lstrip.pl[0].color.copy(C1);C1.setHSL(.72+Math.sin(t*.3)*.07,.8,.6);LS.bstrip.em[0].emissive.copy(C1);LS.bstrip.pl[0].color.copy(C1);
  v.door=Lp(v.door,st.lock?0:1,.04);door.rotation.y=1.45*ease(v.door);ledM.color.set(st.lock?0x3ccf8e:0xff4d4d);
  v.lc=Lp(v.lc,st.lcur,.04);v.bc=Lp(v.bc,st.bcur,.04);if(frame%2===0||Math.abs(v.lc-st.lcur)>.01)lcurU(v.lc,t);if(frame%2===1||Math.abs(v.bc-st.bcur)>.01)bcurU(v.bc,t);
  if(st.ocam){head.rotation.y=-.6+Math.sin(t*.4)*.55;camLed.visible=Math.sin(t*4)>0}else camLed.visible=false;
  [st.fcob,st.lpanel,st.lcob,st.welcome].forEach((s,j)=>wbtn[j].emissiveIntensity=s?2.2:.05);gLed.color.set(st.wgeyser?0xff4d2e:0x333333);
  waterT.offset.set(t*.015,t*.01);if(frame%3===0&&f>2.2&&f<4.5){drawTV(t);tvT.needsUpdate=true}
  if(f>2.2&&f<4){const p=dust.geometry.attributes.position;for(let i=0;i<p.count;i++){p.array[i*3+1]=dBase[i*3+1]+Math.sin(t*.25+i)*.12;p.array[i*3]=dBase[i*3]+Math.sin(t*.13+i*1.7)*.15}p.needsUpdate=true;dust.material.opacity=.55*v.lcob}else dust.material.opacity=0;
  const W=innerWidth,Hh=innerHeight;ids.forEach((id,j)=>{const h=hots[j],dd=Math.abs(f-DV[id][2]);const show=dd<.4||f>5.65;tmp.copy(hp[j]).project(cam);
    h.hidden=!show||tmp.z>1||tmp.z< -1||Math.abs(tmp.x)>1.02||Math.abs(tmp.y)>1.02;
    if(h.hidden)return;
    h.style.opacity=1;h.style.pointerEvents='auto';h.classList.toggle('dot',f>5.65);h.style.transform=`translate(${(tmp.x+1)/2*W-15}px,${(1-tmp.y)/2*Hh-18}px)`});
  comp.render();
  if(!NV.ready){NV.ready=true;const l=document.getElementById('load');if(l){l.classList.add('gone');setTimeout(()=>l.remove(),900)}}
}
loop();
}
