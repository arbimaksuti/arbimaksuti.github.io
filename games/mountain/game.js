const KEY='vikendica-v1',seasons=['Spring','Summer','Autumn','Winter'],skies=['Clear','Cloudy','Rain','Fog','Snow']
let fresh=()=>({x:-8.6,y:0,z:9,yaw:.76,pitch:-.06,hour:18.5,season:1,weather:0,dayLock:false,seasonLock:false,weatherLock:false,lights:[false,false,false,false,false],fire:true,camp:false,water:false,radio:false,bed:false,chute:false,car:{x:6.3,z:4,yaw:-1.55},boat:{x:-232,z:93,yaw:0},sled:{x:1.55,z:1.9,yaw:PI/2},lamps:false,elapsed:0})
let state=fresh(),p=state,mode='walk',openPanel=true,begun=false,ouch=false,touch=matchMedia('(pointer:coarse)').matches
let stepSign=0,speed=0,vy=0,keys={},jx=0,jy=0,sprint=false,flash=false,hidden=false,third=true,act=null,toastTime=0,pose=null,fridgeOpen=false,tea=false,dive=false,carry=false,lockExit=false,stairsTimer=0,slow=0,muted=false,volume=.48
const panel=$('panel'),overlay=$('overlay'),hud=$('hud'),pad=$('pad'),radar=$('radar')
const places=[['Cabin',-4,5],['Cliff',-103,0],['Pier',-235,93],['Village',villageX,373],['Camp',campX+2,campZ+3],['Car',6,4]]
let saved=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}}
function save(){if(!begun||ouch||mode==='fly'||mode==='glide'||mode==='fall')return
 try{localStorage.setItem(KEY,JSON.stringify({...p,bed:false,...(mode==='walk'?{}:{x:p.x+2.5,z:p.z+2.5,y:max(-89,ground(p.x+2.5,p.z+2.5))})}))}catch{}}
setInterval(save,12000);onpagehide=save
function tip(s,t=3){$('note').textContent=s;toastTime=t}
function btn(s,action,c=''){return '<button class="'+c+'" onclick="'+action+'">'+s+'</button>'}
function show(html,intro=false){
 openPanel=true;keys={};jx=jy=0;pad.firstChild.style.transform='';sprint=false
 hud.hidden=true;overlay.hidden=false;panel.className=intro?'intro':'';panel.innerHTML=html;panel.scrollTop=0
 if(document.pointerLockElement)document.exitPointerLock()
}
function menu(){if(ouch)return;
 show('<small>Alpine exploration</small><h1>Vikendica<br>Malore</h1><p>Designed by Arbi Maksuti</p><div class=row>'+ (begun?btn('Resume','play()','primary'):saved()?btn('Continue','startGame(true)','primary'):'')+btn('New Game','startGame(false)',begun||saved()?'':'primary')+'</div><div class=row>'+btn('Settings','settings()')+btn('Controls','controls()')+(begun?btn('Time & seasons','weatherPanel()')+btn('Map','atlas()')+btn(mode==='fly'?'Stop flying':'Flying mode','fly()')+btn('Save & resume','save();play()'):'')+'</div><a href="../../index.html#games">← Back to website</a>',true)
}
function back(){return '<div class=row>'+btn('Menu','menu()')+(begun?btn('Resume','play()','primary'):'')+'</div>'}
const levels=['Low','Medium','High','Ultra']
let autoGraphics=true,scaleFactor=1,frameCount=0,measureTime=0,fastWindows=0,freezeAdapt=1.5
const hardwareLevel=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||8)<4?0:1
quality=hardwareLevel
function setGraphics(v){
 autoGraphics=v==='auto';quality=autoGraphics?hardwareLevel:+v
 scaleFactor=1;resetSamples();resizeGame()
}
function resetSamples(){frameCount=0;measureTime=0;fastWindows=0;freezeAdapt=1.5}
function autoTune(seconds){
 if(!autoGraphics||openPanel||document.hidden||pose?.kind==='scope'||seconds<=0||seconds>1)return
 if(freezeAdapt>0){freezeAdapt-=seconds;return}
 frameCount++;measureTime+=seconds
 if(measureTime<2.5)return
 const fps=frameCount/measureTime
 frameCount=0;measureTime=0
 // Downgrade quickly and require sustained headroom before raising detail.
 if(fps<38){
  fastWindows=0
  if(quality>0){quality--;scaleFactor=1}
  else if(scaleFactor>.68)scaleFactor=max(.68,scaleFactor-.16)
  else return
 }else if(fps>56){
  if(++fastWindows<5)return
  fastWindows=0
  if(scaleFactor<1)scaleFactor=min(1,scaleFactor+.16)
  else if(quality<3)quality++
  else return
 }else{fastWindows=0;return}
 freezeAdapt=2;resizeGame()
}
function settings(){show('<h2>Settings</h2><label>Graphics<select onchange="setGraphics(this.value)"><option value="auto" '+(autoGraphics?'selected':'')+'>Auto · '+levels[quality]+'</option>'+levels.map((s,i)=>'<option value="'+i+'" '+(!autoGraphics&&i===quality?'selected':'')+'>'+s+'</option>').join('')+'</select></label><p>Auto adjusts detail and resolution as you play.</p><label>Ambient sound<input type=range min=0 max=1 step=.01 value="'+volume+'" oninput="volume=+this.value"></label>'+ (document.fullscreenEnabled?btn('Fullscreen','document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()'):'')+back())}
function controls(){show('<h2>Controls</h2><p>WASD · Move or drive<br>Mouse · Look around &nbsp; Shift · Run<br>Space · Jump, open parachute or surface<br>I · Interact &nbsp; Tab · Next action<br>X · Leave scene &nbsp; E · Flashlight<br>H · Map &nbsp; F · Hide interface<br>K · Car camera &nbsp; L · Headlights<br>Esc · Menu &nbsp; T · Time & seasons<br>Telescope · Mouse to aim, wheel or pinch to zoom, I for next planet<br>Q · Dive &nbsp; R · Reset to cabin</p><p>On stairs, face along the steps and press Jump once per step. In flight, look up or down and move forward. Use the map to return.</p><p>Mobile: left joystick to move, swipe on the right to look. Tap the action prompt. A three-finger tap restores the interface.</p>'+back())}
function weatherPanel(){
 const line=(title,arr,key,flag,values)=>'<p>'+title+' · '+(p[flag]?'Fixed':'Automatic')+'</p><div class=row>'+arr.map((s,i)=>btn(s,'choose(\''+key+'\','+(values?values[i]:i)+',\''+flag+'\')',floor(p[key])===(values?values[i]:i)?'on':'')).join('')+btn('Auto','p.'+flag+'=false;weatherPanel()')+'</div>'
 show('<h2>Mountain skies</h2>'+line('Time', ['Morning','Afternoon','Sunset','Night'],'hour','dayLock',[8,14,18.6,0])+line('Season',seasons,'season','seasonLock')+line('Weather',skies,'weather','weatherLock')+back())
}
function choose(k,v,f){p[k]=v;p[f]=true;if(k==='season'&&!p.weatherLock)p.weather=v===3?4:0;weatherPanel()}
function resetModes(){if(pose?.kind==='bed')p.bed=false;mode='walk';pose=null;fridgeOpen=false;tea=false;carry=false;dive=false;vy=speed=0;stairsTimer=0;hidden=false;flash=false}
function startGame(load){resetModes();state=p=load?saved():fresh();for(let d of doors)d.open=false;begun=true;play();tip(touch?'Swipe to look · Tap the map':'I to interact · H map · T seasons · Esc menu',5)}
function requestLook(){
 if(document.pointerLockElement||touch||!screen3.requestPointerLock)return
 try{screen3.requestPointerLock()?.catch(()=>{})}catch{}
}
function play(){prev=0;resetSamples();hidden=false;openPanel=false;overlay.hidden=true;hud.hidden=false;document.body.classList.toggle('touch',touch);audioStart()
 requestLook()
}
function fly(){if(mode==='fly'){
 let y=ground(p.x,p.z)
 if(blocked(p.x,p.z,y)||y<lakeY)travel(0)
 else{resetModes();p.y=base(p.x,p.z);play()}}else{resetModes();mode='fly';p.y+=.65;play();tip('Fly · Look up or down and move forward')}}
