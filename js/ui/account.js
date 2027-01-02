// Accounts: sign up, log in, and keeping the save in step between devices. Uses Firebase over its web addresses
// (cloud-config.js): Authentication for the login, and one Firestore document per player, saves/{uid}, for the save.
//
// The game always plays from the copy on this device (SAVE_KEY). Logged in, that copy is sent to the account shortly
// after each save, and compared with the account's copy when the game opens.

const ACCOUNT_KEY = 'kanto-quest-account';
const UPLOAD_DELAY = 5000, UPLOAD_GAP = 30000; // wait this long after a save, and at least this long between uploads
const cloudOn = () => !!(FIREBASE.apiKey && FIREBASE.projectId);

// The login on this device, or null: { uid, email, idToken, expires, refreshToken, synced, sent }
//   refreshToken: null once it stops working (a new password, for example): the player has to log in again
//   synced: { time, hash } of the account's save when both copies were last the same
//   sent: hashes of uploads since then that got no answer, so a lost answer doesn't look like another device's save
let account = null;
let syncState = 'idle'; // for the player: 'idle' | 'busy' | 'ok' | 'offline' | 'login' | 'error'
function readAccount() { try { return cloudOn() ? JSON.parse(localStorage.getItem(ACCOUNT_KEY)) : null; } catch (e) { return null; } }
function setAccount(a) {
  account = a;
  try { if (a) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(a)); else localStorage.removeItem(ACCOUNT_KEY); } catch (e) { /* storage unavailable */ }
}
// Changes the login, unless the player logged out or switched accounts while we were waiting for an answer.
function patchAccount(uid, changes) {
  if (!account || account.uid !== uid) throw new CloudError('LOGIN');
  setAccount({ ...account, ...changes });
}
// Another tab logged in, logged out or synced. This tab's game belongs to the old login, so start over if that changed.
window.addEventListener('storage', (e) => {
  if (!cloudOn() || (e.key !== ACCOUNT_KEY && e.key !== null)) return;
  const now = readAccount();
  if ((now && now.uid) !== (account && account.uid)) location.reload();
  else account = now;
});
const loggedIn = () => !!(account && account.refreshToken);
function localSave() { try { return localStorage.getItem(SAVE_KEY); } catch (e) { return null; } }

function saveHash(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + text.length.toString(36);
}

// What to do with the copy on this device (text or null) and the account's ({ save, time } or null):
// 'up' = send this device's, 'down' = take the account's, 'same', 'none', or 'ask' when both have new progress.
function syncPlan(local, cloud, acc) {
  if (!cloud) return local ? 'up' : 'none';
  if (!local) return 'down';
  if (local === cloud.save) return 'same';
  if (!acc || !acc.synced) return 'ask';
  const theirs = saveHash(cloud.save);
  const cloudNew = cloud.time !== acc.synced.time && theirs !== acc.synced.hash && !(acc.sent || []).includes(theirs);
  const localNew = saveHash(local) !== acc.synced.hash;
  return cloudNew ? (localNew ? 'ask' : 'down') : 'up';
}

