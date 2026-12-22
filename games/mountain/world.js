'use strict'
const T=THREE,$=id=>document.getElementById(id),V=T.Vector3,{sin,cos,abs,max,min,hypot,PI,sqrt,floor,round,atan2}=Math,TAU=2*PI
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,t)=>{let q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
let seed=742;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
function noise(x,z){return .5*sin(x*.038+sin(z*.021)*3)+.34*cos(z*.054+x*.027)+.16*sin(x*.127-z*.106)}
let renderer
try{renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})}catch(e){$('panel').innerHTML='<h2>3D graphics unavailable</h2><p>Enable WebGL and hardware acceleration or try another device.</p>';throw e}
const screen3=renderer.domElement;screen3.id='world';document.body.prepend(screen3)
let scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.026,3300),clock=0,quality=matchMedia('(pointer:coarse)').matches?1:2
scene.fog=new T.FogExp2(0xb5ccd7,.0019)
const hemi=new T.HemisphereLight(0xfffafa,0x987759,1.5),sun=new T.DirectionalLight(0xffe8cb,2)
scene.add(hemi,sun,sun.target)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:110});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00045;sun.shadow.normalBias=.022
function group(parent=scene){let g=new T.Group;parent.add(g);return g}
function tex(draw,w=512,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let mats=new Map
function mat(k){if(k.isMaterial)return k;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:k,roughness:.82}));return mats.get(k)}
const glow=k=>new T.MeshBasicMaterial({color:k}),cube=new T.BoxGeometry,pipe=new T.CylinderGeometry(1,1,1,20),sphere=new T.SphereGeometry(1,20,12),cone=new T.ConeGeometry(1,1,9)
let batches=new Map
function shape(g,k,x,y,z,w,h,d,parent=scene,a=0,b=0,c=0){
 let m=mat(k),o
 if(parent===scene&&!m.transparent){o=new T.Object3D;let key=g.uuid+m.uuid;if(!batches.has(key))batches.set(key,[g,m,[]]);batches.get(key)[2].push(o)}
 else{o=new T.Mesh(g,m);parent.add(o);o.castShadow=!m.transparent;o.receiveShadow=true}
 o.rotation.set(a,b,c);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
function flush(){for(let [g,m,arr] of batches.values()){let mesh=new T.InstancedMesh(g,m,arr.length);arr.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix)});mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh)}batches.clear()}
const B=(...v)=>shape(cube,...v),C=(k,x,y,z,r,h,...v)=>shape(pipe,k,x,y,z,r,h,r,...v),S=(...v)=>shape(sphere,...v)
function point(x,y,z,color,power,d,parent=scene){let l=new T.PointLight(color,power,d);l.position.set(x,y,z);parent.add(l);return l}
function sign(str,x,y,z,w,h,parent=scene,b=0,bg='#223531',fg='#fff0ce'){
 let t=tex((ctx,W,H)=>{ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle=fg;ctx.font='bold '+round(H*.47)+'px Arial';ctx.textAlign='center';ctx.fillText(str,W/2,H*.665,W*.94)},512,128)
 return shape(new T.PlaneGeometry,new T.MeshBasicMaterial({map:t}),x,y,z,w,h,1,parent,0,b)}
