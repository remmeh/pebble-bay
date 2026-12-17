import {oceanSound} from './sound.js'
import * as T from './three.js'
import {places,blank,createAdventure} from "./adventure.js"
import {lookout,haven,buddy,diveProp,scenery,shell,tilt,depth,group,ball,finish,fish,diver,shore,reef,tank,guest,species,rand} from './art.js'
import {sea} from './sea.js'
const $=s=>document.querySelector(s),canvas=$('#bay'),{sin,cos,PI,hypot,min,max}=Math,clamp=(v,a,b)=>min(b,max(a,v))
const key='pebble-bay-v1'
function newGame(){return {crossings:Array(5).fill(false),checkpoint:Array(5).fill(0),misses:Array(5).fill(0),bestTags:Array(5).fill(null),mix:{music:45,water:50,effects:75},look:{suit:0,mask:0,dye:0,hair:0,skin:1,pet:0},clock:0,wardRead:0,
 tanks:places.map(()=>({light:0,items:[[0,8,93],[1,16,95],[0,88,91],[4,72,97],[0,94,98]].map(([i,x,y])=>({i,x,y}))})),
 kids:places.map(()=>[]),genes:[0,0,0,0,0],aquatic:places.map(()=>[]),finds:[[false,false],[false,false],[false,false]],...blank(),coins:0,bag:[],seen:Array(species.length).fill(0),speed:0,net:0,pack:0,zone:0,volume:true,unread:false}}
const save=newGame()
let lastSaved=null,saveWarning=false
try{lastSaved=localStorage.getItem(key);Object.assign(save,JSON.parse(lastSaved)||{})}catch{saveWarning=true}
while(save.seen.length<species.length)save.seen.push(0)
save.view=Math.min(save.view,save.zone)
const quest=createAdventure(save),here=()=>places[save.view],rare=()=>save.pearls[save.view]>=here().pearls
function persist(state=save){
 try{
 // A suspended window must not undo a reset or load made in another window.
 if(localStorage.getItem(key)!==lastSaved){location.reload();return false}
 const raw=JSON.stringify(state)
 localStorage.setItem(key,raw)
 lastSaved=raw;saveWarning=false
 return true
 }catch{
 if(dialog.open)storageError()
 else if(!saveWarning)say('Couldn’t save. Check device storage.')
 saveWarning=true
 return false
 }
}
const capacity=()=>3+save.pack,total=()=>save.seen.reduce((a,b)=>a+b,0),full=()=>save.bag.length>=capacity()
const audio=oceanSound(save),unlock=audio.begin,tune=audio.tune
document.addEventListener('click',e=>{
 if(e.target.closest('button')&&!e.target.closest('#master,#sound')){unlock();audio.effect('tap')}
},true)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
renderer.setClearColor(0,0)
const world=new T.Scene,cam=new T.OrthographicCamera(0,1,0,-1,1,4500)
cam.position.set(0,tilt*2000,depth*2000);cam.lookAt(0,0,0)
const sun=new T.DirectionalLight(0xffefdb,2.06);sun.position.set(-440,930,350)
world.add(new T.HemisphereLight(0xfffaff,0x98caff,1.94),sun)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-350,right:350,top:350,bottom:-350,near:100,far:2000})
sun.shadow.normalBias=1.2
sun.shadow.bias=-.00034
sun.target.position.set(185,0,180);world.add(sun.target)
sun.position.set(-410,1030,550)
let rim=new T.DirectionalLight(0xe3faff,1.03);rim.position.set(300,290,-380);world.add(rim)
const {water,uniforms,paint}=sea();world.add(water)
let island=shore();const aquarium=tank(),kid=group(),rockA=reef(0),rockB=reef(2),rockC=reef(4),visitor=guest(0xff5772)
world.add(island,aquarium,kid,rockA,rockB,rockC,visitor)
const models=[],modelFor=i=>models[i]??=fish(i)
const studio=new T.Scene,scam=new T.OrthographicCamera(-38,38,24,-24,1,300)
scam.position.set(0,tilt*120,depth*120);scam.lookAt(0,0,0)
studio.add(sun.clone(),rim.clone(),new T.HemisphereLight(0xfffaff,0x98caff,1.94))
const icons=species.map((_,i)=>null)
species.forEach((_,i)=>Object.defineProperty(icons,i,{get(){return photo(()=>modelFor(i).clone(),'species'+i,24,1.58)}}))
const pool=Array.from({length:9},()=>{let obj=group(world);return {obj,k:0,phase:rand()*6,rate:.35+rand()*.36}})
const landscapes=[null]
const treasure=shell(),extraGuests=[guest(0x72d03d),guest(0xffbb20),guest(0x9254db)]