function travel(i){let [,x,z]=places[i];if(i===5){x=p.car.x+2;z=p.car.z+2}
 resetModes();Object.assign(p,{x,z,y:max(-89,ground(x,z)),yaw:i===0?.68:i===1?-PI/2:i===3?PI:0,pitch:-.1})
 if(i===2)p.y=-87.5;play()}
function crash(){if(ouch)return;ouch=true;show('<h2>Back to the cabin?</h2>'+btn('Respawn','respawn()','primary'));overlay.style.background='#050909';panel.style.opacity=0;setTimeout(()=>panel.style.opacity=1,650)}
function respawn(){ouch=false;overlay.style.background='';if(mode==='car'||lake(p.car.x,p.car.z)<108)Object.assign(p.car,fresh().car);travel(0)}
let mapCache=document.createElement('canvas');mapCache.width=mapCache.height=500
let mc=mapCache.getContext('2d')
for(let j=0;j<500;j+=2)for(let i=0;i<500;i+=2){let x=(i-250)*4,z=(j-250)*4,h=ground(x,z);mc.fillStyle=h<-88?'#56869b':'hsl(95,16%,'+(clamp(37+h*.085+(ground(x+3,z)-h)*1.5,20,82))+'%)';mc.fillRect(i,j,2,2)}
function mapDraw(el,big){
 let b=el.getContext('2d'),w=el.width,k=big?w/1040:w/280,ox=w/2-(big?0:p.x*k),oz=w/2-(big?0:p.z*k)
 b.drawImage(mapCache,ox-1000*k,oz-1000*k,2000*k,2000*k)
 for(let pts of routes){b.strokeStyle='#e3ddbf';b.lineWidth=2;b.beginPath();for(let [x,z] of pts)b.lineTo(ox+x*k,oz+z*k);b.stroke()}
 places[5][1]=p.car.x;places[5][2]=p.car.z
 places.forEach(([s,x,z],i)=>{let a=ox+x*k,d=oz+z*k;b.fillStyle=i===5?'#fad061':'white';b.beginPath();b.arc(a,d,5,0,TAU);b.fill()
 if(big){b.font='bold 19px Arial';b.fillText(s,a+8,d+(i===5?23:i===4?-13:-6))}})
 b.save();b.translate(ox+p.x*k,oz+p.z*k);b.rotate(p.yaw);b.fillStyle='#ff7141';b.beginPath();b.moveTo(0,-12);b.lineTo(9,10);b.lineTo(0,6);b.lineTo(-9,10);b.fill();b.restore()
}
function atlas(){show('<h2>Fast travel</h2><canvas id=atlas width=560 height=560></canvas><div class=row>'+places.map(([s],i)=>btn(s,'travel('+i+')')).join('')+'</div>'+back());mapDraw($('atlas'),true)}
let ctx,sound={},windNoise
function audioStart(){
 try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)()
 let buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 for(let [n,f] of Object.entries({wind:440,rain:4300,fire:1170,water:2400,engine:66,radio:740,steps:264})){
 let o=n==='engine'?ctx.createOscillator():ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter()
 if(n==='engine')o.type='triangle';else{o.buffer=buf;o.loop=true}filter.type='lowpass';filter.frequency.value=f;g.gain.value=0;o.connect(filter).connect(g).connect(ctx.destination);o.start();sound[n]={o,g}}
 }ctx.resume()}catch{}}
