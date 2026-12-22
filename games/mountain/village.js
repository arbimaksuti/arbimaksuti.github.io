// Each facade is built in its own street-facing coordinate frame.
const stucco=new T.MeshStandardMaterial({map:grassTex,color:0xf8eacf})
const rockWall=new T.MeshStandardMaterial({map:tex((b,w)=>{
 b.fillStyle='#807765';b.fillRect(0,0,w,w)
 for(let j=0;j<14;j++){let x=-rnd()*44
 while(x<w){let l=34+78*rnd();b.fillStyle='hsl('+(26+rnd()*18)+' 11% '+(41+rnd()*28)+'%)'
 b.beginPath();b.roundRect(x,j*36.57,l-3,34,4);b.fill();x+=l}}})})
const timberPanels=[0x785037,0xb48054,0x8e6143,0x59352b].map(color=>new T.MeshStandardMaterial({map:plank,color}))
const shingle=tex((b,w)=>{b.fillStyle='#605751';b.fillRect(0,0,w,w);for(let j=0;j<27;j++)for(let i=-1;i<28;i++){
 let x=i*19+(j%2)*9,y=j*19
 b.fillStyle='hsl(20 5% '+(65+rnd()*28)+'%)';b.fillRect(x,y,18,17);b.fillStyle='#ffffff32';b.fillRect(x,y,18,2)}})
const roofs=[0x64382c,0x434447,0x403939,0x934d38].map(color=>new T.MeshStandardMaterial({map:shingle,color}))
const roofSnow=new T.MeshStandardMaterial({color:0xe4ecf2})
let snowRoofs=[]
const triangle=new T.BufferGeometry()
triangle.setAttribute('position',new T.Float32BufferAttribute([-.5,0,.5,.5,0,.5,0,1,.5,-.5,0,-.5,.5,0,-.5,0,1,-.5],3))
triangle.setIndex([0,1,2,5,4,3,2,1,4,4,5,2,3,0,2,2,5,3])
triangle.computeVertexNormals()
const glassVillage=glow(0x456170)
function chalet(x,z,dir,i){
 const y=ground(x,z),h=i%3===0?3.36:5.83,w=7.15+rnd()*2.37,d=7.8+rnd()*2.2,pitch=.49+rnd()*.32,peak=w/2*Math.tan(pitch)
 const paint=timberPanels[i%4],tileRoof=roofs[(i+1)%4],frame=0x452d22,shutter=[0x37514a,0x772f22,0x514039,0x38505a][i%4]
 function box(k,u,v,q,W,H,D,a=0,c=0){return B(k,x+q*dir,y+v,z-u*dir,W,H,D,scene,a,dir*PI/2,c)}
 let front=d/2
 solid(x,z,d,w,y-4,y+h+peak)
 box(rockWall,0,-.87,0,w+.18,2.63,d+.18)
 box(i%3===2?rockWall:stucco,0,1.81,0,w,2.78,d)
 if(h>4)box(paint,0,4.49,0,w+.14,2.68,d+.12)
 shape(triangle,frame,x,y+h,z,w,peak,d,scene,0,dir*PI/2)
 box(frame,0,3.18,0,w+.23,.18,d+.28)
 box(frame,0,h,0,w+.19,.16,d+.28)
 for(let a of [-1,1]){
 let L=(w/2+.92)/cos(pitch),mid=peak-L*.5*sin(pitch)
 let roof=box(tileRoof,a*L*.5*cos(pitch),h+mid,0,L+.12,.213,d+1.96,0,-a*pitch)
 snowRoofs.push([roof,tileRoof])
 for(let j=-1;j<=1;j+=2){
 box(frame,a*L*.5*cos(pitch),h+mid-.1,j*(front+.98),L+.14,.26,.16,0,-a*pitch)
 box(frame,j*(w*.5-.11),1.77,a*front,.19,2.8,.19)
 for(let k=1;k<peak/.28;k++){let t=peak-k*.28;box(paint,0,h+t,j*(front+.014),w*(1-t/peak),.264,.05)}
 }
 for(let k=0;k<=8;k++)box(frame,a*(w/2+.39),h-.52,k*(d+1.32)/8-front-.66,.84,.145,.127,0,-a*pitch)
 box(rockWall,a*w*.262,h+peak-.36,-1.36,.62,2.6,.68)
 box(frame,a*w*.262,h+peak+.96,-1.36,.79,.153,.88)
 if(a>0&&i%2===0)break
 }
 box(frame,0,h+peak+.086,0,.23,.18,d+2.04)
 function windowAt(u,v,side=0,tall=1.29){
 function piece(k,du,dv,depth,W,H,D){
 if(side)box(k,side*(w/2+depth),v+dv,u+du,D,H,W)
 else box(k,u+du,v+dv,front+depth,W,H,D)}
 piece(frame,0,0,.105,1.46,tall+.19,.15)
 piece(glassVillage,0,0,.196,1.26,tall,.052)
 piece(cream,0,0,.236,.064,tall,.046);piece(cream,0,.18,.243,1.29,.058,.052)
 piece(frame,0,-tall/2-.101,.163,1.71,.121,.39)
 if(!side)for(let a of [-1,1]){
 piece(shutter,a*.941,0,.15,.38,tall+.13,.08)
 for(let j=-1;j<=1;j+=2)piece(frame,a*.941,j*.39,.206,.362,.069,.04)}
 }
 for(let a of [-1,1]){
 windowAt(a*w*.306,1.83)
 if(h>4)windowAt(a*w*.25,4.53,0,1.69)
 for(let j of [-1,1]){windowAt(d*.249*j,1.84,a);if(h>4)windowAt(d*.249*j,4.57,a)}
 }
 windowAt(0,h+.73,0,.74)
 box(frame,0,1.61,front+.09,1.59,2.51,.18);box(paint,0,1.56,front+.21,1.32,2.34,.12)
 box(glassVillage,0,2.01,front+.29,.83,.73,.066)
 box(brass,.466,1.47,front+.32,.074,.23,.065)
 for(let j=0;j<3;j++)box(rockWall,0,.08+j*.151,front+1.32-.41*j,2.14,.16,.45)
 let bal=h>4&&i%4!==1,len=bal?w-.31:3.21
 box(frame,0,3.06,front+.79,len,.175,1.78)
 for(let a of [-1,1]){
 box(frame,a*(len*.5-.23),1.57,front+1.42,.16,3.08,.16)
 box(frame,a*(len*.5-.23),2.62,front+1.02,.132,1.12,.12,.82)}
 if(bal){
 box(paint,0,4.109,front+1.58,len,.145,.164)
 for(let j=0;j<round(len/.184);j++)box(paint,j*.184-len/2+.12,3.61,front+1.58,.117,1,.088)
 for(let a of [-1,1]){
 box(frame,a*(len*.5-.09),4.1,front+.812,.122,.125,1.611)
 box(frame,a*1.86,3.754,front+1.7,1.73,.245,.244)
 for(let j=0;j<13;j++)S(j%3===0?0xe8724f:0x496632,x+dir*(front+1.75),y+3.92+rnd()*.094,z-dir*(a*1.86+.126*j-.77),.123,.114,.118)}
 }else box(tileRoof,0,3.34,front+.803,3.7,.19,2.02,.25)
 for(let a of [-1,1]){
 for(let j=0;j<=5;j++)box(frame,a*(1.46+j*.63),.5,front+2.44,.099,1.04,.1)
 for(let v of [.4,.8])box(paint,a*3.06,v,front+2.44,3.31,.116,.092)
 }
}
for(let i=0;i<10;i++){let z=311+floor(i/2)*15.34,dir=i%2?-1:1
 chalet(roadX(z)-dir*(15.4+rnd()*1.44),z,dir,i)}