// ---------- Talking to Firebase ----------
class CloudError extends Error { constructor(code) { super(code); this.code = code; } }
async function cloudFetch(url, options) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
  let res, body = null;
  try {
    res = await fetch(url, { ...options, signal: stop.signal });
    body = await res.json().catch(() => null);
  } catch (e) { throw new CloudError('OFFLINE'); } finally { clearTimeout(timer); }
  return { res, body };
}
// Authentication: errors look like "WEAK_PASSWORD : Password should be at least 6 characters".
async function authCall(name, data) {
  const { res, body } = await cloudFetch(`${FIREBASE.hosts.auth}accounts:${name}?key=${FIREBASE.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': LANG === 'zh' ? 'zh-CN' : 'en' }, body: JSON.stringify(data),
  });
  if (!res.ok) throw new CloudError(String((body && body.error && body.error.message) || res.status).split(' ')[0]);
  return body;
}
const expiry = (seconds) => Date.now() + (seconds - 60) * 1000;
async function idToken(renew = false) {
  if (!loggedIn()) throw new CloudError('LOGIN');
  if (!renew && account.expires > Date.now()) return account.idToken;
  const mine = account.uid;
  const { res, body } = await cloudFetch(`${FIREBASE.hosts.token}?key=${FIREBASE.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: account.refreshToken }),
  });
  if (!res.ok) {
    if (!/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(JSON.stringify(body))) throw new CloudError('SERVER');
    patchAccount(mine, { refreshToken: null });
    throw new CloudError('LOGIN');
  }
  patchAccount(mine, { idToken: body.id_token, refreshToken: body.refresh_token, expires: expiry(+body.expires_in) });
  return account.idToken;
}
async function saveDoc(method, query = '', save = null, keepalive = false) {
  const url = `${FIREBASE.hosts.data}projects/${FIREBASE.projectId}/databases/(default)/documents/saves/${account.uid}${query}`;
  const send = async (renew) => cloudFetch(url, {
    method, keepalive, headers: { Authorization: 'Bearer ' + await idToken(renew), ...(save !== null && { 'Content-Type': 'application/json' }) },
    ...(save !== null && { body: JSON.stringify({ fields: { save: { stringValue: save } } }) }),
  });
  let out = await send(false);
  if (out.res.status === 401) out = await send(true);
  return out;
}
async function readCloud() {
  const { res, body } = await saveDoc('GET');
  if (res.status === 404) return null;
  if (!res.ok || !body.fields || !body.fields.save) throw new CloudError('SERVER');
  const save = body.fields.save.stringValue;
  let version;
  try { version = JSON.parse(save).version; } catch (e) { throw new CloudError('SERVER'); }
  if (version > SAVE_VERSION) throw new CloudError('NEWER');
  if (!readSave(save)) throw new CloudError('SERVER');
  return { save, time: body.updateTime };
}
// Replaces the account's save, but only if it's still the one from `time` (null: there is none yet).
async function writeCloud(save, time, keepalive = false) {
  const { uid, sent } = account, hash = saveHash(save);
  patchAccount(uid, { sent: [...(sent || []), hash].slice(-10) });
  const { res, body } = await saveDoc('PATCH', time ? `?currentDocument.updateTime=${encodeURIComponent(time)}` : '?currentDocument.exists=false', save, keepalive);
  if (res.ok) { patchAccount(uid, { synced: { time: body.updateTime, hash }, sent: [] }); return; }
  const why = body && body.error && body.error.status;
  throw new CloudError(['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'NOT_FOUND', 'ABORTED'].includes(why) ? 'CONFLICT' : 'SERVER');
}

// ---------- Keeping the save in step ----------
// One at a time. Each call resolves to true if both copies are the same afterwards.
let _syncQueue = Promise.resolve();
function inTurn(work) {
  const run = _syncQueue.then(async () => {
    if (!loggedIn()) { setSync(account ? 'login' : 'idle'); return false; }
    setSync('busy');
    try { await work(); setSync('ok'); return true; } catch (e) {
      if (!(e instanceof CloudError)) console.error(e);
      setSync({ OFFLINE: 'offline', LOGIN: 'login', NEWER: 'newer' }[e.code] || 'error');
      return false;
    }
  });
  _syncQueue = run;
  return run;
}
function setSync(state) {
  syncState = state;
  const line = document.getElementById('sync-line');
  if (line) line.textContent = syncText();
}
// Compares both copies and brings them in step, asking the player if both have new progress.
const syncSave = () => inTurn(compareSaves);
async function compareSaves() {
  const { uid } = account, cloud = await readCloud();
  const local = () => (loadGame() ? localSave() : null); // a damaged save counts as none
  let plan = syncPlan(local(), cloud, account);
  if (plan === 'ask' || plan === 'down') { // these change the game on screen, so not in the middle of a battle
    await calmMoment();
    if (!loggedIn() || account.uid !== uid) throw new CloudError('LOGIN');
    plan = syncPlan(local(), cloud, account);
  }
  if (plan === 'ask') plan = await chooseSave(local(), cloud.save);
  if (plan === 'up') await writeCloud(local(), cloud ? cloud.time : null);
  else if (plan === 'down') takeSave(uid, cloud);
  else if (plan === 'same') patchAccount(uid, { synced: { time: cloud.time, hash: saveHash(cloud.save) }, sent: [] });
}
function takeSave(uid, cloud) {
  patchAccount(uid, { synced: { time: cloud.time, hash: saveHash(cloud.save) }, sent: [] });
  localStorage.setItem(SAVE_KEY, cloud.save);
  if (ui.screen === 'hub') { enterGame(loadGame()); ui.pcSel = ui.pcFree = null; ui.dexRegion = null; }
  if (ui.screen === 'hub' || ui.screen === 'title') render();
}
// Sends this device's save. If another device saved in the meantime, compares them once the player isn't in a battle.
let _uploadTimer = null, _lastUpload = 0;
function uploadSave(keepalive = false) {
  clearTimeout(_uploadTimer); _uploadTimer = null;
  return inTurn(async () => {
    const save = localSave();
    if (!save || (account.synced && account.synced.hash === saveHash(save))) return;
    _lastUpload = Date.now();
    try { await writeCloud(save, account.synced && account.synced.time, keepalive && save.length < 50000); } catch (e) {
      if (e.code !== 'CONFLICT') throw e;
      await compareSaves();
    }
  });
}
async function calmMoment() { while (!['hub', 'title'].includes(ui.screen) || document.querySelector('.modal-wrap')) await new Promise((go) => setTimeout(go, 1000)); }
// Called after every save on this device.
function queueUpload() {
  if (!loggedIn() || _uploadTimer) return;
  _uploadTimer = setTimeout(uploadSave, Math.max(UPLOAD_DELAY, _lastUpload + UPLOAD_GAP - Date.now()));
}
// Leaving the page sends what's waiting. Coming back after a while looks for progress from another device.
let _hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _hiddenAt = Date.now(); if (_uploadTimer) uploadSave(true); }
  else if (loggedIn() && syncState !== 'busy' && Date.now() - _hiddenAt > 60000) syncSave();
});
window.addEventListener('online', () => { if (loggedIn() && syncState === 'offline') uploadSave(); });

