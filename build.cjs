const fs = require('node:fs');
const path = require('node:path');

const root = fs.realpathSync(__dirname);
const output = path.join(root, '_site');

if (fs.existsSync(output)) {
  const status = fs.lstatSync(output);
  if (path.dirname(output) !== root || !status.isDirectory() || status.isSymbolicLink() || fs.realpathSync(output) !== output) {
    throw new Error('Expected _site to be a build directory inside the project.');
  }
  fs.rmSync(output, { recursive: true });
}

function copy(relative) {
  const destination = path.join(output, relative);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(path.join(root, relative), destination, { recursive: true });
}

for (const file of ['index.html', 'manga.html', 'compiler.js', 'engine.js', 'field.js']) copy(file);
for (const file of fs.readdirSync(path.join(root, 'village'))) {
  if (file.endsWith('.css') || file.endsWith('.mjs') && !file.endsWith('.test.mjs') && file !== 'saves.mjs') copy(`village/${file}`);
}
copy('village/assets');
for (const file of ['three.module.js', 'three.core.js']) copy(`node_modules/three/build/${file}`);
fs.copyFileSync(path.join(root, 'node_modules/three/LICENSE'), path.join(output, 'node_modules/three/LICENSE'));
fs.writeFileSync(path.join(output, '.nojekyll'), '');
