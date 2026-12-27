const admin = require('firebase-admin');
const OWNER_UID = 'o5HDCJuV7ZaftBeuycDR1vmH78n1';
function getAdmin() {
  if (!admin.apps.length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON');
    admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
  }
  return admin;
}
async function authUser(event) {
  const a = getAdmin();
  const h = event.headers.authorization || event.headers.Authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) throw Object.assign(new Error('Sign in required'), { statusCode: 401 });
  try { return await a.auth().verifyIdToken(token); }
  catch { throw Object.assign(new Error('Invalid or expired login'), { statusCode: 401 }); }
}
function reply(statusCode, body) { return { statusCode, headers: { 'content-type':'application/json', 'cache-control':'no-store' }, body: JSON.stringify(body) }; }
function method(event, expected) { if (event.httpMethod !== expected) throw Object.assign(new Error('Method not allowed'), {statusCode:405}); }
module.exports = { getAdmin, authUser, reply, method, OWNER_UID };