// ---------- Windows ----------
function syncText() {
  return {
    idle: '', busy: T('Syncing…'), ok: T('Your progress is saved in your account.'), offline: T("You're offline. Your progress is saved on this device and syncs when you're back online."),
    login: T('Please log in again to keep syncing.'), newer: T('Your account has progress from a newer version of the game. Refresh the page.'), error: T("Your progress couldn't be synced. It's safe on this device."),
  }[syncState];
}
function accountErrorText(code) {
  return {
    EMAIL_EXISTS: T('This email already has an account. Log in instead.'),
    INVALID_LOGIN_CREDENTIALS: T('Wrong email or password.'), INVALID_PASSWORD: T('Wrong email or password.'), EMAIL_NOT_FOUND: T('Wrong email or password.'),
    INVALID_EMAIL: T("That doesn't look like an email address."), WEAK_PASSWORD: T('The password needs at least 6 characters.'),
    TOO_MANY_ATTEMPTS_TRY_LATER: T('Too many tries. Wait a few minutes and try again.'), USER_DISABLED: T('This account has been turned off.'),
    OFFLINE: T("Can't reach the server. Check your internet connection."),
  }[code] || T('Something went wrong. Please try again later.');
}

// On the title screen and in the top bar.
function accountButton(cls = '') {
  if (!cloudOn()) return '';
  const label = loggedIn() ? T('Account') : T('Log in');
  return `<button class="btn ghost accountbtn ${cls}" data-act="account" title="${label}"><i aria-hidden="true">👤</i> <span>${label}</span></button>`;
}
function openAccount() { return loggedIn() ? accountWindow() : loginWindow(account ? account.email : ''); }

