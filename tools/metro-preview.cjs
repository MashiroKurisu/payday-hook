'use strict';
// Offline browser download. Keep each scene lazy, including on a direct #detail open.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../projects/metro');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const target=path.resolve(__dirname,'../地铁最后一个座位.html');
const files={};
for(const dir of ['art','sounds']){
  for(const file of fs.readdirSync(path.join(root,dir))){
    const type={'.mp3':'audio/mpeg','.png':'image/png'}[path.extname(file)];
    if(!type)throw Error('未知素材 '+file);
    const key=dir+'/'+file;
    files[key]='data:'+type+';base64,'+fs.readFileSync(path.join(root,key),'base64');
  }
}
let built=false;
const html=read('index.html').replace(/<script src="([\w.-]+)"><\/script>/g,(_,name)=>{
  let js=read(name);
  if(name==='main.js'){
    const marker="file.src='scenes/'+name+'.js';";
    if(!js.includes(marker)||!js.includes('const asset=path=>path;'))throw Error('主入口已修改，请核对内嵌策略。');
    const scenes={};
    for(const key of ['feed','detail'])scenes[key]=read('scenes/'+key+'.js');
    js=js.replace('const asset=path=>path;',()=>'const media='+JSON.stringify(files)+'; const asset=path=>media[path];')
      .replace(marker,()=>'const source='+JSON.stringify(scenes)+';file.textContent=source[name];')
      .replace('document.head.append(file);','document.head.append(file);file.onload();');
    built=true;
  }
  return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
if(!built||/<script\s+src/i.test(html))throw Error('请检查离线包。');
fs.writeFileSync(target,html);
console.log(target,Buffer.byteLength(html),'bytes');
