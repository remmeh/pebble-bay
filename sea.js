import * as T from './three.js'
import {paintBed} from './lagoon.js'
// One seamless distance field replaces the 9-neighbour search in every water pixel.
function caustics(){
 const size=512,grid=10,points=[],pixels=new Uint8Array(size*size)
 for(let i=0;i<grid*grid;i++)points.push([.5+.39*Math.sin(i*164.8+9),.5+.39*Math.sin(i*76.4)])
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 let u=x*grid/size,v=y*grid/size,a=5,b=5,ix=Math.floor(u),iy=Math.floor(v)
 for(let row=iy-1;row<=iy+1;row++)for(let col=ix-1;col<=ix+1;col++){
 let pt=points[(row+grid)%grid*grid+(col+grid)%grid],dx=col+pt[0]-u,dy=row+pt[1]-v,d=dx*dx+dy*dy
 if(d<a){b=a;a=d}else if(d<b)b=d
 }
 pixels[y*size+x]=Math.min(255,(Math.sqrt(b)-Math.sqrt(a))*255)
 }
 let tex=new T.DataTexture(pixels,size,size,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
export function sea(){
let canvas=document.createElement('canvas'),bed=new T.CanvasTexture(canvas)
bed.flipY=false;bed.minFilter=T.LinearFilter;bed.generateMipmaps=false
let ratio=0
function paint(aspect){if(Math.abs(ratio-aspect)<.025)return;if(ratio)bed.dispose();ratio=aspect;paintBed(canvas,ratio);bed.needsUpdate=true}
let uniforms={bed:{value:bed},hero:{value:new T.Vector2()},pattern:{value:caustics()},night:{value:0},dive:{value:0},zone:{value:0},time:{value:0},size:{value:new T.Vector2()},beach:{value:new T.Vector2()},unit:{value:1}}
let m=new T.ShaderMaterial({uniforms,vertexShader:`
varying vec2 P;
void main(){
vec4 pos=modelMatrix*vec4(position,1.0);P=pos.xz;
gl_Position=projectionMatrix*viewMatrix*pos;
}`,fragmentShader:`
uniform sampler2D pattern,bed;
uniform vec2 hero;
uniform float time,unit,zone,night,dive;
uniform vec2 size,beach;
varying vec2 P;
void main(){
 vec2 uv=P/size,p=P/unit;
 float t=time*.6;
 vec2 q=p+vec2(sin(p.y*.053+t)*3.+sin(p.y*.107-t)*1.9,sin(p.x*.051+t)*3.+cos(p.x*.086+t)*1.7);
 float d=(length((q-beach/unit)/vec2(294.,228.))-1.)*210.;
 float deep=clamp(.02+uv.y*.88+uv.x*.24+.069*sin(q.x*.014+q.y*.009)+.046*cos(q.y*.026),0.,1.);
 vec3 c=mix(vec3(.10,.922,.843),vec3(.004,.55,.86),deep);
 c+=vec3(.00,.052,.045)*sin(q.x*.021+q.y*.013+sin(q.y*.011))*.68;
 c+=vec3(.00,.048,.013)*cos(q.x*.017-q.y*.018-.3*t);
 c=mix(c,vec3(.44,.965,.835),.65*(1.-smoothstep(0.,125.,d)));
 float tint=clamp(deep+.05*sin(q.x*.02+q.y*.017),0.,1.);
 if(zone>3.5)c=mix(vec3(1.,.73,.29),vec3(.82,.13,.39),tint);
 else if(zone>2.5)c=mix(vec3(.84,1.,1.),vec3(.16,.52,.97),tint);
 else if(zone>1.5)c=mix(vec3(.77,.45,.97),vec3(.18,.12,.66),tint);
 else if(zone>.5)c=mix(vec3(.57,.985,.55),vec3(.0,.60,.43),tint);
 float v=texture2D(pattern,(q+vec2(4.*sin(p.y*.028+t),3.*cos(p.x*.037-t)))*.0016).r;
 float lit=.4+.27*sin(q.x*.023+q.y*.017+t)+.24*cos(q.y*.034-t);
 if(dive>.5){
 vec3 deepSea=dive<1.5?vec3(.02,.18,.34):dive<2.5?vec3(.28,.035,.48):vec3(.0,.22,.16);
 float shaft=.5+.5*sin(uv.x*35.+uv.y*5.+time*.35+sin(uv.x*56.));
 vec3 glint=dive<1.5?vec3(.05,.74,.91):dive<2.5?vec3(.88,.37,1.):vec3(.54,.94,.30);
 c=mix(deepSea,glint,.69*(1.-uv.y)+.19*shaft*shaft*(1.-uv.y));
 c+=vec3(.06,.09,.12)*exp(-v*11.);
 }
 float surface=1.-step(.5,dive);
 vec4 stones=texture2D(bed,uv+(q-p)/size*.47);
 vec3 turquoise=mix(stones.rgb,vec3(.13,.82,.80),.11);
 float biome=dive>.5?dive+4.:zone;
 if(biome>.5&&biome<1.5)turquoise=mix(turquoise,turquoise.grb,.57);
 if(biome==2.||biome==6.)turquoise=turquoise.brg*vec3(1.1,.84,1.2);
 if(biome==3.)turquoise=mix(vec3(.6,.95,1.),turquoise.bgr,.42);
 if(biome==4.)turquoise=turquoise.grb*vec3(1.,.78,.67);
 if(biome==7.)turquoise=mix(turquoise,vec3(.14,.58,.08),.58);
 c=mix(c,turquoise,stones.a*mix(.59,.90,surface));
 float v2=texture2D(pattern,q.yx*vec2(.00152,.0019)+vec2(.00095*t,-.002*t)).r;
 float k=exp(-v*20.)+.44*exp(-v2*21.);
 c+=vec3(.51,.38,.34)*lit*(.19*exp(-v*7.)+.22*k)*(.4+.6*surface);
 c+=vec3(.022,.036,.047)*sin(q.y*.16+sin(q.x*.14+t))*.32;
 float foam=abs(d-10.-3.*sin(t*2.+p.x*.05)+v2*8.);
 c=mix(c,vec3(.94,1.,.94),surface*.96*(1.-smoothstep(1.,9.,d+5.*v)));
 c=mix(c,vec3(.89,1.,.96),surface*.71*(1.-smoothstep(0.,3.8,foam)));
 float rim=smoothstep(.29,.74,length(uv-.5));
 c*=1.-rim*.105;
 float reach=length((P-hero)/unit*vec2(1.,.8));
 float glow=exp(-reach*reach*.000032);
 float light=glow*(1.-surface*.56);
 vec3 moon=c*vec3(.46,.415,.62)+vec3(.02,.025,.126);
 if(zone>3.5&&dive<.5)moon+=vec3(.135,.005,.06);
 if(zone>2.5&&zone<3.5&&dive<.5)moon+=vec3(.035,.10,.17);
 moon+=vec3(.03,.17,.21)*light+vec3(.06,.11,.18)*lit*k;
 c=mix(c,moon,night);
 c+=vec3(.04,.09,.07)*light;
 if(dive>.5){
 float beam=uv.x+.34*uv.y+.022*sin(.54*t);
 float shafts=pow(.5+.5*cos(beam*32.+.75*sin(beam*36.)),5.)+.5*pow(.5+.5*sin(beam*71.),6.);
 c+=(dive<1.5?vec3(.13,.26,.31):dive<2.5?vec3(.34,.14,.34):vec3(.27,.36,.096))*shafts*(1.-uv.y)*(1.-.34*night);
 }
 gl_FragColor=vec4(c,1.);
}`})
let water=new T.Mesh(new T.PlaneGeometry(6000,6000),m);water.rotation.x=-Math.PI/2;water.position.y=-1
return {water,uniforms,paint}
}