// Sign up, log in and "Forgot password?", in one window.
function loginWindow(email = '') {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  let mode = 'login', busy = false;
  const draw = (error = '') => {
    const signup = mode === 'signup', reset = mode === 'reset';
    const pass = (id, label, auto) => `<label>${label}<input type="password" name="${id}" autocomplete="${auto}" minlength="${signup ? 6 : 1}" required></label>`;
    wrap.innerHTML = `<div class="modal ${wrap.isConnected ? 'redrawn' : ''}" role="dialog" aria-modal="true"><h2>${signup ? T('Sign up') : reset ? T('Reset password') : T('Log in')}</h2>
      ${reset ? '' : `<div class="login-modes"><button type="button" class="tab ${signup ? '' : 'active'}" data-mode="login">${T('Log in')}</button><button type="button" class="tab ${signup ? 'active' : ''}" data-mode="signup">${T('Sign up')}</button></div>`}
      <form class="login-form"><p class="muted">${reset ? T("Enter your email and we'll send you a link to choose a new password.") : T('Log in on any device to continue your progress there.')}</p>
        <label>${T('Email')}<input type="email" name="email" autocomplete="username" maxlength="200" required value="${esc(email)}"></label>
        ${reset ? '' : pass('password', T('Password'), signup ? 'new-password' : 'current-password')}
        ${signup ? pass('again', T('Password again'), 'new-password') : ''}
        ${signup ? `<p class="muted"><small>${T('Your email is only used to log in and to reset your password.')}</small></p>` : ''}
        ${mode === 'login' ? `<button type="button" class="linkbtn" data-mode="reset">${T('Forgot password?')}</button>` : ''}
        <p class="form-error" role="alert">${error}</p>
        <div class="modal-buttons"><button type="submit" class="btn primary">${signup ? T('Sign up') : reset ? T('Send link') : T('Log in')}</button>
          <button type="button" class="btn" data-mode="${reset ? 'login' : 'close'}">${reset ? T('Back') : T('Cancel')}</button></div>
      </form></div>`;
    const empty = [...wrap.querySelectorAll('input')].find((i) => !i.value);
    if (empty) empty.focus({ preventScroll: true });
  };
  return new Promise((resolve) => {
    const close = (v) => { wrap.remove(); resolve(v); };
    wrap.addEventListener('click', (e) => {
      const to = e.target.closest('[data-mode]');
      if (!to || busy) return;
      if (to.dataset.mode === 'close') { close(false); return; }
      email = wrap.querySelector('[name=email]').value; mode = to.dataset.mode; draw();
    });
    wrap.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const form = e.target, value = (name) => form.elements[name].value;
      const fail = (text) => { form.querySelector('.form-error').textContent = text; };
      email = value('email').trim();
      if (mode === 'signup' && value('password') !== value('again')) { fail(T("The passwords aren't the same.")); return; }
      busy = true; fail('');
      form.querySelector('[type=submit]').disabled = true;
      try {
        if (mode === 'reset') {
          await authCall('sendOobCode', { requestType: 'PASSWORD_RESET', email }).catch((err) => { if (err.code !== 'EMAIL_NOT_FOUND') throw err; });
          close(false);
          await alertModal(T('Reset password'), `<p>${T`If ${`<b>${esc(email)}</b>`} has an account, an email with a link is on its way. Check your spam folder too.`}</p>`);
          return;
        }
        const r = await authCall(mode === 'signup' ? 'signUp' : 'signInWithPassword', { email, password: value('password'), returnSecureToken: true });
        const before = account && account.uid === r.localId ? account : {};
        setAccount({ uid: r.localId, email: r.email || email, idToken: r.idToken, expires: expiry(+r.expiresIn), refreshToken: r.refreshToken, synced: before.synced || null, sent: before.sent || [] });
        close(true);
        render();
        if (await syncSave()) toast(T('Logged in. Your progress is synced.'));
        else toast(syncText());
        if (ui.screen === 'title') render();
      } catch (err) {
        if (!(err instanceof CloudError)) console.error(err);
        fail(accountErrorText(err.code));
        form.querySelector('[type=submit]').disabled = false;
      } finally { busy = false; }
    });
    draw();
    document.body.appendChild(wrap);
    const first = [...wrap.querySelectorAll('input')].find((i) => !i.value);
    if (first) first.focus({ preventScroll: true });
  });
}

