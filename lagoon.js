// Painted shallow-water details, drawn once for each aspect ratio and reused by the sea shader.
export function paintBed(canvas,aspect){
 const width=canvas.width=aspect>1?1280:Math.round(1280*aspect),height=canvas.height=aspect>1?Math.round(1280/aspect):1280
 const c=canvas.getContext('2d'),u=Math.min(width/1000,height/730)*1.05
 let state=710
 const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const tau=Math.PI*2
 function oval(x,y,w,h,color,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
 }
 function bloom(x,y,r,colors,ratio=.75){
 let grad=c.createRadialGradient(x,y,0,x,y,r)
 colors.forEach((k,i)=>grad.addColorStop(i/(colors.length-1),k))
 c.save();c.translate(x,y);c.scale(1,ratio);c.translate(-x,-y);oval(x,y,r,r,grad);c.restore()
 }
 function rock(x,y,s,hue){
 c.save();c.translate(x,y);c.rotate(rnd()*.7-.35)
 oval(3,5,s*1.18,s*.67,'#003f6650')
 const grad=c.createLinearGradient(0,-s*.8,0,s*.7);grad.addColorStop(0,hue);grad.addColorStop(.55,'#0f9eaa');grad.addColorStop(1,'#075477')
 oval(0,0,s,.68*s,grad);oval(-s*.32,-s*.34,s*.35,s*.14,'#cbfff567',-.2);c.restore()
 }
 function frond(x,y,size,color){
 c.save();c.translate(x,y)
 for(let j=0;j<8;j++){
 c.save();c.rotate((j-3.5)*.42+rnd()*.34)
 let d=size*(.62+rnd()*.66)
 let g=c.createLinearGradient(0,0,0,-d);g.addColorStop(0,'#04617e');g.addColorStop(.72,color);g.addColorStop(1,'#c6ffd5')
 c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-d*.35,-d*.42,-d*.17,-d*.77,2,-d);c.bezierCurveTo(d*.3,-d*.56,d*.16,-d*.2,0,0);c.fill()
 c.strokeStyle='#c3ffe76b';c.lineWidth=1.15;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-3,-d*.32,0,-d*.79);c.stroke();c.restore()
 }
 c.restore()
 }
 function fan(x,y,s,a,hue,tip){
 c.save();c.translate(x,y);c.rotate(a);c.lineCap='round'
 function grow(d,r,n){
 c.lineWidth=r;c.strokeStyle=n>1?hue:tip;c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(-d*.13,-d*.47,0,-d);c.stroke()
 c.translate(0,-d)
 if(n>0)for(let k of [-1,1]){c.save();c.rotate(k*(.36+rnd()*.56));grow(d*(.66+rnd()*.26),r*.7,n-1);c.restore()}
 }
 grow(s,s*.44,4);c.restore()
 }
 function sponge(x,y,s,color){
 for(let i=0;i<6;i++){
 let a=x+(rnd()-.5)*s*2.3,b=y+(rnd()-.5)*s*1.8,r=s*(.32+rnd()*.49)
 oval(a,b+4,r*1.04,r,'#195287');oval(a,b,r,r*.91,color);oval(a,b-2,r*.61,r*.5,'#2d5390')
 oval(a-r*.5,b-r*.55,.28*r,.13*r,'#fffdce',-.4)
 }
 }
 function star(x,y,r){
 c.save();c.translate(x,y);c.rotate(rnd()*3);c.scale(1,.78)
 for(let j=0;j<5;j++){c.rotate(tau/5);oval(1,2-r*.4,r*.2,r*.63,'#12798466')}
 for(let j=0;j<5;j++){c.rotate(tau/5);oval(0,-r*.4,r*.21,r*.63,'#ff7844')}
 oval(0,0,r*.35,r*.35,'#ff9653')
 for(let j=0;j<5;j++){c.rotate(tau/5);for(let a=0;a<3;a++)oval(0,-r*(.28+.23*a),1.4,1.4,'#ffe8a9')}
 c.restore()
 }
 const gardens=[[.005,.76,1.24],[.08,1,.94],[.99,.897,1.45],[.99,.123,1.12],[.82,0,.67],[.024,.054,1.35],[.97,.48,.66],[.53,1.075,.91]]
 for(let [cx,cy,z] of gardens){
 c.save();c.translate(width*cx,height*cy);c.scale(u*z,u*z)
 bloom(0,0,216,['#ffe79b','#9ce8baee','#68f4d6b0','#6bf5e900'],.86)
 for(let i=0;i<110;i++){
 let a=rnd()*tau,r=rnd()*168
 oval(Math.cos(a)*r,Math.sin(a)*r*.76,1+rnd()*3,.65+rnd()*1.8,i%3?'#fff6bf9c':'#387a8869')
 }
 for(let i=0;i<36;i++){
 let a=rnd()*tau,r=rnd()*96,x=r*Math.cos(a),y=r*Math.sin(a)*.75
 rock(x,y,3+rnd()*20,i%2?'#62dfc9':'#62bdef')
 }
 for(let i=0;i<20;i++){
 let a=rnd()*tau,r=8+rnd()*64,x=r*Math.cos(a),y=r*Math.sin(a)*.79
 if(i%5===0)fan(x,y,12+rnd()*10,a,'#fe526d','#ffbc84')
 else if(i%3===0)sponge(x,y,10+rnd()*6,i%2?'#ce87ff':'#ffc557')
 else frond(x,y,18+rnd()*28,['#6fda59','#25daa1','#16bbb2'][i%3])
 }
 for(let i=0;i<4;i++){let a=rnd()*tau;star(Math.cos(a)*114,Math.sin(a)*87,7+rnd()*10)}
 c.restore()
 }
 // Distant patches are silhouettes under the deeper water.
 for(let i=0;i<13;i++){
 let x=rnd()*width,y=rnd()*height
 bloom(x,y,u*(43+rnd()*74),['#064f8673','#07578e44','#03669c00'],.58)
 }
}