// Street-facing cafe canopy and glazed shopfront
for(let s of [-1,1]){
 B(roofs[1],cafeX+s*2.76,cafeY+4.56,cafeZ,6.4,.26,10.13,scene,0,0,-s*.41)
 B(iron,cafeX+s*3,cafeY+1.62,cafeZ-4.16,3.46,1.96,.19)
 for(let i=-1;i<=1;i++)B(glassVillage,cafeX+s*3+i*1.08,cafeY+1.62,cafeZ-4.27,1.015,1.82,.038)
 B(rockWall,cafeX+s*3,cafeY+.33,cafeZ-4.13,3.79,.66,.35)}
shape(triangle,0x633d26,cafeX,cafeY+3.47,cafeZ,10,2.35,8.42)
B(iron,cafeX,cafeY+3.18,cafeZ-4.59,10.7,.12,1.49,scene,-.13)
for(let r of roofs)r.userData.tone=r.color.clone();flush()
// Gravel paths and contact shadows along the street
const driveMat=new T.MeshLambertMaterial({map:grassTex,color:0xb4a384,side:T.DoubleSide})
for(let o of barriers.filter(o=>o.z>307&&o.z<378&&o.w>3&&o.d>3)){
 let signX=Math.sign(roadX(o.z)-o.x),start=o.x+signX*o.w,end=roadX(o.z)-signX*3
 let g=new T.PlaneGeometry(abs(start-end),1.85,14,2);g.rotateX(-PI/2);g.translate((start+end)*.5,0,o.z)
 let pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,ground(pos.getX(i),pos.getZ(i))+.083)
 let mesh=new T.Mesh(g,driveMat);mesh.receiveShadow=true;scene.add(mesh)
 shape(new T.PlaneGeometry,aoMat,o.x,ground(o.x,o.z)+.06,o.z,o.w*3.82,o.d*3.67,1,group(),-PI/2)
}
