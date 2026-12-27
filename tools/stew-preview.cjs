'use strict';
// Bundle the local edition only. The source project and existing Pages stay untouched.
const fs = require('node:fs');
const path = require('node:path');
const root = fs.realpathSync(path.resolve(__dirname, '../projects/stew'));
const target = path.resolve(__dirname, '../瞪眼食·一筷子吃穷老板.html');
const mime = {'.png':'image/png', '.jpg':'image/jpeg', '.mp3':'audio/mpeg', '.ttf':'font/ttf'};

function source(name) {
  const file = fs.realpathSync(path.resolve(root, name));
  if (!file.startsWith(root + path.sep)) throw new Error('文件超出作品目录 ' + name);
  return file;
}
const read = name => fs.readFileSync(source(name), 'utf8');
const media = Object.create(null);
function collect(folder) {
  for (const entry of fs.readdirSync(source(folder), {withFileTypes:true})) {
    const key = folder + '/' + entry.name;
    if (entry.isDirectory()) collect(key);
    if (!entry.isFile()) continue;
    const type = mime[path.extname(key).toLowerCase()];
    if (type) media[key] = 'data:' + type + ';base64,' + fs.readFileSync(source(key), 'base64');
  }
}

function bundle() {
  collect('art');
  collect('sounds');
  let assetCount = 0, detailCount = 0;
  const script = /<script\s+src=["'](?:\.\/)?([^"']+\.js)["']\s*>\s*<\/script>/gi;
  const html = read('index.html').replace(script, (_, name) => {
    let js = read(name).replace(/function\s+asset\s*\(\s*path\s*\)\s*\{\s*return\s+path\s*;?\s*\}/, () => {
      assetCount++;
      return 'const stewMedia=' + JSON.stringify(media) + ';\n' +
        'function asset(path){if(!stewMedia[path])throw new Error("缺少离线素材 "+path);return stewMedia[path]}';
    });
    if (name === 'scenes/feed.js') {
      const src = /file\.src\s*=\s*['"]scenes\/detail\.js['"]\s*;/;
      const append = /document\.head\.append\(\s*file\s*\)\s*;/;
      if (!src.test(js) || !append.test(js)) throw new Error('请核对手册加载代码');
      js = js.replace(src, () => 'file.textContent=' + JSON.stringify(read('scenes/detail.js')) + ';')
        .replace(append, () => 'document.head.append(file);file.onload();');
      detailCount++;
    }
    // Escape the HTML parser's end tag even inside nested JS string literals.
    return '<script>\n' + js.replace(/<\/script/gi, tag => '<\\/' + tag.slice(2)) + '\n</script>';
  });
  if (assetCount !== 1 || detailCount !== 1 || /<script\b[^>]*\bsrc\s*=/i.test(html)) {
    throw new Error('主脚本、离线素材或手册未完整嵌入，请核对入口文件');
  }
  fs.writeFileSync(target, html, 'utf8');
  console.log('已生成', target, Buffer.byteLength(html, 'utf8'), 'bytes');
}

try { bundle(); }
catch (err) {
  console.error('瞪眼食离线版生成失败。' + err.message);
  process.exitCode = 1;
}
