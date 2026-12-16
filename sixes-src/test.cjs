const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const files = {
  'index.html': 'text/html; charset=utf-8',
  'manifest.webmanifest': 'application/manifest+json',
  'sw.js': 'text/javascript',
  'apple.png': 'image/png', 'icon192.png': 'image/png', 'icon512.png': 'image/png'
};
async function test() {
  assert.deepEqual(fs.readdirSync('dist').sort(), Object.keys(files).sort());
  const server = http.createServer((req,res) => {
    const file = req.url.slice(1) || 'index.html';
    if (!Object.hasOwn(files,file)) return res.writeHead(404).end();
    res.writeHead(200, {'Content-Type':files[file]}).end(fs.readFileSync('dist/'+file));
  });
  await new Promise(resolve => server.listen(0,'localhost',resolve));
  let browser;
  try {
    browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
    const page = await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://localhost:'+server.address().port+'/');
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await page.tap('#play');
    await page.selectOption('#format','2');
    await page.tap('#startMatch');
    await page.waitForSelector('#pause');
    await page.tap('#pause');
    await page.tap('#play');
    await page.waitForSelector('#pause');
    assert.deepEqual(errors, []);
    console.log('PWA, match and resume OK');
  } finally {
    await browser?.close();
    server.close();
  }
}
test().catch(e=>{console.error(e); process.exitCode=1});

