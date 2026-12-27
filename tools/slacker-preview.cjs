'use strict';
// Export an offline, double-clickable edition. Never write to payday's Pages directory.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../projects/slacker');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const soundFiles=fs.readdirSync(path.join(root,'sounds')).filter(f=>f.endsWith('.mp3'));
const audio=Object.fromEntries(soundFiles.map(f=>[path.basename(f,'.mp3'),
  'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'sounds',f)).toString('base64')]));
const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  const code=read(file)
    .replace("new Audio('sounds/'+id+'.mp3')","new Audio(inlineAudio[id])")
    .replace("file.src='scenes/detail.js';",()=> 'file.textContent='+JSON.stringify(read('scenes/detail.js'))+';')
    .replace('document.head.append(file);','document.head.append(file);file.onload();');
  return '<script>'+(file==='engine.js'?'const inlineAudio='+JSON.stringify(audio)+';':'')+code+'</script>';
});
if(/<script src=|file\.src=|new Audio\('sounds/.test(html))throw new Error('Offline packaging incomplete');
const target=path.resolve(__dirname,'../别让老板发现我摸鱼.html');
fs.writeFileSync(target,html);
console.log('Built',target,Buffer.byteLength(html),'bytes');