function audioUpdate(inside,wet,moving){
 if(!ctx)return
 function set(n,v){sound[n].g.gain.setTargetAtTime(openPanel?0:v*volume,ctx.currentTime,.06)}
 set('wind',(inside?.033:.23)*(1+.32*sin(clock*.62))+(mode==='glide'?.48:0))
 set('rain',wet*(inside?.05:.19));set('fire',(p.fire?.29/(1+dist(.2,-.55)**2):0)+(p.camp?.6/(1+dist(campX,campZ+3)**2):0))
 set('water',(p.water?.21/(1+dist(2.5,-.25)**2):0)+.41/(1+dist(-333,0)/13)+(swimming()?.14:0))
 set('radio',p.radio?.16/(1+dist(1.7,-.84)**2):0)
 set('engine',mode==='car'?.22:0);sound.engine.o.frequency.value=52+abs(speed)*4
 set('steps',moving&&mode==='walk'&&abs(vy)<.1?.31*max(0,sin(clock*(sprint?17:11)))**9:0)}
function pop(f=196){if(!ctx)return;let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.value=volume*.15;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.2)}
const dist=(x,z)=>hypot(x-p.x,z-p.z)
let stairs=(x,z)=>x>.65&&x<2.33&&z>.49&&z<1.14
function base(x,z){
 if(abs(x+235)<1.51&&z>90&&z<125)return max(-87.5,ground(x,z))
 if(abs(x-cafeX)<5&&abs(z-cafeZ)<4)return cafeY+.1
 if(p.y>2.12&&x>=-4.75&&x<=4.35&&abs(z)<1.25&&!stairs(x,z))return A
 if(stairs(x,z))return clamp(floor((x-.785)/.25)+1,0,6)*A/6
 return ground(x,z)}
function swimming(){return mode==='walk'&&p.y<=-88.4&&ground(p.x,p.z)<lakeY-.8}
function blocked(x,z,y,rad=.145){
 if(abs(x)>970||abs(z)>970)return true
 for(let o of barriers)if(y<o.high-.03&&y+1.69>o.low&&abs(x-o.x)<o.w+rad&&abs(z-o.z)<o.d+rad&&o.when())return true
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 let t=trunks.get((floor(x/10)+i)+','+(floor(z/10)+j))
 if(t&&t.some(([a,b,r])=>hypot(x-a,z-b)<r+rad))return true}
 return false}
