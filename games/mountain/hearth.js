// Layered fire with advected noise, an ember bed and individual drifting sparks.
const flameTime={value:0}
const fireSurface=new T.ShaderMaterial({
 uniforms:{seconds:flameTime},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform float seconds;
 varying vec2 st;
 float h(vec2 p){
  vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float n(vec2 p){
  vec2 a=floor(p),d=fract(p);d=d*d*(3.-2.*d);
  return mix(mix(h(a),h(a+vec2(1.,0.)),d.x),mix(h(a+vec2(0.,1.)),h(a+1.),d.x),d.y);
 }
 void main(){
  float t=seconds,y=st.y,x=st.x-.5;
  vec2 u=vec2(x*5.,y*3.1-2.54*t);
  x+=y*(.09*sin(t*2.77+y*5.)+.235*(n(u*1.7)-.5));
  float noise=.57*n(u)+.28*n(u*2.3+vec2(0.,t))+.15*n(u*5.1);
  float heat=0.;
  for(int i=0;i<5;i++){
   float k=float(i)-2.;
   float offset=k*.153*(1.-y*.46)+.037*sin(k*6.7+y*8.-t*3.2);
   float height=.74-.105*abs(k)+.18*sin(t*4.1+k*2.33)+.065*cos(t*9.+k);
   float d=abs(x-offset)*4.55;
   heat=max(heat,height-y-d+.74*(noise-.48));
  }
  heat+=.085*sin(45.*x+4.*t+8.*noise);
  float mask=smoothstep(0.,.087,y)*(1.-smoothstep(.84,1.,y))*(1.-smoothstep(.41,.5,abs(st.x-.5)));
  float alpha=mask*smoothstep(.0,.2,heat);
  vec3 col=mix(vec3(1.,.045,.002),vec3(1.,.45,.023),smoothstep(.025,.31,heat));
  col=mix(col,vec3(1.,.975,.65),smoothstep(.25,.65,heat));
  col=mix(col,vec3(.24,.15,.93),.42*(1.-smoothstep(.025,.135,y)));
  gl_FragColor=vec4(col,alpha);
  #include <colorspace_fragment>
 }`
})
const flamePlane=new T.PlaneGeometry(1,1)
const hearths=fireLights.map((l,j)=>{
 let root=group();root.position.set(l.position.x,j?campY+.096:.346,j?campZ+3:-.54)
 if(j)root.scale.setScalar(1.95)
 const fire=group(root)
 const plane=new T.Mesh(flamePlane,fireSurface)
 plane.position.y=.328;plane.scale.set(.56,.664,1);fire.add(plane)
 let ember=glow(0xeb4520)
 for(let k=0;k<27;k++){
  S(ember,(rnd()-.5)*.41,.02+rnd()*.046,(rnd()-.5)*.117,.01+.018*rnd(),.012,.016,fire)
 }
 let spark=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffb54e,size:.0085,transparent:true,opacity:.93,depthWrite:false}))
 spark.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(42),3));spark.frustumCulled=false;fire.add(spark)
 return {root,fire,ember,plane,spark}
})
// Consolidate coals into one draw per fire.
for(let {fire} of hearths){
 const coals=fire.children.filter(o=>o.geometry===sphere)
 const merged=new T.InstancedMesh(sphere,coals[0].material,coals.length)
 coals.forEach((o,i)=>{o.updateMatrix();merged.setMatrixAt(i,o.matrix);fire.remove(o)})
 fire.add(merged)
}
for(let k=0;k<4;k++){
 let x=.23,z=-.476-k*.043
 C(k%2?0x30201a:0x572e1a,x,.345+k*.021,z,.032,.454,scene,0,k*.033,PI/2+(k-2)*.097)
}
for(let i=0;i<3;i++)B(0x282424,.23,.294+i*.045,-.414,.57,.014,.019)
for(let a of [-1,1])B(0x24201f,.23+a*.28,.39,-.435,.025,.229,.033)
flush()
function updateFire(t){
 flameTime.value=t
 hearths.forEach(({root,fire,ember,plane,spark},j)=>{
  const lit=j?p.camp:p.fire
  const pulse=.90+.088*sin(8.5*t)+.065*sin(13.2*t+.8)+.043*cos(22.7*t)
  fireLights[j].intensity=lit?(j?8:3.6)*pulse:0
  root.visible=!!lit&&cam.position.distanceToSquared(root.position)<4900
  if(!root.visible)return
  const angle=atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)
  plane.rotation.y=j?angle:clamp(angle,-.58,.58)
  ember.color.setRGB(1,.105*pulse,.009)
  const pos=spark.geometry.attributes.position
  for(let k=0;k<14;k++){
   let a=(t*(.5+.1*(k%5))+k*.613)%1
   pos.setXYZ(k,.157*sin(k*23.3)+.043*sin(a*6+k),.05+a*(.51+.18*sin(k)),.032*cos(k*16+a))
  }
  pos.needsUpdate=true
 })
}
