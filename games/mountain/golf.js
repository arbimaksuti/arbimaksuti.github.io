// Cross sections in metres, front toward -Z.
const car=group(),brake=glow(0x941817),head=glow(0xc9d6df),beams=[],wheels=[]
const reflection=tex((b,w,h)=>{
 let g=b.createLinearGradient(0,0,0,h)
 for(let [y,c] of [[0,'#12151a'],[.35,'#414638'],[.48,'#202a27'],[.5,'#fafcff'],[.63,'#91b1cf'],[1,'#ececf5']])g.addColorStop(y,c)
 b.fillStyle=g;b.fillRect(0,0,w,h)
 for(let i=0;i<120;i++){b.fillStyle='#23332d';b.fillRect(rnd()*w,.48*h,4+rnd()*7,5+rnd()*38)}
 for(let i=0;i<6;i++){b.fillStyle='#fff';b.fillRect(i*w/6,.58*h,w*.08,.19*h)}
},512,256)
reflection.mapping=T.EquirectangularReflectionMapping
const paint=(color,metalness,roughness,envMapIntensity=1)=>new T.MeshStandardMaterial({color,metalness,roughness,envMap:reflection,envMapIntensity,side:T.DoubleSide})
let bodyMetal=paint(0x575a5d,.74,.21,1.36),chrome=paint(0xcbd0cf,.92,.17,1.56),rubber=mat(0x191b1e),trim=paint(0x101217,.35,.32,.6),glassCar=paint(0x19222c,.69,.13,.74)
glassCar.transparent=true;glassCar.opacity=.81;glassCar.depthWrite=false
let frontGlass=glassCar.clone();frontGlass.opacity=.22
function sheet(rows,m,parent=car){
 let g=new T.BufferGeometry,ids=[],w=rows[0].length
 rows.forEach((r,i)=>r.forEach((q,j)=>{let k=i*w+j;if(i*j)ids.push(k-w-1,k-w,k,k-w-1,k,k-1)}))
 g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));g.setIndex(ids);g.computeVertexNormals()
 let o=new T.Mesh(g,m);parent.add(o);o.castShadow=!m.transparent;o.receiveShadow=true;return o
}
function cable(points,r,m,parent=car){
 let curve=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
 let o=new T.Mesh(new T.TubeGeometry(curve,points.length*3,r,6,false),m);parent.add(o);return o
}
function strip(a,b,r,m,parent=car){
 let v=new V(...a),t=new V(...b),l=v.distanceTo(t);v.lerp(t,.5)
 let q=C(m,v.x,v.y,v.z,r,l,parent)
 q.quaternion.setFromUnitVectors(new V(0,1,0),new V(...b).sub(new V(...a)).normalize());return q
}
let wheelZ=[-1.302,1.332]
const profile=[[-2.134,.51,.738],[-2.108,.698,.783],[-2.055,.787,.808],[-1.91,.842,.836],[-1.65,.89,.889],[-1.31,.91,.946],[-1.02,.897,.985],[-.72,.887,.99],[-.2,.883,1.009],[.45,.888,1.036],[1,.905,1.068],[1.45,.914,1.091],[1.8,.89,1.09],[2,.86,1.04],[2.105,.756,1.02],[2.125,.60,1.01]]
function section(z){let i=profile.findIndex(q=>q[0]>=z);if(i<=0)return profile[i===0?0:profile.length-1].slice(1);let a=profile[i-1],b=profile[i],f=(z-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],f),mix(a[2],b[2],f)]}
let sections=Array.from({length:181},(_,i)=>mix(-2.134,2.125,i/180))
for(let s of [-1,1]){
 const side=sections.map(z=>{
 let [w,h]=section(z),dz=min(...wheelZ.map(t=>abs(z-t))),bottom=dz<.382?.332+sqrt(.382**2-dz*dz):.193+.08*sm(1.67,2.1,abs(z))
 let row=[[w-.042,bottom],[w-.011,bottom+.025],[w,bottom+.063],[w-.009,mix(bottom,h,.58)],[w+.003,h-.113],[w+.008,h-.089],[w,h-.052],[w-.031,h-.015],[w-.076,h]]
 return row.map(([x,y])=>[x*s,y,z])})
 sheet(side,bodyMetal)
 for(let t of wheelZ)cable(Array.from({length:31},(_,i)=>{let a=PI*i/30,z=t+.383*cos(a);return [s*(section(z)[0]-.012),.334+.383*sin(a),z]}),.015,bodyMetal)
 for(let z of [-.813,.235,1.05]){
 let [w,h]=section(z);cable([[s*(w-.03),h,z],[s*(w+.01),h-.09,z],[s*w,.809,z],[s*(w-.004),.68,min(.9,z-.018)],[s*(w-.002),.27,min(.81,z-.035)]],.005,trim)}
 for(let z of [.032,.829]){S(trim,.89*s,.887,z,.014,.035,.116,car);S(bodyMetal,.91*s,.893,z,.017,.023,.094,car)}
 B(trim,.882*s,.211,0,.036,.065,1.832,car)
 cable([[s*.84,.235,-.903],[s*.891,.238,0],[s*.852,.23,.93]],.013,chrome)
 const belt=[[s*.813,.976,-.951],[s*.843,1.01,-.36],[s*.847,1.036,.29],[s*.845,1.065,.92],[s*.816,1.077,1.61]],top=[[s*.72,1.33,-.365],[s*.715,1.399,-.17],[s*.708,1.43,.31],[s*.706,1.434,.941],[s*.733,1.39,1.513]]
 sheet([belt,top],glassCar);cable(belt,.016,chrome);cable(top,.038,bodyMetal)
 strip(top[0],belt[0],.044,bodyMetal)
 strip(top[2],belt[2],.057,trim);strip(top[4],belt[4],.032,trim)
 sheet([[top[4],[.682*s,1.44,1.758],[.682*s,1.419,1.824]],[belt[4],[.821*s,1.079,1.818],[.774*s,1.02,2.096]]],bodyMetal)
 strip([.821*s,1.084,-.746],[1.014*s,1.134,-.731],.031,trim)
 S(bodyMetal,1.032*s,1.171,-.74,.138,.074,.096,car);S(chrome,1.032*s,1.17,-.66,.116,.053,.017,car)
 for(let z of wheelZ){
 let hub=group(car);hub.position.set(.83*s,.335,z);wheels.push(hub)
 shape(new T.TorusGeometry(.267,.071,14,48),rubber,0,0,0,1,1,1.42,hub,0,PI/2)
 C(trim,0,0,0,.289,.182,hub,0,0,PI/2);C(chrome,s*.096,0,0,.227,.009,hub,0,0,PI/2)
 C(trim,s*.106,0,0,.207,.008,hub,0,0,PI/2);C(chrome,s*.124,0,0,.065,.027,hub,0,0,PI/2)
 for(let j=0;j<10;j++){let a=j*PI/5;B(chrome,s*.119,.132*cos(a),.132*sin(a),.025,.172,.039,hub,a)}
 C(trim,s*.141,0,0,.035,.01,hub,0,0,PI/2)
 }
}
function panelCar(rows,m){
 sheet(rows.map(([z,w,h,lift])=>Array.from({length:17},(_,i)=>{let a=i/8-1;return [w*a,h+lift*(1-a*a),z]})),m)
}
panelCar(sections.filter(z=>z<-.9).map(z=>{let [w,h]=section(z);return [z,w-.074,h,.029]}),bodyMetal)
panelCar([[-.96,.824,.965,.031],[-.6,.77,1.19,.052],[-.36,.726,1.335,.055],[-.17,.71,1.403,.055]],frontGlass)
panelCar([[-.34,.73,1.35,.059],[-.19,.717,1.41,.06],[.13,.72,1.458,.061],[.84,.72,1.466,.054],[1.52,.734,1.446,.049],[1.78,.73,1.428,.03],[1.865,.694,1.398,.024]],bodyMetal)
panelCar([[1.781,.678,1.413,.02],[2.028,.718,1.119,.018],[2.108,.733,1.012,.02]],glassCar)
for(let rear of [false,true]){
 let s=rear?1:-1
 sheet([[.23,.67,2.026],[.295,.764,2.095],[.44,.807,2.108],[.55,.816,2.101],[.69,.797,2.117],[.78,.754,2.099],[rear?1.018:.81,rear?.763:.64,2.079]].map(([y,w,z])=>Array.from({length:23},(_,i)=>{let t=i/11-1;return [w*t,y,s*(z+.026-.158*t*t)]})),bodyMetal)
}
for(let s of [-1,1]){
 let points=[[.364,.736,-2.168],[.65,.762,-2.125],[.798,.778,-2.05],[.856,.854,-1.73]]
 let high=points.map(([x,y,z],i)=>[s*x,y,z]),low=[[s*.388,.564,-2.167],[s*.635,.584,-2.135],[s*.788,.61,-2.066],[s*.85,.786,-1.738]]
 sheet([high,low],trim);cable(high,.012,chrome);cable(low,.009,chrome)
 for(let j of [.482,.66]){
 let z=j<.5?-2.158:-2.131
 S(chrome,j*s,.653,z,.081,.056,.026,car);S(trim,j*s,.655,z-.021,.062,.043,.021,car);S(head,j*s,.656,z-.038,.041,.036,.012,car)}
 cable([[.415*s,.67,-2.176],[.435*s,.604,-2.180],[.568*s,.604,-2.162],[.59*s,.69,-2.161]],.009,head)
 cable([[.491*s,.81,-2.084],[.549*s,.864,-1.82],[.612*s,.916,-1.56],[.712*s,.999,-1.01]],.009,chrome)
 S(brake,s*.583,.824,2.082,.222,.087,.067,car,0,s*.29)
 S(trim,s*.651,.332,-2.08,.151,.075,.058,car,0,-s*.22)
 for(let i=0;i<3;i++)strip([s*.54,.295+.037*i,-2.163],[s*.765,.295+.037*i,-2.135],.007,chrome)
 let l=new T.SpotLight(0xfff4de,0,48,.46,.55,1.35);l.position.set(.61*s,.81,-2.182);l.target.position.set(s*2,-1,-18);car.add(l,l.target);beams.push(l)
}
for(let [y,w,h] of [[.655,.784,.168],[.353,.98,.191]]){
 B(trim,0,y,-2.144,w,h,.03,car)
 for(let j of [-1,0,1])B(j===1?chrome:bodyMetal,0,y+j*.057,-2.165,w,.012,.01,car)}
