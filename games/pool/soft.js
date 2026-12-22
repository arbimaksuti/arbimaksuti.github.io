function software(){
let el=document.createElement('canvas'),ctx=el.getContext('2d'),W,H,data,pixels,depth,faces=[],last=''
function resize(w,h){let f=Math.min(1,850/w,640/h);el.width=W=Math.floor(w*f);el.height=H=Math.floor(h*f);el.style.width=w+'px';el.style.height=h+'px';data=ctx.createImageData(W,H);pixels=new Uint32Array(data.data.buffer);depth=new Float32Array(W*H);last=''}
function color(k,f){return (255<<24)|((k>>16)*f|0)|((((k>>8)&255)*f|0)<<8)|(((k&255)*f|0)<<16)}
function add(g,m,k,water=false){
let a=g.attributes.position,idx=g.index,pts=[]
for(let i=0;i<a.count;i++)pts.push(new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(m))
for(let i=0;i<(idx?idx.count:a.count);i+=3){
let [p,q,r]=[0,1,2].map(j=>pts[idx?idx.getX(i+j):i+j]),n=q.clone().sub(p).cross(r.clone().sub(p)).normalize()
faces.push([[p,q,r],color(k,.81+.18*n.y-.09*n.x),water])}}
function build(){
let mat=new T.Matrix4()
blocks.forEach((b,i)=>{mesh.getMatrixAt(i,mat);add(cube,mat,b[6])})
s.children.forEach(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent){o.updateMatrix();let w=o.material.uniforms?.tint;add(o.geometry,o.matrix,w?w.value.getHex():o.material.map?(o.position.y===0?0xe7e4da:0x143f49):o.material.color.getHex(),!!w)}})}
function render(s,c){
if(!faces.length)build()
let key=[px,pz,yaw,pitch,W,H,Math.floor(time.value*8)].join()
if(key===last)return;last=key
pixels.fill(0xfff7e9bc);depth.fill(0);c.updateMatrixWorld()
let e=c.matrixWorldInverse.elements,F=H*.688
function cam(p){let {x,y,z}=p;return [x*e[0]+y*e[4]+z*e[8]+e[12],x*e[1]+y*e[5]+z*e[9]+e[13],-(x*e[2]+y*e[6]+z*e[10]+e[14])]}
for(let [pts,col,wet] of faces){
let vs=pts.map(cam),ps=[],prev=vs[2]
for(let v of vs){if((v[2]>.05)!=(prev[2]>.05)){let t=(.05-v[2])/(prev[2]-v[2]);ps.push([v[0]+t*(prev[0]-v[0]),v[1]+t*(prev[1]-v[1]),.05])}if(v[2]>.05)ps.push(v);prev=v}
if(ps.length<3)continue
let top=H,bot=0,left=W,right=0
for(let p of ps){p[2]=1/p[2];p[0]=W/2+F*p[0]*p[2];p[1]=H/2-F*p[1]*p[2];top=Math.min(top,p[1]);bot=Math.max(bot,p[1]);left=Math.min(left,p[0]);right=Math.max(right,p[0])}
if(right<0||left>=W)continue
for(let y=Math.max(0,Math.ceil(top));y<Math.min(H,bot);y++){
let l=Infinity,r=-Infinity,a,b,u=ps[ps.length-1]
for(let v of ps){if((u[1]>y)!=(v[1]>y)){let t=(y-u[1])/(v[1]-u[1]),x=u[0]+t*(v[0]-u[0]),d=u[2]+t*(v[2]-u[2]);if(x<l){l=x;a=d}if(x>r){r=x;b=d}}u=v}
let step=(b-a)/(r-l),x=Math.max(0,Math.ceil(l)),d=a+(x-l)*step,stop=Math.min(W,r)
for(let i=y*W+x;x<stop;x++,i++,d+=step)if(d>depth[i]){depth[i]=d;pixels[i]=wet?col+0x010101*Math.floor(17+13*Math.sin(.062*x+Math.sin(y*.35+time.value)*3+time.value)+4*Math.sin(y*2+x*.2)):col}
}}
ctx.putImageData(data,0,0)}
return {domElement:el,setSize:resize,setPixelRatio(){},render}}
