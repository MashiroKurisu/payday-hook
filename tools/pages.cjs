'use strict';
// Publish only the named browser editions, preserving the original game at docs/index.html.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const games = {
  metro: ['clues.js', 'game.js', 'layout.js', 'draw.js', 'main.js'],
  slacker: ['engine.js', 'pixel.js', 'office.js', 'cast.js'],
  stew: ['round.js', 'ink.js', 'pot.js'],
};
const args = process.argv.slice(2);
if (args.some(id => !Object.hasOwn(games, id))) throw new Error('Expected one of ' + Object.keys(games).join(', '));
for (const id of args.length ? new Set(args) : Object.keys(games)) {
  const input = path.join(root, 'projects', id);
  const output = path.join(root, 'docs', id);
  const files = ['index.html', ...games[id], 'scenes/feed.js', 'scenes/detail.js'];
  for (const dir of ['sounds', 'art']) {
    const source = path.join(input, dir);
    if (!fs.existsSync(source)) continue;
    for (const item of fs.readdirSync(source, {withFileTypes: true})) {
      if (item.isFile() && /^[a-z0-9_-]+\.(png|jpg|ttf|mp3)$/i.test(item.name)) {
        files.push(path.join(dir, item.name));
      }
    }
  }
  for (const file of files) {
    const target = path.join(output, file);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.copyFileSync(path.join(input, file), target);
  }
  console.log('docs/' + id + '/', files.length, 'files');
}
