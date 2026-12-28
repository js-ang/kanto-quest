// A small stand-in for the parts of Firebase the game uses (js/ui/account.js), kept in memory.
// account-test.js uses it directly. `node tests/fake-firebase.js 8766` also serves the game with accounts that only
// exist until it stops: open it at localhost and at 127.0.0.1 to have two "devices".
const http = require('http'), fs = require('fs'), path = require('path');

function fakeFirebase() {
  const users = {}, docs = {}, tokens = {};
  let n = 0, clock = Date.parse('2030-01-01');
  const db = { users, docs, tokens, tokenLife: 3600, log: [] };
  const fail = (status, message, code) => ({ status, body: { error: { code: status, message, status: code || message } } });
  const token = (uid) => { const t = 'id' + ++n; tokens[t] = { uid, until: Date.now() + db.tokenLife * 1000 }; return t; };
  // request: { method, url, headers (lower case), body (text) } → { status, body }
  db.handle = ({ method, url, headers, body }) => {
    const u = new URL(url, 'http://fake'), at = u.pathname;
    db.log.push(method + ' ' + at);
    if (at.includes('/accounts:')) {
      const d = JSON.parse(body), user = users[d.email];
      const ok = (x) => ({ status: 200, body: { localId: x.uid, email: d.email, idToken: token(x.uid), refreshToken: 'refresh-' + x.uid, expiresIn: String(db.tokenLife) } });
      if (at.endsWith(':signUp')) {
        if (!/^\S+@\S+\.\S+$/.test(d.email)) return fail(400, 'INVALID_EMAIL');
        if (user) return fail(400, 'EMAIL_EXISTS');
        if (d.password.length < 6) return fail(400, 'WEAK_PASSWORD : Password should be at least 6 characters');
        return ok(users[d.email] = { uid: 'u' + ++n, password: d.password });
      }
      if (at.endsWith(':signInWithPassword')) return user && user.password === d.password ? ok(user) : fail(400, 'INVALID_LOGIN_CREDENTIALS');
      if (at.endsWith(':sendOobCode')) return { status: 200, body: { email: d.email } };
    }
    if (at.endsWith('/token')) {
      const uid = new URLSearchParams(body).get('refresh_token').replace('refresh-', '');
      const user = Object.values(users).find((x) => x.uid === uid);
      if (!user) return fail(400, 'USER_NOT_FOUND');
      if (user.revoked) return fail(400, 'TOKEN_EXPIRED');
      return { status: 200, body: { id_token: token(uid), refresh_token: 'refresh-' + uid, expires_in: String(db.tokenLife), user_id: uid } };
    }
    const uid = (at.match(/\/documents\/saves\/([^/]+)$/) || [])[1];
    if (uid) {
      const who = tokens[(headers.authorization || '').replace('Bearer ', '')];
      if (!who || who.until < Date.now()) return fail(401, 'bad token', 'UNAUTHENTICATED');
      if (who.uid !== uid) return fail(403, 'not yours', 'PERMISSION_DENIED');
      const doc = docs[uid];
      if (method === 'GET') return doc ? { status: 200, body: doc } : fail(404, 'no such document', 'NOT_FOUND');
      if (method === 'PATCH') {
        const time = u.searchParams.get('currentDocument.updateTime');
        if (u.searchParams.get('currentDocument.exists') === 'false' && doc) return fail(409, 'already exists', 'ALREADY_EXISTS');
        if (time && !doc) return fail(404, 'no such document', 'NOT_FOUND');
        if (time && doc.updateTime !== time) return fail(400, 'changed', 'FAILED_PRECONDITION');
        return { status: 200, body: docs[uid] = { fields: JSON.parse(body).fields, updateTime: new Date(clock += 1000).toISOString() } };
      }
    }
    return fail(404, 'not in the fake: ' + method + ' ' + at);
  };
  return db;
}
module.exports = { fakeFirebase };

if (require.main === module) {
  const db = fakeFirebase(), root = path.join(__dirname, '..');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.gif': 'image/gif' };
  http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const at = decodeURIComponent(req.url.split('?')[0]);
      const send = (status, type, data) => { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(data); };
      if (at.startsWith('/fake/')) { const r = db.handle({ method: req.method, url: req.url, headers: req.headers, body }); send(r.status, 'application/json', JSON.stringify(r.body)); return; }
      if (at === '/js/data/cloud-config.js') { send(200, types['.js'], "const FIREBASE = { apiKey: 'fake', projectId: 'fake', hosts: { auth: '/fake/v1/', token: '/fake/v1/token', data: '/fake/v1/' } };"); return; }
      const file = path.join(root, at === '/' ? 'index.html' : at);
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { send(404, 'text/plain', 'not found'); return; }
      send(200, types[path.extname(file)] || 'application/octet-stream', fs.readFileSync(file));
    });
  }).listen(+process.argv[2] || 8766, '127.0.0.1', () => console.log('Game with test accounts on port ' + (process.argv[2] || 8766)));
}