async function accountWindow() {
  const out = modal({
    title: T('Account'), body: `<p>${T`Logged in as ${`<b>${esc(account.email)}</b>`}.`}</p><p class="muted" id="sync-line" role="status">${syncText()}</p>`,
    buttons: [{ label: T('OK'), value: false, cls: 'primary' }, { label: T('Log out'), value: true }], dismissable: true,
  });
  uploadSave();
  if (await out) await logOut();
}
async function logOut() {
  const safe = await uploadSave();
  if (!(await confirmModal(T('Log out?'), `<p>${safe ? T('Your progress is saved in your account and will be removed from this device. Log in to continue it, here or on another device.')
    : T("Your latest progress couldn't be sent to your account. It stays on this device.")}</p>`, T('Log out'), T('Cancel')))) return;
  if (safe) try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage unavailable */ }
  clearTimeout(_uploadTimer); _uploadTimer = null;
  setAccount(null); setSync('idle');
  enterGame(null); ui.screen = 'title'; ui.tab = 'explore'; ui.pcSel = ui.pcFree = null;
  render();
  toast(T('You are logged out.'));
}

// Both copies have progress the other one doesn't: the player picks one. Resolves to 'up' (this device's) or 'down'.
function chooseSave(local, cloud) {
  const card = (title, text) => {
    const st = readSave(text), top = [...st.party, ...st.pc].reduce((a, m) => (m.level > a.level ? m : a));
    const when = st.playedAt ? new Date(st.playedAt).toLocaleString(LANG === 'zh' ? 'zh-CN' : 'en', { dateStyle: 'medium', timeStyle: 'short' }) : T('unknown');
    return `<div class="save-card"><h3>${title}</h3>${spriteImg(lookOf(top), { cls: 'med', shiny: top.shiny })}<ul>
      <li>${T`Region: ${`<b>${REGIONS[st.region].name}</b>`}`}</li><li>${T`Badges: ${`<b>${st.badges}/8</b>`}`}${st.champion ? T(' <span class="champ">★ Champion</span>') : ''}</li><li>${T`Pokédex: ${`<b>${Object.keys(st.dex.caught).length}/${regionSpecies(st.region).length}</b>`}`}</li>
      <li>${T`Strongest: ${`<b>${POKEMON[top.id].name} Lv${top.level}</b>`}`}</li><li>${T`Last played: ${`<b>${when}</b>`}`}</li></ul></div>`;
  };
  return modal({
    title: T('Which progress do you want to keep?'), wide: true,
    body: `<p>${T('This device and your account have different progress. The one you don\'t pick is erased.')}</p><div class="save-cards">${card(T('This device'), local)}${card(T('Your account'), cloud)}</div>`,
    buttons: [{ label: T('Keep this device'), value: 'up' }, { label: T('Keep account'), value: 'down' }],
  });
}

// When the game opens: compare the copies before the player continues.
let accountReady = Promise.resolve();
function startAccount() {
  account = readAccount();
  if (loggedIn()) accountReady = syncSave().then(() => { if (ui.screen === 'title') render(); });
  else if (account) setSync('login');
}