function near(x,y,z){return hypot(dist(x,z),p.y+1.1-y)}
let choiceIndex=0,choices=[],choiceKey=''
let nextChoice=document.createElement('button')
nextChoice.textContent='Next · Tab'
nextChoice.style.cssText='position:fixed;left:50%;bottom:6%;transform:translateX(-50%);padding:6px 10px;font-size:12px'
nextChoice.onclick=()=>{choiceIndex++;interact()}
hud.appendChild(nextChoice)
let shakeAt=null,shakeStart=-100
function scenePose(kind,x,y,z,yaw,pitch){pose={kind,x,y,z,yaw,pitch,since:clock};tea=kind==='tea'}
function leavePose(){if(pose?.kind==='bed')p.bed=false;pose=null;tea=false;fridgeOpen=false}
function interact(){
 act=null;let best=Infinity;choices=[]
 function option(s,fn,d=0){choices.push({s,fn,d});if(d<best){act={s,fn};best=d}}
 if(pose){
  if(pose.kind==='fridge')option('Drink Golden Eagle',()=>{pose.kind='drink';pose.since=clock})
  else if(pose.kind==='drink')option('Close fridge',leavePose)
  else if(pose.kind==='scope')option('Next planet',()=>targetSky((pose.planet+1)%objects.length))
  else option('Get up',leavePose)
 }else if(mode==='fly')option('Exit flight',fly)
 else if(['car','boat','sled'].includes(mode))option('Exit '+mode,exitVehicle)
 else if(mode==='fall')option('Open parachute',deploy)
 else if(mode==='walk'){
 function offer(x,y,z,s,fn,r=1.5){let d=near(x,y,z),f=((x-p.x)*sin(p.yaw)-(z-p.z)*cos(p.yaw))/max(.1,dist(x,z))
 if(d<r&&(f>-.08||d<.42)){
 let aim=atan2(y-p.y-1.59,dist(x,z))
 option(s,fn,d+.92*(1-f)+.51*abs(aim-p.pitch))
 }}
 for(let d of doors)offer(d.x,d.y,d.z,(d.open?'Close ':'Open ')+d.name,()=>d.open=!d.open,1.46)
 for(let [i,[x,y,z]] of switchPos.entries())offer(x,y,z,(p.lights[i]?'Turn off ':'Turn on ')+['living light','kitchen light','bedroom light','bath light','terrace lamp'][i],()=>p.lights[i]=!p.lights[i],.81)
 offer(.23,.87,-.54,p.fire?'Extinguish fire':'Light fire',()=>p.fire=!p.fire)
 offer(-1.59,.62,.55,'Unfold sofa & relax',()=>{p.bed=true;scenePose('bed',-1.58,.85,.47,PI,1.37)})
 offer(2.28,1.21,-.86,'Open fridge',()=>{fridgeOpen=true;scenePose('fridge',1.23,1.41,-.715,1.45,-.23)})
 offer(2.48,.75,-.18,p.water?'Turn off tap':'Run water',()=>p.water=!p.water)
 offer(1.75,1.67,-.82,p.radio?'Radio off':'Radio · Ocean waves',()=>p.radio=!p.radio,.666)
 seats.forEach(([x,z,tx,tz],i)=>offer(x,3.15,z,i?'Sit · Tea':'Sit · Coffee',()=>{cup.position.set(tx,A+.77,tz);scenePose('tea',x,3.69,z,atan2(tx-x,z-tz),-.52)}))
 offer(scopeX,A+1.35,-.63,'Telescope',()=>{scenePose('scope',0,0,0,0,0);targetSky(0)})
 offer(cafeX-3,cafeY+1,cafeZ-1.3,'Sit · Coffee',()=>{cup.position.set(cafeX-3,cafeY+.87,cafeZ);scenePose('tea',cafeX-3,cafeY+1.31,cafeZ-1.3,PI,-.31)},2)
 offer(campX,campY+.57,campZ+3,p.camp?'Put out campfire':'Light campfire',()=>p.camp=!p.camp,2.4)
 if(p.chute&&p.x< -104&&p.x> -132&&abs(p.z)<20)option('Jump from cliff',jump);if(!p.chute)offer(-106,1.4,0,'Take parachute',()=>{p.chute=true;tip('Jump, then press Jump again to deploy',6)},3)
 for(let k of ['car','boat','sled']){if(k==='sled'&&season!==3)continue;let v=p[k]
 if(dist(v.x,v.z)<(k==='car'?3.2:k==='sled'?1.18:5.7))option(({car:'Enter Golf 7',boat:'Take boat',sled:'Ride sled'})[k],()=>{mode=k;p.yaw=v.yaw;p.pitch=-.14;speed=0;third=k!=='car';tip(k==='car'?'K camera · L headlights · I exit':'Move forward to ride')},dist(v.x,v.z)*.5)}
 for(let [x,y,z] of nearTrees)offer(x,y+1,z,['Release petals','Stir the breeze','Shake leaves','Shake snow'][season],()=>{shakeAt=[x,y,z];shakeStart=clock;burst.material.color.set([0xffc8e3,0xb1ce69,0xeb8829,0xffffff][season])},3)
 }
 if(mode==='walk'&&!pose&&p.z>.28&&p.z<1.14&&p.x>.2&&p.x<2.62&&abs(sin(p.yaw))>.36&&(p.y<2.48&&sin(p.yaw)>0||p.y>.35&&sin(p.yaw)<0)&&!act)option('Jump · Stairs',jump)
 choices.sort((a,b)=>a.d-b.d)
 let ck=choices.map(a=>a.s).sort().join('/')
 if(ck!==choiceKey){choiceKey=ck;choiceIndex=0}
 nextChoice.hidden=choices.length<2
 if(choices.length){act=choices[choiceIndex%choices.length];nextChoice.textContent=touch?'Next action':'Tab · Next action'}
 $('use').hidden=!act;$('use').textContent=act?(touch?'':'I  ·  ')+act.s:''
 $('camBtn').hidden=!pose&&mode!=='car'&&!swimming()
 $('camBtn').textContent=pose?'Exit ×':swimming()?'Dive':'Camera'
 $('beam').hidden=mode!=='car'
 $('jump').textContent=mode==='fall'?'Open':swimming()?'Surface':'Jump'
 $('jump').hidden=!!pose||!['walk','fall'].includes(mode)
 $('run').hidden=!!pose||mode!=='walk'
}
function action(){interact();if(act&&!openPanel){pop();act.fn();interact()}}
function exitVehicle(){if(mode==='boat'&&dist(-231,95)<7){mode='walk';p.x=-235;p.z=95;p.y=-87.5;speed=vy=0;return}let v=p[mode];for(let a of [1,-1,2,-2]){let x=v.x+cos(v.yaw)*a*1.8,z=v.z+sin(v.yaw)*a*1.8;if(!blocked(x,z,ground(x,z))){p.x=x;p.z=z;p.y=max(-89,base(x,z));break}}mode='walk';speed=vy=0;p.pitch=-.1}
function deploy(){if(mode==='fall'){mode='glide';vy=-3.55;tip('Steer toward the lake')}}
function jump(){
 if(openPanel||pose)return
 if(mode==='fall'){deploy();return}
 if(mode!=='walk')return
 if(swimming()){dive=false;if(abs(p.x+235)<3&&p.z>89&&p.z<125){p.x=-235;p.y=-87.5;p.z=clamp(p.z,91,120)}return}
 if(p.chute&&p.x< -104&&p.x> -132&&abs(p.z)<20){mode='fall';p.x=min(-113,p.x);p.y=max(0,p.y);p.yaw=-PI/2;p.pitch=-.37;vy=4.2;tip('Jump again to deploy!');return}
 if(stairsTimer>0||abs(vy)>.2)return
 if(p.z>.29&&p.z<1.17&&p.x>.18&&p.x<2.62&&abs(sin(p.yaw))>.36){
 let dir=sin(p.yaw)>0?1:-1,n=round(p.y*6/A)+dir
 if(n>=0&&n<=6){p.x=n===0?.56:.91+(n-1)*.25;p.z=.807;p.y=n*A/6;stepSign=dir;stairsTimer=.29;pop(118);return}}
 vy=4.2
}
let season=1,night=0,wet=0,moving=false,lastTrack=null,trackN=0
const trackMesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0x98abba}),440)
trackMesh.count=0;trackMesh.frustumCulled=false;scene.add(trackMesh)
function tracks(){
 if(season!==3||!['walk','car','sled'].includes(mode)||abs(p.y-ground(p.x,p.z))>.34||abs(p.x)<5&&abs(p.z)<1.25)return
 if(lastTrack&&dist(...lastTrack)<.52)return
 lastTrack=[p.x,p.z]
 for(let off of mode==='walk'?[trackN%2?.108:-.108]:[-.72,.72]){
 let x=p.x+cos(p.yaw)*off,z=p.z+sin(p.yaw)*off
 dummy.position.set(x,ground(x,z)+.048,z);dummy.rotation.set(0,-p.yaw,0);dummy.scale.set(.149,.035,mode==='walk'?.28:.81);dummy.updateMatrix();trackMesh.setMatrixAt(trackN++%440,dummy.matrix);trackMesh.count=min(440,trackN);trackMesh.instanceMatrix.needsUpdate=true}}
