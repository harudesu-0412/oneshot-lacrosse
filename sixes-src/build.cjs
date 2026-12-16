const fs = require('node:fs');
const path = require('node:path');
const es = require('esbuild');

process.chdir(__dirname);
const out = path.resolve('dist');
const template = fs.readFileSync('base.html', 'utf8');
if (template.split('/*GAME*/').length !== 2) throw Error('Expected one /*GAME*/ marker');
const js = es.buildSync({
  entryPoints: ['game.js'], bundle: true, minify: true, write: false
}).outputFiles[0].text;
const licenses = ['three/LICENSE', 'qrcode/license', 'jsqr/LICENSE', 'peerjs/LICENSE']
  .map(file => fs.readFileSync('node_modules/' + file, 'utf8')).join('\n');
const html = template.replace('/*GAME*/', () =>
  '/*' + licenses + '*/\n' + js.replaceAll('</script', '<\\/script'));
fs.mkdirSync(out, { recursive: true });
for (const file of ['apple.png','icon192.png','icon512.png','manifest.webmanifest','sw.js']) {
  fs.copyFileSync(path.join('..','sixes',file),path.join(out,file));
}
fs.writeFileSync(path.join(out,'index.html'),html);
