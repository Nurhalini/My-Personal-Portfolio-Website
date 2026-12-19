// Build a copy of site resources for visitor exports from file:// pages.
const fs = require('node:fs');
const types = {svg:'image/svg+xml', webp:'image/webp', woff:'font/woff'};
const assets = {css:fs.readFileSync('style.css','utf8')};
const paths = ['favicon.svg',...['fonts','assets'].flatMap(dir => fs.readdirSync(dir).map(file=>dir+'/'+file))];
for (const file of paths) {
  const type = types[file.split('.').pop()];
  if(type) assets[file] = 'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
}
fs.writeFileSync('offline-assets.js','window.portableAssets = '+JSON.stringify(assets)+';\n');
