import * as T from './three.js'
import {RoundedBoxGeometry} from './box.js'
const {sin,cos,PI}=Math, TAU=PI*2
export const tilt=.735, depth=Math.sqrt(1-tilt*tilt)
let seed=834
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export function group(p,x=0,y=0,z=0){let g=new T.Group;g.position.set(x,y,z);p?.add(g);return g}
const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x12151a})
const forms=new Map()
function part(g,geo,c,x,y,z,a=1,b=1,d=1){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(a,b,d);m.userData.color=c;g.add(m);return m
}
const orb=new T.SphereGeometry(1,14,10), bead=new T.SphereGeometry(1,8,6),stone=new T.DodecahedronGeometry(1,0)
export function ball(g,c,x,y,z,w,h=w,d=w){return part(g,w<5?bead:orb,c,x,y,z,w,h,d)}
export function box(g,c,x,y,z,w,h,d,r=2){let key=[w,h,d,r].join(':');if(!forms.has(key))forms.set(key,new RoundedBoxGeometry(w,h,d,1,r));return part(g,forms.get(key),c,x,y,z)}
function rod(g,c,a,b,r,s=r){
 let start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start),mid=start.lerp(end,.5)
 let m=part(g,new T.CylinderGeometry(s,r,v.length(),10),c,mid.x,mid.y,mid.z)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
