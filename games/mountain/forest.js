const forestSeed=seed
// Leaf sprays and branched silhouettes are generated locally.
function foliage(species,kind){
 return tex((b,w,h)=>{
 function branch(x,y,len,a,width,level){
 let x2=x+len*sin(a),y2=y-len*cos(a),bend=(rnd()-.5)*len*.45
 b.lineCap='round';b.strokeStyle=species===1?'#b2a490':'#483d2d';b.lineWidth=width
 b.beginPath();b.moveTo(x,y);b.quadraticCurveTo((x+x2)/2+bend,(y+y2)/2,x2,y2);b.stroke()
 if(level>0){
 for(let k=0;k<3;k++)branch(x2,y2,len*(.56+.17*rnd()),a*.73+(k-1)*(.52+.41*rnd())*(species===1?.61:1),width*.56,level-1)
 }else if(kind!==2)cluster(x2,y2)
 }
 function cluster(x,y){
 for(let k=0;k<175;k++){let a=rnd()*TAU,r=sqrt(rnd()),dx=cos(a)*r*45,dy=sin(a)*r*33
 b.fillStyle=kind===1?'hsl('+(18+rnd()*26)+' 68% '+(33+rnd()*27)+'%)':'hsl('+(74+species*12+rnd()*16)+' 39% '+(25-dy*.32+rnd()*19)+'%)'
 b.beginPath();b.ellipse(x+dx,y+dy,3+rnd()*5,2+rnd()*2.3,a,0,TAU);b.fill()}}
 if(species===3)for(let i=0;i<42;i++)cluster(128+cos(i*2.41)*sqrt(i)*13,128+sin(i*2.41)*sqrt(i)*13)
 else branch(256,639,158,0,23,4)
 },species===3?256:512,species===3?256:640)
}
const leaves=Array.from({length:4},(_,i)=>[foliage(i,0),foliage(i,1),foliage(i,2)])
const greens=leaves.map(row=>new T.MeshLambertMaterial({map:row[0],side:T.DoubleSide,alphaTest:.42}))
const smallGrove=new T.PlaneGeometry(),bark=new T.CylinderGeometry(.47,1,1,9),limb=mat(0x614637)
let broadleaf=[],forestParts=[]
const dummy=new T.Object3D
function grove(geo,m){let data=[];forestParts.push([geo,m,data]);return data}
const farFirs=grove(smallGrove,firMat),leafSet=greens.map(m=>grove(smallGrove,m)),bough=grove(bark,limb),shadows=grove(smallGrove,aoMat)
function place(batch,x,y,z,w,h,d,ax=0,ay=0,az=0,c=1){
 dummy.position.set(x,y,z);dummy.rotation.set(ax,ay,az);dummy.scale.set(w,h,d);dummy.updateMatrix();batch.push([dummy.matrix.clone(),c])
}
function limbTo(a,b,r){
 let v=new V(...a),u=new V(...b);dummy.position.copy(v).lerp(u,.5);dummy.scale.set(r,u.distanceTo(v),r)
 dummy.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());dummy.updateMatrix();bough.push([dummy.matrix.clone(),.71+rnd()*.5])
}
for(let [x,z,h] of [[-8,-3,8.5],[-12,1,7.4],[5,-6.5,7],[-8,16,10],[-3,-18,8],[19,3,11],[roadX(370)-6,370,6],[villageX-5,352,7],[roadX(339)+6,339,7]])tree(x,z,h)
trees.sort((a,b)=>hypot(a[0],a[2])-hypot(b[0],b[2]))
for(let [x,y,z,h] of trees){
 let r=hypot(x,z),near=r<56||hypot(x-villageX,z-345)<50,kind=rnd()<.42?floor(rnd()*3):-1
 if(x===-8||x===19||near&&z>300||x===5&&z===-6.5)kind=0
 if(r<170||near)place(shadows,x,y+.045,z,h*.67,h*.64,1,-PI/2)
 let width=h*(.33+.37*rnd()),rot=rnd()*PI,tint=.65+rnd()*.56
 if(kind<0){
 for(let i=0;i<(near?4:2);i++)place(farFirs,x,y+h*.46,z,width*(.96+rnd()*.12),h,1,0,rot+i*(near?PI/4:PI/2),0,tint)
 if(near)limbTo([x,y-.2,z],[x,y+h*.84,z],h*.017)
 }else if(!near){
 for(let i=0;i<2;i++)place(leafSet[kind],x,y+h*.435,z,h*(kind===1?.55:.91),h*.95,1,0,rot+i*PI/2,0,tint)
 }else{
 h*=.86
 let mid=[x+.13,y+h*.338,z-.09];limbTo([x,y-.11,z],mid,h*.024)
 for(let i=0;i<9;i++){let angle=i*2.4+rot,l=h*(.135+rnd()*.17)*(kind===1?.52:1),u=cos(angle),v=sin(angle)
 let a=[x+u*l*.48,y+h*(.409+i*.033),z+v*l*.52]
 limbTo(mid,a,h*.013)
 for(let j of [-1,1]){
 let end=[x+u*l+j*v*h*.093,a[1]+h*(.095+rnd()*.16),z+v*l-j*u*h*.093]
 limbTo(a,end,h*.007)
 let size=h*(.275+rnd()*.194)
 for(let k=0;k<3;k++)place(leafSet[3],...end,size,size*.85,1,k===2?1.17:rnd()*.58,angle+k*1.56,rnd()*.4,.69+i*.05)
 }}
 }
}
// Cull distant tree bands independently; keep the detail closest to the player.
for(let [g,m,arr] of forestParts){
 const chunks=new Map()
 for(let data of arr){
  const e=data[0].elements
  const id=arr.length>1000?floor(e[12]/365)+','+floor(e[14]/365):'all'
  if(!chunks.has(id))chunks.set(id,[])
  chunks.get(id).push(data)
 }
 for(let parts of chunks.values()){
  let o=new T.InstancedMesh(g,m,parts.length)
  parts.forEach(([matrix,c],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,new T.Color(c,c,c))})
  o.castShadow=m===limb||m===greens[3];o.receiveShadow=o.castShadow
  o.computeBoundingSphere();scene.add(o);broadleaf.push([o,parts.length])
 }
}
function setForest(q){for(let [o,c] of broadleaf)o.count=c}
function cullTrees(){
 const range=[465,640,875,1250][quality]
 for(let [o] of broadleaf){
  const bounds=o.boundingSphere
  o.visible=bounds.center.distanceToSquared(cam.position)<(range+bounds.radius)**2
 }
}
const meadowMap=tex((b,w)=>{
 b.fillStyle='#dcdebb';b.fillRect(0,0,w,w)
 for(let i=0;i<64000;i++){
 let x=rnd()*w,y=rnd()*w
 b.strokeStyle=['#2c41172e','#8193464d','#eddf954a','#f9fdc450'][i%4]
 b.lineWidth=.6+rnd()*1.2;b.beginPath();b.moveTo(x,y);b.lineTo(x+rnd()*6-3,y+rnd()*7);b.stroke()}
})
land.forEach(m=>m.map=meadowMap)
const blades=new T.BufferGeometry,bladeData=[],colors=[],sway=[],breeze={value:0}
for(let i=0;i<16800;i++){
 let r=3+39*rnd()**1.6,a=rnd()*TAU,x=cos(a)*r,z=sin(a)*r
 if(i%4===0){z=308+rnd()*68;x=roadX(z)+(rnd()<.5?-1:1)*(3.8+rnd()*5.8)}
 if(abs(x)<5.4&&abs(z)<2||x>2&&x<13&&z>1&&z<7||abs(x-roadX(z))<3.47||x<1&&abs(z-(3-sin(x*.115)*2))<.91)continue
 let H=(.115+.162*rnd())*(1+.55*noise(x*6,z*6)),tone=.82+.29*sin(x*.68+z*.36)+rnd()*.1
 for(let j=0;j<4;j++){
 let X=x+.25*rnd(),Z=z+.25*rnd(),y=ground(X,Z)-.023,h=H*(.56+.64*rnd()),t=rnd()*TAU,dx=cos(t)*.013,dz=sin(t)*.013,lean=(rnd()-.5)*h
 for(let [d,k] of [[-1,0],[1,0],[.56,.62],[-1,0],[.56,.62],[-.56,.62],[-.56,.62],[.56,.62],[0,1]]){
 bladeData.push(X+d*dx+lean*k*k,y+h*k,Z+d*dz-.083*k*k);sway.push(k*k);colors.push(tone*(.115+.23*k),tone*(.19+.27*k),tone*(.033+.052*k))
 }}}
blades.setAttribute('position',new T.Float32BufferAttribute(bladeData,3));blades.setAttribute('color',new T.Float32BufferAttribute(colors,3));blades.setAttribute('bend',new T.Float32BufferAttribute(sway,1))
let bladeMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
bladeMat.onBeforeCompile=s=>{s.uniforms.windTime=breeze;s.vertexShader='attribute float bend;uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.x+=bend*(.039*sin(windTime*2.+position.x*.7+position.z*.6)+.017*sin(position.z*2.7+windTime));')}
let meadow=new T.Mesh(blades,bladeMat);scene.add(meadow)
seed=forestSeed
