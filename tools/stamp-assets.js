// Stamps a version onto every local CSS and JS file that index.html loads, like
// css/style.css?v=1a2b3c4d. The version is a short hash of the file's contents, so when a
// file changes its address changes too, and browsers fetch the new copy instead of using an
// old cached one. Files that didn't change keep their version and stay cached.
//
// Runs before each commit from .githooks/pre-commit. To run it by hand:
//   node tools/stamp-assets.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const htmlPath = path.join(root, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const out = html.replace(/(\b(?:href|src)=")((?:css|js)\/[^"?]+)(?:\?v=[^"]*)?"/g, (m, attr, file) => {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    console.error(`stamp-assets: ${file} is linked from index.html but doesn't exist`);
    process.exitCode = 1;
    return m;
  }
  const hash = crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex').slice(0, 8);
  return `${attr}${file}?v=${hash}"`;
});

if (out !== html) {
  fs.writeFileSync(htmlPath, out);
  console.log('stamp-assets: updated file versions in index.html');
}
