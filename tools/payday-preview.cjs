// Build a self-contained browser demo, outside the game project.
const fs=require('node:fs'), path=require('node:path');
const root=path.join(__dirname,'..','projects','payday');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const sounds=Object.fromEntries(fs.readdirSync(path.join(root,'sounds')).map(name=>[
  name.slice(0,-4),'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'sounds',name)).toString('base64')
]));
const page=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  const code=read(file)
    .replace("new Audio('sounds/'+id+'.mp3')","new Audio(embeddedAudio[id])")
    .replace("el.src='scenes/detail.js';","el.textContent="+JSON.stringify(read('scenes/detail.js'))+";")
    .replace("document.head.append(el);","document.head.append(el);el.onload();");
  return '<script>'+(file==='engine.js'?'const embeddedAudio='+JSON.stringify(sounds)+';':'')+code+'</script>';
});
fs.writeFileSync(path.join(__dirname,'..','打工人捞金记.html'),page);
const site=path.join(__dirname,'..','docs');
fs.mkdirSync(site,{recursive:true});
fs.writeFileSync(path.join(site,'index.html'),page);
