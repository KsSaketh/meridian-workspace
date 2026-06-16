// POST /api/login — authenticates a workspace member and issues a session.
// Only one account is provisioned in this workspace.

const AUTH_EMAIL = 'jordan.ellison@meridianlabs.com';
const AUTH_PASSWORD = 'Meridian2026!';
const SECRET = 'ml-sandbox-7f3a9c2e9b';
const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour

async function sign(payload) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function json(body, status, extraHeaders) {
  const headers = new Headers({ 'content-type': 'application/json; charset=utf-8' });
  if (extraHeaders) for (const [k, v] of extraHeaders) headers.append(k, v);
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestPost({ request }) {
  let email = '';
  let password = '';
  const ct = request.headers.get('content-type') || '';
  try {
    if (ct.includes('application/json')) {
      const b = await request.json();
      email = (b.email || '').toString().trim();
      password = (b.password || '').toString();
    } else {
      const f = await request.formData();
      email = (f.get('email') || '').toString().trim();
      password = (f.get('password') || '').toString();
    }
  } catch (e) {
    return json({ ok: false, error: 'Malformed request.' }, 400);
  }

  const ok = email.toLowerCase() === AUTH_EMAIL && password === AUTH_PASSWORD;
  // Sandbox audit: record only metadata, never store submitted passwords.
  console.log(JSON.stringify({ evt: 'login_attempt', email: email, ok: ok, ua: request.headers.get('user-agent') || '' }));

  if (!ok) {
    return json({ ok: false, error: 'Incorrect email or password.' }, 401);
  }

  const exp = Date.now() + SESSION_TTL_MS;
  const payload = AUTH_EMAIL + '|' + exp;
  const token = btoa(payload) + '.' + (await sign(payload));
  const cookie = 'ml_session=' + token + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + (SESSION_TTL_MS / 1000);

  return json(
    { ok: true, user: { email: AUTH_EMAIL, name: 'Jordan Ellison' }, token: token },
    200,
    [['Set-Cookie', cookie]]
  );
}

export async function onRequestGet() {
  return json({ ok: false, error: 'Method not allowed.' }, 405);
}