const barriers=[]
function solid(x,z,w,d,low=-1,high=6,when=()=>true){barriers.push({x,z,w:w/2,d:d/2,low,high,when})}
const roadX=z=>12+sin(z*.033)*17*sm(16,65,abs(z))+sin(z*.014)*24*sm(25,120,abs(z))
const roadZ=x=>181+18*sin(x*.026)+6*sin(x*.055)
const lake=(x,z)=>hypot(x+235,z*.9)
function ground(x,z){
 let d=lake(x,z),v=hypot(x,z),flat=sm(14,68,v),h=flat*(noise(x,z)*6+sin(z*.012)*9+sin(x*.02)*5)
 h=mix(h,12,1-sm(54,92,hypot(x-roadX(345),z-345)))
 h=mix(h,0,1-sm(8,35,hypot(x+105,z)))
 h=mix(h,-89+clamp((d-97)*.13,-11,2),1-sm(99,124+76*sm(15,135,abs(z)),d))
 let path=sm(0,1,(-x-6)/220)
 h=mix(h,9-95*path,sm(-2,-22,x)*sm(-295,-250,x)*(1-sm(7,29,abs(z-roadZ(x)))))
 h=mix(h,-86,1-sm(13,45,hypot(x+235,z-128)))
 h+=max(0,1-abs(z-108)/24)*max(0,1-abs(x-roadX(z))/100)*16*sm(5,14,abs(x-roadX(z)))
 h=mix(h,-86,1-sm(9,23,hypot(x+235,z-143)))
 let edge=sm(385,1040,v)
 return h+edge*(130+72*noise(x*.27,z*.27)+.18*v+12*noise(x*.46,z*.46))
}
const grassTex=tex((b,w)=>{b.fillStyle='#dedac8';b.fillRect(0,0,w,w);for(let i=0;i<43000;i++){b.fillStyle=rnd()<.5?'#57513835':'#fffffa89';b.fillRect(rnd()*w,rnd()*w,1+4*rnd(),1+3*rnd())}})
function terrain(size,n,inner){
 let g=new T.PlaneGeometry(size,size,n,n);g.rotateX(-PI/2)
 let pos=g.attributes.position,cols=[],ids=[]
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),y=ground(x,z);pos.setY(i,y);let t=.78+.18*noise(x*.55,z*.55)+.09*noise(x*3,z*3)+.05*rnd(),c=new T.Color(0x95a858).multiplyScalar(t)
 c.lerp(new T.Color(0x847969),clamp(sm(55,190,y)+sm(125,109,lake(x,z))*.82+sm(1.15,3,abs(ground(x+1,z)-y))))
 cols.push(c.r,c.g,c.b);g.attributes.uv.setXY(i,x/8,z/8)}
 for(let i=0;i<g.index.count;i+=3){let j=g.index.getX(i),k=g.index.getX(i+1),l=g.index.getX(i+2);if(!inner||max(abs(pos.getX(j)+pos.getX(k)+pos.getX(l)),abs(pos.getZ(j)+pos.getZ(k)+pos.getZ(l)))>=3*inner)ids.push(j,k,l)}
 g.setIndex(ids);g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals()
 let m=new T.MeshStandardMaterial({map:grassTex,vertexColors:true})
 // Shared vertices, separate index buffers allow frustum culling of terrain sectors.
 const groups=new Map(),count=inner?4:6
 for(let i=0;i<ids.length;i+=3){
  const j=ids[i],k=ids[i+1],l=ids[i+2]
  let key=floor((j%(n+1))*count/(n+1))+count*floor(floor(j/(n+1))*count/(n+1))
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(j,k,l)
 }
 for(let list of groups.values()){
  let chunk=new T.BufferGeometry
  for(let [k,v] of Object.entries(g.attributes))chunk.setAttribute(k,v)
  chunk.setIndex(list)
  let box=new T.Box3(),vec=new V()
  for(let id of list)box.expandByPoint(vec.fromBufferAttribute(pos,id))
  chunk.boundingSphere=box.getBoundingSphere(new T.Sphere)
  let o=new T.Mesh(chunk,m);o.receiveShadow=!inner;scene.add(o)
 }
 return m
}
const land=[terrain(800,400,0),terrain(3200,200,400)]
// Retain the original world seed for trees, roads and parked vehicles.
for(let i=201*201;i<401*401;i++)rnd()
let routes=[]
function ribbon(points,w,k){
 let arr=[],ids=[],uv=[];points.forEach(([x,z],i)=>{let a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],t=atan2(b[1]-a[1],b[0]-a[0])
 for(let side of [-1,1]){let X=x+side*sin(t)*w,Z=z-side*cos(t)*w;arr.push(X,ground(X,Z)+.115,Z);uv.push(side,i/4)}
 let j=i*2;if(i)ids.push(j-2,j-1,j,j,j-1,j+1)})
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals()
 let o=new T.Mesh(g,new T.MeshStandardMaterial({map:grassTex,color:k,side:T.DoubleSide}));o.receiveShadow=true;scene.add(o);routes.push(points)}