function line(g,c,pts,r){let path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return part(g,new T.TubeGeometry(path,10,r,6,false),c,0,0,0)}
function loop(g,c,x,y,z,w,h,r){let m=part(g,new T.TorusGeometry(w,r,9,48),c,x,y,z,1,h/w,1);return m}
// Collapse each rigid assembly to a single draw call, with vertex tinting.
export function finish(g){
 g.updateWorldMatrix(true,true)
 let inv=g.matrixWorld.clone().invert(),v=new T.Vector3(),pos=[],nrm=[],rgb=[],ix=[],col=new T.Color
 g.traverse(m=>{if(!m.isMesh)return
 let geo=m.geometry,mx=inv.clone().multiply(m.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mx)
 let a=geo.attributes,base=pos.length/3;col.set(m.userData.color)
 for(let i=0;i<a.position.count;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(mx);pos.push(v.x,v.y,v.z)
 v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();nrm.push(v.x,v.y,v.z)
 let f=.92+.08*v.y;rgb.push(col.r*f,col.g*f,col.b*f)
 }
 if(geo.index)for(let j of geo.index.array)ix.push(base+j);else for(let i=0;i<a.position.count;i++)ix.push(base+i)
 })
 let geo=new T.BufferGeometry
 for(let [k,a] of [['position',pos],['normal',nrm],['color',rgb]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
 geo.setIndex(ix);g.clear();let m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;g.add(m);return g
}
const navy=0x112345,white=0xfffefa,orange=0xff8024,yellow=0xffc523
function eye(g,x,y,z,r){
 ball(g,white,x,y,z,r,r*1.07,r*.73);ball(g,navy,x+r*.11,y+r*.06,z+r*.33,r*.79,r*.86,r*.63)
 ball(g,white,x-r*.1,y+r*.42,z+r*.91,r*.225)
}
export const species=[
 ['Clownfish',0xff7922,0xe54816],['Blue tang',0x2274fd,0xffc519],['Lemon fish',0xffcf24,0xff8720],['Berry bass',0xff4881,0xb02774],
 ['Sea turtle',0x83d044,0x0b9269],['Royal gramma',0x9652ed,0xffb732],['Butterflyfish',0xff9920,0x241b50],['Pufferfish',0xffb733,0x9f5616],
 ['Moon tang',0x4f3ae4,0x2cf9f2],['Candy koi',0xffeee2,0xff3861],['Mint turtle',0x39e8be,0x15769a],['Sunset ray',0xd75cfc,0x712cbc],
 ['Rosy jelly',0xff65ac,0xa541c2],['Snow crab',0xff6749,0xffab53],['Ice shark',0x6aafe4,0x265aa0],['Beluga',0xd8f3ff,0x8ebce5],
 ['Fire goby',0xff5231,0xffcc30],['Emerald ray',0x14ce9a,0x056983],['Star octopus',0xba62fd,0xffb328],['Mango puffer',0xff9033,0xae3d32],
 ['Sunny crab',0xffbc19,0xff7534],['Lagoon octopus',0xff6245,0xffac32],['Galaxy jelly',0xa77dff,0x3b44b7],['Orca',0x172a50,0x263653],['Golden whale',0xffc21c,0xe07b12]
]
species.push(['Sun wrasse',0xffad18,0xfc4860],['Peach koi',0xff9b80,0x802f94],['Lanternfish',0x5f30c3,0x4cfcea],['Starlight ray',0x35abfe,0xefaaff],
 ['Brass bream',0xeab02f,0x6a4121],['Ghost jelly',0xbcf7ff,0x78a3f8],['Captain crab',0xc83636,0xffc329],['Treasure tang',0xffe52c,0xee4a8a],
 ['Prism puffer',0x67ffdf,0x494fdb],['Glow eel',0x6b52d0,0x63ffee],['Gem turtle',0xf389ff,0x9846d8],['Ruby octopus',0xed2c6c,0xffde5c],
 ['Leaf fish',0x9ee242,0x139869],['Dusk shark',0x534583,0xd592f7],['Rose ray',0xff98bd,0xcc4c63],['Tiger koi',0xff9f27,0x23224f])
const shape=[5,9,1,11,2,22,13,8,7,34,10,18,3,14,17,9]
export function fish(id){
 let k=shape[id-25]??id,g=group(),[,c,f]=species[id],p=group(g);p.rotation.x=-.54
 if(id===27){
 line(p,f,[[9,8,0],[12,21,0],[22,19,0]],1.4);ball(p,0xfffb80,22,19,0,4)
 }
 if(k===34){
 line(p,c,[[15,3,0],[0,-3,0],[-13,6,0],[-27,-2,0]],6);ball(p,c,16,4,0,12,10,9);eye(p,19,6,7,4)
 for(let i=0;i<4;i++)ball(p,f,-i*7,-3+sin(i*1.1)*8,6,2)
 return finish(g)
 }
 if([12,18,21,22].includes(k)){
 let jelly=k===12||k===22
 for(let i=-3;i<=3;i++){
 let x=i*4.3
 line(p,i%2?c:f,[[x*.62,0,0],[x,-6,1],[x+3,-12,2],[x+(jelly?0:i*1.8),jelly?-19:-10,1]],jelly?1.7:3)
 ball(p,c,x+(jelly?0:i*1.8),jelly?-19:-10,1,jelly?1.8:3.3)
 }
 ball(p,c,0,6,0,17,15,14)
 if(jelly)ball(p,f,0,0,0,19,5,15)
 for(let i of [-1,1]){eye(p,7*i,7,11,4);ball(p,0xff997d,11*i,3,10,2.3,1,1)}
 ball(p,white,-6,16,9,4,1.5,2).rotation.z=.3
 line(p,navy,[[-3,4,14],[0,2,14],[3,4,14]],.85)
 }else if(k===13||k===20){
 for(let s of [-1,1]){
 for(let i=0;i<3;i++)line(p,f,[[s*8,-3,i*3],[s*(23-i*4),-4-i,1],[s*(24-i*4),-9-i,3]],2)
 line(p,c,[[8*s,0,0],[21*s,3,0],[23*s,9,1]],3)
 ball(p,c,s*23,10,1,6,6,5)
 ball(p,c,s*26,15,1,3,6,3).rotation.z=s*-.4
 ball(p,c,s*20,14,2,2.4,5,3).rotation.z=s*.35
 }
 ball(p,c,0,0,0,17,11,11)
 for(let s of [-1,1])eye(p,s*7,8,7,5)
 line(p,navy,[[-4,1,11],[0,-1,11],[4,1,11]],1)
 }else if([14,15,23,24].includes(k)){
 ball(p,c,0,0,0,24,13,13);ball(p,white,3,-6,0,20,8,12)
 for(let s of [-1,1])ball(p,f,-24,s*6,0,5,10,3).rotation.z=s*.52
 if(k===14||k===23)rod(p,f,[-5,9,0],[-10,23,0],7,.7)
 if(k===23)ball(p,white,5,6,11,5,2,2).rotation.z=.3
 ball(p,f,-4,-6,11,10,4,4).rotation.z=.68
 eye(p,14,3,9,4.3)
 line(p,navy,[[15,-3,9],[18,-4,7],[21,-2,6]],.85)
 if(k===24||k===15)for(let s of [-1,1])line(p,0x81eeff,[[0,12,0],[s*2,20,0],[s*7,21,0],[s*9,18,0]],1.6)
 }else if(k===4||k===10){
 p.rotation.x=-.13
 for(let s of [-1,1]){
 for(let j of [-1,1])ball(p,c,j*10,0,s*14,6,3,j===1?14:8).rotation.y=s*j*.62
 }
 ball(p,f,-2,2,0,19,11,17);ball(p,id===35?0xffc0fe:k===4?0xa5e338:0x91ffe5,-2,3,0,18,11,16)
 for(let i=0;i<6;i++)ball(p,f,-2+cos(i*PI/3)*10,10,sin(i*PI/3)*9,5.8,2.4,5.6)
 ball(p,f,-2,13,0,6.4,2,6.4);ball(p,c,19,3,0,10,9,10)
 for(let s of [-1,1])eye(p,24,6,s*6.1,3.3)
 }else if(k===11||k===17){
 p.rotation.x=.03
 ball(p,c,0,0,0,19,8,18);line(p,f,[[-10,0,0],[-25,2,0],[-39,2,6]],1.8)
 for(let s of [-1,1]){ball(p,c,-3,0,s*14,11,4,21).rotation.y=s*.46;eye(p,11,6,s*7,3.6)}
 }else{
 let fat=(k===7||k===19)?18:13.5
 ball(p,c,0,0,0,21,fat,11.8)
 ball(p,k===1||k===8?0x75cfff:0xffe6ac,2,-fat*.53,0,16,fat*.54,10)
 for(let s of [-1,1]){
 let m=ball(p,f,-23,5*s,0,9,5.4,3.4);m.rotation.z=-s*.67
 }
 ball(p,k===1?navy:f,-3,fat-1,0,10,5,3).rotation.z=-.2
 if([0,2,3,6,9].includes(k))for(let j of [-1,1]){
 let x=j<0?-12:3,b=j<0?.84:1
 let color=k===9?f:k===6?navy:white
 if(k===0)ball(p,0x612442,x,0,0,4.5,14.3*b,12.6*b)
 ball(p,color,x,0,0,k===9?6:3.4,14.55*b,12.85*b)
 }
 if(k===1||k===8){ball(p,navy,-5,4,0,14,9,11.7);ball(p,c,-3,2,0,9,5,12.2)}
 if(k===5)ball(p,f,-10,0,0,11,12,10.5)
 if(k===7||k===19)for(let x of [-12,-4,4])for(let y of [0,8])ball(p,f,x,y,11-(x*x+y*y)/65,1.7)
 ball(p,f,-5,-2,11.5,7,4.7,2.5).rotation.z=.36
 eye(p,12,3,8.3,5.05)
 line(p,navy,[[14,-3.5,8.1],[16.5,-4.6,7],[19,-3.2,5]],.78)
 }
 return finish(g)
}
export function diver({suit=0,hair=0,mask=0,skin=1,dye=0}={}){
 let [body,trim]=[[0x0b4770,0x25e6ff],[0xdc2966,0xffb5d8],[0x0a886c,0xa9fc44],[0x7840d9,0xff76ca],[0x218ae8,0xddffff],[0xf58019,0xffed56]][suit]
 let [frame,glass]=[[yellow,0x79e6fa],[0xff649c,0xffd5ee],[0x34dcad,0xd0fcfc],[0xaa69ff,0xdfd5ff],[white,0x70cfff],[0xff9b1a,0xffed84]][mask]
 let tone=[0xffdbb9,0xffad62,0xc57c49,0x8f5030,0x5b3025][skin],color=[0x352234,0x824322,0xe26c24,0xffcf57,0xff5f9f,0x7f47db][dye]
 let g=group(),p=group(g);p.rotation.x=-.69
 for(let s of [-1,1]){
 box(p,trim,s*10,-28,0,14,18,9,4).rotation.z=s*.25
 ball(p,body,s*8,-18,1,7,12,7)
 ball(p,tone,s*23,-7,2,7,7,7)
 ball(p,body,s*18,-6,2,6,11,6).rotation.z=s*-1.12
 }
 ball(p,body,0,-8,0,16,17,12);box(p,trim,0,-11,11,12,12,4,2)
 ball(p,hair?color:body,0,15,0,26,26,23)
 ball(p,tone,0,12,10,22,20,16)
 for(let s of [-1,1])ball(p,0xff8370,s*14,8,22,4.8,2.4,2)
 box(p,frame,0,19,7,55,13,13,5)
 box(p,frame,0,19,22,51,28,11,9)
 box(p,frame,0,20,24,52,27,11,9)
 box(p,0x114a6e,0,20,27,45,21,9,8)
 box(p,glass,0,20,28,42,18,8,7)
 for(let s of [-1,1]){eye(p,s*9.5,19,30,5.6);ball(p,white,s*15,24,31,3,1.1,1).rotation.z=.3}
 line(p,navy,[[-5,4,25],[0,1.8,26],[5,4,25]],1.25)
 line(p,frame,[[11,3,21],[25,2,17],[29,18,9],[29,39,9]],3)
 rod(p,0xff5239,[29,34,9],[29,42,9],4.1);rod(p,white,[29,33,9],[29,36,9],3.8)
 if(hair){
 for(let i=-2;i<=2;i++)ball(p,color,i*8,36-i*i*.8,13,8,7,8)
 if(hair===1)ball(p,color,0,46,-1,14,13,13)
 for(let s of [-1,1]){
 if(hair===2||hair===4){ball(p,color,s*21,38,0,12);ball(p,trim,s*18,33,12,4.5)}
 if(hair===3||hair===5)for(let j=0;j<5;j++)ball(p,color,s*(23+j*1.25),29-j*9,-3,10-j*.6,11,9)
 if(hair===4)for(let j=0;j<4;j++)ball(p,color,s*(24+sin(j)*6),24-j*9,-3,8-j*.6)
 if(hair===5)for(let j=0;j<5;j++)ball(p,frame,s*17+cos(j*1.257)*5,38+sin(j*1.257)*5,21,4)
 }
 }
 if(suit>1)for(let s of [-1,1])ball(p,trim,s*18,-6,9,3,5,2).rotation.z=-s*.91
 if(mask>=2)for(let s of [-1,1]){ball(p,frame,s*21,30,25,5,mask===5?9:6,4).rotation.z=-s*.5;ball(p,white,s*22,31,29,1.7)}
 return finish(g)
}
function leaf(g,c,x,y,z,a,l,w,h,rise=0){
 let p=group(g,x,y,z);p.rotation.y=a
 let points=[],faces=[]
 for(let i=0;i<=10;i++){
 let t=i/10,ww=(.02+sin(PI*t)**.65)*w*(i===7?.78:1),yy=rise*t+sin(t*PI)*h
 points.push(t*l,yy-ww*.36,-ww,t*l,yy,0,t*l,yy-ww*.36,ww)
 if(i)for(let j=0;j<2;j++){let k=i*3+j;faces.push(k-3,k-2,k,k,k-2,k+1,k,k-2,k-3,k+1,k-2,k)}
 }
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(faces.filter((_,i)=>i%12<6));geo.computeVertexNormals()
 part(p,geo,c,0,0,0)
}
function palm(g,x,y,z,size,dir){
 let p=group(g,x,y,z);p.scale.setScalar(size)
 for(let i=0;i<9;i++){
 let at=t=>[t*t*.38*dir,t*13,0]
 rod(p,i%2?0xab5530:0xc47139,at(i),at(i+1),12-i*.56,9-i*.4)
 }
 for(let i=0;i<11;i++)leaf(p,[0x2db545,0x7ed326,0x3fc737,0x9cdd28][i%4],31*dir,116,0,i*2.4,i<6?92:72,20,32,i<6?-24:9)
 for(let i=-1;i<=1;i++)ball(p,0x924220,31*dir+i*10,107,9-4*i*i,10,12,10)
}
function bush(g,x,y,z,s){
 for(let i=0;i<9;i++)leaf(g,[0x009f6d,0x58d633,0x22bd54][i%3],x,y,z,2.4*i,s*(.5+rand()*.6),s*.26,s*.31,s*rand()*.9)
}
function rock(g,x,y,z,s,c){part(g,stone,c,x,y,z,s,s*(.6+rand()*.32),s*.78).rotation.y=rand()*6}
function flower(g,x,y,z,c){for(let i=0;i<5;i++)ball(g,c,x+cos(i*TAU/5)*5,y,z+sin(i*TAU/5)*5,4.2,3,4.2);ball(g,yellow,x,y+3,z,3.8)}
function star(g,x,y,z,s){
 let p=group(g,x,y,z);p.scale.setScalar(s);ball(p,0xff582b,0,1,0,8,4,8)
 for(let i=0;i<5;i++){let a=i*TAU/5+.27,q=group(p);q.rotation.y=a;rod(q,0xff6034,[3,1,0],[16,1,0],5,1.6);ball(q,0xff6937,15,1,0,2);for(let j=1;j<=3;j++)ball(q,0xffcd63,3.7*j,5.5-j*.9,0,1.35-j*.14)}
}
function beachScene(g,z){
 if(z===0){
 palm(g,56,24,18,.9,-1);palm(g,116,23,-22,.65,1)
 let sunshade=group(g,42,23,74);sunshade.rotation.x=.13
 rod(sunshade,0xe09843,[0,0,0],[0,52,0],2.5)
 for(let j=0;j<10;j++){
 let c=j%2?0xfffaf2:0xff553d
 let segment=new T.ConeGeometry(36,19,2,1,false,j*TAU/10,TAU/10)
 part(sunshade,segment,c,0,43,0)
 let a=(j+.5)*TAU/10
 ball(sunshade,c,32*sin(a),34,32*cos(a),11,4.5,5).rotation.y=a
 }
 ball(sunshade,yellow,0,54,0,4)
 box(g,0x56d9ea,49,16,100,43,2,20,1).rotation.y=.2
 }else if(z===1){
 // A living pink arch with an iridescent pearl at its center.
 for(let j=0;j<10;j++){
 let a=j*.68,x=61+cos(a)*54,h=42+sin(a)*34
 let c=[0xff346f,0xff946b,0xff52bc][j%3]
 for(let s of [-1,1]){
 let pts=[[x,27,31],[x+7,27+h*.36,32],[x+13*s,25+h*.7,32],[x+15*s,29+h,34]]
 line(g,c,pts,5.4);ball(g,0xffc69e,...pts[3],5.6)
 }
 }
 for(let i=-4;i<=4;i++){
 let a=i*.29
 ball(g,i%2?0xf762bb:0xffacce,60+31*sin(a),31+30*cos(a),68,9,26,7).rotation.z=-a
 }
 ball(g,0xffffc9,60,46,87,20);ball(g,white,52,54,103,5)
 ball(g,0xfa75a0,60,27,84,43,9,21)
 for(let i=0;i<9;i++)flower(g,21+i*10,31,94,0xff4982)
 }else if(z===2){
 for(let i=0;i<11;i++){
 let x=(i*47)%118,r=6+i%3*4,h=30+(i*41)%42,c=[0x4faeff,0x9271fb,0xe088ff][i%3]
 part(g,new T.CylinderGeometry(r*.7,r,h,5),c,x,20+h/2,38)
 part(g,new T.ConeGeometry(r*.72,22,5),0x98f6ff,x,31+h,38)
 }
 let p=group(g,61,69,85);p.rotation.x=-.68
 for(let i=0;i<=22;i++){
 let a=1.06+i*(TAU-2.12)/22
 ball(p,0xffd64b,31*cos(a),31*sin(a),0,2+10*sin(PI*i/22))
 }
 for(let j=0;j<5;j++){let a=TAU*j/5;rod(p,0xfff199,[10,3,1],[10+sin(a)*16,3+cos(a)*16,1],6,.6)}
 }else if(z===3){
 for(let [x,b,size] of [[6,25,1.14],[45,14,.9],[92,20,1.04],[126,20,.64]]){
 let p=group(g,x,23,b);p.scale.setScalar(size)
 rod(p,0x805253,[0,0,0],[0,40,0],6)
 for(let j=0;j<3;j++){
 part(p,new T.ConeGeometry(36-j*7,52,9),0x117385,0,41+j*23,0)
 part(p,new T.ConeGeometry(32-j*7,46,9),0xf4ffff,0,49+j*23,0)
 }
 }
 let p=group(g,57,30,86);p.rotation.x=-.41
 ball(p,white,0,0,0,24);ball(p,white,0,33,0,18)
 rod(p,0xe73752,[0,15,0],[0,22,0],20);box(p,0xf64e48,10,6,21,9,28,6)
 ball(p,0xee3955,0,46,0,17,11,17);ball(p,white,0,56,0,6)
 for(let s of [-1,1])ball(p,navy,s*7,34,16,2.6)
 rod(p,orange,[0,30,17],[-6,28,32],4,.6)
 }else{
 let p=group(g,58,24,40)
 part(p,new T.CylinderGeometry(32,82,86,9),0x713f63,0,43,0)
 part(p,new T.CylinderGeometry(31,32,5,9),0xff6730,0,87,0)
 loop(p,0xffb51c,0,90,0,29,29,3).rotation.x=PI/2
 for(let i=0;i<5;i++){
 let q=group(p);q.rotation.y=-1.25+i*.63
 let pts=[[0,91,25],[0,81,36],[5,58,50],[-5,37,64],[0,10,82]]
 line(q,0xf34426,pts,6);line(q,0xffc539,pts.map(([x,y,z])=>[x,y+2,z+4]),2.5)
 }
 palm(g,116,26,17,.54,1);palm(g,-6,27,44,.66,-1)
 }
}
export function shore(zone=0){
 let old=seed;if(zone)seed=490+zone

 let g=group()
 ball(g,[0xffce75,0xf78b82,0x7d68bf,0x87d7fe,0x913457][zone],-88,-24,-72,300,52,238)
 ball(g,[0xffe29b,0xffcebe,0xc89dec,0xf0ffff,0xffa667][zone],-88,-19,-72,297,52,230)
 for(let i=0;i<80;i++){let x=rand()*320-137,z=rand()*228-91,h=52*Math.sqrt(1-((x+88)/297)**2-((z+72)/230)**2)-19
 if(h>2)ball(g,i%2?0xefb864:0xfff0b0,x,h,z,rand()*3+1,1,rand()*3+1)}
 for(let i=0;i<13;i++){let x=rand()*230-110,z=rand()*90-50;rock(g,x,23,z,rand()*24+18,zone===3?0xc9efff:zone===2?0x7765a2:[0x778597,0xa09aa0,0xc4b6a1][i%3]);if(zone!==3&&zone!==2)bush(g,x,31,z+11,42)}
 beachScene(g,zone)
 if(!zone||zone===4){bush(g,8,26,52,32);bush(g,95,23,34,31)}
 for(let i=0;i<6;i++)flower(g,3+rand()*98,31+rand()*7,39+rand()*29,zone===3?white:i%2?0xff4564:0xff8922)
 star(g,78,14,87,.79);star(g,15,7,112,.72)
 for(let i=0;i<11;i++){
 let x=101+i*19
 box(g,[[0xd68b42,0xe89a50,0xf5ab5d,0xe49749],[0xd17058,0xf58969],[0x684297,0x855ab7],[0x73a4c1,0x99c4d8],[0x964758,0xcd5841]][zone][i%(zone?2:4)],x,21,64,18.7,12,111+rand()*6,2.4)
 for(let s of [-1,1])ball(g,0x9b542d,x,27,64+s*43,1.6,1,1.6)
 }
 for(let x of [116,204,289])for(let z of [10,117]){
 rod(g,0x844127,[x,-4,z],[x,40,z],8);rod(g,0xffc172,[x,39,z],[x,43,z],8.3)
 rod(g,0xd48443,[x,43,z],[x,43.6,z],5)
 for(let i=0;i<2;i++)rod(g,0xffdf9f,[x,29+i*4,z],[x,32+i*4,z],8.7)
 }
 let ring=group(g,160,21,120);ring.rotation.x=-.52
 for(let j=0;j<8;j++){let m=part(ring,new T.TorusGeometry(12,4.5,7,6,PI/4),j%2?white:0xff4026,0,0,0);m.rotation.z=j*PI/4}
 for(let x of [116,289]){
 rod(g,0x8d5624,[x,24,10],[x,115,10],2.4)
 ball(g,0xffd55d,x,116,10,4)
 }
 line(g,0x814225,[[116,113,10],[162,103,10],[218,101,10],[289,113,10]],1)
 for(let j=0;j<10;j++){
 let x=124+17.4*j,y=102+11*((j-4.5)/4.5)**2
 part(g,new T.ConeGeometry(7,12,3),[0xff5534,0xffcf27,0x1ad2c6,0xfd689b][j%4],x,y-6,10).rotation.z=PI
 }
 seed=old
 return finish(g)
}
export function tank(){
 let g=group()
 box(g,0x195286,0,4,0,127,14,78,6);box(g,0xffbb37,0,11,0,125,6,77,3)
 box(g,0x0fa6cd,0,36,0,118,50,69,8);box(g,0x24e2ef,0,57,0,117,13,68,5)
 box(g,0x94ffff,0,63,0,124,6,75,3);box(g,0x10cdea,0,66,0,113,3,64,2)
 for(let i=0;i<3;i++)box(g,0xa4ffff,-36+i*8,67.8,3,3.2,.4,38-i*6,.2).rotation.y=-.57
 for(let i=0;i<7;i++)ball(g,0xf9d87a,-42+i*14,15,34,9,3,3)
 for(let i=0;i<6;i++){
 let x=-41+i*15,z=sin(i*4)*16
 ball(g,0x91ffff,x,67.55,z,3+i%4,.5,2)
 ball(g,0xeeffff,x+5,67.6,z+5,1.3,.45,1.2)
 }
 for(let s of [-1,1]){
 box(g,0x81f7ff,s*56,37,33,4,46,4,2)
 box(g,0xbcffff,s*43,45,35,3,17,2,1).rotation.z=-.48
 for(let j=0;j<5;j++)ball(g,0x108fae,s*39+j*5-10,17,35,3,6+rand()*7,2).rotation.z=(2-j)*.29
 }
 for(let i=0;i<11;i++)ball(g,0x91ffff,rand()*86-43,rand()*32+21,35,1+rand()*1.5)
 return finish(g)
}
export function guest(color){
 let g=group()
 for(let s of [-1,1]){ball(g,navy,s*5,4,0,4,5,5);ball(g,0xffb073,s*10,13,0,3.5,5,4)}
 ball(g,color,0,14,0,10,12,9);ball(g,0xffaf70,0,29,0,13,13,13)
 for(let s of [-1,1])ball(g,navy,s*5,29,11,1.7,2.5,1.6)
 ball(g,0x763a24,0,36,-2,14,10,14);ball(g,color,0,40,-1,14,8,14);ball(g,color,0,39,10,15,2.5,10)
 return finish(g)
}
export function reef(kind){
 let g=group()
 for(let i=0;i<19;i++){let x=rand()*225-115,z=rand()*109-57
 rock(g,x,-4,z,17+rand()*31,[0x367e9a,0x44648f,0x60949f,0x3aa7aa][i%4])
 if(i%2)bush(g,x,8,z,28+rand()*16)
 }
 for(let i=0;i<5;i++){
 let p=group(g,i*41-84,10,rand()*82-45),c=[0xff5662,0xff9154,0xc763f6,0xff6a87,0xffb933][(kind+i)%5]
 p.rotation.y=rand()*.94-.47;p.scale.setScalar(.6+rand()*.6)
 for(let j=-1;j<2;j++){
 let x=j*18,h=35+rand()*21
 line(p,c,[[0,0,0],[x*.4,15,0],[x,23,0],[x,h,2]],5);ball(p,c,x,h,2,5)
 for(let s of [-1,1]){
 let dx=x+s*9,y=h-7+rand()*9;line(p,c,[[x,27,2],[dx,31,3],[dx,y,4]],3);ball(p,c,dx,y,4,3)
 }
 }
 }
 for(let i=0;i<9;i++){
 let x=rand()*193-100,z=rand()*75
 rod(g,0x9c65de,[x,10,z],[x,28,z],6,9);rod(g,0xd689ff,[x,28,z],[x,31,z],9);rod(g,0x7439a1,[x,31,z],[x,32,z],6)
 }
 star(g,0,27,38,1.2);return finish(g)
}

export function shell(){
 let g=group(),p=group(g);p.rotation.x=-.62
 for(let i=-3;i<=3;i++){
 let a=i*.345;ball(p,i%2?0xed69bf:0xffa5d5,13*sin(a),-8+13*cos(a),0,5,13,4).rotation.z=-a
 ball(p,0xffcae9,20*sin(a),-8+20*cos(a),3,2,4,1.5).rotation.z=-a
 }
 ball(p,0xf15493,0,-6,3,16,5,10);ball(p,0xfff6bd,0,1,8,8)
 ball(p,white,-3,4,15,2.5);return finish(g)
}
export function scenery(n){
 const g=group()
 if(n===1){
 for(let i=0;i<12;i++){
 let x=rand()*112-56,z=rand()*60-30,h=rand()*55+30
 let c=[0xff6c67,0xff9b24,0xff62b5][i%3]
 line(g,c,[[x,0,z],[x+13,h*.52,z],[x-4,h*.75,z],[x,h,z]],6);ball(g,c,x,h,z,6)
 line(g,c,[[x+8,h*.43,z],[x+21,h*.6,z],[x+23,h*.85,z]],4);ball(g,c,x+23,h*.85,z,4)
 }
 }else if(n===3){
 for(let i=0;i<8;i++){
 let x=rand()*107-55,z=rand()*65-34,w=rand()*25+12,h=rand()*57+34
 part(g,new T.CylinderGeometry(w*.44,w,h,5),0x80d9ff,x,h/2-2,z)
 part(g,new T.CylinderGeometry(w*.46,w*.55,8,5),0xf4ffff,x,h-3,z)
 }
 }else{
 for(let i=0;i<14;i++){
 let x=rand()*135-61,z=rand()*60-31,r=rand()*12+5,h=rand()*38+22
 let c=n===2?[0x7f8cff,0xd988ff,0x52f8ff][i%3]:[0xff7940,0xffd329,0xf53766][i%3]
 part(g,new T.CylinderGeometry(r*.74,r,h,6),c,x,h/2,z)
 part(g,new T.ConeGeometry(r*.74,r*1.6,6),n===2?0x92ebff:0xffbf6a,x,h+r*.8,z)
 }
 }
 return finish(g)
}
export function buddy(i){
 let g=group(),p=group(g);p.rotation.x=-.72
 let c=[0,0xe6f6ff,0x70d78e,0xff9dd1,0x243365,0x9775ff,0xffac20][i]
 ball(p,c,0,-5,0,15,15,12);ball(p,white,0,-7,6,12,11,7)
 ball(p,c,0,5,0,17,15,14)
 for(let s of [-1,1]){
 ball(p,c,s*15,-6,0,5,10,4).rotation.z=s*.94
 if(i===4||i===1)ball(p,white,s*5,4,8,9,10,7)
 if(i===2||i===6){ball(p,c,s*11,16,-1,6);ball(p,0xffce96,s*11,16,3,3)}
 if(i===3)for(let j=-1;j<=1;j++)ball(p,0xfc497b,18*s,6+j*7,0,9,3.1,3).rotation.z=j*s*.54
 if(i===6)rod(p,0xffed75,[8*s,13,0],[13*s,28,0],4,.5)
 eye(p,s*7,6,12.7,3.8);ball(p,0xff8594,s*11,1,12,3,1.6,1.5)
 if(i===4)ball(p,orange,s*7,-17,3,6,3,5)
 if(i===1)for(let j=-1;j<=1;j++)line(p,0x46627c,[[s*5,1+j,15],[s*10,1+j*2,15],[s*15,j*3,15]],.45)
 }
 if(i===5)rod(p,0xffde58,[0,16,3],[0,31,3],5,.25)
 if(i===2)ball(p,0x189f68,0,-4,-7,17,17,8)
 if(i===4)ball(p,orange,0,1,15,4,2.7,3)
 else{ball(p,i===3?0xff628a:navy,0,2,14,2.6,1.7,2);line(p,navy,[[-3,-1,14],[0,-2.6,14],[3,-1,14]],.8)}
 return finish(g)
}
export function diveProp(kind,side){
 let g=group()
 if(kind===1){
 let hull=group(g);hull.rotation.x=-.35;hull.rotation.z=-.23;hull.rotation.y=.17
 for(let i=0;i<6;i++)box(hull,i%2?0x97512e:0xb96932,0,i*10,0,120+i*12,10,54+i*3,4)
 for(let s of [-1,1]){box(hull,0x633a29,s*51,27,39,9,60,6);loop(hull,0xf6b34c,s*25,31,37,10,10,3);ball(hull,navy,s*25,31,37,9,9,1)}
 rod(hull,0x653420,[-23,32,0],[-37,147,0],5)
 box(hull,0xff6847,-13,135,0,44,24,5,3)
 box(hull,0xbd7a3b,-31,105,0,99,6,5)
 for(let j=0;j<5;j++)box(hull,0xffe2ab,-31+j*4,96-j*8,3,70-j*10,9,4)
 }else if(kind===2){
 for(let i=0;i<12;i++){let a=i*PI/11;rock(g,cos(a)*68,6+sin(a)*91,3,31,[0x355885,0x4f579c,0x7473cc][i%3])}
 ball(g,0x112051,0,15,-2,59,74,9)
 for(let i=0;i<6;i++){let x=i%2?56:-56;rod(g,[0x56eaff,0xe295ff,0x867aff][i%3],[x,0,i*5+25],[x+i*5-10,34+i*5,i*5+25],10,0)}
 }else{
 for(let i=0;i<11;i++){let x=i*12-61,h=70+43*sin(i*1.6)
 line(g,0x208f71,[[x,0,0],[x+8,h/2,0],[x,h,0]],3)
 for(let j=1;j<7;j++)ball(g,[0x0fba75,0x77eb62,0x16b3ac][(i+j)%3],x+5+(j%2?7:-7),h*j/6,1,5,17,4).rotation.z=j%2?-.71:.71}
 }
 for(let i=0;i<9;i++)rock(g,i*18-76,0,38+sin(i)*9,14+i%3*6,0x3d759c)
 star(g,19,20,55,1.2)
 return finish(g)
}

// Patrol animals are larger and striped to distinguish them from aquarium sharks.
export function lookout(){
 const g=group(),p=group(g);p.rotation.x=-.45
 const blue=0x426499,ink=0x183655
 ball(p,blue,-4,1,0,39,16,15)
 ball(p,0x638dc4,17,1,0,29,17,16)
 ball(p,0xe8f6fd,12,-8,1,32,10,14)
 for(let d of [-1,1]){
 ball(p,blue,-43,d*10,0,7,18,4).rotation.z=d*.59
 ball(p,0x3f6189,-18,-4,d*15,15,3.5,8).rotation.y=d*.51
 ball(p,0x2e507f,-3,0,d*15,17,4,10).rotation.y=d*.56
 for(let i=0;i<3;i++)ball(p,ink,6-i*5,3,15*d,1.1,5.5,1.2).rotation.z=.25
 }
 rod(p,blue,[-6,13,0],[-15,35,0],11,.85)
 rod(p,0xf1f9ff,[-13,30,0],[-15,35,0],3.6,.8)
 ball(p,0xddeffa,24,6,12,8.4);eye(p,26,6,15,6.7)
 line(p,ink,[[23,-3,14],[30,-6,13],[38,-6,9],[44,-3,5]],1.25)
 for(let j=0;j<3;j++)rod(p,white,[27+j*5,-5.6,14-j*1.6],[28+j*5,-9,14-j*1.6],2.1,.15)
 return finish(g)
}
export function haven(type){
 let g=group()
 for(let j=0;j<13;j++){
 let a=TAU*j/13,x=cos(a)*46,z=sin(a)*34
 let stoneColor=[0x1e8985,0x2baca3,0x44ccaf][j%3]
 ball(g,stoneColor,x,2,z,10,5,10)
 for(let s of [-1,1]){
 let h=(10+6*sin(7*a)+3*s)*(sin(a)>0?.65:1.26)
 ball(g,s===1?0x75ea6e:0x27c88b,x+3*s,h,z,5.1,h+4,5.5).rotation.z=s*.33
 }
 }
 if(type==='chest'){
 box(g,0x864627,0,14,0,59,29,37,5)
 box(g,0xc47732,0,33,0,60,20,37,7)
 box(g,0xffbc22,0,25,0,62,5,39,1.5)
 for(let s of [-1,1])box(g,0xffbe29,s*21,23,0,6,42,40,3)
 box(g,0xffde64,0,22,21,14,15,6,2)
 ball(g,0x663d29,0,23,24,3)
 }else if(type==='pearl'){
 for(let j=-3;j<=3;j++){
 let a=j*.37
 ball(g,j%2?0xee58a8:0xff99c4,sin(a)*17,8+cos(a)*16,-13,6,16,6).rotation.z=-a
 }
 ball(g,0xf195ba,0,9,2,26,8,20);ball(g,0xffefae,0,25,5,16);ball(g,white,-6,35,16,5)
 }
 return finish(g)
}
