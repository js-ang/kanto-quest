// Tests accounts and syncing (js/ui/account.js) with several "devices" and a stand-in for Firebase.
// Run: node tests/account-test.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const { fakeFirebase } = require('./fake-firebase');

let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.log('FAIL:', msg); } };
const scripts = [...fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/<script src="(js\/[^?"]+)/g)].map((m) => m[1])
  .filter((f) => !/screens|battle-ui|stage-art|stages|tera-sprite|\/fx\//.test(f)).map((f) => new vm.Script(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), { filename: f }));

// A browser with its own storage, just complete enough to run the save and account code.
function device(db) {
  const store = {}, el = () => ({ classList: { add() {}, remove() {} }, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], remove() {} });
  const d = { store, online: true, loseAnswers: false, asked: 0, answer: 'up' };
  const ctx = vm.createContext({
    console, Math, Date, JSON, Set, Map, URLSearchParams, AbortController, setTimeout, clearTimeout,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { addEventListener() {}, getElementById: () => el(), querySelector: () => null, querySelectorAll: () => [], createElement: el, body: { appendChild() {} }, documentElement: {} },
    addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), Image: function () {}, render() {},
    fetch: async (url, o) => {
      if (!d.online) throw new TypeError('offline');
      const r = db.handle({ method: o.method || 'GET', url, body: o.body ? String(o.body) : '', headers: Object.fromEntries(Object.entries(o.headers || {}).map(([k, v]) => [k.toLowerCase(), v])) });
      if (d.loseAnswers) throw new TypeError('answer lost');
      return { ok: r.status < 300, status: r.status, json: async () => JSON.parse(JSON.stringify(r.body)) };
    },
  });
  ctx.window = ctx;
  scripts.forEach((s) => s.runInContext(ctx));
  d.run = (code) => vm.runInContext(code, ctx);
  d.run("FIREBASE.apiKey = FIREBASE.projectId = 'fake'");
  ctx.askPlayer = () => { d.asked++; return Promise.resolve(d.answer); };
  d.run('chooseSave = () => askPlayer()');
  d.login = async (name = 'signInWithPassword', email = 'red@example.com') => {
    await d.run(`authCall('${name}', { email: '${email}', password: 'pikachu25', returnSecureToken: true }).then((r) => setAccount({ uid: r.localId, email: r.email, idToken: r.idToken, expires: expiry(+r.expiresIn), refreshToken: r.refreshToken, synced: null, sent: [] }))`);
    return d.run('syncSave()');
  };
  d.start = (starter) => d.run(`S = newGameState(${starter}); ui.screen = 'hub'; saveGame()`);
  d.play = (money) => d.run(`S.money = ${money}; saveGame()`);
  d.money = () => (store['kanto-quest-save-v1'] ? JSON.parse(store['kanto-quest-save-v1']).money : null);
  return d;
}
// Auto heal: a new game starts with it on, a save from before it gets it (and a healed team), and off stays off.
{
  const d = device(fakeFirebase());
  d.start(4);
  const load = (code) => d.run(`(() => { const st = JSON.parse(JSON.stringify(S)); st.party[0].hp = 0; ${code}; const r = readSave(JSON.stringify(st)); return r.autoHeal + ' ' + (r.party[0].hp > 0); })()`);
  check(d.run('S.autoHeal') === true && load('delete st.autoHeal') === 'true true' && load('st.autoHeal = false') === 'false false' && load('') === 'true false', 'Auto heal in saves');
}
const cloudMoney = (db) => JSON.parse(Object.values(db.docs)[0].fields.save.stringValue).money;