ribbon(Array.from({length:578},(_,i)=>[roadX(i-180),i-180]),3.3,0x686665)
ribbon(Array.from({length:252},(_,i)=>[10-i,roadZ(10-i)]),3.2,0x726d66)
ribbon(Array.from({length:round(roadZ(-235)-123)},(_,i)=>[-235,124+i]),3.6,0x736e62)
B(0x68696b,-235,-85.94,143,16,.12,13)
for(let x=-241;x<=-229;x+=3)B(0xffefcf,x,-85.865,143,.085,.024,5.8)
ribbon(Array.from({length:105},(_,i)=>[-i,3+sin(i*.115)*2]),.82,0xb59c74)
B(0x625e59,7.7,.02,4,10,.08,6)
for(let z=97;z<=119;z++){let x=roadX(z),y=ground(x,z);for(let s of [-1,1])B(0x494444,x+s*4,y+3,z,.65,7,1.8);B(0x413c39,x,y+6,z,9,.65,1.85);if(z%5===0)B(glow(0xffebbc),x,y+5.6,z,2,.1,.5)}
const skyU={tm:{value:0},light:{value:1},dir:{value:new V},cloud:{value:.15},winter:{value:0}}
let sky=new T.Mesh(new T.SphereGeometry(2450,48,28),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 v;uniform float tm,light,cloud,winter;uniform vec3 dir;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 a=normalize(v);float y=max(.001,a.y),d=length(a-dir),m=length(a+dir),gold=1.-smoothstep(.04,.46,abs(dir.y));
vec3 day=mix(mix(vec3(.67,.82,.95),vec3(1.,.48,.19),gold),mix(vec3(.052,.245,.55),vec3(.115,.15,.32),gold),pow(y,.52));
vec3 night=mix(vec3(.018,.036,.071),vec3(.001,.003,.012),sqrt(y));
vec2 st=vec2(atan(a.x,a.z),asin(a.y))*245.;float star=hash(floor(st));
night+=smoothstep(.989,1.,star)*(1.-smoothstep(.04,.34,length(fract(st)-.5)))*smoothstep(.0,.28,y);
night+=vec3(.65,.84,1.)*(.026/(.03+m)+1.-smoothstep(.029,.031,m));
float ar=.38+.085*sin(6.*a.x+tm*.1)+.13*sin(3.*a.z+tm*.14);night+=winter*vec3(.015,.31,.21)*exp(-abs(y-ar)*10.)*(.25+.75*n(vec2(a.x*100.,a.z*60.+tm*.45)));
vec3 col=mix(night,day,light);
vec2 u=a.xz/(y+.13)*2.+tm*.007;float f=.52*n(u)+.26*n(u*2.1)+.14*n(u*4.2)+.08*n(u*9.);
float cl=smoothstep(.57-cloud*.34,.82-cloud*.25,f)*smoothstep(.01,.12,y);
col=mix(col,mix(vec3(.022,.033,.05),mix(vec3(.97,.92,.86),vec3(.22,.25,.31),cloud),light),cl);
col+=light*vec3(1.,.68,.32)*(.125/(d+.028)+1.-smoothstep(.028,.032,d))*(1.-cloud*.84);gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}))
sky.renderOrder=-10;scene.add(sky)
function firImage(snow){
return tex((b,w,h)=>{
 b.fillStyle='#503e2b';b.fillRect(249,53,14,969)
 for(let j=0;j<150;j++){
 let t=1-j/153,y=16+t*917,side=j%2?1:-1,len=(.25+.75*rnd())*(22+204*t**.72),dip=35+76*t*rnd()
 for(let k=0;k<len;k+=2){
 let x=256+side*k,Y=y+dip*(k/len)**.77
 for(let n=0;n<4;n++){let l=(4+32*rnd())*(1-.6*k/len)
 let v=(.4+.6*rnd())*(1-.45*t)
 b.strokeStyle=snow&&n>1?'rgba(237,244,255,.86)':'rgb('+round(v*72)+','+round(v*112)+','+round(v*73)+')'
 b.lineWidth=2+rnd()*3;b.beginPath();b.moveTo(x,Y);b.lineTo(x+side*l*.6,Y+l*(snow&&n>1?-.56:rnd()-.45));b.stroke()}
 }}
},512,1024)}
const summerTree=firImage(false),snowTree=firImage(true),firMat=new T.MeshLambertMaterial({map:summerTree,alphaTest:.43,side:T.DoubleSide})
let trees=[],nearTrees=[],trunks=new Map
function tree(x,z,h){
 let y=ground(x,z);trees.push([x,y,z,h])
 if(hypot(x,z)<70)nearTrees.push([x,y,z,h])
 let key=floor(x/10)+','+floor(z/10);if(!trunks.has(key))trunks.set(key,[]);trunks.get(key).push([x,z,h*.015])
}
for(let i=0;i<11900;i++){
 let x=(rnd()-.5)*1850,z=(rnd()-.5)*1850
 if(lake(x,z)<116||abs(x-roadX(z))<6||abs(z-roadZ(x))<6&&x<12||hypot(x,z)<15||hypot(x-roadX(345),z-345)<60||abs(z)<8&&x<0&&x>-125||abs(x+235)<14&&z>100||noise(x*.42,z*.44)<-.15||ground(x,z)>310)continue
 tree(x,z,6+rnd()*15)}
