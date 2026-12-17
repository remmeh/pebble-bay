// Original score and effects. All sounds are generated locally at the device's sample rate.
const pitch=n=>440*2**((n-69)/12)
const TAU=2*Math.PI
const tracks=[
 // bass, voicing, syncopated melody. Each bar has eight half beats.
 [[41,[57,60,64],[72,0,76,0,79,0,0,76]],[43,[58,62,65],[74,0,0,72,0,69,0,0]],
 [40,[55,59,62],[67,0,71,0,74,76,0,0]],[45,[55,60,64],[72,0,0,0,0,0,0,0]],
 [38,[53,57,60],[69,72,0,0,76,0,74,0]],[43,[53,59,62],[71,0,0,74,0,0,67,0]],
 [36,[52,55,59],[72,0,0,71,0,67,0,0]],[36,[52,57,62],[0,0,0,0,0,0,0,0]]],
 [[45,[55,60,64],[76,0,0,0,72,0,0,0]],[41,[57,60,64],[69,0,0,0,0,0,72,0]],
 [36,[55,59,64],[67,0,0,0,0,0,0,0]],[43,[55,59,62],[0,0,0,0,74,0,71,0]],
 [41,[53,57,64],[72,0,0,69,0,0,0,0]],[40,[55,59,62],[67,0,0,0,71,0,0,0]],
 [38,[53,57,60],[69,0,0,0,0,0,64,0]],[45,[52,55,60],[0,0,0,0,0,0,0,0]]],
 [[38,[53,57,64],[62,0,69,0,0,0,76,0]],[38,[55,60,64],[0,0,0,0,72,0,0,0]],
 [34,[53,57,62],[65,0,0,0,0,0,69,0]],[34,[53,57,60],[0,0,72,0,0,0,0,0]],
 [41,[52,57,60],[69,0,0,0,0,64,0,0]],[36,[52,55,62],[67,0,0,0,0,0,72,0]],
 [38,[53,57,60],[69,0,0,0,65,0,0,0]],[38,[53,57,64],[62,0,0,0,0,0,0,0]]]
]
export function oceanSound(settings){
 let ctx,master,buses={},noise,wet,echo,mode=0,step=0,next=0,noiseNext=0,swell=0,lastSwim=0
 const random=Math.random
 function gain(dest,value=1){let g=ctx.createGain();g.gain.value=value;g.connect(dest);return g}
 function mix(){
 if(!ctx)return
 let now=ctx.currentTime
 master.gain.setTargetAtTime(settings.volume?.82:0,now,.024)
 for(let k in buses)buses[k].gain.setTargetAtTime((settings.mix[k]/100)**1.45,now,.045)
 }
 function begin(){
 try{
 if(!ctx){
 ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-13;limiter.ratio.value=6;limiter.attack.value=.005;limiter.release.value=.24
 limiter.connect(ctx.destination);master=gain(limiter,0)
 for(let k of ['music','effects','water'])buses[k]=gain(master,0)
 noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=random()*2-1
 // A quiet, filtered feedback echo gives the marimba notes space.
 echo=ctx.createDelay(1);echo.delayTime.value=.343
 let low=ctx.createBiquadFilter();low.frequency.value=1550;echo.connect(low)
 wet=gain(buses.music,.19);low.connect(wet);low.connect(gain(echo,.22))
 mix();next=ctx.currentTime+.07;noiseNext=next
 setInterval(schedule,95)
 }
 if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{})
 }catch{}
 }
 function voice(freq,when,duration,level,bus='effects',attack=.006,end=0,send=false){
 if(!ctx||!level||!settings.volume||!settings.mix[bus])return
 const src=ctx.createOscillator(),env=gain(buses[bus],0)
 if(send)env.connect(echo)
 src.frequency.setValueAtTime(freq,when)
 if(end)src.frequency.exponentialRampToValueAtTime(end,when+duration*.78)
 let a=env.gain;a.setValueAtTime(.00001,when);a.linearRampToValueAtTime(level,when+attack);a.exponentialRampToValueAtTime(.00002,when+duration)
 src.connect(env);src.start(when);src.stop(when+duration+.02)
 }
 function mallet(f,at,vol,dur=1,band='music'){
 let dry=band!=='music'
 voice(f,at,dur,vol,band,.009,0,!dry)
 voice(f*2.006,at,dur*.49,vol*.26,band,.004)
 voice(f*3.009,at,dur*.23,vol*.075,band,.003)
 }
 function spray(at,freq,to,duration,level,band='effects',attack=.015,q=.66){
 if(!ctx||!settings.volume||!settings.mix[band])return
 let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=gain(buses[band],0)
 src.buffer=noise;src.loop=true;filter.type='bandpass';filter.Q.value=q
 filter.frequency.setValueAtTime(freq,at);filter.frequency.exponentialRampToValueAtTime(to,at+duration)
 src.connect(filter);filter.connect(g);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+attack);g.gain.exponentialRampToValueAtTime(.00005,at+duration)
 src.start(at,random()*2);src.stop(at+duration+.01)
 }
 function bubble(at,freq,vol,band='effects'){
 voice(freq,at,.14,vol,band,.01,freq*2.45)
 voice(freq*1.64,at+.012,.075,vol*.25,band,.004,freq*3)
 }
 function schedule(){
 if(!ctx||ctx.state!=='running'||document.hidden||!settings.volume)return
 let now=ctx.currentTime
 if(next<now-.05)next=now+.04
 let beat=[.365,.46,.495][mode]
 while(next<now+.23){
 let i=step%8,b=Math.floor(step/8)%8,cycle=Math.floor(step/64)%3
 let [bass,chord,melody]=tracks[mode][b],a=next+(i%2?.017:0)
 if(settings.mix.music){
 if(!i){
 voice(pitch(bass),a,beat*7,.104,'music',.032)
 voice(pitch(bass+12),a,beat*4,.045,'music',.012)
 if(mode)for(let note of chord)voice(pitch(note),a,beat*9,.027,'music',beat*1.9,0,true)
 }
 if(!mode&&(i===0||i===3||i===6))chord.forEach((n,j)=>mallet(pitch(n),a+j*.022,i===0?.046:.034,.76))
 if(mode&&i%2===0)mallet(pitch(chord[(i/2+cycle)%3]),a,.03,2.45)
 if(melody[i]&&!(cycle===2&&b%2===1))mallet(pitch(melody[i]+(cycle===1&&b===3?12:0)),a,mode?.087:.098,mode?2.5:1.34)
 if(!mode&&i%2===1)spray(a,3900,1800,.14,.015,'music')
 }
 step++;next+=beat
 }
 if(swell<now+.18){
 let at=now+.04
 spray(at,mode===2?190:530,mode===2?340:1300,4.8,mode===2?.22:.11,'water',1.41,.63)
 spray(at+.75,mode===2?420:2200,mode===2?145:730,3.7,mode===2?.1:.055,'water',.98)
 swell=now+2.35+random()*.94
 }
 if(noiseNext<now+.15){
 for(let j=0;j<(mode===2?4:2);j++)bubble(now+.08+j*.135,260+random()*340,.021+random()*.018,'water')
 noiseNext=now+(mode===2?1.3:4.4)+random()*2
 }
 }
 function scene(value){
 if(value===mode)return
 mode=value;step=0;next=(ctx?.currentTime||0)+.31;noiseNext=next;swell=next
 if(ctx)wet.gain.setTargetAtTime([.17,.29,.38][mode],ctx.currentTime,.4)
 }
 function tune(notes){
 if(!ctx||!settings.volume)return
 notes.forEach((freq,i)=>mallet(freq,ctx.currentTime+.012+i*.108,.132,i===notes.length-1?1.1:.59,'effects'))
 }
 function effect(kind,value=0){
 if(!ctx||!settings.volume)return
 let a=ctx.currentTime+.006
 switch(kind){
 case 'warning':voice(335,a,.18,.1,'effects',.009,515);break
 case 'spotted':voice(440,a,.21,.13,'effects',.01,294);bubble(a+.17,230,.08);break
 case 'tap':bubble(a,340,.048);break
 case 'swim':if(a-lastSwim<.36)return;lastSwim=a;spray(a,810,245,.3,.069);bubble(a+.06,190+random()*135,.025);break
 case 'catch':spray(a,1600,400,.23,.095);bubble(a,290,.105);bubble(a+.075,480,.077);mallet(pitch([72,76,79,81,84,86,88][value%7]),a+.1,.119,.68,'effects');break
 case 'coin':for(let i=0;i<3;i++){let n=[784,988,1175][i];mallet(n,a+i*.09,.11,.45,'effects');voice(n*1.5,a+.025+i*.09,.28,.032)}break
 case 'pearl':tune([659,988,1318]);voice(1976,a+.19,1.42,.037);break
 case 'hatch':for(let i=0;i<4;i++)bubble(a+i*.067,180+i*96,.078);[523,659,784,1047].forEach((n,i)=>mallet(n,a+.26+i*.115,.14,1.32,'effects'));break
 case 'dive':spray(a,2600,120,.97,.22);for(let i=0;i<8;i++)bubble(a+.083*i,530-46*i,.072);break
 case 'rise':spray(a,220,2300,.8,.15);tune([392,523,784]);break
 case 'pet':voice(540+value*30,a,.21,.1,'effects',.026,832);voice(720+value*16,a+.126,.225,.065,'effects',.026,522);break
 case 'feed':for(let i=0;i<4;i++)bubble(a+i*.09,300+random()*480,.06);break
 }
 }
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(settings.volume)begin()})
 return {begin,mix,effect,tune,scene}
}