function drive(dt,f,g){
 let v=p[mode],k=mode==='car',boatMode=mode==='boat',limit=k?27:boatMode?8:15
 speed=mix(speed,limit*f,1-Math.exp(-dt*(f?1.16:2.85)))
 let turn=g*dt*(k?1.6:2)*clamp(abs(speed)*.5)*Math.sign(speed);v.yaw+=turn;p.yaw+=turn
 let x=v.x+sin(v.yaw)*speed*dt,z=v.z-cos(v.yaw)*speed*dt,y=ground(x,z)
 if(boatMode?y>-88.6:blocked(x,z,y,k?1:.36)||abs(y-ground(v.x,v.z))>1.6||y<-88||abs(x)<4&&abs(z)<2.5){
 if(k&&abs(speed)>14){speed=0;crash();return}speed=0
 }else{v.x=x;v.z=z}
 p.x=v.x;p.z=v.z;p.y=boatMode?lakeY:ground(v.x,v.z)
 brake.color.set(f<0||!f&&speed>1?0xff301c:0x831615)
}
function move(dt){
 let f=(keys.KeyW||0)-(keys.KeyS||0)-jy,g=(keys.KeyD||0)-(keys.KeyA||0)+jx
 let length=max(1,hypot(f,g));g/=length;f/=length
 moving=!!(f||g);stairsTimer=max(0,stairsTimer-dt)
 if(pose)return
 if(['car','boat','sled'].includes(mode)){drive(dt,f,g);tracks();return}
 if(mode==='glide'||mode==='fall'){
 let gl=mode==='glide'
 if(!gl)vy-=dt*9.8
 let d=(gl?4.75:8)*dt
 p.yaw+=g*dt*1.5;p.x+=d*sin(p.yaw);p.z-=d*cos(p.yaw);p.y+=dt*vy
 if((p.x< -119||p.y< -13)&&p.y<=max(lakeY,ground(p.x,p.z))){if(!gl){crash();return}p.y=max(lakeY,ground(p.x,p.z));vy=0;mode='walk';p.chute=false;tip('Landed · H for fast travel')}
 return}
 let flyMode=mode==='fly',sw=swimming(),d=(flyMode?(sprint||keys.ShiftLeft?24:9):sw?2.85:sprint||keys.ShiftLeft||keys.ShiftRight?6.65:3.2)*dt
 if(flyMode){
 // Use the camera forward vector including pitch, without horizon or terrain correction.
 let ahead=new V(0,0,-1).applyEuler(new T.Euler(p.pitch,-p.yaw,0,'YXZ'))
 p.x+=d*(ahead.x*f+cos(p.yaw)*g);p.y+=d*ahead.y*f;p.z+=d*(ahead.z*f+sin(p.yaw)*g)
 return
 }
 let x=p.x+d*(sin(p.yaw)*f+cos(p.yaw)*g),z=p.z+d*(-cos(p.yaw)*f+sin(p.yaw)*g)

 function step(u,v){
 let y=base(u,v)
 if(stairs(u,v)&&y>p.y+.24||stairs(p.x,p.z)&&p.y>1&&p.y<2.4&&v<.505)return
 if(y>p.y+.35&&!(swimming()&&y<lakeY+.16)||blocked(u,v,max(p.y,y)))return
 if(dist(p.car.x,p.car.z)<3){let a=p.car.yaw,dx=u-p.car.x,dz=v-p.car.z;if(abs(dx*cos(a)+dz*sin(a))<1&&abs(dx*sin(a)-dz*cos(a))<2.18)return}
 p.x=u;p.z=v}
 if(stairsTimer<=0){step(x,p.z);step(p.x,z)}
 let y=base(p.x,p.z)
 if(y<lakeY-.36&&p.y<=lakeY+.04&&abs(vy)<14){
 p.y=mix(p.y,max(y,dive?lakeY-4:lakeY-1.26),min(1,dt*4));vy=0
 }else{
 vy-=dt*10.9;p.y+=vy*dt
 if(p.y<=y){if(vy< -15){crash();return}p.y=y;vy=0}
 }
 if(abs(p.x)<3.05&&abs(p.z)<1.23&&!stairs(p.x,p.z)&&p.y<2&&p.y>.64){p.y=.64;vy=min(0,vy)}
 tracks()
 for(let [a,b,t] of [[166,41,'Hidden lookout'],[-49,-123,'Sunstone circle'],[79,212,'The old cairn']])if(dist(a,b)<5&&p.secret!==t){p.secret=t;tip('Discovered · '+t,5)}
}
for(let [x,z] of [[166,41],[-49,-123],[79,212]])for(let i=0;i<8;i++)S(0x968976,x+cos(i)*2,ground(x,z)+.23,z+sin(i)*2,.62,.3+i*.13,.54,scene,.1,i,.16)
flush()
const rain=new T.Points(new T.BufferGeometry,new T.PointsMaterial({color:0xf1f7ff,transparent:true,opacity:.74,size:.066}))
let rainData=new Float32Array(1800*3);for(let i=0;i<rainData.length;i++)rainData[i]=rnd()
rain.geometry.setAttribute('position',new T.BufferAttribute(rainData,3));rain.frustumCulled=false;scene.add(rain)
let burst=new T.Points(new T.BufferGeometry,new T.PointsMaterial({size:.089,color:0xffffff}));burst.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(720),3));burst.frustumCulled=false;scene.add(burst)
let streak=new T.Mesh(new T.CylinderGeometry(.035,.005,12,5),glow(0xffffdf));scene.add(streak)
let parachute=new T.Mesh(new T.SphereGeometry(3,24,10,0,TAU,0,1.32),new T.MeshBasicMaterial({color:0xe28739,side:T.DoubleSide}));scene.add(parachute)
const frost=tex((b,w)=>{
 for(let i=0;i<12000;i++){let x=rnd()*w,y=rnd()*w,d=min(x,y,w-x,w-y)
 if(d>rnd()*85)continue;b.fillStyle='rgba(227,247,255,'+rnd()*.46+')';b.fillRect(x,y,2+rnd()*7,2+rnd()*6)}
})
const icePane=new T.MeshBasicMaterial({map:frost,transparent:true,opacity:.77,depthWrite:false,side:T.DoubleSide})
let ice=group()
for(let [x,y,z,w,h] of [[-2.93,1.18,0,2.26,2.34],[-1.63,3.68,.42,1.48,2.34],[2.94,1.1,0,1.03,1.0]])shape(new T.PlaneGeometry,icePane,x,y,z,w,h,1,ice,0,PI/2)
shape(new T.PlaneGeometry,icePane,3.6,3.8,1.145,1.43,.6,1,ice)
let snowCap=B(0xf4f8ff,.61,5.164,0,7.69,.14,2.75,group())
let autumn=group()
for(let i=0;i<64;i++){
 let x=-6+rnd()*11,z=2.2+rnd()*6
 B(i%2?0xcf8035:0xa84f18,x,ground(x,z)+.056,z,.121,.014,.066,autumn,.12,i)
}
function climate(dt){
 if(dt){
 p.elapsed+=dt
 if(!p.dayLock)p.hour=(p.hour+dt/150)%24
 if(!p.seasonLock)p.season=(p.season+dt/900)%4
 if(!p.weatherLock&&floor(p.elapsed/142)!==floor((p.elapsed-dt)/142))p.weather=[0,1,season===3?4:2,3,0][floor(p.elapsed/142)%5]}
 season=floor(p.season)
 let fade=sm(.84,1,p.season%1),winter=season===3?1-fade:season===2?fade:0
 ice.visible=winter>.36;icePane.opacity=.8*winter;snowCap.visible=winter>.35;autumn.visible=season===2;skyU.winter.value=winter;skyU.tm.value=clock;breeze.value=clock
 let t=(p.hour-6.85)*PI/12,alt=sin(t),day=sm(-.18,.13,alt)
 night=1-day
 let cloud=skyU.cloud.value=mix(skyU.cloud.value,[.075,.65,.9,.76,.72][p.weather],min(1,dt*.33))
 skyU.light.value=day
 const v=skyU.dir.value.set(cos(t),alt,-.23).normalize()
 let focus=cam.position
 sun.position.copy(focus).addScaledVector(v,alt>0?53:-53);sun.target.position.copy(focus)
 sun.intensity=(.14+day*2.12)*(1-cloud*.73)
 sun.color.set(alt<0?0x90bcff:0xffab62).lerp(new T.Color(0xfff6e8),sm(.05,.56,alt))
 hemi.intensity=.098+day*1.62
 sky.position.copy(focus)
 let under=focus.y<lakeY&&lake(focus.x,focus.z)<113
 scene.fog.color.set(0x111f33).lerp(new T.Color(0xffd0a1).lerp(new T.Color(0xb9d1de),sm(.0,.53,alt)),day)
 scene.fog.density=.00152+cloud*.0013+(p.weather===3?.012:0)
 if(under){scene.fog.color.set(0x196074);scene.fog.density=.086}
 for(let m of land){m.color.set(0xffffff).lerp(new T.Color(0xf79845),season===2?1-fade:season===1?fade:0)}
 if(!land[0].userData.colors){
 for(let m of land){let u=m.userData.colors={value:winter}
 m.onBeforeCompile=s=>{s.uniforms.snow=u;s.fragmentShader='uniform float snow;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.65,.71)*(.82+.18*diffuseColor.g),snow);')};m.needsUpdate=true}}
 land.forEach(m=>m.userData.colors.value=winter)
 greens.forEach((m,i)=>m.map=leaves[i][winter>.48?2:season===2?1:0]);firMat.map=winter>.5?snowTree:summerTree;firMat.color.set(season===2?0xe6b66f:0xffffff)
 for(let roof of roofs)roof.color.copy(roof.userData.tone).lerp(new T.Color(0xcbd5df),winter);glassVillage.color.set(night>.38?0xffcd88:0x354d59);flower.visible=season===0;meadow.visible=winter<.45&&(dist(0,0)<68||dist(villageX,345)<83);bladeMat.color.set(season===2?0xe09238:0xc4ca99).multiplyScalar(.064+.936*day)
 trackMesh.visible=season===3;windowMat.color.set(night>.5?0xffbd65:0x607579)
 wet=p.weather===4||p.weather===2?1:0
 let inside=abs(p.z)<1.29&&p.x> -3&&p.x<4.34&&p.y<5||abs(p.x-cafeX)<5&&abs(p.z-cafeZ)<4
 rain.visible=!inside&&(wet||season===2||season===0);rain.material.size=wet&&p.weather===2?.029:.064
 rain.material.color.set(wet?0xcddff9:season===2?0xed8f2f:0xfad3e6)
 if(rain.visible){
 let pos=rain.geometry.attributes.position,n=wet?quality*370+520:120
 rain.geometry.setDrawRange(0,n)
 for(let i=0;i<n;i++)pos.setXYZ(i,p.x+((i*15.77)%28)-14+sin(i+clock),p.y+(i*17.17+14000-clock*(p.weather===2?13:1.7))%14-1,p.z+((i*7.273)%28)-14)
 pos.needsUpdate=true}
 let age=clock-shakeStart;burst.visible=age<2
 if(burst.visible){let [x,y,z]=shakeAt,a=burst.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setXYZ(i,x+sin(i)*(1+age),y+max(.1,3+i%6-age*age*4),z+cos(i*3)*(1+age));a.needsUpdate=true}
 let st=clock%19;streak.visible=night>.4&&st<1.6;streak.position.set(p.x-36+st*28,p.y+67-st*17,p.z-106);streak.rotation.z=1
 if(dist(-334,0)<180){let a=waterfall.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,-88+(i*17.179+740000-clock*23)%74);a.needsUpdate=true}
 audioUpdate(inside,wet,moving)
}
const kosLight=point(cafeX,cafeY+2.9,cafeZ,0xffd18b,12,7)
function animate(dt){for(let w of wheels)if(mode==="car")w.rotation.x-=dt*speed/.334;bodyMetal.envMapIntensity=.12+1.21*(1-night);chrome.envMapIntensity=.16+1.4*(1-night);glassCar.envMapIntensity=.09+.64*(1-night);
 for(let [i,[l,m]] of switches.entries()){l.intensity=p.lights[i]?3.8:0;m.color.set(p.lights[i]?0xffe8c4:0x594f43)}
 updateFire(clock)
 for(let d of doors)d.g.rotation.y=mix(d.g.rotation.y,d.rot+(d.open?d.dir*1.56:0),min(1,.16+dt*5))
 fridge.rotation.y=mix(fridge.rotation.y,fridgeOpen?-1.85:0,.14)
 fold.scale.z=mix(fold.scale.z,p.bed?1:.02,.15);tapStream.visible=p.water;cup.visible=tea
 steam.forEach((s,i)=>{let t=(clock*.56+i/9)%1;s.position.set(sin(clock*4+i)*.017,.154+t*.23,cos(i)*.025);s.material.opacity=.32*(1-t)})
 paneMat.opacity=season===3?.248:.098
 chutePick.visible=!p.chute;chutePick.lookAt(cam.position)
 parachute.visible=mode==='glide';parachute.position.set(p.x,p.y+3,p.z)
 for(let [k,obj] of [['car',car],['sled',sled],['boat',boat]]){
 let v=p[k],x=v.x,z=v.z,y=ground(x,z)
 obj.position.set(x,k==='boat'?lakeY+.065*sin(clock*2):y+(k==="car"?(abs(x-roadX(z))<3.4||abs(z-roadZ(x))<3.4?.126:x>2&&x<13&&z>1&&z<7?.064:.014):.07),z)
 obj.rotation.order='YXZ';obj.rotation.y=-v.yaw
 obj.rotation.x=k==='boat'?.045*sin(clock):Math.atan(ground(x+sin(v.yaw),z-cos(v.yaw))-y)}
 sled.visible=season===3||mode==='sled'
 beams.forEach(l=>l.intensity=p.lamps?132:0);head.color.set(p.lamps?0xfffadc:0x888781)
 flashlight.position.copy(cam.position);flashlight.target.position.copy(cam.position).add(cam.getWorldDirection(new V));flashlight.intensity=flash?113:0
}
let scope=document.createElement('canvas');scope.width=scope.height=720;scope.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(83vw,70vh);border-radius:50%;pointer-events:none;z-index:-1;box-shadow:0 0 0 150vmax #02060a'
document.body.append(scope)
function camera(){
 let x=p.x,y=p.y+1.625,z=p.z,yaw=p.yaw,pitch=p.pitch
 if(!begun){x=-7.65+sin(clock*.084);z=8+cos(clock*.084);y=2.24;yaw=atan2(-x,z)-.30;pitch=.023}
 else if(pose){
 x=pose.x;y=pose.y;z=pose.z;yaw=pose.yaw;pitch=pose.pitch
 let t=clock-pose.since
 if(pose.kind==='tea'){let f=max(0,sin(t*1.29))**5
 if(!pose.origin)pose.origin=cup.position.clone()
 cup.position.copy(pose.origin).lerp(new V(x+sin(yaw)*.29,y-.226,z-cos(yaw)*.29),f)
 cup.rotation.z=.22*f}
 if(pose.kind==='drink'){let f=sin(clamp(t/3)*PI);eagle.position.set(2.245-f*.76,1.155+f*.14,-.99+f*.27);eagle.rotation.z=.73*f;if(t>=3)pose.kind='fridge'}
 }else if(mode==='car'&&!third){x-=cos(p.car.yaw)*.37;z-=sin(p.car.yaw)*.37;y=p.y+1.413}
 else if(mode==='car'||mode==='boat'||mode==='sled'){x-=sin(yaw)*5.5;z+=cos(yaw)*5.5;y=max(ground(x,z)+1.4,p.y+2.9);pitch-=.156}
 else if(mode==='walk'){y+=sin(stairsTimer/.29*PI)*.15-stepSign*(stairsTimer/.29)*A/6+(moving?.026*sin(clock*10):0)}
 if(pose?.kind!=='drink'){eagle.position.set(2.245,1.155,-.99);eagle.rotation.z=0}
 scope.hidden=pose?.kind!=='scope'||openPanel
 telescope()
 cam.position.set(x,y,z);cam.rotation.set(pitch,-yaw,0,'YXZ')
}
function look(dx,dy){if(openPanel||abs(dx)>250||abs(dy)>250)return
 let o=pose||p;if(pose?.kind==='scope'){
 if(!pinch){o.sx=(o.sx+dx*.82/o.mag+2500)%2500;o.sy=clamp(o.sy+dy*.82/o.mag,-650,650);o.dirty=true}return}
 o.yaw+=dx*(touch?.005:.00224);o.pitch=clamp(o.pitch-dy*(touch?.005:.00224),-1.53,1.53)}
