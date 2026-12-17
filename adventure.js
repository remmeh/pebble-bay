// Each destination has four residents and a fifth animal called by collecting pearls.
export const places=[
 {name:'Pebble Bay',ids:[0,1,2,3,20],fee:0,goal:8,pearls:3,theme:'#29cfc3',hint:'Fill your first tank'},
 {name:'Coral Garden',ids:[4,5,6,7,21],fee:35,goal:14,pearls:4,theme:'#31bb80',hint:'Bring a turtle and puffer together'},
 {name:'Moon Reef',ids:[8,9,10,11,22],fee:90,goal:20,pearls:5,theme:'#686ddb',hint:'Bring 4 different kinds together'},
 {name:'Frost Fjord',ids:[12,13,14,15,23],fee:155,goal:26,pearls:6,theme:'#60bde1',hint:'Bring 2 sharks and a beluga together'},
 {name:'Sunset Isles',ids:[16,17,18,19,24],fee:225,goal:35,pearls:7,theme:'#f5915c',hint:'Bring all 5 kinds together'}
]
export const blank=()=>({pearls:[0,0,0,0,0],best:[0,0,0,0,0],combo:[0,0,0,0,0],tokens:[0,0,0,0,0],orders:[0,0,0,0,0],orderCatch:[[],[],[],[],[]],helper:0,decor:0,bank:0,focus:0,view:0,feed:0,lifetime:0,theme:0})
export function createAdventure(s){
 const home=k=>places.findIndex(p=>p.ids.includes(k))
 const count=z=>places[z].ids.reduce((n,id)=>n+s.seen[id],0)
 const diversity=z=>places[z].ids.filter(id=>s.seen[id]>0).length
 function delivery(z,bag){
 let {ids}=places[z],set=new Set(bag)
 s.best[z]=Math.max(s.best[z],set.size)
 if([bag.length>=3,set.has(4)&&set.has(7),set.size>=4,bag.filter(i=>i===14).length>=2&&set.has(15),set.size>=5][z])s.combo[z]=1
 }
 function goals(z){
 let p=places[z],ids=p.ids
 let combo=['Bring 3 fish in one trip',p.hint,p.hint,p.hint,p.hint][z]
 return [
 ['Find all 4 local kinds',ids.slice(0,4).filter(id=>s.seen[id]).length,4],
 ['Tap pink shells for pearls',s.pearls[z],p.pearls],
 ['Bring home the rare guest',s.seen[ids[4]],1],
 [combo,s.combo[z],1],
 ['Stock this aquarium',count(z),p.goal]
 ]
 }
 const done=z=>goals(z).filter(([,a,b])=>a>=b).length
 const stars=()=>places.reduce((v,p,z)=>v+done(z),0)
 function order(z){
 let n=s.orders[z],i=n%4,j=(i+1+Math.floor(n/4)%3)%4,ids=places[z].ids
 return [[ids[i],1+Math.min(2,Math.floor(n/2))],[ids[j],1+n%2]]
 }
 function fulfill(z,bag){
 let wish=order(z),got=s.orderCatch[z]
 for(let k of bag)if(wish.some(([id])=>k===id))got[k]=(got[k]||0)+1
 if(wish.every(([id,n])=>got[id]>=n)){
 s.orders[z]++;s.orderCatch[z]=[];return 12+z*6+Math.min(s.orders[z]*2,24)
 }
 return 0
 }
 return {home,count,diversity,delivery,goals,done,stars,order,fulfill}
}