for(let [x,z] of [[-16,6],[-11,10],[8,-5],[5,-9],[-9,-6],[18,8],[16,-8],[-13,14],[-17,16],[0,-15]])tree(x,z,7+rnd()*6)
const dummyFlower=new T.Object3D
const flower=group(),petals=new T.InstancedMesh(new T.IcosahedronGeometry(.046),new T.MeshLambertMaterial(),480)
for(let i=0;i<480;i++){let x=rnd()*30-15,z=rnd()*30-15;if(abs(z)<2||x>2&&z<7)z+=10;dummyFlower.position.set(x,ground(x,z)+.2,z);dummyFlower.scale.setScalar(1);dummyFlower.updateMatrix();petals.setMatrixAt(i,dummyFlower.matrix);petals.setColorAt(i,new T.Color([0xffe66b,0xffefd7,0xbe94ed][i%3]))}flower.add(petals)
const lakeY=-88,water=new T.Mesh(new T.CircleGeometry(112,110),new T.ShaderMaterial({uniforms:skyU,side:T.DoubleSide,vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:`
varying vec3 wp;uniform float tm,light;uniform vec3 dir;
void main(){vec3 v=normalize(cameraPosition-wp);vec2 p=wp.xz;float w=sin(p.x*1.8+p.y+tm)+.38*sin(p.y*5.-tm*1.5+sin(p.x*3.))+.2*sin(p.x*9.+p.y*12.+tm*3.);
vec3 r=reflect(-v,normalize(vec3(.045*w,1.,.06*sin(w+p.x+tm))));float shore=.16+.11*sin(r.x*15.)+.04*cos(r.z*39.);
vec3 col=mix(vec3(.012,.185,.197),mix(vec3(.03,.09,.074),vec3(.35,.6,.78),smoothstep(shore-.03,shore+.04,r.y)),pow(1.-abs(v.y),2.));
col+=vec3(1.,.8,.4)*pow(max(0.,dot(r,dir)),190.)*3.;gl_FragColor=vec4(col*(.055+light),1.);
#include <colorspace_fragment>
}`}))
water.rotation.x=-PI/2;water.scale.y=1.111;water.position.set(-235,lakeY,0);scene.add(water)
const timber=0x986445,iron=0x303536,cream=0xf0e3ca
for(let i=0;i<73;i++)B(timber,-235,-87.61,125-i*.48,3,.22,.445)
for(let z=91;z<122;z+=4)for(let x of [-236.3,-233.7])C(iron,x,-93,z,.11,12)
for(let i=0;i<27;i++){let z=-7+i*.56;B(i%2?0x85bfc8:0xcbe5eb,-335+rnd(),-53,z,.7,73+rnd()*4,.69)}
let waterfall=new T.Points(new T.BufferGeometry,new T.PointsMaterial({size:.65,color:0xdfffff,transparent:true,opacity:.7}))
let drops=[];for(let i=0;i<950;i++)drops.push(-334+rnd()*4,-88+rnd()*74,rnd()*17-8)
waterfall.geometry.setAttribute('position',new T.Float32BufferAttribute(drops,3));scene.add(waterfall)
const villageX=roadX(345)
let windowMat=glow(0x719096)
const cafeX=villageX+2,cafeZ=383,cafeY=ground(cafeX,cafeZ)
for(let [x,z,w,d] of [[0,4,10,.3],[-5,0,.3,8],[5,0,.3,8],[-3,-4,4,.3],[3,-4,4,.3]]){
 B(timber,cafeX+x,cafeY+1.6,cafeZ+z,w,3.6,d);solid(cafeX+x,cafeZ+z,w,d,cafeY-2,cafeY+4)}
