// Languages. The code is written in English, and every text the player sees goes through T(), which
// returns it as is in English and looks it up in ZH_TEXT (zh-text.js) in Chinese.
//
//   T('Save')                          a plain text; the key is the text itself
//   T`${name} used ${move}!`           a text with values; the key is '{0} used {1}!'
//
// The Chinese text puts {0}, {1}... wherever its word order needs them, and may leave one out (a plural "s").
// Names and descriptions in the data files (Pokémon, moves, items...) switch by themselves: see zh-data.js.
// This file loads first. A text with no translation shows in English; tests/engine-test.js looks for those.

const LANG_KEY = 'kanto-quest-lang'; // kept apart from the save, so it also works on the title screen
const LANGS = ['en', 'zh'];
let LANG = 'en';
try { if (LANGS.includes(localStorage.getItem(LANG_KEY))) LANG = localStorage.getItem(LANG_KEY); } catch (e) { /* storage unavailable */ }

function applyLang() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = LANG === 'zh' ? 'zh-Hans' : 'en';
  document.title = T("Champion's Journey");
}
function setLang(lang) {
  LANG = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* storage unavailable */ }
  applyLang();
}

function T(text, ...values) {
  const plain = typeof text === 'string';
  if (LANG === 'en') return plain ? text : String.raw({ raw: text }, ...values);
  const key = plain ? text : text.reduce((out, part, i) => `${out}{${i - 1}}${part}`);
  const zh = ZH_TEXT[key];
  if (zh === undefined) return plain ? text : String.raw({ raw: text }, ...values);
  return zh.replace(/\{(\d+)\}/g, (m, i) => values[i]);
}

// Names the code also uses as ids, so they are only translated when shown.
const zhName = (table, name) => (LANG === 'zh' && ZH_NAMES[table][name]) || name;
const typeName = (type) => zhName('types', type);        // 'Fire'
const className = (cls) => zhName('classes', cls);       // 'Bug Catcher'
const personName = (name) => zhName('people', name);     // 'Brock', 'Joey'
const trainerName = (t) => `${className(t.cls)} ${personName(t.name)}`;
