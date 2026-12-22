// Panoramic, illustrative night sky. Angular coordinates wrap around the horizon.
let starField=[],objects=[
 ['Moon',0,0,75,'#e8e7df'],['Jupiter',456,-118,57,'#edc098'],['Mars',852,94,34,'#de7740'],
 ['Saturn',1240,-90,41,'#dfc99c'],['Venus',1690,48,27,'#ffe3b8'],['Neptune',2060,-190,29,'#6a9bf5']]
let skySeed=504
function randSky(){skySeed=skySeed*16807%2147483647;return skySeed/2147483647}
for(let i=0;i<8200;i++){
 let x=randSky()*2500,y=i<5700?randSky()*1580-790:sin(x*.005)*150+(randSky()+randSky()-1)*175
 starField.push([x,y,randSky()**6*1.55+.36,['#d1e4ff','#fdfaff','#ffe8c7'][i%3]])}
let discs=objects.map(([name],i)=>tex((b,w)=>{
 b.translate(256,256);b.save();b.beginPath();b.arc(0,0,253,0,TAU);b.clip()
 b.fillStyle=objects[i][4];b.fillRect(-256,-256,512,512)
 if(i===1||i===3||i===5){
 for(let y=-256;y<256;y++){
 let a=.18+.12*sin(y*.078)+.07*sin(y*.266)+.052*cos(y*.41)+.055*randSky()
 b.strokeStyle='rgba('+(i===5?'27,44,139':'112,54,22')+','+a+')';b.lineWidth=1.44;b.beginPath()
 for(let x=-256;x<=256;x+=5)b.lineTo(x,y+cos(x*.038+y*.086)*1.7+(x/256)**2*11);b.stroke()}
 if(i===1)for(let j=30;j>1;j--){b.fillStyle=j%5?'#a4422533':'#fff4cb45';b.beginPath();b.ellipse(83,57,j*1.85,j,-.11,0,TAU);b.fill()}
 }else{
 for(let j=0;j<3600;j++){let x=randSky()*512-256,y=randSky()*512-256,r=1+randSky()**8*(j<85?69:12)
 b.fillStyle=j<85?'#27243117':'#3d302220';b.beginPath();b.arc(x,y,r,0,TAU);b.fill()
 b.strokeStyle='#fff9e42f';b.beginPath();b.arc(x,y,r,.1,2.6);b.stroke()}}
 let g=b.createRadialGradient(-106,-93,15,-31,-33,280)
 g.addColorStop(0,'#ffffff28');g.addColorStop(.52,'#11122a13');g.addColorStop(.92,'#030516b9');g.addColorStop(1,'#020514ff')
 b.fillStyle=g;b.fillRect(-256,-256,512,512);b.restore()
},512).image)
let scopeZoom=document.createElement('div')
scopeZoom.style.cssText='position:fixed;right:5%;top:37%;display:grid;gap:7px'
scopeZoom.innerHTML='<button aria-label="Zoom in">＋</button><button aria-label="Zoom out">−</button>'
hud.append(scopeZoom);scopeZoom.hidden=true
function zoomBy(f){if(pose?.kind==='scope'){pose.mag=clamp(pose.mag*f,.48,16);pose.dirty=true}}
scopeZoom.firstChild.onclick=()=>zoomBy(1.32);scopeZoom.lastChild.onclick=()=>zoomBy(.76)
window.addEventListener('wheel',e=>{if(!openPanel&&pose?.kind==='scope'){e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-150,150)*.0025))}},{passive:false})
let pinch=0
screen3.addEventListener('touchmove',e=>{if(e.touches.length===2&&pose?.kind==='scope'){
 let [a,b]=e.touches,d=hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 if(pinch)zoomBy(d/pinch);pinch=d
}},{passive:true})
screen3.addEventListener('touchend',()=>pinch=0)
function targetSky(n){let a=objects[n];Object.assign(pose,{planet:n,sx:a[1],sy:a[2],mag:1.4,dirty:true})}
function telescope(){
 scopeZoom.hidden=scope.hidden
 if(scope.hidden||!pose.dirty)return
 pose.dirty=false
 let b=scope.getContext('2d'),f=pose.mag,px=x=>360+(((x-pose.sx+3750)%2500)-1250)*f,py=y=>360+(y-pose.sy)*f
 b.fillStyle='#030919';b.fillRect(0,0,720,720)
 for(let [x,y,r,color] of starField){
 let u=px(x),v=py(y);if(u<0||u>720||v<0||v>720)continue
 b.fillStyle=color;b.globalAlpha=min(1,r+.17);let size=r*sqrt(f)
 if(r>1.45){b.shadowColor=color;b.shadowBlur=9}
 b.beginPath();b.arc(u,v,size,0,TAU);b.fill();b.shadowBlur=0}
 b.globalAlpha=1;let label='Star field',best=185
 objects.forEach(([name,x,y,r],i)=>{
 let u=px(x),v=py(y),R=r*f,d=hypot(u-360,v-360)
 if(d<best+R){label=name;best=-R}
 if(d>510+2*R)return
 b.save();b.translate(u,v);b.rotate(-.21)
 function ring(a){for(let j=0;j<7;j++){b.beginPath();b.strokeStyle=j===4?'#897353':'#ead8adee';b.lineWidth=.05*R;b.ellipse(0,0,R*(1.52+.06*j),R*(.39+.014*j),0,a,a+PI);b.stroke()}}
 if(i===3)ring(PI)
 b.drawImage(discs[i],-R,-R,2*R,2*R);if(i===3)ring(0)
 b.restore()})
 b.strokeStyle='#fff7';b.lineWidth=1;b.beginPath();b.arc(360,360,318,0,TAU);b.stroke()
 b.fillStyle='white';b.font='22px Arial';b.textAlign='center';b.fillText(label+'   ·   '+f.toFixed(1)+'×',360,118)
}