B(0x363639,cafeX,cafeY+3.5,cafeZ,11,.4,9)
B(0x956644,cafeX,cafeY,cafeZ,10,.19,8)
sign('ALPINE CAFÉ',cafeX,cafeY+2.8,cafeZ-4.18,4,.74,scene,PI)
for(let a of [-3,3]){C(timber,cafeX+a,cafeY+.8,cafeZ,.85,.12);C(iron,cafeX+a,cafeY+.4,cafeZ,.12,.8);C(cream,cafeX+a,cafeY+.38,cafeZ-1.3,.35,.6)}
B(timber,cafeX,cafeY+.6,cafeZ+2.9,7,1.2,.9)
for(let i=0;i<6;i++){let z=307+i*13,x=roadX(z)+4;C(iron,x,ground(x,z)+2,z,.08,4);S(windowMat,x,ground(x,z)+4,z,.3,.4,.3)}
let sx=roadX(295)+6,sy=ground(sx,295)
C(timber,sx,sy+1,295,.13,2);sign('Welcome to our village',sx,sy+2,295,5.6,1,scene,PI)
const campX=-46,campZ=21,campY=ground(campX,campZ)
for(let a of [-1,1])B(0xb86734,campX+a*.68,campY+.93,campZ,2.45,.08,3,scene,0,0,-a*.96)
for(let i=0;i<12;i++)S(0x706359,campX+sin(i)*.65,campY+.12,campZ+3+cos(i)*.65,.24,.2,.21)
const rockGeo=new T.IcosahedronGeometry(1,0);for(let j=0;j<290;j++){
 let a=j*2.4,rad=94+7*rnd(),x=-235+rad*sin(a),z=rad*cos(a)/.9
 if(abs(x+235)<11&&z>0)continue
 let h=1+rnd()*4
 shape(rockGeo,j%2?0x766e61:0x686557,x,ground(x,z),z,h,h*.72,h*.81,scene,a,a)
}
let chutePick=group();chutePick.position.set(-106,1.6,0)
sign('PARACHUTE  ↓',0,0,0,3,.68,chutePick);S(0xf28d40,0,.69,0,1,.46,.44,chutePick)
let boat=group(),sled=group()
B(timber,0,.13,0,1.6,.27,3.5,boat);for(let a of [-1,1]){B(timber,a*.8,.4,0,.14,.56,3.6,boat);B(timber,0,.42,a*1.74,1.6,.59,.16,boat);B(cream,0,.53,a*.73,1.55,.1,.4,boat);B(iron,a*.31,.09,0,.05,.13,1.55,sled)}
for(let i=-2;i<=2;i++)B(timber,i*.148,.25,0,.135,.09,1.45,sled)