// Fly with mouse motion even after a browser declines pointer lock.
document.addEventListener('mousemove',e=>{
 if(openPanel||e.sourceCapabilities?.firesTouchEvents)return
 if(document.pointerLockElement===screen3||mode==='fly')look(e.movementX,e.movementY)
})
let drag
screen3.onpointerdown=e=>{if(mode==='fly'&&e.pointerType==='mouse'){requestLook();return}if(pose?.kind==='fridge'){action();return}if(!document.pointerLockElement){drag=e;screen3.setPointerCapture(e.pointerId)}}
screen3.onpointermove=e=>{if(mode==='fly'&&e.pointerType==='mouse')return;if(drag&&screen3.hasPointerCapture(e.pointerId)&&!document.pointerLockElement){look(e.clientX-drag.clientX,e.clientY-drag.clientY);drag=e}}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&!openPanel)menu()}
function joystick(e){let a=pad.getBoundingClientRect(),x=e.clientX-a.left-a.width/2,y=e.clientY-a.top-a.height/2,d=max(35,hypot(x,y));jx=x/d;jy=y/d;pad.firstChild.style.transform='translate('+jx*34+'px,'+jy*34+'px)'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joystick(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joystick(e)}
pad.onlostpointercapture=()=>{jx=jy=0;pad.firstChild.style.transform=''}
function alternate(){if(pose)leavePose();else if(swimming())dive=!dive;else third=!third}
$('use').onclick=action;$('jump').onclick=jump;$('menu').onclick=menu;$('skyBtn').onclick=weatherPanel;$('lamp').onclick=()=>flash=!flash
$('flight').onclick=fly;$('camBtn').onclick=alternate;$('beam').onclick=()=>p.lamps=!p.lamps
$('run').onclick=()=>sprint=!sprint;radar.onclick=atlas
onkeydown=e=>{
 if(ouch)return
 if(e.code==='Escape'){if(!openPanel)menu();return}
 if(openPanel||e.repeat)return
 keys[e.code]=1
 switch(e.code){
 case 'Tab':e.preventDefault();choiceIndex++;interact();break
 case 'KeyI':action();break
 case 'KeyX':leavePose();break
 case 'KeyK':alternate();break
 case 'KeyL':p.lamps=!p.lamps;break
 case 'KeyH':atlas();break
 case 'KeyT':weatherPanel();break
 case 'KeyE':flash=!flash;break
 case 'KeyR':travel(0);break
 case 'KeyQ':dive=!dive;break
 case 'KeyF':hidden=!hidden;hud.hidden=hidden;break
 case 'Space':e.preventDefault();jump();break
 }}
onkeyup=e=>keys[e.code]=0
onblur=()=>{keys={};jx=jy=0}
document.addEventListener('touchstart',e=>{if(e.touches.length===3&&!openPanel){hidden=!hidden;hud.hidden=hidden}},{passive:true})
document.onvisibilitychange=()=>{if(document.hidden){save();if(!openPanel)menu()}}
function resizeGame(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 renderer.setPixelRatio(scaleFactor*min(devicePixelRatio,[.80,1,1.26,1.65][quality],sqrt([540000,980000,1660000,2800000][quality]/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight)
 sun.castShadow=quality>1;setForest(quality)
 blades.setDrawRange(0,3*floor(bladeData.length*[.16,.38,.72,1][quality]/9))}
onresize=resizeGame;resizeGame()
let lastShadow=-100,prev=0,lastHud=-1,lastDraw=0
function loop(ms){
 if(openPanel&&ms-lastDraw<90){requestAnimationFrame(loop);return}
 lastDraw=ms
 let elapsed=prev?max(0,(ms-prev)/1000):0;prev=ms
 autoTune(elapsed)
 let dt=min(.075,elapsed);clock+=min(elapsed,.15)
 if(!openPanel){move(dt);if(toastTime>0&&(toastTime-=dt)<=0)$('note').textContent=''
 if(clock-lastHud>.09){interact();mapDraw(radar,false);lastHud=clock
 $('flight').textContent=mode==='fly'?'Land':'Fly'
 $('lamp').classList.toggle('on',flash);$('run').classList.toggle('on',sprint)
 $('status').textContent=seasons[season]+'  ·  '+String(floor(p.hour)).padStart(2,'0')+':'+String(floor((p.hour%1)*60)).padStart(2,'0')+'  ·  '+(mode==='car'?round(abs(speed)*3.6)+' km/h':pose?'X · Exit':p.chute?'Parachute':skies[p.weather])
 }}
 camera();cullTrees();climate(openPanel||document.hidden?0:min(1,elapsed));animate(dt)
 if(!openPanel&&pose?.kind==='scope'){requestAnimationFrame(loop);return}
 if(quality===2){renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=ms-lastShadow>100;if(renderer.shadowMap.needsUpdate)lastShadow=ms}
 else renderer.shadowMap.autoUpdate=true
 renderer.render(scene,cam);requestAnimationFrame(loop)
}
menu();requestAnimationFrame(loop)
