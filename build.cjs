process.chdir(__dirname)
const fs=require('fs'),f=name=>fs.readFileSync(name,'utf8'),uri=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync(name).toString('base64')
let css=f('style.css').replace('round.woff2',uri('round.woff2','font/woff2'))
const mods={}
for(let name of ['three.js','box.js','art.js','lagoon.js','sound.js','sea.js','adventure.js']){
 let code=f(name).replace(/from (['"])\.\/([a-z]+\.js)\1/g,(_,q,key)=>'from "'+mods[key]+'"')
 mods[name]='data:text/javascript;base64,'+Buffer.from(code).toString('base64')
}
let js=f('game.js').replace(/if\('serviceWorker'[\s\S]*/,'').replace(/from (['"])\.\/([a-z]+\.js)\1/g,(_,q,k)=>'from "'+mods[k]+'"')
let html=f('index.html').replace(/<link rel="manifest"[^>]+>/,'').replaceAll('icon.png',uri('icon.png','image/png')).replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script type="module" src="game.js"></script>',()=>'<script type="module">'+js+'</script>')
fs.mkdirSync('exports',{recursive:true})
fs.writeFileSync('exports/Pebble-Bay.html',html)