(async () => {
  const db = fakeFirebase();
  const pc = device(db), phone = device(db);
  // First sign-up: the guest's progress moves into the account, and shows up on a second device.
  pc.start(4); pc.play(111);
  check(await pc.login('signUp') && cloudMoney(db) === 111, 'sign up did not upload the progress on the device');
  check(await phone.login() && phone.money() === 111 && !phone.asked, 'log in on an empty device did not bring the progress');
  phone.run("S = loadGame(); ui.screen = 'hub'");
  // Playing on one device, then the other.
  phone.play(222);
  check(await phone.run('uploadSave()') && cloudMoney(db) === 222, 'progress was not uploaded');
  check(await pc.run('syncSave()') && pc.money() === 222 && pc.run('S.money') === 222 && !pc.asked, 'the first device did not take the newer progress');
  // Both played: the player is asked, whichever answer they give, and also when an upload finds out.
  for (const [answer, want] of [['up', 333], ['down', 444]]) {
    pc.play(333); phone.play(444); await phone.run('uploadSave()');
    pc.answer = answer; pc.asked = 0;
    check(await pc.run('uploadSave()') && pc.asked === 1 && pc.money() === want && cloudMoney(db) === want, `both devices played, answer ${answer}: device ${pc.money()}, account ${cloudMoney(db)}, asked ${pc.asked}`);
    phone.asked = 0; await phone.run('syncSave()');
    check(phone.money() === want && !phone.asked, 'the other device did not follow the choice ' + answer);
  }
  // Offline: play goes on, then it syncs.
  pc.online = false; pc.play(555);
  check(!(await pc.run('uploadSave()')) && pc.run('syncState') === 'offline' && pc.money() === 555, 'offline play');
  pc.online = true;
  check(await pc.run('uploadSave()') && cloudMoney(db) === 555, 'did not sync after being offline');
  // An upload arrives but its answer is lost: that must not look like another device's progress, even after more play.
  pc.asked = 0; pc.loseAnswers = true; pc.play(666); await pc.run('uploadSave()'); pc.play(667); await pc.run('uploadSave()');
  pc.loseAnswers = false; pc.play(668);
  check(await pc.run('uploadSave()') && !pc.asked && cloudMoney(db) === 668, `lost answer: asked ${pc.asked}, account ${cloudMoney(db)}`);
  // In a battle nothing changes on screen until it's over.
  phone.run('syncSave()'); await new Promise((go) => setTimeout(go, 50));
  phone.play(700); await phone.run('uploadSave()');
  pc.run("ui.screen = 'battle'");
  const waiting = pc.run('syncSave()'); await new Promise((go) => setTimeout(go, 100));
  check(pc.money() === 668, 'the save changed during a battle');
  pc.run("ui.screen = 'hub'"); await waiting;
  check(pc.money() === 700, 'the save was not updated after the battle');
  // An expired login renews itself; one that no longer works asks for a new login and keeps the progress.
  Object.values(db.tokens).forEach((t) => { t.until = 0; }); pc.play(710);
  check(await pc.run('uploadSave()') && cloudMoney(db) === 710, 'an expired token was not renewed');
  const red = db.users['red@example.com'];
  red.revoked = true; Object.values(db.tokens).forEach((t) => { t.until = 0; }); pc.play(720);
  check(!(await pc.run('uploadSave()')) && pc.run('syncState') === 'login' && !pc.run('loggedIn()') && pc.money() === 720, 'a login that stopped working');
  red.revoked = false;
  // A save from a newer version of the game is left alone, and so is one that can't be read.
  const doc = Object.values(db.docs)[0], good = doc.fields.save.stringValue;
  for (const [bad, state] of [[JSON.stringify({ ...JSON.parse(good), version: 99 }), 'newer'], ['{"version":4', 'error']]) {
    doc.fields.save.stringValue = bad;
    const other = device(db); other.start(1);
    check(!(await other.login()) && other.run('syncState') === state && doc.fields.save.stringValue === bad && other.money() === 3000, 'account save that should be left alone: ' + state);
  }
  doc.fields.save.stringValue = good;
  // Two accounts stay apart, and wrong logins say why.
  const blue = device(db); blue.start(7); await blue.login('signUp', 'blue@example.com');
  check(Object.keys(db.docs).length === 2 && cloudMoney(db) === 710, 'a second account touched the first');
  for (const [name, email, password, code] of [['signUp', 'red@example.com', 'pikachu25', 'EMAIL_EXISTS'], ['signUp', 'x@example.com', '123', 'WEAK_PASSWORD'], ['signUp', 'x', 'pikachu25', 'INVALID_EMAIL'], ['signInWithPassword', 'red@example.com', 'wrong', 'INVALID_LOGIN_CREDENTIALS']]) {
    const got = await blue.run(`authCall('${name}', { email: '${email}', password: '${password}' }).then(() => 'no error', (e) => e.code)`);
    check(got === code, `${name} ${email}: ${got}, expected ${code}`);
    check(blue.run(`accountErrorText('${code}')`) !== blue.run("accountErrorText('?')"), 'no message for ' + code);
  }
  // Without a Firebase project there are no accounts.
  blue.run("FIREBASE.apiKey = ''");
  check(blue.run('accountButton()') === '' && blue.run('readAccount()') === null, 'accounts show without a Firebase project');
  // The biggest possible save fits: the database takes 1,048,487 bytes, and firestore.rules 1,000,000 characters.
  const size = blue.run("S.pc = Array.from({ length: 1000 }, (x, i) => createPokemon(i % 151 + 1, 100)); JSON.stringify(S).length");
  console.log(`A save with 1,000 Pokémon takes ${Math.round(size / 1024)} KB`);
  check(size < 1000000, 'a save with 1,000 Pokémon is too big for the account');
  console.log(failures ? failures + ' problem(s)' : 'All account checks passed');
  process.exit(failures ? 1 : 0);
})();