world.add(treasure,...extraGuests)
for(let obj of [treasure,visitor,...extraGuests])obj.children[0].castShadow=false
let clam={x:0,y:0},seeking=false
const display=Array.from({length:3},()=>group(world))
const shadeMap=document.createElement('canvas');shadeMap.width=shadeMap.height=96
let ctx=shadeMap.getContext('2d'),gr=ctx.createRadialGradient(48,48,0,48,48,48)
gr.addColorStop(0,'#00395a99');gr.addColorStop(.55,'#00446782');gr.addColorStop(1,'#00425a00');ctx.fillStyle=gr;ctx.fillRect(0,0,96,96)
const shmat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeMap),transparent:true,depthWrite:false,opacity:.63})
function shadow(){let m=new T.Mesh(new T.PlaneGeometry(1,1),shmat);m.rotation.x=-PI/2;world.add(m);return m}
function put(m,x,y,w,h){m.position.set(x,-.6,y/tilt);m.scale.set(w,h,1)}
pool.forEach(f=>f.sh=shadow())
let myShadow=shadow(),pierShadow=shadow(),reefShadows=[shadow(),shadow(),shadow()]
const foam=new T.MeshBasicMaterial({color:0xeaffff,transparent:true,opacity:.87,depthWrite:false})
let rings=[0,1].map(()=>{let m=new T.Mesh(new T.TorusGeometry(1,.029,6,80),foam.clone());m.rotation.x=-PI/2;world.add(m);return m})
let shoals=[]
for(let j=0;j<4;j++){
 let g=group(world)
 for(let i=0;i<6;i++){
 let x=(i%3)*24+rand()*10,z=Math.floor(i/3)*16+rand()*20
 ball(g,0x008399,x,0,z,6,1.4,3)
 ball(g,0x008399,x-7,0,z,1.9,1,3.3)
 }
 finish(g)
 let m=g.children[0];m.castShadow=m.receiveShadow=false
 m.material=new T.MeshBasicMaterial({color:0x016888,transparent:true,opacity:.24,depthWrite:false})
 shoals.push(g)
}
let bits=[],twinkles=group(world)
for(let i=0;i<140;i++){
 let x=rand()*1250,z=rand()*1900;ball(twinkles,i%3?0xa0f8f5:0xf6ffff,x,0,z,rand()*6+1,.56,rand()*1.7+.5)
 if(i%4===0)ball(twinkles,0xbdfafa,x+6,.1,z+4,2,.5,1)
}
finish(twinkles)
twinkles.children[0].castShadow=false
let W,H,S,tx,ty,ix,iy,t=0,move=null,stick=null,player={x:0,y:0},fishTarget=null,lastDir=0,init=false,flash=0,visit=0
const anchors=[[.46,.335],[.74,.41],[.285,.61],[.66,.74],[.88,.63],[.11,.465],[.405,.805],[.86,.206],[.575,.55]]
function setFish(f,k){f.k=k;f.obj.clear();let body=modelFor(k).clone();body.children[0].castShadow=false;body.children[0].material=finMaterial;f.obj.add(body);f.gone=0}
const surfaceSlots=[[0,1,2,3,0,1,2,3,0],[1,2,0,3,2,3,0,1,0],[3,1,0,2,1,0,3,2,2],[2,0,3,1,1,3,2,0,3],[1,3,0,2,2,0,1,3,1]]
function pick(i){
 let n=save.view
 if(dive){
 let ids=siteIDs(dive-1)
 if(i===4||i===5)return ids[night()?1:0]
 if((i===6||i===7)&&save.finds[dive-1][i-6])return ids[i-4]
 return here().ids[i%4]
 }
 if(i===4||i===5)return visitorsNow()[i-4]

 return here().ids[i===8&&rare()?4:surfaceSlots[n][i]]
}
function populate(){
 renderer.shadowMap.needsUpdate=true;dressZone()
 pool.forEach((f,i)=>{setFish(f,pick(i));f.phase=rand()*6})
 fishTarget=move=null;seeking=false
 updateTank()
}
function updateTank(){
 let list=[...here().ids.filter(i=>save.seen[i]),...save.aquatic[save.view]]
 display.forEach((d,i)=>{d.clear();if(i<max(list.length,quest.count(save.view)))d.add(modelFor(list[(quest.count(save.view)+i)%list.length]).clone())})
}
function place(obj,x,y,h,s){obj.position.set(x,h,y/tilt);obj.scale.setScalar(s)}
function positionLandscapes(){
 landscapes.forEach(set=>{if(!set)return
 place(set[0],W-112*S,H-12*S,1,S*.95);place(set[1],32*S,iy+74*S,13,S*.63);place(set[2],W-19*S,117*S,0,S*.72)
 })
}
function resize(){
 inspect=-1;renderer.shadowMap.needsUpdate=true;let oldW=W,oldH=H,ar=innerWidth/innerHeight
 paint(ar);W=clamp(ar*743,740,1290);H=W/ar;S=min(1,H/595,W/830)
 renderer.setPixelRatio(min(devicePixelRatio,1.5,1690/max(innerWidth,innerHeight)));renderer.setSize(innerWidth,innerHeight,false)
 cam.right=W;cam.bottom=-H;cam.updateProjectionMatrix()
 ix=62*S;iy=max(116*S,H*.167)
 place(island,ix,iy,0,S);tx=ix+220*S;ty=iy+64*S*tilt
 place(aquarium,tx,ty,27*S,S);put(pierShadow,ix+195*S,ty+11*S,308*S,180*S)
 uniforms.size.value.set(W,H/tilt);uniforms.beach.value.set(ix-88*S,iy/tilt-72*S);uniforms.unit.value=S
 let corners=[[rockA,W-14*S,H-22*S,1.34,.41],[rockB,1*S,H-17*S,1.05,-.44],[rockC,W-4*S,31*S,1.03,.55]]
 positionLandscapes()
 corners.forEach(([m,x,y,s,r],i)=>{place(m,x,y,0,S*s);m.rotation.y=r;put(reefShadows[i],x,y,380*S,206*S)})
 pool.forEach((f,i)=>{let [a,b]=anchors[i];f.ax=a*W;f.ay=b*H
 if(i===8){f.ax=max(tx+149*S,W*.555);f.ay=max(H*.19,119*S)}
 if(i===0){f.ax=max(tx+124*S,W*.439);f.ay=max(ty+50*S,H*.345)}
 if(i===5)f.ay=max(iy+166*S,H*.475)
 if(i===7)f.ay=max(H*.26,151*S)
 if(i===6)f.ay=H*.77
 })
 seeking=false;player.x=init?player.x*W/oldW:W*.5;player.y=init?player.y*H/oldH:H*.566;init=true
 move=stick=fishTarget=null;joystick(0,0)
 positionDives();$('#pointer').style.left=tx/W*100+'%';$('#pointer').style.top=(ty-96*S)/H*100+'%'
 if(run){arrangeCourse();renderGoal()}
}
window.addEventListener('resize',resize)
function cursor(e){return {x:e.clientX*W/innerWidth,y:e.clientY*H/innerHeight}}
const joy=$('#joy'),target=$('#target')
function joystick(x,y){let d=joy.offsetWidth*.31;joy.firstElementChild.style.transform='translate('+x*d+'px,'+y*d+'px)'}
let down=null
function drive(e){
 let r=joy.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,d=max(.27,hypot(x,y))
 stick={x:x/d,y:y/d};joystick(x/d,y/d)
}
function aim(e,tap){
 inspect=-1
 seeking=false
 let p=cursor(e)
 fishTarget=move=null
 if(run){
 move=p
 let scale=min(S,H/675)
 for(let j=0;j<4;j++){
 let q=checkpoint(j)
 if(hypot(p.x-q.x,p.y-q.y)<65*scale||(j===run.stage+1&&hypot(p.x-q.x-(j===3?83:0)*scale,p.y-q.y+(j===3?10:65)*scale)<35*scale)){move=q;break}
 }
 return
 }
 if(tap&&treasure.visible&&hypot(p.x-clam.x,p.y-clam.y)<40*S){seeking=true;move={...clam};return}
 if(!dive&&Math.abs(p.x-tx)<91*S&&Math.abs(p.y-ty+29*S)<80*S){
 if(!save.bag.length&&tap){aquariumView();return}
 move={x:tx+5*S,y:ty+80*S};return}
 if(tap&&full()){say(dive?'Tap Surface to go home!':'Backpack full! Tap the tank.');return}
 if(tap&&!full()){
 let best=47*S
 for(let f of pool){let d=hypot(f.x-p.x,f.y-p.y);if(!f.gone&&d<best){best=d;fishTarget=f}}
 }
 move=p
}
canvas.onpointerdown=e=>{
 if(down)return
 if(e.pointerType!=="touch")unlock();canvas.setPointerCapture(e.pointerId)
 let r=joy.getBoundingClientRect()
 down={id:e.pointerId,joy:hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.59,x:e.clientX,y:e.clientY}
 if(down.joy){inspect=-1;seeking=false;move=fishTarget=null;drive(e)}else aim(e,true)
}
canvas.onpointermove=e=>{if(e.pointerId!==down?.id)return;if(down.joy)drive(e);else if(hypot(e.clientX-down.x,e.clientY-down.y)>10)aim(e,false)}
function release(){down=null;stick=null;joystick(0,0)}
canvas.onlostpointercapture=release;canvas.onpointercancel=release;canvas.onpointerup=()=>{unlock();release()}
window.onblur=release
const moods=[
 ['#1189aa','#064978','Lagoon'],['#149760','#055c56','Garden'],['#8a56c6','#412365','Moonlight'],['#5494d7','#26487d','Ice'],['#f17142','#943357','Sunset'],
 ['#147aa8','#0a3c66','Wreck'],['#9b55bd','#521f75','Crystal'],['#458936','#154e3a','Kelp']
]
const shores=[island]
let biome=0
function dressZone(){
 let z=save.view
 biome=dive?dive+4:z
 let [light,shade]=moods[biome]
 document.body.dataset.region=biome
 document.documentElement.style.setProperty('--lagoon',light)
 document.documentElement.style.setProperty('--deep',shade)
 $('#zone').textContent=dive?sites[dive-1][0]:here().name
 $('#timeBtn').setAttribute('title','Change the time of day')
 if(!dive){
 if(!shores[z]){shores[z]=shore(z);world.add(shores[z])}
 island=shores[z]
 }
 shores.forEach((m,i)=>{m.visible=!dive&&i===z;place(m,ix||0,iy||0,0,S||1)})
 for(let [i,obj] of [rockA,rockB,rockC].entries()){
 obj.visible=!(biome===2||biome===3||biome===4||biome===6||biome===7)
 reefShadows[i].visible=obj.visible
 }
 let edge=dive===2?2:dive===3?5:z
 if(!landscapes[edge]&&edge){
 let a=edge===5?diveProp(3,0):scenery(edge),b=a.clone(),c=a.clone();world.add(a,b,c);landscapes[edge]=[a,b,c]
 }
 landscapes.forEach((set,n)=>set?.forEach(m=>m.visible=n===edge&&(!dive||dive>1)))
 if(S)positionLandscapes()
}
const tempo={value:0},paddle={value:0}
function motionMaterial(isKid){
 let m=kidMaterial.clone()
 m.onBeforeCompile=shader=>{
 shader.uniforms.beat=tempo;shader.uniforms.paddle=paddle
 shader.vertexShader='uniform float beat;uniform float paddle;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 `+(isKid?`
 float foot=smoothstep(17.,31.,-position.y+position.z*.57);
 float hand=smoothstep(16.,24.,abs(position.x))*(1.-smoothstep(-1.,7.,position.y-position.z*.5));
 float stroke=sin(beat*10.)*sign(position.x)*paddle;
 transformed.y+=stroke*(foot*4.+hand*3.);
 transformed.z-=stroke*(foot*3.2+hand*2.);
 transformed.x+=sin(beat*10.)*hand*paddle*1.7;
 `:`
 float tail=smoothstep(7.,29.,-position.x);
 float bend=sin(beat*8.6+position.x*.095+modelMatrix[3].x*.022);
 transformed.z+=tail*bend*5.3;
 transformed.y+=tail*bend*1.7;
 `))
 }
 m.customProgramCacheKey=()=>isKid?'diver':'fin'
 return m
}
const kidMaterial=aquarium.children[0].material,finMaterial=motionMaterial(false),swimMaterial=motionMaterial(true)
const puffs=128,points=new T.BufferGeometry(),xyz=new Float32Array(puffs*3),propsFX=new Float32Array(puffs*3)
points.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage))
points.setAttribute('style',new T.BufferAttribute(propsFX,3).setUsage(T.DynamicDrawUsage))
const droplets=new T.Points(points,new T.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:false,
 vertexShader:`attribute vec3 style; varying vec2 kind;
 void main(){kind=style.yz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=style.x;}`,
 fragmentShader:`varying vec2 kind;
 void main(){
 vec2 p=gl_PointCoord-.5;float r=length(p);
 float edge=smoothstep(.32,.44,r)*(1.-smoothstep(.44,.50,r));
 float dot1=1.-smoothstep(.055,.112,length(p+vec2(.14,.21)));
 float shine=pow(max(0.,1.-r*2.),2.);
 vec3 color=vec3(.87,1.,1.);
 float fade=edge*.75+dot1+shine*.42;
 if(kind.y>.5){fade=shine*1.5; color=kind.y>1.5?vec3(1.,.91,.43):vec3(.87,1.,1.);}
 gl_FragColor=vec4(color,kind.x*fade);
 }`
}))
droplets.renderOrder=5;droplets.frustumCulled=false;world.add(droplets)
const trail=Array.from({length:28},()=>({age:3}))
let tailIndex=0,trailTime=0
function atmosphere(dt,p,moving){
 tempo.value=t;paddle.value+=((moving?1:0)-paddle.value)*min(1,dt*12)
 uniforms.hero.value.set(p.x,p.y/tilt)
 let scale=canvas.width/W*S,head=0
 function dot(x,y,size,opacity,type=0){
 if(opacity<=0||head>=puffs)return
 let j=head++*3;xyz[j]=x;xyz[j+1]=0;xyz[j+2]=y/tilt
 propsFX[j]=size*scale;propsFX[j+1]=opacity;propsFX[j+2]=type
 }
 const snow=biome===3,firefly=biome===2||biome===4||biome===6||biome===7
 for(let i=0;i<(dive||snow||firefly?76:36);i++){
 let x=((i*753.823+86)%997)/997*W+sin(i*11+t*.57)*9*S
 let f=(i*.61803+t*(.017+.005*(i%7)))%1
 let y=H*(snow?f:1-f),alpha=sin(f*PI)*(.6+.4*sin(i+t*1.4))
 if(!dive&&!run&&x<tx+93*S&&y<ty+70*S)continue
 if(snow)dot(x,y,6+i%6,alpha,1)
 else if(firefly)dot(x,y,9+i%12,alpha*.92,biome===6?1:2)
 else if(dive)dot(x,y,3+i%10,alpha*.61)
 else dot(x,y,8+i%10,alpha*.66,1)
 }
 if(treasure.visible)for(let j=0;j<5;j++)dot(clam.x+cos(t+1.26*j)*28*S,clam.y+sin(t+1.26*j)*20*S,12+4*sin(t*3+j),.8,2)
 if(!dive&&!run){
 for(let i=0;i<4;i++){
 let f=(t*.35+i*.25)%1
 dot(tx+S*(-34+sin(t*3+i)*4+18*i),ty-S*(20+f*46),4+f*5,.8*sin(f*PI))
 }
 for(let j=0;j<3;j++)dot(ix+(116+j*87)*S,iy+58*S,24,night()?.85:.24,2)
 }
 trailTime-=dt
 if(trailTime<=0){
 trailTime=moving?.042:dive?.28:.47
 let b=trail[tailIndex++%trail.length]
 b.age=0;b.x=p.x+(moving?Math.random()*31-15:23)*S;b.y=p.y+(moving?22:-31)*S;b.speed=(moving?24:53)*S;b.width=4+Math.random()*9
 }
 for(let b of trail)if(b.age<1.3){
 b.age+=dt;dot(b.x+sin(t*4+b.width)*5*S,b.y-b.age*b.speed,b.width*(.7+b.age*.55),1-b.age/1.3)
 }
 points.setDrawRange(0,head);points.attributes.position.needsUpdate=true;points.attributes.style.needsUpdate=true
}
function collect(x,y,k){
 let icon=document.createElement('div'),coin=k===-1,where=$(coin?'#cash':'#load').parentElement
 icon.className='prize'
 icon.innerHTML=coin?'<svg><use href="#coin"/></svg>':'<img alt="" src="'+icons[k]+'">'
 $('#hud').append(icon)
 let r=where.getBoundingClientRect(),a=x/W*innerWidth,b=y/H*innerHeight
 let ex=r.x+13,ey=r.y+r.height*.5
 let keyframes=Array.from({length:15},(_,i)=>{
 let f=i/14
 return {transform:'translate('+((1-f)*a+f*ex)+'px,'+((1-f)*b+f*ey-sin(PI*f)*min(125,b*.46))+'px) translate(-50%,-50%) scale('+(1-f*.56+.5*sin(PI*f))+')',opacity:i===14?.4:1}
 })
 let anim=icon.animate(keyframes,{duration:coin?480:610,easing:'cubic-bezier(.23,.02,.34,1)',fill:'forwards'})
 anim.onfinish=()=>{icon.remove();where.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:260})}
}

let popupTime
function say(s){let n=$('#toast');n.textContent=s;n.animate([{scale:'.85',opacity:0},{scale:'1.06',opacity:1,offset:.62},{scale:'1',opacity:1}],{duration:280});n.style.opacity=1;clearTimeout(popupTime);popupTime=setTimeout(()=>n.style.opacity=0,2100)}
function burst(x,y,n=14){
 for(let i=0;i<n;i++){
 let a=rand()*PI*2,v=rand()*65+20,m=recycled.pop()??new T.Mesh(particleGeo,particleMats[i%4]);m.material=particleMats[i%4];world.add(m)
 bits.push({m,x,y,z:0,vx:cos(a)*v,vy:sin(a)*v,vz:90+rand()*95,life:.8})
 }
}
const recycled=[],particleGeo=new T.SphereGeometry(1,8,6),particleMats=[0xffcd18,0xfffcd9,0xff743b,0x78faff].map(color=>new T.MeshBasicMaterial({color}))
function catchFish(f){
 if(full()||f.gone)return
 save.bag.push(f.k);f.gone=4.8;f.obj.visible=f.sh.visible=false
 if(f===fishTarget){fishTarget=move=null}
 burst(f.x,f.y,9);audio.effect('catch',save.bag.length-1);collect(f.x,f.y,f.k)
 if(!save.seen[f.k]&&save.bag.filter(k=>k===f.k).length===1)say(species[f.k][0]+'!')
 persist();hud()
}
function stock(){
 if(!save.bag.length)return
 let z=save.view,before=quest.done(z),payment=0
 for(let k of save.bag){if(!save.seen[k]){save.unread=true;payment+=3}if(k>=25&&!save.aquatic[z].includes(k))save.aquatic[z].push(k);save.seen[k]++;payment+=(save.look.pet===1?1:save.look.pet===6?3:0)+5+z*2+save.decor+(k>=20?6:0)}
 quest.delivery(z,save.bag)
 let bonus=quest.fulfill(z,save.bag)*(save.look.pet===5?2:1);payment+=bonus
 save.bag=[];save.coins+=payment;visit=1.55;burst(tx,ty-38*S,22);audio.effect('coin')
 for(let n=0;n<4;n++)setTimeout(()=>collect(tx+S*(n-1.5)*14,ty-36*S,-1),n*69)
 let note=quest.stars()===25&&before<5?'Ocean champion!':quest.done(z)===5&&before<5?'Island complete!':bonus?'Request filled!':quest.done(z)>before?'Goal complete!':'Happy visitors!'
 say(note+'  +'+payment+' coins')
 if(quest.done(z)===5&&before<5){
 for(let i=0;i<4;i++)setTimeout(()=>{burst(W*(.25+i*.17),H*.54,30);tune([523+i*132,784+i*110])},350+i*210)
 }
 updateTank();persist();hud()
}
const upgrades=[
 ['pack','Bigger backpack','Carry one more fish',12,4],
 ['net','Magic net','Catch fish from farther away',18,4],
 ['speed','Speedy fins','Swim faster',15,4],
 ['decor','Deluxe tank','More visitors and +1 coin per fish',30,3],
 ['helper','Ticket helper','Earn coins while swimming',45,3]
]
function price(u){return u[3]*(1+save[u[0]])}
function hud(){
 let z=save.view,p=here(),bag=save.bag.length
 $('#cash').textContent=save.coins;$('#load').textContent=bag+'/'+capacity()
 $('#sound').classList.toggle('off',!save.volume);$('#sound').setAttribute('aria-label',save.volume?'Settings and saved games':'Settings and saved games · Sound off')
 $('#journal').classList.toggle('ready',save.unread)
 $('#shopBtn').classList.toggle('ready',upgrades.some(u=>save[u[0]]<u[4]&&save.coins>=price(u)))
 $('#map').classList.toggle('ready',quest.done(save.zone)===5&&save.zone<4)
 rewardNotice();$('#pointer').style.display=!dive&&bag?'block':'none'
 let next=quest.goals(z).find(([,a,b])=>a<b)
 let msg=!total()?'Tap a fish to catch it!':!next?(z<4&&save.zone===z?'Open the map!':quest.stars()===25?'Ocean champion!':'See visitor requests'):
 next[0]===p.hint&&z!==0?'Try the team challenge!':next[1]===0&&next[2]===1?next[0]:next[0]+' · '+next[1]+'/'+next[2]
 if(next&&next[0]==='Bring home the rare guest')msg='Find the '+species[p.ids[4]][0]+'!'
 if(next&&next[0]==='Stock this aquarium')msg='Bring home '+(p.goal-next[1])+' more!'
 if(dive)msg=full()?'Tap Surface to go home':!save.finds[dive-1].every(Boolean)?'Tap the ? marks to explore':sites[dive-1][0]+' · Both secrets found!'
 $('#task').textContent=dive?msg:full()?'Tap the tank!':bag?'Catch more or tap the tank':msg
 $('#badge use').setAttribute('href',full()?'#bag':'#fin')
}
const dialog=$('dialog'),content=$('section')
function modal(title){content.replaceChildren();inspect=-1;unlock();release();move=fishTarget=null;seeking=false;$('h1').textContent=title;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
// Manual saves are snapshots. Playing only updates the original autosave.
const slotKey=n=>key+'-slot-'+n
function settingsTabs(active){
 modal('Settings')
 tabs(['Save game','Sound'],active,[()=>saveMenu(),mixer])
}
function saveSummary(s){
 return places[s.view].name+' · '+createAdventure(s).stars()+' ★ · '+s.coins+' coins'
}
function saveMenu(message=''){
 settingsTabs(0)
 add('<div class="nowPlaying">'+postcard(save.view)+'<div>Current game<small></small></div></div>')
 $('.nowPlaying small').textContent=saveSummary(save)
 add('<p class="saveNote" role="status"></p>')
 $('.saveNote').textContent=message||'Your game saves automatically on this device. Keep a copy below to come back to later.'
 if(message)$('.saveNote').classList.add('saved')
 for(let n=1;n<=3;n++){
 let raw
 try{raw=localStorage.getItem(slotKey(n))}catch{return storageError()}
 let slot=null,details='Empty'
 if(raw!==null){
 try{
 const data=JSON.parse(raw)
 const when=new Date(data.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
 details=saveSummary(data.state)+' · '+when
 slot=data
 }catch{details='Could not read this save'}
 }
 add('<div class="saveSlot"><span></span><div>Save '+n+'<small></small></div><button class="price"></button></div>')
 const row=content.lastChild,b=row.querySelector('button')
 row.querySelector('span').innerHTML=slot?postcard(slot.state.view):'<svg viewBox="0 0 48 48"><path d="M24 13v22M13 24h22" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>'
 row.querySelector('small').textContent=details
 b.textContent=raw===null?'Save here':'Manage'
 b.setAttribute('aria-label',b.textContent+' · Save '+n)
 b.onclick=()=>raw===null?writeSlot(n,raw):manageSlot(n,raw,slot,details)
 }
 action('Start over',()=>confirmSave('Start over?', 'Save a copy first if you want to come back. Starting over clears your current game but keeps your saved copies and sound settings.', 'Erase my current progress', 'Start over',()=>switchGame(newGame()),()=>saveMenu()))
 content.lastChild.classList.add('resetGame')
}
function storageError(){
 modal('Couldn’t save')
 add('<p>Check that this browser allows storage and has space available. Keep the game open and try again.</p>')
 action('Back to game',()=>dialog.close())
}
function checkSlot(n,raw){
 if(localStorage.getItem(slotKey(n))===raw)return true
 saveMenu('That save changed in another window. Please choose again.')
 return false
}
function writeSlot(n,raw){
 if(!persist())return
 try{
 if(!checkSlot(n,raw))return
 localStorage.setItem(slotKey(n),JSON.stringify({time:Date.now(),state:save}))
 }catch{return storageError()}
 tune([523,659,784])
 saveMenu('✓ Saved to slot '+n+'. Tap Manage to load it later.')
}
function switchGame(state){
 // Reload to recreate the whole world, including the tank, diver, quests and timers.
 if(persist({...state,volume:save.volume,mix:save.mix}))location.reload()
}
function manageSlot(n,raw,slot,details){
 modal('Save '+n)
 add('<p class="slotDetails"></p>')
 $('.slotDetails').textContent=details
 const back=()=>manageSlot(n,raw,slot,details)
 function commit(fn){
 try{if(checkSlot(n,raw))fn()}catch{storageError()}
 }
 if(slot)action('Load this game',()=>confirmSave('Load Save '+n+'?', 'You’ll return to '+places[slot.state.view].name+'. Save your current game in another slot first if you want to keep it.', 'Replace my current game', 'Load game',()=>commit(()=>switchGame(slot.state)),back))
 action('Save here instead',()=>confirmSave('Replace Save '+n+'?', 'Your current game will take the place of this saved copy.', 'Replace Save '+n, 'Save here',()=>writeSlot(n,raw),back))
 action('Erase this save',()=>confirmSave('Erase Save '+n+'?', 'This permanently deletes only Save '+n+'. Your current game and other saves stay safe.', 'Delete Save '+n, 'Erase save',()=>commit(()=>{
 localStorage.removeItem(slotKey(n))
 saveMenu('Save '+n+' is now empty.')
 }),back))
 content.lastChild.classList.add('resetGame')
 action('Back to saves',()=>saveMenu())
 content.lastChild.classList.add('backSave')
}
function confirmSave(title,description,check,label,apply,cancel){
 modal(title)
 add('<p class="slotDetails"></p><label class="confirmSave"><input type="checkbox"><span></span></label>')
 $('.slotDetails').textContent=description
 $('.confirmSave span').textContent=check
 action('Cancel',cancel)
 action(label,apply)
 const button=content.lastChild,box=$('.confirmSave input')
 button.classList.add('resetGame')
 button.disabled=true
 box.onchange=()=>button.disabled=!box.checked
}

function mixer(){
 settingsTabs(1)
 add('<div class="music-art"><span>♫</span><div>'+((dive||run)?'Below the waves':night()?'Moonlit tide':'Morning tide')+'<small>Now playing in '+(run?'Shark Run':dive?sites[dive-1][0]:here().name)+'</small></div><button id="master" class="price"></button></div>')
 function reflect(){
 $('#master').textContent=save.volume?'Mute all':'Sound on'
 $('.music-art small').textContent=save.volume?'Now playing in '+(run?'Shark Run':dive?sites[dive-1][0]:here().name):'All sounds muted'
 $('#sound').classList.toggle('off',!save.volume);$('#sound').setAttribute('aria-label',save.volume?'Settings and saved games':'Settings and saved games · Sound off')
 }
 $('#master').onclick=()=>{save.volume=!save.volume;audio.mix();reflect();persist();if(save.volume)tune([523,784])}
 reflect()
 for(let [key,label,sub] of [['music','Music','Melody and rhythm'],['water','Ocean','Waves and bubbles'],['effects','Game sounds','Catches, coins and buttons']]){
 add('<label class="mixRow"><span><output>'+save.mix[key]+'%</output>'+label+'<small>'+sub+'</small></span><input aria-label="'+label+'" type="range" min="0" max="100" step="5" value="'+save.mix[key]+'"></label>')
 let node=content.lastChild,slider=node.querySelector('input')
 slider.oninput=()=>{save.mix[key]=+slider.value;node.querySelector('output').textContent=slider.value+'%';if(save.mix[key])save.volume=true;reflect();audio.mix();persist()}
 slider.onchange=()=>{if(key==='effects')audio.effect('catch',1)}
 }
 action('Done',()=>dialog.close())
}

$('#sound').onclick=()=>saveMenu()
function tabs(labels,active,actions){
 let bar=document.createElement('div');bar.className='tabs'
 labels.forEach((label,i)=>{let b=document.createElement('button');b.textContent=label;b.classList.toggle('sel',i===active);b.onclick=actions[i];bar.append(b)})
 content.replaceChildren(bar)
}
function add(html){content.insertAdjacentHTML('beforeend',html)}
function action(label,fn){let b=document.createElement('button');b.className='wide';b.textContent=label;b.onclick=fn;content.append(b)}
const chartColors=[['#7cfff1','#00a5dd'],['#98fda4','#12a871'],['#d69bff','#5838be'],['#c8f9ff','#5397e5'],['#ffcf65','#ec4361'],['#58d3ef','#124b86'],['#cc81ff','#4c218e'],['#a9eb61','#045b44']]
function postcard(i){
 let [a,b]=chartColors[i],accent=moods[i][1]
 let motif=[
 '<path fill="#ffeeb2" d="M-3 42Q34 28 55 58H0Z"/><path stroke="#9d5838" stroke-width="5" d="M24 42L20 15"/><path fill="#26ad51" d="M20 17Q0 0 0 24Q8 17 20 17Q6 19 10 34Q20 23 20 17Q35 25 39 30Q41 16 20 17Q38 11 42 15Q36 3 20 17Q15 0 6 4Z"/><path stroke="#935531" stroke-width="3" d="M46 46L50 26"/><path fill="#ff5842" d="M30 26Q50 0 69 32Z"/><path fill="#fff4d4" d="M43 28Q50 11 55 30Z"/>',
 '<path stroke="#ff595c" stroke-width="6" stroke-linecap="round" fill="none" d="M18 53V13M4 25Q4 39 18 39Q32 39 32 23M18 23Q26 24 27 8"/><path fill="#f174ae" d="M52 49Q12 19 43 21Q44 6 58 17Q80 16 64 41Z"/><ellipse cx="52" cy="46" rx="22" ry="6" fill="#ff9fb7"/><circle cx="52" cy="35" r="11" fill="#ffefc3"/><circle cx="48" cy="30" r="3" fill="white"/>',
 '<path fill="#ffe267" d="M41 6A23 23 0 1 0 61 37A21 21 0 0 1 41 6"/><path fill="#fffbb7" d="M48 12L51 20L61 21L54 27L55 36L48 31L39 36L41 27L34 21L44 20Z"/><path fill="#b8eaff" d="M0 60V39L6 30L12 40V60M60 60V43L66 32L72 43V60Z"/>',
 '<path fill="#faffff" d="M0 43Q34 27 78 44V60H0Z"/><path fill="#136e72" d="M4 41L14 22H9L23 2L34 22H29L39 41Z"/><path fill="white" d="M12 19L23 2L33 19ZM7 34L23 18L36 34Z"/><g fill="#fff"><circle cx="51" cy="41" r="13"/><circle cx="51" cy="24" r="10"/></g><path fill="#ed4752" d="M39 21Q51 0 63 21ZM40 30H62V35H40Z"/><circle cx="47" cy="24" r="1.8"/><circle cx="55" cy="24" r="1.8"/><path fill="#ff8116" d="M51 26L42 29H52Z"/>',
 '<circle cx="18" cy="17" r="11" fill="#fff0a1"/><path fill="#714064" d="M0 51Q22 39 29 19H50Q54 33 76 50Z"/><path d="M18 43L31 30L33 21H47L54 34L65 42M39 22L39 31L45 44" stroke="#ff702c" stroke-width="5" fill="none"/><path d="M33 21H47M34 13L29 5M41 13L45 3" stroke="#fff18b" stroke-width="4"/>',
 '<g transform="rotate(-10 36 30)"><path d="M33 37V5" stroke="#74371b" stroke-width="4"/><path fill="#ff5e45" d="M34 4L53 10L34 13Z"/><path fill="#fff2cc" d="M30 11L10 30H30ZM37 16L58 29H37Z"/><path d="M4 33H69L57 49H14Z" fill="#984c2b"/><path d="M7 35H65" stroke="#f9c16a" stroke-width="4"/><g fill="#421e16"><circle cx="26" cy="42" r="3"/><circle cx="45" cy="42" r="3"/></g></g>',
 '<path fill="#373381" d="M2 55Q7 0 37 5Q64 2 73 55Z"/><path fill="#181340" d="M18 55Q22 22 37 22Q55 24 58 55Z"/><path fill="#6ffaff" d="M4 46L11 20L19 48L27 34L28 56L7 57ZM50 58L59 17L69 52Z"/><path fill="#f0b3ff" d="M13 55L19 31L23 56ZM47 55L50 35L58 56Z"/>',
 '<path d="M16 59Q33 31 15 5M38 60Q54 40 37 21M54 60Q67 32 59 6" fill="none" stroke="#0b783f" stroke-width="5"/><g fill="#b1ee53"><ellipse cx="11" cy="21" rx="7" ry="13" transform="rotate(-32 11 21)"/><ellipse cx="29" cy="18" rx="7" ry="14" transform="rotate(22 29 18)"/><ellipse cx="35" cy="36" rx="6" ry="13" transform="rotate(-35 35 36)"/><ellipse cx="56" cy="19" rx="7" ry="13" transform="rotate(-29 56 19)"/><ellipse cx="67" cy="35" rx="6" ry="12" transform="rotate(28 67 35)"/></g>'
 ][i]
 return '<div class="postcard" style="--top:'+a+';--bottom:'+b+';--edgeColor:'+accent+'"><svg viewBox="0 0 76 60" aria-hidden="true">'+motif+'<path d="M0 52Q11 48 24 54T52 54T76 52V60H0Z" fill="'+a+'" opacity=".66"/></svg></div>'
}

function map(){
 if(dive)return diveMenu()
 modal('Island map · '+quest.stars()+' / 25 ★')
 tabs(['Map','Goals','Requests','Shark Run'],0,[map,goals,requests,runMenu])
 let next=save.zone+1
 add('<p>'+ (save.bag.length?'Drop off your fish before you travel.':next<5?'Finish five goals on each island to open the next.':'All five islands are yours to explore!')+'</p>')
 places.forEach((p,i)=>{
 let current=i===save.view,open=i<=save.zone,ready=i===next&&quest.done(i-1)===5
 let el=document.createElement('div');el.className='route'
 let hint=open?quest.done(i)+' / 5 ★ · '+quest.count(i)+' at home':ready?'You have '+save.coins+' coins':'Finish '+places[i-1].name
 el.classList.toggle('current',current)
 el.innerHTML=postcard(i)+'<div>'+p.name+'<small>'+hint+'</small></div><button class="price">'+(current?'Goals':open?'Go':ready?'<svg><use href="#coin"/></svg>'+p.fee:'Locked')+'</button>'
 let b=el.querySelector('button');b.disabled=!current&&(save.bag.length>0||!open&&(!ready||save.coins<p.fee))
 b.onclick=()=>{
 if(current)return goals()
 if(!open){save.coins-=p.fee;save.zone=i}
 save.view=i;persist();dialog.close();populate();hud();player.x=.5*W;player.y=.57*H;arrival();tune([523,659,784,1047]);burst(player.x,player.y)
 }
 content.append(el)
 })
}
function goals(){
 if(dive)return diveMenu()
 let z=save.view,p=here()
 modal(p.name+' · '+quest.done(z)+'/5 ★')
 tabs(['Map','Goals','Requests','Shark Run'],1,[map,goals,requests,runMenu])
 let tips=['Bring 3 fish to the dock at once.','Bring a turtle and a puffer in the same trip.','Upgrade your backpack to hold at least 4.','Look for a pair of Ice sharks and a Beluga.','Upgrade your pack to 5 and include the Golden whale.']
 let hint=!rare()?'Collect '+p.pearls+' pearls to call the '+species[p.ids[4]][0]+'.':!save.seen[p.ids[4]]?'Look near the top for the '+species[p.ids[4]][0]+'.':!save.combo[z]?tips[z]:'Every fish you bring to the dock counts.'
 add('<p>'+hint+'</p>')
 for(let [name,a,b] of quest.goals(z)){
 add('<div class="goal '+(a>=b?'done':'')+'"><b>'+(a>=b?'★':a+'/'+b)+'</b>'+name+(a>=b?'':'<div class="progress"><i style="width:'+min(100,a/b*100)+'%"></i></div>')+'</div>')
 }
 add('<div class="wish">'+p.ids.map(k=>'<span><img alt="'+species[k][0]+'" style="opacity:'+(save.seen[k]?1:.48)+'" src="'+icons[k]+'">'+(save.seen[k]?'✓':'?')+'</span>').join('')+'</div>')
 if(quest.done(z)===5)action(z<4?'Explore the map':'View your aquarium',z<4?map:aquariumView)
 else action('Keep swimming',()=>dialog.close())
}
function requests(){
 let z=save.view
 modal('Visitor requests')
 tabs(['Map','Goals','Requests','Shark Run'],2,[map,goals,requests,runMenu])
 add('<p>Our visitors want to see these friends at '+here().name+'. Take as many trips as you need!</p>')
 for(let [k,n] of quest.order(z)){
 let a=save.orderCatch[z][k]||0
 add('<div class="route"><img src="'+icons[k]+'" alt=""><div>'+species[k][0]+'<small>'+min(n,a)+' / '+n+' brought home</small></div></div>')
 }
 add('<p>Bonus · '+((12+z*6+min(24,2*(save.orders[z]+1)))*(save.look.pet===5?2:1))+' coins<small>Requests filled here · '+save.orders[z]+'</small></p>')
 action('Go fishing',()=>dialog.close())
}
$('#map').onclick=map
$('#mission').onclick=()=>dive?diveMenu():quest.done(save.view)===5?(save.view===save.zone&&save.zone<4?map():requests()):goals()
$('#mission').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goals()}}
function bookTabs(i){tabs(['Book','Aquarium','Backpack','Dives'],i,[journal,()=>aquariumView(),bagView,deepJournal])}
function journal(){
 save.unread=false;persist();hud();modal('Fish book · '+save.seen.filter(Boolean).length+'/'+species.length)
 bookTabs(0)
 add('<p>Bring home 5 of a kind to earn a gold star.</p>')
 for(let [z,p] of places.entries()){
 add('<p style="margin:14px 0 7px">'+p.name+' · '+quest.diversity(z)+'/5</p><div class="grid">'+p.ids.map(k=>{
 let count=save.seen[k]
 return '<div class="entry '+(count?'':'lock')+'"><img alt="" src="'+icons[k]+'">'+(count?species[k][0]:'???')+'<small>'+(count?(count>=5?'★ ':'')+'Home · '+count:k>=20?'Rare guest':'Undiscovered')+'</small></div>'
 }).join('')+'</div>')
 }
}
function bagView(){
 modal('Backpack · '+save.bag.length+'/'+capacity());bookTabs(2)
 add('<p>'+(save.bag.length?'Tap the glass tank on the dock to bring them home.':'Tap a sea creature to catch it.')+'</p><div class="grid">'+save.bag.map(k=>'<div class="entry"><img alt="" src="'+icons[k]+'">'+species[k][0]+'</div>').join('')+'</div>')
 action('Keep swimming',()=>dialog.close())
}
const shades=['#ff802b','#317cff','#ffce32','#f65891','#27c794','#af6bff','#55e1e6','#f05c47']
const colors=['Tangerine','Ocean','Lemon','Rose','Mint','Lilac','Ice','Coral']
const genes=['Plain','Freckles','Ribbon','Pearl','Rainbow']
function family(k){return {k,h:k%8,g:k%3,gen:0}}
function geneName(f){return f.gen?colors[f.h]+' '+genes[f.g]:species[f.k][0]}
const genePics=new Map()
function babyPic(f){
 if(!f.gen)return icons[f.k]
 const key=[f.k,f.h,f.g].join('-')
 if(genePics.has(key))return genePics.get(key)
 // Change the inherited pigments and pattern on the 3D mesh while keeping its face intact.
 let src=photo(()=>{
 let pearlTint=new T.Color(0xfff9f3),m=modelFor(f.k).clone(),part=m.children[0],geo=part.geometry=part.geometry.clone()
 let c=geo.attributes.color,p=geo.attributes.position,col=new T.Color(),base=new T.Color(shades[f.h])
 for(let i=0;i<c.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=c.getX(i),g=c.getY(i),b=c.getZ(i)
 if(max(r,g,b)<.13||min(r,g,b)>.72)continue
 col.copy(base)
 if(f.g===1&&sin(x*.8)*cos((y+z)*.48)>.61)col.set(0xfff9b8)
 if(f.g===2&&cos(x*.55)>.24)col.set(0xf4fdff)
 if(f.g===3)col.lerp(pearlTint,.55+.29*sin(x*.42))
 if(f.g===4)col.setHSL(((x+48)*.024+f.h/8)%1,.98,.59)
 col.multiplyScalar(.48+.56*max(r,g,b));c.setXYZ(i,col.r,col.g,col.b)
 }
 return m
 },'baby'+key,24,1.58,true)
 if(genePics.size>64)genePics.delete(genePics.keys().next().value)
 genePics.set(key,src);return src
}
function parents(){
 return [...species.flatMap((_,k)=>save.seen[k]?[family(k)]:[]),...save.kids[save.view]]
}
function hatch(a,b){
 let base=Math.random()<.5?a:b,other=base===a?b:a,r=Math.random()
 return {k:base.k,h:Math.random()<.72?other.h:Math.floor(Math.random()*8),g:r<.045?4:r<.16?3:Math.random()<.5?a.g:b.g,gen:max(a.gen,b.gen)+1}
}
function nursery(pick=[],result=null){
 let z=save.view,fish=parents(),kids=save.kids[z]
 modal('Nursery · '+kids.length+'/12')
 add('<p>Pick two parents. Babies can inherit a body, color and pattern. Look for rare pearl and rainbow patterns!</p>')
 if(result)add('<div class="route born"><img alt="" src="'+babyPic(result)+'"><div>'+(result.g>=3?'Rare! ':'')+geneName(result)+'<small>Generation '+result.gen+' · Now in '+here().name+'</small></div></div>')
 let fullRoom=kids.length>=12
 if(fullRoom)add('<p>Your nursery is full. Release a grown fish or start a family on another island.</p>')
 else if(fish.length<2&&(!fish.length||save.seen[fish[0].k]<2))add('<p>Bring home at least two animals to get started.</p>')
 add('<div class="breedbar"><button class="wide" id="toTank">Aquarium</button><button class="wide" id="hatchBtn">Hatch · '+pick.length+'/2</button></div><div class="choices hatchery"></div>')
 $('#toTank').onclick=aquariumView
 let hatchBtn=$('#hatchBtn');hatchBtn.disabled=pick.length!==2||fullRoom
 hatchBtn.onclick=()=>{
 if(kids.length>=12||pick.length!==2)return
 let f=hatch(fish[pick[0]],fish[pick[1]])
 kids.push(f);save.genes[f.g]++;persist();audio.effect('hatch');nursery([],f)
 }
 fish.forEach((f,i)=>{
 let b=document.createElement('button'),n=pick.filter(j=>j===i).length
 b.className='choice'+(n?' marked':'')
 b.innerHTML='<img alt="" src="'+babyPic(f)+'"><span>'+geneName(f)+'</span><small>'+(n?'✓ Parent '+(n===2?'×2':''):f.gen?'Gen '+f.gen:save.seen[f.k]+' at home')+'</small>'
 b.onclick=()=>{
 if(fullRoom)return
 let y=dialog.scrollTop
 if(n&&(f.gen||save.seen[f.k]<2||pick.length!==1))pick=pick.filter(j=>j!==i)
 else{if(pick.length===2)pick.shift();pick.push(i)}
 nursery(pick);dialog.scrollTop=y
 }
 $('.hatchery').append(b)
 })
 if(kids.length){
 add('<p style="margin:18px 0 8px">Your family · '+save.genes[3]+' pearl and '+save.genes[4]+' rainbow hatches so far</p>')
 kids.forEach((f,i)=>{
 add('<div class="route"><img alt="" src="'+babyPic(f)+'"><div>'+geneName(f)+'<small>'+species[f.k][0]+' · Gen '+f.gen+'</small></div><button class="price">Release</button></div>')
 let btn=content.lastChild.querySelector('button')
 btn.onclick=()=>{btn.textContent='Sure?';btn.onclick=()=>{kids.splice(i,1);persist();nursery()};setTimeout(()=>{if(btn.isConnected&&btn.textContent==='Sure?')nursery()},5000)}
 })
 }
}
const props=[
 ['Kelp','<path d="M42 74Q0 53 12 19Q40 24 42 74M39 75Q72 62 70 13Q43 25 39 75" fill="#12a86c"/><path d="M41 74Q22 29 47 4Q57 31 41 74" fill="#99e248"/>'],
 ['Coral','<path d="M41 73V15M41 52Q13 52 13 27M41 35Q64 37 64 9M24 47V18M40 59Q65 63 65 45" fill="none" stroke="#ec416b" stroke-linecap="round" stroke-width="10"/><path d="M39 70V14M13 28Q12 41 22 46M64 12L62 22" stroke="#ff9687" stroke-linecap="round" stroke-width="4"/>'],
 ['Treasure','<rect x="7" y="22" width="66" height="50" rx="9" fill="#a54c24" stroke="#70371e" stroke-width="5"/><path d="M7 43H73M19 22V71M61 22V71" stroke="#ffbb24" stroke-width="7"/><rect x="33" y="37" width="15" height="17" rx="3" fill="#fff188"/><circle cx="40" cy="45" r="3" fill="#5b3722"/>'],
 ['Castle','<path d="M8 72V29H24V43H29V16H51V43H56V29H72V72" fill="#afa2ef" stroke="#665aaf" stroke-width="4"/><path fill="#8351ce" d="M2 30L16 9L30 30M25 17L40 0L55 17M50 30L64 9L78 30"/><path fill="#463e86" d="M32 72V58A8 8 0 0 1 48 58V72M36 26H44V39H36Z"/>'],
 ['Star','<path d="M40 11L50 33L75 36L56 51L61 74L40 62L18 74L23 51L5 35L30 33Z" fill="#ff9831" stroke="#df4f2a" stroke-width="5" stroke-linejoin="round"/><circle cx="33" cy="42" r="3"/><circle cx="47" cy="42" r="3"/>'],
 ['Pearl','<path fill="#e573b2" d="M39 66Q-9 37 12 25Q12 8 29 13Q40 0 52 13Q70 12 68 26Q90 32 39 66"/><ellipse cx="40" cy="63" rx="36" ry="11" fill="#fc9dc1"/><circle cx="40" cy="45" r="17" fill="#fff3db"/><circle cx="34" cy="40" r="6" fill="white"/>']
]
const svgProp=i=>'<svg viewBox="0 0 80 80" aria-hidden="true">'+props[i][1]+'</svg>'
const lamps=['Lagoon','Sunset','Moon','Forest','Rose']
function paintTank(scene){
 let design=save.tanks[save.view]
 scene.style.background=['linear-gradient(#94fffa,'+here().theme+' 42%,#084e87)','linear-gradient(#fff2ac,#f79177,#813975)','linear-gradient(#7fbcff,#403187,#171359)','linear-gradient(#c3ffb2,#12bd9f,#034f6a)','linear-gradient(#ffe0fa,#e78edf,#5948a9)'][design.light]
 scene.querySelectorAll('.prop').forEach(m=>m.remove())
 design.items.forEach(({i,x,y},idx)=>{
 let el=document.createElement('div');el.className='prop';el.style.left=x+'%';el.style.top=y+'%';el.dataset.idx=idx;el.innerHTML=svgProp(i);scene.append(el)
 })
}
function aquariumView(edit=false){
 if(typeof edit!=='boolean')edit=false
 let z=save.view,p=here(),design=save.tanks[z],list=p.ids.filter(id=>save.seen[id]),young=save.kids[z]
 let guests=save.aquatic[z],fish=[...young.slice().reverse(),...guests.map(family),...list.map(family)]
 modal(p.name+' aquarium');bookTabs(1)
 add('<div class="breedbar"><button id="design" class="wide">'+(edit?'Done decorating':'Decorate')+'</button><button id="breed" class="wide">Nursery · '+young.length+'</button></div><div class="scene"></div>')
 $('#design').onclick=()=>aquariumView(!edit);$('#breed').onclick=()=>nursery()
 let scene=$('.scene');paintTank(scene)
 for(let i=0;i<12;i++){let dot=document.createElement('i');dot.className='bubble';dot.style.left=(i*37%97)+'%';dot.style.animationDelay=-i*.58+'s';scene.append(dot)}
 let shown=min(12,max(fish.length,quest.count(z)+young.length))
 if(fish.length)for(let i=0;i<shown;i++){
 let f=fish[i%fish.length],img=new Image();img.src=babyPic(f);img.className='swimmer';img.style.width=f.gen?'15%':'19%';img.style.left=(5+i%4*21)+'%';img.style.top=(4+Math.floor(i/4)*23+(i*13%8))+'%';img.style.animationDelay=-i*1.18+'s';scene.append(img)
 }
 if(edit){
 scene.classList.add('arranging')
 add('<small id="tip">Choose an item, then tap the tank. Drag to move it.</small><div class="tools"></div><div class="lights"></div>')
 let tool=0,held=null,choosing=()=>$('.tools').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('marked',tool===i))
 props.concat([['Erase']]).forEach(([label],i)=>{
 let b=document.createElement('button');b.innerHTML=(i<props.length?svgProp(i):'<b>×</b>')+label
 b.onclick=()=>{tool=i;choosing();$('#tip').textContent=i===props.length?'Tap an item to remove it.':'Tap the tank to add '+label.toLowerCase()+'. Drag any item to move it.'}
 $('.tools').append(b)
 });choosing()
 lamps.forEach((label,i)=>{
 let b=document.createElement('button');b.textContent=label;b.classList.toggle('marked',design.light===i)
 b.onclick=()=>{design.light=i;persist();paintTank(scene);$('.lights .marked')?.classList.remove('marked');b.classList.add('marked');tune([660])}
 $('.lights').append(b)
 })
 const point=e=>{let r=scene.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*100,7,93),y:clamp((e.clientY-r.top)/r.height*100,25,98)}}
 scene.onpointerdown=e=>{
 let el=e.target.closest('.prop'),idx=el?Number(el.dataset.idx):-1
 if(tool===props.length){if(idx>=0){design.items.splice(idx,1);paintTank(scene);persist();tune([440])}return}
 if(idx<0){
 if(design.items.length>=24){$('#tip').textContent='Tank full! Erase something to make room.';return}
 idx=design.items.push({i:tool,...point(e)})-1;paintTank(scene);el=scene.querySelector('[data-idx="'+idx+'"]');persist();tune([659,880])
 }
 scene.setPointerCapture(e.pointerId);held={el,item:design.items[idx],start:point(e),x:design.items[idx].x,y:design.items[idx].y}
 }
 scene.onpointermove=e=>{if(!held)return;let a=point(e),{item,el,start,x,y}=held;item.x=clamp(x+a.x-start.x,7,93);item.y=clamp(y+a.y-start.y,25,98);el.style.left=item.x+'%';el.style.top=item.y+'%'}
 scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=()=>{if(held)persist();held=null}
 }else{
 add('<small>'+quest.count(z)+' local animals · '+young.length+' babies · '+guests.length+' visiting kinds<br>'+(fish.length?'Tap the water to feed your fish.':'Bring fish to the dock to fill this tank.')+'</small>')
 scene.onclick=e=>{
 let r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100
 for(let i=0;i<8;i++){let food=document.createElement('i');food.className='food';food.style.left=x+rand()*6-3+'%';food.style.top=y+rand()*9-5+'%';scene.append(food);setTimeout(()=>food.remove(),1300)}
 scene.querySelectorAll('img').forEach((m,i)=>{m.style.left=clamp(x+rand()*36-27,5,76)+'%';m.style.top=clamp(y+rand()*30-14,1,67)+'%'})
 audio.effect('feed')
 }
 action('Visit another island',map)
 }
}
$('#journal').onclick=journal
$('.left .counter:nth-child(2)').onclick=bagView
function shop(){
 modal('Shop · '+save.coins+' coins')
 content.innerHTML='<p>Bring fish home to earn coins from visitors.</p>'
 upgrades.forEach(u=>{
 let [k,name,desc,base,limit]=u,lvl=save[k],cost=price(u),done=lvl>=limit
 let el=document.createElement('div');el.className='item'
 el.innerHTML='<div>'+name+' · '+lvl+'/'+limit+'<small>'+(done?'Fully upgraded!':desc)+'</small></div><button class="price" aria-label="Buy '+name+' for '+cost+' coins">'+(done?'Done':'<svg><use href="#coin"/></svg>'+cost)+'</button>'
 let b=el.querySelector('button');b.disabled=done||save.coins<cost;b.onclick=()=>{
 if(save[k]>=limit||save.coins<price(u))return
 save.coins-=cost;save[k]++;persist();tune([523,784,988,1175]);hud();dialog.close()
 say(name+' upgraded!');burst(player.x,player.y,26)
 };content.append(el)
 })
}
$('#shopBtn').onclick=shop
// The studio shares the game camera angle and renders only when a choice changes.
const closet={
 suit:[['Ocean',0],['Berry',0],['Kelp',2],['Amethyst',7],['Ice',14],['Sunbeam',21]],
 mask:[['Lemon',0],['Rose',0],['Mint',3],['Plum',9],['Snow',16],['Solar',23]],
 hair:[['Swim cap',0],['Top bun',0],['Space buns',0],['Waves',0],['Braids',6],['Blossom',11]],
 pet:[['Solo',0,'Swim by yourself'],['Pip',-1,'Baby seal · +1 coin per catch'],['Sprout',4,'Turtle · Reach farther'],['Poppy',8,'Axolotl · +6 coins per pearl'],['Pebble',13,'Penguin · Swim 25% faster'],['Nova',18,'Narwhal · Double request bonuses'],['Sunny',25,'Dragon · +3 coins per catch and faster swimming']]
}
const names={suit:'Suits',hair:'Hair',mask:'Goggles',pet:'Buddies'}
const earned=n=>n===-1?total()>0:quest.stars()>=n
const rewardCount=()=>Object.values(closet).flat().filter(a=>a[1]&&earned(a[1])).length
function rewardNotice(){
 let n=rewardCount()
 $('#styleBtn').classList.toggle('ready',n>save.wardRead)
 if(n>lastReward){
 let msg=lastReward===0&&total()?'Pip the seal is ready!':'New diver rewards!'
 clearTimeout(rewardTimer);rewardTimer=setTimeout(()=>{if(!dialog.open){say(msg+' Tap the shirt.');tune([784,988,1175])}},1950)
 }
 lastReward=n
}
let rewardTimer,lastReward=rewardCount(),petX=0,petY=0
const pet=group(world),petShade=shadow(),companions={}
function friend(id){return companions[id]??=buddy(id)}
function applyStyle(){
 kid.children[0]?.geometry.dispose();kid.clear()
 let model=diver(save.look);model.children[0].castShadow=false;model.children[0].material=swimMaterial;kid.add(model.children[0])
 pet.clear();petX=petY=0
 if(save.look.pet){let pal=friend(save.look.pet).clone();pal.children[0].castShadow=false;pet.add(pal)}
 pet.visible=petShade.visible=!!save.look.pet
}
function follow(dt){
 if(!save.look.pet)return
 let side=player.x<96*S?1:player.x>W-96*S?-1:lastDir>0?-1:1
 let dx=player.x+side*57*S,dy=clamp(player.y+19*S,64*S,H-24*S)
 let ease=petX?1-Math.exp(-dt*6.4):1
 petX+=(dx-petX)*ease;petY+=(dy-petY)*ease
 place(pet,petX,petY+sin(t*4)*3,17*S,S*.91)
 pet.rotation.y=-side*.22;pet.rotation.z=.1*sin(t*4);put(petShade,petX,petY+10*S,59*S,34*S)
}
const portraits=new Map()
let photoRenderer
function photo(model,key,span=50,wide=1,dispose=false){
 if(portraits.has(key))return portraits.get(key)
 if(!photoRenderer){photoRenderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});photoRenderer.setClearColor(0,0)}
 let size=span>40?248:132
 photoRenderer.setSize(size*wide,size,false)
 let lens=scam.clone();Object.assign(lens,{left:-span*wide,right:span*wide,top:span+(span>40?7:0),bottom:-span+(span>40?7:0)});lens.updateProjectionMatrix()
 let obj=model();studio.add(obj);photoRenderer.render(studio,lens)
 let src=photoRenderer.domElement.toDataURL();studio.remove(obj)
 if(dispose)obj.children[0].geometry.dispose()
 if(portraits.size>70)portraits.delete(portraits.keys().next().value)
 portraits.set(key,src);return src
}
function diverImg(l){return photo(()=>diver(l),'look'+[l.suit,l.mask,l.hair,l.dye,l.skin].join(''),54,1,true)}
function petImg(i){return photo(()=>friend(i),'pet'+i,32)}
function dress(section='suit',preview=null){
 let l=save.look,sel=preview??l[section],item=closet[section][sel],allowed=earned(item[1]),look={...l,[section]:sel}
 clearTimeout(rewardTimer);save.wardRead=rewardCount();persist();$('#styleBtn').classList.remove('ready')
 modal('My diver · '+quest.stars()+' ★')
 let keys=Object.keys(names)
 tabs(Object.values(names),keys.indexOf(section),keys.map(k=>()=>dress(k)))
 add('<div class="dresser"><div class="mirror"><img class="me" src="'+diverImg(look)+'">'+(look.pet?'<img class="pal" src="'+petImg(look.pet)+'">':'')+'</div><div class="choices"></div></div>')
 closet[section].forEach(([name,n],i)=>{
 let b=document.createElement('button'),locked=!earned(n)
 let src=section==='pet'?(i?petImg(i):diverImg(l)):diverImg({...l,[section]:i})
 b.className='choice'+(locked?' locked':'')+(sel===i?' marked':'')
 b.setAttribute('aria-pressed',i===l[section]);b.innerHTML='<img alt="" src="'+src+'"><span>'+name+'</span><small>'+(locked?(n<0?'First fish':n+' ★'):i===l[section]?'✓ On':'Try on')+'</small>'
 b.onclick=()=>{if(!locked){l[section]=i;persist();applyStyle();if(section==='pet'&&i)audio.effect('pet',i);else tune([659,880])}dress(section,i)}
 $('.choices').append(b)
 })
 if(section==='hair'){
 for(let [k,label,colors] of [['dye','Hair',['352234','824322','e26c24','ffcf57','ff5f9f','7f47db']],['skin','Skin',['ffdbb9','ffad62','c57c49','8f5030','5b3025']]]){
 add('<div class="swatches">'+label+'</div>');let row=content.lastChild
 colors.forEach((c,i)=>{let b=document.createElement('button');b.style.background='#'+c;b.setAttribute('aria-label',label+' color '+(i+1));b.textContent=l[k]===i?'✓':'';b.onclick=()=>{l[k]=i;if(k==='dye'&&!l.hair)l.hair=1;persist();applyStyle();dress(section)};row.append(b)})
 }
 }
 let hint=allowed?'Saved automatically.':item[1]<0?'Bring one fish home to unlock Pip.':'Preview only · Finish '+(item[1]-quest.stars())+' more island goals to unlock.'
 add('<div class="note">'+(item[2]?item[2]+'<br>':'')+hint+'</div>')
 action('Back to the water',()=>dialog.close())
}
$('#styleBtn').onclick=()=>dress(save.wardRead<rewardCount()?'pet':'suit')
const sites=[
 ['Shipwreck Cove','Check the broken mast and the cave.',1,2],
 ['Crystal Caves','Search both crystal arches.',2,2],
 ['Kelp Forest','Search the seaweed and the old ship.',3,1]
]
let dive=0,inspect=-1,siteModels={},dark=save.clock>=120?1:0
const night=()=>save.clock>=120
const siteSpecies=sites.map((_,i)=>[29+i*4,30+i*4,31+i*4,32+i*4]),siteIDs=i=>siteSpecies[i]
const nightTypes=[27,28],dayTypes=[25,26],visitorsNow=()=>night()?nightTypes:dayTypes
function changeLight(manual=false){
 $('#timeBtn use').setAttribute('href',night()?'#moon':'#sun')
 $('#timeBtn').setAttribute('aria-label',night()?'Night · switch to day':'Day · switch to night')
 $('#timeBtn').classList.toggle('night',night())
 for(let i of [4,5])if(pool[i]!==fishTarget)setFish(pool[i],pick(i))
 say((night()?'Nightfall · ':'Sunrise · ')+species[pick(4)][0]+' is here!')
 if(manual)tune(night()?[659,523,392]:[392,523,659])
 persist()
}
$('#timeBtn').onclick=()=>{unlock();save.clock=night()?0:120;changeLight(true)}
function clockTick(dt){
 audio.scene(dive?2:night()?1:0)
 let was=night();save.clock=(save.clock+dt)%240
 if(was!==night())changeLight()
 dark+=((night()?1:0)-dark)*min(1,dt*1.9)
 uniforms.night.value=dark;uniforms.dive.value=dive
 sun.intensity=2.06-dark*.94-(dive?.4:0);rim.intensity=1.03+dark*.68
 rim.color.setRGB(.81-dark*.56,.95-dark*.29,1)
}
function diveMenu(){
 modal('Dive spots')
 questCard()
 add('<p>Explore both landmarks in each spot. Different visitors swim by during the day and at night.</p>')
 sites.forEach(([name,desc],i)=>{
 let f=save.finds[i],ids=siteIDs(i)
 add('<div class="route'+(dive===i+1?' current':'')+'">'+postcard(5+i)+'<div>'+name+'<small>'+desc+'</small><small>'+f.filter(Boolean).length+'/2 secrets · '+ids.filter(k=>save.seen[k]).length+'/4 at home</small></div><button class="price">Dive</button></div>')
 content.lastChild.querySelector('button').onclick=()=>goDive(i+1)
 })
 add('<small>You can dive with fish in your bag. Come back up to deliver them to the dock.</small>')
}
function positionDives(){
 if(!dive)return
 let pair=siteModels[dive]
 pair.forEach((obj,j)=>{
 let x=W*(j?.83:.17),y=H*(j?.71:.33)
 place(obj,x,y,0,S*(j?.88:1));obj.rotation.y=j?-.2:.13
 let b=$('#spot'+j);b.style.left=x/W*100+'%';b.style.top=(y-43*S)/H*100+'%'
 let found=save.finds[dive-1][j]
 b.classList.toggle('found',found);b.innerText=found?'✓':'?'
 b.setAttribute('aria-label',(found?'Found · ':'Explore · ')+['','Shipwreck','Cave','Kelp'][sites[dive-1][2+j]])
 })
}
function arrival(){
 $('#toast').style.opacity=0
 $('#timeBtn').animate([{opacity:.55,scale:'.85'},{opacity:1,scale:'1.09'},{scale:'1'}],{duration:560})
 $('#bay').animate([{filter:'brightness(1.6) saturate(.5)'},{filter:'brightness(1) saturate(1)'}],{duration:580})
}
function goDive(n){
 if(dialog.open)dialog.close()
 if(dive)siteModels[dive].forEach(m=>m.visible=false)
 dive=n;inspect=-1;move=fishTarget=null;seeking=false;release()
 for(let obj of [island,aquarium,visitor,pierShadow,...display])obj.visible=!n
 if(n){
 siteModels[n]??=sites[n-1].slice(2).map((k,j)=>{let m=diveProp(k,j);world.add(m);return m})
 siteModels[n].forEach(m=>m.visible=true)
 }
 document.body.classList.toggle('below',!!n)
 $('#diveBtn span').textContent=n?'Surface':'Dive'
 $('#map span').textContent=n?'Spots':'Map'
 $('#map').setAttribute('aria-label',n?'Dive spots':'Island map')
 player.x=W*.5;player.y=H*.57;populate();resize();hud()
 audio.effect(n?'dive':'rise');arrival()
}
$('#diveBtn').onclick=()=>dive?goDive(0):diveMenu()
for(let i=0;i<2;i++)$('#spot'+i).onclick=()=>{
 unlock()
 if(!dive)return
 let obj=siteModels[dive][i]
 if(save.finds[dive-1][i]){
 let f=pool[i+6];if(!f.gone&&!full()){fishTarget=f;inspect=-1}else say(full()?'Surface to empty your bag.':'Your friend will be back soon!');return
 }
 inspect=i;fishTarget=null;move={x:obj.position.x,y:obj.position.z*tilt+40*S}
}
function discover(){
 if(inspect<0||!dive)return
 let j=inspect,obj=siteModels[dive][j]
 if(hypot(player.x-obj.position.x,player.y-obj.position.z*tilt-40*S)>13*S)return
 save.finds[dive-1][j]=true;inspect=-1;move=fishTarget=null
 let k=pick(j+6);setFish(pool[j+6],k);burst(player.x,player.y,25)
 say('Found a '+species[k][0]+'!');tune([523,659,784,1047]);positionDives();persist();hud()
}
function deepJournal(){
 modal('Ocean discoveries')
 tabs(['Islands','Discoveries'],1,[journal,deepJournal])
 add('<p>Watch the sun and moon for visiting fish. Tap Dive to look for hidden friends.</p>')
 for(let i=-1;i<sites.length;i++){
 let ids=i<0?[25,26,27,28]:siteIDs(i)
 add('<p style="margin:15px 0 6px">'+(i<0?'Island visitors':sites[i][0])+'</p><div class="grid four">'+ids.map((k,j)=>{
 let hint=i<0?(j<2?'Day':'Night'):['Day','Night','Left secret','Right secret'][j]
 return '<div class="entry '+(save.seen[k]?'':'lock')+'"><img alt="" src="'+icons[k]+'">'+(save.seen[k]?species[k][0]:'???')+'<small>'+hint+' · '+save.seen[k]+'</small></div>'
 }).join('')+'</div>')
 }
 action('Island book',journal)
}
const spots=[[.818,.49],[.546,.687],[.185,.56],[.625,.37],[.408,.457],[.791,.814],[.33,.694]]
// Shark Run courses live separately from the normal inventory and island quests.
const routes=[
 ['First crossing',[.50,.39,.62,.5],[[0,.21,1],[2,.44,-1]]],
 ['Coral pass',[.5,.68,.36,.56],[[0,.16,-1],[1,.49,1],[2,.78,-1]]],
 ['Moonlit maze',[.5,.32,.71,.42],[[0,.2,1],[1,.88,-1],[2,.4,1]]],
 ['Ice channel',[.5,.73,.29,.63],[[0,.78,-1],[1,.33,1],[1,.83,1],[2,.4,-1]]],
 ['Volcano vault',[.5,.29,.68,.47],[[0,.32,1],[0,.82,1],[1,.25,-1],[2,.12,1],[2,.62,1]]]
]
const crossY=[.82,.605,.39,.169],prizes=[20,30,45,65,100]
const pct=v=>v*100+'%'
let run=null,courseGroup=null,guards=[],nests=[],tokens=[],sharkBody
function questCard(){
 add('<button class="quest-card"><img alt="" src="'+photo(()=>lookout(),'guard',39,1.6)+'"><span>Shark Run<small>Slip past the patrols · '+save.crossings.filter(Boolean).length+'/5 courses</small></span><strong>Play</strong></button>')
 content.lastChild.onclick=runMenu
}
function runMenu(){
 modal('Shark Run')
 if(!dive)tabs(['Map','Goals','Requests','Shark Run'],3,[map,goals,requests,runMenu])
 add('<p>Swim to both pearls, then the chest. Wait in the green kelp and cross behind each shark. Stay out of the yellow beams!</p>')
 routes.forEach(([title],i)=>{
 let done=save.crossings[i],available=i===0||save.crossings[i-1],step=save.checkpoint[i]
 add('<div class="route course">'+postcard(i)+'<div>'+title+'<small>'+(done?'★ Best run · Spotted '+save.bestTags[i]+'×':!available?'Finish '+routes[i-1][0]:step?step+' / 2 pearls saved':prizes[i]+' coins · '+routes[i][2].length+' sharks')+'</small></div><button class="price" '+(!available?'disabled':'')+'>'+(available?(step?'Resume':done?'Replay':'Start'):'Locked')+'</button></div>')
 content.lastChild.querySelector('button').onclick=()=>startRun(i)
 })
 add('<small>Spotted? You return to the last kelp circle and keep your pearls. Your backpack stays safe.</small>')
}
function beamTex(){
 let c=document.createElement('canvas');c.width=384;c.height=230
 let g=c.getContext('2d'),gradient=g.createLinearGradient(0,0,c.width,0)
 gradient.addColorStop(0,'#ffffffff');gradient.addColorStop(.65,'#ffffff9d');gradient.addColorStop(1,'#ffffff48')
 g.beginPath();g.moveTo(0,95);g.lineTo(345,4);g.quadraticCurveTo(409,115,345,226);g.lineTo(0,135);g.closePath()
 g.fillStyle=gradient;g.fill();g.strokeStyle='#ffffffee';g.lineWidth=5;g.setLineDash([11,7]);g.stroke()
 return new T.CanvasTexture(c)
}
function makeCourse(){
 if(courseGroup)return
 courseGroup=group(world);sharkBody=lookout();let map=beamTex()
 for(let i=0;i<5;i++){
 let obj=sharkBody.clone(),beam=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,opacity:.75,depthWrite:false})),sh=shadow()
 obj.children[0].material=finMaterial;obj.children[0].castShadow=false
 beam.rotation.x=-PI/2;courseGroup.add(obj,beam,sh);guards.push({obj,beam,sh})
 }
 for(let j=0;j<4;j++){
 let obj=haven('green'),token=j?haven(j===3?'chest':'pearl'):group()
 let ring=new T.Mesh(new T.RingGeometry(43,48,64),new T.MeshBasicMaterial({color:0x74ffb8,transparent:true,opacity:.92,depthWrite:false}))
 ring.rotation.x=-PI/2
 let pad=new T.Mesh(new T.CircleGeometry(44,48),new T.MeshBasicMaterial({color:0x00896b,opacity:.52,transparent:true,depthWrite:false}))
 pad.rotation.x=-PI/2;courseGroup.add(obj,token,ring,pad);nests.push({obj,ring,pad});tokens.push(token)
 }
}
function checkpoint(j){
 return {x:routes[run.i][1][j]*W,y:crossY[j]*H}
}
function arrangeCourse(){
 if(!run)return
 let scale=min(S,H/675)
 for(let j=0;j<4;j++){
 let p=checkpoint(j),{obj,ring,pad}=nests[j]
 place(obj,p.x,p.y,0,scale);place(ring,p.x,p.y,1,scale*1.2);place(pad,p.x,p.y,.4,scale*1.2)
 place(tokens[j],p.x,p.y,3,scale)
 }
 uniforms.beach.value.set(-2000,-2000)
 let point=checkpoint(run.stage)
 player.x=point.x;player.y=point.y;move=stick=null
}
function startRun(i){
 if(i>0&&!save.crossings[i-1])return
 if(dialog.open)dialog.close()
 let oldDive=dive
 if(dive)goDive(0)
 makeCourse()
 run={i,stage:save.checkpoint[i],tags:save.misses[i],elapsed:0,alert:0,blink:0,returnDive:oldDive,oldX:player.x/W,oldY:player.y/H,hidden:[]}
 for(let obj of [island,aquarium,visitor,pierShadow,treasure,...display,...extraGuests,...pool.flatMap(f=>[f.sh,f.obj]),...landscapes.flatMap(g=>g||[]),rockA,rockB,rockC,...reefShadows]){
 if(obj.visible){run.hidden.push(obj);obj.visible=false}
 }
 biome=i;courseGroup.visible=true
 guards.forEach(({obj,beam,sh},j)=>obj.visible=beam.visible=sh.visible=j<routes[i][2].length)
 release();move=fishTarget=null;seeking=false;inspect=-1
 document.body.classList.add('running')
 $('#courseTitle').textContent=routes[i][0]
 document.documentElement.style.setProperty('--lagoon',moods[i][0])
 document.documentElement.style.setProperty('--deep',moods[i][1])
 $('#toast').style.opacity=0;arrangeCourse();renderGoal();audio.effect('dive');arrival()
}
function renderGoal(){
 let j=run.stage
 $('#shellScore').textContent=j+'/2'
 $('#runText').textContent=j===2?'Swim to the chest!':'Swim to pearl '+(j+1)
 for(let n=1;n<4;n++){
 tokens[n].visible=n>j
 let p=checkpoint(n),marker=$('#mark'+n)
 marker.style.display=n===j+1?'block':'none'
 marker.style.left=pct((p.x+(n===3?83*min(S,H/675):0))/W);marker.style.top=pct((p.y-(n===3?10:65)*min(S,H/675))/H)
 }
}
function endRun(){
 let old=run;if(!old)return
 old.hidden.forEach(m=>m.visible=true);courseGroup.visible=false
 run=null;uniforms.beach.value.set(ix-88*S,iy/tilt-72*S);release();move=null;document.body.classList.remove('running','danger')
 $('#toast').style.opacity=0;$('#target').style.display='none'
 player.x=old.oldX*W;player.y=old.oldY*H
 if(old.returnDive)goDive(old.returnDive)
 else{dressZone();hud();arrival()}
}
function winRun(){
 let {i,tags}=run,first=!save.crossings[i],reward=first?prizes[i]:8
 save.crossings[i]=true;save.checkpoint[i]=save.misses[i]=0
 save.bestTags[i]=min(save.bestTags[i]??Infinity,tags);save.coins+=reward;persist()
 endRun();audio.effect('hatch');modal(i===4?'Patrol champion!':'Treasure found!')
 add('<div class="runWin"><div>'+svgProp(2)+'</div><p>'+routes[i][0]+' · +'+reward+' coins</p><small>'+(tags===0?'Perfect crossing! Nobody spotted you.':'You got both pearls safely home!')+'</small></div>')
 if(i<4)action('Next · '+routes[i+1][0],()=>startRun(i+1))
 action('Back to swimming',()=>dialog.close())
}
function pauseRun(){
 if(!run)return
 modal('Shark Run paused')
 add('<p>Watch which way each shark swims. Wait for its light to pass, then tap the next pearl or chest.</p><p>Green kelp circles are always safe. If a shark spots you, try again from the last circle.</p>')
 action('Keep swimming',()=>dialog.close())
 action('Leave and save',()=>{dialog.close();endRun()})
}
$('#exitRun').onclick=pauseRun
$('#runText').onclick=()=>{if(run)move=checkpoint(run.stage+1)}
function patrol(dt){
 const r=run,scale=min(S,H/675),path=routes[r.i][2]
 r.elapsed+=dt;r.blink=max(0,r.blink-dt)
 let protectedNow=false
 for(let j=0;j<4;j++){
 let p=checkpoint(j),d=hypot(player.x-p.x,player.y-p.y)
 let active=j===r.stage+1
 tokens[j].position.y=4+sin(t*3+j)*2
 nests[j].ring.material.color.setHex(active?0xffef72:0x63ffb5)
 nests[j].ring.material.opacity=active?.88+.12*sin(t*5):.66
 if(d<53*scale)protectedNow=true
 if(active&&d<43*scale){
 if(j===3){winRun();return}
 r.stage=j;save.checkpoint[r.i]=j;persist();renderGoal();burst(p.x,p.y,15);audio.effect('pearl')
 if(move&&hypot(move.x-p.x,move.y-p.y)<68*scale){player.x=p.x;player.y=p.y;move=null}
 }
 }
 let exposed=false,hit=false
 path.forEach(([lane,start,dir],j)=>{
 let {obj,beam,sh}=guards[j]
 let phase=(start+r.elapsed*(.123+r.i*.013+lane*.006))%1
 let x=(-.24+1.48*(dir>0?phase:1-phase))*W,y=H*(crossY[lane]+crossY[lane+1])*.5
 let L=W*(.158+r.i*.009),radius=H*.073,offset=38*scale
 let dx=(player.x-x)*dir,dy=Math.abs(player.y-y)
 let q=(dx-offset)/L
 let inside=!protectedNow&&q>=0&&q<=1&&dy<radius*(.18+.82*q)&&q<.995-.075*(dy/radius)**2
 let bump=!protectedNow&&Math.abs(dx)<49*scale&&dy<31*scale
 if(bump)hit=true
 if(inside)exposed=true
 place(obj,x,y+11*scale,18*scale,1.13*scale);obj.scale.x*=dir;obj.rotation.z=.045*sin(t*3+j)
 put(sh,x,y+15*scale,146*scale,60*scale)
 beam.position.set(x+dir*(offset+L/2),.75,y/tilt);beam.scale.set(dir*L,2*radius/tilt,1)
 beam.material.color.setHex(inside||bump?0xff5844:0xffdd31)
 })
 let old=r.alert
 r.alert=clamp(r.alert+(exposed?dt*(2.9+r.i*.38):-dt*3.5),0,1)
 if(exposed&&old===0)audio.effect('warning')
 document.body.classList.toggle('danger',r.alert>.01)
 $('#lookoutBar i').style.width=pct(r.alert)
 if((hit||r.alert>=1)&&r.blink<=0){
 let p=checkpoint(r.stage);r.tags++;save.misses[r.i]=r.tags;persist()
 burst(player.x,player.y,11);r.blink=1.2;r.alert=0
 player.x=p.x;player.y=p.y;move=null;release()
 say('Spotted! Try the next gap.');audio.effect('spotted')
 }
}
function update(dt){
 if(!run)clockTick(dt)
 else{audio.scene(2);uniforms.dive.value=0;uniforms.night.value=.09}

 t+=dt;uniforms.time.value=t;uniforms.zone.value=run?run.i:save.view
 let z=save.view
 if(!run){
 if(save.helper&&total()>0){save.bank+=dt*save.helper;if(save.bank>=16){save.bank-=16;save.coins+=save.helper+1;persist();hud();visit=1}}
 treasure.visible=!dive&&!rare()
 if(treasure.visible){
 let [sx,sy]=spots[(save.pearls[z]+z)%spots.length]
 clam.x=W*sx;clam.y=H*sy
 place(treasure,clam.x,clam.y+sin(t*3)*3,10,S*1.18);treasure.rotation.z=sin(t*2)*.16
 if(hypot(player.x-clam.x,player.y-clam.y)<43*S&&(seeking||stick)){
 seeking=false;move=null;save.pearls[z]++;save.coins+=save.look.pet===3?9:3;burst(clam.x,clam.y,20);audio.effect('pearl')
 if(rare()){setFish(pool[8],here().ids[4]);say(species[here().ids[4]][0]+' appeared!')}else say('Pearls  '+save.pearls[z]+' / '+here().pearls)
 persist();hud()
 }
 }
 extraGuests.forEach((g,i)=>{g.visible=!dive&&(save.decor>i||quest.count(z)>=(i+1)*8)
 if(g.visible){place(g,ix+(95-i*29)*S,ty+(i%2?18:-14)*S,(31+Math.abs(sin(t*3+i))*2)*S,S*.8);g.rotation.y=1.1}})
 aquarium.scale.set(1+save.decor*.054,1+save.decor*.052,1)

 shoals.forEach((m,i)=>{
 let x=[.23,.07,.73,.9][i]*W+sin(t*.14+i)*39*S,y=[.415,.76,.13,.82][i]*H+cos(t*.31+i)*13*S
 place(m,x,y,-.35,S);m.rotation.y=[.4,-.8,-.4,.9][i];if(i%2)m.scale.x*=-1
 })
 for(let [i,f] of pool.entries()){
 if(f.gone>0){f.gone-=dt;if(f.gone<=0){
 setFish(f,pick(i));f.phase+=1.5
 }else continue}
 if((i===4||i===5)&&f!==fishTarget&&f.k!==pick(i))setFish(f,pick(i))
 let a=t*f.rate*(1+.085*save.view)+f.phase,b=sin(a)
 f.x=f.ax+b*48*S;f.y=f.ay+sin(a*1.65)*23*S
 if(dive){
 if(i===6||i===7){f.x=W*(i===6?.29:.69)+b*36*S;f.y=H*(i===6?.42:.68)+cos(a)*14*S}
 if(i===4||i===5){f.x=W*(i===4?.58:.32)+b*33*S;f.y=H*(i===4?.27:.74)+cos(a)*26*S}
 if(i===2){f.x=.47*W+b*40*S;f.y=.82*H}
 if(i===8){f.x=.57*W+b*63*S;f.y=.44*H}
 if(i===3){f.x=.62*W+b*28*S;f.y=.56*H}
 }
 f.obj.visible=f.sh.visible=true
 place(f.obj,f.x,f.y+10*S,16*S,S*(i===8?(rare()?1.42:1.04):1.24+sin(i*7)*.1))
 let facing=cos(a),flip=facing<0?-1:1
 f.obj.scale.x*=flip;f.obj.rotation.z=.15*cos(a*1.65);f.obj.rotation.y=sin(t*5+i)*.12+flip*(1.-min(1,Math.abs(facing)*3.5))*.87
 put(f.sh,f.x+6*S,f.y+16*S,97*S,49*S)
 }
 }
 let p=player,v=S*(206+44*save.speed)*([4,6].includes(save.look.pet)?1.25:1),moving=false
 if(fishTarget)move={x:fishTarget.x,y:fishTarget.y}
 if(move||stick){
 let dx=stick?stick.x:move.x-p.x,dy=stick?stick.y:move.y-p.y,len=hypot(dx,dy),step=stick?v*dt:min(v*dt,len)
 if(!stick&&len<3){if(fishTarget)catchFish(fishTarget);move=null;fishTarget=null}
 else if(len>.01){p.x+=dx*step/(stick?1:len);p.y+=dy*step/(stick?1:len);moving=true;lastDir=dx/len}
 }
 p.x=clamp(p.x,34*S,W-34*S);p.y=clamp(p.y,66*S,H-34*S)
 if(!run&&!dive&&p.x<tx+90*S&&p.y<ty+73*S){
 if(p.x>tx+44*S&&p.y<ty+44*S)p.x=tx+89*S
 else p.y=ty+73*S
 if(p.x<tx-100*S)p.y=max(p.y,iy+138*S)
 if(move&&!fishTarget&&move.x<tx+90*S&&move.y<ty+73*S)move=null
 }
 if(run)patrol(dt)
 else{
 if(dive)discover()
 if(!dive&&save.bag.length&&hypot(p.x-tx,p.y-ty)<106*S&&!fishTarget&&!seeking)stock()
 if(moving&&!seeking&&inspect<0)for(let f of pool)if(!f.gone&&(!fishTarget||f===fishTarget)&&hypot(f.x-p.x,f.y-p.y)<(44+9*save.net+(save.look.pet===2?16:0))*S){catchFish(f);break}
 }
 target.style.display=move?'block':'none'
 if(move){target.style.left=move.x/W*100+'%';target.style.top=move.y/H*100+'%'}
 place(kid,p.x,p.y+6*S+sin(t*3)*2*S,22*S,S*1.18);kid.rotation.z=sin(t*(moving?10:2.3))*(moving?.095:.037)-lastDir*.12;kid.rotation.y=lastDir*.29
 if(moving)audio.effect('swim')
 atmosphere(dt,p,moving)
 follow(dt);put(myShadow,p.x+3*S,p.y+12*S,105*S,85*S)
 rings.forEach((m,i)=>{let f=(t*.65+i*.5)%1;place(m,p.x,p.y+5*S,0,(31+f*23)*S);m.material.opacity=(1-f)*.86})
 visit=max(0,visit-dt);place(visitor,ix+(126+sin(t*.58)*24)*S,ty+13*S,(27+Math.abs(sin(t*4))*3+(visit?Math.abs(sin(visit*9))*14:0))*S,S*.94);visitor.rotation.y=.5
 display.forEach((d,i)=>{place(d,tx+(-31+i*30+sin(t+i)*8)*S,ty+37*S*tilt,(60+save.decor*1.3+sin(t*2+i)*5)*S,.51*S);if(i%2)d.scale.x*=-1})
 for(let i=bits.length-1;i>=0;i--){let b=bits[i];b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=370*dt;place(b.m,b.x,b.y,22+b.z,5*S*min(1,b.life*3));if(b.life<=0){world.remove(b.m);recycled.push(b.m);bits.splice(i,1)}}
}
applyStyle();populate();resize();hud()
if(saveWarning)say('Couldn’t read your save. Check device storage.')
$('#timeBtn use').setAttribute('href',night()?'#moon':'#sun')
$('#timeBtn').classList.toggle('night',night())

document.addEventListener('visibilitychange',()=>{last=performance.now()})
let last=performance.now()
function frame(now){
 let dt=min(.08,(now-last)/1000);last=now
 if(!dialog.open&&!document.hidden){update(dt);renderer.render(world,cam)}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