C(chrome,0,.656,-2.194,.102,.039,car,PI/2);C(trim,0,.656,-2.216,.086,.015,car,PI/2)
for(let s of [-1,1]){
 strip([s*.041,.722,-2.226],[0,.643,-2.226],.009,chrome)
 strip([s*.08,.696,-2.226],[s*.036,.6,-2.226],.008,chrome)
 strip([s*.036,.6,-2.226],[0,.643,-2.226],.008,chrome)}
sign('AM  •  07',0,.485,-2.177,.522,.118,car,PI,'#ebebdf','#151819')
sign('AM  •  07',0,.62,2.168,.522,.118,car,0,'#ebebdf','#151819')
B(trim,0,.85,-.735,1.59,.267,.55,car)
for(let s of [-1,1]){
 S(trim,s*.411,.842,.431,.337,.395,.136,car,-.17)
 S(trim,s*.411,1.249,.524,.181,.145,.098,car)}
shape(new T.TorusGeometry(.166,.021,8,28),trim,-.37,1.072,-.586,1,1,1,car,-.44)
B(trim,-.37,1.045,-.586,.32,.047,.06,car);S(trim,-.37,1.047,-.586,.071,.063,.04,car)
const aoTex=tex((b,w)=>{let g=b.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'#000e');g.addColorStop(.56,'#000a');g.addColorStop(1,'#0000');b.fillStyle=g;b.fillRect(0,0,w,w)},128)
const aoMat=new T.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false})
shape(new T.PlaneGeometry,aoMat,0,.012,0,3.66,6.21,1,car,-PI/2)
// Keep the parked car inexpensive to draw. Merge rigid parts by material.
function rigidParts(root){
 const byMaterial=new Map()
 for(let part of root.children.slice()){
 if(!part.isMesh||part.material.transparent||part.material.map)continue
 part.updateMatrix()
 let geo=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()
 geo.applyMatrix4(part.matrix)
 if(!byMaterial.has(part.material))byMaterial.set(part.material,[])
 byMaterial.get(part.material).push(geo);root.remove(part)
 }
 for(let [m,parts] of byMaterial){
 let g=new T.BufferGeometry
 for(let key of ['position','normal']){
 let arrays=parts.map(part=>part.attributes[key].array)
 let out=new Float32Array(arrays.reduce((s,a)=>s+a.length,0)),n=0
 for(let a of arrays){out.set(a,n);n+=a.length}
 g.setAttribute(key,new T.BufferAttribute(out,3))}
 let merged=new T.Mesh(g,m);merged.castShadow=merged.receiveShadow=true;root.add(merged)
 }}
for(let wheel of wheels)rigidParts(wheel)
rigidParts(car)
