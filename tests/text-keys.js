// Finds every text the code sends through T() (js/i18n/lang.js), so engine-test.js can check that each has a
// Chinese translation. Returns [{ key, file }]; keys look like '{0} used {1}!'.
const fs = require('fs');
const path = require('path');

const unescape = (s) => s.replace(/\\(.)/g, (m, c) => (c === 'n' ? '\n' : c));

function textKeys(files) {
  const found = [];
  for (const file of files) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8').replace(/\r\n/g, '\n');
    let i = 0;
    const skipTo = (end) => { while (src[i] !== end) i += src[i] === '\\' ? 2 : 1; };
    // Reads code up to the end of the file, or to the } that closes a template's ${.
    const code = (inTemplate) => {
      let depth = 0, before = '';
      while (i < src.length) {
        const c = src[i], next = src[i + 1];
        if (c === '/' && next === '/') { const e = src.indexOf('\n', i); i = e < 0 ? src.length : e; continue; }
        if (c === '/' && next === '*') { i = src.indexOf('*/', i) + 2; continue; }
        if (c === '/' && '(,=:[!&|?{};'.includes(before.trimEnd().slice(-1))) { // a regular expression
          for (let set = false, first = true; first || src[i] !== '/' || set; i++) {
            first = false;
            if (src[i] === '\\') i++; else if (src[i] === '[') set = true; else if (src[i] === ']') set = false;
          }
          i++; before = 'x'; continue;
        }
        if (c === "'" || c === '"') {
          const start = ++i; skipTo(c);
          if (/\bT\($/.test(before)) found.push({ key: unescape(src.slice(start, i)), file });
          i++; before = 'x'; continue;
        }
        if (c === '`') {
          const tagged = /\bT$/.test(before);
          i++;
          let key = '', n = 0, start = i;
          while (src[i] !== '`') {
            if (src[i] === '$' && src[i + 1] === '{') { key += `${src.slice(start, i)}{${n++}}`; i += 2; code(true); start = i; }
            else i += src[i] === '\\' ? 2 : 1;
          }
          key += src.slice(start, i++);
          if (tagged) found.push({ key: unescape(key), file });
          before = 'x'; continue;
        }
        if (c === '{') depth++;
        if (c === '}' && depth-- === 0 && inTemplate) { i++; return; }
        before = (before + c).slice(-12);
        i++;
      }
    };
    code(false);
  }
  return found;
}
module.exports = { textKeys };
